import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appendFileSync, existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ActionLog, readActionLog, SessionStore, StoreError, type EntriLog } from '../server/store.ts';

const tmp = () => mkdtempSync(join(tmpdir(), 'store-'));
const entri = (n: number): EntriLog => ({ n, t: 1000 + n, by: 'uji', type: 'aksi', args: { n }, ok: true });

test('log aksi: tulis 3 entri lalu baca kembali sama persis', () => {
  const file = join(tmp(), 'actions.jsonl');
  const log = new ActionLog(file, 0);
  [1, 2, 3].forEach((n) => log.append(entri(n)));
  log.close();
  const r = readActionLog(file);
  assert.deepEqual(r.entries, [entri(1), entri(2), entri(3)]);
  assert.equal(r.dibuang, 0);
});

test('log aksi: ekor terpotong dibuang, lalu dipotong sebelum menambah', () => {
  const file = join(tmp(), 'actions.jsonl');
  const log = new ActionLog(file, 0);
  log.append(entri(1));
  log.append(entri(2));
  log.close();
  appendFileSync(file, '{"n":3,"t":10');
  const r = readActionLog(file);
  assert.equal(r.entries.length, 2);
  assert.equal(r.dibuang, 1);
  const log2 = new ActionLog(file, r.validBytes);
  log2.append(entri(3));
  log2.close();
  assert.deepEqual(readActionLog(file).entries, [entri(1), entri(2), entri(3)]);
  assert.equal(readFileSync(file, 'utf8').split('\n').filter(Boolean).length, 3);
});

test('log aksi: kerusakan di tengah file = StoreError LOG_RUSAK', () => {
  const file = join(tmp(), 'actions.jsonl');
  appendFileSync(file, JSON.stringify(entri(1)) + '\nRUSAK\n' + JSON.stringify(entri(3)) + '\n');
  assert.throws(() => readActionLog(file), (e: unknown) => e instanceof StoreError && e.code === 'LOG_RUSAK');
});

test('SessionStore: meta, sesi aktif bertahan antar-instance, remove menghapus folder', () => {
  const root = tmp();
  const s = new SessionStore<{ id: string; status: string }>(root);
  s.create({ id: 'abc', status: 'LOBI' });
  s.setActive('abc');
  const s2 = new SessionStore<{ id: string; status: string }>(root);
  assert.equal(s2.activeId(), 'abc');
  assert.deepEqual(s2.loadMeta('abc'), { id: 'abc', status: 'LOBI' });
  s2.remove('abc');
  assert.equal(existsSync(join(root, 'abc')), false);
  assert.equal(s2.activeId(), null);
  assert.throws(() => s2.dir('../x'), (e: unknown) => e instanceof StoreError && e.code === 'ID_SESI');
});
