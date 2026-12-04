// Chat yang perlu diumumkan lewat kartu "Percakapan Baru" (murni, teruji).
import type { PesanTampil } from '../tipe.ts';

/** Chat tertua berstatus 'baru' yang belum diumumkan; null bila tidak ada. */
export function chatBaru(pesan: PesanTampil[], sudahDiumumkan: Set<string>): PesanTampil | null {
  let hasil: PesanTampil | null = null;
  for (const m of pesan)
    if (m.kanal === 'chat' && m.status === 'baru' && !sudahDiumumkan.has(m.id) && (!hasil || m.munculDetik < hasil.munculDetik)) hasil = m;
  return hasil;
}

/** Kartu chat baru ditahan paling lama selama ini saat peserta sedang menyusun jawaban. */
export const TAHAN_MAKS_MS = 30_000;

/**
 * Kartu chat baru boleh tampil? Tidak selama ada chat lain yang terbuka dan belum dijawab;
 * ditahan selama ada draf yang belum dikirim, paling lama TAHAN_MAKS_MS sejak draf pertama.
 */
export function bolehUmumkan(p: { adaDraf: boolean; drafSejakMs: number | null; chatTerbukaBelumDijawab: boolean; nowMs: number }): boolean {
  if (p.chatTerbukaBelumDijawab) return false;
  if (!p.adaDraf || p.drafSejakMs === null) return true;
  return p.nowMs - p.drafSejakMs >= TAHAN_MAKS_MS;
}

/** Chat yang masih menunggu jawaban (punya interaksi dan belum dijawab/kedaluwarsa). */
export const chatMenunggu = (m: PesanTampil) => m.kanal === 'chat' && !!m.interaksi && (m.status === 'baru' || m.status === 'dibaca');
