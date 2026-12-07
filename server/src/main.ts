// Titik masuk server: pilih IP, pulihkan sesi aktif, dengar di 0.0.0.0:3001, tulis file tombol Kiosk.

import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { kioskUrl, pickHostIp, SessionStore, writeKioskFile } from '@briktru-play/core/server';
import { buildApp, NAMA_PRODUK } from './app.ts';
import { dirEksporBawaan } from './ekspor/ekspor.ts';
import { SesiGame, type MetaSesiGame } from './sesiGame.ts';

export const PORT = Number(process.env.PORT ?? 3001);
export const FILE_KIOSK = '6. Data Analytics.txt';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const dirSkenario = join(ROOT, 'skenario');
const store = new SessionStore<MetaSesiGame>(join(ROOT, 'data', 'sessions'));

let sesi: SesiGame | null = null;
const aktif = store.activeId();
if (aktif) {
  try {
    const r = SesiGame.pulihkan(store, dirSkenario, aktif);
    sesi = r.sesi;
    console.log(`Sesi ${aktif} dipulihkan: ${r.laporan.aksi} aksi${r.laporan.dibuang ? ', 1 baris rusak dibuang' : ''}${r.laporan.selisih ? `, ${r.laporan.selisih} SELISIH (hubungi tim teknis)` : ''}.`);
  } catch (e) {
    console.error(`[!] Sesi ${aktif} gagal dipulihkan: ${(e as Error).message}`);
  }
}

const dirEkspor = process.env.EKSPOR_DIR || dirEksporBawaan();
const app = buildApp({ store, dirSkenario, sesi, webDir: join(ROOT, 'web', 'dist'), dirEkspor });
await app.listen({ host: '0.0.0.0', port: PORT });

const ip = pickHostIp()?.address ?? '127.0.0.1';
const file = writeKioskFile(join(ROOT, 'kiosk'), FILE_KIOSK, ip, PORT);
console.log(`${NAMA_PRODUK}`);
console.log(`Server menyala di http://${ip}:${PORT}/`);
console.log(`File tombol Kiosk: ${file}`);
console.log(`Isi: ${kioskUrl(ip, PORT)}`);
console.log(`Hasil ekspor disimpan di: ${dirEkspor}`);
