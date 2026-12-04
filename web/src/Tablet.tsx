// Halaman tablet peserta: memilih layar dari status sesi.
import { useMemo } from 'react';
import { paramKiosk } from './format.ts';
import { Lobi } from './layar/Lobi.tsx';
import { Main } from './layar/Main.tsx';
import { Akhir } from './layar/Akhir.tsx';
import { Header } from './layar/Header.tsx';
import { LayarPesan } from './layar/Pesan.tsx';
import { useServer } from './server.ts';

export const NAMA_PRODUK = 'Briktru Play!: Data Analytics Simulation';

export function Tablet() {
  const kiosk = useMemo(() => paramKiosk(location.search, location.hash), []);
  const srv = useServer(kiosk);
  const { state, tersambung, galat } = srv;
  const nama = kiosk.nama_lengkap || kiosk.nama || (kiosk.tablet ? `Tablet ${kiosk.tablet}` : '');

  let isi;
  if (galat && (galat.kode === 'TANPA_TABLET' || galat.kode === 'PENUH' || !state)) isi = <LayarPesan judul="Tidak bisa bergabung" teks={galat.pesan} />;
  else if (!state) isi = <LayarPesan judul={NAMA_PRODUK} teks="Menyambungkan ke server…" />;
  else if (state.status === 'TANPA_SESI') isi = <LayarPesan judul={`Halo, ${nama}!`} teks="Trainer belum menyiapkan permainan. Tunggu sebentar ya." />;
  else if (state.status === 'LOBI') isi = <Lobi state={state} />;
  else if (state.status === 'MAIN')
    isi = <Main state={state} kirim={srv.kirim} tersambung={tersambung} hasilTerakhir={srv.hasilTerakhir} header={<Header state={state} diterimaMs={srv.diterimaMs} logo={kiosk.logo_klien || kiosk.logo_briktru} namaProduk={NAMA_PRODUK} />} />;
  else isi = <Akhir state={state} />;

  return (
    <>
      <div className={`koneksi-titik${tersambung ? '' : ' putus'}`} />
      {!tersambung && state && <div className="koneksi putus">Koneksi terputus, menyambung ulang…</div>}
      {isi}
    </>
  );
}
