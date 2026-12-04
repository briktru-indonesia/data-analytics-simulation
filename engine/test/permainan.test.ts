import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Permainan } from '../src/permainan.ts';
import { GameError } from '../src/types.ts';
import { muatFixture } from './helpers.ts';

const baru = () => new Permainan(muatFixture());
const terlihat = (g: Permainan, d: number) => g.tampilan(d).pesan.map((p) => p.id);
const kode = (k: string) => (e: unknown) => e instanceof GameError && e.kode === k;

test('pesan muncul sesuai menit', () => {
  const g = baru();
  assert.deepEqual(terlihat(g, 0), ['p1']);
  assert.deepEqual(terlihat(g, 299), ['p1', 'p2']);
  assert.deepEqual(terlihat(g, 300), ['p1', 'p2', 'p3']);
});

test('pilihan terbaik: poin 3, kepercayaan naik, balasan, terbaik:true', () => {
  const g = baru();
  const h = g.jawab('p1', { pilihan: 'B' }, 10);
  assert.deepEqual(h, { pesan: 'p1', poin: { MI: 3 }, kepercayaan: 10, balasan: { id: 'Tepat.' }, terbaik: true, bonusCepat: 0.1 });
  assert.equal(g.tampilan(10).kepercayaan, 60);
  assert.equal(g.tampilan(10).skor, 3);
  assert.equal(g.jawab('p2', { angka: 1 }, 130).terbaik, false);
});

test('angka: dalam toleransi → benar, di luar → salah', () => {
  const g = baru();
  assert.deepEqual(g.jawab('p2', { angka: 4.4 }, 130).poin, { ID: 3 });
  const g2 = baru();
  assert.deepEqual(g2.jawab('p2', { angka: 4.6 }, 130).poin, { ID: 0 });
});

test('tandai: tepat, sebagian, salah', () => {
  const pada = (baris: number[]) => baru().jawab('p4', { baris }, 500).poin;
  assert.deepEqual(pada([2, 1]), { ID: 3 });
  assert.deepEqual(pada([1]), { ID: 1 });
  assert.deepEqual(pada([1, 3]), { ID: 0 });
  assert.deepEqual(pada([]), { ID: 0 });
});

test('urutkan: tepat, dua teratas, salah; bukan permutasi → JAWABAN_TIDAK_SAH', () => {
  const pada = (urutan: string[]) => baru().jawab('p5', { urutan }, 600).poin;
  assert.deepEqual(pada(['b', 'a', 'd', 'c']), { MI: 3 });
  assert.deepEqual(pada(['b', 'a', 'c', 'd']), { MI: 2 });
  assert.deepEqual(pada(['a', 'b', 'd', 'c']), { MI: 0 });
  assert.throws(() => baru().jawab('p5', { urutan: ['a', 'b'] }, 600), kode('JAWABAN_TIDAK_SAH'));
});

test('jawaban ditolak: ganda, belum muncul, bukan jenisnya, pesan tidak ada', () => {
  const g = baru();
  g.jawab('p1', { pilihan: 'B' }, 5);
  assert.throws(() => g.jawab('p1', { pilihan: 'A' }, 6), kode('SUDAH_DIJAWAB'));
  assert.throws(() => g.jawab('p2', { angka: 4.3 }, 60), kode('BELUM_MUNCUL'));
  assert.throws(() => g.jawab('p2', { pilihan: 'A' }, 130), kode('JAWABAN_TIDAK_SAH'));
  assert.throws(() => g.jawab('p1x', { pilihan: 'A' }, 130), kode('PESAN_TIDAK_ADA'));
  assert.equal(g.tampilan(130).skor, 3);
});

test('batas waktu: lewat → KEDALUWARSA, lewatBatas terhitung tepat sekali', () => {
  const g = baru();
  assert.equal(g.tampilan(600).pesan.find((p) => p.id === 'p3')?.status, 'baru');
  assert.throws(() => g.jawab('p3', { pilihan: 'A' }, 601), kode('KEDALUWARSA'));
  const t = g.tampilan(700);
  const p3 = t.pesan.find((p) => p.id === 'p3')!;
  assert.equal(p3.status, 'kedaluwarsa');
  assert.equal(p3.batasDetik, 600);
  assert.equal(t.kepercayaan, 40);
  assert.equal(g.tampilan(1700).kepercayaan, 40);
});

test('susulan muncul segera; pesan bersyarat hanya bila pilihan cocok', () => {
  const g = baru();
  g.jawab('p1', { pilihan: 'B' }, 5);
  assert.ok(!terlihat(g, 1000).includes('p9'));
  assert.ok(!terlihat(g, 1000).includes('p8'));
  g.jawab('p6', { pilihan: 'A' }, 750);
  assert.ok(terlihat(g, 750).includes('p8'));
  const g2 = baru();
  g2.jawab('p1', { pilihan: 'A' }, 5);
  assert.ok(!terlihat(g2, 959).includes('p9'));
  assert.ok(terlihat(g2, 960).includes('p9'));
});

test('tampilan tidak membocorkan kunci jawaban pesan yang belum dijawab', () => {
  const g = baru();
  const belum = g.tampilan(1800).pesan.filter((p) => p.status === 'baru' || p.status === 'dibaca');
  assert.equal(belum.length, 7);
  const json = JSON.stringify(belum);
  for (const k of ['"hasil"', '"benar"', '"barisBenar"', '"urutanBenar"', '"toleransi"', '"hasilTepat"', '"poin"', '"hitung"'])
    assert.equal(json.includes(k), false, `bocor: ${k}`);
  g.jawab('p1', { pilihan: 'B' }, 1);
  assert.equal(g.tampilan(2).pesan[0].hasil?.terbaik, true);
});

