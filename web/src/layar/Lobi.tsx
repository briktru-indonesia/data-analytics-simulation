// Lobi: cerita pembuka, peran, dan tokoh, sambil menunggu trainer menekan Mulai.
import type { StateTablet } from '../tipe.ts';
import { Avatar } from './Avatar.tsx';

export function Lobi({ state }: { state: StateTablet }) {
  const p = state.pembuka!;
  return (
    <div className="lobi">
      <div className="lobi-sambut">
        <div className="merek">Briktru Play!: Data Analytics</div>
        <h1>{p.judul}</h1>
        <div className="redup">{p.industri}</div>
        <p className="lobi-cerita">{p.cerita}</p>
        <div className="kartu lobi-peran">
          <b>Halo, {state.pemain?.nama}!</b> {p.peran}
        </div>
        <div className="lobi-tunggu kedip">Menunggu trainer memulai permainan…</div>
      </div>
      <div className="lobi-tokoh">
        <h2>Rekan kerjamu</h2>
        {p.tokoh.map((t) => (
          <div key={t.id} className="tokoh">
            <Avatar nama={t.nama} foto={t.foto} />
            <div>
              <b>{t.nama}</b>
              <div className="redup">{t.jabatan.id}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
