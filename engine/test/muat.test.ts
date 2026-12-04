import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { muatSkenario } from '../src/muat.ts';
import { GameError } from '../src/types.ts';
import { bacaFolder, FIXTURE, muatFixture } from './helpers.ts';

test('muat: teks polos menjadi { id }', () => {
  const s = muatFixture();
  assert.deepEqual(s.judul, { id: 'Skenario Mini untuk Tes' });
  assert.deepEqual(s.tokoh[0].jabatan, { id: 'Direktur' });
  assert.deepEqual(s.pesan[0].isi, { id: 'Apa yang harus kita jawab dulu?' });
  const i = s.pesan[0].interaksi;
  assert.ok(i && i.jenis === 'pilih');
  assert.deepEqual(i.pilihan[1].hasil.balasan, { id: 'Tepat.' });
  assert.deepEqual(s.debrief, [{ id: 'Jangan percaya dasbor mentah-mentah.' }]);
});

test('muat: CSV menjadi kolom + baris dengan angka bertipe number', () => {
  const l = muatFixture().lampiran.penjualan;
  assert.ok(l.jenis === 'tabel');
  assert.equal(l.id, 'penjualan');
  assert.deepEqual(l.kolom, ['wilayah', 'q2', 'q3']);
  assert.deepEqual(l.baris[0], ['Jawa Barat', 14.1, 12.9]);
  assert.deepEqual(l.baris[3], ['Total', 49.2, 47.1]);
});

test('muat: YAML rusak → GameError SKENARIO_RUSAK', () => {
  assert.throws(() => muatSkenario('id: [tidak tertutup', {}), (e: unknown) => e instanceof GameError && e.kode === 'SKENARIO_RUSAK');
});

test('muat: berkas CSV tidak ada → GameError SKENARIO_RUSAK', () => {
  const { yaml } = bacaFolder(join(FIXTURE, 'mini'));
  assert.throws(() => muatSkenario(yaml, {}), (e: unknown) => e instanceof GameError && e.kode === 'SKENARIO_RUSAK' && /penjualan\.csv/.test(e.message));
});
