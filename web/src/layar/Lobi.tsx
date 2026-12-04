// Layar masuk: jam kantor fiktif, akun peserta, dan jendela sambutan (cerita, peran, rekan kerja) sampai trainer menekan Mulai.
import { TANGGAL_KANTOR } from '../desktop/desktop.ts';
import { Jendela } from '../desktop/Jendela.tsx';
import type { StateTablet } from '../tipe.ts';
import { Avatar } from './Avatar.tsx';

/** Jam di layar masuk: beberapa menit sebelum hari kerja (08.00) dimulai. */
export const JAM_MASUK = '07.55';

export function Lobi({ state }: { state: StateTablet }) {
  const p = state.pembuka!;
  const nama = state.pemain?.nama ?? 'Peserta';
  return (
    <div className="layar-masuk wallpaper">
      <div className="masuk-jam">
        <div className="masuk-jam-angka">{JAM_MASUK}</div>
        <div className="masuk-tanggal">{TANGGAL_KANTOR}</div>
      </div>
      <div className="masuk-akun">
        <Avatar nama={nama} ukuran="besar" />
        <div className="masuk-nama">{nama}</div>
        <div className="masuk-peran">Analis Data · Sentosa Mart</div>
        <div className="masuk-tunggu kedip">Menunggu trainer memulai permainan…</div>
      </div>
      <Jendela judul="Selamat datang di Sentosa Mart" ikon="dokumen" kelas="jendela-sambutan" label="Selamat datang">
        <div className="sambutan">
          <div className="merek">Briktru Play!: Data Analytics</div>
          <h1>{p.judul}</h1>
          <div className="redup">{p.industri}</div>
          <p className="lobi-cerita">{p.cerita}</p>
          <div className="lobi-peran">
            <b>Halo, {nama}!</b> {p.peran}
          </div>
          <h2>Rekan kerjamu</h2>
          <div className="lobi-tokoh">
            {p.tokoh.map((t) => (
              <div key={t.id} className="tokoh">
                <Avatar nama={t.nama} foto={t.foto} />
                <div>
                  <b>{t.nama}</b>
                  <div className="redup kecil">{t.jabatan.id}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Jendela>
    </div>
  );
}
