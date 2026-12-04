import { cpSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SessionStore } from '@briktru-play/core/server';
import type { MetaSesiGame } from '../src/sesiGame.ts';

/** Folder skenario sementara berisi fixture "mini" dari mesin. */
export function dirSkenarioUji(): string {
  const dir = mkdtempSync(join(tmpdir(), 'skenario-'));
  cpSync(fileURLToPath(new URL('../../engine/test/fixture/mini', import.meta.url)), join(dir, 'mini'), { recursive: true });
  return dir;
}

export const storeUji = () => new SessionStore<MetaSesiGame>(mkdtempSync(join(tmpdir(), 'data-')));
export const peserta = (n: number, grup: string | null = null) => ({ tablet: String(n).padStart(2, '0'), nama: `Peserta ${n}`, grup, mode: 'peserta' as const });
