// Avatar tokoh: foto (bila ada dan berhasil dimuat) atau inisial dalam lingkaran berwarna (warna tetap per nama).
import { useState } from 'react';
import { sumberFoto } from './foto.ts';

const WARNA = ['#1f5f8b', '#2b8a3e', '#e8590c', '#7048e8', '#c2255c', '#0c8599', '#5c940d'];

export function inisial(nama: string): string {
  const kata = nama.replace(/^(Pak|Ibu|Bu|Ms\.|Mr\.)\s+/i, '').split(/\s+/).filter(Boolean);
  return ((kata[0]?.[0] ?? '') + (kata[1]?.[0] ?? '')).toUpperCase();
}

export type UkuranAvatar = 'kecil' | 'sedang' | 'besar';

export function Avatar({ nama, foto, besar, ukuran }: { nama: string; foto?: string; besar?: boolean; ukuran?: UkuranAvatar }) {
  const [gagal, setGagal] = useState<string | null>(null);
  const u = ukuran ?? (besar ? 'besar' : 'sedang');
  const kelas = `avatar${u === 'besar' ? ' besar' : u === 'kecil' ? ' kecil' : ''}`;
  const src = sumberFoto(foto);
  if (src && gagal !== src) return <img className={`${kelas} avatar-foto`} src={src} alt="" draggable={false} onError={() => setGagal(src)} />;
  let h = 0;
  for (const c of nama) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (
    <div className={kelas} style={{ background: WARNA[h % WARNA.length] }}>
      {inisial(nama)}
    </div>
  );
}
