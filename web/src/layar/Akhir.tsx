// Layar akhir: email penutup dari tokoh, lalu laporan kompetensi + pembahasan.
import { useState } from 'react';
import type { StateTablet } from '../tipe.ts';
import { Avatar } from './Avatar.tsx';
import { baris4Kompetensi, teksJawaban } from './laporan.ts';
import { LayarPesan } from './Pesan.tsx';

const JUDUL_AKHIR = { hebat: 'Hebat!', cukup: 'Cukup baik', perluBelajar: 'Perlu belajar lagi' } as const;

export function Akhir({ state }: { state: StateTablet }) {
  const [laporan, setLaporan] = useState(false);
  const a = state.akhir;
  const l = state.laporan;
  if (!a || !l) return <LayarPesan judul="Waktu habis" teks="Laporanmu sedang disiapkan." />;

  if (!laporan)
    return (
      <div className="akhir">
        <div className="akhir-waktu">Waktu habis. Semua jawaban sudah dikunci.</div>
        <article className="buka-pesan akhir-email">
          <header className="buka-kepala">
            <Avatar nama={a.dari.nama} foto={a.dari.foto} besar />
            <div>
              <b>{a.dari.nama}</b> <span className="redup">· {a.dari.jabatan.id}</span>
              <div className="redup kecil">Email</div>
            </div>
          </header>
          <h2 className="buka-judul">{a.judul}</h2>
          <div className="buka-isi">{a.isi}</div>
        </article>
        <button className="besar" onClick={() => setLaporan(true)}>
          Lihat laporan saya
        </button>
      </div>
    );

  const pesan = new Map((state.tampilan?.pesan ?? []).map((m) => [m.id, m]));
  return (
    <div className="akhir laporan">
      <section className="laporan-kepala">
        <div className="bintang besar" aria-label={`${l.bintang} bintang`}>
          {'★'.repeat(l.bintang)}
          <span className="bintang-kosong">{'★'.repeat(5 - l.bintang)}</span>
        </div>
        <div className="laporan-akhir">{JUDUL_AKHIR[l.akhir]}</div>
        <div className="laporan-skor">
          Skor <b>{l.skor}</b> / {l.skorMaks} · {Math.round(l.persen)}%
        </div>
        {state.pemain && <div className="redup">{state.pemain.nama}</div>}
      </section>
      <section className="laporan-kompetensi">
        <h3>Kompetensi</h3>
        {baris4Kompetensi(l).map((b) => (
          <div key={b.kode} className="kompetensi-baris">
            <span className="kompetensi-nama">{b.nama}</span>
            <span className="kompetensi-batang">
              <span style={{ width: `${b.persen}%` }} />
            </span>
            <span className="kompetensi-angka">
              {b.persen}% <small className="redup">({b.poin}/{b.maks})</small>
            </span>
          </div>
        ))}
        <div className="kompetensi-baris">
          <span className="kompetensi-nama">Kepercayaan Pimpinan</span>
          <span className="kompetensi-batang kepercayaan-akhir">
            <span style={{ width: `${Math.round(l.kepercayaan)}%` }} />
          </span>
          <span className="kompetensi-angka">{Math.round(l.kepercayaan)}%</span>
        </div>
      </section>
      <section className="laporan-bahas">
        <h3>Pembahasan</h3>
        <ol>
          {l.keputusan.map((k) => {
            const m = pesan.get(k.pesan);
            const tanda = k.hasil?.terbaik ? '✓' : k.hasil && Object.values(k.hasil.poin).some((v) => (v ?? 0) > 0) ? '◐' : '✗';
            return (
              <li key={k.pesan} className={`bahas tanda-${tanda === '✓' ? 'ok' : tanda === '✗' ? 'salah' : 'sebagian'}`}>
                <span className="bahas-tanda">{tanda}</span>
                <div>
                  <b>{m?.judul.id ?? k.pesan}</b>
                  <div>
                    <span className="redup">Jawabanmu:</span> {teksJawaban(k.jawaban, m?.interaksi)}
                  </div>
                  <div>
                    <span className="redup">Pilihan terbaik:</span> {k.terbaik}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
