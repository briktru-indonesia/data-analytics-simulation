import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cekSkenario } from '../src/cek.ts';
import type { Skenario } from '../src/types.ts';
import { muatFixture } from './helpers.ts';

const ubah = (f: (s: Skenario) => void): string[] => {
  const s = structuredClone(muatFixture());
  f(s);
  return cekSkenario(s);
};
const pesan = (s: Skenario, id: string) => s.pesan.find((p) => p.id === id)!;
/** Tepat satu masalah, dan masalah itu menyebut kata kunci. */
const satu = (m: string[], kunci: string) => {
  assert.equal(m.length, 1, m.join('\n'));
  assert.ok(m[0].includes(kunci), m[0]);
};

test('cek: fixture mini lulus', () => assert.deepEqual(cekSkenario(muatFixture()), []));

test('cek: tokoh pengirim tidak ada', () => satu(ubah((s) => (pesan(s, 'p2').dari = 'hantu')), 'p2'));
test('cek: lampiran tidak ada', () => satu(ubah((s) => (pesan(s, 'p2').lampiran = ['hilang'])), 'p2'));
test('cek: susulan tidak ada', () =>
  satu(ubah((s) => { const i = pesan(s, 'p6').interaksi!; if (i.jenis === 'pilih') i.pilihan[0].hasil.susulan = ['p99']; }), 'p6'));
test('cek: syarat menunjuk pesan tidak ada', () => satu(ubah((s) => (pesan(s, 'p9').syarat = { pesan: 'p77', pilihan: ['A'] })), 'p9'));
test('cek: menit melebihi durasi', () => satu(ubah((s) => (pesan(s, 'p10').menit = 31)), 'p10'));
test('cek: menit + batas melebihi durasi', () => satu(ubah((s) => (pesan(s, 'p3').batasMenit = 26)), 'p3'));
test('cek: kompetensi dengan < 2 keputusan', () =>
  satu(ubah((s) => { const i = pesan(s, 'p10').interaksi!; if (i.jenis === 'grafik') i.pilihan.forEach((p) => (p.hasil.poin = { MI: p.hasil.poin.RD ?? 0 })); }), 'RD'));
test('cek: tidak ada tepat satu pilihan terbaik', () =>
  satu(ubah((s) => { const i = pesan(s, 'p7').interaksi!; if (i.jenis === 'pilih') i.pilihan[1].hasil.poin = { KV: 3 }; }), 'p7'));
test('cek: jawaban angka tidak cocok dengan data lampiran', () =>
  satu(ubah((s) => { const i = pesan(s, 'p2').interaksi!; if (i.jenis === 'angka') i.benar = 8; }), 'p2'));
test('cek: baris tandai di luar lampiran', () =>
  satu(ubah((s) => { const i = pesan(s, 'p4').interaksi!; if (i.jenis === 'tandai') i.barisBenar = [1, 9]; }), 'p4'));
test('cek: urutanBenar bukan permutasi item', () =>
  satu(ubah((s) => { const i = pesan(s, 'p5').interaksi!; if (i.jenis === 'urutkan') i.urutanBenar = ['a', 'a', 'b', 'c']; }), 'p5'));
test('cek: id pesan ganda', () => satu(ubah((s) => (pesan(s, 'p10').id = 'p7')), 'p7'));

const grafikP3 = (s: Skenario) => {
  const i = pesan(s, 'p3').interaksi!;
  if (i.jenis !== 'grafik') throw new Error('fixture');
  return i.pilihan[0];
};
test('cek: grafik pilihan dengan data tidak sesuai tipe ditolak', () => {
  const m = ubah((s) => (grafikP3(s).grafik = { tipe: 'garis', data: [1, 2, 3] }));
  satu(m, 'Pesan p3');
  assert.ok(m[0].includes('data grafik'), m[0]);
});
test('cek: grafik lampiran diperiksa juga', () =>
  satu(
    ubah((s) => (s.lampiran.kue = { id: 'kue', nama: 'kue.png', jenis: 'grafik', spek: { tipe: 'pie', data: { label: ['a', 'b', 'c'], nilai: [1, 2] } } })),
    'jumlah label dan nilai',
  ));
test('cek: tipe grafik yang belum bisa digambar ditolak', () =>
  satu(ubah((s) => (grafikP3(s).grafik = { tipe: 'peta', data: { label: ['a'], seri: [] } })), 'belum bisa digambar'));
