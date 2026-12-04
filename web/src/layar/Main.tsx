// Desktop permainan: jendela Surat (folder Kotak Masuk / Percakapan, daftar, panel baca), notifikasi, chat modal, taskbar.
// Chat langsung hanya dibuka lewat notifikasi "Percakapan Baru". Selama chat belum dijawab, jendelanya menutup
// jendela Surat (peserta harus mengingat data yang sudah dibaca). Setelah dijawab: "Percakapan selesai" + Tutup.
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
import { Ikon } from '../desktop/Ikon.tsx';
import { AplikasiFile } from '../desktop/AplikasiFile.tsx';
import { Notifikasi, TumpukanNotifikasi } from '../desktop/Notifikasi.tsx';
import { isiFolder, lencana, type Folder } from '../desktop/desktop.ts';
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
  const [folder, setFolder] = useState<Folder>('masuk');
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

  const durasi = p.state.timer?.durasiDetik ?? 0;
  const bukaApp = (b: TombolTaskbar) => {
    setAktif(b);
    if (b === 'surat') setFolder('masuk');
    if (b === 'chat') setFolder('percakapan');
  };
  const pilihFolder = (f: Folder) => {
    setFolder(f);
    setAktif(f === 'masuk' ? 'surat' : 'chat');
  };
  const n = lencana(t.pesan);

  return (
    <div className="desktop wallpaper main">
      <div className="desktop-area">
        <Jendela judul={folder === 'masuk' ? 'Surat — Kotak Masuk' : 'Surat — Percakapan'} ikon="surat" kelas="jendela-surat" label="Surat">
          <div className="main-isi">
            <nav className="kolom-folder" aria-label="Folder">
              <button className={`folder${folder === 'masuk' ? ' aktif' : ''}`} onClick={() => pilihFolder('masuk')} title="Kotak Masuk">
                <Ikon nama="folder" ukuran={18} /> <span>Kotak Masuk</span> {n.surat > 0 && <span className="hitung">{n.surat}</span>}
              </button>
              <button className={`folder${folder === 'percakapan' ? ' aktif' : ''}`} onClick={() => pilihFolder('percakapan')} title="Percakapan">
                <Ikon nama="chat" ukuran={18} /> <span>Percakapan</span>
              </button>
            </nav>
            <aside className="kolom-daftar">
              <KotakMasuk
                pesan={isiFolder(t.pesan, folder)}
                tokoh={tokoh}
                durasi={durasi}
                dipilih={dipilih}
                onPilih={setDipilih}
                kosong={folder === 'masuk' ? 'Belum ada surat.' : 'Belum ada percakapan.'}
              />
            </aside>
            <section className="kolom-baca">
              {buka?.kanal === 'chat' ? (
                <JendelaChat key={buka.id} pesan={buka} tokoh={tokoh.get(buka.dari)} onBaca={baca} onTutup={() => setDipilih(null)}>
                  {interaksi(buka)}
                </JendelaChat>
              ) : buka ? (
                <BukaPesan pesan={buka} tokoh={tokoh} durasi={durasi} onBaca={baca}>
                  {interaksi(buka)}
                </BukaPesan>
              ) : (
                <div className="baca-kosong redup">
                  <Ikon nama="surat" ukuran={40} />
                  <div>Pilih pesan di sebelah kiri untuk membacanya.</div>
                </div>
              )}
            </section>
          </div>
        </Jendela>
        {aktif === 'file' && <AplikasiFile pesan={t.pesan} tokoh={tokoh} onTutup={() => setAktif(folder === 'masuk' ? 'surat' : 'chat')} />}
        {pesanModal && (
          <div className="chat-modal" role="dialog" aria-modal="true" aria-label="Percakapan">
            <JendelaChat key={pesanModal.id} pesan={pesanModal} tokoh={tokoh.get(pesanModal.dari)} onBaca={baca} onTutup={() => setModal(null)}>
              {interaksi(pesanModal)}
            </JendelaChat>
          </div>
        )}
        {dijeda && (
          <div className="pita-jeda" role="status">
            <Ikon nama="gembok" ukuran={44} />
            <div>Permainan dijeda. Tunggu aba-aba trainer.</div>
          </div>
        )}
      </div>
      {umumkan && <div className="lapisan-notifikasi" />}
      <TumpukanNotifikasi>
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
      </TumpukanNotifikasi>
      {/* Skor dan galat di kanan atas supaya tidak menutupi tombol Kirim di kanan bawah panel baca. */}
      <TumpukanNotifikasi atas>
        <PopSkor hasil={p.hasilTerakhir} />
        {gagalKirim > 0 && (
          <Notifikasi kelas="toast" peran="alert">
            Jawaban belum terkirim karena koneksi terputus. Coba lagi sebentar.
          </Notifikasi>
        )}
      </TumpukanNotifikasi>
      <Taskbar state={p.state} diterimaMs={p.diterimaMs} tersambung={p.tersambung} logo={p.logo} aktif={aktif} onBuka={bukaApp} />
    </div>
  );
}
