// Rekap kelas (Excel) untuk trainer: Peserta, Jawaban per keputusan, Rata-rata per grup, Debrief. Urut tablet, tanpa peringkat.
import ExcelJS from 'exceljs';
import { KOMPETENSI, NAMA_KOMPETENSI } from '@data-analytics/engine';
import type { DataEkspor } from './data.ts';

const NAMA_AKHIR = { hebat: 'Hebat', cukup: 'Cukup', perluBelajar: 'Perlu belajar' } as const;

function kepala(ws: ExcelJS.Worksheet) {
  const r = ws.getRow(1);
  r.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  r.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F5F8B' } };
  ws.views = [{ state: 'frozen', ySplit: 1 }];
}
const kolom = (ws: ExcelJS.Worksheet, k: [string, number][]) => (ws.columns = k.map(([header, width]) => ({ header, width })));

export async function tulisRekapXlsx(d: DataEkspor, file: string): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Briktru Play!';

  const w1 = wb.addWorksheet('Peserta');
  kolom(w1, [['Tablet', 8], ['Nama', 24], ['Grup', 12], ['Skor', 7], ['Skor maks', 10], ['Persen', 8], ['Bintang', 8], ...KOMPETENSI.map((k) => [`${NAMA_KOMPETENSI[k]} (%)`, 18] as [string, number]), ['Kepercayaan (%)', 15], ['Akhir', 14]]);
  for (const p of d.peserta) {
    const l = p.laporan;
    w1.addRow([p.tablet, p.nama, p.grup ?? '', l.skor, l.skorMaks, l.persen, l.bintang, ...KOMPETENSI.map((k) => Math.round(l.kompetensi[k].persen)), l.kepercayaan, NAMA_AKHIR[l.akhir]]);
  }
  kepala(w1);

  const w2 = wb.addWorksheet('Jawaban per keputusan');
  kolom(w2, [['Tablet', 8], ['Nama', 24], ...d.debrief.flatMap((k, i) => [[`${i + 1}. ${k.judul}`, 36], [`${i + 1}. Tepat?`, 9]] as [string, number][])]);
  for (const p of d.peserta) {
    w2.addRow([
      p.tablet,
      p.nama,
      ...d.debrief.flatMap((db) => {
        const k = p.keputusan.find((x) => x.pesan === db.pesan);
        return k ? [k.jawaban, k.tepat ? 'Ya' : 'Tidak'] : ['(tidak muncul)', ''];
      }),
    ]);
  }
  kepala(w2);

  const w3 = wb.addWorksheet('Rata-rata per grup');
  kolom(w3, [['Grup', 14], ['Jumlah', 8], ['Rata persen', 12], ...KOMPETENSI.map((k) => [`${NAMA_KOMPETENSI[k]} (%)`, 18] as [string, number])]);
  for (const g of d.grup) w3.addRow([g.grup, g.jumlah, g.rataPersen, ...KOMPETENSI.map((k) => g.kompetensi[k])]);
  w3.addRow(['Semua', d.peserta.length, d.rataPersen, ...KOMPETENSI.map((k) => d.rataKelas[k])]).font = { bold: true };
  kepala(w3);

  const w4 = wb.addWorksheet('Debrief');
  kolom(w4, [['Keputusan', 44], ['Jenis', 9], ['Ditampilkan', 11], ['A (%)', 7], ['B (%)', 7], ['C (%)', 7], ['D (%)', 7], ['Tepat (%)', 9], ['Jawaban terbaik', 48]]);
  for (const [i, db] of d.debrief.entries()) {
    const opsi = [0, 1, 2, 3].map((n) => db.opsi[n]?.persen ?? null);
    const terbaik = d.peserta.flatMap((p) => p.keputusan).find((k) => k.pesan === db.pesan)?.terbaik ?? '';
    const r = w4.addRow([`${i + 1}. ${db.judul}`, db.jenis, db.ditampilkan, ...opsi, db.persenTepat, terbaik]);
    const n = db.opsi.findIndex((o) => o.terbaik);
    if (n >= 0 && n < 4) r.getCell(4 + n).font = { bold: true, color: { argb: 'FF2B8A3E' } };
  }
  kepala(w4);

  await wb.xlsx.writeFile(file);
}
