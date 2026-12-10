// Penjaga: berkas skenario (termasuk data/*.csv) harus ikut git, supaya salinan di Laptop Server lengkap.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const semua = (dir: string): string[] => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? semua(join(dir, f)) : [join(dir, f)]));

test('berkas skenario dan fixture tidak diabaikan git', (t) => {
  try {
    execFileSync('git', ['--version'], { stdio: 'ignore' });
  } catch {
    return t.skip('git tidak tersedia');
  }
  const berkas = [...semua(join(ROOT, 'skenario')), ...semua(join(ROOT, 'engine', 'test', 'fixture'))].map((f) => relative(ROOT, f).replace(/\\/g, '/'));
  const diabaikan = berkas.filter((f) => {
    try {
      execFileSync('git', ['check-ignore', '-q', f], { cwd: ROOT, stdio: 'ignore' });
      return true; // exit 0 = diabaikan
    } catch {
      return false;
    }
  });
  assert.deepEqual(diabaikan, []);
});
