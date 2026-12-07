import { test } from 'node:test';
import assert from 'node:assert/strict';
import { berkasLaporan, bangunDataEkspor, namaBerkas, namaFolderEkspor, tanggalId, teksPdf, type DataPeserta } from '../src/ekspor/data.ts';
import { sesiSelesai, T_SELESAI } from './helpers.ts';

test('bangunDataEkspor: peserta urut tablet, tanpa jawaban, grup, rata, debrief', () => {
  const s = sesiSelesai();
  const d = bangunDataEkspor(s, T_SELESAI);
  assert.deepEqual(d.peserta.map((p) => p.tablet), ['01', '02', '03']);
  assert.equal(d.skenario.id, 'mini');
  assert.equal(d.skenario.perusahaan, 'Skenario Mini untuk Tes');
  const p1 = d.peserta[0].keputusan.find((k) => k.pesan === 'p1')!;
  assert.equal(p1.jawaban, 'B. Cek angkanya dulu');
  assert.equal(p1.tepat, true);
  assert.equal(p1.tanggapan, 'Tepat.');
  assert.equal(p1.judul, 'Mulai dari mana?');
  assert.equal(p1.terbaik, 'B. Cek angkanya dulu');
  const p2 = d.peserta[1].keputusan.find((k) => k.pesan === 'p1')!;
  assert.equal(p2.tepat, false);
  assert.equal(p2.tanggapan, null);
  for (const k of d.peserta[2].keputusan) {
    assert.equal(k.jawaban, 'Tidak dijawab');
    assert.equal(k.dijawab, false);
  }
  assert.deepEqual(d.grup.map((g) => [g.grup, g.jumlah]), [['A', 2], ['(tanpa grup)', 1]]);
  assert.equal(d.rataPersen, Math.round(d.peserta.reduce((a, p) => a + p.laporan.persen, 0) / 3));
  const db = d.debrief.find((x) => x.pesan === 'p1')!;
  assert.equal(db.ditampilkan, 3);
  assert.deepEqual(db.opsi.map((o) => [o.huruf, o.persen, o.terbaik]), [['A', 33], ['B', 33], ['C', 0]].map(([h, p], i) => [h, p, i === 1]));
  assert.equal(db.persenTepat, 33);
  s.close();
});

test('teksPdf mengganti karakter di luar WinAnsi', () => {
  assert.equal(teksPdf('A → B ★ “x” — y − z × 2 … 😀'), 'A -> B * "x" - y - z x 2 ... ?');
  assert.equal(teksPdf('Café'), 'Café');
});

test('namaBerkas aman untuk Windows', () => {
  assert.equal(namaBerkas('Budi/Ani: "A" '), 'Budi-Ani- -A-');
  assert.equal(namaBerkas('  ..'), 'Tanpa nama');
  assert.equal(namaBerkas('x'.repeat(200)).length, 80);
});

test('namaFolderEkspor dan tanggalId', () => {
  assert.equal(namaFolderEkspor(new Date(2026, 11, 7, 9, 30), 'Sentosa Mart'), '2026-12-07 0930 Sentosa Mart');
  assert.equal(tanggalId(new Date(2026, 11, 7)), '7 Desember 2026');
});

test('berkasLaporan: nama kembar diberi nomor tablet', () => {
  const p = (tablet: string, nama: string) => ({ tablet, nama }) as DataPeserta;
  const m = berkasLaporan([p('01', 'Ani'), p('02', 'Ani'), p('03', 'Budi')]);
  assert.equal(m.get('01'), 'Laporan - Ani (Tablet 01).pdf');
  assert.equal(m.get('02'), 'Laporan - Ani (Tablet 02).pdf');
  assert.equal(m.get('03'), 'Laporan - Budi.pdf');
});
