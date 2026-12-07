// Rute HTTP + WebSocket server Data Analytics Simulation.
// /ws untuk tablet, konsol GM, dan proyektor (lihat hub.ts). /api/gm/* dan POST /api/logo memerlukan header x-pin.

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import Fastify, { type FastifyInstance, type FastifyReply } from 'fastify';
import fastifyStatic from '@fastify/static';
import websocket from '@fastify/websocket';
import type { OpTimer, SessionStore } from '@briktru-play/core/server';
import { JENIS_LOGO, KODE_KONFLIK, type JenisLogo, type PerintahGm } from './gm.ts';
import { dirEksporBawaan } from './ekspor/ekspor.ts';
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
  /** Folder akar ekspor. Bawaan: Dokumen\\Briktru Ekspor. */
  dirEkspor?: string;
}

export function buildApp(opsi: OpsiApp): FastifyInstance {
  const app = Fastify({ logger: false });
  const jam = opsi.jam ?? Date.now;
  const gmPin = opsi.gmPin ?? (process.env.GM_PIN || '2468');
  const logo = new Map<JenisLogo, string>();
  const ctx = { sesi: opsi.sesi ?? null, jam, store: opsi.store, dirSkenario: opsi.dirSkenario, gmPin, logo, dirEkspor: opsi.dirEkspor ?? dirEksporBawaan() };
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
  const halaman = async (_req: unknown, reply: FastifyReply) => {
    if (index && existsSync(index)) return reply.type('text/html; charset=utf-8').header('cache-control', 'no-cache').send(readFileSync(index));
    return reply
      .type('text/html; charset=utf-8')
      .send(`<!doctype html><html lang="id"><meta charset="utf-8"><title>${NAMA_PRODUK}</title><h1>${NAMA_PRODUK}</h1><p>Server berjalan, tetapi tampilan belum dibangun. Tutup jendela ini lalu jalankan start.bat.</p></html>`);
  };
  // Satu aplikasi web: tablet peserta (/), konsol GM (/gm), proyektor (/proyektor).
  for (const url of ['/', '/gm', '/proyektor']) app.get(url, halaman);

  // ------------------------------------------------------------ API
  const ringkasanKosong = { sesi: null, status: null, skenario: null, peserta: 0, sisaDetik: null };
  app.get('/api/status', async () => (ctx.sesi ? ctx.sesi.ringkasan(jam()) : ringkasanKosong));
  app.get('/api/skenario', async () => daftarSkenario(opsi.dirSkenario));

  app.addHook('preHandler', async (req, reply) => {
    // routeOptions.url = pola rute yang cocok (sudah didekode), jadi /api/%67m/... tidak lolos.
    const rute = req.routeOptions.url;
    if (!rute?.startsWith('/api/gm/') && !(rute === '/api/logo' && req.method === 'POST')) return;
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
  app.post('/api/gm/ekspor', async (_req, reply) => {
    try {
      return await hub.ekspor();
    } catch (e) {
      const g = galat(e);
      return reply.code(KODE_KONFLIK.has(g.kode) ? 409 : 400).send(g);
    }
  });

  // ------------------------------------------------------------ logo
  // Tablet trainer mengirim logo dari hash URL Kiosk (#logo_klien, #logo_briktru); proyektor memintanya di sini.
  // Disimpan di memori saja: setelah server dinyalakan ulang, trainer cukup membuka konsol GM lagi.
  app.post('/api/logo', { bodyLimit: 3 * 1024 * 1024 }, async (req, reply) => {
    const b = (req.body ?? {}) as Record<string, unknown>;
    for (const jenis of JENIS_LOGO) {
      const v = b[jenis];
      if (v === undefined) continue;
      if (typeof v !== 'string' || v.length > BATAS_LOGO || !/^(data:image\/[\w.+-]+;base64,|https?:\/\/)/.test(v))
        return reply.code(400).send({ kode: 'LOGO_TIDAK_SAH', pesan: 'Logo harus berupa gambar (maks. 2 MB).' });
      logo.set(jenis, v);
    }
    return { ok: true };
  });
  app.get('/api/logo/:jenis', async (req, reply) => {
    const v = logo.get((req.params as { jenis: string }).jenis as JenisLogo);
    if (!v) return reply.code(404).send({ kode: 'TANPA_LOGO', pesan: 'Logo belum dikirim.' });
    const m = /^data:(image\/[\w.+-]+);base64,(.*)$/s.exec(v);
    if (!m) return reply.redirect(v);
    return reply.type(m[1]).header('cache-control', 'no-cache').send(Buffer.from(m[2], 'base64'));
  });

  return app;
}

/** 2 MB gambar ≈ 2,7 juta karakter base64. */
const BATAS_LOGO = Math.ceil((2 * 1024 * 1024 * 4) / 3) + 100;
