// Ekspor hasil sesi SELESAI ke satu folder di Laptop Server (Dokumen\Briktru Ekspor\<tanggal jam perusahaan>).
// Berhasil → status ekspor ditandai di meta sesi (Reset sesi SELESAI menunggu ini).

import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { GameError } from '@data-analytics/engine';
import type { KonteksGame } from '../gm.ts';
import type { InfoEkspor } from '../sesiGame.ts';
import { tulisArsip } from './arsip.ts';
import { bangunDataEkspor, berkasLaporan, namaFolderEkspor } from './data.ts';
import { tulisLaporanPdf } from './pdf.ts';
import { tulisRekapXlsx } from './xlsx.ts';

/**
 * Folder Dokumen + `Briktru Ekspor`: `~/Documents`, atau `~/OneDrive.../Documents` (Dokumen yang dipindah ke OneDrive),
 * selain itu folder pengguna. Bisa ditimpa EKSPOR_DIR (mis. lewat pengaturan.bat).
 */
export function dirEksporBawaan(home = homedir()): string {
  const kandidat = [join(home, 'Documents')];
  try {
    for (const d of readdirSync(home)) if (/^OneDrive/i.test(d)) kandidat.push(join(home, d, 'Documents'));
  } catch {
    /* folder pengguna tidak terbaca: pakai home */
  }
  return join(kandidat.find((d) => existsSync(d)) ?? home, 'Briktru Ekspor');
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

/** Penulis berkas; tes bisa mengganti salah satunya untuk mensimulasikan kegagalan. */
const PENULIS = { pdf: tulisLaporanPdf, xlsx: tulisRekapXlsx, arsip: tulisArsip };

export async function eksporSesi(ctx: KonteksGame, ganti: Partial<typeof PENULIS> = {}): Promise<InfoEkspor> {
  const tulis = { ...PENULIS, ...ganti };
  const sesi = ctx.sesi;
  if (!sesi) throw new GameError('TANPA_SESI', 'Belum ada sesi. Buat sesi dulu.');
  const now = ctx.jam();
  if (sesi.status(now) !== 'SELESAI') throw new GameError('BELUM_SELESAI', 'Ekspor tersedia setelah sesi selesai.');
  const data = bangunDataEkspor(sesi, now);
  const logo = { klien: ctx.logo.get('klien'), briktru: ctx.logo.get('briktru') };
  let folder = join(ctx.dirEkspor, namaFolderEkspor(data.tanggal, data.skenario.perusahaan));
  let dibuat = false;
  try {
    folder = folderBaru(ctx.dirEkspor, namaFolderEkspor(data.tanggal, data.skenario.perusahaan));
    dibuat = true;
    const nama = berkasLaporan(data.peserta);
    for (const p of data.peserta) await tulis.pdf(data, p, logo, join(folder, nama.get(p.tablet)!));
    await tulis.xlsx(data, join(folder, 'Rekap kelas.xlsx'));
    await tulis.arsip(data, join(folder, 'arsip.json'));
  } catch (e) {
    console.error(`[!] Ekspor gagal: ${(e as Error).message}`);
    // Folder setengah jadi dihapus supaya tidak tertukar dengan hasil lengkap.
    if (dibuat) rmSync(folder, { recursive: true, force: true });
    throw new GameError('EKSPOR_GAGAL', `Ekspor gagal saat menulis berkas di ${folder}. Periksa ruang disk dan izin folder, lalu coba lagi.`);
  }
  const info: InfoEkspor = { folder, pada: new Date(now).toISOString(), jumlah: data.peserta.length + 2 };
  // Sesi bisa saja sudah di-reset/diganti selama menulis (tidak mungkin lewat konsol, tetapi jaga-jaga).
  if (ctx.sesi === sesi) sesi.tandaiEkspor(info);
  return info;
}
