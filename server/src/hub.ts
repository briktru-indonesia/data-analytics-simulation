// Hub WebSocket. Setiap layar mengirim `halo` dengan perannya:
// - tablet (parameter Kiosk): `baca`, `jawab`;
// - gm (PIN): perintah `gm` (PIN diperiksa di setiap perintah);
// - proyektor: hanya menerima papan skor (tanpa jawaban/kunci).
// Server mengirim `state` yang disaring per peran segera setelah aksi/perintah dan setiap `siaranMs`.

import type { WebSocket } from 'ws';
import { bacaParamKiosk, type ParamKiosk } from '@briktru-play/core/server';
import type { Jawaban } from '@data-analytics/engine';
import { GameError } from '@data-analytics/engine';
import { eksporSesi } from './ekspor/ekspor.ts';
import { jalankanGm, type KonteksGame, type PerintahGm } from './gm.ts';
import type { InfoEkspor } from './sesiGame.ts';
import { MAKS_PESERTA } from './sesiGame.ts';
import { stateGm } from './stateGm.ts';
import { stateProyektor } from './stateProyektor.ts';
import { stateTablet } from './stateTablet.ts';

export const INTERVAL_SIARAN_MS = 2000;

export interface KonteksHub extends KonteksGame {
  gmPin: string;
}

type Peran = 'tablet' | 'gm' | 'proyektor';

interface Koneksi {
  socket: WebSocket;
  peran: Peran | null;
  kiosk: (ParamKiosk & { tablet: string }) | null;
  /** Terdaftar di sesi aktif (atau menunggu sesi dibuat). */
  aktif: boolean;
}

