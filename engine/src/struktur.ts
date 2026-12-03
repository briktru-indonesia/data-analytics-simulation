// Fungsi bantu struktur skenario, dipakai pemeriksaan dan permainan.

import type { Hasil, Interaksi, Kompetensi, Pesan, Skenario } from './types.ts';

export const totalPoin = (h: Hasil) => Object.values(h.poin).reduce((a, b) => a + (b ?? 0), 0);

export function semuaHasil(i: Interaksi): Hasil[] {
  switch (i.jenis) {
    case 'pilih':
    case 'grafik':
      return i.pilihan.map((p) => p.hasil);
    case 'angka':
      return [i.hasilBenar, i.hasilSalah];
    case 'tandai':
      return [i.hasilTepat, i.hasilSebagian, i.hasilSalah];
    case 'urutkan':
      return [i.hasilTepat, i.hasilDuaTeratas, i.hasilSalah];
  }
}

/** Hasil terbaik suatu interaksi (poin total tertinggi; seri = yang pertama). */
export function hasilTerbaik(i: Interaksi): Hasil {
  return semuaHasil(i).reduce((a, b) => (totalPoin(b) > totalPoin(a) ? b : a));
}

/** Id semua pesan yang dipicu sebagai susulan. */
export function idSusulan(s: Skenario): Set<string> {
  const out = new Set<string>();
  for (const p of s.pesan) if (p.interaksi) for (const h of semuaHasil(p.interaksi)) for (const id of h.susulan ?? []) out.add(id);
  return out;
}

/** Pesan berinteraksi yang pasti muncul (tanpa syarat, bukan susulan). Menentukan skor maksimum. */
export function keputusanUtama(s: Skenario): Pesan[] {
  const sus = idSusulan(s);
  return s.pesan.filter((p) => p.interaksi && !p.syarat && !sus.has(p.id));
}

/** Poin maksimum per kompetensi dari satu interaksi. */
export function poinMaks(i: Interaksi): Partial<Record<Kompetensi, number>> {
  return { ...hasilTerbaik(i).poin };
}
