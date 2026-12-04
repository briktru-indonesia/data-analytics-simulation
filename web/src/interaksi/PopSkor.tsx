// Notifikasi skor setelah menjawab (3 detik) dan notifikasi galat.
import { useEffect, useState } from 'react';
import { KOMPETENSI, NAMA_KOMPETENSI } from '../../../engine/src/types.ts';
import type { HasilTerakhir } from '../server.ts';
import { Notifikasi } from '../desktop/Notifikasi.tsx';

export function labelSkor(h: NonNullable<HasilTerakhir['hasil']>): { teks: string; naik: boolean }[] {
  const out: { teks: string; naik: boolean }[] = [];
  for (const k of KOMPETENSI) if ((h.poin[k] ?? 0) > 0) out.push({ teks: `+${h.poin[k]} ${NAMA_KOMPETENSI[k]}`, naik: true });
  if (h.bonusCepat > 0) out.push({ teks: `⚡ Cepat +${String(h.bonusCepat).replace('.', ',')}`, naik: true });
  if (h.kepercayaan) out.push({ teks: `Kepercayaan ${h.kepercayaan > 0 ? '+' : '−'}${Math.abs(h.kepercayaan)}`, naik: h.kepercayaan > 0 });
  return out;
}

export function PopSkor({ hasil }: { hasil: HasilTerakhir | null }) {
  const [tampil, setTampil] = useState<HasilTerakhir | null>(null);
  useEffect(() => {
    if (!hasil) return;
    setTampil(hasil);
    const t = setTimeout(() => setTampil(null), hasil.ok ? 3000 : 4000);
    return () => clearTimeout(t);
  }, [hasil?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!tampil) return null;
  if (!tampil.ok)
    return (
      <Notifikasi kelas="toast" peran="alert">
        {tampil.error?.pesan ?? 'Jawaban tidak terkirim.'}
      </Notifikasi>
    );
  const label = labelSkor(tampil.hasil!);
  if (!label.length) return null;
  return (
    <Notifikasi kelas="pop-skor" judul="Balasan terkirim">
      <div className="pop-skor-label">
        {label.map((l) => (
          <span key={l.teks} className={l.naik ? 'naik' : 'turun'}>
            {l.teks}
          </span>
        ))}
      </div>
    </Notifikasi>
  );
}
