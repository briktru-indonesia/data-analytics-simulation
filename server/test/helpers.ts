import { cpSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SessionStore } from '@briktru-play/core/server';
import { SesiGame, type MetaSesiGame } from '../src/sesiGame.ts';

/** Folder skenario sementara berisi fixture "mini" dari mesin. */
export function dirSkenarioUji(): string {
  const dir = mkdtempSync(join(tmpdir(), 'skenario-'));
  cpSync(fileURLToPath(new URL('../../engine/test/fixture/mini', import.meta.url)), join(dir, 'mini'), { recursive: true });
  return dir;
}

export const storeUji = () => new SessionStore<MetaSesiGame>(mkdtempSync(join(tmpdir(), 'data-')));
export const peserta = (n: number, grup: string | null = null) => ({ tablet: String(n).padStart(2, '0'), nama: `Peserta ${n}`, grup, mode: 'peserta' as const });

const T_EKSPOR = new Date(2026, 11, 7, 9, 30).getTime();
export const T_SELESAI = T_EKSPOR + 60_000;

/** Sesi mini SELESAI: 01 (grup A) menjawab p1 terbaik, 02 (grup A) menjawab p1 salah, 03 (tanpa grup) tidak menjawab. */
export function sesiSelesai(store = storeUji(), dirSkenario = dirSkenarioUji()) {
  const s = SesiGame.buat(store, dirSkenario, 'mini', T_EKSPOR);
  s.daftar(peserta(1, 'A'), T_EKSPOR);
  s.daftar(peserta(2, 'A'), T_EKSPOR);
  s.daftar(peserta(3), T_EKSPOR);
  s.timer({ op: 'mulai' }, 'gm', T_EKSPOR);
  s.jawab('01', 'p1', { pilihan: 'B' }, T_EKSPOR + 10_000);
  s.jawab('02', 'p1', { pilihan: 'A' }, T_EKSPOR + 10_000);
  s.timer({ op: 'akhiri' }, 'gm', T_SELESAI);
  return s;
}
