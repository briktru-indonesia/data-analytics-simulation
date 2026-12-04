import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isiFolder, jamKantor, jamTaskbar, lencana, TANGGAL_KANTOR } from '../src/desktop/desktop.ts';
import type { PesanTampil } from '../src/tipe.ts';

const p = (id: string, kanal: 'email' | 'chat', status: PesanTampil['status']) =>
  ({ id, kanal, status, munculDetik: 0, dari: 'x', judul: { id }, isi: { id: '' } }) as PesanTampil;
const daftar = [p('e1', 'email', 'baru'), p('e2', 'email', 'dibaca'), p('c1', 'chat', 'baru'), p('c2', 'chat', 'dibaca'), p('c3', 'chat', 'dijawab')];

test('isiFolder: Kotak Masuk = email; Percakapan = chat yang sudah dimulai', () => {
  assert.deepEqual(isiFolder(daftar, 'masuk').map((x) => x.id), ['e1', 'e2']);
  assert.deepEqual(isiFolder(daftar, 'percakapan').map((x) => x.id), ['c2', 'c3']);
  assert.deepEqual(isiFolder([], 'masuk'), []);
});

test('lencana: email baru dan chat masuk yang belum dibuka', () => {
  assert.deepEqual(lencana(daftar), { surat: 1, chat: 1 });
  assert.deepEqual(lencana([p('e', 'email', 'dibaca'), p('c', 'chat', 'dijawab')]), { surat: 0, chat: 0 });
});

test('jamTaskbar: sisa waktu, merah ≤ 5 menit, Dijeda', () => {
  assert.deepEqual(jamTaskbar(301, false), { teks: '05:01', kritis: false });
  assert.deepEqual(jamTaskbar(300, false), { teks: '05:00', kritis: true });
  assert.deepEqual(jamTaskbar(10, true), { teks: 'Dijeda', kritis: false });
});

test('jamKantor: 30 menit permainan = 08.00–17.00', () => {
  assert.equal(jamKantor(0, 1800), '08.00');
  assert.equal(jamKantor(900, 1800), '12.30');
  assert.equal(jamKantor(1800, 1800), '17.00');
  assert.equal(jamKantor(2400, 1800), '17.00');
  assert.equal(jamKantor(-5, 1800), '08.00');
  assert.equal(jamKantor(1, 1800), '08.00');
  assert.equal(jamKantor(10, 1800), '08.03');
  assert.equal(jamKantor(0, 0), '08.00');
  assert.equal(TANGGAL_KANTOR, 'Senin, 12 Oktober');
});
