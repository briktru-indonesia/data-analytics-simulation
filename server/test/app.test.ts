import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../src/app.ts';
import { SesiGame } from '../src/sesiGame.ts';
import { dirSkenarioUji, storeUji } from './helpers.ts';

test('GET /api/status tanpa sesi → sesi null', async () => {
  const app = buildApp({ store: storeUji(), dirSkenario: dirSkenarioUji() });
  const r = await app.inject({ method: 'GET', url: '/api/status' });
  assert.equal(r.statusCode, 200);
  assert.deepEqual(r.json(), { sesi: null, status: null, skenario: null, peserta: 0, sisaDetik: null });
  await app.close();
});

test('GET /api/status dengan sesi aktif', async () => {
  const store = storeUji();
  const dir = dirSkenarioUji();
  const sesi = SesiGame.buat(store, dir, 'mini', Date.now());
  const app = buildApp({ store, dirSkenario: dir, sesi });
  const r = (await app.inject({ method: 'GET', url: '/api/status' })).json();
  assert.equal(r.sesi, sesi.id);
  assert.equal(r.status, 'LOBI');
  assert.equal(r.skenario, 'mini');
  assert.equal(r.sisaDetik, 1800);
  await app.close();
  sesi.close();
});

test('GET /api/skenario memuat daftar skenario', async () => {
  const app = buildApp({ store: storeUji(), dirSkenario: dirSkenarioUji() });
  const r = await app.inject({ method: 'GET', url: '/api/skenario' });
  assert.deepEqual(r.json(), [{ id: 'mini', judul: 'Skenario Mini untuk Tes', industri: 'Ritel', tingkat: 1 }]);
  await app.close();
});

test('GET / menampilkan nama produk', async () => {
  const app = buildApp({ store: storeUji(), dirSkenario: dirSkenarioUji() });
  const r = await app.inject({ method: 'GET', url: '/' });
  assert.match(r.body, /Briktru Play!: Data Analytics Simulation/);
  await app.close();
});
