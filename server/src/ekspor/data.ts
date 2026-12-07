// Data ekspor (murni): SesiGame yang sudah SELESAI → bahan laporan PDF, rekap XLSX, dan arsip JSON.
// Tanpa peringkat: peserta selalu diurut nomor tablet.

import { hasilTerbaik, KOMPETENSI, uraianJawaban, uraianTerbaikBerhuruf, type Interaksi, type Kompetensi, type Laporan } from '@data-analytics/engine';
import type { SesiGame } from '../sesiGame.ts';

export interface BarisKeputusan {
  pesan: string;
  judul: string;
  jawaban: string;
  terbaik: string;
  /** Balasan pimpinan atas jawaban peserta sendiri (hasil.balasan); null bila tidak ada. */
  tanggapan: string | null;
  tepat: boolean;
  dijawab: boolean;
  /** Id opsi yang dipilih (jenis pilih/grafik), untuk debrief. */
  pilihan?: string;
}

export interface DataPeserta {
  tablet: string;
  nama: string;
  grup: string | null;
  laporan: Laporan;
  akhir: { judul: string; isi: string; dari: string };
  keputusan: BarisKeputusan[];
}

export interface StatDebrief {
  pesan: string;
  judul: string;
  jenis: Interaksi['jenis'];
  ditampilkan: number;
  opsi: { huruf: string; teks: string; persen: number; terbaik: boolean }[];
  persenTepat: number;
}

export interface RataGrup {
  grup: string;
  jumlah: number;
  rataPersen: number;
  kompetensi: Record<Kompetensi, number>;
}

export interface DataEkspor {
  sesiId: string;
  skenario: { id: string; judul: string; perusahaan: string };
  tanggal: Date;
  durasiMenit: number;
  peserta: DataPeserta[];
  rataKelas: Record<Kompetensi, number>;
  rataPersen: number;
  grup: RataGrup[];
  debrief: StatDebrief[];
}

export const TANPA_GRUP = '(tanpa grup)';
const HURUF = 'ABCDEFGH';
const rata = (a: number[]) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0);
const persen = (a: number, b: number) => (b ? Math.round((100 * a) / b) : 0);

export function bangunDataEkspor(sesi: SesiGame, nowMs: number): DataEkspor {
  const sk = sesi.skenarioLengkap;
  const pesan = new Map(sk.pesan.map((p) => [p.id, p]));
  const tokoh = new Map(sk.tokoh.map((t) => [t.id, t]));
  const peserta: DataPeserta[] = sesi.barisPeserta(nowMs).map((b) => {
    const laporan = sesi.laporan(b.tablet, nowMs);
    const a = sesi.akhirCerita(b.tablet, nowMs);
    const dari = tokoh.get(a.dari.id);
    return {
      tablet: b.tablet,
      nama: b.nama,
      grup: b.grup ?? null,
      laporan,
      akhir: { judul: a.judul, isi: a.isi, dari: dari ? `${dari.nama}, ${dari.jabatan.id}` : a.dari.nama },
      keputusan: laporan.keputusan.map((k) => {
        const p = pesan.get(k.pesan)!;
        const i = p.interaksi!;
        return {
          pesan: k.pesan,
          judul: p.judul.id,
          jawaban: uraianJawaban(i, k.jawaban),
          terbaik: uraianTerbaikBerhuruf(i),
          tanggapan: k.hasil?.balasan?.id ?? null,
          tepat: k.hasil?.terbaik === true,
          dijawab: !!k.jawaban,
          ...(k.jawaban && 'pilihan' in k.jawaban ? { pilihan: k.jawaban.pilihan } : {}),
        };
      }),
    };
  });

  const ringkasGrup = (nama: string, ps: DataPeserta[]): RataGrup => ({
    grup: nama,
    jumlah: ps.length,
    rataPersen: rata(ps.map((p) => p.laporan.persen)),
    kompetensi: Object.fromEntries(KOMPETENSI.map((k) => [k, rata(ps.map((p) => p.laporan.kompetensi[k].persen))])) as Record<Kompetensi, number>,
  });
  const namaGrup = [...new Set(peserta.map((p) => p.grup ?? TANPA_GRUP))];
  const grup = namaGrup.map((g) => ringkasGrup(g, peserta.filter((p) => (p.grup ?? TANPA_GRUP) === g)));

  // Urutan debrief: urutan pesan di skenario; hanya pesan yang tampil ke minimal satu peserta.
  const debrief: StatDebrief[] = [];
  for (const p of sk.pesan) {
    if (!p.interaksi) continue;
    const baris = peserta.map((x) => x.keputusan.find((k) => k.pesan === p.id)).filter((k): k is BarisKeputusan => !!k);
    if (!baris.length) continue;
    const i = p.interaksi;
    const opsi =
      i.jenis === 'pilih' || i.jenis === 'grafik'
        ? i.pilihan.map((o, n) => ({ huruf: HURUF[n], teks: o.teks.id, persen: persen(baris.filter((k) => k.pilihan === o.id).length, baris.length), terbaik: o.hasil === hasilTerbaik(i) }))
        : [];
    debrief.push({ pesan: p.id, judul: p.judul.id, jenis: i.jenis, ditampilkan: baris.length, opsi, persenTepat: persen(baris.filter((k) => k.tepat).length, baris.length) });
  }

  return {
    sesiId: sesi.id,
    skenario: { id: sk.id, judul: sk.judul.id, perusahaan: perusahaanDari(sk.judul.id) },
    tanggal: new Date(nowMs),
    durasiMenit: sk.durasiMenit,
    peserta,
    rataKelas: sesi.rataKompetensi(nowMs),
    rataPersen: rata(peserta.map((p) => p.laporan.persen)),
    grup,
    debrief,
  };
}

