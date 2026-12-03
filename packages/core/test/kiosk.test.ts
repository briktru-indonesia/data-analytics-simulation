import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { bacaParamKiosk, kioskUrl, writeKioskFile } from '../server/kiosk.ts';

const URL_3001 =
  'http://192.168.137.1:3001/?tablet={TABLET}&nama={NAMA_DEPAN}&nama_lengkap={NAMA_LENGKAP}&grup={GRUP}&mode={MODE}#logo_klien={LOGO_KLIEN}&logo_briktru={LOGO_BRIKTRU}';

test('kioskUrl: kontrak URL Kiosk persis, port 3001', () => {
  assert.equal(kioskUrl('192.168.137.1', 3001), URL_3001);
});

test('writeKioskFile: satu baris dengan nama file yang diberikan', () => {
  const dir = mkdtempSync(join(tmpdir(), 'kiosk-'));
  const file = writeKioskFile(dir, '6. Data Analytics.txt', '192.168.137.1', 3001);
  assert.equal(file, join(dir, '6. Data Analytics.txt'));
  assert.equal(readFileSync(file, 'utf8'), URL_3001);
});

test('bacaParamKiosk: nama lengkap, grup, mode peserta', () => {
  assert.deepEqual(
    bacaParamKiosk({ tablet: '07', nama: 'Siti', nama_lengkap: "Siti Nur'aini", grup: 'Tim Elang', mode: 'peserta' }),
    { tablet: '07', nama: "Siti Nur'aini", grup: 'Tim Elang', mode: 'peserta' },
  );
});

test('bacaParamKiosk: penanda tertinggal & kosong dianggap tidak ada', () => {
  assert.deepEqual(
    bacaParamKiosk({ tablet: '03', nama: 'Budi', nama_lengkap: '{NAMA_LENGKAP}', grup: '  ', mode: 'trainer' }),
    { tablet: '03', nama: 'Budi', grup: null, mode: 'trainer' },
  );
});

test('bacaParamKiosk: mode lain → peserta, tanpa tablet → null, email diabaikan', () => {
  const p = bacaParamKiosk({ nama: 'Ani', mode: 'aneh', email: 'ani@contoh.id' });
  assert.deepEqual(p, { tablet: null, nama: 'Ani', grup: null, mode: 'peserta' });
  assert.equal(JSON.stringify(p).includes('@'), false);
});
