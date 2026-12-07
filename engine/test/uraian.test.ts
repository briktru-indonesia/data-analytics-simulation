import { test } from 'node:test';
import assert from 'node:assert/strict';
import { uraianJawaban, uraianTerbaik, uraianTerbaikBerhuruf } from '../src/permainan.ts';
import type { Interaksi } from '../src/types.ts';
import { muatFixture } from './helpers.ts';

const sk = muatFixture();
const i = (id: string) => sk.pesan.find((p) => p.id === id)!.interaksi! as any;

test('uraianJawaban: tiap jenis interaksi', () => {
  const pilih = i('p1');
  assert.equal(uraianJawaban(pilih, undefined), 'Tidak dijawab');
  assert.equal(uraianJawaban(pilih, { pilihan: pilih.pilihan[1].id }), 'B. ' + pilih.pilihan[1].teks.id);
  assert.equal(uraianJawaban(pilih, { pilihan: 'ZZ' }), 'Pilihan ZZ');
  assert.equal(uraianJawaban(i('p3'), { pilihan: i('p3').pilihan[0].id }), 'A. ' + i('p3').pilihan[0].teks.id);
  assert.equal(uraianJawaban(i('p2'), { angka: 12.5 }), '12,5');
  assert.equal(uraianJawaban(i('p4'), { baris: [0, 3] }), 'Baris 1, 4');
  const u = i('p5') as Extract<Interaksi, { jenis: 'urutkan' }>;
  assert.equal(uraianJawaban(u, { urutan: [...u.urutanBenar] }), u.urutanBenar.map((id) => u.item.find((x) => x.id === id)!.teks.id).join(' → '));
});

test('uraianTerbaikBerhuruf: pilih berhuruf, jenis lain = uraianTerbaik', () => {
  const pilih = i('p1');
  const s = uraianTerbaikBerhuruf(pilih);
  assert.match(s, /^[A-H]\. /);
  assert.ok(s.endsWith(uraianTerbaik(pilih)));
  assert.equal(uraianTerbaikBerhuruf(i('p2')), uraianTerbaik(i('p2')));
  assert.equal(uraianTerbaikBerhuruf(i('p5')), uraianTerbaik(i('p5')));
});
