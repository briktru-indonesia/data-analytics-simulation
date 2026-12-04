// Bonus kecepatan: hanya jawaban terbaik, paling lambat 120 detik setelah pesan muncul (atau sejak bergabung).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BATAS_CEPAT_DETIK, BONUS_CEPAT, Permainan } from '../src/permainan.ts';
import { muatFixture } from './helpers.ts';

const baru = (gabung = 0) => new Permainan(muatFixture(), gabung);

test('konstanta bonus', () => {
  assert.equal(BONUS_CEPAT, 0.1);
  assert.equal(BATAS_CEPAT_DETIK, 120);
});

test('jawaban terbaik dalam 120 detik → bonusCepat 0,1', () => {
  assert.equal(baru().jawab('p1', { pilihan: 'B' }, 120).bonusCepat, 0.1);
});

test('jawaban terbaik pada detik ke-121 → 0', () => {
  assert.equal(baru().jawab('p1', { pilihan: 'B' }, 121).bonusCepat, 0);
});

test('jawaban cukup/keliru secepat apa pun → 0', () => {
  const g = baru();
  const h = g.jawab('p1', { pilihan: 'A' }, 5);
  assert.equal(h.terbaik, false);
  assert.equal(h.bonusCepat, 0);
});

test('peserta terlambat: jatah dihitung dari detik bergabung', () => {
  assert.equal(baru(600).jawab('p1', { pilihan: 'B' }, 700).bonusCepat, 0.1);
  assert.equal(baru(600).jawab('p1', { pilihan: 'B' }, 721).bonusCepat, 0);
});

test('bonus tidak mengubah skor, persen, bintang, akhir; laporan.bonus terisi', () => {
  const cepat = baru();
  const lambat = baru();
  cepat.jawab('p1', { pilihan: 'B' }, 10);
  lambat.jawab('p1', { pilihan: 'B' }, 500);
  const a = cepat.laporan(1800);
  const b = lambat.laporan(1800);
  assert.deepEqual([a.skor, a.persen, a.bintang, a.akhir], [b.skor, b.persen, b.bintang, b.akhir]);
  assert.equal(a.bonus, 0.1);
  assert.equal(b.bonus, 0);
  assert.equal(cepat.tampilan(20).bonus, 0.1);
  assert.equal(cepat.tampilan(20).skor, lambat.tampilan(600).skor);
});

test('jumlah 3 bonus = 0,3 tepat', () => {
  const g = baru();
  g.jawab('p1', { pilihan: 'B' }, 10);
  g.jawab('p2', { angka: 4.3 }, 130);
  g.jawab('p3', { pilihan: 'A' }, 310);
  assert.equal(g.laporan(1800).bonus, 0.3);
});

test('bonus hanya untuk keputusan utama: pesan susulan tidak memberi bonus (total maks. 1,0)', () => {
  const g = baru();
  assert.equal(g.jawab('p6', { pilihan: 'A' }, 12 * 60 + 5).bonusCepat, 0.1); // memicu susulan p8
  const h = g.jawab('p8', { pilihan: 'A' }, 12 * 60 + 10);
  assert.equal(h.terbaik, true);
  assert.equal(h.bonusCepat, 0);
});
