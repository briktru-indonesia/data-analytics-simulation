// Tandai data: ketuk baris tabel lampiran, lalu kirim.
import { useState } from 'react';
import { useLaporDraf } from './draf.ts';
import { TabelData } from '../grafik/Grafik.tsx';
import { Ikon } from '../desktop/Ikon.tsx';
import type { Jawaban, Lampiran } from '../tipe.ts';

export function Tandai({ lampiran, onJawab, sibuk, onDraf }: { lampiran: Lampiran | undefined; onJawab(j: Jawaban): void; sibuk: boolean; onDraf?(ada: boolean): void }) {
  const [tandai, setTandai] = useState<Set<number>>(new Set());
  useLaporDraf(tandai.size > 0, onDraf);
  if (!lampiran || lampiran.jenis !== 'tabel') return <div className="redup">Lampiran tidak ditemukan.</div>;
  const ketuk = (i: number) =>
    setTandai((t) => {
      const n = new Set(t);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  return (
    <div className="interaksi">
      <div className="interaksi-judul">
        <Ikon nama="tabel" ukuran={18} /> {lampiran.nama}: ketuk baris yang bermasalah.
      </div>
      <div className="berkas-ss">
        <TabelData data={{ kolom: lampiran.kolom, baris: lampiran.baris }} tandai={tandai} onKetuk={sibuk ? undefined : ketuk} gaya="spreadsheet" />
      </div>
      <div className="konfirmasi">
        <span>{tandai.size} baris ditandai</span>
        <button disabled={tandai.size === 0 || sibuk} onClick={() => onJawab({ baris: [...tandai].sort((a, b) => a - b) })}>
          Kirim
        </button>
      </div>
    </div>
  );
}
