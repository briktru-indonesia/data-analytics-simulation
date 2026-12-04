// Jendela aplikasi: bilah judul (ikon, judul, slot aksi kanan) + isi. Tidak bisa digeser atau diubah ukurannya.
import type { ReactNode } from 'react';
import { Ikon, type NamaIkon } from './Ikon.tsx';

export function Jendela(p: { judul: ReactNode; ikon?: NamaIkon; aksi?: ReactNode; kelas?: string; label?: string; children?: ReactNode }) {
  return (
    <section className={`jendela${p.kelas ? ` ${p.kelas}` : ''}`} aria-label={p.label}>
      <header className="jendela-judul">
        {p.ikon && <Ikon nama={p.ikon} ukuran={18} />}
        <span className="jendela-nama">{p.judul}</span>
        {p.aksi && <span className="jendela-aksi">{p.aksi}</span>}
      </header>
      <div className="jendela-isi">{p.children}</div>
    </section>
  );
}
