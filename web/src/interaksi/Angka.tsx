// Isi angka.
import { useState } from 'react';
import { useLaporDraf } from './draf.ts';
import type { Jawaban } from '../tipe.ts';
import { bacaAngka } from './angka.ts';

export function Angka({ onJawab, sibuk, onDraf }: { onJawab(j: Jawaban): void; sibuk: boolean; onDraf?(ada: boolean): void }) {
  const [teks, setTeks] = useState('');
  useLaporDraf(teks.trim() !== '', onDraf);
  const n = bacaAngka(teks);
  return (
    <div className="interaksi">
      <div className="interaksi-judul">Jawabanmu (angka):</div>
      <div className="baris-angka">
        <input inputMode="decimal" value={teks} onChange={(e) => setTeks(e.target.value)} placeholder="mis. 12,5" aria-label="Jawaban angka" />
        <button disabled={n == null || sibuk} onClick={() => n != null && onJawab({ angka: n })}>
          Kirim
        </button>
      </div>
    </div>
  );
}
