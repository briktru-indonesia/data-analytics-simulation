// Rute HTTP + WebSocket server Data Analytics Simulation.
// /ws untuk tablet dan konsol GM (lihat hub.ts). /api/gm/* (header x-pin) untuk `npm run mulai-uji`.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import Fastify, { type FastifyInstance, type FastifyReply } from 'fastify';
import fastifyStatic from '@fastify/static';
import websocket from '@fastify/websocket';
import type { OpTimer, SessionStore } from '@briktru-play/core/server';
import { KODE_KONFLIK, type PerintahGm } from './gm.ts';
import { galat, Hub, INTERVAL_SIARAN_MS } from './hub.ts';
import { daftarSkenario } from './skenario.ts';
import type { SesiGame, MetaSesiGame } from './sesiGame.ts';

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
  const ctx = { sesi: opsi.sesi ?? null, jam, store: opsi.store, dirSkenario: opsi.dirSkenario, gmPin };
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

  // Rute HTTP GM (dipakai `npm run mulai-uji`); aturannya sama persis dengan perintah GM lewat WebSocket.
  const lewatHttp = (p: PerintahGm) => async (_req: unknown, reply: FastifyReply) => {
    try {
      hub.jalankan(p);
    } catch (e) {
      const g = galat(e);
      return reply.code(KODE_KONFLIK.has(g.kode) ? 409 : 400).send(g);
    }
    return ctx.sesi ? ctx.sesi.ringkasan(jam()) : ringkasanKosong;
  };
  app.post('/api/gm/sesi', (req, reply) => lewatHttp({ op: 'sesi', skenario: String((req.body as { skenario?: unknown } | null)?.skenario ?? '') })(req, reply));
  app.post('/api/gm/timer', (req, reply) => lewatHttp({ op: 'timer', timer: req.body as OpTimer })(req, reply));
  app.post('/api/gm/reset', (req, reply) => lewatHttp({ op: 'reset' })(req, reply));

  return app;
}
