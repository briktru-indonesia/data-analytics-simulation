// Konsol GM sebelum permainan: pilih skenario, siapkan sesi, tunggu peserta, lalu Mulai.
import { useState } from 'react';
import type { PerintahGm, StateGm } from '../tipe.ts';
import { Peserta } from './Peserta.tsx';
import { TombolYakin } from './TombolYakin.tsx';

const bintang = (n: number) => '★'.repeat(n) + '☆'.repeat(3 - n);

export function Persiapan({ state, perintah, sibuk }: { state: StateGm; perintah: (p: PerintahGm) => void; sibuk: boolean }) {
  const aktif = state.sesi?.skenario.id ?? null;
  const [pilih, setPilih] = useState<string | null>(aktif ?? state.skenario[0]?.id ?? null);
  const lobi = state.status === 'LOBI';
  return (
    <div className="gm-isi">
      <section className="kartu">
        <h2>1. Pilih skenario</h2>
        {state.skenario.length === 0 && <p className="gm-galat">Tidak ada skenario di folder skenario/.</p>}
        <div className="gm-skenario">
          {state.skenario.map((s) => (
            <button key={s.id} className={`pilihan${pilih === s.id ? ' terpilih' : ''}`} onClick={() => setPilih(s.id)}>
              <strong>{s.judul}</strong>
              <span className="redup">
                {s.industri} · <span className="gm-bintang" aria-label={`tingkat ${s.tingkat}`}>{bintang(s.tingkat)}</span>
              </span>
              {aktif === s.id && <span className="gm-label">Sesi disiapkan</span>}
            </button>
          ))}
        </div>
        <div className="konfirmasi">
          <button disabled={sibuk || !pilih || pilih === aktif} onClick={() => pilih && perintah({ op: 'sesi', skenario: pilih })}>
            {lobi ? 'Ganti ke skenario ini' : 'Siapkan sesi'}
          </button>
        </div>
      </section>
      <section className="kartu">
        <h2>
          2. Peserta bergabung{' '}
          <span className="redup">
            ({state.peserta.length}/{state.maksPeserta})
          </span>
        </h2>
        {lobi ? <Peserta state={state} jumlahKeputusan={null} /> : <p className="redup">Siapkan sesi dulu. Peserta yang sudah membuka tablet otomatis bergabung.</p>}
      </section>
      <section className="gm-mulai">
        <button className="besar" disabled={sibuk || !lobi} onClick={() => perintah({ op: 'timer', timer: { op: 'mulai' } })}>
          Mulai permainan
        </button>
        {lobi && <TombolYakin label="Reset sesi" tanya="Hapus sesi ini? Hasil peserta akan hilang (ekspor tersedia di M5)." ya="Ya, hapus" disabled={sibuk} bahaya onYa={() => perintah({ op: 'reset' })} />}
      </section>
    </div>
  );
}
