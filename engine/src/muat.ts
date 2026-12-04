// Memuat skenario dari YAML + CSV, menormalkan teks polos menjadi { id }.

import { isScalar, parseDocument, visit } from 'yaml';
import { GameError, type Hasil, type Interaksi, type Lampiran, type Pesan, type Skenario, type Teks } from './types.ts';

const rusak = (pesan: string) => new GameError('SKENARIO_RUSAK', pesan);

const teks = (v: unknown): Teks => {
  if (typeof v === 'string') return { id: v };
  if (v && typeof v === 'object' && typeof (v as Teks).id === 'string') return v as Teks;
  return { id: v == null ? '' : String(v) };
};

type Mentah = Record<string, any>;

function hasil(h: Mentah | undefined): Hasil {
  const r: Hasil = { poin: { ...(h?.poin ?? {}) }, kepercayaan: Number(h?.kepercayaan ?? 0) };
  if (h?.balasan != null) r.balasan = teks(h.balasan);
  if (h?.susulan) r.susulan = [...h.susulan];
  return r;
}

function interaksi(i: Mentah): Interaksi {
  switch (i.jenis) {
    case 'pilih':
    case 'grafik':
      return {
        jenis: i.jenis,
        pilihan: (i.pilihan ?? []).map((p: Mentah) => ({
          id: String(p.id),
          teks: teks(p.teks),
          ...(p.grafik ? { grafik: { ...p.grafik, ...(p.grafik.judul != null ? { judul: teks(p.grafik.judul) } : {}) } } : {}),
          hasil: hasil(p.hasil),
        })),
      };
    case 'angka':
      return { jenis: 'angka', benar: Number(i.benar), toleransi: Number(i.toleransi ?? 0), ...(i.hitung ? { hitung: i.hitung } : {}), hasilBenar: hasil(i.hasilBenar), hasilSalah: hasil(i.hasilSalah) };
    case 'tandai':
      return { jenis: 'tandai', lampiran: String(i.lampiran), barisBenar: [...(i.barisBenar ?? [])], hasilTepat: hasil(i.hasilTepat), hasilSebagian: hasil(i.hasilSebagian), hasilSalah: hasil(i.hasilSalah) };
    case 'urutkan':
      return {
        jenis: 'urutkan',
        item: (i.item ?? []).map((x: Mentah) => ({ id: String(x.id), teks: teks(x.teks) })),
        urutanBenar: [...(i.urutanBenar ?? [])],
        hasilTepat: hasil(i.hasilTepat),
        hasilDuaTeratas: hasil(i.hasilDuaTeratas),
        hasilSalah: hasil(i.hasilSalah),
      };
    default:
      throw rusak(`Jenis interaksi tidak dikenal: ${i.jenis}`);
  }
}

/** CSV sederhana: pemisah koma, kutip ganda untuk teks berkoma, angka memakai titik desimal. */
export function bacaCsv(isi: string): { kolom: string[]; baris: (string | number)[][] } {
  const baris = isi.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim() !== '').map(pecahBaris);
  const [kolom = [], ...data] = baris;
  return { kolom, baris: data.map((b) => b.map((v) => (/^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v))) };
}

function pecahBaris(l: string): string[] {
  const out: string[] = [];
  let cur = '';
  let kutip = false;
  for (let i = 0; i < l.length; i++) {
    const c = l[i];
    if (kutip) {
      if (c === '"' && l[i + 1] === '"') (cur += '"'), i++;
      else if (c === '"') kutip = false;
      else cur += c;
    } else if (c === '"') kutip = true;
    else if (c === ',') out.push(cur.trim()), (cur = '');
    else cur += c;
  }
  out.push(cur.trim());
  return out;
}

