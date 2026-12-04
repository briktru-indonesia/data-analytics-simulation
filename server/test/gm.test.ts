// Rute GM ber-PIN (sementara, sebelum konsol GM di M4).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { nyalakan } from './wsHelpers.ts';

test('PIN salah → 403', async () => {
  const s = await nyalakan();
  const r = await s.gm('/api/gm/sesi', { skenario: 'mini' }, '0000');
  assert.equal(r.status, 403);
  assert.deepEqual(r.body, { kode: 'PIN', pesan: 'PIN salah.' });
  await s.tutup();
});

test('buat sesi, mulai, jeda, lanjut, akhiri', async () => {
  const s = await nyalakan();
  assert.equal((await s.gm('/api/gm/timer', { op: 'mulai' })).status, 400);
  const b = await s.gm('/api/gm/sesi', { skenario: 'mini' });
  assert.equal(b.status, 200);
  assert.equal(b.body.status, 'LOBI');
  assert.equal((await s.gm('/api/gm/timer', { op: 'mulai' })).body.status, 'MAIN');
  s.maju(60_000);
  assert.equal((await s.gm('/api/gm/timer', { op: 'jeda' })).body.sisaDetik, 1740);
  s.maju(60_000);
  assert.equal((await s.gm('/api/gm/timer', { op: 'lanjut' })).body.sisaDetik, 1740);
  assert.equal((await s.gm('/api/gm/timer', { op: 'akhiri' })).body.status, 'SELESAI');
  await s.tutup();
});

test('buat sesi saat MAIN → 409 SESI_AKTIF; skenario tidak ada → 400', async () => {
  const s = await nyalakan();
  assert.equal((await s.gm('/api/gm/sesi', { skenario: 'tidak-ada' })).status, 400);
  await s.gm('/api/gm/sesi', { skenario: 'mini' });
  await s.gm('/api/gm/timer', { op: 'mulai' });
  const r = await s.gm('/api/gm/sesi', { skenario: 'mini' });
  assert.equal(r.status, 409);
  assert.equal(r.body.kode, 'SESI_AKTIF');
  await s.tutup();
});

test('reset menutup sesi dan menghapus foldernya', async () => {
  const s = await nyalakan();
  const id = (await s.gm('/api/gm/sesi', { skenario: 'mini' })).body.sesi;
  assert.ok(existsSync(s.store.dir(id)));
  assert.equal((await s.gm('/api/gm/reset')).status, 200);
  assert.equal(existsSync(s.store.dir(id)), false);
  const st = await (await fetch(s.base + '/api/status')).json();
  assert.equal(st.sesi, null);
  await s.tutup();
});
