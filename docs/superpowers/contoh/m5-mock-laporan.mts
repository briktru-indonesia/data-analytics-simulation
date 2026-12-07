// MOCK sekali pakai: contoh laporan PDF + rekap XLSX dari permainan Ritel tiruan.
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, createWriteStream } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const R = '/home/user/data-analytics-simulation';
const { SessionStore } = await import(R + '/packages/core/server/index.ts');
const { SesiGame } = await import(R + '/server/src/sesiGame.ts');
const { muatSkenarioDariFolder } = await import(R + '/server/src/skenario.ts');
const E = await import(R + '/engine/src/index.ts');
const OUT = process.argv[2];
mkdirSync(OUT, { recursive: true });

const sk = muatSkenarioDariFolder(R + '/skenario', 'ritel');
const store = new SessionStore(mkdtempSync(join(tmpdir(), 'mock-')));
const T0 = new Date(2026, 11, 7, 9, 0).getTime();
const s = SesiGame.buat(store, R + '/skenario', 'ritel', T0);
const pemain = [
  ['01', 'Rina Kartika', 'Tim A', 0.9], ['02', 'Dimas Pratama', 'Tim A', 0.6], ['03', 'Sari Wulandari', 'Tim B', 0.75],
  ['04', 'Agus Setiawan', 'Tim B', 0.4], ['05', 'Maya Lestari', 'Tim C', 0.85], ['06', 'Bayu Nugroho', 'Tim C', 0.5],
] as const;
for (const [tablet, nama, grup] of pemain) s.daftar({ tablet, nama, grup, mode: 'peserta' }, T0);
s.timer({ op: 'mulai' }, 'gm', T0);
let h = 7;
const acak = () => ((h = (h * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
function jawaban(i: any, baik: boolean) {
  switch (i.jenis) {
    case 'pilih': case 'grafik': {
      const t = E.hasilTerbaik(i); const lain = i.pilihan.filter((p: any) => p.hasil !== t);
      return { pilihan: (baik ? i.pilihan.find((p: any) => p.hasil === t) : lain[Math.floor(acak() * lain.length)]).id };
    }
    case 'angka': return { angka: baik ? i.benar : Math.round(i.benar * 1.4) };
    case 'tandai': return { baris: baik ? [...i.barisBenar] : [i.barisBenar[0], i.barisBenar[0] + 1] };
    case 'urutkan': return { urutan: baik ? [...i.urutanBenar] : [...i.urutanBenar].reverse() };
  }
}
const urut = [...sk.pesan].filter((p: any) => p.interaksi).sort((a: any, b: any) => a.menit - b.menit);
for (const p of urut as any[]) for (const [tablet, , , q] of pemain) {
  const t = T0 + (p.menit * 60 + 45 + Math.floor(acak() * 60)) * 1000;
  try { s.baca(tablet, p.id, t); s.jawab(tablet, p.id, jawaban(p.interaksi, acak() < q), t + 1000); } catch {}
}
const AKHIR = T0 + 29 * 60_000;
s.timer({ op: 'akhiri' }, 'gm', AKHIR);

// ---------- data
const HURUF = 'ABCDEFGH';
const pesanMap = new Map(sk.pesan.map((p: any) => [p.id, p]));
function uraian(i: any, j: any) {
  if (!j) return 'Tidak dijawab';
  if ('pilihan' in j) { const n = i.pilihan.findIndex((p: any) => p.id === j.pilihan); return n >= 0 ? `${HURUF[n]}. ${i.pilihan[n].teks.id}` : `Pilihan ${j.pilihan}`; }
  if ('angka' in j) return String(j.angka).replace('.', ',');
  if ('baris' in j) return `Baris ${j.baris.map((b: number) => b + 1).join(', ')}`;
  return j.urutan.map((id: string) => i.item.find((x: any) => x.id === id)?.teks.id ?? id).join(' → ');
}
const terbaikTeks = (i: any) => (i.jenis === 'pilih' || i.jenis === 'grafik') ? (() => { const t = E.hasilTerbaik(i); const n = i.pilihan.findIndex((p: any) => p.hasil === t); return `${HURUF[n]}. ${i.pilihan[n].teks.id}`; })() : E.uraianTerbaik(i);
const rata = s.rataKompetensi(AKHIR);
const peserta = s.barisPeserta(AKHIR).map((b: any) => {
  const l = s.laporan(b.tablet, AKHIR);
  return { ...b, l, akhir: s.akhirCerita(b.tablet, AKHIR), kep: l.keputusan.map((k: any) => { const p: any = pesanMap.get(k.pesan); return { judul: p.judul.id, jawaban: uraian(p.interaksi, k.jawaban), terbaik: terbaikTeks(p.interaksi), alasan: k.hasil?.balasan?.id ?? null, tepat: !!k.hasil?.terbaik, dijawab: !!k.jawaban, p, k }; }) };
});
const perusahaan = sk.judul.id.split(':')[0].trim();

// ---------- PDF
const teksPdf = (x: string) => x.replace(/→/g, '->').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[—–−]/g, '-').replace(/×/g, 'x').replace(/≈/g, '~').replace(/…/g, '...').replace(/★/g, '*').replace(/[^\x00-\xff€]/gu, '?');
const AKSEN = '#1f5f8b', TEKS = '#1b2329', REDUP = '#5d6973', GARIS = '#d5dbe1', MUDA = '#e3eef6', ORANYE = '#e8590c', HIJAU = '#2b8a3e';
const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const tgl = (d: Date) => `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
const logoBriktru = readFileSync(process.argv[3]);
function bintang(doc: any, cx: number, cy: number, r: number, isi: boolean) {
  const pts: number[][] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const rr = i % 2 ? r * 0.45 : r; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
  doc.polygon(...pts); isi ? doc.fillColor('#f5c542').fill() : doc.lineWidth(1).strokeColor('#c9ced3').stroke();
}
async function pdf(p: any, file: string) {
  const doc = new PDFDocument({ size: 'A4', margin: 48, info: { Title: `Laporan - ${p.nama}` } });
  const st = createWriteStream(file); doc.pipe(st);
  const W = doc.page.width, L = 48, Rk = W - 48, lebar = Rk - L;
  const t = (x: string) => teksPdf(x);
  // kepala
  doc.image(logoBriktru, L, 40, { height: 30 });
  doc.font('Helvetica-Bold').fontSize(14).fillColor(TEKS).text(t(perusahaan), L, 48, { width: lebar, align: 'right' });
  doc.moveTo(L, 82).lineTo(Rk, 82).strokeColor(GARIS).lineWidth(1).stroke();
  doc.font('Helvetica').fontSize(9).fillColor(REDUP).text('LAPORAN HASIL SIMULASI DATA ANALYTICS', L, 96, { characterSpacing: 1 });
  doc.font('Helvetica-Bold').fontSize(22).fillColor(TEKS).text(t(p.nama), L, 110);
  doc.font('Helvetica').fontSize(10).fillColor(REDUP).text(t(`${p.grup ?? 'Tanpa grup'}  ·  ${tgl(new Date(T0))}  ·  Skenario: ${sk.judul.id}`), L, 138, { width: lebar });
  // kartu skor
  const y0 = 172;
  doc.roundedRect(L, y0, lebar, 92, 8).fillColor(MUDA).fill();
  doc.font('Helvetica').fontSize(9).fillColor(REDUP).text('SKOR', L + 20, y0 + 16);
  doc.font('Helvetica-Bold').fontSize(30).fillColor(AKSEN).text(`${p.l.persen}%`, L + 20, y0 + 30);
  doc.font('Helvetica').fontSize(9).fillColor(REDUP).text(`${p.l.skor} dari ${p.l.skorMaks} poin`, L + 20, y0 + 66);
  doc.font('Helvetica').fontSize(9).fillColor(REDUP).text('BINTANG', L + 170, y0 + 16);
  for (let i = 0; i < 5; i++) bintang(doc, L + 182 + i * 26, y0 + 46, 10, i < p.l.bintang);
  doc.font('Helvetica').fontSize(9).fillColor(REDUP).text('KEPERCAYAAN PIMPINAN', L + 340, y0 + 16);
  doc.font('Helvetica-Bold').fontSize(30).fillColor(TEKS).text(`${p.l.kepercayaan}%`, L + 340, y0 + 30);
  // grafik kompetensi
  let y = y0 + 120;
  doc.font('Helvetica-Bold').fontSize(13).fillColor(TEKS).text('Kompetensi', L, y);
  doc.rect(Rk - 190, y + 3, 10, 8).fillColor(AKSEN).fill(); doc.font('Helvetica').fontSize(8.5).fillColor(REDUP).text('Kamu', Rk - 176, y + 2);
  doc.moveTo(Rk - 120, y + 2).lineTo(Rk - 120, y + 12).lineWidth(2).strokeColor(ORANYE).stroke(); doc.text('Rata-rata kelas', Rk - 112, y + 2);
  y += 28;
  const lx = L + 130, lw = lebar - 130 - 40;
  for (const kode of E.KOMPETENSI) {
    const v = p.l.kompetensi[kode].persen, r = rata[kode];
    doc.font('Helvetica').fontSize(10).fillColor(TEKS).text(E.NAMA_KOMPETENSI[kode], L, y + 4, { width: 125 });
    doc.roundedRect(lx, y, lw, 18, 3).fillColor('#eef1f4').fill();
    if (v > 0) doc.roundedRect(lx, y, Math.max(6, lw * v / 100), 18, 3).fillColor(AKSEN).fill();
    doc.moveTo(lx + lw * r / 100, y - 4).lineTo(lx + lw * r / 100, y + 22).lineWidth(2).strokeColor(ORANYE).stroke();
    doc.font('Helvetica-Bold').fontSize(10).fillColor(TEKS).text(`${v}%`, lx + lw + 8, y + 4);
    y += 32;
  }
  doc.font('Helvetica').fontSize(8.5).fillColor(REDUP).text(`Garis oranye: rata-rata ${peserta.length} peserta di kelas ini.`, lx, y - 4);
  // akhir cerita
  y += 26;
  doc.font('Helvetica-Bold').fontSize(13).fillColor(TEKS).text('Akhir cerita', L, y);
  y += 22;
  doc.rect(L, y, 3, 1).fill(); const yIsi = y;
  doc.font('Helvetica-Bold').fontSize(11).fillColor(TEKS).text(t(p.akhir.judul), L + 14, y, { width: lebar - 14 });
  doc.font('Helvetica').fontSize(10).fillColor(TEKS).text(t(p.akhir.isi), L + 14, doc.y + 4, { width: lebar - 14, lineGap: 2, height: 230, ellipsis: true });
  doc.font('Helvetica-Oblique').fontSize(9).fillColor(REDUP).text(t(`— ${p.akhir.dari.nama}, ${p.akhir.dari.jabatan.id}`), L + 14, doc.y + 6);
  doc.rect(L, yIsi, 3, doc.y - yIsi).fillColor(AKSEN).fill();
  kaki(doc, 1);
  // halaman 2
  doc.addPage();
  doc.font('Helvetica-Bold').fontSize(16).fillColor(TEKS).text('Pembahasan keputusan', L, 48);
  doc.font('Helvetica').fontSize(9.5).fillColor(REDUP).text(t(`${p.kep.filter((k: any) => k.tepat).length} dari ${p.kep.length} keputusan sudah tepat.`), L, 70);
  y = 92;
  const n = p.kep.length, ruang = (doc.page.height - 70 - y) / n;
  const fs = ruang < 58 ? 7.5 : 8.5;
  p.kep.forEach((k: any, i: number) => {
    const warna = k.tepat ? HIJAU : k.dijawab ? ORANYE : REDUP;
    doc.circle(L + 8, y + 7, 8).fillColor(warna).fill();
    doc.font('Helvetica-Bold').fontSize(8).fillColor('#fff').text(String(i + 1), L, y + 3.5, { width: 16, align: 'center' });
    const x = L + 24, w = lebar - 24;
    doc.font('Helvetica-Bold').fontSize(9.5).fillColor(TEKS).text(t(k.judul), x, y, { width: w - 70, lineBreak: false, ellipsis: true });
    doc.font('Helvetica-Bold').fontSize(8).fillColor(warna).text(k.tepat ? 'TEPAT' : k.dijawab ? 'BELUM TEPAT' : 'TIDAK DIJAWAB', x, y + 1, { width: w, align: 'right' });
    const baris = (lbl: string, isi: string, yy: number) => { doc.font('Helvetica-Bold').fontSize(fs).fillColor(REDUP).text(lbl, x, yy, { width: 80 }); doc.font('Helvetica').fontSize(fs).fillColor(TEKS).text(t(isi), x + 82, yy, { width: w - 82, height: fs * 2.6, ellipsis: true }); return doc.y + 1; };
    let yy = baris('Jawabanmu', k.jawaban, y + 15);
    if (!k.tepat) yy = baris('Jawaban terbaik', k.terbaik, yy);
    if (k.alasan) yy = baris('Tanggapan', k.alasan, yy);
    y = Math.max(yy + 6, y + 30);
    if (i < n - 1) { doc.moveTo(x, y - 3).lineTo(Rk, y - 3).lineWidth(0.5).strokeColor(GARIS).stroke(); }
  });
  kaki(doc, 2);
  doc.end();
  await new Promise((r) => st.on('finish', r));
  function kaki(d: any, hal: number) { d.page.margins.bottom = 0; d.font('Helvetica').fontSize(8).fillColor(REDUP).text(t(`Briktru Play!: Data Analytics Simulation  ·  ${p.nama}  ·  Halaman ${hal} dari 2`), L, d.page.height - 36, { width: lebar, align: 'center', lineBreak: false }); }
}
for (const p of peserta) await pdf(p, join(OUT, `Laporan - ${p.nama}.pdf`));

// ---------- XLSX
const wb = new ExcelJS.Workbook();
const judul = (ws: any) => { ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }; ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F5F8B' } }; ws.views = [{ state: 'frozen', ySplit: 1 }]; };
const w1 = wb.addWorksheet('Peserta');
w1.columns = [['Tablet',8],['Nama',22],['Grup',10],['Skor',7],['Skor maks',10],['Persen',8],['Bintang',8],...E.KOMPETENSI.map((k: string) => [E.NAMA_KOMPETENSI[k] + ' (%)', 16]),['Kepercayaan (%)',15],['Akhir',14]].map(([header,width]: any) => ({ header, width }));
for (const p of peserta) w1.addRow([p.tablet, p.nama, p.grup, p.l.skor, p.l.skorMaks, p.l.persen, p.l.bintang, ...E.KOMPETENSI.map((k: string) => p.l.kompetensi[k].persen), p.l.kepercayaan, { hebat: 'Hebat', cukup: 'Cukup', perluBelajar: 'Perlu belajar' }[p.l.akhir as string]]);
judul(w1);
const w2 = wb.addWorksheet('Jawaban per keputusan');
const kepList = peserta[0].kep;
w2.columns = [{ header: 'Tablet', width: 8 }, { header: 'Nama', width: 22 }, ...kepList.flatMap((k: any, i: number) => [{ header: `${i + 1}. ${k.judul}`, width: 34 }, { header: `${i + 1}. Tepat?`, width: 9 }])];
for (const p of peserta) w2.addRow([p.tablet, p.nama, ...p.kep.flatMap((k: any) => [k.jawaban, k.tepat ? 'Ya' : 'Tidak'])]);
judul(w2);
const w3 = wb.addWorksheet('Rata-rata per grup');
w3.columns = [['Grup',12],['Jumlah',8],['Rata persen',12],...E.KOMPETENSI.map((k: string) => [E.NAMA_KOMPETENSI[k] + ' (%)', 16])].map(([header,width]: any) => ({ header, width }));
const grup = [...new Set(peserta.map((p: any) => p.grup))];
const avg = (a: number[]) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
for (const g of grup) { const ps = peserta.filter((p: any) => p.grup === g); w3.addRow([g, ps.length, avg(ps.map((p: any) => p.l.persen)), ...E.KOMPETENSI.map((k: string) => avg(ps.map((p: any) => p.l.kompetensi[k].persen)))]); }
w3.addRow(['Semua', peserta.length, avg(peserta.map((p: any) => p.l.persen)), ...E.KOMPETENSI.map((k: string) => rata[k])]).font = { bold: true };
judul(w3);
const w4 = wb.addWorksheet('Debrief');
w4.columns = [['Keputusan',44],['Jenis',9],['Ditampilkan',11],['A (%)',7],['B (%)',7],['C (%)',7],['D (%)',7],['Tepat (%)',9],['Jawaban terbaik',40]].map(([header,width]: any) => ({ header, width }));
kepList.forEach((k0: any, idx: number) => {
  const rows = peserta.map((p: any) => p.kep.find((k: any) => k.p.id === k0.p.id)).filter(Boolean);
  const i = k0.p.interaksi; const pil = i.jenis === 'pilih' || i.jenis === 'grafik';
  const opsi = [0,1,2,3].map((n) => pil && i.pilihan[n] ? Math.round(100 * rows.filter((r: any) => r.k.jawaban?.pilihan === i.pilihan[n].id).length / rows.length) : null);
  const row = w4.addRow([`${idx + 1}. ${k0.judul}`, i.jenis, rows.length, ...opsi, Math.round(100 * rows.filter((r: any) => r.tepat).length / rows.length), k0.terbaik]);
  if (pil) { const b = i.pilihan.findIndex((p: any) => p.hasil === E.hasilTerbaik(i)); row.getCell(4 + b).font = { bold: true, color: { argb: 'FF2B8A3E' } }; }
});
judul(w4);
await wb.xlsx.writeFile(join(OUT, 'Rekap kelas.xlsx'));
writeFileSync(join(OUT, 'arsip.json'), JSON.stringify({ sesi: s.id, skenario: sk.id, tanggal: new Date(T0).toISOString(), peserta: peserta.map((p: any) => ({ tablet: p.tablet, nama: p.nama, grup: p.grup, laporan: p.l })) }, null, 2));
console.log(peserta.map((p: any) => `${p.tablet} ${p.nama} ${p.l.persen}% ★${p.l.bintang} kep=${p.kep.length}`).join('\n'));
