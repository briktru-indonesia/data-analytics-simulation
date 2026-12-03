import type { JenisAkhir } from './types.ts';

export type Bintang = 1 | 2 | 3 | 4 | 5;

/** Bintang dari persen skor total: <20 → 1, 20–39 → 2, 40–59 → 3, 60–79 → 4, ≥80 → 5. */
export function bintang(persen: number): Bintang {
  return (persen >= 80 ? 5 : persen >= 60 ? 4 : persen >= 40 ? 3 : persen >= 20 ? 2 : 1) as Bintang;
}

/** Akhir cerita: ≥80 hebat, 50–79 cukup, <50 perluBelajar. */
export function akhir(persen: number): JenisAkhir {
  return persen >= 80 ? 'hebat' : persen >= 50 ? 'cukup' : 'perluBelajar';
}
