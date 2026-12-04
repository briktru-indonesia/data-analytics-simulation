// Logika murni desktop kantor: folder Surat, lencana taskbar, jam sisa waktu, jam kantor fiktif.
import { mmss } from '../format.ts';
import type { PesanTampil } from '../tipe.ts';

export type Aplikasi = 'surat' | 'file';
export type Folder = 'masuk' | 'percakapan';

/** Kotak Masuk = semua email; Percakapan = chat yang sudah dimulai (transkrip). */
export function isiFolder(pesan: PesanTampil[], folder: Folder): PesanTampil[] {
  return folder === 'masuk' ? pesan.filter((m) => m.kanal === 'email') : pesan.filter((m) => m.kanal === 'chat' && m.status !== 'baru');
}

/** Angka di ikon taskbar: surat baru dan chat masuk yang belum dibuka. */
export function lencana(pesan: PesanTampil[]): { surat: number; chat: number } {
  let surat = 0;
  let chat = 0;
  for (const m of pesan) if (m.status === 'baru') m.kanal === 'email' ? surat++ : chat++;
  return { surat, chat };
}

const LIMA_MENIT = 5 * 60;

export function jamTaskbar(sisaDetik: number, jeda: boolean): { teks: string; kritis: boolean } {
  if (jeda) return { teks: 'Dijeda', kritis: false };
  return { teks: mmss(sisaDetik), kritis: sisaDetik <= LIMA_MENIT };
}

/** Hari kerja fiktif: menit sejak tengah malam. */
export const JAM_MULAI = 8 * 60;
export const JAM_SELESAI = 17 * 60;
export const TANGGAL_KANTOR = 'Senin, 12 Oktober';

/** Jam kantor fiktif "HH.MM": detik 0 = 08.00, detik = durasi → 17.00 (linear, dibatasi, dibulatkan ke bawah per menit). */
export function jamKantor(detikMain: number, durasiDetik: number): string {
  const f = durasiDetik > 0 ? Math.min(1, Math.max(0, detikMain / durasiDetik)) : 0;
  const menit = Math.floor(JAM_MULAI + f * (JAM_SELESAI - JAM_MULAI) + 1e-9);
  return `${String(Math.floor(menit / 60)).padStart(2, '0')}.${String(menit % 60).padStart(2, '0')}`;
}
