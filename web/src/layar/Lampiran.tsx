// Lampiran pesan: tabel atau grafik, bisa diperbesar.
import { useState } from 'react';
import { Grafik, TabelData } from '../grafik/Grafik.tsx';
import type { Lampiran as TLampiran } from '../tipe.ts';

function Isi({ l }: { l: TLampiran }) {
  return l.jenis === 'tabel' ? <TabelData data={{ kolom: l.kolom, baris: l.baris }} /> : <Grafik spek={l.spek} />;
}

export function Lampiran({ l }: { l: TLampiran }) {
  const [besar, setBesar] = useState(false);
  return (
    <div className="lampiran">
      <div className="lampiran-kepala">
        <span>📎 {l.nama}</span>
        <button className="sekunder kecil" onClick={() => setBesar(true)}>
          Perbesar
        </button>
      </div>
      <div className="lampiran-isi">
        <Isi l={l} />
      </div>
      {besar && (
        <div className="tirai" onClick={() => setBesar(false)}>
          <div className="kartu modal-besar" onClick={(e) => e.stopPropagation()}>
            <div className="lampiran-kepala">
              <b>📎 {l.nama}</b>
              <button onClick={() => setBesar(false)}>Tutup</button>
            </div>
            <Isi l={l} />
          </div>
        </div>
      )}
    </div>
  );
}
