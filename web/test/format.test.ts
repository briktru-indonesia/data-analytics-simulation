import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mmss, paramKiosk, sisaSekarang } from '../src/format.ts';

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

test('paramKiosk menggabung query dan hash', () => {
  assert.deepEqual(paramKiosk('?tablet=7&nama_lengkap=Ani%20Lestari', '#logo_klien=x'), { tablet: '7', nama_lengkap: 'Ani Lestari', logo_klien: 'x' });
  assert.deepEqual(paramKiosk('', ''), {});
});
