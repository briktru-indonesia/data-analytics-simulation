// Permainan satu peserta: pesan yang muncul, jawaban, skor, kepercayaan, laporan.
// Murni dan deterministik: waktu diberikan sebagai "detik permainan" dari luar.

import { akhir, bintang, type Bintang } from './skor.ts';
import { hasilTerbaik, idSusulan, keputusanUtama, totalPoin } from './struktur.ts';
import { GameError, KOMPETENSI, type Hasil, type Interaksi, type JenisAkhir, type Jawaban, type Kompetensi, type Lampiran, type Pesan, type Poin, type Skenario, type SpekGrafik, type Teks } from './types.ts';

export const KEPERCAYAAN_AWAL = 50;
/** Bonus papan skor untuk jawaban terbaik yang cepat. Tidak ikut skor kompetensi, bintang, atau akhir cerita. */
export const BONUS_CEPAT = 0.1;
export const BATAS_CEPAT_DETIK = 120;
const satuDesimal = (x: number) => Math.round(x * 10) / 10;

export interface HasilJawab {
  pesan: string;
  poin: Poin;
  /** Perubahan kepercayaan. */
  kepercayaan: number;
  balasan?: Teks;
  terbaik: boolean;
  /** BONUS_CEPAT bila terbaik dan dijawab paling lambat BATAS_CEPAT_DETIK setelah pesan muncul (atau sejak bergabung); selain itu 0. */
  bonusCepat: number;
}

/** Interaksi tanpa kunci jawaban: hanya yang perlu dilihat peserta. */
export type InteraksiTampil =
  | { jenis: 'pilih' | 'grafik'; pilihan: { id: string; teks: Teks; grafik?: SpekGrafik }[] }
  | { jenis: 'angka' }
  | { jenis: 'tandai'; lampiran: string }
  | { jenis: 'urutkan'; item: { id: string; teks: Teks }[] };

export type StatusPesan = 'baru' | 'dibaca' | 'dijawab' | 'kedaluwarsa';

export interface PesanTampil {
  id: string;
  munculDetik: number;
  kanal: 'email' | 'chat';
  dari: string;
  judul: Teks;
  isi: Teks;
  lampiran?: Lampiran[];
  penting?: boolean;
  interaksi?: InteraksiTampil;
  status: StatusPesan;
  batasDetik?: number;
  jawaban?: Jawaban;
  hasil?: HasilJawab;
}

export interface TampilanPemain {
  detik: number;
  pesan: PesanTampil[];
  skor: number;
  kepercayaan: number;
  bintang: Bintang;
  /** Jumlah bonus kecepatan (papan skor saja), satu desimal. */
  bonus: number;
}

export interface NilaiKompetensi {
  poin: number;
  maks: number;
  persen: number;
}

export interface Laporan {
  skor: number;
  skorMaks: number;
  persen: number;
  bintang: Bintang;
  kompetensi: Record<Kompetensi, NilaiKompetensi>;
  akhir: JenisAkhir;
  kepercayaan: number;
  keputusan: { pesan: string; jawaban?: Jawaban; hasil?: HasilJawab; terbaik: string }[];
  /** Bonus kecepatan (papan skor saja). */
  bonus: number;
}

interface Terjawab {
  jawaban: Jawaban;
  detik: number;
  hasil: HasilJawab;
}

const tolak = (kode: string, pesan: string) => new GameError(kode, pesan);
const persen = (a: number, b: number) => (b <= 0 ? 0 : Math.min(100, Math.round((a / b) * 100)));

/** Urutan acak tetap (berbibit id pesan) yang tidak sama dengan urutan benar. */
function acakTetap<T extends { id: string }>(item: T[], benar: string[], bibit: string): T[] {
  let h = 2166136261;
  for (const c of bibit) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const acak = () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...item];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(acak() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (out.length > 1 && out.map((x) => x.id).join(',') === benar.join(',')) out.push(out.shift()!);
  return out;
}

function sanitasi(i: Interaksi, idPesan: string): InteraksiTampil {
  switch (i.jenis) {
    case 'pilih':
    case 'grafik':
      return { jenis: i.jenis, pilihan: i.pilihan.map((p) => ({ id: p.id, teks: p.teks, ...(p.grafik ? { grafik: p.grafik } : {}) })) };
    case 'angka':
      return { jenis: 'angka' };
    case 'tandai':
      return { jenis: 'tandai', lampiran: i.lampiran };
    case 'urutkan':
      return { jenis: 'urutkan', item: acakTetap(i.item, i.urutanBenar, idPesan) };
  }
}

