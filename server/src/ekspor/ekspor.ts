// Ekspor hasil sesi SELESAI ke satu folder di Laptop Server (Dokumen\Briktru Ekspor\<tanggal jam perusahaan>).
// Berhasil → status ekspor ditandai di meta sesi (Reset sesi SELESAI menunggu ini).

import { existsSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { GameError } from '@data-analytics/engine';
import type { KonteksGame } from '../gm.ts';
import type { InfoEkspor } from '../sesiGame.ts';
import { tulisArsip } from './arsip.ts';
import { bangunDataEkspor, berkasLaporan, namaFolderEkspor } from './data.ts';
import { tulisLaporanPdf } from './pdf.ts';
import { tulisRekapXlsx } from './xlsx.ts';

/** `~/Documents/Briktru Ekspor` bila folder Dokumen ada, selain itu `~/Briktru Ekspor`. */
export function dirEksporBawaan(): string {
  const dok = join(homedir(), 'Documents');
  return join(existsSync(dok) ? dok : homedir(), 'Briktru Ekspor');
}

/** Membuat folder baru yang belum ada: "<nama>", lalu "<nama> (2)", "<nama> (3)", ... */
function folderBaru(akar: string, nama: string): string {
  mkdirSync(akar, { recursive: true });
  for (let n = 1; ; n++) {
    const f = join(akar, n === 1 ? nama : `${nama} (${n})`);
    try {
      mkdirSync(f);
      return f;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
    }
  }
}

export async function eksporSesi(ctx: KonteksGame): Promise<InfoEkspor> {
  const sesi = ctx.sesi;
  if (!sesi) throw new GameError('TANPA_SESI', 'Belum ada sesi. Buat sesi dulu.');
  const now = ctx.jam();
  if (sesi.status(now) !== 'SELESAI') throw new GameError('BELUM_SELESAI', 'Ekspor tersedia setelah sesi selesai.');
  const data = bangunDataEkspor(sesi, now);
  const logo = { klien: ctx.logo.get('klien'), briktru: ctx.logo.get('briktru') };
  let folder = join(ctx.dirEkspor, namaFolderEkspor(data.tanggal, data.skenario.perusahaan));
  try {
    folder = folderBaru(ctx.dirEkspor, namaFolderEkspor(data.tanggal, data.skenario.perusahaan));
    const nama = berkasLaporan(data.peserta);
    for (const p of data.peserta) await tulisLaporanPdf(data, p, logo, join(folder, nama.get(p.tablet)!));
    await tulisRekapXlsx(data, join(folder, 'Rekap kelas.xlsx'));
    await tulisArsip(data, join(folder, 'arsip.json'));
  } catch (e) {
    console.error(`[!] Ekspor gagal: ${(e as Error).message}`);
    throw new GameError('EKSPOR_GAGAL', `Ekspor gagal: folder tidak bisa ditulis (${folder}).`);
  }
  const info: InfoEkspor = { folder, pada: new Date(now).toISOString(), jumlah: data.peserta.length + 2 };
  // Sesi bisa saja sudah di-reset/diganti selama menulis (tidak mungkin lewat konsol, tetapi jaga-jaga).
  if (ctx.sesi === sesi) sesi.tandaiEkspor(info);
  return info;
}
