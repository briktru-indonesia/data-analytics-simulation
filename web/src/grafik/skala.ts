// Perhitungan grafik (murni, teruji): rentang sumbu, sudut pie, warna seri, format angka.

export const UTAMA = '#1f5f8b';
export const ABU = '#b8b4aa';
/** Palet yang mudah dibedakan (juga untuk buta warna merah-hijau). */
export const PALET = ['#1f5f8b', '#e8590c', '#2b8a3e', '#7048e8', '#c2255c', '#0c8599'];

/** Kelipatan "rapi" (1, 2, 5 × 10^n) yang memberi 4–6 centang. */
function langkahRapi(rentang: number): number {
  const kasar = rentang / 5;
  const p = 10 ** Math.floor(Math.log10(kasar));
  for (const k of [1, 2, 5, 10]) if (kasar <= k * p) return k * p;
  return 10 * p;
}

export function rentangSumbu(nilai: number[], sumbuMulai?: number): { min: number; maks: number; centang: number[] } {
  const terkecil = Math.min(...nilai);
  const terbesar = Math.max(...nilai);
  const min = sumbuMulai ?? Math.min(0, terkecil);
  let atas = Math.max(terbesar, min);
  if (atas === min) atas = min + 1;
  const langkah = langkahRapi(atas - min);
  const bawah = sumbuMulai ?? Math.floor(min / langkah) * langkah;
  const maks = Math.ceil(atas / langkah - 1e-9) * langkah;
  const centang: number[] = [];
  for (let v = Math.ceil(bawah / langkah - 1e-9) * langkah; v <= maks + 1e-9; v += langkah) centang.push(Number(v.toFixed(10)));
  return { min: bawah, maks, centang };
}

export function sudutPie(nilai: number[]): { mulai: number; akhir: number }[] {
  const total = nilai.reduce((a, b) => a + b, 0) || 1;
  let sudut = 0;
  return nilai.map((v) => {
    const mulai = sudut;
    sudut = mulai + (v / total) * 2 * Math.PI;
    return { mulai, akhir: sudut };
  });
}

export function warnaSeri(nama: string[], sorot?: string): string[] {
  if (sorot) return nama.map((n) => (n === sorot ? UTAMA : ABU));
  return nama.map((_, i) => PALET[i % PALET.length]);
}

/** Angka gaya Indonesia: 4,3 / 1.250. */
export function angkaId(v: number): string {
  return v.toLocaleString('id-ID', { maximumFractionDigits: 2 });
}
