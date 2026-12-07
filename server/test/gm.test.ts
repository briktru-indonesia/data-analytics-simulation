// Rute GM ber-PIN (sementara, sebelum konsol GM di M4).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { nyalakan } from './wsHelpers.ts';
import { dirSkenarioUji, storeUji } from './helpers.ts';
import { SesiGame } from '../src/sesiGame.ts';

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

test('jalur GM yang di-encode (%67m) tetap butuh PIN', async () => {
  const s = await nyalakan();
  for (const path of ['/api/%67m/sesi', '/api/gm%2Fsesi', '/api/GM/sesi']) {
    const r = await fetch(s.base + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ skenario: 'mini' }) });
    assert.notEqual(r.status, 200, path);
  }
  const st = await (await fetch(s.base + '/api/status')).json();
  assert.equal(st.sesi, null);
  await s.tutup();
});

test('+menit ditolak setelah waktu habis (laporan sudah tampil), tetap bisa saat MAIN', async () => {
  const s = await nyalakan();
  await s.gm('/api/gm/sesi', { skenario: 'mini' });
  await s.gm('/api/gm/timer', { op: 'mulai' });
  assert.equal((await s.gm('/api/gm/timer', { op: 'tambah', detik: 60 })).status, 200);
  s.maju(60 * 60_000);
  const r = await s.gm('/api/gm/timer', { op: 'tambah', detik: 60 });
  assert.equal(r.status, 400);
  assert.equal(r.body.kode, 'SUDAH_SELESAI');
  assert.equal((await s.gm('/api/gm/sesi', {})).status, 409);
  await s.tutup();
});

test('reset sesi SELESAI sebelum ekspor → 409 BELUM_EKSPOR; setelah ekspor → 200', async () => {
  const store = storeUji();
  const dirSkenario = dirSkenarioUji();
  const sesi = SesiGame.buat(store, dirSkenario, 'mini', 1_000);
  sesi.timer({ op: 'mulai' }, 'gm', 1_000);
  sesi.timer({ op: 'akhiri' }, 'gm', 2_000);
  const s = await nyalakan({ store, dirSkenario, sesi });
  const r = await s.gm('/api/gm/reset');
  assert.equal(r.status, 409);
  assert.deepEqual(r.body, { kode: 'BELUM_EKSPOR', pesan: 'Ekspor hasil dulu sebelum menghapus sesi.' });
  assert.ok(existsSync(store.dir(sesi.id)));
  sesi.tandaiEkspor({ folder: '/tmp/x', pada: new Date().toISOString(), jumlah: 2 });
  assert.equal((await s.gm('/api/gm/reset')).status, 200);
  assert.equal(existsSync(store.dir(sesi.id)), false);
  await s.tutup();
});

test('reset saat MAIN tetap boleh (membatalkan kelas bermasalah)', async () => {
  const s = await nyalakan();
  await s.gm('/api/gm/sesi', { skenario: 'mini' });
  await s.gm('/api/gm/timer', { op: 'mulai' });
  assert.equal((await s.gm('/api/gm/reset')).status, 200);
  await s.tutup();
});
