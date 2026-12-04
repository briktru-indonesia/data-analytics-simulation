// Foto tokoh di skenario harus ada di web/public (dibundel, offline). Ritel wajib berfoto untuk ketujuh tokohnya.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { daftarSkenario, muatSkenarioDariFolder } from '../src/skenario.ts';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
const DIR = join(ROOT, 'skenario');
const PUBLIK = join(ROOT, 'web', 'public');

test('setiap foto tokoh ada di web/public', () => {
  for (const info of daftarSkenario(DIR)) {
    const sk = muatSkenarioDariFolder(DIR, info.id);
    for (const t of sk.tokoh) {
      if (!t.foto) continue;
      assert.ok(!t.foto.includes('..') && !/^[a-z]+:|^\/\//i.test(t.foto), `${info.id}/${t.id}: foto harus path lokal`);
      assert.ok(existsSync(join(PUBLIK, t.foto.replace(/^\//, ''))), `${info.id}/${t.id}: berkas ${t.foto} tidak ada`);
    }
  }
});

test('ketujuh tokoh Ritel punya foto', () => {
  const sk = muatSkenarioDariFolder(DIR, 'ritel');
  assert.equal(sk.tokoh.length, 7);
  for (const t of sk.tokoh) assert.ok(t.foto, `ritel/${t.id} belum punya foto`);
});
