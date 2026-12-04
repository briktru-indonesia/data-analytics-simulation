// Pemeriksaan skenario. Mengembalikan daftar masalah (Bahasa Indonesia); kosong = lulus.

import { idSusulan, keputusanUtama, semuaHasil, totalPoin } from './struktur.ts';
import { KOMPETENSI, NAMA_KOMPETENSI, TIPE_DIGAMBAR, type Hitung, type Skenario, type SpekGrafik } from './types.ts';

export function nilaiHitung(s: Skenario, h: Hitung): number | null {
  const l = s.lampiran[h.lampiran];
  if (!l || l.jenis !== 'tabel') return null;
  const sel = ([b, k]: [number, string]) => {
    const v = l.baris[b]?.[l.kolom.indexOf(k)];
    return typeof v === 'number' ? v : null;
  };
  const a = sel(h.dari);
  const b = sel(h.ke);
  if (a == null || b == null) return null;
  if (h.rumus === 'persenUbah') return ((b - a) / a) * 100;
  if (h.rumus === 'persenTurun') return ((a - b) / a) * 100;
  return a + b;
}

const angka = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
const daftarTeks = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

/** Memeriksa bentuk data grafik sesuai tipenya. `di` = awalan pesan masalah. */
export function cekGrafik(g: SpekGrafik, di: string): string[] {
  const m: string[] = [];
  const salah = (x: string) => m.push(`${di}: data grafik ${x}.`);
  if (!TIPE_DIGAMBAR.includes(g.tipe)) {
    m.push(`${di}: tipe grafik "${g.tipe}" belum bisa digambar (pakai ${TIPE_DIGAMBAR.join(', ')}).`);
    return m;
  }
  const d = g.data as Record<string, unknown> | null;
  if (!d || typeof d !== 'object' || Array.isArray(d)) {
    salah(`"${g.tipe}" harus berupa objek`);
    return m;
  }
  if (g.tipe === 'garis' || g.tipe === 'batang' || g.tipe === 'batangH') {
    const seri = d.seri as { nama?: unknown; nilai?: unknown }[] | undefined;
    if (!daftarTeks(d.label) || !Array.isArray(seri) || seri.length === 0) salah(`"${g.tipe}" butuh label (daftar teks) dan seri (minimal 1)`);
    else
      for (const x of seri)
        if (typeof x?.nama !== 'string' || !Array.isArray(x.nilai) || x.nilai.length !== d.label.length || !x.nilai.every(angka))
          salah(`seri "${String(x?.nama)}" harus berisi ${d.label.length} angka (sama dengan jumlah label)`);
  } else if (g.tipe === 'pie') {
    if (!daftarTeks(d.label) || !Array.isArray(d.nilai) || !d.nilai.every((v) => angka(v) && (v as number) >= 0)) salah('"pie" butuh label (daftar teks) dan nilai (angka ≥ 0)');
    else if (d.label.length !== d.nilai.length) salah('"pie": jumlah label dan nilai harus sama');
  } else if (g.tipe === 'kartu') {
    if (typeof d.nilai !== 'string') salah('"kartu" butuh nilai berupa teks');
  } else if (g.tipe === 'tabel') {
    const baris = d.baris as unknown[][] | undefined;
    const kolom = d.kolom;
    if (!daftarTeks(kolom) || !Array.isArray(baris)) salah('"tabel" butuh kolom dan baris');
    else if (baris.some((b) => !Array.isArray(b) || b.length !== kolom.length)) salah(`"tabel": setiap baris harus berisi ${kolom.length} sel`);
  }
  return m;
}

export function cekSkenario(s: Skenario): string[] {
  const m: string[] = [];
  const tokoh = new Set(s.tokoh.map((t) => t.id));
  const ids = new Set<string>();
  for (const p of s.pesan) {
    if (ids.has(p.id)) m.push(`Id pesan ganda: ${p.id}.`);
    ids.add(p.id);
  }
  const sus = idSusulan(s);
  for (const [id, l] of Object.entries(s.lampiran)) if (l.jenis === 'grafik') m.push(...cekGrafik(l.spek, `Lampiran ${id}`));

  for (const p of s.pesan) {
    const di = `Pesan ${p.id}`;
    if (!tokoh.has(p.dari)) m.push(`${di}: pengirim "${p.dari}" tidak ada di daftar tokoh.`);
    for (const l of p.lampiran ?? []) if (!s.lampiran[l]) m.push(`${di}: lampiran "${l}" tidak ada.`);
    if (p.menit < 0 || p.menit > s.durasiMenit) m.push(`${di}: menit ${p.menit} di luar durasi ${s.durasiMenit} menit.`);
    else if (p.batasMenit != null && p.menit + p.batasMenit > s.durasiMenit && !sus.has(p.id))
      m.push(`${di}: batas waktu berakhir setelah permainan selesai (menit ${p.menit} + ${p.batasMenit}).`);
    if (p.syarat && !ids.has(p.syarat.pesan)) m.push(`${di}: syarat menunjuk pesan "${p.syarat.pesan}" yang tidak ada.`);
    const i = p.interaksi;
    if (!i) continue;
    for (const h of semuaHasil(i)) for (const x of h.susulan ?? []) if (!ids.has(x)) m.push(`${di}: susulan "${x}" tidak ada.`);
    if (i.jenis === 'pilih' || i.jenis === 'grafik') {
      for (const x of i.pilihan) if (x.grafik) m.push(...cekGrafik(x.grafik, `${di} pilihan ${x.id}`));
      const maks = Math.max(...i.pilihan.map((x) => totalPoin(x.hasil)));
      if (i.pilihan.filter((x) => totalPoin(x.hasil) === maks).length !== 1) m.push(`${di}: harus ada tepat satu pilihan terbaik.`);
    } else if (i.jenis === 'angka' && i.hitung) {
      const v = nilaiHitung(s, i.hitung);
      if (v == null) m.push(`${di}: rumus hitung menunjuk sel lampiran yang tidak ada.`);
      else if (Math.abs(v - i.benar) > i.toleransi) m.push(`${di}: jawaban ${i.benar} tidak cocok dengan data lampiran (${v.toFixed(2)}).`);
    } else if (i.jenis === 'tandai') {
      const l = s.lampiran[i.lampiran];
      const n = l && l.jenis === 'tabel' ? l.baris.length : 0;
      if (!l) m.push(`${di}: lampiran tandai "${i.lampiran}" tidak ada.`);
      else if (i.barisBenar.some((b) => b < 0 || b >= n)) m.push(`${di}: baris yang harus ditandai di luar lampiran (${n} baris).`);
    } else if (i.jenis === 'urutkan') {
      const item = i.item.map((x) => x.id).sort().join(',');
      if ([...i.urutanBenar].sort().join(',') !== item) m.push(`${di}: urutanBenar harus berisi semua item tepat satu kali.`);
    }
  }

  const utama = keputusanUtama(s);
  for (const k of KOMPETENSI) {
    const n = utama.filter((p) => semuaHasil(p.interaksi!).some((h) => (h.poin[k] ?? 0) > 0)).length;
    if (n < 2) m.push(`Kompetensi ${k} (${NAMA_KOMPETENSI[k]}) hanya ${n} keputusan; minimal 2.`);
  }
  for (const k of ['hebat', 'cukup', 'perluBelajar'] as const) if (!tokoh.has(s.akhir[k].dari)) m.push(`Akhir ${k}: pengirim tidak ada.`);
  return m;
}