function lampiran(id: string, l: Mentah, csv: Record<string, string>): Lampiran {
  if (l.jenis === 'grafik') return { id, nama: String(l.nama), jenis: 'grafik', spek: { ...l.spek, ...(l.spek?.judul != null ? { judul: teks(l.spek.judul) } : {}) } };
  if (l.berkas) {
    const isi = csv[l.berkas];
    if (isi == null) throw rusak(`Berkas lampiran ${l.berkas} tidak ditemukan.`);
    return { id, nama: String(l.nama), jenis: 'tabel', berkas: l.berkas, ...bacaCsv(isi) };
  }
  return { id, nama: String(l.nama), jenis: 'tabel', kolom: l.kolom ?? [], baris: l.baris ?? [] };
}

function pesan(p: Mentah): Pesan {
  const r: Pesan = { id: String(p.id), menit: Number(p.menit), kanal: p.kanal, dari: String(p.dari), judul: teks(p.judul), isi: teks(p.isi) };
  if (p.lampiran) r.lampiran = [...p.lampiran];
  if (p.penting === true) r.penting = true;
  if (p.interaksi) r.interaksi = interaksi(p.interaksi);
  if (p.batasMenit != null) r.batasMenit = Number(p.batasMenit);
  if (p.syarat) r.syarat = { pesan: String(p.syarat.pesan), pilihan: [...p.syarat.pilihan] };
  if (p.lewatBatas) r.lewatBatas = hasil(p.lewatBatas);
  return r;
}

/**
 * Di dalam { } koma memisahkan pasangan, jadi `{ teks: Tidak, pakai 2D }` terbaca sebagai teks "Tidak" plus kunci
 * "pakai 2D" tanpa nilai. Tidak ada kunci skenario yang berspasi, jadi kunci seperti itu pasti teks yang terpotong.
 */
function cekKomaTanpaKutip(sumber: string, doc: ReturnType<typeof parseDocument>) {
  visit(doc, {
    Pair(_, p) {
      if (!isScalar(p.key) || p.value != null || !/\s/.test(String(p.key.value))) return;
      const baris = sumber.slice(0, p.key.range![0]).split('\n').length;
      throw rusak(`Baris ${baris}: teks yang mengandung koma di dalam { } harus diberi tanda kutip ("..."); bagian "${p.key.value}" terpotong.`);
    },
  });
}

/** csv: isi berkas CSV, dikunci dengan path relatif seperti di YAML (mis. "data/penjualan.csv"). */
export function muatSkenario(yamlTeks: string, csv: Record<string, string>): Skenario {
  const doc = parseDocument(yamlTeks);
  if (doc.errors.length) throw rusak(`File skenario tidak bisa dibaca: ${doc.errors[0].message}`);
  cekKomaTanpaKutip(yamlTeks, doc);
  const m = doc.toJS() as Mentah;
  if (!m || typeof m !== 'object') throw rusak('File skenario kosong.');
  const akhir = (k: string) => ({ dari: String(m.akhir?.[k]?.dari), judul: teks(m.akhir?.[k]?.judul), isi: teks(m.akhir?.[k]?.isi) });
  return {
    id: String(m.id),
    judul: teks(m.judul),
    industri: teks(m.industri),
    tingkat: m.tingkat,
    durasiMenit: Number(m.durasiMenit ?? 30),
    pembuka: { cerita: teks(m.pembuka?.cerita), peran: teks(m.pembuka?.peran) },
    tokoh: (m.tokoh ?? []).map((t: Mentah) => ({ id: String(t.id), nama: String(t.nama), jabatan: teks(t.jabatan), ...(t.foto ? { foto: t.foto } : {}) })),
    lampiran: Object.fromEntries(Object.entries(m.lampiran ?? {}).map(([id, l]) => [id, lampiran(id, l as Mentah, csv)])),
    pesan: (m.pesan ?? []).map(pesan),
    akhir: { hebat: akhir('hebat'), cukup: akhir('cukup'), perluBelajar: akhir('perluBelajar') },
    debrief: (m.debrief ?? []).map(teks),
  };
}

