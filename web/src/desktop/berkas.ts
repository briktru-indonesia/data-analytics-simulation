// Berkas di desktop: huruf kolom spreadsheet dan daftar lampiran yang sudah diterima (aplikasi File).
import type { Lampiran, PesanTampil } from '../tipe.ts';

/** 0 → A, 25 → Z, 26 → AA, 701 → ZZ, 702 → AAA. */
export function hurufKolom(i: number): string {
  let n = Math.max(0, Math.floor(i)) + 1;
  let s = '';
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

export interface Berkas {
  lampiran: Lampiran;
  /** id tokoh pengirim pesan pertama yang membawa lampiran ini. */
  dari: string;
  /** id pesan itu. */
  pesan: string;
}

/** Lampiran dari pesan yang sudah dibuka peserta (status ≠ baru), unik per id, urut saat pertama terlihat. */
export function daftarBerkas(pesan: PesanTampil[]): Berkas[] {
  const urut = pesan.filter((m) => m.status !== 'baru' && m.lampiran?.length).sort((a, b) => a.munculDetik - b.munculDetik);
  const sudah = new Set<string>();
  const out: Berkas[] = [];
  for (const m of urut)
    for (const l of m.lampiran!)
      if (!sudah.has(l.id)) {
        sudah.add(l.id);
        out.push({ lampiran: l, dari: m.dari, pesan: m.id });
      }
  return out;
}
