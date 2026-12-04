// Naskah: semua teks skenario sebagai daftar baris berkunci id, untuk disunting dan di-proofread di Excel
// (scripts/naskah.ts). Impor bersifat semua-atau-tidak-sama-sekali dan mempertahankan format YAML (komentar, urutan).

import { isMap, isScalar, parse, parseDocument, Scalar, type Document } from 'yaml';
import { cekSkenario, muatSkenario } from '@data-analytics/engine';

export interface BarisNaskah {
  kunci: string;
  /** Konteks pesan, mis. "p1 · menit 0 · email"; "Umum" untuk teks di luar pesan. */
  pesan: string;
  /** Jenis teks dalam Bahasa Indonesia, mis. "Judul pesan", "Pilihan B". */
  jenis: string;
  pengirim: string;
  teks: string;
}

export interface UbahNaskah {
  /** Nomor baris di Excel (untuk pesan galat). */
  baris: number;
  kunci: string;
  lama: string;
  baru: string;
}

type Jalur = (string | number)[];
interface Lokasi extends BarisNaskah {
  jalur: Jalur;
}

const HASIL: [string, string][] = [
  ['hasilBenar', 'jawaban benar'],
  ['hasilSalah', 'jawaban salah'],
  ['hasilTepat', 'jawaban tepat'],
  ['hasilSebagian', 'jawaban sebagian'],
  ['hasilDuaTeratas', 'dua teratas benar'],
];
const AKHIR: [string, string][] = [
  ['hebat', 'hebat'],
  ['cukup', 'cukup'],
  ['perluBelajar', 'perlu belajar'],
];

/** Teks di YAML boleh string polos atau { id: ... }. Mengembalikan jalur ke string-nya, atau null bila tidak ada. */
function jalurTeks(doc: Document, j: Jalur): Jalur | null {
  const n = doc.getIn(j, true);
  if (isScalar(n) && n.value != null) return j;
  if (isMap(n) && isScalar(n.get('id', true))) return [...j, 'id'];
  return null;
}

function semuaLokasi(doc: Document): Lokasi[] {
  const m = (doc.toJS() ?? {}) as Record<string, any>;
  const tokoh = new Map<string, string>((m.tokoh ?? []).map((t: any) => [String(t.id), String(t.nama)]));
  const out: Lokasi[] = [];
  const tambah = (kunci: string, j: Jalur, konteks: { pesan: string; jenis: string; pengirim?: string }) => {
    const jt = jalurTeks(doc, j);
    if (!jt) return;
    out.push({ kunci, jalur: jt, pesan: konteks.pesan, jenis: konteks.jenis, pengirim: konteks.pengirim ?? '', teks: String(doc.getIn(jt)).replace(/\n+$/, '') });
  };
  const umum = (jenis: string) => ({ pesan: 'Umum', jenis });

  tambah('judul', ['judul'], umum('Judul skenario'));
  tambah('industri', ['industri'], umum('Industri'));
  tambah('pembuka.cerita', ['pembuka', 'cerita'], umum('Cerita pembuka'));
  tambah('pembuka.peran', ['pembuka', 'peran'], umum('Peran peserta'));
  (m.tokoh ?? []).forEach((t: any, i: number) => {
    tambah(`tokoh.${t.id}.nama`, ['tokoh', i, 'nama'], { pesan: 'Tokoh', jenis: 'Nama tokoh' });
    tambah(`tokoh.${t.id}.jabatan`, ['tokoh', i, 'jabatan'], { pesan: 'Tokoh', jenis: `Jabatan ${t.nama}` });
  });
  for (const [id, l] of Object.entries((m.lampiran ?? {}) as Record<string, any>))
    if (l?.jenis === 'grafik') tambah(`lampiran.${id}.judul`, ['lampiran', id, 'spek', 'judul'], { pesan: 'Lampiran', jenis: `Judul grafik ${l.nama ?? id}` });

  (m.pesan ?? []).forEach((p: any, i: number) => {
    const k = { pesan: `${p.id} · menit ${p.menit} · ${p.kanal}`, pengirim: tokoh.get(String(p.dari)) ?? String(p.dari ?? '') };
    const di = (jenis: string) => ({ ...k, jenis });
    const jp: Jalur = ['pesan', i];
    tambah(`pesan.${p.id}.judul`, [...jp, 'judul'], di('Judul pesan'));
    tambah(`pesan.${p.id}.isi`, [...jp, 'isi'], di('Isi pesan'));
    const it = p.interaksi ?? {};
    const ji: Jalur = [...jp, 'interaksi'];
    (it.pilihan ?? []).forEach((x: any, n: number) => {
      const jx: Jalur = [...ji, 'pilihan', n];
      tambah(`pesan.${p.id}.pilihan.${x.id}.teks`, [...jx, 'teks'], di(`Pilihan ${x.id}`));
      tambah(`pesan.${p.id}.pilihan.${x.id}.grafik.judul`, [...jx, 'grafik', 'judul'], di(`Judul grafik pilihan ${x.id}`));
      tambah(`pesan.${p.id}.pilihan.${x.id}.balasan`, [...jx, 'hasil', 'balasan'], di(`Balasan bila memilih ${x.id}`));
    });
    (it.item ?? []).forEach((x: any, n: number) => tambah(`pesan.${p.id}.item.${x.id}.teks`, [...ji, 'item', n, 'teks'], di(`Item urutan ${x.id}`)));
    for (const [h, nama] of HASIL) tambah(`pesan.${p.id}.${h}.balasan`, [...ji, h, 'balasan'], di(`Balasan bila ${nama}`));
    tambah(`pesan.${p.id}.lewatBatas.balasan`, [...jp, 'lewatBatas', 'balasan'], di('Balasan bila lewat batas waktu'));
  });

  for (const [a, nama] of AKHIR) {
    const dari = tokoh.get(String(m.akhir?.[a]?.dari)) ?? '';
    tambah(`akhir.${a}.judul`, ['akhir', a, 'judul'], { pesan: 'Email penutup', jenis: `Judul akhir ${nama}`, pengirim: dari });
    tambah(`akhir.${a}.isi`, ['akhir', a, 'isi'], { pesan: 'Email penutup', jenis: `Isi akhir ${nama}`, pengirim: dari });
  }
  (m.debrief ?? []).forEach((_: unknown, i: number) => tambah(`debrief.${i + 1}`, ['debrief', i], umum(`Pembahasan ${i + 1}`)));
  return out;
}

