// Laporan PDF satu peserta: tepat 2 halaman A4, font standar (tanpa internet), tanpa peringkat.
// Tata letak mengikuti contoh yang disetujui pemilik (docs/superpowers/contoh/m5-mock-laporan.mts).

import { createWriteStream } from 'node:fs';
import PDFDocument from 'pdfkit';
import { KOMPETENSI, NAMA_KOMPETENSI } from '@data-analytics/engine';
import { tanggalId, teksPdf as t, type DataEkspor, type DataPeserta } from './data.ts';

export type Logo = { klien?: string; briktru?: string };

const AKSEN = '#1f5f8b', TEKS = '#1b2329', REDUP = '#5d6973', GARIS = '#d5dbe1', MUDA = '#e3eef6', ORANYE = '#e8590c', HIJAU = '#2b8a3e', BIRU_ABU = '#eef1f4';
const L = 48;

/** Data URL PNG/JPEG → Buffer; lainnya (SVG, http, rusak) → null (pakai teks). */
export function gambarLogo(v: string | undefined): Buffer | null {
  const m = v?.match(/^data:image\/(png|jpe?g);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!m) return null;
  const b = Buffer.from(m[2], 'base64');
  const png = b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  const jpg = b[0] === 0xff && b[1] === 0xd8;
  return png || jpg ? b : null;
}

type Doc = InstanceType<typeof PDFDocument>;

function bintang(doc: Doc, cx: number, cy: number, r: number, isi: boolean) {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  doc.polygon(...pts);
  if (isi) doc.fillColor('#f5c542').fill();
  else doc.lineWidth(1).strokeColor('#c9ced3').stroke();
}

function logo(doc: Doc, v: string | undefined, teksGanti: string, x: number, y: number, w: number, kanan: boolean) {
  const b = gambarLogo(v);
  if (b) {
    try {
      doc.image(b, x, y, kanan ? { fit: [w, 32], align: 'right', valign: 'center' } : { fit: [w, 32], valign: 'center' });
      return;
    } catch {
      /* gambar rusak: pakai teks */
    }
  }
  doc.font('Helvetica-Bold').fontSize(14).fillColor(kanan ? TEKS : AKSEN).text(t(teksGanti), x, y + 8, { width: w, align: kanan ? 'right' : 'left', lineBreak: false, ellipsis: true });
}

function kaki(doc: Doc, nama: string, hal: number) {
  const w = doc.page.width - 2 * L;
  doc.font('Helvetica').fontSize(8).fillColor(REDUP).text(t(`Briktru Play!: Data Analytics Simulation  ·  ${nama}  ·  Halaman ${hal} dari 2`), L, doc.page.height - 36, { width: w, align: 'center', lineBreak: false, ellipsis: true });
}

