// Header permainan: produk + logo, timer turun, bintang, skor, meter Kepercayaan Pimpinan.
import { mmss, sisaSekarang } from '../format.ts';
import type { StateTablet } from '../tipe.ts';
import { useDetak } from './detak.ts';

const LIMA_MENIT = 5 * 60;

export function Header(p: { state: StateTablet; diterimaMs: number; logo?: string; namaProduk: string }) {
  const now = useDetak();
  const t = p.state.tampilan!;
  const timer = p.state.timer;
  const sisa = sisaSekarang(timer, p.diterimaMs, now);
  const jeda = timer?.status === 'jeda';
  const kritis = !jeda && sisa <= LIMA_MENIT;
  const k = Math.max(0, Math.min(100, Math.round(t.kepercayaan)));
  return (
    <header className="kepala">
      <div className="kepala-produk">
        {p.logo && <img className="kepala-logo" src={p.logo} alt="" onError={(e) => (e.currentTarget.style.display = 'none')} />}
        <span>{p.namaProduk}</span>
      </div>
      <div className={`kepala-timer${kritis ? ' kritis' : ''}${jeda ? ' jeda' : ''}`} aria-label="Sisa waktu">
        {jeda ? 'Dijeda' : mmss(sisa)}
      </div>
      <div className="kepala-nilai">
        <span className="bintang" aria-label={`${t.bintang} bintang`}>
          {'★'.repeat(t.bintang)}
          <span className="bintang-kosong">{'★'.repeat(5 - t.bintang)}</span>
        </span>
        <span className="kepala-skor">
          <small>Skor</small> {t.skor}
        </span>
        <span className="kepercayaan" title="Kepercayaan Pimpinan">
          <small>Kepercayaan Pimpinan</small>
          <span className="meter">
            <span className={`meter-isi${k < 30 ? ' rendah' : ''}`} style={{ width: `${k}%` }} />
          </span>
          <b>{k}%</b>
        </span>
      </div>
    </header>
  );
}
