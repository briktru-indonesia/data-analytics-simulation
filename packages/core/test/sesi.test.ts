import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Sesi, type Penerap } from '../server/sesi.ts';
import { readActionLog, SessionStore } from '../server/store.ts';

type Meta = { id: string; status: string };
type State = { n: number };
const penerap: Penerap<Meta, State> = {
  awal: () => ({ n: 0 }),
  terapkan(s, type, args) {
    if (type === 'tambah') return (s.n += (args as { x: number }).x);
    throw Object.assign(new Error('Aksi ditolak.'), { kode: 'DITOLAK' });
  },
};
const store = () => new SessionStore<Meta>(mkdtempSync(join(tmpdir(), 'sesi-')));

test('act mengubah state, mengembalikan hasil, dan mencatat log', () => {
  const st = store();
  const s = Sesi.create(st, { id: 's1', status: 'LOBI' }, penerap, 1000);
  assert.equal(s.act('tambah', { x: 2 }, 'uji', 1001), 2);
  assert.equal(s.act('tambah', { x: 3 }, 'uji', 1002), 5);
  assert.equal(s.state.n, 5);
  const log = readActionLog(st.logFile('s1')).entries;
  assert.deepEqual(log.map((e) => [e.n, e.type, e.ok, e.t, e.by]), [[1, 'tambah', true, 1001, 'uji'], [2, 'tambah', true, 1002, 'uji']]);
  assert.equal(st.activeId(), 's1');
  s.close();
});

test('aksi yang ditolak dicatat ok:false dengan kode, state tetap, error dilempar ulang', () => {
  const st = store();
  const s = Sesi.create(st, { id: 's2', status: 'LOBI' }, penerap, 0);
  s.act('tambah', { x: 1 }, 'uji', 1);
  assert.throws(() => s.act('aneh', {}, 'uji', 2), /Aksi ditolak/);
  assert.equal(s.state.n, 1);
  const e = readActionLog(st.logFile('s2')).entries[1];
  assert.equal(e.ok, false);
  assert.equal(e.err, 'DITOLAK');
  s.close();
});

test('restore memutar ulang log menjadi state yang sama', () => {
  const st = store();
  const s = Sesi.create(st, { id: 's3', status: 'LOBI' }, penerap, 0);
  s.act('tambah', { x: 4 }, 'uji', 1);
  assert.throws(() => s.act('aneh', {}, 'uji', 2));
  s.act('tambah', { x: 6 }, 'uji', 3);
  s.close();
  const { sesi, laporan } = Sesi.restore(st, 's3', penerap);
  assert.equal(sesi.state.n, 10);
  assert.deepEqual(laporan, { aksi: 3, ditolak: 1, dibuang: 0, selisih: 0 });
  assert.equal(sesi.act('tambah', { x: 1 }, 'uji', 4), 11);
  assert.equal(readActionLog(st.logFile('s3')).entries.at(-1)?.n, 4);
  sesi.close();
});
