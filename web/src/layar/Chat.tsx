// Chat langsung: kartu "Percakapan Baru" (hanya "Balas Sekarang") dan jendela percakapan.
// Chat yang belum dijawab bersifat modal: tidak ada tombol Tutup sampai peserta menjawab.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { mmss } from '../format.ts';
import type { PesanTampil, Tokoh } from '../tipe.ts';
import { Avatar } from './Avatar.tsx';
import { Lampiran } from './Lampiran.tsx';
import { chatMenunggu } from './chatBaru.ts';
import { useDetak } from './detak.ts';

export function KartuChatBaru(p: { pesan: PesanTampil; tokoh?: Tokoh; onBalas(): void }) {
  const nama = p.tokoh?.nama ?? p.pesan.dari;
  return (
    <div className="lapisan">
      <div className="kartu-chat" role="dialog" aria-label="Percakapan Baru">
        <Avatar nama={nama} foto={p.tokoh?.foto} besar />
        <div className="kartu-chat-judul">Percakapan Baru · {nama}</div>
        {p.tokoh && <div className="redup">{p.tokoh.jabatan.id}</div>}
        <div className="kartu-chat-potong">“{p.pesan.isi.id.length > 90 ? p.pesan.isi.id.slice(0, 90) + '…' : p.pesan.isi.id}”</div>
        <div className="kartu-chat-tombol">
          <button onClick={p.onBalas}>Balas Sekarang</button>
        </div>
      </div>
    </div>
  );
}

export function JendelaChat(p: { pesan: PesanTampil; tokoh?: Tokoh; onBaca(id: string): void; onTutup(): void; children?: ReactNode }) {
  const m = p.pesan;
  const nama = p.tokoh?.nama ?? m.dari;
  const now = useDetak();
  const [mulai] = useState(() => Date.now());
  const sudah = useRef(false);
  useEffect(() => {
    if (m.status === 'baru' && !sudah.current) {
      sudah.current = true;
      p.onBaca(m.id);
    }
  }, [m.id, m.status, p]);
  const selesai = !chatMenunggu(m);
  const lampiranInteraksi = m.interaksi?.jenis === 'tandai' && !selesai ? m.interaksi.lampiran : null;
  return (
    <article className="jendela-chat">
      <header className="buka-kepala">
        <Avatar nama={nama} foto={p.tokoh?.foto} />
        <div>
          <b>{nama}</b> <span className="redup">· {p.tokoh?.jabatan.id}</span>
          <div className={`kecil ${selesai ? 'redup' : 'chat-jalan'}`}>{selesai ? 'Percakapan selesai' : `Percakapan berlangsung · ${mmss((now - mulai) / 1000)}`}</div>
        </div>
        {selesai && (
          <button className="sekunder kepala-tutup" onClick={p.onTutup}>
            Tutup
          </button>
        )}
      </header>
      <div className="utas">
        <div className="gelembung tokoh">
          <div className="gelembung-nama">{nama}</div>
          {m.isi.id}
        </div>
      </div>
      {m.lampiran?.filter((l) => l.id !== lampiranInteraksi).map((l) => <Lampiran key={l.id} l={l} />)}
      {p.children}
    </article>
  );
}
