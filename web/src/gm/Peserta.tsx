// Tabel peserta di konsol GM: tanpa jawaban, hanya kemajuan dan skor.
import type { StateGm } from '../tipe.ts';

const desimal = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',');

export function Peserta({ state, jumlahKeputusan }: { state: StateGm; jumlahKeputusan: number | null }) {
  if (state.peserta.length === 0) return <p className="redup">Belum ada peserta yang bergabung.</p>;
  return (
    <table className="gm-tabel">
      <thead>
        <tr>
          <th>Tablet</th>
          <th>Nama</th>
          <th>Grup</th>
          <th>Status</th>
          <th className="angka">Dijawab</th>
          <th className="angka">Skor</th>
          <th className="angka">Bonus</th>
          <th className="angka">%</th>
        </tr>
      </thead>
      <tbody>
        {state.peserta.map((p) => (
          <tr key={p.tablet}>
            <td>{p.tablet}</td>
            <td>{p.nama}</td>
            <td>{p.grup ?? '–'}</td>
            <td className={p.online ? 'gm-online' : 'gm-offline'}>{p.online ? '● online' : '○ terputus'}</td>
            <td className="angka">{jumlahKeputusan ? `${p.dijawab}/${jumlahKeputusan}` : p.dijawab}</td>
            <td className="angka">{p.skor}</td>
            <td className="angka">{p.bonus > 0 ? `+${desimal(p.bonus)}` : '–'}</td>
            <td className="angka">{p.persen}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
