import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatBaru } from '../src/layar/chatBaru.ts';
import type { PesanTampil } from '../src/tipe.ts';

const p = (id: string, kanal: 'email' | 'chat', munculDetik: number, status: PesanTampil['status'] = 'baru') =>
  ({ id, kanal, munculDetik, status, dari: 'x', judul: { id: id }, isi: { id: '' } }) as PesanTampil;

test('chat baru tertua yang belum diumumkan', () => {
  const daftar = [p('c300', 'chat', 300), p('c120', 'chat', 120), p('e1', 'email', 60)];
  assert.equal(chatBaru(daftar, new Set())?.id, 'c120');
  assert.equal(chatBaru(daftar, new Set(['c120']))?.id, 'c300');
  assert.equal(chatBaru(daftar, new Set(['c120', 'c300'])), null);
});

test('chat dibaca/dijawab tidak diumumkan; tanpa chat → null', () => {
  assert.equal(chatBaru([p('a', 'chat', 10, 'dibaca'), p('b', 'chat', 20, 'dijawab')], new Set()), null);
  assert.equal(chatBaru([p('e', 'email', 5)], new Set()), null);
  assert.equal(chatBaru([], new Set()), null);
});
