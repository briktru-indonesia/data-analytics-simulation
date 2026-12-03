import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TimerPermainan } from '../server/timer.ts';

test('timer: belum mulai → detik 0, status belum', () => {
  const t = new TimerPermainan(1800);
  assert.equal(t.detik(5000), 0);
  assert.equal(t.status(5000), 'belum');
  assert.equal(t.sisa(5000), 1800);
});

test('timer: jalan, jeda, lanjut', () => {
  const t = new TimerPermainan(1800);
  t.terapkan({ op: 'mulai' }, 0);
  assert.equal(t.detik(60_000), 60);
  assert.equal(t.status(60_000), 'jalan');
  t.terapkan({ op: 'jeda' }, 60_000);
  assert.equal(t.detik(120_000), 60);
  assert.equal(t.status(120_000), 'jeda');
  t.terapkan({ op: 'lanjut' }, 120_000);
  assert.equal(t.detik(180_000), 120);
  assert.equal(t.sisa(180_000), 1680);
});

test('timer: tambah menambah durasi; detik tidak melebihi durasi; habis', () => {
  const t = new TimerPermainan(1800);
  t.terapkan({ op: 'mulai' }, 0);
  t.terapkan({ op: 'tambah', detik: 60 }, 10_000);
  assert.equal(t.sisa(10_000), 1850);
  assert.equal(t.detik(3_000_000), 1860);
  assert.equal(t.status(3_000_000), 'habis');
  assert.equal(t.sisa(3_000_000), 0);
});

test('timer: akhiri → habis seketika, detik membeku', () => {
  const t = new TimerPermainan(1800);
  t.terapkan({ op: 'mulai' }, 0);
  t.terapkan({ op: 'akhiri' }, 90_000);
  assert.equal(t.status(100_000), 'habis');
  assert.equal(t.detik(500_000), 90);
  assert.equal(t.sisa(500_000), 0);
});
