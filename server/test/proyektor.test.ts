// Proyektor: urutan papan skor, mode 10 besar / semua, rata-rata grup, tanpa kunci atau jawaban.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { urutkanPapan } from '../src/stateProyektor.ts';
import type { BarisPeserta } from '../src/sesiGame.ts';
import { Klien, kioskUji, nyalakan, PIN } from './wsHelpers.ts';

const b = (nama: string, skor: number, bonus: number, detikTerakhir: number | null): BarisPeserta => ({
  tablet: nama,
  nama,
  grup: null,
  skor,
  bonus,
  persen: 0,
  dijawab: 0,
  detikTerakhir,
});

test('urutkanPapan: total, lalu jawaban terakhir lebih awal, lalu nama; tanpa jawaban paling akhir', () => {
  const p = urutkanPapan([b('Budi', 10, 0, 900), b('Ani', 10, 0, 600), b('Citra', 0, 0, null), b('Dodi', 10, 0, 600)]);
  assert.deepEqual(p.map((x) => x.nama), ['Ani', 'Dodi', 'Budi', 'Citra']);
  assert.deepEqual(p.map((x) => x.peringkat), [1, 1, 3, 4]);
});

test('bonus tidak pernah mengalahkan jawaban lebih tepat', () => {
  assert.deepEqual(urutkanPapan([b('Cepat', 30, 0.9, 100), b('Tepat', 32, 0, 1700)]).map((x) => x.nama), ['Tepat', 'Cepat']);
  assert.deepEqual(urutkanPapan([b('Lambat', 31, 0.2, 100), b('Gesit', 31, 0.9, 1700)]).map((x) => x.nama), ['Gesit', 'Lambat']);
  assert.equal(urutkanPapan([b('X', 31, 0.9, 1)])[0].total, 31.9);
});

async function kelas(n: number, grup = false) {
  const s = await nyalakan();
  await s.gm('/api/gm/sesi', { skenario: 'mini' });
  const t = await Promise.all([...Array(n)].map((_, i) => Klien.tablet(s.ws, { ...kioskUji(i + 1), ...(grup ? { grup: i % 2 ? 'Grup B' : 'Grup A' } : {}) })));
  for (const x of t) await x.state((st) => st.status === 'LOBI');
  const p = await Klien.buka(s.ws);
  p.kirim({ type: 'halo', peran: 'proyektor' });
  return { s, t, p };
}
const tutup = async (k: Awaited<ReturnType<typeof kelas>>) => {
  for (const x of [...k.t, k.p]) x.tutup();
  await k.s.tutup();
};

test('LOBI: jumlah peserta dan judul', async () => {
  const k = await kelas(2);
  const st = await k.p.state((x) => x.jumlahPeserta === 2);
  assert.equal(st.status, 'LOBI');
  assert.equal(st.maksPeserta, 28);
  assert.equal(typeof st.judul, 'string');
  await tutup(k);
});

test('mode sepuluh memotong 10, mode semua menampilkan semua', async () => {
  const k = await kelas(12);
  await k.s.gm('/api/gm/timer', { op: 'mulai' });
  assert.equal((await k.p.state((x) => x.status === 'MAIN')).papan.length, 10);
  const g = await Klien.buka(k.s.ws);
  g.kirim({ type: 'gm', pin: PIN, perintah: { op: 'proyektor', mode: 'semua' } });
  await g.tunggu((m) => m.type === 'hasilGm' && m.ok);
  const st = await k.p.state((x) => x.mode === 'semua');
  assert.equal(st.papan.length, 12);
  g.tutup();
  await tutup(k);
});

test('rata-rata grup hanya bila ada grup', async () => {
  const tanpa = await kelas(2);
  assert.deepEqual((await tanpa.p.state((x) => x.jumlahPeserta === 2)).grup, []);
  await tutup(tanpa);
  const dengan = await kelas(4, true);
  const st = await dengan.p.state((x) => x.jumlahPeserta === 4);
  assert.deepEqual(st.grup.map((g: any) => [g.grup, g.jumlah]), [['Grup A', 2], ['Grup B', 2]]);
  await tutup(dengan);
});

test('proyektor tidak pernah memuat kunci atau jawaban; SELESAI berisi tigaTeratas dan rataKompetensi', async () => {
  const k = await kelas(3);
  const semua: string[] = [];
  const kumpul = async (cocok: (x: any) => boolean) => {
    const st = await k.p.state(cocok);
    semua.push(JSON.stringify(st));
    return st;
  };
  await k.s.gm('/api/gm/timer', { op: 'mulai' });
  assert.equal((await kumpul((x) => x.status === 'MAIN')).akhir, null);
  k.t[0].kirim({ type: 'jawab', pesan: 'p1', jawaban: { pilihan: 'B' } });
  await k.t[0].tunggu((m) => m.type === 'hasil');
  await kumpul((x) => x.papan[0]?.skor === 3);
  await k.s.gm('/api/gm/timer', { op: 'akhiri' });
  const akhir = await kumpul((x) => x.status === 'SELESAI');
  assert.equal(akhir.akhir.tigaTeratas.length, 3);
  assert.equal(akhir.akhir.tigaTeratas[0].nama, 'Peserta 1');
  assert.deepEqual(Object.keys(akhir.akhir.rataKompetensi).sort(), ['ID', 'KV', 'MI', 'RD']);
  for (const j of semua)
    for (const kunci of ['"jawaban"', '"keputusan"', '"terbaik"', '"hasil"', '"barisBenar"', '"pesan"', '"laporan"']) assert.ok(!j.includes(kunci), kunci);
  await tutup(k);
});
