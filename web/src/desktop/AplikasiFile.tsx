// Aplikasi File: daftar lampiran dari surat/percakapan yang sudah dibuka; ketuk untuk membuka berkas.
import { useState } from 'react';
import { JendelaBerkas } from '../layar/Lampiran.tsx';
import type { PesanTampil, Tokoh } from '../tipe.ts';
import { daftarBerkas } from './berkas.ts';
import { Ikon } from './Ikon.tsx';
import { Jendela } from './Jendela.tsx';

export function AplikasiFile(p: { pesan: PesanTampil[]; tokoh: Map<string, Tokoh>; onTutup(): void }) {
  const [buka, setBuka] = useState<string | null>(null);
  const berkas = daftarBerkas(p.pesan);
  const terbuka = berkas.find((b) => b.lampiran.id === buka)?.lampiran ?? null;
  return (
    <div className="lapisan-jendela">
      <Jendela
        judul="File — Berkas Diterima"
        ikon="file"
        kelas="jendela-file"
        label="File"
        aksi={
          <button className="tombol-tutup" onClick={p.onTutup}>
            <Ikon nama="tutup" ukuran={16} /> Tutup
          </button>
        }
      >
        {berkas.length === 0 ? (
          <div className="baca-kosong redup">
            <Ikon nama="folder" ukuran={40} />
            <div>Belum ada berkas. Lampiran dari surat yang sudah kamu buka akan muncul di sini.</div>
          </div>
        ) : (
          <ul className="daftar-berkas">
            {berkas.map((b) => (
              <li key={b.lampiran.id}>
                <button onClick={() => setBuka(b.lampiran.id)}>
                  <span className={`berkas-ikon ${b.lampiran.jenis}`}>
                    <Ikon nama={b.lampiran.jenis === 'tabel' ? 'tabel' : 'grafik'} ukuran={26} />
                  </span>
                  <span className="berkas-nama">{b.lampiran.nama}</span>
                  <span className="redup kecil">
                    {b.lampiran.jenis === 'tabel' ? 'Lembar kerja' : 'Gambar'} · dari {p.tokoh.get(b.dari)?.nama ?? b.dari}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Jendela>
      {terbuka && <JendelaBerkas l={terbuka} onTutup={() => setBuka(null)} />}
    </div>
  );
}
