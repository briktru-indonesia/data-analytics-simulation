// Tombol dengan konfirmasi di tempat (tanpa window.confirm, yang bisa diblokir Kiosk).
import { useEffect, useState, type ReactNode } from 'react';

export function TombolYakin(p: { label: ReactNode; tanya: string; ya: string; onYa: () => void; disabled?: boolean; bahaya?: boolean }) {
  const [tanya, setTanya] = useState(false);
  // Konfirmasi yang terlupa ditutup sendiri.
  useEffect(() => {
    if (!tanya) return;
    const t = setTimeout(() => setTanya(false), 10_000);
    return () => clearTimeout(t);
  }, [tanya]);
  if (!tanya)
    return (
      <button className={p.bahaya ? 'bahaya' : 'sekunder'} disabled={p.disabled} onClick={() => setTanya(true)}>
        {p.label}
      </button>
    );
  return (
    <span className="gm-yakin">
      <span>{p.tanya}</span>
      <button className="sekunder kecil" onClick={() => setTanya(false)}>
        Batal
      </button>
      <button
        className="bahaya kecil"
        disabled={p.disabled}
        onClick={() => {
          setTanya(false);
          p.onYa();
        }}
      >
        {p.ya}
      </button>
    </span>
  );
}
