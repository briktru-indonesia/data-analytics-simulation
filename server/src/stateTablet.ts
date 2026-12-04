// State yang dikirim ke satu tablet. Fungsi murni dari SesiGame + jam.
// Kunci jawaban tidak pernah ikut: tampilan() mesin sudah disaring; laporan dan akhir hanya saat SELESAI.

import type { StatusTimer } from '@briktru-play/core/server';
import type { Laporan, TampilanPemain } from '@data-analytics/engine';
import type { SesiGame, StatusSesi } from './sesiGame.ts';

export interface StateTablet {
  status: 'TANPA_SESI' | StatusSesi;
  timer: { status: StatusTimer; sisaDetik: number; durasiDetik: number } | null;
  pemain: { tablet: string; nama: string } | null;
  pembuka: ReturnType<SesiGame['pembuka']> | null;
  /** pesan [] selama LOBI. */
  tampilan: TampilanPemain | null;
  /** Hanya saat SELESAI. */
  akhir: ReturnType<SesiGame['akhirCerita']> | null;
  /** Hanya saat SELESAI. */
  laporan: Laporan | null;
}

const KOSONG: StateTablet = { status: 'TANPA_SESI', timer: null, pemain: null, pembuka: null, tampilan: null, akhir: null, laporan: null };

export function stateTablet(sesi: SesiGame | null, tablet: string | null, nowMs = Date.now()): StateTablet {
  if (!sesi) return KOSONG;
  const status = sesi.status(nowMs);
  const timer = { status: sesi.statusTimer(nowMs), sisaDetik: sesi.ringkasan(nowMs).sisaDetik, durasiDetik: sesi.durasiDetik };
  const pembuka = sesi.pembuka();
  if (!tablet || !sesi.pemainAda(tablet)) return { ...KOSONG, status, timer, pembuka };
  const t = sesi.tampilan(tablet, nowMs);
  const selesai = status === 'SELESAI';
  return {
    status,
    timer,
    pemain: { tablet, nama: sesi.namaPemain(tablet) },
    pembuka,
    tampilan: status === 'LOBI' ? { ...t, pesan: [] } : t,
    akhir: selesai ? sesi.akhirCerita(tablet, nowMs) : null,
    laporan: selesai ? sesi.laporan(tablet, nowMs) : null,
  };
}
