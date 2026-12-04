// Hub WebSocket tablet: gabung, lobi, main, jawab, sambung ulang, akhir.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Klien, kioskUji, nyalakan } from './wsHelpers.ts';

const KUNCI = ['"hasil"', '"barisBenar"', '"urutanBenar"', '"toleransi"', '"benar"'];

async function siap(nTablet = 1) {
  const s = await nyalakan();
  await s.gm('/api/gm/sesi', { skenario: 'mini' });
  const k = await Promise.all([...Array(nTablet)].map((_, i) => Klien.tablet(s.ws, kioskUji(i + 1))));
  for (const x of k) await x.state((st) => st.status === 'LOBI');
  return { s, k };
}
async function mulai(s: Awaited<ReturnType<typeof nyalakan>>) {
  assert.equal((await s.gm('/api/gm/timer', { op: 'mulai' })).status, 200);
}

test('halo tanpa sesi → TANPA_SESI', async () => {
  const s = await nyalakan();
  const k = await Klien.tablet(s.ws, kioskUji(1));
  const st = await k.state();
  assert.equal(st.status, 'TANPA_SESI');
  assert.equal(st.tampilan, null);
  k.tutup();
  await s.tutup();
});

test('halo saat LOBI → terdaftar, pembuka terkirim, pesan kosong', async () => {
  const { s, k } = await siap();
  const st = await k[0].state();
  assert.equal(st.status, 'LOBI');
  assert.equal(st.pemain.nama, 'Peserta 1');
  assert.ok(st.pembuka.tokoh.length > 0);
  assert.equal(typeof st.pembuka.cerita, 'string');
  assert.deepEqual(st.tampilan.pesan, []);
  assert.equal(st.laporan, null);
  k[0].tutup();
  await s.tutup();
});

test('setelah mulai, pesan menit 0 muncul dan tidak memuat kunci jawaban', async () => {
  const { s, k } = await siap();
  await mulai(s);
  s.maju(10 * 60_000);
  const st = await k[0].state((x) => x.status === 'MAIN' && x.tampilan.pesan.length >= 3);
  const json = JSON.stringify(st);
  for (const kunci of KUNCI) assert.ok(!json.includes(kunci), `bocor: ${kunci}`);
  assert.ok(st.timer.sisaDetik <= 1200);
  k[0].tutup();
  await s.tutup();
});

test('jawab → hasil ok lalu state berskor; jawaban kedua ditolak dan skor tetap', async () => {
  const { s, k } = await siap();
  await mulai(s);
  await k[0].state((x) => x.status === 'MAIN' && x.tampilan.pesan.some((p: any) => p.id === 'p1'));
  k[0].kirim({ type: 'jawab', pesan: 'p1', jawaban: { pilihan: 'B' } });
  const h = await k[0].tunggu((m) => m.type === 'hasil');
  assert.equal(h.ok, true);
  assert.equal(h.hasil.poin.MI, 3);
  const st = await k[0].state((x) => x.tampilan.skor === 3);
  assert.equal(st.tampilan.pesan.find((p: any) => p.id === 'p1').status, 'dijawab');
  k[0].kirim({ type: 'jawab', pesan: 'p1', jawaban: { pilihan: 'A' } });
  const h2 = await k[0].tunggu((m) => m.type === 'hasil');
  assert.equal(h2.ok, false);
  assert.match(h2.error.pesan, /sudah/i);
  assert.equal((await k[0].state()).tampilan.skor, 3);
  k[0].tutup();
  await s.tutup();
});

test('halo ulang tablet yang sama memulihkan jawaban dan skor, peserta tetap 1', async () => {
  const { s, k } = await siap();
  await mulai(s);
  await k[0].state((x) => x.status === 'MAIN' && x.tampilan.pesan.length > 0);
  k[0].kirim({ type: 'jawab', pesan: 'p1', jawaban: { pilihan: 'B' } });
  await k[0].tunggu((m) => m.type === 'hasil' && m.ok);
  k[0].tutup();
  const k2 = await Klien.tablet(s.ws, kioskUji(1));
  const st = await k2.state((x) => x.status === 'MAIN');
  assert.equal(st.tampilan.skor, 3);
  assert.equal(st.tampilan.pesan.find((p: any) => p.id === 'p1').jawaban.pilihan, 'B');
  const status = await (await fetch(s.base + '/api/status')).json();
  assert.equal(status.peserta, 1);
  k2.tutup();
  await s.tutup();
});