type MasukTablet =
  | { type: 'halo'; peran?: string; kiosk?: Record<string, unknown>; pin?: unknown }
  | { type: 'gm'; pin?: unknown; perintah: PerintahGm }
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
    const k: Koneksi = { socket, peran: null, kiosk: null, aktif: false };
    this.koneksi.add(k);
    socket.on('close', () => {
      this.koneksi.delete(k);
      // Konsol GM melihat status online/offline peserta.
      if (k.peran === 'tablet' && k.aktif) this.siarkanGm();
    });
    socket.on('message', (data) => {
      // Frame apa pun dari jaringan tidak boleh mematikan server (28 peserta ikut terputus).
      let m: MasukTablet;
      try {
        m = JSON.parse(String(data)) as MasukTablet;
      } catch {
        return; // bukan JSON: abaikan
      }
      if (!m || typeof m !== 'object' || typeof m.type !== 'string') return;
      try {
        this.terima(k, m);
      } catch (e) {
        // Jangan diam: catat di jendela server dan beri tahu layar yang mengirim.
        console.error(`[!] Gagal memproses pesan "${m.type}": ${(e as Error)?.stack ?? e}`);
        kirim(k.socket, { type: 'error', error: { kode: 'GALAT_SERVER', pesan: `Server mengalami galat: ${(e as Error)?.message ?? e}. Lihat jendela server.` } });
      }
    });
  }

  private terima(k: Koneksi, m: MasukTablet) {
    if (m.type === 'halo' && m.peran === 'gm') return this.haloGm(k, m.pin);
    if (m.type === 'halo' && m.peran === 'proyektor') {
      k.peran = 'proyektor';
      k.kiosk = null;
      k.aktif = false;
      return this.kirimState(k);
    }
    if (m.type === 'gm') return this.perintahGm(k, m.pin, m.perintah);
    const sesi = this.ctx.sesi;
    if (m.type === 'halo') {
      k.peran = 'tablet';
      const p = bacaParamKiosk((m.kiosk ?? {}) as Record<string, unknown>);
      if (!p.tablet) {
        k.kiosk = null;
        k.aktif = false;
        kirim(k.socket, { type: 'error', error: { kode: 'TANPA_TABLET', pesan: 'Buka Data Analytics dari tombol Kiosk di tablet.' } });
        return;
      }
      if (p.mode === 'trainer') {
        // Tablet trainer membuka konsol GM, tidak memakai kursi peserta.
        k.kiosk = null;
        k.aktif = false;
        kirim(k.socket, { type: 'error', error: { kode: 'TRAINER', pesan: 'Tablet trainer membuka konsol GM.' } });
        return;
      }
      k.kiosk = { ...p, tablet: p.tablet, nama: p.nama ?? `Tablet ${p.tablet}` };
      this.daftarkan(k);
      this.kirimState(k);
      this.siarkanGm();
      return;
    }
    if (k.peran !== 'tablet' || !k.aktif || !k.kiosk || !sesi) return;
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
    if (m.type === 'jawab') this.siarkanGm();
  }

  private haloGm(k: Koneksi, pin: unknown) {
    if (pin !== this.ctx.gmPin) {
      k.peran = null;
      kirim(k.socket, { type: 'error', error: { kode: 'PIN', pesan: 'PIN salah.' } });
      return;
    }
    k.peran = 'gm';
    k.kiosk = null;
    k.aktif = false;
    this.kirimState(k);
  }

  private perintahGm(k: Koneksi, pin: unknown, p: PerintahGm) {
    if (pin !== this.ctx.gmPin) {
      kirim(k.socket, { type: 'hasilGm', ok: false, error: { kode: 'PIN', pesan: 'PIN salah.' } });
      return;
    }
    if (p?.op === 'ekspor') {
      this.ekspor().then(
        () => kirim(k.socket, { type: 'hasilGm', ok: true }),
        (e) => kirim(k.socket, { type: 'hasilGm', ok: false, error: galat(e) }),
      );
      return;
    }
    try {
      this.jalankan(p);
      kirim(k.socket, { type: 'hasilGm', ok: true });
    } catch (e) {
      kirim(k.socket, { type: 'hasilGm', ok: false, error: galat(e) });
    }
  }

  private sedangEkspor = false;

  /** Ekspor hasil (async, satu per satu) lalu menyiarkan state GM berisi folder ekspor. Dipakai WS dan HTTP. */
  async ekspor(): Promise<InfoEkspor> {
    if (this.sedangEkspor) throw new GameError('EKSPOR_BERJALAN', 'Ekspor sedang berjalan. Tunggu sebentar.');
    this.sedangEkspor = true;
    try {
      return await eksporSesi(this.ctx);
    } finally {
      this.sedangEkspor = false;
      this.siarkan();
    }
  }

  /** Menjalankan perintah GM lalu menyiarkan ke semua layar (dipakai juga oleh rute HTTP). */
  jalankan(p: PerintahGm) {
    const sebelum = this.ctx.sesi;
    jalankanGm(this.ctx, p);
    if (this.ctx.sesi !== sebelum) this.daftarkanSemua();
    this.siarkan();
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
    for (const k of this.koneksi) if (k.peran === 'tablet' && k.kiosk) this.daftarkan(k);
  }

  /** Nomor tablet peserta yang koneksinya sedang terbuka. */
  private online(): Set<string> {
    const o = new Set<string>();
    for (const k of this.koneksi) if (k.peran === 'tablet' && k.aktif && k.kiosk) o.add(k.kiosk.tablet);
    return o;
  }

  private kirimState(k: Koneksi, cache: { gm?: unknown; proyektor?: unknown } = {}) {
    const now = this.ctx.jam();
    try {
      if (k.peran === 'gm') {
        cache.gm ??= stateGm(this.ctx, this.online(), MAKS_PESERTA, now);
        kirim(k.socket, { type: 'state', state: cache.gm });
      } else if (k.peran === 'proyektor') {
        cache.proyektor ??= stateProyektor(this.ctx, MAKS_PESERTA, now);
        kirim(k.socket, { type: 'state', state: cache.proyektor });
      } else if (k.peran === 'tablet' && k.aktif) {
        kirim(k.socket, { type: 'state', state: stateTablet(this.ctx.sesi, k.kiosk?.tablet ?? null, now) });
      }
    } catch (e) {
      kirim(k.socket, { type: 'error', error: galat(e) });
    }
  }

  siarkan() {
    const cache = {};
    for (const k of this.koneksi) this.kirimState(k, cache);
  }

  /** Setelah tablet bergabung/menjawab/terputus: konsol GM dan proyektor (skor, jumlah peserta). */
  private siarkanGm() {
    const cache = {};
    for (const k of this.koneksi) if (k.peran === 'gm' || k.peran === 'proyektor') this.kirimState(k, cache);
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
