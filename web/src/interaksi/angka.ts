// Fungsi bantu interaksi (murni, teruji).

/** "4,3" / "4.3" / "4,3 %" → 4.3; selain itu null. */
export function bacaAngka(teks: string): number | null {
  const t = teks.replace(/%/g, '').trim().replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

/** Memindahkan satu item; tujuan dibatasi ke ujung daftar. */
export function pindah<T>(daftar: T[], dari: number, ke: number): T[] {
  const out = [...daftar];
  const tujuan = Math.max(0, Math.min(out.length - 1, ke));
  const [x] = out.splice(dari, 1);
  out.splice(tujuan, 0, x);
  return out;
}
