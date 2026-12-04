import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mmss, paramHash, paramQuery, sisaSekarang } from '../src/format.ts';

test('mmss', () => {
  assert.equal(mmss(1805), '30:05');
  assert.equal(mmss(0), '00:00');
  assert.equal(mmss(-3), '00:00');
  assert.equal(mmss(59.4), '00:59');
});

test('sisaSekarang turun hanya saat jalan', () => {
  assert.equal(sisaSekarang({ status: 'jalan', sisaDetik: 100, durasiDetik: 1800 }, 0, 5000), 95);
  assert.equal(sisaSekarang({ status: 'jeda', sisaDetik: 100, durasiDetik: 1800 }, 0, 5000), 100);
  assert.equal(sisaSekarang({ status: 'jalan', sisaDetik: 3, durasiDetik: 1800 }, 0, 9000), 0);
  assert.equal(sisaSekarang(null, 0, 0), 0);
});

test('paramQuery hanya query; paramHash hanya hash (logo, khusus trainer)', () => {
  assert.deepEqual(paramQuery('?tablet=7&nama_lengkap=Ani%20Lestari'), { tablet: '7', nama_lengkap: 'Ani Lestari' });
  assert.deepEqual(paramHash('#logo_klien=x&logo_briktru=y'), { logo_klien: 'x', logo_briktru: 'y' });
  assert.deepEqual(paramQuery(''), {});
  assert.deepEqual(paramHash(''), {});
});
