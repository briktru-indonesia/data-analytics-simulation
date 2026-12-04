// Fungsi bantu tampilan (murni, teruji).
import type { StateTablet } from './tipe.ts';

/** Detik → "mm:ss" (tidak pernah negatif). */
export function mmss(detik: number): string {
  const d = Math.max(0, Math.floor(detik));
  return `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`;
}

/** Sisa detik saat ini dari state terakhir; hanya berkurang ketika timer berjalan. */
export function sisaSekarang(t: StateTablet['timer'], diterimaMs: number, nowMs: number): number {
  if (!t) return 0;
  const lewat = t.status === 'jalan' ? (nowMs - diterimaMs) / 1000 : 0;
  return Math.max(0, t.sisaDetik - lewat);
}

/** Parameter Kiosk: query (?tablet=..) + hash (#logo_klien=..). */
export function paramKiosk(search: string, hash: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const s of [search.replace(/^\?/, ''), hash.replace(/^#/, '')]) for (const [k, v] of new URLSearchParams(s)) out[k] = v;
  return out;
}
