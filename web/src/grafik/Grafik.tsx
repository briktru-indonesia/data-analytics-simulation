// Penggambar grafik SVG (tanpa pustaka luar, berfungsi offline).
import { hurufKolom } from '../desktop/berkas.ts';
import type { DataKartu, DataPie, DataSeri, DataTabel, SpekGrafik } from '../tipe.ts';
import { angkaId, PALET, rentangSumbu, sudutPie, warnaSeri } from './skala.ts';

const L = 640;
const T = 340;

export function Grafik({ spek, kecil }: { spek: SpekGrafik; kecil?: boolean }) {
  const judul = spek.judul?.id;
  let isi;
  switch (spek.tipe) {
    case 'garis':
    case 'batang':
      isi = <Kartesius spek={spek} />;
      break;
    case 'batangH':
      isi = <BatangH spek={spek} />;
      break;
    case 'pie':
      isi = <Pie data={spek.data as DataPie} />;
      break;
    case 'kartu': {
      const d = spek.data as DataKartu;
      isi = (
        <div className="grafik-kartu">
          <div className="grafik-kartu-nilai">{d.nilai}</div>
          {d.keterangan && <div className="redup">{d.keterangan}</div>}
        </div>
      );
      break;
    }
    case 'tabel':
      isi = <TabelData data={spek.data as DataTabel} />;
      break;
    default:
      isi = <div className="redup">Grafik "{spek.tipe}" belum bisa ditampilkan.</div>;
  }
  return (
    <figure className={`grafik${kecil ? ' kecil' : ''}`}>
      {judul && <figcaption>{judul}</figcaption>}
      {isi}
    </figure>
  );
}