export function ambilNaskah(yamlTeks: string): BarisNaskah[] {
  return semuaLokasi(parseDocument(yamlTeks)).map(({ jalur: _, ...b }) => b);
}

/**
 * Menerapkan perbaikan. Semua atau tidak sama sekali: baris basi, kunci tak dikenal, teks kosong,
 * atau skenario yang gagal dimuat/diperiksa membatalkan seluruh impor.
 * csv: isi berkas data skenario (untuk memuat dan memeriksa hasilnya).
 */
export function terapkanNaskah(yamlTeks: string, ubah: UbahNaskah[], csv: Record<string, string> = {}): { yaml: string } | { galat: string[] } {
  const doc = parseDocument(yamlTeks);
  const lokasi = new Map(semuaLokasi(doc).map((l) => [l.kunci, l]));
  const galat: string[] = [];
  const barisKunci = new Map<string, number>();
  for (const u of ubah) {
    const l = lokasi.get(u.kunci);
    const sebelum = barisKunci.get(u.kunci);
    if (sebelum !== undefined) {
      galat.push(`Baris ${u.baris}: teks yang sama sudah diperbaiki di baris ${sebelum}. Gabungkan perbaikannya di satu baris.`);
      continue;
    }
    barisKunci.set(u.kunci, u.baris);
    if (!l) galat.push(`Baris ${u.baris}: kunci "${u.kunci}" tidak ada di file skenario. Ekspor ulang naskahnya.`);
    else if (l.teks !== u.lama) galat.push(`Baris ${u.baris}: teks di file skenario sudah berubah sejak naskah diekspor. Ekspor ulang naskahnya.`);
    else if (u.baru.trim() === '') galat.push(`Baris ${u.baris}: teks perbaikan kosong.`);
  }
  if (galat.length) return { galat };
  // Hanya potongan sumber skalar yang diubah yang diganti (dari belakang), sehingga sisa file tetap persis sama.
  const ganti = ubah
    .map((u) => ({ u, jalur: lokasi.get(u.kunci)!.jalur, n: doc.getIn(lokasi.get(u.kunci)!.jalur, true) as Scalar }))
    .sort((a, b) => b.n.range![0] - a.n.range![0]);
  let yaml = yamlTeks;
  for (const { u, jalur, n } of ganti) {
    const [awal, akhir] = n.range!;
    const baru = u.baru.replace(/\r\n?/g, '\n');
    const pasang = (s: string) => yaml.slice(0, awal) + s + yaml.slice(akhir);
    // Teks polos tetap polos bila terbaca kembali sama di posisinya (koma aman di luar { } dan [ ]).
    const coba = n.type === Scalar.PLAIN && baru === baru.trim() && !baru.includes('\n') ? pasang(baru) : null;
    yaml = coba && bacaUlang(coba, jalur) === baru ? coba : pasang(tulisSkalar(n, yamlTeks.slice(awal, akhir), yamlTeks, awal, baru));
  }
  // Setiap perbaikan harus terbaca kembali persis seperti yang diketik; bila tidak, batalkan semuanya.
  const hasil = parseDocument(yaml);
  const salahTulis = hasil.errors.length
    ? ganti.map(({ u }) => u)
    : ganti.filter(({ u, jalur }) => String(hasil.getIn(jalur) ?? '').replace(/\n+$/, '') !== u.baru.replace(/\r\n?/g, '\n').replace(/\n+$/, '')).map(({ u }) => u);
  if (salahTulis.length)
    return { galat: salahTulis.sort((a, b) => a.baris - b.baris).map((u) => `Baris ${u.baris}: teks perbaikan tidak bisa ditulis apa adanya (mis. spasi di awal baris). Rapikan teksnya lalu impor lagi.`) };
  try {
    const masalah = cekSkenario(muatSkenario(yaml, csv));
    if (masalah.length) return { galat: masalah.map((m) => `Pemeriksaan skenario: ${m}`) };
  } catch (e) {
    return { galat: [`Skenario tidak bisa dimuat setelah perbaikan: ${(e as Error).message}`] };
  }
  return { yaml };
}

