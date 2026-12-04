import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kirimBila } from '../src/kirim.ts';

test('kirimBila: hanya mengirim dan mengembalikan true bila soket terbuka', () => {
  const terkirim: string[] = [];
  const soket = (readyState: number) => ({ readyState, send: (s: string) => terkirim.push(s) });
  assert.equal(kirimBila(soket(1), { type: 'baca', pesan: 'k1' }), true);
  assert.equal(kirimBila(soket(3), { type: 'baca', pesan: 'k2' }), false);
  assert.equal(kirimBila(null, { type: 'baca', pesan: 'k3' }), false);
  assert.deepEqual(terkirim, ['{"type":"baca","pesan":"k1"}']);
});
