import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SKRIP = fileURLToPath(new URL('../../../scripts/sinkron-core.mjs', import.meta.url));
const VERSI = readFileSync(new URL('../VERSION', import.meta.url), 'utf8').trim();
const jalankan = (tujuan: string) => spawnSync(process.execPath, [SKRIP, tujuan], { encoding: 'utf8' });

test('sinkron: menyalin inti (tanpa test/node_modules) dan menulis SINKRON.json', () => {
  const tujuan = mkdtempSync(join(tmpdir(), 'tujuan-'));
  writeFileSync(join(tujuan, 'package.json'), '{}');
  const r = jalankan(tujuan);
  assert.equal(r.status, 0, r.stderr);
  const inti = join(tujuan, 'packages', 'core');
  assert.ok(existsSync(join(inti, 'server', 'sesi.ts')));
  assert.ok(existsSync(join(inti, 'VERSION')));
  assert.equal(existsSync(join(inti, 'test')), false);
  assert.equal(existsSync(join(inti, 'node_modules')), false);
  const s = JSON.parse(readFileSync(join(inti, 'SINKRON.json'), 'utf8'));
  assert.equal(s.versi, VERSI);
  assert.equal(s.dari, 'briktru-indonesia/data-analytics-simulation');
  assert.match(s.tanggal, /^\d{4}-\d{2}-\d{2}T/);
});

test('sinkron: tujuan tanpa package.json → kode 1 dengan pesan Bahasa Indonesia', () => {
  const r = jalankan(mkdtempSync(join(tmpdir(), 'kosong-')));
  assert.equal(r.status, 1);
  assert.match(r.stderr, /bukan repo/);
});
