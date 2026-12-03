import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const baca = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('VERSION berisi semver yang sama dengan package.json inti', () => {
  const versi = baca('VERSION');
  assert.match(versi, /^\d+\.\d+\.\d+\n?$/);
  assert.equal(versi.trim(), JSON.parse(baca('package.json')).version);
});
