// Keluar kode 1 jika tampilan (web/dist) perlu dibangun ulang: belum ada, atau ada sumber yang lebih baru.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath: aman untuk spasi (%20) dan huruf drive Windows.
const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, 'web', 'dist', 'index.html');
if (!existsSync(out)) process.exit(1);
const built = statSync(out).mtimeMs;

function newest(p) {
  if (!existsSync(p)) return 0;
  const st = statSync(p);
  if (!st.isDirectory()) return st.mtimeMs;
  return Math.max(0, ...readdirSync(p).map((f) => newest(join(p, f))));
}
// engine/src/types.ts ikut dibundel (nama kompetensi).
const sources = ['web/src', 'web/public', 'web/index.html', 'web/vite.config.ts', 'web/package.json', 'engine/src/types.ts'];
process.exit(Math.max(...sources.map((s) => newest(join(root, s)))) > built ? 1 : 0);
