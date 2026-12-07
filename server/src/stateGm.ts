// State untuk konsol GM. Tanpa kunci jawaban: hanya ringkasan per peserta.

import type { StatusTimer } from '@briktru-play/core/server';
import type { KonteksGame } from './gm.ts';
import { daftarSkenario, type InfoSkenario } from './skenario.ts';
import type { BarisPeserta, InfoEkspor, ModeProyektor, StatusSesi } from './sesiGame.ts';

export interface StateGm {
  status: 'TANPA_SESI' | StatusSesi;
  sesi: { id: string; skenario: InfoSkenario; jumlahKeputusan: number } | null;
  skenario: InfoSkenario[];
  timer: { status: StatusTimer; sisaDetik: number; durasiDetik: number } | null;
  peserta: (BarisPeserta & { online: boolean })[];
  modeProyektor: ModeProyektor;
  maksPeserta: number;
  /** Ekspor terakhir (path folder di Laptop Server); null bila belum. */
  ekspor: InfoEkspor | null;
}

/** Daftar skenario dibaca sekali per folder (membaca YAML tiap siaran terlalu mahal). */
const cacheSkenario = new Map<string, InfoSkenario[]>();
export function infoSkenario(dir: string): InfoSkenario[] {
  let d = cacheSkenario.get(dir);
  if (!d) cacheSkenario.set(dir, (d = daftarSkenario(dir)));
  return d;
}

export function stateGm(ctx: KonteksGame, online: Set<string>, maksPeserta: number, nowMs: number): StateGm {
  const skenario = infoSkenario(ctx.dirSkenario);
  const s = ctx.sesi;
  if (!s) return { status: 'TANPA_SESI', sesi: null, skenario, timer: null, peserta: [], modeProyektor: 'sepuluh', maksPeserta, ekspor: null };
  const info = skenario.find((x) => x.id === s.skenarioId) ?? { id: s.skenarioId, judul: s.pembuka().judul, industri: s.pembuka().industri, tingkat: 1 as const };
  return {
    status: s.status(nowMs),
    sesi: { id: s.id, skenario: info, jumlahKeputusan: s.jumlahKeputusan },
    skenario,
    timer: { status: s.statusTimer(nowMs), sisaDetik: s.ringkasan(nowMs).sisaDetik, durasiDetik: s.durasiDetik },
    peserta: s.barisPeserta(nowMs).map((p) => ({ ...p, online: online.has(p.tablet) })),
    modeProyektor: s.modeProyektor,
    maksPeserta,
    ekspor: s.ekspor,
  };
}