export function TabelData({ data, tandai, onKetuk, gaya }: { data: DataTabel; tandai?: Set<number>; onKetuk?: (i: number) => void; gaya?: 'spreadsheet' }) {
  const ss = gaya === 'spreadsheet';
  const noBaris = ss || !!onKetuk;
  return (
    <div className={`tabel-gulir${ss ? ' spreadsheet' : ''}`}>
      <table>
        <thead>
          {ss && (
            <tr className="ss-huruf">
              <th className="kolom-no ss-sudut" aria-hidden="true" />
              {data.kolom.map((k, j) => (
                <th key={k + j}>{hurufKolom(j)}</th>
              ))}
            </tr>
          )}
          <tr className={ss ? 'ss-kepala' : undefined}>
            {noBaris && <th className="kolom-no">{ss ? '' : '#'}</th>}
            {data.kolom.map((k, j) => (
              <th key={k + j}>{k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.baris.map((b, i) => (
            <tr key={i} className={`${onKetuk ? 'bisa-ketuk' : ''}${tandai?.has(i) ? ' ditandai' : ''}`} onClick={onKetuk ? () => onKetuk(i) : undefined}>
              {noBaris && <td className="kolom-no">{tandai?.has(i) ? '✔' : i + 1}</td>}
              {b.map((v, j) => (
                <td key={j} className={typeof v === 'number' ? 'angka' : ''}>
                  {typeof v === 'number' ? angkaId(v) : v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Legenda({ nama, warna }: { nama: string[]; warna: string[] }) {
  return (
    <div className="legenda">
      {nama.map((n, i) => (
        <span key={n}>
          <i style={{ background: warna[i] }} />
          {n}
        </span>
      ))}
    </div>
  );
}

function Kartesius({ spek }: { spek: SpekGrafik }) {
  const d = spek.data as DataSeri;
  const o = spek.opsi ?? {};
  const nama = d.seri.map((s) => s.nama);
  const warna = warnaSeri(nama, o.sorot);
  const tumpuk = spek.tipe === 'batang' && o.tumpuk;
  const semua = tumpuk ? d.label.map((_, i) => d.seri.reduce((a, s) => a + s.nilai[i], 0)) : d.seri.flatMap((s) => s.nilai);
  const sb = rentangSumbu(semua, o.sumbuMulai);
  const kiri = 52;
  const kanan = o.labelUjung ? 120 : 16;
  const atas = 14;
  const bawah = 34;
  const lebar = L - kiri - kanan;
  const tinggi = T - atas - bawah;
  const y = (v: number) => atas + tinggi - ((Math.max(v, sb.min) - sb.min) / (sb.maks - sb.min)) * tinggi;
  const slot = lebar / d.label.length;
  const xTengah = (i: number) => kiri + slot * (i + 0.5);
  // Urutan gambar: seri yang disorot paling akhir (di atas).
  const urut = d.seri.map((_, i) => i).sort((a, b) => Number(nama[a] === o.sorot) - Number(nama[b] === o.sorot));
  const lompat = Math.ceil(d.label.length / 13);

  return (
    <>
      <svg viewBox={`0 0 ${L} ${T}`} role="img">
        {sb.centang.map((c) => (
          <g key={c}>
            <line x1={kiri} x2={L - kanan} y1={y(c)} y2={y(c)} stroke="#e4dfd3" />
            <text x={kiri - 6} y={y(c) + 4} textAnchor="end" className="sumbu">
              {angkaId(c)}
            </text>
          </g>
        ))}
        <line x1={kiri} x2={L - kanan} y1={atas + tinggi} y2={atas + tinggi} stroke="#8a867c" />
        {d.label.map((l, i) =>
          i % lompat === 0 ? (
            <text key={l + i} x={xTengah(i)} y={T - bawah + 18} textAnchor="middle" className="sumbu">
              {l}
            </text>
          ) : null,
        )}
        {o.satuan && (
          <text x={4} y={atas - 2} className="sumbu">
            {o.satuan}
          </text>
        )}
        {spek.tipe === 'garis'
          ? urut.map((si) => {
              const s = d.seri[si];
              const titik = s.nilai.map((v, i) => `${xTengah(i)},${y(v)}`).join(' ');
              const akhir = s.nilai.length - 1;
              return (
                <g key={s.nama}>
                  <polyline points={titik} fill="none" stroke={warna[si]} strokeWidth={nama[si] === o.sorot ? 4 : 2.5} strokeLinejoin="round" />
                  {s.nilai.map((v, i) => (
                    <circle key={i} cx={xTengah(i)} cy={y(v)} r={3} fill={warna[si]} />
                  ))}
                  {o.labelNilai &&
                    s.nilai.map((v, i) => (
                      <text key={'n' + i} x={xTengah(i)} y={y(v) - 7} textAnchor="middle" className="nilai">
                        {angkaId(v)}
                      </text>
                    ))}
                  {o.labelUjung && (
                    <text x={xTengah(akhir) + 8} y={y(s.nilai[akhir]) + 4} className="ujung" fill={warna[si]}>
                      {s.nama}
                    </text>
                  )}
                </g>
              );
            })
          : d.label.map((_, i) => {
              const lebarBatang = tumpuk ? slot * 0.6 : (slot * 0.7) / d.seri.length;
              let dasar = sb.min;
              return (
                <g key={i}>
                  {d.seri.map((s, si) => {
                    const v = s.nilai[i];
                    const x = tumpuk ? xTengah(i) - lebarBatang / 2 : xTengah(i) - (slot * 0.7) / 2 + si * lebarBatang;
                    const y0 = tumpuk ? y(dasar) : y(sb.min);
                    const y1 = tumpuk ? y(dasar + v) : y(v);
                    if (tumpuk) dasar += v;
                    return (
                      <g key={s.nama}>
                        <rect x={x} y={Math.min(y0, y1)} width={Math.max(1, lebarBatang - 2)} height={Math.abs(y0 - y1)} fill={warna[si]} rx={2} />
                        {o.labelNilai && (
                          <text x={x + lebarBatang / 2} y={Math.min(y0, y1) - 5} textAnchor="middle" className="nilai">
                            {angkaId(v)}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              );
            })}
      </svg>
      {d.seri.length > 1 && !o.labelUjung && <Legenda nama={nama} warna={warna} />}
    </>
  );
}

function BatangH({ spek }: { spek: SpekGrafik }) {
  const d = spek.data as DataSeri;
  const o = spek.opsi ?? {};
  const s = d.seri[0];
  const sb = rentangSumbu(s.nilai, o.sumbuMulai);
  const kiri = 200;
  const kanan = 60;
  const baris = d.label.length;
  const tinggiBaris = Math.min(48, (T - 30) / baris);
  const tinggi = tinggiBaris * baris + 30;
  const x = (v: number) => kiri + ((v - sb.min) / (sb.maks - sb.min)) * (L - kiri - kanan);
  return (
    <svg viewBox={`0 0 ${L} ${tinggi}`} role="img">
      {d.label.map((l, i) => {
        const yy = 8 + i * tinggiBaris;
        const v = s.nilai[i];
        return (
          <g key={l + i}>
            <text x={kiri - 8} y={yy + tinggiBaris * 0.45 + 4} textAnchor="end" className="label-h">
              {l}
            </text>
            <rect x={kiri} y={yy} width={Math.max(1, x(v) - kiri)} height={tinggiBaris * 0.7} fill={i === 0 || !o.sorot ? PALET[0] : '#b8b4aa'} rx={3} />
            {o.labelNilai && (
              <text x={x(v) + 6} y={yy + tinggiBaris * 0.45 + 4} className="nilai">
                {angkaId(v)}
                {o.satuan ? ` ${o.satuan}` : ''}
              </text>
            )}
          </g>
        );
      })}
      <line x1={kiri} x2={kiri} y1={4} y2={tinggi - 20} stroke="#8a867c" />
    </svg>
  );
}

function Pie({ data }: { data: DataPie }) {
  const sudut = sudutPie(data.nilai);
  const total = data.nilai.reduce((a, b) => a + b, 0) || 1;
  const cx = 170;
  const cy = T / 2;
  const r = 140;
  const titik = (a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  return (
    <svg viewBox={`0 0 ${L} ${T}`} role="img">
      {sudut.map((s, i) => {
        const [x1, y1] = titik(s.mulai);
        const [x2, y2] = titik(s.akhir);
        const besar = s.akhir - s.mulai > Math.PI ? 1 : 0;
        const warna = PALET[i % PALET.length];
        return s.akhir - s.mulai >= 2 * Math.PI - 1e-9 ? (
          <circle key={i} cx={cx} cy={cy} r={r} fill={warna} />
        ) : (
          <path key={i} d={`M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${besar} 1 ${x2},${y2} Z`} fill={warna} stroke="#fff" strokeWidth={2} />
        );
      })}
      {data.label.map((l, i) => (
        <g key={l + i}>
          <rect x={350} y={30 + i * 26} width={14} height={14} fill={PALET[i % PALET.length]} rx={3} />
          <text x={372} y={42 + i * 26} className="label-h">
            {l} ({Math.round((data.nilai[i] / total) * 100)}%)
          </text>
        </g>
      ))}
    </svg>
  );
}
