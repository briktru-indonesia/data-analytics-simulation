// Pilih balasan / pilih grafik: kartu berdampingan, ketuk lalu konfirmasi.
import { useState } from 'react';
import { useLaporDraf } from './draf.ts';
import { Grafik } from '../grafik/Grafik.tsx';
import type { InteraksiTampil, Jawaban } from '../tipe.ts';

type IPilih = Extract<InteraksiTampil, { jenis: 'pilih' | 'grafik' }>;

export function Pilih({ i, onJawab, sibuk, onDraf }: { i: IPilih; onJawab(j: Jawaban): void; sibuk: boolean; onDraf?(ada: boolean): void }) {
  const [pilih, setPilih] = useState<string | null>(null);
  useLaporDraf(pilih !== null, onDraf);
  return (
    <div className="interaksi">
      <div className="interaksi-judul">{i.jenis === 'grafik' ? 'Pilih grafik yang akan kamu kirim:' : 'Pilih balasanmu:'}</div>
      <div className={`pilihan-grid n${i.pilihan.length}`}>
        {i.pilihan.map((p) => (
          <button key={p.id} className={`pilihan${pilih === p.id ? ' terpilih' : ''}`} disabled={sibuk} onClick={() => setPilih(p.id)}>
            <span className="pilihan-teks">{p.teks.id}</span>
            {p.grafik && <Grafik spek={p.grafik} kecil />}
          </button>
        ))}
      </div>
      {pilih && (
        <div className="konfirmasi">
          <span>Kirim balasan ini?</span>
          <button className="sekunder" onClick={() => setPilih(null)} disabled={sibuk}>
            Batal
          </button>
          <button onClick={() => onJawab({ pilihan: pilih })} disabled={sibuk}>
            Kirim
          </button>
        </div>
      )}
    </div>
  );
}
