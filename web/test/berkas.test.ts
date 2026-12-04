import { test } from 'node:test';
import assert from 'node:assert/strict';
import { daftarBerkas, hurufKolom } from '../src/desktop/berkas.ts';
import type { Lampiran, PesanTampil } from '../src/tipe.ts';

test('hurufKolom: A..Z, AA.., ZZ, AAA', () => {
  assert.equal(hurufKolom(0), 'A');
  assert.equal(hurufKolom(25), 'Z');
  assert.equal(hurufKolom(26), 'AA');
  assert.equal(hurufKolom(27), 'AB');
  assert.equal(hurufKolom(701), 'ZZ');
  assert.equal(hurufKolom(702), 'AAA');
});

const L = (id: string) => ({ id, nama: `${id}.xlsx`, jenis: 'tabel', kolom: [], baris: [] }) as unknown as Lampiran;
const p = (id: string, kanal: 'email' | 'chat', status: PesanTampil['status'], munculDetik: number, dari: string, lampiran: Lampiran[]) =>
  ({ id, kanal, status, munculDetik, dari, judul: { id }, isi: { id: '' }, lampiran }) as PesanTampil;

test('daftarBerkas: lampiran dari pesan yang sudah dibuka, unik, urut pertama terlihat', () => {
  const pesan = [p('c1', 'chat', 'dijawab', 200, 'dimas', [L('A')]), p('e1', 'email', 'dibaca', 100, 'ratna', [L('A'), L('B')]), p('e2', 'email', 'baru', 50, 'sari', [L('C')])];
  const hasil = daftarBerkas(pesan);
  assert.deepEqual(hasil.map((b) => b.lampiran.id), ['A', 'B']);
  assert.deepEqual(hasil.map((b) => b.dari), ['ratna', 'ratna']);
  assert.deepEqual(hasil.map((b) => b.pesan), ['e1', 'e1']);
  assert.deepEqual(daftarBerkas([]), []);
});
