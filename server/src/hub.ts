// Hub WebSocket tablet: tablet mengirim `halo` (parameter Kiosk), `baca`, `jawab`; server mengirim `state`
// segera setelah aksi, setelah perintah GM, dan setiap `siaranMs` (pesan baru muncul tanpa tablet bertanya).

import type { WebSocket } from 'ws';
import { bacaParamKiosk, type ParamKiosk } from '@briktru-play/core/server';
import type { Jawaban } from '@data-analytics/engine';
import type { SesiGame } from './sesiGame.ts';
import { stateTablet } from './stateTablet.ts';

export const INTERVAL_SIARAN_MS = 2000;

export interface KonteksHub {
  sesi: SesiGame | null;
  jam: () => number;
}

interface Koneksi {
  socket: WebSocket;
  kiosk: (ParamKiosk & { tablet: string }) | null;
  /** Terdaftar di sesi aktif (atau menunggu sesi dibuat). */
  aktif: boolean;
}

type MasukTablet =
  | { type: 'halo'; peran?: string; kiosk?: Record<string, unknown> }
  | { type: 'baca'; pesan: string }
  | { type: 'jawab'; pesan: string; jawaban: Jawaban };

const kirim = (socket: WebSocket, msg: unknown) => {
  if (socket.readyState === 1) socket.send(JSON.stringify(msg));
};

/** Kode + pesan Indonesia dari error apa pun. */
export function galat(e: unknown): { kode: string; pesan: string } {
  const x = e as { kode?: unknown; code?: unknown; message?: unknown };
  const kode = typeof x?.kode === 'string' ? x.kode : typeof x?.code === 'string' ? x.code : 'GALAT';
  return { kode, pesan: typeof x?.message === 'string' ? x.message : 'Terjadi kesalahan.' };
}

export class Hub {
  private readonly koneksi = new Set<Koneksi>();
  private interval: NodeJS.Timeout | null = null;

  constructor(private readonly ctx: KonteksHub) {}

  attach(socket: WebSocket) {
    const k: Koneksi = { socket, kiosk: null, aktif: false };
    this.koneksi.add(k);
    socket.on('close', () => this.koneksi.delete(k));
    socket.on('message', (data) => {
      // Frame apa pun dari jaringan tidak boleh mematikan server (28 peserta ikut terputus).
      try {
        const m = JSON.parse(String(data)) as MasukTablet;
        if (!m || typeof m !== 'object' || typeof m.type !== 'string') return;
        this.terima(k, m);
      } catch {
        return;
      }
    });
  }

  private terima(k: Koneksi, m: MasukTablet) {
    const sesi = this.ctx.sesi;
    if (m.type === 'halo') {
      const p = bacaParamKiosk((m.kiosk ?? {}) as Record<string, unknown>);
      if (!p.tablet) {
        k.kiosk = null;
        k.aktif = false;
        kirim(k.socket, { type: 'error', error: { kode: 'TANPA_TABLET', pesan: 'Buka Data Analytics dari tombol Kiosk di tablet.' } });
        return;
      }
      k.kiosk = { ...p, tablet: p.tablet, nama: p.nama ?? `Tablet ${p.tablet}` };
      this.daftarkan(k);
      this.kirimState(k);
      return;
    }
    if (!k.aktif || !k.kiosk || !sesi) return;
    const tablet = k.kiosk.tablet;
    const now = this.ctx.jam();
    if (m.type === 'baca') {
      try {
        sesi.baca(tablet, String(m.pesan), now);
      } catch {
        /* pesan belum muncul / belum mulai: abaikan, state berikutnya tetap benar */
      }
    } else if (m.type === 'jawab') {
      try {
        const hasil = sesi.jawab(tablet, String(m.pesan), m.jawaban, now);
        kirim(k.socket, { type: 'hasil', pesan: m.pesan, ok: true, hasil });
      } catch (e) {
        kirim(k.socket, { type: 'hasil', pesan: m.pesan, ok: false, error: galat(e) });
      }
    }
    this.kirimState(k);
  }

  /** Mendaftarkan koneksi ke sesi aktif. Tanpa sesi: menunggu (aktif) sampai sesi dibuat. */
  private daftarkan(k: Koneksi) {
    const sesi = this.ctx.sesi;
    if (!k.kiosk) return;
    if (!sesi) {
      k.aktif = true;
      return;
    }
    try {
      sesi.daftar(k.kiosk, this.ctx.jam());
      k.aktif = true;
    } catch (e) {
      k.aktif = false;
      kirim(k.socket, { type: 'error', error: galat(e) });
    }
  }

  /** Dipanggil setelah sesi baru dibuat: tablet yang sudah tersambung langsung terdaftar. */
  daftarkanSemua() {
    for (const k of this.koneksi) if (k.kiosk) this.daftarkan(k);
  }

  private kirimState(k: Koneksi) {
    if (!k.aktif) return;
    try {
      kirim(k.socket, { type: 'state', state: stateTablet(this.ctx.sesi, k.kiosk?.tablet ?? null, this.ctx.jam()) });
    } catch (e) {
      kirim(k.socket, { type: 'error', error: galat(e) });
    }
  }

  siarkan() {
    for (const k of this.koneksi) this.kirimState(k);
  }

  mulaiInterval(ms = INTERVAL_SIARAN_MS) {
    this.berhenti();
    this.interval = setInterval(() => this.siarkan(), ms);
  }

  berhenti() {
    if (this.interval) clearInterval(this.interval);
    this.interval = null;
  }
}
