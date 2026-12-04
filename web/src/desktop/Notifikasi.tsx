// Notifikasi di kanan bawah (di atas taskbar) atau kanan atas (`atas`). Beberapa notifikasi bertumpuk vertikal di dalam <TumpukanNotifikasi>.
import type { ReactNode } from 'react';

export function TumpukanNotifikasi({ children, atas }: { children?: ReactNode; atas?: boolean }) {
  return <div className={`tumpukan-notifikasi${atas ? ' atas' : ''}`}>{children}</div>;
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
