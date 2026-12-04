import { test } from 'node:test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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

function webUji() {
  const dir = mkdtempSync(join(tmpdir(), 'web-'));
  writeFileSync(join(dir, 'index.html'), '<!doctype html><div id="app"></div>');
  return dir;
}

test('GET /gm dan /proyektor menyajikan index.html', async () => {
  const app = buildApp({ store: storeUji(), dirSkenario: dirSkenarioUji(), webDir: webUji() });
  for (const url of ['/gm', '/proyektor', '/gm?x=1']) {
    const r = await app.inject({ method: 'GET', url });
    assert.equal(r.statusCode, 200, url);
    assert.match(r.body, /id="app"/);
  }
  await app.close();
});

test('POST /api/logo ber-PIN, GET /api/logo/klien mengembalikan gambar; tanpa PIN 403', async () => {
  const app = buildApp({ store: storeUji(), dirSkenario: dirSkenarioUji(), gmPin: '1357' });
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);
  const dataUrl = `data:image/png;base64,${png.toString('base64')}`;
  assert.equal((await app.inject({ method: 'GET', url: '/api/logo/klien' })).statusCode, 404);
  const tanpa = await app.inject({ method: 'POST', url: '/api/logo', payload: { klien: dataUrl } });
  assert.equal(tanpa.statusCode, 403);
  const ok = await app.inject({ method: 'POST', url: '/api/logo', headers: { 'x-pin': '1357' }, payload: { klien: dataUrl } });
  assert.equal(ok.statusCode, 200);
  const r = await app.inject({ method: 'GET', url: '/api/logo/klien' });
  assert.equal(r.statusCode, 200);
  assert.equal(r.headers['content-type'], 'image/png');
  assert.deepEqual(r.rawPayload, png);
  assert.equal((await app.inject({ method: 'GET', url: '/api/logo/briktru' })).statusCode, 404);
  await app.close();
});
