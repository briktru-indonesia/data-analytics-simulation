// Layar permainan: header, tab Kotak Masuk / Percakapan, isi pesan atau jendela chat, kartu chat baru.
import { useEffect, useMemo, useState } from 'react';
import { Interaksi } from '../interaksi/Interaksi.tsx';
import { PopSkor } from '../interaksi/PopSkor.tsx';
import type { HasilTerakhir, Keluar } from '../server.ts';
import type { Jawaban, PesanTampil, StateTablet, Tokoh } from '../tipe.ts';
import { BukaPesan } from './BukaPesan.tsx';
import { JendelaChat, KartuChatBaru } from './Chat.tsx';
import { chatBaru } from './chatBaru.ts';
import { KotakMasuk } from './KotakMasuk.tsx';

type Tab = 'email' | 'chat';

export function Main(p: { state: StateTablet; kirim(m: Keluar): void; header: React.ReactNode; hasilTerakhir: HasilTerakhir | null }) {
  const t = p.state.tampilan!;
  const tokoh = useMemo(() => new Map<string, Tokoh>(p.state.pembuka!.tokoh.map((x) => [x.id, x])), [p.state.pembuka]);
  const [tab, setTab] = useState<Tab>('email');
  const [dipilih, setDipilih] = useState<string | null>(null);
  const [menunggu, setMenunggu] = useState<string | null>(null);
  const [diumumkan, setDiumumkan] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    if (p.hasilTerakhir) setMenunggu(null);
  }, [p.hasilTerakhir?.n]); // eslint-disable-line react-hooks/exhaustive-deps

  const email = t.pesan.filter((m) => m.kanal === 'email');
  const chat = t.pesan.filter((m) => m.kanal === 'chat');
  const belum = (d: PesanTampil[]) => d.filter((m) => m.status === 'baru').length;
  const buka = t.pesan.find((m) => m.id === dipilih) ?? null;
  // Chat yang sedang terbuka tidak perlu diumumkan lagi.
  const umumkan = chatBaru(t.pesan, buka ? new Set([...diumumkan, buka.id]) : diumumkan);
  const tandaiDiumumkan = (id: string) => setDiumumkan((s) => new Set(s).add(id));
  const baca = (id: string) => p.kirim({ type: 'baca', pesan: id });

  const interaksi = (m: PesanTampil) => (
    <Interaksi
      pesan={m}
      namaPengirim={tokoh.get(m.dari)?.nama}
      sibuk={menunggu === m.id}
      onJawab={(jawaban: Jawaban) => {
        setMenunggu(m.id);
        p.kirim({ type: 'jawab', pesan: m.id, jawaban });
      }}
    />
  );

  return (
    <div className="main">
      {p.header}
      <PopSkor hasil={p.hasilTerakhir} />
      <div className="main-isi">
        <aside className="kolom-daftar">
          <nav className="tab">
            <button className={tab === 'email' ? 'aktif' : ''} onClick={() => setTab('email')}>
              Kotak Masuk {belum(email) > 0 && <span className="hitung">{belum(email)}</span>}
            </button>
            <button className={tab === 'chat' ? 'aktif' : ''} onClick={() => setTab('chat')}>
              Percakapan {belum(chat) > 0 && <span className="hitung">{belum(chat)}</span>}
            </button>
          </nav>
          {tab === 'email' ? (
            <KotakMasuk pesan={email} tokoh={tokoh} detik={t.detik} dipilih={dipilih} onPilih={setDipilih} kosong="Belum ada email." />
          ) : (
            <KotakMasuk
              pesan={chat}
              tokoh={tokoh}
              detik={t.detik}
              dipilih={dipilih}
              onPilih={(id) => {
                tandaiDiumumkan(id);
                setDipilih(id);
              }}
              kosong="Belum ada percakapan."
            />
          )}
        </aside>
        <section className="kolom-baca">
          {buka?.kanal === 'chat' ? (
            <JendelaChat key={buka.id} pesan={buka} tokoh={tokoh.get(buka.dari)} onBaca={baca} onTutup={() => setDipilih(null)}>
              {interaksi(buka)}
            </JendelaChat>
          ) : buka ? (
            <BukaPesan pesan={buka} tokoh={tokoh} detik={t.detik} onBaca={baca}>
              {interaksi(buka)}
            </BukaPesan>
          ) : (
            <div className="baca-kosong redup">Pilih email atau percakapan di sebelah kiri untuk membacanya.</div>
          )}
        </section>
      </div>
      {umumkan && (
        <KartuChatBaru
          key={umumkan.id}
          pesan={umumkan}
          tokoh={tokoh.get(umumkan.dari)}
          onBalas={() => {
            tandaiDiumumkan(umumkan.id);
            setTab('chat');
            setDipilih(umumkan.id);
          }}
          onNanti={() => tandaiDiumumkan(umumkan.id)}
        />
      )}
    </div>
  );
}