function halaman1(doc: Doc, d: DataEkspor, p: DataPeserta, lg: Logo) {
  const R = doc.page.width - L;
  const lebar = R - L;
  const l = p.laporan;
  logo(doc, lg.briktru, 'Briktru', L, 40, 160, false);
  logo(doc, lg.klien, d.skenario.perusahaan, R - 220, 40, 220, true);
  doc.moveTo(L, 82).lineTo(R, 82).strokeColor(GARIS).lineWidth(1).stroke();
  doc.font('Helvetica').fontSize(9).fillColor(REDUP).text('LAPORAN HASIL SIMULASI DATA ANALYTICS', L, 96, { characterSpacing: 1, lineBreak: false });
  doc.font('Helvetica-Bold').fontSize(22).fillColor(TEKS).text(t(p.nama), L, 110, { width: lebar, lineBreak: false, ellipsis: true });
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor(REDUP)
    .text(t(`${p.grup ?? 'Tanpa grup'}  ·  ${tanggalId(d.tanggal)}  ·  Skenario: ${d.skenario.judul}`), L, 138, { width: lebar, height: 26, ellipsis: true });

  const y0 = 172;
  doc.roundedRect(L, y0, lebar, 92, 8).fillColor(MUDA).fill();
  doc.font('Helvetica').fontSize(9).fillColor(REDUP).text('SKOR', L + 20, y0 + 16, { lineBreak: false });
  doc.font('Helvetica-Bold').fontSize(30).fillColor(AKSEN).text(`${l.persen}%`, L + 20, y0 + 30, { lineBreak: false });
  doc.font('Helvetica').fontSize(9).fillColor(REDUP).text(`${l.skor} dari ${l.skorMaks} poin`, L + 20, y0 + 66, { lineBreak: false });
  doc.font('Helvetica').fontSize(9).fillColor(REDUP).text('BINTANG', L + 170, y0 + 16, { lineBreak: false });
  for (let i = 0; i < 5; i++) bintang(doc, L + 182 + i * 26, y0 + 46, 10, i < l.bintang);
  doc.font('Helvetica').fontSize(9).fillColor(REDUP).text('KEPERCAYAAN PIMPINAN', L + 340, y0 + 16, { lineBreak: false });
  doc.font('Helvetica-Bold').fontSize(30).fillColor(TEKS).text(`${l.kepercayaan}%`, L + 340, y0 + 30, { lineBreak: false });

  let y = y0 + 120;
  doc.font('Helvetica-Bold').fontSize(13).fillColor(TEKS).text('Kompetensi', L, y, { lineBreak: false });
  doc.rect(R - 190, y + 3, 10, 8).fillColor(AKSEN).fill();
  doc.font('Helvetica').fontSize(8.5).fillColor(REDUP).text('Kamu', R - 176, y + 2, { lineBreak: false });
  doc.moveTo(R - 120, y + 2).lineTo(R - 120, y + 12).lineWidth(2).strokeColor(ORANYE).stroke();
  doc.font('Helvetica').fontSize(8.5).fillColor(REDUP).text('Rata-rata kelas', R - 112, y + 2, { lineBreak: false });
  y += 28;
  const lx = L + 130;
  const lw = lebar - 130 - 40;
  for (const k of KOMPETENSI) {
    const v = Math.round(l.kompetensi[k].persen);
    const r = d.rataKelas[k];
    doc.font('Helvetica').fontSize(10).fillColor(TEKS).text(NAMA_KOMPETENSI[k], L, y + 4, { width: 125, lineBreak: false });
    doc.roundedRect(lx, y, lw, 18, 3).fillColor(BIRU_ABU).fill();
    if (v > 0) doc.roundedRect(lx, y, Math.max(6, (lw * v) / 100), 18, 3).fillColor(AKSEN).fill();
    doc.moveTo(lx + (lw * r) / 100, y - 4).lineTo(lx + (lw * r) / 100, y + 22).lineWidth(2).strokeColor(ORANYE).stroke();
    doc.font('Helvetica-Bold').fontSize(10).fillColor(TEKS).text(`${v}%`, lx + lw + 8, y + 4, { lineBreak: false });
    y += 32;
  }
  doc.font('Helvetica').fontSize(8.5).fillColor(REDUP).text(`Garis oranye: rata-rata ${d.peserta.length} peserta di kelas ini.`, lx, y - 4, { lineBreak: false });

  y += 26;
  doc.font('Helvetica-Bold').fontSize(13).fillColor(TEKS).text('Akhir cerita', L, y, { lineBreak: false });
  y += 22;
  const yIsi = y;
  doc.font('Helvetica-Bold').fontSize(11).fillColor(TEKS).text(t(p.akhir.judul), L + 14, y, { width: lebar - 14, lineBreak: false, ellipsis: true });
  const batas = doc.page.height - 70;
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor(TEKS)
    .text(t(p.akhir.isi), L + 14, y + 18, { width: lebar - 14, lineGap: 2, height: Math.max(20, batas - 30 - (y + 18)), ellipsis: true });
  doc.font('Helvetica-Oblique').fontSize(9).fillColor(REDUP).text(t(`- ${p.akhir.dari}`), L + 14, Math.min(doc.y + 6, batas - 12), { width: lebar - 14, lineBreak: false, ellipsis: true });
  doc.rect(L, yIsi, 3, doc.y - yIsi).fillColor(AKSEN).fill();
  kaki(doc, p.nama, 1);
}

