// Halaman tablet peserta: memilih layar dari status sesi.
import { useEffect, useMemo } from 'react';
import { paramHash, paramQuery } from './format.ts';
import { Lobi } from './layar/Lobi.tsx';
import { Main } from './layar/Main.tsx';
import { Akhir } from './layar/Akhir.tsx';
import { Header } from './layar/Header.tsx';
import { LayarPesan } from './layar/Pesan.tsx';
import { useServer } from './server.ts';

export const NAMA_PRODUK = 'Briktru Play!: Data Analytics Simulation';

export function Tablet() {
  const kiosk = useMemo(() => paramQuery(location.search), []);
  // Logo hanya dibaca dari hash di tablet ini sendiri; tidak dikirim ke server.
  const hash = useMemo(() => paramHash(location.hash), []);
  const halo = useMemo(() => ({ type: 'halo' as const, peran: 'tablet' as const, kiosk }), [kiosk]);
  const srv = useServer(halo);
  const { state, tersambung, galat } = srv;
  // Tablet trainer (mode=trainer) membuka konsol GM; hash ikut supaya logo dapat dikirim dari sana.
  useEffect(() => {
    if (galat?.kode === 'TRAINER') location.replace(`/gm${location.search}${location.hash}`);
  }, [galat]);
  const nama = kiosk.nama_lengkap || kiosk.nama || (kiosk.tablet ? `Tablet ${kiosk.tablet}` : '');

  let isi;
  if (galat?.kode === 'TRAINER') isi = <LayarPesan judul="Tablet trainer" teks="Membuka konsol GM…" />;
  else if (galat && (galat.kode === 'TANPA_TABLET' || galat.kode === 'PENUH' || !state)) isi = <LayarPesan judul="Tidak bisa bergabung" teks={galat.pesan} />;
  else if (!state) isi = <LayarPesan judul={NAMA_PRODUK} teks="Menyambungkan ke server…" />;
  else if (state.status === 'TANPA_SESI') isi = <LayarPesan judul={`Halo, ${nama}!`} teks="Trainer belum menyiapkan permainan. Tunggu sebentar ya." />;
  else if (state.status === 'LOBI') isi = <Lobi state={state} />;
  else if (state.status === 'MAIN')
    isi = <Main state={state} kirim={srv.kirim} tersambung={tersambung} hasilTerakhir={srv.hasilTerakhir} header={<Header state={state} diterimaMs={srv.diterimaMs} logo={hash.logo_klien || hash.logo_briktru} namaProduk={NAMA_PRODUK} />} />;
  else isi = <Akhir state={state} />;

  return (
    <>
      <div className={`koneksi-titik${tersambung ? '' : ' putus'}`} />
      {!tersambung && state && <div className="koneksi putus">Koneksi terputus, menyambung ulang…</div>}
      {isi}
    </>
  );
}
