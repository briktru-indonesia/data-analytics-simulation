// Rute HTTP + WebSocket server Data Analytics Simulation.
// Tablet: /ws (lihat hub.ts). GM sementara (sebelum konsol GM di M4): /api/gm/* dengan header x-pin.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import Fastify, { type FastifyInstance } from 'fastify';
import fastifyStatic from '@fastify/static';
import websocket from '@fastify/websocket';
import type { OpTimer, SessionStore } from '@briktru-play/core/server';
import { galat, Hub, INTERVAL_SIARAN_MS } from './hub.ts';
import { daftarSkenario } from './skenario.ts';
import { SesiGame, type MetaSesiGame } from './sesiGame.ts';

export const NAMA_PRODUK = 'Briktru Play!: Data Analytics Simulation';

export interface OpsiApp {
  store: SessionStore<MetaSesiGame>;
  dirSkenario: string;
  sesi?: SesiGame | null;
  /** PIN konsol GM (sama dengan PIN admin Kiosk). */
  gmPin?: string;
  /** Folder hasil build tampilan (web/dist). */
  webDir?: string;
  /** Jam (ms). Bawaan Date.now; tes dan uji ujung-ke-ujung memajukannya. */
  jam?: () => number;
  siaranMs?: number;
}

export function buildApp(opsi: OpsiApp): FastifyInstance {
  const app = Fastify({ logger: false });
  const jam = opsi.jam ?? Date.now;
  const gmPin = opsi.gmPin ?? (process.env.GM_PIN || '2468');
  const ctx = { sesi: opsi.sesi ?? null, jam };
  const hub = new Hub(ctx);

  app.register(websocket);
  app.register(async (scope) => {
    scope.get('/ws', { websocket: true }, (socket) => hub.attach(socket));
  });
  hub.mulaiInterval(opsi.siaranMs ?? INTERVAL_SIARAN_MS);
  app.addHook('onClose', async () => hub.berhenti());

  // ------------------------------------------------------------ halaman (web/dist)
  const index = opsi.webDir ? join(opsi.webDir, 'index.html') : null;
  if (opsi.webDir && existsSync(opsi.webDir)) app.register(fastifyStatic, { root: opsi.webDir, index: false, wildcard: false });
  app.get('/', async (_req, reply) => {
    if (index && existsSync(index)) return reply.type('text/html; charset=utf-8').header('cache-control', 'no-cache').send(readFileSync(index));
    return reply
      .type('text/html; charset=utf-8')
      .send(`<!doctype html><html lang="id"><meta charset="utf-8"><title>${NAMA_PRODUK}</title><h1>${NAMA_PRODUK}</h1><p>Server berjalan, tetapi tampilan belum dibangun. Tutup jendela ini lalu jalankan start.bat.</p></html>`);
  });

  // ------------------------------------------------------------ API
  const ringkasanKosong = { sesi: null, status: null, skenario: null, peserta: 0, sisaDetik: null };
  app.get('/api/status', async () => (ctx.sesi ? ctx.sesi.ringkasan(jam()) : ringkasanKosong));
  app.get('/api/skenario', async () => daftarSkenario(opsi.dirSkenario));

  app.addHook('preHandler', async (req, reply) => {
    // routeOptions.url = pola rute yang cocok (sudah didekode), jadi /api/%67m/... tidak lolos.
    if (!req.routeOptions.url?.startsWith('/api/gm/')) return;
    if (req.headers['x-pin'] !== gmPin) return reply.code(403).send({ kode: 'PIN', pesan: 'PIN salah.' });
  });

  app.post('/api/gm/sesi', async (req, reply) => {
    const { skenario } = (req.body ?? {}) as { skenario?: string };
    const lama = ctx.sesi;
    if (lama && lama.status(jam()) !== 'LOBI')
      return reply.code(409).send({ kode: 'SESI_AKTIF', pesan: 'Masih ada sesi yang berjalan. Reset dulu sebelum membuat sesi baru.' });
    let baru: SesiGame;
    try {
      baru = SesiGame.buat(opsi.store, opsi.dirSkenario, String(skenario ?? ''), jam());
    } catch (e) {
      return reply.code(400).send(galat(e));
    }
    if (lama) {
      lama.close();
      opsi.store.remove(lama.id);
      opsi.store.setActive(baru.id);
    }
    ctx.sesi = baru;
    hub.daftarkanSemua();
    hub.siarkan();
    return baru.ringkasan(jam());
  });

  app.post('/api/gm/timer', async (req, reply) => {
    if (!ctx.sesi) return reply.code(400).send({ kode: 'TANPA_SESI', pesan: 'Belum ada sesi. Buat sesi dulu.' });
    try {
      ctx.sesi.timer(req.body as OpTimer, 'gm', jam());
    } catch (e) {
      return reply.code(400).send(galat(e));
    }
    hub.siarkan();
    return ctx.sesi.ringkasan(jam());
  });

  app.post('/api/gm/reset', async () => {
    const s = ctx.sesi;
    if (s) {
      s.close(); // tutup log dulu (Windows tidak bisa menghapus berkas yang masih terbuka)
      opsi.store.remove(s.id);
    }
    ctx.sesi = null;
    hub.siarkan();
    return ringkasanKosong;
  });

  return app;
}
