// Perintah GM: satu jalur untuk rute HTTP (mulai-uji) dan WebSocket (konsol GM).

import type { OpTimer, SessionStore } from '@briktru-play/core/server';
import { GameError } from '@data-analytics/engine';
import { SesiGame, type MetaSesiGame, type ModeProyektor } from './sesiGame.ts';

export type PerintahGm =
  | { op: 'sesi'; skenario: string }
  | { op: 'timer'; timer: OpTimer }
  | { op: 'proyektor'; mode: ModeProyektor }
  | { op: 'reset' }
  /** Async; dijalankan hub/rute HTTP lewat eksporSesi (bukan jalankanGm). */
  | { op: 'ekspor' };

export const JENIS_LOGO = ['klien', 'briktru'] as const;
export type JenisLogo = (typeof JENIS_LOGO)[number];

export interface KonteksGame {
  sesi: SesiGame | null;
  /** Logo dari tablet trainer (memori saja); dipakai proyektor dan laporan PDF. */
  logo: Map<JenisLogo, string>;
  /** Folder akar ekspor di Laptop Server. */
  dirEkspor: string;
  jam: () => number;
  store: SessionStore<MetaSesiGame>;
  dirSkenario: string;
}

/** Kode yang berarti "keadaan sesi tidak mengizinkan" (HTTP 409); galat lain = permintaan salah (400). */
export const KODE_KONFLIK = new Set(['SESI_AKTIF', 'SESI_SELESAI', 'BELUM_EKSPOR', 'BELUM_SELESAI', 'EKSPOR_BERJALAN']);

/** Menjalankan satu perintah GM. Melempar GameError (pesan Indonesia) bila ditolak. */
export function jalankanGm(ctx: KonteksGame, p: PerintahGm): void {
  const now = ctx.jam();
  if (!p || typeof p !== 'object') throw new GameError('PERINTAH_TIDAK_SAH', 'Perintah tidak dikenal.');
  switch (p.op) {
    case 'sesi': {
      const lama = ctx.sesi;
      const st = lama?.status(now);
      if (st === 'MAIN') throw new GameError('SESI_AKTIF', 'Masih ada sesi yang berjalan. Reset dulu sebelum membuat sesi baru.');
      if (st === 'SELESAI') throw new GameError('SESI_SELESAI', 'Sesi sebelumnya sudah selesai. Reset dulu sebelum membuat sesi baru.');
      const baru = SesiGame.buat(ctx.store, ctx.dirSkenario, String(p.skenario ?? ''), now);
      if (lama) {
        lama.close();
        ctx.store.remove(lama.id);
        ctx.store.setActive(baru.id);
      }
      ctx.sesi = baru;
      return;
    }
    case 'timer':
      if (!ctx.sesi) throw new GameError('TANPA_SESI', 'Belum ada sesi. Buat sesi dulu.');
      ctx.sesi.timer(p.timer, 'gm', now);
      return;
    case 'proyektor':
      if (!ctx.sesi) throw new GameError('TANPA_SESI', 'Belum ada sesi. Buat sesi dulu.');
      ctx.sesi.setModeProyektor(p.mode);
      return;
    case 'reset': {
      const s = ctx.sesi;
      if (s && s.status(now) === 'SELESAI' && !s.ekspor) throw new GameError('BELUM_EKSPOR', 'Ekspor hasil dulu sebelum menghapus sesi.');
      if (s) {
        s.close(); // tutup log dulu (Windows tidak bisa menghapus berkas yang masih terbuka)
        ctx.store.remove(s.id);
      }
      ctx.sesi = null;
      return;
    }
    default:
      throw new GameError('PERINTAH_TIDAK_SAH', 'Perintah tidak dikenal.');
  }
}
