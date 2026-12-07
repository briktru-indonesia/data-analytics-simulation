// Arsip JSON sesi (bahan impor/analisis kelak). Tanpa email: data peserta hanya tablet, nama, grup.
import { writeFile } from 'node:fs/promises';
import type { DataEkspor } from './data.ts';

export async function tulisArsip(d: DataEkspor, file: string): Promise<void> {
  const isi = { versi: 1, ...d, tanggal: d.tanggal.toISOString() };
  await writeFile(file, JSON.stringify(isi, null, 2), 'utf8');
}
