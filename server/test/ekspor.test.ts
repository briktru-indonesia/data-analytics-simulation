// Perintah ekspor: HTTP dan WebSocket, folder di Laptop Server, reset setelah ekspor.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { dirEksporBawaan } from '../src/ekspor/ekspor.ts';
import { sesiSelesai, storeUji, dirSkenarioUji } from './helpers.ts';
import { Klien, nyalakan, PIN } from './wsHelpers.ts';

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

async function selesai(opsi: Parameters<typeof nyalakan>[0] = {}) {
  const store = storeUji();
  const dirSkenario = dirSkenarioUji();
  const sesi = sesiSelesai(store, dirSkenario);
  return { s: await nyalakan({ store, dirSkenario, sesi, ...opsi }), sesi };
}

test('ekspor lewat HTTP menulis PDF per peserta, rekap, arsip; lalu reset boleh', async () => {
  const { s, sesi } = await selesai();
  const r = await s.gm('/api/gm/ekspor');
  assert.equal(r.status, 200);
  assert.equal(r.body.jumlah, 5);
  assert.ok(r.body.folder.startsWith(s.dirEkspor), r.body.folder);
  assert.match(r.body.folder, /\d{4}-\d{2}-\d{2} \d{4} Skenario Mini untuk Tes$/);
  const isi = readdirSync(r.body.folder).sort();
  assert.deepEqual(isi, ['Laporan - Peserta 1.pdf', 'Laporan - Peserta 2.pdf', 'Laporan - Peserta 3.pdf', 'Rekap kelas.xlsx', 'arsip.json']);
  assert.equal(sesi.ekspor?.folder, r.body.folder);
  assert.equal((await s.gm('/api/gm/reset')).status, 200);
  await s.tutup();
});

test('ekspor sebelum SELESAI → 409 BELUM_SELESAI; tanpa sesi → TANPA_SESI', async () => {
  const s = await nyalakan();
  const t = await s.gm('/api/gm/ekspor');
  assert.equal(t.body.kode, 'TANPA_SESI');
  await s.gm('/api/gm/sesi', { skenario: 'mini' });
  const r = await s.gm('/api/gm/ekspor');
  assert.equal(r.status, 409);
  assert.equal(r.body.kode, 'BELUM_SELESAI');
  await s.tutup();
});

test('ekspor ulang di menit yang sama → folder berakhiran (2)', async () => {
  const { s } = await selesai();
  const a = await s.gm('/api/gm/ekspor');
  const b = await s.gm('/api/gm/ekspor');
  assert.equal(b.status, 200);
  assert.equal(b.body.folder, a.body.folder + ' (2)');
  await s.tutup();
});

test('folder ekspor tidak bisa ditulis → 400 EKSPOR_GAGAL; reset tetap ditolak', async () => {
  const berkas = join(mkdtempSync(join(tmpdir(), 'x-')), 'bukan-folder');
  writeFileSync(berkas, 'x');
  const { s, sesi } = await selesai({ dirEkspor: berkas });
  const r = await s.gm('/api/gm/ekspor');
  assert.equal(r.status, 400);
  assert.equal(r.body.kode, 'EKSPOR_GAGAL');
  assert.match(r.body.pesan, /^Ekspor gagal/);
  assert.equal(sesi.ekspor, null);
  assert.equal((await s.gm('/api/gm/reset')).body.kode, 'BELUM_EKSPOR');
  await s.tutup();
});

test('WS: dua ekspor beruntun → satu berhasil, satu EKSPOR_BERJALAN; StateGm memuat folder; logo dipakai', async () => {
  const { s } = await selesai();
  const lg = await fetch(s.base + '/api/logo', { method: 'POST', headers: { 'content-type': 'application/json', 'x-pin': PIN }, body: JSON.stringify({ briktru: PNG, klien: PNG }) });
  assert.equal(lg.status, 200);
  const k = await Klien.buka(s.ws);
  k.kirim({ type: 'halo', peran: 'gm', pin: PIN });
  await k.state();
  k.kirim({ type: 'gm', pin: PIN, perintah: { op: 'ekspor' } });
  k.kirim({ type: 'gm', pin: PIN, perintah: { op: 'ekspor' } });
  const h = [await k.tunggu((m) => m.type === 'hasilGm', 10_000), await k.tunggu((m) => m.type === 'hasilGm', 10_000)];
  assert.deepEqual(h.map((x) => x.ok).sort(), [false, true]);
  assert.equal(h.find((x) => !x.ok)!.error.kode, 'EKSPOR_BERJALAN');
  const st = await k.state((x) => !!x.ekspor);
  assert.ok(existsSync(st.ekspor.folder));
  assert.equal(st.ekspor.jumlah, 5);
  k.tutup();
  await s.tutup();
});

test('dirEksporBawaan berada di Dokumen (atau home) dengan folder Briktru Ekspor', () => {
  assert.match(dirEksporBawaan(), /Briktru Ekspor$/);
});

test('penulisan gagal di tengah → folder setengah jadi dihapus, pesan netral, meta tidak ditandai', async () => {
  const { s, sesi } = await selesai();
  const { eksporSesi } = await import('../src/ekspor/ekspor.ts');
  const ctx = { sesi, jam: s.jam, store: s.store, dirSkenario: s.dirSkenario, logo: new Map(), dirEkspor: s.dirEkspor };
  await assert.rejects(
    eksporSesi(ctx as any, { xlsx: async () => { throw new Error('ENOSPC: disk penuh'); } }),
    (e: any) => e.kode === 'EKSPOR_GAGAL' && /saat menulis berkas/.test(e.message) && /ruang disk/.test(e.message),
  );
  assert.deepEqual(existsSync(s.dirEkspor) ? readdirSync(s.dirEkspor) : [], []);
  assert.equal(sesi.ekspor, null);
  await s.tutup();
});

test('dirEksporBawaan: Documents, lalu Documents di OneDrive, lalu folder pengguna', () => {
  const home = mkdtempSync(join(tmpdir(), 'home-'));
  assert.equal(dirEksporBawaan(home), join(home, 'Briktru Ekspor'));
  mkdirSync(join(home, 'OneDrive - Briktru', 'Documents'), { recursive: true });
  assert.equal(dirEksporBawaan(home), join(home, 'OneDrive - Briktru', 'Documents', 'Briktru Ekspor'));
  mkdirSync(join(home, 'Documents'));
  assert.equal(dirEksporBawaan(home), join(home, 'Documents', 'Briktru Ekspor'));
});