export class Permainan {
  private readonly pesan = new Map<string, Pesan>();
  private readonly susulan: Set<string>;
  private readonly terjawab = new Map<string, Terjawab>();
  private readonly dibaca = new Set<string>();
  /** Pesan susulan yang sudah dipicu → detik muncul. */
  private readonly dipicu = new Map<string, number>();

  /**
   * @param gabungDetik detik permainan saat peserta bergabung. Pesan yang muncul sebelum itu
   * menjadi pesan biasa tanpa batas waktu (peserta terlambat tidak dihukum).
   */
  /** Bonus kecepatan hanya untuk keputusan utama, sehingga totalnya tidak melebihi jumlah keputusan × 0,1. */
  private readonly utama: Set<string>;

  constructor(readonly skenario: Skenario, private readonly gabungDetik = 0) {
    for (const p of skenario.pesan) this.pesan.set(p.id, p);
    this.susulan = idSusulan(skenario);
    this.utama = new Set(keputusanUtama(skenario).map((p) => p.id));
  }

  /** Detik pesan muncul pada detik `d`, atau null bila belum/tidak muncul. */
  private muncul(p: Pesan, d: number): number | null {
    if (this.susulan.has(p.id)) {
      const t = this.dipicu.get(p.id);
      return t != null && t <= d ? t : null;
    }
    let t = p.menit * 60;
    if (p.syarat) {
      const j = this.terjawab.get(p.syarat.pesan);
      if (!j || !('pilihan' in j.jawaban) || !p.syarat.pilihan.includes(j.jawaban.pilihan)) return null;
      t = Math.max(t, j.detik);
    }
    return t <= d ? t : null;
  }

  private batas(p: Pesan, d: number): number | undefined {
    const m = this.muncul(p, d);
    return p.batasMenit != null && m != null && m >= this.gabungDetik ? m + p.batasMenit * 60 : undefined;
  }

  private kedaluwarsa(p: Pesan, d: number): boolean {
    const b = this.batas(p, d);
    return b != null && d > b && !this.terjawab.has(p.id);
  }

  private ambil(id: string, d: number): Pesan {
    const p = this.pesan.get(id);
    if (!p) throw tolak('PESAN_TIDAK_ADA', 'Pesan tidak ditemukan.');
    if (this.muncul(p, d) == null) throw tolak('BELUM_MUNCUL', 'Pesan ini belum masuk.');
    return p;
  }

  /** Detik permainan jawaban terakhir (penentu seri papan skor); null bila belum menjawab. */
  detikJawabTerakhir(): number | null {
    let d: number | null = null;
    for (const t of this.terjawab.values()) if (d === null || t.detik > d) d = t.detik;
    return d;
  }

  /** Jumlah pesan yang sudah dijawab; dengan `hanya`, hanya pesan dengan id di himpunan itu. */
  jumlahDijawab(hanya?: ReadonlySet<string>): number {
    if (!hanya) return this.terjawab.size;
    let n = 0;
    for (const id of this.terjawab.keys()) if (hanya.has(id)) n++;
    return n;
  }

  baca(pesanId: string, detik: number): void {
    this.ambil(pesanId, detik);
    this.dibaca.add(pesanId);
  }

  jawab(pesanId: string, j: Jawaban, detik: number): HasilJawab {
    const p = this.ambil(pesanId, detik);
    const i = p.interaksi;
    if (!i) throw tolak('BUKAN_INTERAKSI', 'Pesan ini tidak perlu dijawab.');
    if (this.terjawab.has(p.id)) throw tolak('SUDAH_DIJAWAB', 'Pesan ini sudah kamu jawab.');
    if (this.kedaluwarsa(p, detik)) throw tolak('KEDALUWARSA', 'Batas waktu pesan ini sudah lewat.');
    const h = this.nilai(i, j);
    const hasil: HasilJawab = {
      pesan: p.id,
      poin: { ...h.poin },
      kepercayaan: h.kepercayaan,
      ...(h.balasan ? { balasan: h.balasan } : {}),
      terbaik: totalPoin(h) === totalPoin(hasilTerbaik(i)),
      bonusCepat: 0,
    };
    const awal = Math.max(this.muncul(p, detik) ?? 0, this.gabungDetik);
    if (hasil.terbaik && this.utama.has(p.id) && detik - awal <= BATAS_CEPAT_DETIK) hasil.bonusCepat = BONUS_CEPAT;
    this.terjawab.set(p.id, { jawaban: j, detik, hasil });
    this.dibaca.add(p.id);
    for (const s of h.susulan ?? []) if (!this.dipicu.has(s)) this.dipicu.set(s, detik);
    return hasil;
  }

