// Inisial tokoh dalam lingkaran berwarna (tanpa foto; warna tetap per nama).
const WARNA = ['#1f5f8b', '#2b8a3e', '#e8590c', '#7048e8', '#c2255c', '#0c8599', '#5c940d'];

export function inisial(nama: string): string {
  const kata = nama.replace(/^(Pak|Ibu|Bu|Ms\.|Mr\.)\s+/i, '').split(/\s+/).filter(Boolean);
  return ((kata[0]?.[0] ?? '') + (kata[1]?.[0] ?? '')).toUpperCase();
}

export function Avatar({ nama, besar }: { nama: string; besar?: boolean }) {
  let h = 0;
  for (const c of nama) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (
    <div className={`avatar${besar ? ' besar' : ''}`} style={{ background: WARNA[h % WARNA.length] }}>
      {inisial(nama)}
    </div>
  );
}
