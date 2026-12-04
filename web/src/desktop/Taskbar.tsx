// Taskbar desktop: merek + logo klien, aplikasi (Surat, Chat, File), baki (bintang, skor, Kepercayaan, koneksi, jam).
import { sisaSekarang } from '../format.ts';
import { useDetak } from '../layar/detak.ts';
import type { StateTablet } from '../tipe.ts';
import { jamKantor, jamTaskbar, lencana, TANGGAL_KANTOR } from './desktop.ts';
import { Ikon, type NamaIkon } from './Ikon.tsx';

export type TombolTaskbar = 'surat' | 'chat' | 'file';

function Tombol(p: { nama: TombolTaskbar; ikon: NamaIkon; label: string; angka?: number; aktif: boolean; onKlik(): void }) {
  return (
    <button className={`tb-app${p.aktif ? ' aktif' : ''}`} onClick={p.onKlik} aria-label={p.angka ? `${p.label} (${p.angka} baru)` : p.label} title={p.label}>
      <Ikon nama={p.ikon} ukuran={24} />
      <span className="tb-app-nama">{p.label}</span>
      {!!p.angka && <span className="tb-lencana">{p.angka}</span>}
    </button>
  );
}

export function Taskbar(p: { state: StateTablet; diterimaMs: number; tersambung: boolean; logo?: string; aktif: TombolTaskbar; onBuka(t: TombolTaskbar): void }) {
  const now = useDetak();
  const t = p.state.tampilan!;
  const timer = p.state.timer;
  const sisa = sisaSekarang(timer, p.diterimaMs, now);
  const durasi = timer?.durasiDetik ?? 0;
  const jam = jamTaskbar(sisa, timer?.status === 'jeda');
  const n = lencana(t.pesan);
  const k = Math.max(0, Math.min(100, Math.round(t.kepercayaan)));
  return (
    <footer className="taskbar">
      <div className="tb-merek">
        <span className="tb-logo-sm" aria-hidden="true">
          S
        </span>
        <span className="tb-merek-nama">Sentosa Mart</span>
        {p.logo && <img className="tb-logo-klien" src={p.logo} alt="" onError={(e) => (e.currentTarget.style.display = 'none')} />}
      </div>
      <nav className="tb-apps">
        <Tombol nama="surat" ikon="surat" label="Surat" angka={n.surat} aktif={p.aktif === 'surat'} onKlik={() => p.onBuka('surat')} />
        <Tombol nama="chat" ikon="chat" label="Chat" angka={n.chat} aktif={p.aktif === 'chat'} onKlik={() => p.onBuka('chat')} />
        <Tombol nama="file" ikon="file" label="File" aktif={p.aktif === 'file'} onKlik={() => p.onBuka('file')} />
      </nav>
      <div className="tb-baki">
        <span className="tb-bintang" aria-label={`${t.bintang} bintang`}>
          {Array.from({ length: 5 }, (_, i) => (
            <span key={i} className={i < t.bintang ? 'nyala' : 'redup'}>
              <Ikon nama="bintang" ukuran={16} isi />
            </span>
          ))}
        </span>
        <span className="tb-skor" title="Skor">
          <small>Skor</small>
          <b>{t.skor}</b>
        </span>
        <span className="tb-kepercayaan" title="Kepercayaan Pimpinan" aria-label={`Kepercayaan Pimpinan ${k}%`}>
          <Ikon nama="kepercayaan" ukuran={18} />
          <span className="meter">
            <span className={`meter-isi${k < 30 ? ' rendah' : ''}`} style={{ width: `${k}%` }} />
          </span>
          <b>{k}%</b>
        </span>
        <span className={`tb-koneksi${p.tersambung ? '' : ' putus'}`} title={p.tersambung ? 'Tersambung' : 'Koneksi terputus'} />
        <span className="tb-jam">
          <span className="tb-jam-kantor">
            <b>{jamKantor(durasi - sisa, durasi)}</b> <small>{TANGGAL_KANTOR}</small>
          </span>
          <span className={`tb-sisa${jam.kritis ? ' kritis' : ''}`} aria-label="Sisa waktu">
            {jam.teks === 'Dijeda' ? 'Dijeda' : `Sisa ${jam.teks}`}
          </span>
        </span>
      </div>
    </footer>
  );
}
