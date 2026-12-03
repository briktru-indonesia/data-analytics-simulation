import { test } from 'node:test';
import assert from 'node:assert/strict';
import { akhir, bintang } from '../src/skor.ts';

test('bintang dari persen skor', () => {
  assert.deepEqual([0, 19, 20, 39, 40, 59, 60, 79, 80, 100].map(bintang), [1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
});

test('akhir cerita dari persen skor', () => {
  assert.equal(akhir(49), 'perluBelajar');
  assert.equal(akhir(50), 'cukup');
  assert.equal(akhir(79), 'cukup');
  assert.equal(akhir(80), 'hebat');
});
