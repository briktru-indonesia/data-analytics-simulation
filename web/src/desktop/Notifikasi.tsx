// Notifikasi di kanan bawah, di atas taskbar. Beberapa notifikasi bertumpuk vertikal di dalam <TumpukanNotifikasi>.
import type { ReactNode } from 'react';

export function TumpukanNotifikasi({ children }: { children?: ReactNode }) {
  return <div className="tumpukan-notifikasi">{children}</div>;
}

export function Notifikasi(p: { kelas?: string; ikon?: ReactNode; judul?: ReactNode; children?: ReactNode; aksi?: ReactNode; peran?: 'status' | 'alert' | 'dialog'; label?: string }) {
  return (
    <div className={`notifikasi${p.kelas ? ` ${p.kelas}` : ''}`} role={p.peran ?? 'status'} aria-label={p.label}>
      {p.ikon && <div className="notifikasi-ikon">{p.ikon}</div>}
      <div className="notifikasi-isi">
        {p.judul && <div className="notifikasi-judul">{p.judul}</div>}
        {p.children}
        {p.aksi && <div className="notifikasi-aksi">{p.aksi}</div>}
      </div>
    </div>
  );
}
