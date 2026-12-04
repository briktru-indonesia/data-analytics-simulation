import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { muatSkenario } from '../src/muat.ts';
import type { Skenario } from '../src/types.ts';

export const FIXTURE = fileURLToPath(new URL('./fixture/', import.meta.url));

export function bacaFolder(dir: string): { yaml: string; csv: Record<string, string> } {
  const csv: Record<string, string> = {};
  try {
    for (const f of readdirSync(join(dir, 'data'))) csv[`data/${f}`] = readFileSync(join(dir, 'data', f), 'utf8');
  } catch {
    /* tanpa folder data */
  }
  return { yaml: readFileSync(join(dir, 'skenario.yaml'), 'utf8'), csv };
}

export function muatFixture(nama = 'mini'): Skenario {
  const { yaml, csv } = bacaFolder(join(FIXTURE, nama));
  return muatSkenario(yaml, csv);
}
