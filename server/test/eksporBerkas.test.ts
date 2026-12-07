import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import ExcelJS from 'exceljs';
import { bangunDataEkspor } from '../src/ekspor/data.ts';
import { aturHalaman2, tulisLaporanPdf } from '../src/ekspor/pdf.ts';
import { tulisRekapXlsx } from '../src/ekspor/xlsx.ts';
import { tulisArsip } from '../src/ekspor/arsip.ts';
import { sesiSelesai, T_SELESAI } from './helpers.ts';

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const SVG = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>').toString('base64');
const halaman = (f: string) => (readFileSync(f, 'latin1').match(/\/Type \/Page\b(?!s)/g) ?? []).length;

function data() {
  const s = sesiSelesai();
  const d = bangunDataEkspor(s, T_SELESAI);
  s.close();
  return d;
}

test('PDF laporan: tepat 2 halaman untuk berbagai logo dan nama ber-emoji', async () => {
  const d = data();
  const dir = mkdtempSync(join(tmpdir(), 'pdf-'));
  const kasus = [{}, { briktru: PNG, klien: PNG }, { briktru: SVG }, { klien: 'http://contoh.test/logo.png' }, { briktru: 'data:image/png;base64,rusak' }];
  for (const [n, logo] of kasus.entries()) {
    const f = join(dir, `${n}.pdf`);
    await tulisLaporanPdf(d, d.peserta[n % 3], logo, f);
    assert.equal(readFileSync(f).subarray(0, 4).toString(), '%PDF', `kasus ${n}`);
    assert.equal(halaman(f), 2, `kasus ${n}`);
  }
  const f = join(dir, 'emoji.pdf');
  await tulisLaporanPdf(d, { ...d.peserta[0], nama: 'Ani 😀 → Budi' }, {}, f);
  assert.equal(halaman(f), 2);
});

test('PDF laporan: banyak keputusan dengan teks panjang tetap 2 halaman', async () => {
  const d = data();
  const p = d.peserta[1];
  const panjang = 'Teks yang sangat panjang sekali untuk menguji pemotongan. '.repeat(8);
  const kep = Array.from({ length: 14 }, (_, i) => ({ ...p.keputusan[0], pesan: `x${i}`, judul: `Keputusan ${i + 1} ${panjang}`, jawaban: panjang, terbaik: panjang, tanggapan: panjang, tepat: false }));
  const f = join(mkdtempSync(join(tmpdir(), 'pdf-')), 'p.pdf');
  await tulisLaporanPdf(d, { ...p, keputusan: kep, akhir: { ...p.akhir, isi: panjang.repeat(4) } }, {}, f);
  assert.equal(halaman(f), 2);
});

test('XLSX rekap: empat sheet dan baris peserta', async () => {
  const d = data();
  const f = join(mkdtempSync(join(tmpdir(), 'xlsx-')), 'Rekap kelas.xlsx');
  await tulisRekapXlsx(d, f);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(f);
  assert.deepEqual(wb.worksheets.map((w) => w.name), ['Peserta', 'Jawaban per keputusan', 'Rata-rata per grup', 'Debrief']);
  const ws = wb.getWorksheet('Peserta')!;
  assert.equal(ws.getRow(1).getCell(2).value, 'Nama');
  assert.equal(ws.getRow(2).getCell(2).value, 'Peserta 1');
  assert.equal(ws.actualRowCount, 1 + d.peserta.length);
  const db = wb.getWorksheet('Debrief')!;
  assert.equal(db.getRow(2).getCell(1).value, '1. Mulai dari mana?');
});

test('arsip JSON: peserta dan skenario, tanpa email', async () => {
  const d = data();
  const f = join(mkdtempSync(join(tmpdir(), 'json-')), 'arsip.json');
  await tulisArsip(d, f);
  const teks = readFileSync(f, 'utf8');
  const j = JSON.parse(teks);
  assert.equal(j.peserta.length, 3);
  assert.equal(j.skenario.id, 'mini');
  assert.equal(/email/i.test(teks), false);
});

test('aturHalaman2: keputusan yang digambar muat di ruang; mode lega dipakai bila cukup', () => {
  const RUANG = 841.89 - 56 - 92;
  // Tinggi terburuk: 3 isian, masing-masing setinggi batas mode.
  const terburuk = (n: number) => (m: { fs: number; tinggiIsi: number }) => Array(n).fill(Math.max(30, 15 + 3 * (m.tinggiIsi + 1) + 6));
  for (const n of [10, 11, 14, 20]) {
    const a = aturHalaman2(terburuk(n), RUANG);
    const total = a.tinggi.slice(0, a.n).reduce((x, y) => x + y, 0) + (a.n < n ? 14 : 0);
    assert.ok(total <= RUANG, `${n}: ${total} > ${RUANG}`);
    assert.ok(a.n >= Math.min(n, 11), `${n}: hanya ${a.n}`);
  }
  assert.equal(aturHalaman2(() => Array(10).fill(50), RUANG).fs, 8.5);
  assert.equal(aturHalaman2(terburuk(10), RUANG).fs, 7.5);
});
