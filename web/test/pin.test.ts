import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pinTersimpan, simpanPin } from '../src/gm/pin.ts';

test('simpan lalu baca PIN; null menghapus', () => {
  const isi = new Map<string, string>();
  const simpan = { getItem: (k: string) => isi.get(k) ?? null, setItem: (k: string, v: string) => void isi.set(k, v), removeItem: (k: string) => void isi.delete(k) };
  assert.equal(pinTersimpan(simpan), null);
  simpanPin(simpan, '1357');
  assert.equal(pinTersimpan(simpan), '1357');
  assert.equal(isi.get('da-gm-pin'), '1357');
  simpanPin(simpan, null);
  assert.equal(pinTersimpan(simpan), null);
  assert.equal(isi.size, 0);
});