/** "Sentosa Mart: Benarkah ...?" → "Sentosa Mart". */
export const perusahaanDari = (judul: string) => (judul.includes(':') ? judul.slice(0, judul.indexOf(':')) : judul).trim();

/** Font standar PDF (WinAnsi) tidak punya karakter di luar Latin-1: ganti padanan ASCII, sisanya "?". */
export function teksPdf(s: string): string {
  return s
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/[“”„]/g, '"')
    .replace(/[‘’‚]/g, "'")
    .replace(/[—–−]/g, '-')
    .replace(/×/g, 'x')
    .replace(/≈/g, '~')
    .replace(/[≤]/g, '<=')
    .replace(/[≥]/g, '>=')
    .replace(/…/g, '...')
    .replace(/[★☆]/g, '*')
    .replace(/•/g, '-')
    .replace(/[^\x00-\xff]/gu, '?');
}

const TERLARANG = /[\\/:*?"<>|\x00-\x1f]/g;
/** Nama file/folder aman untuk Windows (maks. 80 karakter). */
export function namaBerkas(s: string): string {
  const n = s.replace(TERLARANG, '-').slice(0, 80).replace(/[. ]+$/, '').replace(/^[. ]+/, '');
  return n || 'Tanpa nama';
}

const dua = (n: number) => String(n).padStart(2, '0');
export function namaFolderEkspor(t: Date, perusahaan: string): string {
  return namaBerkas(`${t.getFullYear()}-${dua(t.getMonth() + 1)}-${dua(t.getDate())} ${dua(t.getHours())}${dua(t.getMinutes())} ${perusahaan}`);
}

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const tanggalId = (d: Date) => `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;

/** Nama file laporan per tablet; nama kembar diberi nomor tablet. */
export function berkasLaporan(peserta: Pick<DataPeserta, 'tablet' | 'nama'>[]): Map<string, string> {
  const hitung = new Map<string, number>();
  for (const p of peserta) hitung.set(namaBerkas(p.nama).toLowerCase(), (hitung.get(namaBerkas(p.nama).toLowerCase()) ?? 0) + 1);
  return new Map(peserta.map((p) => [p.tablet, `Laporan - ${namaBerkas(p.nama)}${hitung.get(namaBerkas(p.nama).toLowerCase())! > 1 ? ` (Tablet ${p.tablet})` : ''}.pdf`]));
}
