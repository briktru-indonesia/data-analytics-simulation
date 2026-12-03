// Keluar kode 1 jika dependensi perlu dipasang ulang (npm ci): belum ada, atau package-lock.json lebih baru
// dari pemasangan terakhir (mis. setelah git pull yang menambah paket).
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath: aman untuk spasi (%20) dan huruf drive Windows.
const root = fileURLToPath(new URL('..', import.meta.url));
const installed = join(root, 'node_modules', '.package-lock.json');
if (!existsSync(installed)) process.exit(1);
process.exit(statSync(join(root, 'package-lock.json')).mtimeMs > statSync(installed).mtimeMs ? 1 : 0);
