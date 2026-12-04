// Tipe skenario Data Analytics Simulation. Skenario ditulis sebagai YAML (lihat skenario/README.md).

export type Kompetensi = 'RD' | 'KV' | 'ID' | 'MI';
export const KOMPETENSI: readonly Kompetensi[] = ['RD', 'KV', 'ID', 'MI'];
export const NAMA_KOMPETENSI: Record<Kompetensi, string> = {
  RD: 'Representasi Data',
  KV: 'Kejelasan Visual',
  ID: 'Interpretasi Data',
  MI: 'Membangun Insight',
};

/** Teks berkunci bahasa. Di YAML boleh ditulis sebagai string polos (= Bahasa Indonesia). */
export interface Teks {
  id: string;
  en?: string;
}

export type Poin = Partial<Record<Kompetensi, number>>;

export interface Hasil {
  poin: Poin;
  /** Perubahan Kepercayaan Pimpinan (poin persen). */
  kepercayaan: number;
  balasan?: Teks;
  /** Id pesan yang langsung muncul setelah hasil ini. */
  susulan?: string[];
}

export type TipeGrafik = 'garis' | 'batang' | 'batangH' | 'pie' | 'sebar' | 'histogram' | 'pareto' | 'peta' | 'kartu' | 'tabel';
/** Tipe yang sudah bisa digambar tablet. */
export const TIPE_DIGAMBAR: readonly TipeGrafik[] = ['garis', 'batang', 'batangH', 'pie', 'kartu', 'tabel'];

/** garis, batang, batangH */
export interface DataSeri { label: string[]; seri: { nama: string; nilai: number[] }[] }
/** pie */
export interface DataPie { label: string[]; nilai: number[] }
/** kartu */
export interface DataKartu { nilai: string; keterangan?: string }
/** tabel */
export interface DataTabel { kolom: string[]; baris: (string | number)[][] }

export interface OpsiGrafik {
  /** Nilai awal sumbu Y (untuk menunjukkan sumbu terpotong). */
  sumbuMulai?: number;
  /** Batang bertumpuk. */
  tumpuk?: boolean;
  /** Nama seri yang diberi warna tegas; seri lain abu-abu. */
  sorot?: string;
  /** Label seri di ujung garis, tanpa legenda. */
  labelUjung?: boolean;
  /** Label angka di setiap titik/batang. */
  labelNilai?: boolean;
  /** Satuan, mis. "Rp M". */
  satuan?: string;
}

export interface SpekGrafik {
  tipe: TipeGrafik;
  judul?: Teks;
  data: DataSeri | DataPie | DataKartu | DataTabel | unknown;
  opsi?: OpsiGrafik;
}

export interface Pilihan {
  id: string;
  teks: Teks;
  grafik?: SpekGrafik;
  hasil: Hasil;
}

export interface Hitung {
  lampiran: string;
  rumus: 'persenUbah' | 'persenTurun' | 'jumlah';
  /** [indeks baris data (mulai 0), nama kolom] */
  dari: [number, string];
  ke: [number, string];
}

export type Interaksi =
  | { jenis: 'pilih' | 'grafik'; pilihan: Pilihan[] }
  | { jenis: 'angka'; benar: number; toleransi: number; hitung?: Hitung; hasilBenar: Hasil; hasilSalah: Hasil }
  | { jenis: 'tandai'; lampiran: string; barisBenar: number[]; hasilTepat: Hasil; hasilSebagian: Hasil; hasilSalah: Hasil }
  | {
      jenis: 'urutkan';
      item: { id: string; teks: Teks }[];
      urutanBenar: string[];
      hasilTepat: Hasil;
      hasilDuaTeratas: Hasil;
      hasilSalah: Hasil;
    };

export interface Pesan {
  id: string;
  menit: number;
  kanal: 'email' | 'chat';
  dari: string;
  judul: Teks;
  isi: Teks;
  lampiran?: string[];
  /** Ditandai PENTING di kotak masuk (tanpa hitung mundur). */
  penting?: boolean;
  interaksi?: Interaksi;
  /** Batas menjawab (menit sejak pesan muncul). */
  batasMenit?: number;
  /** Muncul hanya bila pesan `pesan` dijawab dengan salah satu `pilihan`. */
  syarat?: { pesan: string; pilihan: string[] };
  /** Hasil bila batas waktu lewat tanpa jawaban. */
  lewatBatas?: Hasil;
}

export type Lampiran =
  | { id: string; nama: string; jenis: 'tabel'; kolom: string[]; baris: (string | number)[][]; berkas?: string }
  | { id: string; nama: string; jenis: 'grafik'; spek: SpekGrafik };

export interface Tokoh {
  id: string;
  nama: string;
  jabatan: Teks;
  foto?: string;
}

export type JenisAkhir = 'hebat' | 'cukup' | 'perluBelajar';

export interface Skenario {
  id: string;
  judul: Teks;
  industri: Teks;
  tingkat: 1 | 2 | 3;
  durasiMenit: number;
  pembuka: { cerita: Teks; peran: Teks };
  tokoh: Tokoh[];
  lampiran: Record<string, Lampiran>;
  pesan: Pesan[];
  akhir: Record<JenisAkhir, { dari: string; judul: Teks; isi: Teks }>;
  debrief: Teks[];
}

export type Jawaban = { pilihan: string } | { angka: number } | { baris: number[] } | { urutan: string[] };

/** Error berkode dengan pesan Bahasa Indonesia yang siap ditampilkan. */
export class GameError extends Error {
  constructor(public kode: string, pesan: string) {
    super(pesan);
  }
}
