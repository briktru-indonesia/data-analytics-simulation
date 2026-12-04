// Lampiran pesan sebagai berkas: tabel bergaya spreadsheet, grafik di penampil gambar; bisa dibuka di jendela sendiri.
import { useState } from 'react';
import { Grafik, TabelData } from '../grafik/Grafik.tsx';
import { Ikon } from '../desktop/Ikon.tsx';
import { Jendela } from '../desktop/Jendela.tsx';
import type { Lampiran as TLampiran } from '../tipe.ts';

export function IsiBerkas({ l }: { l: TLampiran }) {
  if (l.jenis === 'tabel')
    return (
      <div className="berkas-ss">
        <TabelData data={{ kolom: l.kolom, baris: l.baris }} gaya="spreadsheet" />
        <div className="ss-tab">
          <span className="ss-tab-aktif">{l.nama.replace(/\.[a-z]+$/i, '')}</span>
        </div>
      </div>
    );
  return (
    <div className="berkas-gambar">
      <div className="berkas-gambar-kanvas">
        <Grafik spek={l.spek} />
      </div>
    </div>
  );
}

/** Jendela pratinjau berkas (dari tombol Perbesar atau aplikasi File). */
export function JendelaBerkas({ l, onTutup }: { l: TLampiran; onTutup(): void }) {
  return (
    <div className="tirai" onClick={onTutup}>
      <div className="modal-besar" onClick={(e) => e.stopPropagation()}>
        <Jendela
          judul={`${l.nama} — ${l.jenis === 'tabel' ? 'Lembar Kerja' : 'Penampil Gambar'}`}
          ikon={l.jenis === 'tabel' ? 'tabel' : 'grafik'}
          kelas="jendela-berkas"
          label={l.nama}
          aksi={
            <button className="tombol-tutup" onClick={onTutup}>
              <Ikon nama="tutup" ukuran={16} /> Tutup
            </button>
          }
        >
          <IsiBerkas l={l} />
        </Jendela>
      </div>
    </div>
  );
}

export function Lampiran({ l }: { l: TLampiran }) {
  const [besar, setBesar] = useState(false);
  return (
    <div className="lampiran">
      <div className="lampiran-kepala">
        <span className="lampiran-nama">
          <Ikon nama={l.jenis === 'tabel' ? 'tabel' : 'grafik'} ukuran={18} /> {l.nama}
        </span>
        <button className="sekunder kecil" onClick={() => setBesar(true)}>
          Perbesar
        </button>
      </div>
      <div className="lampiran-isi">
        <IsiBerkas l={l} />
      </div>
      {besar && <JendelaBerkas l={l} onTutup={() => setBesar(false)} />}
    </div>
  );
}
