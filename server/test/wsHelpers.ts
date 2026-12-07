// Bantuan tes WebSocket: server di port acak dengan jam palsu, klien tablet dengan antrean pesan.

import { mkdtempSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import WebSocket from 'ws';
import { buildApp, type OpsiApp } from '../src/app.ts';
import { dirSkenarioUji, storeUji } from './helpers.ts';

export const PIN = '1357';
export const T0 = 1_000_000;

export async function nyalakan(opsi: Partial<OpsiApp> = {}) {
  let now = T0;
  const store = opsi.store ?? storeUji();
  const dirSkenario = opsi.dirSkenario ?? dirSkenarioUji();
  const dirEkspor = opsi.dirEkspor ?? join(mkdtempSync(join(tmpdir(), 'ekspor-')), 'Briktru Ekspor');
  const app = buildApp({ store, dirSkenario, jam: () => now, gmPin: PIN, siaranMs: 40, ...opsi, dirEkspor });
  await app.listen({ port: 0, host: '127.0.0.1' });
  const port = (app.server.address() as AddressInfo).port;
  const base = `http://127.0.0.1:${port}`;
  return {
    app,
    store,
    dirSkenario,
    dirEkspor,
    base,
    ws: `ws://127.0.0.1:${port}/ws`,
    maju: (ms: number) => void (now += ms),
    jam: () => now,
    async gm(path: string, body: unknown = {}, pin = PIN) {
      const r = await fetch(base + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-pin': pin }, body: JSON.stringify(body) });
      return { status: r.status, body: (await r.json()) as any };
    },
    async tutup() {
      await app.close();
    },
  };
}

export type Pesan = { type: string; [k: string]: any };

export class Klien {
  private antre: Pesan[] = [];
  private penunggu: (() => void) | null = null;
  private constructor(private readonly s: WebSocket) {
    s.on('message', (d) => {
      this.antre.push(JSON.parse(String(d)));
      this.penunggu?.();
    });
  }

  static async buka(url: string): Promise<Klien> {
    const s = new WebSocket(url);
    await new Promise<void>((ok, gagal) => (s.once('open', () => ok()), s.once('error', gagal)));
    return new Klien(s);
  }

  /** Membuka koneksi lalu mengirim halo tablet. */
  static async tablet(url: string, kiosk: Record<string, string>): Promise<Klien> {
    const k = await Klien.buka(url);
    k.kirim({ type: 'halo', peran: 'tablet', kiosk });
    return k;
  }

  kirim(m: unknown) {
    this.s.send(JSON.stringify(m));
  }

  /** Pesan pertama di antrean yang cocok; pesan yang tidak cocok sebelumnya dibuang. */
  async tunggu(cocok: (m: Pesan) => boolean, ms = 2000): Promise<Pesan> {
    const batas = Date.now() + ms;
    for (;;) {
      while (this.antre.length) {
        const m = this.antre.shift()!;
        if (cocok(m)) return m;
      }
      const sisa = batas - Date.now();
      if (sisa <= 0) throw new Error('Tidak ada pesan yang cocok dalam waktu tunggu.');
      await new Promise<void>((ok) => {
        const t = setTimeout(ok, sisa);
        this.penunggu = () => (clearTimeout(t), ok());
      });
      this.penunggu = null;
    }
  }

  /** State berikutnya yang memenuhi syarat. */
  state(cocok: (s: any) => boolean = () => true, ms?: number) {
    return this.tunggu((m) => m.type === 'state' && cocok(m.state), ms).then((m) => m.state);
  }

  tutup() {
    this.s.close();
  }
}

export const kioskUji = (n: number, nama = `Peserta ${n}`) => ({ tablet: String(n), nama_lengkap: nama });
