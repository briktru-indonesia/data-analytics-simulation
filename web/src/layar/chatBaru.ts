// Chat yang perlu diumumkan lewat kartu "Percakapan Baru" (murni, teruji).
import type { PesanTampil } from '../tipe.ts';

/** Chat tertua berstatus 'baru' yang belum diumumkan; null bila tidak ada. */
export function chatBaru(pesan: PesanTampil[], sudahDiumumkan: Set<string>): PesanTampil | null {
  let hasil: PesanTampil | null = null;
  for (const m of pesan)
    if (m.kanal === 'chat' && m.status === 'baru' && !sudahDiumumkan.has(m.id) && (!hasil || m.munculDetik < hasil.munculDetik)) hasil = m;
  return hasil;
}