  private nilai(i: Interaksi, j: Jawaban): Hasil {
    const tidakSah = () => tolak('JAWABAN_TIDAK_SAH', 'Jawaban tidak sesuai jenis pertanyaan.');
    switch (i.jenis) {
      case 'pilih':
      case 'grafik': {
        if (!('pilihan' in j)) throw tidakSah();
        const p = i.pilihan.find((x) => x.id === j.pilihan);
        if (!p) throw tidakSah();
        return p.hasil;
      }
      case 'angka':
        if (!('angka' in j) || typeof j.angka !== 'number' || !Number.isFinite(j.angka)) throw tidakSah();
        return Math.abs(j.angka - i.benar) <= i.toleransi + 1e-9 ? i.hasilBenar : i.hasilSalah;
      case 'tandai': {
        if (!('baris' in j) || !Array.isArray(j.baris) || !j.baris.every(Number.isInteger)) throw tidakSah();
        const pilih = new Set(j.baris);
        const benar = new Set(i.barisBenar);
        const salah = [...pilih].some((b) => !benar.has(b));
        if (salah || pilih.size === 0) return i.hasilSalah;
        return pilih.size === benar.size ? i.hasilTepat : i.hasilSebagian;
      }
      case 'urutkan': {
        if (!('urutan' in j) || !Array.isArray(j.urutan)) throw tidakSah();
        const ids = i.item.map((x) => x.id).sort().join(',');
        if ([...j.urutan].sort().join(',') !== ids) throw tidakSah();
        if (j.urutan.join(',') === i.urutanBenar.join(',')) return i.hasilTepat;
        if (j.urutan[0] === i.urutanBenar[0] && j.urutan[1] === i.urutanBenar[1]) return i.hasilDuaTeratas;
        return i.hasilSalah;
      }
    }
  }

  /** Hasil yang berlaku pada detik d: jawaban + batas waktu yang lewat, urut waktu. */
  private peristiwa(d: number): { detik: number; hasil: HasilJawab }[] {
    const out: { detik: number; hasil: HasilJawab }[] = [];
    for (const [, t] of this.terjawab) if (t.detik <= d) out.push({ detik: t.detik, hasil: t.hasil });
    for (const p of this.pesan.values()) {
      if (p.lewatBatas && this.kedaluwarsa(p, d)) out.push({ detik: this.batas(p, d)!, hasil: this.hasilLewat(p) });
    }
    return out.sort((a, b) => a.detik - b.detik);
  }

  private hasilLewat(p: Pesan): HasilJawab {
    const h = p.lewatBatas!;
    return { pesan: p.id, poin: { ...h.poin }, kepercayaan: h.kepercayaan, ...(h.balasan ? { balasan: h.balasan } : {}), terbaik: false, bonusCepat: 0 };
  }

  private hitung(d: number) {
    let kepercayaan = KEPERCAYAAN_AWAL;
    const poin: Record<Kompetensi, number> = { RD: 0, KV: 0, ID: 0, MI: 0 };
    for (const e of this.peristiwa(d)) {
      kepercayaan = Math.max(0, Math.min(100, kepercayaan + e.hasil.kepercayaan));
      for (const k of KOMPETENSI) poin[k] += e.hasil.poin[k] ?? 0;
    }
    const skor = KOMPETENSI.reduce((a, k) => a + poin[k], 0);
    return { kepercayaan, poin, skor };
  }

  private bonus(d: number): number {
    let b = 0;
    for (const t of this.terjawab.values()) if (t.detik <= d) b += t.hasil.bonusCepat;
    return satuDesimal(b);
  }

  private skorMaks() {
    const maks: Record<Kompetensi, number> = { RD: 0, KV: 0, ID: 0, MI: 0 };
    for (const p of keputusanUtama(this.skenario)) {
      const h = hasilTerbaik(p.interaksi!);
      for (const k of KOMPETENSI) maks[k] += h.poin[k] ?? 0;
    }
    return maks;
  }

