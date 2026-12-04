// Fungsi bantu layar proyektor (murni, teruji).
import type { BarisPapan } from '../tipe.ts';

/** Nomor peringkat; "=" bila peringkatnya sama dengan baris tepat di atasnya. */
export function teksPeringkat(b: BarisPapan, sebelum?: BarisPapan): string {
  return sebelum && sebelum.peringkat === b.peringkat ? '=' : String(b.peringkat);
}

/** Papan dibagi 2 kolom bila lebih dari 14 baris supaya 28 nama tetap muat tanpa menggulir. */
export function kolomPapan(n: number): 1 | 2 {
  return n > 14 ? 2 : 1;
}

/** 31.9 → "31,9"; 32 → "32". */
export const angkaId = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',');
