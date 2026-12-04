// Layar permainan: header, daftar pesan, isi pesan terbuka.
import { useMemo, useState } from 'react';
import type { Keluar } from '../server.ts';
import type { StateTablet, Tokoh } from '../tipe.ts';
import { BukaPesan } from './BukaPesan.tsx';
import { KotakMasuk } from './KotakMasuk.tsx';

export function Main(p: { state: StateTablet; kirim(m: Keluar): void; header: React.ReactNode; interaksi?: (pesanId: string) => React.ReactNode }) {
  const t = p.state.tampilan!;
  const tokoh = useMemo(() => new Map<string, Tokoh>(p.state.pembuka!.tokoh.map((x) => [x.id, x])), [p.state.pembuka]);
  const [dipilih, setDipilih] = useState<string | null>(null);
  const email = t.pesan.filter((m) => m.kanal === 'email');
  const buka = t.pesan.find((m) => m.id === dipilih) ?? null;
  return (
    <div className="main">
      {p.header}
      <div className="main-isi">
        <aside className="kolom-daftar">
          <KotakMasuk pesan={email} tokoh={tokoh} detik={t.detik} dipilih={dipilih} onPilih={setDipilih} kosong="Belum ada email." />
        </aside>
        <section className="kolom-baca">
          {buka ? (
            <BukaPesan pesan={buka} tokoh={tokoh} detik={t.detik} onBaca={(id) => p.kirim({ type: 'baca', pesan: id })}>
              {p.interaksi?.(buka.id)}
            </BukaPesan>
          ) : (
            <div className="baca-kosong redup">Pilih email di sebelah kiri untuk membacanya.</div>
          )}
        </section>
      </div>
    </div>
  );
}
