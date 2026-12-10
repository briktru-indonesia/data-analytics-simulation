// Konsol GM lewat WebSocket: PIN, StateGm, perintah, tablet trainer, aturan bergabung setelah selesai.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SesiGame } from '../src/sesiGame.ts';
import { dirSkenarioUji } from './helpers.ts';
import { Klien, kioskUji, nyalakan, PIN } from './wsHelpers.ts';

type S = Awaited<ReturnType<typeof nyalakan>>;

async function gm(s: S, pin = PIN) {
  const k = await Klien.buka(s.ws);
  k.kirim({ type: 'halo', peran: 'gm', pin });
  return k;
}
const perintah = (k: Klien, p: unknown, pin = PIN) => {
  k.kirim({ type: 'gm', pin, perintah: p });
  return k.tunggu((m) => m.type === 'hasilGm');
};

test('halo gm PIN salah → error PIN, tanpa state', async () => {
  const s = await nyalakan();
  const k = await gm(s, '0000');
  const m = await k.tunggu((x) => x.type === 'error' || x.type === 'state');
  assert.equal(m.type, 'error');
  assert.equal(m.error.kode, 'PIN');
  await assert.rejects(k.tunggu((x) => x.type === 'state', 300));
  k.tutup();
  await s.tutup();
});

test('gm PIN benar menerima StateGm berisi daftar skenario', async () => {
  const s = await nyalakan();
  const k = await gm(s);
  const st = await k.state();
  assert.equal(st.status, 'TANPA_SESI');
  assert.equal(st.skenario[0].id, 'mini');
  assert.equal(st.modeProyektor, 'sepuluh');
  k.tutup();
  await s.tutup();
});

test('perintah gm: sesi, timer mulai dua kali, jeda, lanjut, akhiri → kedua konsol menerima state yang sama', async () => {
  const s = await nyalakan();
  const a = await gm(s);
  const b = await gm(s);
  await a.state();
  await b.state();
  assert.equal((await perintah(a, { op: 'sesi', skenario: 'mini' })).ok, true);
  await b.state((x) => x.status === 'LOBI' && x.sesi?.skenario.id === 'mini');
  assert.equal((await perintah(a, { op: 'timer', timer: { op: 'mulai' } })).ok, true);
  s.maju(60_000);
  assert.equal((await perintah(b, { op: 'timer', timer: { op: 'mulai' } })).ok, true);
  const st = await a.state((x) => x.status === 'MAIN');
  assert.ok(st.timer.sisaDetik < st.timer.durasiDetik, 'mulai kedua tidak mengulang timer');
  assert.equal((await perintah(a, { op: 'timer', timer: { op: 'jeda' } })).ok, true);
  await b.state((x) => x.timer?.status === 'jeda');
  assert.equal((await perintah(b, { op: 'timer', timer: { op: 'lanjut' } })).ok, true);
  assert.equal((await perintah(a, { op: 'timer', timer: { op: 'akhiri' } })).ok, true);
  await a.state((x) => x.status === 'SELESAI');
  await b.state((x) => x.status === 'SELESAI');
  a.tutup();
  b.tutup();
  await s.tutup();
});

test('perintah gm dengan PIN salah ditolak, sesi tidak berubah', async () => {
  const s = await nyalakan();
  const a = await gm(s);
  await a.state();
  const h = await perintah(a, { op: 'sesi', skenario: 'mini' }, '0000');
  assert.equal(h.ok, false);
  assert.equal(h.error.kode, 'PIN');
  const st = await (await fetch(s.base + '/api/status')).json();
  assert.equal(st.sesi, null);
  a.tutup();
  await s.tutup();
});

test('peserta di StateGm: online, dijawab, skor', async () => {
  const s = await nyalakan();
  const g = await gm(s);
  await perintah(g, { op: 'sesi', skenario: 'mini' });
  const t1 = await Klien.tablet(s.ws, kioskUji(1));
  const t2 = await Klien.tablet(s.ws, kioskUji(2));
  await t1.state((x) => x.status === 'LOBI');
  await t2.state((x) => x.status === 'LOBI');
  await perintah(g, { op: 'timer', timer: { op: 'mulai' } });
  await t1.state((x) => x.status === 'MAIN');
  t1.kirim({ type: 'jawab', pesan: 'p1', jawaban: { pilihan: 'B' } });
  await t1.tunggu((m) => m.type === 'hasil');
  t2.tutup();
  const st = await g.state((x) => x.peserta.length === 2 && x.peserta[0].dijawab === 1 && x.peserta[1].online === false);
  assert.deepEqual(
    st.peserta.map((p: any) => [p.tablet, p.nama, p.online, p.dijawab]),
    [
      ['1', 'Peserta 1', true, 1],
      ['2', 'Peserta 2', false, 0],
    ],
  );
  assert.ok(st.peserta[0].skor > 0);
  t1.tutup();
  g.tutup();
  await s.tutup();
});

