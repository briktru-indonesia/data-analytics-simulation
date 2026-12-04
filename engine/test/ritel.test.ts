// Skenario Ritel (skenario/ritel): pemeriksaan isi, konsistensi angka, dan main terbaik/terburuk.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { cekSkenario } from '../src/cek.ts';
import { muatSkenario } from '../src/muat.ts';
import { Permainan } from '../src/permainan.ts';
import { hasilTerbaik, keputusanUtama, poinMaks, totalPoin } from '../src/struktur.ts';
import { KOMPETENSI, type Interaksi, type Jawaban, type Kompetensi, type Lampiran, type Skenario } from '../src/types.ts';
import { bacaFolder } from './helpers.ts';

const DIR = fileURLToPath(new URL('../../skenario/ritel', import.meta.url));
const muat = (): Skenario => {
  const { yaml, csv } = bacaFolder(DIR);
  return muatSkenario(yaml, csv);
};
const tabel = (s: Skenario, id: string) => {
  const l = s.lampiran[id] as Extract<Lampiran, { jenis: 'tabel' }>;
  assert.equal(l?.jenis, 'tabel', `lampiran ${id}`);
  return l;
};
const sel = (l: Extract<Lampiran, { jenis: 'tabel' }>, baris: number, kolom: string) => l.baris[baris][l.kolom.indexOf(kolom)] as number;

test('ritel lulus pemeriksaan', () => assert.deepEqual(cekSkenario(muat()), []));

test('10 keputusan, durasi 30, tanpa batas waktu', () => {
  const s = muat();
  assert.equal(keputusanUtama(s).length, 10);
  assert.equal(s.durasiMenit, 30);
  assert.ok(s.pesan.every((p) => p.batasMenit == null && !p.lewatBatas));
});

test('kompetensi utama RD2 KV2 ID3 MI3 dan poin maksimum 32', () => {
  const s = muat();
  const utama: Record<Kompetensi, number> = { RD: 0, KV: 0, ID: 0, MI: 0 };
  const maks: Record<Kompetensi, number> = { RD: 0, KV: 0, ID: 0, MI: 0 };
  for (const p of keputusanUtama(s)) {
    const poin = poinMaks(p.interaksi!);
    for (const k of KOMPETENSI) {
      if (poin[k] === 3) utama[k]++;
      maks[k] += poin[k] ?? 0;
    }
  }
  assert.deepEqual(utama, { RD: 2, KV: 2, ID: 3, MI: 3 });
  assert.deepEqual(maks, { RD: 6, KV: 6, ID: 10, MI: 10 });
});

test('angka data konsisten', () => {
  const s = muat();
  const w = tabel(s, 'wilayah');
  const total = w.baris.findIndex((b) => b[0] === 'Total');
  assert.equal(total, 4);
  for (const k of ['q2', 'q3_dasbor', 'q3_koreksi']) {
    const jumlah = [0, 1, 2, 3].reduce((a, i) => a + sel(w, i, k), 0);
    assert.ok(Math.abs(jumlah - sel(w, total, k)) <= 0.05, `${k}: ${jumlah} vs ${sel(w, total, k)}`);
  }
  assert.deepEqual([sel(w, total, 'q2'), sel(w, total, 'q3_dasbor'), sel(w, total, 'q3_koreksi')], [49.2, 45.3, 47.1]);
  const turun = ((sel(w, total, 'q2') - sel(w, total, 'q3_koreksi')) / sel(w, total, 'q2')) * 100;
  assert.equal(Math.round(turun * 10) / 10, 4.3);

  const pj = tabel(s, 'penjualan');
  assert.equal(pj.baris.length, 20);
  assert.equal(pj.baris.filter((b) => b[pj.kolom.indexOf('september')] === 0).length, 3);
  const kunci = pj.baris.map((b) => JSON.stringify(b));
  assert.equal(kunci.filter((k, i) => kunci.indexOf(k) !== i).length, 2);
});

/** Jawaban terbaik / terburuk untuk satu interaksi. */
function jawaban(i: Interaksi, terbaik: boolean, s: Skenario): Jawaban {
  switch (i.jenis) {
    case 'pilih':
    case 'grafik': {
      const h = terbaik ? hasilTerbaik(i) : i.pilihan.map((p) => p.hasil).find((h) => totalPoin(h) === 0)!;
      return { pilihan: i.pilihan.find((p) => p.hasil === h)!.id };
    }
    case 'angka':
      return { angka: terbaik ? i.benar : 8 };
    case 'tandai': {
      if (terbaik) return { baris: [...i.barisBenar] };
      const n = tabel(s, i.lampiran).baris.length;
      return { baris: [[...Array(n).keys()].find((b) => !i.barisBenar.includes(b))!] };
    }
    case 'urutkan':
      return { urutan: terbaik ? [...i.urutanBenar] : [...i.urutanBenar].reverse() };
  }
}

function main(terbaik: boolean) {
  const s = muat();
  const g = new Permainan(s);
  for (const p of [...keputusanUtama(s)].sort((a, b) => a.menit - b.menit)) g.jawab(p.id, jawaban(p.interaksi!, terbaik, s), p.menit * 60 + 30);
  return g.laporan(1800);
}

test('main terbaik → hebat, bintang 5', () => {
  const l = main(true);
  assert.equal(l.akhir, 'hebat');
  assert.equal(l.persen, 100);
  assert.equal(l.bintang, 5);
});

test('main terburuk → perluBelajar', () => {
  const l = main(false);
  assert.equal(l.akhir, 'perluBelajar');
  assert.ok(l.kepercayaan >= 0);
});
