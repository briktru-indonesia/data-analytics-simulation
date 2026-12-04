import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sumberFoto } from '../src/layar/foto.ts';

test('sumberFoto: path relatif aman jadi URL lokal; selain itu null', () => {
  assert.equal(sumberFoto('foto/ritel/ratna.jpg'), '/foto/ritel/ratna.jpg');
  assert.equal(sumberFoto('/foto/a.jpg'), '/foto/a.jpg');
  assert.equal(sumberFoto(undefined), null);
  assert.equal(sumberFoto(''), null);
  assert.equal(sumberFoto('https://contoh.com/a.jpg'), null);
  assert.equal(sumberFoto('//contoh.com/a.jpg'), null);
  assert.equal(sumberFoto('../rahasia.jpg'), null);
  assert.equal(sumberFoto('foto/../../x.jpg'), null);
});