test('StateGm tidak memuat kunci jawaban selama MAIN', async () => {
  const s = await nyalakan();
  const g = await gm(s);
  await perintah(g, { op: 'sesi', skenario: 'mini' });
  await perintah(g, { op: 'timer', timer: { op: 'mulai' } });
  s.maju(20 * 60_000);
  const st = await g.state((x) => x.status === 'MAIN');
  const json = JSON.stringify(st);
  for (const k of ['"barisBenar"', '"urutanBenar"', '"toleransi"', '"terbaik"', '"hasil"']) assert.ok(!json.includes(k), k);
  g.tutup();
  await s.tutup();
});

test('tablet mode=trainer tidak terdaftar dan mendapat TRAINER', async () => {
  const s = await nyalakan();
  const g = await gm(s);
  await perintah(g, { op: 'sesi', skenario: 'mini' });
  const t = await Klien.tablet(s.ws, { ...kioskUji(30, 'Trainer'), mode: 'trainer' });
  const m = await t.tunggu((x) => x.type === 'error');
  assert.equal(m.error.kode, 'TRAINER');
  const st = await g.state();
  assert.equal(st.peserta.length, 0);
  t.tutup();
  g.tutup();
  await s.tutup();
});

test('tablet baru saat SELESAI ditolak SESI_SELESAI; tablet lama tetap menerima laporan', async () => {
  const s = await nyalakan();
  const g = await gm(s);
  await perintah(g, { op: 'sesi', skenario: 'mini' });
  const lama = await Klien.tablet(s.ws, kioskUji(1));
  await lama.state((x) => x.status === 'LOBI');
  await perintah(g, { op: 'timer', timer: { op: 'mulai' } });
  await perintah(g, { op: 'timer', timer: { op: 'akhiri' } });
  const st = await lama.state((x) => x.status === 'SELESAI');
  assert.ok(st.laporan);
  const baru = await Klien.tablet(s.ws, kioskUji(2));
  const m = await baru.tunggu((x) => x.type === 'error');
  assert.equal(m.error.kode, 'SESI_SELESAI');
  lama.kirim({ type: 'halo', peran: 'tablet', kiosk: kioskUji(1) });
  assert.ok((await lama.state((x) => x.status === 'SELESAI')).laporan);
  for (const k of [lama, baru, g]) k.tutup();
  await s.tutup();
});

test('buat sesi saat SELESAI → 409 SESI_SELESAI', async () => {
  const s = await nyalakan();
  await s.gm('/api/gm/sesi', { skenario: 'mini' });
  await s.gm('/api/gm/timer', { op: 'mulai' });
  await s.gm('/api/gm/timer', { op: 'akhiri' });
  const r = await s.gm('/api/gm/sesi', { skenario: 'mini' });
  assert.equal(r.status, 409);
  assert.equal(r.body.kode, 'SESI_SELESAI');
  await s.tutup();
});

test('mode proyektor disimpan dan bertahan setelah server dipulihkan', async () => {
  const s = await nyalakan();
  const g = await gm(s);
  await perintah(g, { op: 'sesi', skenario: 'mini' });
  assert.equal((await perintah(g, { op: 'proyektor', mode: 'semua' })).ok, true);
  await g.state((x) => x.modeProyektor === 'semua');
  const id = s.store.activeId()!;
  g.tutup();
  await s.tutup();
  const { sesi } = SesiGame.pulihkan(s.store, s.dirSkenario, id);
  assert.equal(sesi.modeProyektor, 'semua');
  sesi.close();
});

test('skenario rusak dilewati (dicatat), konsol GM tetap menerima state', async () => {
  const dir = dirSkenarioUji();
  mkdirSync(join(dir, 'rusak'));
  writeFileSync(join(dir, 'rusak', 'skenario.yaml'), 'id: rusak\njudul: [tidak: valid');
  const s = await nyalakan({ dirSkenario: dir });
  const k = await gm(s);
  const st = await k.state();
  assert.deepEqual(st.skenario.map((x: any) => x.id), ['mini']);
  k.tutup();
  await s.tutup();
});

