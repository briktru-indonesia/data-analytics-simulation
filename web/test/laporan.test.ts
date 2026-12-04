import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baris4Kompetensi, teksJawaban } from '../src/layar/laporan.ts';
import type { Laporan } from '../src/tipe.ts';

const lap = {
  skor: 19, skorMaks: 32, persen: 59, bintang: 3, akhir: 'cukup', kepercayaan: 60, keputusan: [],
  kompetensi: {
    MI: { poin: 0, maks: 10, persen: 0 },
    ID: { poin: 10, maks: 10, persen: 100 },
    KV: { poin: 3, maks: 6, persen: 50 },
    RD: { poin: 6, maks: 6, persen: 100 },
  },
} as unknown as Laporan;

test('baris4Kompetensi berurutan RD, KV, ID, MI dengan nama Indonesia', () => {
  const b = baris4Kompetensi(lap);
  assert.deepEqual(b.map((x) => x.kode), ['RD', 'KV', 'ID', 'MI']);
  assert.deepEqual(b.map((x) => x.persen), [100, 50, 100, 0]);
  assert.deepEqual(b.map((x) => x.nama), ['Representasi Data', 'Kejelasan Visual', 'Interpretasi Data', 'Membangun Insight']);
  assert.deepEqual([b[1].poin, b[1].maks], [3, 6]);
});

test('teksJawaban', () => {
  assert.equal(teksJawaban({ angka: 4.3 }), '4,3');
  assert.equal(teksJawaban({ baris: [1, 2, 3] }), '3 baris ditandai');
  assert.equal(teksJawaban(undefined), 'Tidak dijawab');
  const pilih = { jenis: 'pilih' as const, pilihan: [{ id: 'a', teks: { id: 'A' } }, { id: 'b', teks: { id: 'B' } }] };
  assert.equal(teksJawaban({ pilihan: 'b' }, pilih), 'Pilihan B: B');
  const urut = { jenis: 'urutkan' as const, item: [{ id: 'x', teks: { id: 'Satu' } }, { id: 'y', teks: { id: 'Dua' } }] };
  assert.equal(teksJawaban({ urutan: ['y', 'x'] }, urut), 'Urutan: Dua → Satu');
});
