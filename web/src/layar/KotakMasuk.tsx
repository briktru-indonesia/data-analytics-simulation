// Daftar pesan: pengirim, judul, potongan isi, waktu, label status.
import type { PesanTampil, Tokoh } from '../tipe.ts';
import { Avatar } from './Avatar.tsx';
import { waktuRelatif } from './waktu.ts';

export function labelStatus(p: PesanTampil): { teks: string; kelas: string } | null {
  if (p.status === 'dijawab') return { teks: '✓ Dijawab', kelas: 'dijawab' };
  if (!p.interaksi) return p.status === 'baru' ? { teks: 'Baru', kelas: 'baru' } : null;
  return p.status === 'baru' ? { teks: 'Baru', kelas: 'baru' } : { teks: 'menunggu', kelas: 'menunggu' };
}

export function KotakMasuk(p: { pesan: PesanTampil[]; tokoh: Map<string, Tokoh>; detik: number; dipilih: string | null; onPilih(id: string): void; kosong: string }) {
  const urut = [...p.pesan].sort((a, b) => b.munculDetik - a.munculDetik);
  if (!urut.length) return <div className="daftar-kosong redup">{p.kosong}</div>;
  return (
    <ul className="daftar-pesan">
      {urut.map((m) => {
        const t = p.tokoh.get(m.dari);
        const st = labelStatus(m);
        const chat = m.kanal === 'chat';
        return (
          <li key={m.id} className={`${m.id === p.dipilih ? 'dipilih' : ''}${m.status === 'baru' ? ' belum-dibaca' : ''}`} onClick={() => p.onPilih(m.id)}>
            <Avatar nama={t?.nama ?? m.dari} foto={t?.foto} />
            <div className="daftar-isi">
              <div className="daftar-baris">
                <b className="daftar-nama">{t?.nama ?? m.dari}</b>
                <span className="redup kecil">{waktuRelatif(m.munculDetik, p.detik)}</span>
              </div>
              <div className="daftar-judul">
                {m.penting && <span className="label penting">PENTING</span>}
                {chat ? `Percakapan dengan ${t?.nama ?? m.dari}` : m.judul.id}
                {m.lampiran?.length ? ' 📎' : ''}
              </div>
              <div className={`daftar-potong redup${chat ? ' transkrip' : ''}`}>{chat ? 'Lihat transkrip lengkap' : m.isi.id}</div>
            </div>
            {st && <span className={`label ${st.kelas}`}>{st.teks}</span>}
          </li>
        );
      })}
    </ul>
  );
}
