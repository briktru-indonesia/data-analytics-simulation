// Pemeriksaan skenario. Mengembalikan daftar masalah (Bahasa Indonesia); kosong = lulus.

import { idSusulan, keputusanUtama, semuaHasil, totalPoin } from './struktur.ts';
import { KOMPETENSI, NAMA_KOMPETENSI, type Hitung, type Skenario } from './types.ts';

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

export function cekSkenario(s: Skenario): string[] {
  const m: string[] = [];
  const tokoh = new Set(s.tokoh.map((t) => t.id));
  const ids = new Set<string>();
  for (const p of s.pesan) {
    if (ids.has(p.id)) m.push(`Id pesan ganda: ${p.id}.`);
    ids.add(p.id);
  }
  const sus = idSusulan(s);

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
