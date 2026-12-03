// Menyalin inti bersama Briktru Play! (packages/core) ke repo game lain, mis. Team Trading.
// Pemakaian: node scripts/sinkron-core.mjs <path-repo-tujuan>
// Aturan: inti hanya diubah di repo ini. Naikkan packages/core/VERSION, lalu sinkron.

import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const asal = join(root, 'packages', 'core');
const arg = process.argv[2];

if (!arg) {
  console.error('Pemakaian: node scripts/sinkron-core.mjs <path-repo-tujuan>');
  process.exit(1);
}
const tujuanRepo = resolve(arg);
if (!existsSync(join(tujuanRepo, 'package.json'))) {
  console.error(`[!] ${tujuanRepo} bukan repo npm (tidak ada package.json). Sinkron dibatalkan.`);
  process.exit(1);
}

const tujuan = join(tujuanRepo, 'packages', 'core');
rmSync(tujuan, { recursive: true, force: true });
cpSync(asal, tujuan, {
  recursive: true,
  filter: (src) => !['node_modules', 'test'].includes(basename(src)) || src === asal,
});

let commit = null;
try {
  commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
} catch {
  // bukan repo git: biarkan null
}
const versi = readFileSync(join(asal, 'VERSION'), 'utf8').trim();
writeFileSync(
  join(tujuan, 'SINKRON.json'),
  JSON.stringify({ versi, dari: 'briktru-indonesia/data-analytics-simulation', commit, tanggal: new Date().toISOString() }, null, 2) + '\n',
);
console.log(`[OK] Inti Briktru Play! v${versi} disalin ke ${tujuan}`);
