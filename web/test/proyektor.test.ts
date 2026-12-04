import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kolomPapan, teksPeringkat } from '../src/proyektor/format.ts';

const baris = (peringkat: number) => ({ peringkat, nama: 'A', grup: null, skor: 10, bonus: 0, total: 10, persen: 50 });

test('teksPeringkat: angka, atau "=" bila sama dengan baris di atasnya', () => {
  const [a, b, c] = [baris(1), baris(1), baris(3)];
  assert.equal(teksPeringkat(a), '1');
  assert.equal(teksPeringkat(b, a), '=');
  assert.equal(teksPeringkat(c, b), '3');
});

test('kolomPapan: 2 kolom bila lebih dari 14 baris', () => {
  assert.equal(kolomPapan(10), 1);
  assert.equal(kolomPapan(14), 1);
  assert.equal(kolomPapan(15), 2);
  assert.equal(kolomPapan(28), 2);
});
