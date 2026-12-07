// Konsol GM selama dan sesudah permainan: timer, jeda/lanjut, +1 menit, akhiri, mode proyektor, tabel peserta.
import { useEffect, useState } from 'react';
import { mmss, sisaSekarang } from '../format.ts';
import { useDetak } from '../layar/detak.ts';
import type { PerintahGm, StateGm } from '../tipe.ts';
import { Peserta } from './Peserta.tsx';
import { TombolYakin } from './TombolYakin.tsx';

export function Kendali(p: { state: StateGm; diterimaMs: number; perintah: (x: PerintahGm) => void; sibuk: boolean; jumlahKeputusan: number | null }) {
  const { state, perintah, sibuk } = p;
  const now = useDetak();
  const t = state.timer;
  const sisa = t ? sisaSekarang(t, p.diterimaMs, now) : 0;
  const habis = !t || t.status === 'habis' || state.status === 'SELESAI';
  const timer = (op: 'jeda' | 'lanjut' | 'akhiri') => perintah({ op: 'timer', timer: { op } });
  const online = state.peserta.filter((x) => x.online).length;
  const selesai = state.status === 'SELESAI';
  const ekspor = state.ekspor;
  const [mengekspor, setMengekspor] = useState(false);
  useEffect(() => {
    if (!sibuk) setMengekspor(false);
  }, [sibuk]);
  const kunciReset = selesai && !ekspor;
  return (
    <div className="gm-isi">
      <section className="kartu gm-kendali">
        <div>
          <div className="redup">{state.sesi?.skenario.judul}</div>
          <div className={`gm-timer${t?.status === 'jeda' ? ' kedip' : ''}`}>{mmss(sisa)}</div>
          <div className="redup">{habis ? 'Permainan selesai. Laporan tampil di tablet.' : t?.status === 'jeda' ? 'Dijeda' : 'Berjalan'}</div>
        </div>
        <div className="gm-tombol">
          {t?.status === 'jeda' ? (
            <button disabled={sibuk || habis} onClick={() => timer('lanjut')}>
              Lanjutkan
            </button>
          ) : (
            <button className="sekunder" disabled={sibuk || habis} onClick={() => timer('jeda')}>
              Jeda
            </button>
          )}
          <button className="sekunder" disabled={sibuk || habis} onClick={() => perintah({ op: 'timer', timer: { op: 'tambah', detik: 60 } })}>
            +1 menit
          </button>
          <TombolYakin label="Akhiri" tanya="Akhiri permainan sekarang? Laporan langsung tampil di tablet." ya="Ya, akhiri" disabled={sibuk || habis} bahaya onYa={() => timer('akhiri')} />
        </div>
      </section>
      {selesai && (
        <section className="kartu gm-ekspor">
          <div>
            <h2>Ekspor hasil</h2>
            {mengekspor ? (
              <div className="redup">Menyimpan laporan… (bisa beberapa detik)</div>
            ) : ekspor ? (
              <>
                <div className="gm-ok">
                  ✓ Tersimpan {jamEkspor(ekspor.pada)}: {ekspor.jumlah} file ({ekspor.jumlah - 2} laporan PDF, Rekap kelas.xlsx, arsip.json)
                </div>
                <div className="gm-folder">{ekspor.folder}</div>
              </>
            ) : (
              <div className="redup">Simpan laporan PDF tiap peserta, rekap kelas (Excel), dan arsip ke Laptop Server.</div>
            )}
          </div>
          <button
            className={ekspor ? 'sekunder' : ''}
            disabled={sibuk}
            onClick={() => {
              setMengekspor(true);
              perintah({ op: 'ekspor' });
            }}
          >
            {ekspor ? 'Ekspor ulang' : 'Ekspor hasil'}
          </button>
        </section>
      )}
      <section className="kartu gm-baris">
        <h2>Proyektor</h2>
        <div className="gm-sakelar" role="group" aria-label="Mode papan skor">
          {(['sepuluh', 'semua'] as const).map((m) => (
            <button key={m} className={state.modeProyektor === m ? '' : 'sekunder'} aria-pressed={state.modeProyektor === m} disabled={sibuk} onClick={() => perintah({ op: 'proyektor', mode: m })}>
              {m === 'sepuluh' ? '10 besar' : 'Semua nama'}
            </button>
          ))}
        </div>
        <span className="redup">Buka /proyektor di laptop presentasi.</span>
      </section>
      <section className="kartu">
        <h2>
          Peserta{' '}
          <span className="redup">
            ({online} online / {state.peserta.length})
          </span>
        </h2>
        <Peserta state={state} jumlahKeputusan={p.jumlahKeputusan} />
      </section>
      <section className="gm-mulai">
        <TombolYakin
          label="Reset sesi"
          tanya={ekspor ? 'Hapus sesi ini dari server? Hasil sudah diekspor.' : 'Hapus sesi ini? Hasil peserta akan hilang.'}
          ya="Ya, hapus"
          disabled={sibuk || kunciReset}
          bahaya
          onYa={() => perintah({ op: 'reset' })}
        />
        {kunciReset && <span className="redup">Ekspor hasil dulu sebelum menghapus sesi.</span>}
      </section>
    </div>
  );
}

/** "09.31" (waktu lokal tablet trainer). */
function jamEkspor(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
}
