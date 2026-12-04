import { test } from 'node:test';
import assert from 'node:assert/strict';
import { labelSkor } from '../src/interaksi/PopSkor.tsx';

const h = (bonusCepat: number) => ({ pesan: 'k1', poin: { MI: 3 }, kepercayaan: 10, terbaik: true, bonusCepat });

test('labelSkor: tanda cepat hanya bila ada bonus', () => {
  assert.ok(labelSkor(h(0.1)).some((l) => l.teks === '⚡ Cepat +0,1'));
  assert.ok(!labelSkor(h(0)).some((l) => l.teks.includes('Cepat')));
});
