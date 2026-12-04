// Naskah Excel untuk menyunting dan proofreading teks skenario tanpa membuka YAML.
//   npm run naskah -- ekspor ritel   → naskah/ritel.xlsx
//   npm run naskah -- impor ritel    → baca naskah/ritel.xlsx, terapkan kolom "Teks perbaikan" yang terisi
// Impor bersifat semua-atau-tidak-sama-sekali: bila ada satu baris yang salah, file skenario tidak diubah.

import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';
import { ambilNaskah, terapkanNaskah, type UbahNaskah } from '../server/src/naskah.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const [perintah, id] = process.argv.slice(2);
const gagal = (pesan: string): never => {
  console.error(`[!] ${pesan}`);
  process.exit(1);
};
if (!['ekspor', 'impor'].includes(perintah ?? '') || !id || !/^[a-z0-9-]+$/.test(id))
  gagal('Pakai: npm run naskah -- ekspor <skenario>   atau   npm run naskah -- impor <skenario>   (contoh: ritel)');

const folder = join(ROOT, 'skenario', id);
const fileYaml = join(folder, 'skenario.yaml');
if (!existsSync(fileYaml)) gagal(`Skenario "${id}" tidak ditemukan di folder skenario/.`);
const fileXlsx = join(ROOT, 'naskah', `${id}.xlsx`);

const KOLOM = [
  { header: 'No', key: 'no', width: 6 },
  { header: 'Pesan (id, menit, email/chat)', key: 'pesan', width: 24 },
  { header: 'Pengirim', key: 'pengirim', width: 20 },
  { header: 'Jenis teks', key: 'jenis', width: 26 },
  { header: 'Teks sekarang', key: 'teks', width: 60 },
  { header: 'Teks perbaikan', key: 'baru', width: 60 },
  { header: 'Catatan', key: 'catatan', width: 30 },
  { header: 'Kunci (jangan diubah)', key: 'kunci', width: 34 },
];
const BISA_DIUBAH = new Set(['baru', 'catatan']);
const nl = (s: string) => s.replace(/\r\n?/g, '\n');

if (perintah === 'ekspor') {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Briktru Play!';
  const ws = wb.addWorksheet(id, { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.columns = KOLOM;
  ambilNaskah(readFileSync(fileYaml, 'utf8')).forEach((b, i) => ws.addRow({ no: i + 1, pesan: b.pesan, pengirim: b.pengirim, jenis: b.jenis, teks: b.teks, baru: '', catatan: '', kunci: b.kunci }));
  ws.getRow(1).font = { bold: true };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE3EEF6' } };
  ws.eachRow((row, n) => {
    row.alignment = { vertical: 'top', wrapText: true };
    if (n === 1) return;
    KOLOM.forEach((k, c) => {
      if (BISA_DIUBAH.has(k.key)) {
        const sel = row.getCell(c + 1);
        sel.protection = { locked: false };
        sel.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF9DB' } };
      }
    });
  });
  // Perlindungan tanpa sandi: hanya mencegah salah ketik di kolom "Teks sekarang" dan "Kunci".
  await ws.protect('', { selectLockedCells: true, selectUnlockedCells: true, formatColumns: true, formatRows: true, autoFilter: true, sort: false });
  mkdirSync(join(ROOT, 'naskah'), { recursive: true });
  await wb.xlsx.writeFile(fileXlsx);
  console.log(`Naskah ditulis: ${fileXlsx} (${ws.rowCount - 1} teks). Isi kolom "Teks perbaikan", lalu jalankan: npm run naskah -- impor ${id}`);
} else {
  if (!existsSync(fileXlsx)) gagal(`File ${fileXlsx} tidak ada. Jalankan dulu: npm run naskah -- ekspor ${id}`);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(fileXlsx);
  const ws = wb.getWorksheet(id) ?? wb.worksheets[0];
  if (!ws) gagal('File naskah tidak berisi sheet.');
  const kolom = (nama: string) => KOLOM.findIndex((k) => k.key === nama) + 1;
  const ubah: UbahNaskah[] = [];
  ws!.eachRow((row, n) => {
    if (n === 1) return;
    const sel = (k: string) => nl(row.getCell(kolom(k)).text ?? '');
    const baru = sel('baru');
    if (!baru.trim()) return;
    if (baru === sel('teks')) return;
    ubah.push({ baris: n, kunci: sel('kunci').trim(), lama: sel('teks'), baru });
  });
  if (!ubah.length) {
    console.log('Tidak ada "Teks perbaikan" yang terisi. File skenario tidak diubah.');
    process.exit(0);
  }
  const csv: Record<string, string> = {};
  const data = join(folder, 'data');
  if (existsSync(data)) for (const f of readdirSync(data)) if (f.endsWith('.csv')) csv[`data/${f}`] = readFileSync(join(data, f), 'utf8');
  const r = terapkanNaskah(readFileSync(fileYaml, 'utf8'), ubah, csv);
  if ('galat' in r) {
    console.error('[!] Impor dibatalkan, file skenario tidak diubah:');
    for (const g of r.galat) console.error(`    - ${g}`);
    process.exit(1);
  }
  const sementara = `${fileYaml}.sementara`;
  writeFileSync(sementara, r.yaml);
  renameSync(sementara, fileYaml);
  console.log(`${ubah.length} teks diperbarui. Jalankan npm test sebelum commit.`);
}
