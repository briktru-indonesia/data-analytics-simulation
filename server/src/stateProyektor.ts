// State untuk layar proyektor: papan skor saja. Tidak pernah memuat jawaban, kunci, atau isi pesan.

import type { StatusTimer } from '@briktru-play/core/server';
import type { Kompetensi } from '@data-analytics/engine';
import type { KonteksGame } from './gm.ts';
import type { BarisPeserta, ModeProyektor, StatusSesi } from './sesiGame.ts';

export interface BarisPapan {
  peringkat: number;
  nama: string;
  grup: string | null;
  skor: number;
  bonus: number;
  /** skor + bonus, satu desimal. */
  total: number;
  persen: number;
}

export interface StateProyektor {
  status: 'TANPA_SESI' | StatusSesi;
  judul: string | null;
  timer: { status: StatusTimer; sisaDetik: number } | null;
  jumlahPeserta: number;
  maksPeserta: number;
  mode: ModeProyektor;
  papan: BarisPapan[];
  grup: { grup: string; rataSkor: number; jumlah: number }[];
  akhir: { tigaTeratas: BarisPapan[]; rataKompetensi: Record<Kompetensi, number> } | null;
}

const satuDesimal = (x: number) => Math.round(x * 10) / 10;

/** Urutan papan skor: total turun, jawaban terakhir lebih awal (belum menjawab paling akhir), lalu nama A–Z. */
export function urutkanPapan(baris: BarisPeserta[]): BarisPapan[] {
  const waktu = (d: number | null) => (d === null ? Number.POSITIVE_INFINITY : d);
  const urut = [...baris]
    .map((b) => ({ b, total: satuDesimal(b.skor + b.bonus) }))
    .sort((x, y) => y.total - x.total || waktu(x.b.detikTerakhir) - waktu(y.b.detikTerakhir) || x.b.nama.localeCompare(y.b.nama, 'id'));
  const out: BarisPapan[] = [];
  urut.forEach(({ b, total }, i) => {
    const sebelum = urut[i - 1];
    const sama = sebelum && sebelum.total === total && sebelum.b.detikTerakhir === b.detikTerakhir;
    out.push({ peringkat: sama ? out[i - 1].peringkat : i + 1, nama: b.nama, grup: b.grup, skor: b.skor, bonus: b.bonus, total, persen: b.persen });
  });
  return out;
}

export function stateProyektor(ctx: KonteksGame, maksPeserta: number, nowMs: number): StateProyektor {
  const s = ctx.sesi;
  if (!s) return { status: 'TANPA_SESI', judul: null, timer: null, jumlahPeserta: 0, maksPeserta, mode: 'sepuluh', papan: [], grup: [], akhir: null };
  const status = s.status(nowMs);
  const baris = s.barisPeserta(nowMs);
  const semua = urutkanPapan(baris);
  const perGrup = new Map<string, number[]>();
  for (const b of baris) if (b.grup) perGrup.set(b.grup, [...(perGrup.get(b.grup) ?? []), b.skor + b.bonus]);
  return {
    status,
    judul: s.pembuka().judul,
    timer: { status: s.statusTimer(nowMs), sisaDetik: s.ringkasan(nowMs).sisaDetik },
    jumlahPeserta: baris.length,
    maksPeserta,
    mode: s.modeProyektor,
    papan: s.modeProyektor === 'sepuluh' ? semua.slice(0, 10) : semua,
    grup: [...perGrup.entries()]
      .map(([grup, n]) => ({ grup, jumlah: n.length, rataSkor: satuDesimal(n.reduce((a, x) => a + x, 0) / n.length) }))
      .sort((a, b) => a.grup.localeCompare(b.grup, 'id')),
    akhir: status === 'SELESAI' ? { tigaTeratas: semua.slice(0, 3), rataKompetensi: s.rataKompetensi(nowMs) } : null,
  };
}