/** Teks baru dengan gaya skalar asal: polos bila aman, kutip, atau blok (|, >) dengan indentasi asal. */
function tulisSkalar(n: Scalar, lama: string, sumber: string, awal: number, baru: string): string {
  const ganda = () => JSON.stringify(baru);
  switch (n.type) {
    case Scalar.QUOTE_SINGLE:
      return baru.includes('\n') ? ganda() : `'${baru.replace(/'/g, "''")}'`;
    case Scalar.BLOCK_LITERAL:
    case Scalar.BLOCK_FOLDED: {
      const kepala = lama.slice(0, lama.indexOf('\n'));
      const isi = lama.slice(lama.indexOf('\n') + 1);
      const indent = /^[ ]*/.exec(isi.split('\n').find((l) => l.trim()) ?? '')![0] || ' '.repeat(kolom(sumber, awal) + 2);
      // Pada blok terlipat (>), satu baris baru di teks ditulis sebagai baris kosong.
      const baris = n.type === Scalar.BLOCK_FOLDED ? baru.split('\n').flatMap((par, i) => [...(i ? [''] : []), ...bungkus(par, 110)]) : baru.split('\n');
      const akhiran = lama.endsWith('\n') ? '\n' : '';
      return `${kepala}\n${baris.map((l) => (l ? indent + l : '')).join('\n')}${akhiran}`;
    }
    case Scalar.PLAIN:
      return polosAman(baru) ? baru : ganda();
    default:
      return ganda();
  }
}

/** String ini bisa ditulis tanpa kutip, juga di dalam { } atau [ ], dan dibaca kembali sebagai string yang sama? */
function polosAman(s: string): boolean {
  if (!s || s !== s.trim() || /[\n,[\]{}]/.test(s)) return false;
  try {
    return parse(`k: ${s}`)?.k === s && parse(`{k: ${s}}`)?.k === s;
  } catch {
    return false;
  }
}

function kolom(sumber: string, i: number): number {
  return i - (sumber.lastIndexOf('\n', i - 1) + 1);
}

function bacaUlang(yaml: string, jalur: Jalur): unknown {
  const d = parseDocument(yaml);
  return d.errors.length ? undefined : d.getIn(jalur);
}

/** Memecah paragraf di spasi menjadi baris ≤ lebar (untuk blok terlipat >, yang membaca baris baru tunggal sebagai spasi). */
function bungkus(par: string, lebar: number): string[] {
  const out: string[] = [];
  let baris = '';
  for (const kata of par.split(' ')) {
    if (baris && (baris + ' ' + kata).length > lebar) {
      out.push(baris);
      baris = kata;
    } else baris = baris ? `${baris} ${kata}` : kata;
  }
  out.push(baris);
  return out;
}