test('kepercayaan dijepit 0–100', () => {
  const g = baru();
  g.jawab('p1', { pilihan: 'A' }, 1);
  g.jawab('p2', { angka: 0 }, 130);
  g.jawab('p3', { pilihan: 'B' }, 310);
  g.jawab('p4', { baris: [0] }, 490);
  g.jawab('p5', { urutan: ['a', 'b', 'c', 'd'] }, 610);
  g.jawab('p6', { pilihan: 'B' }, 730);
  g.jawab('p7', { pilihan: 'B' }, 850);
  g.jawab('p9', { pilihan: 'B' }, 970);
  g.jawab('p10', { pilihan: 'B' }, 1090);
  assert.equal(g.tampilan(1100).kepercayaan, 5);
  const h = baru();
  h.jawab('p1', { pilihan: 'B' }, 1);
  h.jawab('p2', { angka: 4.3 }, 130);
  h.jawab('p3', { pilihan: 'A' }, 310);
  h.jawab('p4', { baris: [1, 2] }, 490);
  h.jawab('p5', { urutan: ['b', 'a', 'd', 'c'] }, 610);
  h.jawab('p6', { pilihan: 'A' }, 730);
  h.jawab('p8', { pilihan: 'A' }, 740);
  h.jawab('p7', { pilihan: 'A' }, 850);
  assert.equal(h.tampilan(1100).kepercayaan, 100);
});

test('laporan: skor, persen kompetensi, bintang, akhir', () => {
  const g = baru();
  g.jawab('p1', { pilihan: 'B' }, 1);
  g.jawab('p2', { angka: 4.3 }, 130);
  g.jawab('p3', { pilihan: 'C' }, 310);
  g.jawab('p4', { baris: [1, 2] }, 490);
  g.jawab('p5', { urutan: ['b', 'a', 'd', 'c'] }, 610);
  g.jawab('p6', { pilihan: 'A' }, 730);
  g.jawab('p7', { pilihan: 'A' }, 850);
  const l = g.laporan(1800);
  assert.equal(l.skorMaks, 24);
  assert.equal(l.skor, 19);
  assert.equal(l.persen, 79);
  assert.equal(l.bintang, 4);
  assert.equal(l.akhir, 'cukup');
  assert.deepEqual(l.kompetensi.RD, { poin: 1, maks: 6, persen: 17 });
  assert.deepEqual(l.kompetensi.MI, { poin: 6, maks: 6, persen: 100 });
  const p10 = l.keputusan.find((k) => k.pesan === 'p10')!;
  assert.equal(p10.jawaban, undefined);
  assert.equal(p10.terbaik, 'Batang horizontal urut');
  assert.equal(l.keputusan.find((k) => k.pesan === 'p5')!.terbaik, 'Poin B → Poin A → Poin D → Poin C');
});

test('peserta terlambat: pesan yang muncul sebelum bergabung tidak punya batas waktu', () => {
  const g = new Permainan(muatFixture(), 660);
  const p3 = g.tampilan(700).pesan.find((p) => p.id === 'p3')!;
  assert.equal(p3.status, 'baru');
  assert.equal(p3.batasDetik, undefined);
  assert.equal(g.tampilan(700).kepercayaan, 50);
  assert.equal(g.jawab('p3', { pilihan: 'A' }, 700).terbaik, true);
});

test('urutkan: urutan item yang tampil tidak membocorkan urutan benar, dan selalu sama', () => {
  const s = muatFixture();
  const i = s.pesan.find((p) => p.id === 'p5')!.interaksi;
  if (i?.jenis !== 'urutkan') throw new Error('fixture');
  const asli = i.item;
  i.item = i.urutanBenar.map((id) => asli.find((x) => x.id === id)!);
  const urutan = (g: Permainan) => {
    const i = g.tampilan(700).pesan.find((p) => p.id === 'p5')!.interaksi!;
    return i.jenis === 'urutkan' ? i.item.map((x) => x.id) : [];
  };
  const a = urutan(new Permainan(s));
  assert.notDeepEqual(a, ['b', 'a', 'd', 'c']);
  assert.deepEqual([...a].sort(), ['a', 'b', 'c', 'd']);
  assert.deepEqual(urutan(new Permainan(s)), a);
});

test('tanda penting diteruskan ke tampilan', () => {
  const t = baru().tampilan(1800);
  const p1 = t.pesan.find((p) => p.id === 'p1')!;
  assert.equal(p1.penting, true);
  assert.ok(t.pesan.filter((p) => p.id !== 'p1').every((p) => !('penting' in p)));
});

test('detikJawabTerakhir dan jumlahDijawab', () => {
  const g = baru();
  assert.equal(g.detikJawabTerakhir(), null);
  assert.equal(g.jumlahDijawab(), 0);
  g.jawab('p1', { pilihan: 'B' }, 30);
  g.jawab('p3', { pilihan: 'A' }, 400);
  assert.equal(g.detikJawabTerakhir(), 400);
  assert.equal(g.jumlahDijawab(), 2);
  assert.equal(g.jumlahDijawab(new Set(['p3', 'pX'])), 1);
});