  tampilan(detik: number): TampilanPemain {
    const pesan: PesanTampil[] = [];
    for (const p of this.pesan.values()) {
      const m = this.muncul(p, detik);
      if (m == null) continue;
      const t = this.terjawab.get(p.id);
      const lewat = this.kedaluwarsa(p, detik);
      const b = this.batas(p, detik);
      pesan.push({
        id: p.id,
        munculDetik: m,
        kanal: p.kanal,
        dari: p.dari,
        judul: p.judul,
        isi: p.isi,
        ...(p.lampiran ? { lampiran: p.lampiran.map((l) => this.skenario.lampiran[l]) } : {}),
        ...(p.penting ? { penting: true } : {}),
        ...(p.interaksi ? { interaksi: sanitasi(p.interaksi, p.id) } : {}),
        status: t ? 'dijawab' : lewat ? 'kedaluwarsa' : this.dibaca.has(p.id) ? 'dibaca' : 'baru',
        ...(b != null ? { batasDetik: b } : {}),
        ...(t ? { jawaban: t.jawaban, hasil: t.hasil } : lewat && p.lewatBatas ? { hasil: this.hasilLewat(p) } : {}),
      });
    }
    pesan.sort((a, b) => a.munculDetik - b.munculDetik);
    const h = this.hitung(detik);
    const total = KOMPETENSI.reduce((a, k) => a + this.skorMaks()[k], 0);
    return { detik, pesan, skor: h.skor, kepercayaan: h.kepercayaan, bintang: bintang(persen(h.skor, total)), bonus: this.bonus(detik) };
  }

  laporan(detik: number): Laporan {
    const h = this.hitung(detik);
    const maks = this.skorMaks();
    const skorMaks = KOMPETENSI.reduce((a, k) => a + maks[k], 0);
    const p = persen(h.skor, skorMaks);
    const kompetensi = Object.fromEntries(KOMPETENSI.map((k) => [k, { poin: h.poin[k], maks: maks[k], persen: persen(h.poin[k], maks[k]) }])) as Record<Kompetensi, NilaiKompetensi>;
    const keputusan = [...this.pesan.values()]
      .filter((x) => x.interaksi && this.muncul(x, detik) != null)
      .map((x) => {
        const t = this.terjawab.get(x.id);
        return { pesan: x.id, ...(t ? { jawaban: t.jawaban, hasil: t.hasil } : {}), terbaik: uraianTerbaik(x.interaksi!) };
      });
    return { skor: h.skor, skorMaks, persen: p, bintang: bintang(p), kompetensi, akhir: akhir(p), kepercayaan: h.kepercayaan, keputusan, bonus: this.bonus(detik) };
  }
}

/** Uraian jawaban terbaik untuk pembahasan di laporan (setelah permainan selesai). */
export function uraianTerbaik(i: Interaksi): string {
  switch (i.jenis) {
    case 'pilih':
    case 'grafik': {
      const h = hasilTerbaik(i);
      return i.pilihan.find((p) => p.hasil === h)!.teks.id;
    }
    case 'angka':
      return String(i.benar).replace('.', ',');
    case 'tandai':
      return `Baris ${i.barisBenar.map((b) => b + 1).join(', ')}`;
    case 'urutkan':
      return i.urutanBenar.map((id) => i.item.find((x) => x.id === id)!.teks.id).join(' → ');
  }
}

const HURUF = 'ABCDEFGH';

/** Uraian jawaban peserta untuk laporan/ekspor (mis. "B. <teks opsi>", "12,5", "Baris 1, 4"). */
export function uraianJawaban(i: Interaksi, j: Jawaban | undefined): string {
  if (!j) return 'Tidak dijawab';
  if ('pilihan' in j) {
    const n = i.jenis === 'pilih' || i.jenis === 'grafik' ? i.pilihan.findIndex((p) => p.id === j.pilihan) : -1;
    return n >= 0 && (i.jenis === 'pilih' || i.jenis === 'grafik') ? `${HURUF[n]}. ${i.pilihan[n].teks.id}` : `Pilihan ${j.pilihan}`;
  }
  if ('angka' in j) return String(j.angka).replace('.', ',');
  if ('baris' in j) return `Baris ${j.baris.map((b) => b + 1).join(', ')}`;
  const nama = (id: string) => (i.jenis === 'urutkan' ? (i.item.find((x) => x.id === id)?.teks.id ?? id) : id);
  return j.urutan.map(nama).join(' → ');
}

/** Seperti uraianTerbaik, tetapi opsi pilih/grafik diberi huruf ("B. <teks>"). */
export function uraianTerbaikBerhuruf(i: Interaksi): string {
  if (i.jenis !== 'pilih' && i.jenis !== 'grafik') return uraianTerbaik(i);
  const h = hasilTerbaik(i);
  const n = i.pilihan.findIndex((p) => p.hasil === h);
  return `${HURUF[n]}. ${i.pilihan[n].teks.id}`;
}
