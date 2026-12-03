// Memeriksa semua skenario di folder skenario/. Keluar kode 1 bila ada masalah.
// Jalankan: npm run cek-skenario

import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdirSync, existsSync } from 'node:fs';
import { cekSkenario } from '@data-analytics/engine';
import { muatSkenarioDariFolder } from '../server/src/skenario.ts';

const dir = join(fileURLToPath(new URL('..', import.meta.url)), 'skenario');
let gagal = 0;
let n = 0;
for (const d of readdirSync(dir, { withFileTypes: true })) {
  if (!d.isDirectory() || !existsSync(join(dir, d.name, 'skenario.yaml'))) continue;
  n++;
  let masalah: string[];
  try {
    masalah = cekSkenario(muatSkenarioDariFolder(dir, d.name));
  } catch (e) {
    masalah = [(e as Error).message];
  }
  if (masalah.length) {
    gagal++;
    console.log(`✗ ${d.name}`);
    for (const m of masalah) console.log(`   - ${m}`);
  } else console.log(`✓ ${d.name}`);
}
console.log(n === 0 ? 'Belum ada skenario.' : `${n - gagal} dari ${n} skenario lulus.`);
process.exit(gagal ? 1 : 0);
