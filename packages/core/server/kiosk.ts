// Kontrak Briktru Kiosk (SPEC Team Trading Bab 3): file tombol game dan penanda di URL.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Penanda yang diisi Kiosk. Jangan pakai {EMAIL}.
 * Logo WAJIB di bagian # (tidak dikirim ke server; Node menolak header > 16 KB). Hanya terisi di tablet trainer.
 */
export const KIOSK_QUERY =
  '?tablet={TABLET}&nama={NAMA_DEPAN}&nama_lengkap={NAMA_LENGKAP}&grup={GRUP}&mode={MODE}#logo_klien={LOGO_KLIEN}&logo_briktru={LOGO_BRIKTRU}';

export const kioskUrl = (ip: string, port: number) => `http://${ip}:${port}/${KIOSK_QUERY}`;

/** Menulis file tombol Kiosk (satu baris, UTF-8 tanpa BOM). Nama file = nama tombol. Mengembalikan path. */
export function writeKioskFile(dir: string, namaFile: string, ip: string, port: number): string {
  mkdirSync(dir, { recursive: true });
  const file = join(dir, namaFile);
  writeFileSync(file, kioskUrl(ip, port), 'utf8');
  return file;
}

export interface ParamKiosk {
  tablet: string | null;
  /** Nama tampil: {NAMA_LENGKAP}, atau {NAMA_DEPAN} bila nama lengkap tidak ada. */
  nama: string | null;
  grup: string | null;
  mode: 'peserta' | 'trainer';
}

/** Kosong, hanya spasi, atau penanda yang tidak diganti Kiosk versi lama ("{NAMA_LENGKAP}") = tidak ada. */
const bersih = (v: unknown): string | null => {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t === '' || /^\{[A-Z_]+\}$/.test(t) ? null : t;
};

/** Membaca penanda Kiosk dari query string. Parameter lain (mis. email) diabaikan. */
export function bacaParamKiosk(q: Record<string, unknown>): ParamKiosk {
  return {
    tablet: bersih(q.tablet),
    nama: bersih(q.nama_lengkap) ?? bersih(q.nama),
    grup: bersih(q.grup),
    mode: bersih(q.mode) === 'trainer' ? 'trainer' : 'peserta',
  };
}