function halaman2(doc: Doc, p: DataPeserta) {
  const R = doc.page.width - L;
  const lebar = R - L;
  doc.font('Helvetica-Bold').fontSize(16).fillColor(TEKS).text('Pembahasan keputusan', L, 48, { lineBreak: false });
  doc
    .font('Helvetica')
    .fontSize(9.5)
    .fillColor(REDUP)
    .text(`${p.keputusan.filter((k) => k.tepat).length} dari ${p.keputusan.length} keputusan sudah tepat.`, L, 70, { lineBreak: false });
  let y = 92;
  const n = p.keputusan.length;
  const x = L + 24;
  const w = lebar - 24;
  const isian = (k: DataPeserta['keputusan'][number]) =>
    [['Jawabanmu', k.jawaban], ...(k.tepat ? [] : [['Jawaban terbaik', k.terbaik]]), ...(k.tanggapan ? [['Tanggapan', k.tanggapan]] : [])] as [string, string][];
  // Tinggi satu isian = tinggi teks sebenarnya, dibatasi tinggiIsi (sisanya elipsis).
  const tinggiIsian = (isi: string, m: ModeHal2) => Math.min(m.tinggiIsi, doc.font('Helvetica').fontSize(m.fs).heightOfString(t(isi), { width: w - 82 })) + 1;
  const tinggiItem = (k: DataPeserta['keputusan'][number], m: ModeHal2) => Math.max(30, 15 + isian(k).reduce((a, [, isi]) => a + tinggiIsian(isi, m), 0) + 6);
  const atur = aturHalaman2((m) => p.keputusan.map((k) => tinggiItem(k, m)), doc.page.height - 56 - y);
  for (const [i, k] of p.keputusan.entries()) {
    if (i >= atur.n) {
      doc.font('Helvetica-Oblique').fontSize(8.5).fillColor(REDUP).text(`... ${n - i} keputusan lain ada di Rekap kelas.`, x, y, { lineBreak: false });
      break;
    }
    const warna = k.tepat ? HIJAU : k.dijawab ? ORANYE : REDUP;
    doc.circle(L + 8, y + 7, 8).fillColor(warna).fill();
    doc.font('Helvetica-Bold').fontSize(8).fillColor('#ffffff').text(String(i + 1), L, y + 3.5, { width: 16, align: 'center', lineBreak: false });
    doc.font('Helvetica-Bold').fontSize(9.5).fillColor(TEKS).text(t(k.judul), x, y, { width: w - 80, lineBreak: false, ellipsis: true });
    doc
      .font('Helvetica-Bold')
      .fontSize(8)
      .fillColor(warna)
      .text(k.tepat ? 'TEPAT' : k.dijawab ? 'BELUM TEPAT' : 'TIDAK DIJAWAB', x, y + 1, { width: w, align: 'right', lineBreak: false });
    let yy = y + 15;
    for (const [lbl, isi] of isian(k)) {
      const h = tinggiIsian(isi, atur);
      doc.font('Helvetica-Bold').fontSize(atur.fs).fillColor(REDUP).text(lbl, x, yy, { width: 80, lineBreak: false });
      doc.font('Helvetica').fontSize(atur.fs).fillColor(TEKS).text(t(isi), x + 82, yy, { width: w - 82, height: atur.tinggiIsi, ellipsis: true });
      yy += h;
    }
    y += atur.tinggi[i];
    if (i < n - 1) doc.moveTo(x, y - 3).lineTo(R, y - 3).lineWidth(0.5).strokeColor(GARIS).stroke();
  }
  kaki(doc, p.nama, 2);
}

export type ModeHal2 = { fs: number; tinggiIsi: number };
/** Dua baris per isian (8,5 pt), lalu satu baris (7,5 pt). */
export const MODE_HAL2: ModeHal2[] = [
  { fs: 8.5, tinggiIsi: 8.5 * 2.6 },
  { fs: 7.5, tinggiIsi: 7.5 * 1.3 },
];
const BARIS_SISA = 14;

/**
 * Tata letak halaman 2: mode pertama yang membuat semua keputusan muat (tinggi tiap keputusan diukur per mode);
 * bila tetap tidak muat, mode terakhir dan hanya `n` keputusan pertama (sisa ruang untuk baris "... keputusan lain").
 */
export function aturHalaman2(ukur: (m: ModeHal2) => number[], ruang: number) {
  for (const m of MODE_HAL2) {
    const tinggi = ukur(m);
    if (tinggi.reduce((a, b) => a + b, 0) <= ruang) return { ...m, tinggi, n: tinggi.length };
  }
  const m = MODE_HAL2[MODE_HAL2.length - 1];
  const tinggi = ukur(m);
  let n = 0;
  for (let t = 0; n < tinggi.length && t + tinggi[n] + BARIS_SISA <= ruang; n++) t += tinggi[n];
  return { ...m, tinggi, n };
}

export async function tulisLaporanPdf(d: DataEkspor, p: DataPeserta, lg: Logo, file: string): Promise<void> {
  // Margin bawah 0: pdfkit tidak membuat halaman baru sendiri; semua teks dibatasi tinggi/elipsis.
  const doc = new PDFDocument({ size: 'A4', margins: { top: 48, left: L, right: L, bottom: 0 }, info: { Title: t(`Laporan - ${p.nama}`), Author: 'Briktru' } });
  const out = createWriteStream(file);
  const selesai = new Promise<void>((ok, gagal) => {
    out.on('finish', ok);
    out.on('error', gagal);
    doc.on('error', gagal);
  });
  doc.pipe(out);
  halaman1(doc, d, p, lg);
  doc.addPage();
  halaman2(doc, p);
  doc.end();
  await selesai;
}
