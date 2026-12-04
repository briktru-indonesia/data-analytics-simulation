// Fungsi bantu tampilan (murni, teruji).
import type { StateTablet } from './tipe.ts';

/** Detik → "mm:ss" (tidak pernah negatif). */
export function mmss(detik: number): string {
  const d = Math.max(0, Math.floor(detik));
  return `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`;
}

/** Sisa detik saat ini dari state terakhir; hanya berkurang ketika timer berjalan. */
export function sisaSekarang(t: Pick<NonNullable<StateTablet['timer']>, 'status' | 'sisaDetik'> | null, diterimaMs: number, nowMs: number): number {
  if (!t) return 0;
  const lewat = t.status === 'jalan' ? (nowMs - diterimaMs) / 1000 : 0;
  return Math.max(0, t.sisaDetik - lewat);
}

const baca = (s: string): Record<string, string> => Object.fromEntries(new URLSearchParams(s));

/** Parameter Kiosk dari query (?tablet=..&nama_lengkap=..): inilah yang dikirim ke server. */
export function paramQuery(search: string): Record<string, string> {
  return baca(search.replace(/^\?/, ''));
}

/** Parameter Kiosk dari hash (#logo_klien=..): tidak pernah dikirim lewat WebSocket; logo dikirim tablet trainer saja. */
export function paramHash(hash: string): Record<string, string> {
  return baca(hash.replace(/^#/, ''));
}
