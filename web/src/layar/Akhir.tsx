// Layar akhir: email penutup dari tokoh, lalu laporan kompetensi + pembahasan.
import { useState } from 'react';
import type { StateTablet } from '../tipe.ts';
import { Avatar } from './Avatar.tsx';
import { baris4Kompetensi, teksJawaban } from './laporan.ts';
import { LayarPesan } from './Pesan.tsx';
import { Jendela } from '../desktop/Jendela.tsx';
import { Ikon } from '../desktop/Ikon.tsx';
import { jamKantor, TANGGAL_KANTOR } from '../desktop/desktop.ts';
import type { ReactNode } from 'react';

/** Desktop di akhir permainan: jendela di atas wallpaper, taskbar statis dengan jam 17.00. */
function DesktopAkhir({ children }: { children: ReactNode }) {
  return (
    <div className="desktop wallpaper">
      <div className="desktop-area">{children}</div>
      <footer className="taskbar">
        <div className="tb-merek">
          <span className="tb-logo-sm" aria-hidden="true">
            S
          </span>
          <span className="tb-merek-nama">Sentosa Mart</span>
        </div>
        <div className="tb-baki tb-akhir">
          <span className="tb-jam">
            <span className="tb-jam-kantor">
              <b>{jamKantor(1, 1)}</b> <small>{TANGGAL_KANTOR}</small>
            </span>
            <span className="tb-sisa">Waktu habis</span>
          </span>
        </div>
      </footer>
    </div>
  );
}

const JUDUL_AKHIR = { hebat: 'Hebat!', cukup: 'Cukup baik', perluBelajar: 'Perlu belajar lagi' } as const;

export function Akhir({ state }: { state: StateTablet }) {
  const [laporan, setLaporan] = useState(false);
  const a = state.akhir;
  const l = state.laporan;
  if (!a || !l) return <LayarPesan judul="Waktu habis" teks="Laporanmu sedang disiapkan." />;

  if (!laporan)
    return (
      <DesktopAkhir>
        <Jendela judul="Surat — Kotak Masuk" ikon="surat" kelas="jendela-surat jendela-akhir" label="Surat">
          <div className="akhir">
            <div className="akhir-waktu">
              <Ikon nama="jam" ukuran={20} /> Pukul 17.00. Waktu habis, semua jawaban sudah dikunci.
            </div>
            <article className="buka-pesan akhir-email">
              <header className="buka-kepala">
                <Avatar nama={a.dari.nama} foto={a.dari.foto} besar />
                <div>
                  <b>{a.dari.nama}</b> <span className="redup">· {a.dari.jabatan.id}</span>
                  <div className="redup kecil">Kepada: kamu · {TANGGAL_KANTOR}, 17.00</div>
                </div>
              </header>
              <h2 className="buka-judul">{a.judul}</h2>
              <div className="buka-isi">{a.isi}</div>
            </article>
            <button className="besar" onClick={() => setLaporan(true)}>
              Lihat laporan saya
            </button>
          </div>
        </Jendela>
      </DesktopAkhir>
    );

  const pesan = new Map((state.tampilan?.pesan ?? []).map((m) => [m.id, m]));
  const namaDok = `Laporan Kinerja – ${state.pemain?.nama ?? 'Peserta'}`;
  return (
    <DesktopAkhir>
      <Jendela judul={namaDok} ikon="dokumen" kelas="jendela-dokumen" label={namaDok}>
        <div className="dokumen-latar">
          <div className="akhir laporan dokumen-halaman">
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
                    {b.persen}%{' '}
                    <small className="redup">
                      ({b.poin}/{b.maks})
                    </small>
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
        </div>
      </Jendela>
    </DesktopAkhir>
  );
}
