// Isi pesan terbuka: pengirim, isi, lampiran, lalu area interaksi (children).
import { useEffect, useRef, type ReactNode } from 'react';
import type { PesanTampil, Tokoh } from '../tipe.ts';
import { Avatar } from './Avatar.tsx';
import { Lampiran } from './Lampiran.tsx';
import { jamKantor, TANGGAL_KANTOR } from '../desktop/desktop.ts';

export function BukaPesan(p: { pesan: PesanTampil; tokoh: Map<string, Tokoh>; durasi: number; onBaca(id: string): void; children?: ReactNode }) {
  const m = p.pesan;
  const t = p.tokoh.get(m.dari);
  const sudah = useRef(new Set<string>());
  useEffect(() => {
    if (m.status === 'baru' && !sudah.current.has(m.id)) {
      sudah.current.add(m.id);
      p.onBaca(m.id);
    }
  }, [m.id, m.status, p]);
  // Tandai (tabel dapat diketuk) menampilkan lampirannya sendiri di area interaksi.
  const lampiranInteraksi = m.interaksi?.jenis === 'tandai' && m.status !== 'dijawab' ? m.interaksi.lampiran : null;

  return (
    <article className="buka-pesan">
      <header className="buka-kepala">
        <Avatar nama={t?.nama ?? m.dari} foto={t?.foto} />
        <div>
          <b>{t?.nama ?? m.dari}</b> <span className="redup">· {t?.jabatan.id}</span>
          <div className="redup kecil">
            Kepada: kamu · {TANGGAL_KANTOR}, {jamKantor(m.munculDetik, p.durasi)}
          </div>
        </div>
      </header>
      <h2 className="buka-judul">
        {m.penting && <span className="label penting">PENTING</span>} {m.judul.id}
      </h2>
      <div className="buka-isi">{m.isi.id}</div>
      {m.lampiran?.filter((l) => l.id !== lampiranInteraksi).map((l) => <Lampiran key={l.id} l={l} />)}
      {p.children}
    </article>
  );
}
