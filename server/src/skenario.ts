// Membaca skenario dari folder skenario/<id>/ (skenario.yaml + data/*.csv).

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GameError, muatSkenario, type Skenario } from '@data-analytics/engine';

export interface InfoSkenario {
  id: string;
  judul: string;
  industri: string;
  tingkat: 1 | 2 | 3;
}

const ID_SAH = /^[a-z0-9-]+$/;

export function muatSkenarioDariFolder(dir: string, id: string): Skenario {
  if (!ID_SAH.test(id)) throw new GameError('SKENARIO_TIDAK_ADA', `Skenario "${id}" tidak ditemukan.`);
  const folder = join(dir, id);
  const file = join(folder, 'skenario.yaml');
  if (!existsSync(file)) throw new GameError('SKENARIO_TIDAK_ADA', `Skenario "${id}" tidak ditemukan.`);
  const csv: Record<string, string> = {};
  const data = join(folder, 'data');
  if (existsSync(data)) for (const f of readdirSync(data)) if (f.endsWith('.csv')) csv[`data/${f}`] = readFileSync(join(data, f), 'utf8');
  return muatSkenario(readFileSync(file, 'utf8'), csv);
}

export function daftarSkenario(dir: string): InfoSkenario[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && ID_SAH.test(d.name) && existsSync(join(dir, d.name, 'skenario.yaml')))
    .flatMap((d) => {
      // Satu skenario rusak tidak boleh membuat konsol GM kosong: lewati dan catat di jendela server.
      try {
        const s = muatSkenarioDariFolder(dir, d.name);
        return [{ id: s.id, judul: s.judul.id, industri: s.industri.id, tingkat: s.tingkat }];
      } catch (e) {
        console.error(`[!] Skenario "${d.name}" dilewati karena rusak: ${(e as Error).message}`);
        return [];
      }
    })
    .sort((a, b) => a.tingkat - b.tingkat || a.id.localeCompare(b.id));
}