test('tablet ke-29 mendapat error PENUH', async () => {
  const { s, k } = await siap(28);
  const k29 = await Klien.tablet(s.ws, kioskUji(29));
  const e = await k29.tunggu((m) => m.type === 'error');
  assert.equal(e.error.kode, 'PENUH');
  assert.equal(e.error.pesan, 'Kelas sudah penuh (28 peserta). Hubungi trainer.');
  for (const x of [...k, k29]) x.tutup();
  await s.tutup();
});

test('halo tanpa nomor tablet → error TANPA_TABLET', async () => {
  const { s, k } = await siap();
  const asing = await Klien.tablet(s.ws, {});
  const e = await asing.tunggu((m) => m.type === 'error');
  assert.equal(e.error.kode, 'TANPA_TABLET');
  assert.equal(e.error.pesan, 'Buka Data Analytics dari tombol Kiosk di tablet.');
  k[0].tutup();
  asing.tutup();
  await s.tutup();
});

test('peserta terlambat bisa bergabung saat MAIN dan menjawab', async () => {
  const { s, k } = await siap();
  await mulai(s);
  s.maju(12 * 60_000);
  const telat = await Klien.tablet(s.ws, kioskUji(9, 'Telat'));
  const st = await telat.state((x) => x.status === 'MAIN' && x.tampilan.pesan.length > 0);
  assert.equal(st.pemain.nama, 'Telat');
  telat.kirim({ type: 'jawab', pesan: 'p1', jawaban: { pilihan: 'B' } });
  assert.equal((await telat.tunggu((m) => m.type === 'hasil')).ok, true);
  k[0].tutup();
  telat.tutup();
  await s.tutup();
});

test('laporan null selama MAIN; setelah akhiri: jawab ditolak WAKTU_HABIS, state berisi akhir + laporan', async () => {
  const { s, k } = await siap();
  await mulai(s);
  const main = await k[0].state((x) => x.status === 'MAIN');
  assert.equal(main.laporan, null);
  assert.equal(main.akhir, null);
  await s.gm('/api/gm/timer', { op: 'akhiri' });
  const st = await k[0].state((x) => x.status === 'SELESAI');
  assert.ok(st.laporan.skorMaks > 0);
  assert.equal(st.akhir.jenis, 'perluBelajar');
  assert.equal(typeof st.akhir.isi, 'string');
  assert.ok(st.akhir.dari.nama);
  k[0].kirim({ type: 'jawab', pesan: 'p1', jawaban: { pilihan: 'B' } });
  const h = await k[0].tunggu((m) => m.type === 'hasil');
  assert.equal(h.ok, false);
  assert.equal(h.error.kode, 'WAKTU_HABIS');
  k[0].tutup();
  await s.tutup();
});

test('tablet yang halo sebelum sesi dibuat otomatis terdaftar saat sesi dibuat', async () => {
  const s = await nyalakan();
  const k = await Klien.tablet(s.ws, kioskUji(4, 'Awal'));
  await k.state((x) => x.status === 'TANPA_SESI');
  await s.gm('/api/gm/sesi', { skenario: 'mini' });
  const st = await k.state((x) => x.status === 'LOBI');
  assert.equal(st.pemain.nama, 'Awal');
  k.tutup();
  await s.tutup();
});

test('frame rusak (null, angka, tanpa type) tidak mematikan server', async () => {
  const { s, k } = await siap();
  const raw = await Klien.buka(s.ws);
  for (const f of ['null', '42', '"teks"', '[]', '{}', '{"type":"jawab"}', '{"type":"halo","kiosk":null}']) raw.kirim(JSON.parse(f));
  await mulai(s);
  const st = await k[0].state((x) => x.status === 'MAIN');
  assert.equal(st.status, 'MAIN');
  raw.tutup();
  k[0].tutup();
  await s.tutup();
});

test('jawab saat jeda ditolak DIJEDA, skor tetap', async () => {
  const { s, k } = await siap();
  await mulai(s);
  await k[0].state((x) => x.status === 'MAIN' && x.tampilan.pesan.some((p: any) => p.id === 'p1'));
  assert.equal((await s.gm('/api/gm/timer', { op: 'jeda' })).status, 200);
  k[0].kirim({ type: 'jawab', pesan: 'p1', jawaban: { pilihan: 'B' } });
  const h = await k[0].tunggu((m) => m.type === 'hasil');
  assert.equal(h.ok, false);
  assert.equal(h.error.kode, 'DIJEDA');
  const st = await k[0].state();
  assert.equal(st.tampilan.skor, 0);
  k[0].tutup();
  await s.tutup();
});
