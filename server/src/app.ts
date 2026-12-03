// Rute HTTP server Data Analytics Simulation. Tampilan (tablet, GM, proyektor) menyusul di M3–M4.

import Fastify, { type FastifyInstance } from 'fastify';
import type { SessionStore } from '@briktru-play/core/server';
import { daftarSkenario } from './skenario.ts';
import type { MetaSesiGame, SesiGame } from './sesiGame.ts';

export const NAMA_PRODUK = 'Briktru Play!: Data Analytics Simulation';

export interface OpsiApp {
  store: SessionStore<MetaSesiGame>;
  dirSkenario: string;
  sesi?: SesiGame | null;
}

export function buildApp(opsi: OpsiApp): FastifyInstance {
  const app = Fastify({ logger: false });
  const ctx = { sesi: opsi.sesi ?? null };

  app.get('/api/status', async () =>
    ctx.sesi ? ctx.sesi.ringkasan() : { sesi: null, status: null, skenario: null, peserta: 0, sisaDetik: null },
  );
  app.get('/api/skenario', async () => daftarSkenario(opsi.dirSkenario));
  app.get('/', async (_req, reply) =>
    reply.type('text/html; charset=utf-8').send(`<!doctype html><html lang="id"><meta charset="utf-8"><title>${NAMA_PRODUK}</title><h1>${NAMA_PRODUK}</h1><p>Server berjalan. Tampilan tablet sedang disiapkan.</p></html>`),
  );
  return app;
}
