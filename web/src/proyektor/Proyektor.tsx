// Layar proyektor (laptop presentasi, 1920×1080): papan skor saja. Tanpa PIN, tanpa tombol, tanpa jawaban.
import { useMemo } from 'react';
import { NAMA_KOMPETENSI, KOMPETENSI } from '../../../engine/src/types.ts';
import { mmss, sisaSekarang } from '../format.ts';
import { useDetak } from '../layar/detak.ts';
import { useServer } from '../server.ts';
import type { BarisPapan, StateProyektor } from '../tipe.ts';
import { angkaId, kolomPapan, teksPeringkat } from './format.ts';
import './proyektor.css';

const NAMA_PRODUK = 'Briktru Play!: Data Analytics Simulation';

function Logo({ v }: { v: string }) {
  // Logo dikirim tablet trainer; bila belum ada (404) gambar disembunyikan.
  return (
    <span className="pr-logo">
      {(['klien', 'briktru'] as const).map((j) => (
        <img key={j} src={`/api/logo/${j}?v=${v}`} alt="" onError={(e) => (e.currentTarget.style.display = 'none')} />
      ))}
    </span>
  );
}

function Timer({ s, diterimaMs }: { s: StateProyektor; diterimaMs: number }) {
  const now = useDetak();
  if (!s.timer) return null;
  const sisa = sisaSekarang(s.timer, diterimaMs, now);
  if (s.timer.status === 'jeda') return <div className="pr-timer jeda">Dijeda · {mmss(sisa)}</div>;
  return <div className={`pr-timer${sisa <= 300 ? ' kritis' : ''}`}>{mmss(sisa)}</div>;
}

function Papan({ papan }: { papan: BarisPapan[] }) {
  if (papan.length === 0) return <p className="pr-kosong">Belum ada peserta.</p>;
  const kolom = kolomPapan(papan.length);
  const tinggi = kolom === 2 ? Math.ceil(papan.length / 2) : papan.length;
  return (
    <ol className={`pr-papan kolom-${kolom}`} style={{ gridTemplateRows: `repeat(${tinggi}, auto)` }}>
      {papan.map((b, i) => (
        <li key={`${b.nama}-${i}`} className={b.peringkat <= 3 ? `atas-${b.peringkat}` : ''}>
          <span className="pr-peringkat">{teksPeringkat(b, papan[i - 1])}</span>
          <span className="pr-nama">{b.nama}</span>
          <span className="pr-skor">{angkaId(b.total)}</span>
          <span className="pr-persen">{b.persen}%</span>
        </li>
      ))}
    </ol>
  );
}

export function Proyektor() {
  const halo = useMemo(() => ({ type: 'halo' as const, peran: 'proyektor' as const }), []);
  const { state: s, diterimaMs, tersambung } = useServer<StateProyektor>(halo);

  let isi;
  if (!s) isi = <div className="pr-tengah"><h1>{NAMA_PRODUK}</h1><p>Menyambungkan ke server…</p></div>;
  else if (s.status === 'TANPA_SESI')
    isi = (
      <div className="pr-tengah">
        <Logo v="0" />
        <h1>{NAMA_PRODUK}</h1>
      </div>
    );
  else if (s.status === 'LOBI')
    isi = (
      <div className="pr-tengah">
        <h1>{s.judul}</h1>
        <p className="pr-ajak">
          Ketuk tombol <strong>Data Analytics</strong> di tablet
        </p>
        <div className="pr-hitung">
          {s.jumlahPeserta}/{s.maksPeserta}
        </div>
        <p>peserta bergabung</p>
      </div>
    );
  else if (s.status === 'MAIN')
    isi = (
      <div className="pr-main">
        <div className="pr-kepala">
          <h1>{s.judul}</h1>
          <Timer s={s} diterimaMs={diterimaMs} />
        </div>
        <div className="pr-badan">
          <Papan papan={s.papan} />
          {s.grup.length > 0 && (
            <aside className="pr-grup">
              <h2>Rata-rata grup</h2>
              {s.grup.map((g) => (
                <div key={g.grup}>
                  <span>{g.grup}</span>
                  <strong>{angkaId(g.rataSkor)}</strong>
                </div>
              ))}
            </aside>
          )}
        </div>
        {s.mode === 'sepuluh' && s.jumlahPeserta > s.papan.length && <p className="pr-catatan">10 besar dari {s.jumlahPeserta} peserta</p>}
      </div>
    );
  else
    isi = (
      <div className="pr-main">
        <div className="pr-kepala">
          <h1>Permainan selesai</h1>
          <span className="pr-judul-kecil">{s.judul}</span>
        </div>
        <div className="pr-akhir">
          <div className="pr-podium">
            {[1, 0, 2].map((i) => {
              const b = s.akhir?.tigaTeratas[i];
              return b ? (
                <div key={i} className={`tingkat-${i + 1}`}>
                  <span className="pr-podium-nama">{b.nama}</span>
                  <span className="pr-podium-skor">{angkaId(b.total)}</span>
                  <span className="pr-podium-tiang">{b.peringkat}</span>
                </div>
              ) : null;
            })}
          </div>
          <div className="pr-kompetensi">
            <h2>Rata-rata kelas per kompetensi</h2>
            {KOMPETENSI.map((k) => {
              const n = s.akhir?.rataKompetensi[k] ?? 0;
              return (
                <div key={k} className="pr-batang">
                  <span>{NAMA_KOMPETENSI[k]}</span>
                  <span className="pr-batang-latar">
                    <span style={{ width: `${n}%` }} />
                  </span>
                  <strong>{n}%</strong>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );

  return (
    <div className="proyektor">
      {s && s.status !== 'TANPA_SESI' && <Logo v={s.status} />}
      {isi}
      {!tersambung && s && <div className="pr-putus">Koneksi terputus, menyambung ulang…</div>}
    </div>
  );
}
