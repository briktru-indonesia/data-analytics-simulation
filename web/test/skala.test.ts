import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABU, rentangSumbu, sudutPie, UTAMA, warnaSeri } from '../src/grafik/skala.ts';

test('rentangSumbu: mulai dari 0 kecuali sumbuMulai', () => {
  const a = rentangSumbu([45.3, 49.2]);
  assert.equal(a.min, 0);
  assert.ok(a.maks >= 49.2);
  assert.ok(a.centang.every((c) => c >= a.min && c <= a.maks));
  assert.ok(a.centang.length >= 4 && a.centang.length <= 7, String(a.centang));
  const b = rentangSumbu([45.3, 49.2], 45);
  assert.equal(b.min, 45);
  assert.ok(b.maks >= 49.2 && b.maks <= 51);
  assert.ok(b.centang.every((c) => c >= 45 && c <= b.maks));
});

test('rentangSumbu: nilai negatif dan semua nol', () => {
  assert.ok(rentangSumbu([-2, 5]).min <= -2);
  const z = rentangSumbu([0, 0]);
  assert.ok(z.maks > z.min);
});

test('sudutPie', () => {
  const s = sudutPie([1, 1, 2]);
  assert.ok(Math.abs(s[2].akhir - 2 * Math.PI) < 1e-9);
  assert.ok(Math.abs(s[2].akhir - s[2].mulai - Math.PI) < 1e-9);
  assert.equal(s[0].mulai, 0);
});

test('warnaSeri: sorot', () => {
  const w = warnaSeri(['A', 'B'], 'B');
  assert.equal(w[0], ABU);
  assert.equal(w[1], UTAMA);
  const p = warnaSeri(['A', 'B', 'C']);
  assert.equal(new Set(p).size, 3);
});
