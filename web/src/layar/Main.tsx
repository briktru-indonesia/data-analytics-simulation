// Layar permainan: header, Kotak Masuk (email + transkrip percakapan), isi pesan, kartu chat baru, chat modal.
// Chat langsung hanya dibuka lewat kartu "Percakapan Baru". Selama chat belum dijawab, jendelanya menutup
// kotak masuk (peserta harus mengingat data yang sudah dibaca). Setelah dijawab: "Percakapan selesai" + Tutup.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Interaksi } from '../interaksi/Interaksi.tsx';
import { PopSkor } from '../interaksi/PopSkor.tsx';
import type { HasilTerakhir, Keluar } from '../server.ts';
import type { Jawaban, PesanTampil, StateTablet, Tokoh } from '../tipe.ts';
import { BukaPesan } from './BukaPesan.tsx';
import { JendelaChat, KartuChatBaru } from './Chat.tsx';
import { bolehUmumkan, chatBaru, chatMenunggu } from './chatBaru.ts';
import { useDetak } from './detak.ts';
import { KotakMasuk } from './KotakMasuk.tsx';
import { Jendela } from '../desktop/Jendela.tsx';
import { Taskbar, type TombolTaskbar } from '../desktop/Taskbar.tsx';

export function Main(p: { state: StateTablet; kirim(m: Keluar): boolean; tersambung: boolean; diterimaMs: number; logo?: string; hasilTerakhir: HasilTerakhir | null }) {
  const t = p.state.tampilan!;
  const tokoh = useMemo(() => new Map<string, Tokoh>(p.state.pembuka!.tokoh.map((x) => [x.id, x])), [p.state.pembuka]);
  const [dipilih, setDipilih] = useState<string | null>(null);
  /** Chat yang sedang tampil sebagai jendela modal (sampai Tutup ditekan). */
  const [modal, setModal] = useState<string | null>(null);
  const [menunggu, setMenunggu] = useState<string | null>(null);
  const [diumumkan, setDiumumkan] = useState<Set<string>>(() => new Set());
  const [gagalKirim, setGagalKirim] = useState(0);
  const [drafSejak, setDrafSejak] = useState<number | null>(null);
  const [aktif, setAktif] = useState<TombolTaskbar>('surat');
  const now = useDetak();
  useEffect(() => {
    if (p.hasilTerakhir) setMenunggu(null);
  }, [p.hasilTerakhir?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  // Koneksi putus saat menunggu hasil: jawaban mungkin hilang; buka kunci supaya bisa dikirim ulang
  // (server menolak jawaban kedua untuk pesan yang sama, jadi kirim ulang aman).
  useEffect(() => {
    if (!p.tersambung) setMenunggu(null);
  }, [p.tersambung]);
  useEffect(() => {
    if (!gagalKirim) return;
    const t = setTimeout(() => setGagalKirim(0), 4000);
    return () => clearTimeout(t);
  }, [gagalKirim]);
  const onDraf = useCallback((ada: boolean) => setDrafSejak((s) => (ada ? (s ?? Date.now()) : null)), []);
  const dijeda = p.state.timer?.status === 'jeda';

  // Chat yang sudah dibuka tetapi belum dijawab (mis. setelah tablet dimuat ulang) langsung tampil lagi sebagai modal.
  const pesanModal = modal ? (t.pesan.find((m) => m.id === modal) ?? null) : null;
  const modalBelumDijawab = !!pesanModal && chatMenunggu(pesanModal);
  const chatTerbuka = t.pesan.find((m) => chatMenunggu(m) && m.status === 'dibaca') ?? null;
  useEffect(() => {
    if (chatTerbuka && !modalBelumDijawab) {
      setModal(chatTerbuka.id);
    }
  }, [chatTerbuka?.id, modalBelumDijawab]);
  // Kotak Masuk: semua email + percakapan yang sudah dimulai (transkrip).
  const daftar = t.pesan.filter((m) => m.kanal === 'email' || m.status !== 'baru');
  const belum = daftar.filter((m) => m.status === 'baru').length;
  const buka = t.pesan.find((m) => m.id === dipilih) ?? null;
  const calon = chatBaru(t.pesan, modal ? new Set([...diumumkan, modal]) : diumumkan);
  const umumkan =
    calon &&
    bolehUmumkan({
      adaDraf: drafSejak !== null,
      drafSejakMs: drafSejak,
      chatTerbukaBelumDijawab: modalBelumDijawab,
      nowMs: now,
    })
      ? calon
      : null;
  const baca = (id: string) => p.kirim({ type: 'baca', pesan: id });

  const interaksi = (m: PesanTampil) => (
    <Interaksi
      pesan={m}
      namaPengirim={tokoh.get(m.dari)?.nama}
      sibuk={menunggu === m.id || dijeda}
      onDraf={onDraf}
      onJawab={(jawaban: Jawaban) => {
        if (p.kirim({ type: 'jawab', pesan: m.id, jawaban })) setMenunggu(m.id);
        else setGagalKirim((n) => n + 1);
      }}
    />
  );

  return (
    <div className="desktop wallpaper main">
      <PopSkor hasil={p.hasilTerakhir} />
      {gagalKirim > 0 && <div className="toast">Jawaban belum terkirim karena koneksi terputus. Coba lagi sebentar.</div>}
      {dijeda && <div className="pita-jeda">Permainan dijeda. Tunggu aba-aba trainer.</div>}
      <div className="desktop-area">
        <Jendela judul="Surat — Sentosa Mart" ikon="surat" kelas="jendela-surat" label="Surat">
          <div className="main-isi">
            <aside className="kolom-daftar">
              <div className="judul-daftar">Kotak Masuk {belum > 0 && <span className="hitung">{belum}</span>}</div>
              <KotakMasuk pesan={daftar} tokoh={tokoh} detik={t.detik} dipilih={dipilih} onPilih={setDipilih} kosong="Belum ada pesan." />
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
                <div className="baca-kosong redup">Pilih pesan di sebelah kiri untuk membacanya.</div>
              )}
            </section>
            {pesanModal && (
              <div className="chat-modal" role="dialog" aria-modal="true" aria-label="Percakapan">
                <JendelaChat key={pesanModal.id} pesan={pesanModal} tokoh={tokoh.get(pesanModal.dari)} onBaca={baca} onTutup={() => setModal(null)}>
                  {interaksi(pesanModal)}
                </JendelaChat>
              </div>
            )}
          </div>
        </Jendela>
      </div>
      {umumkan && (
        <KartuChatBaru
          key={umumkan.id}
          pesan={umumkan}
          tokoh={tokoh.get(umumkan.dari)}
          onBalas={() => {
            // Email yang terbuka tetap di bawah modal, jadi draf jawabannya tidak hilang.
            setDiumumkan((s) => new Set(s).add(umumkan.id));
            setModal(umumkan.id);
          }}
        />
      )}
      <Taskbar state={p.state} diterimaMs={p.diterimaMs} tersambung={p.tersambung} logo={p.logo} aktif={aktif} onBuka={setAktif} />
    </div>
  );
}
