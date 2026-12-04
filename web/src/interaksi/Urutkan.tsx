// Urutkan: tombol ▲/▼ per item (ramah sentuh, tanpa seret).
import { useState } from 'react';
import { useLaporDraf } from './draf.ts';
import type { InteraksiTampil, Jawaban } from '../tipe.ts';
import { pindah } from './angka.ts';

type IUrut = Extract<InteraksiTampil, { jenis: 'urutkan' }>;

export function Urutkan({ i, onJawab, sibuk, onDraf }: { i: IUrut; onJawab(j: Jawaban): void; sibuk: boolean; onDraf?(ada: boolean): void }) {
  const [urut, setUrut] = useState(i.item);
  useLaporDraf(urut !== i.item, onDraf);
  return (
    <div className="interaksi">
      <div className="interaksi-judul">Urutkan dari yang paling penting:</div>
      <ol className="urutkan">
        {urut.map((x, n) => (
          <li key={x.id}>
            <span className="urut-no">{n + 1}</span>
            <span className="urut-teks">{x.teks.id}</span>
            <button className="sekunder kecil" aria-label="Naik" disabled={n === 0 || sibuk} onClick={() => setUrut(pindah(urut, n, n - 1))}>
              ▲
            </button>
            <button className="sekunder kecil" aria-label="Turun" disabled={n === urut.length - 1 || sibuk} onClick={() => setUrut(pindah(urut, n, n + 1))}>
              ▼
            </button>
          </li>
        ))}
      </ol>
      <div className="konfirmasi">
        <button disabled={sibuk} onClick={() => onJawab({ urutan: urut.map((x) => x.id) })}>
          Kirim urutan ini
        </button>
      </div>
    </div>
  );
}
