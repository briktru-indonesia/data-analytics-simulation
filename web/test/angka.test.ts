import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bacaAngka, pindah } from '../src/interaksi/angka.ts';

test('bacaAngka', () => {
  assert.equal(bacaAngka('4,3'), 4.3);
  assert.equal(bacaAngka('4.3'), 4.3);
  assert.equal(bacaAngka(' 4,3 % '), 4.3);
  assert.equal(bacaAngka('-2'), -2);
  assert.equal(bacaAngka(''), null);
  assert.equal(bacaAngka('abc'), null);
  assert.equal(bacaAngka('4,3,1'), null);
});

test('pindah', () => {
  assert.deepEqual(pindah(['a', 'b', 'c'], 2, 0), ['c', 'a', 'b']);
  assert.deepEqual(pindah(['a', 'b'], 0, 5), ['b', 'a']);
  assert.deepEqual(pindah(['a', 'b'], 0, -1), ['a', 'b']);
});
