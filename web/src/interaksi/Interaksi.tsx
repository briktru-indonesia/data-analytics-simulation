// Area jawaban pesan: interaksi bila belum dijawab, atau utas (jawabanmu + balasan tokoh) bila sudah.
import { Grafik } from '../grafik/Grafik.tsx';
import type { Jawaban, PesanTampil } from '../tipe.ts';
import { angkaId } from '../grafik/skala.ts';
import { Angka } from './Angka.tsx';
import { Pilih } from './Pilih.tsx';
import { Tandai } from './Tandai.tsx';
import { Urutkan } from './Urutkan.tsx';

function JawabanKu({ pesan }: { pesan: PesanTampil }) {
  const j = pesan.jawaban;
  const i = pesan.interaksi;
  if (!j || !i) return null;
  if ('pilihan' in j && (i.jenis === 'pilih' || i.jenis === 'grafik')) {
    const p = i.pilihan.find((x) => x.id === j.pilihan);
    return (
      <>
        <div>{p?.teks.id}</div>
        {p?.grafik && <Grafik spek={p.grafik} kecil />}
      </>
    );
  }
  if ('angka' in j) return <div>{angkaId(j.angka)}</div>;
  if ('baris' in j) return <div>{j.baris.length} baris ditandai</div>;
  if ('urutan' in j && i.jenis === 'urutkan')
    return (
      <ol>
        {j.urutan.map((id) => (
          <li key={id}>{i.item.find((x) => x.id === id)?.teks.id}</li>
        ))}
      </ol>
    );
  return null;
}

export function Interaksi(p: { pesan: PesanTampil; onJawab(j: Jawaban): void; sibuk: boolean; namaPengirim?: string; onDraf?(ada: boolean): void }) {
  const m = p.pesan;
  const i = m.interaksi;
  if (!i) return null;
  if (m.status === 'dijawab')
    return (
      <div className="utas">
        <div className="gelembung saya">
          <div className="gelembung-nama">Kamu</div>
          <JawabanKu pesan={m} />
        </div>
        {m.hasil?.balasan && (
          <div className="gelembung tokoh">
            <div className="gelembung-nama">{p.namaPengirim ?? m.dari}</div>
            {m.hasil.balasan.id}
          </div>
        )}
      </div>
    );
  if (m.status === 'kedaluwarsa') return <div className="redup">Pesan ini sudah tidak bisa dijawab.</div>;
  // key = id pesan: pilihan yang belum dikirim tidak terbawa ke pesan lain.
  switch (i.jenis) {
    case 'pilih':
    case 'grafik':
      return <Pilih key={m.id} i={i} onJawab={p.onJawab} sibuk={p.sibuk} onDraf={p.onDraf} />;
    case 'angka':
      return <Angka key={m.id} onJawab={p.onJawab} sibuk={p.sibuk} onDraf={p.onDraf} />;
    case 'tandai':
      return <Tandai key={m.id} lampiran={m.lampiran?.find((l) => l.id === i.lampiran)} onJawab={p.onJawab} sibuk={p.sibuk} onDraf={p.onDraf} />;
    case 'urutkan':
      return <Urutkan key={m.id} i={i} onJawab={p.onJawab} sibuk={p.sibuk} onDraf={p.onDraf} />;
  }
}
