import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RegistriTablet } from '../server/tablet.ts';

const p = (tablet: string, nama = `Peserta ${tablet}`, grup: string | null = null) => ({ tablet, nama, grup, mode: 'peserta' as const });

test('registri: 28 tablet diterima, ke-29 ditolak PENUH', () => {
  const r = new RegistriTablet(28);
  for (let i = 1; i <= 28; i++) assert.deepEqual(r.daftar(p(String(i).padStart(2, '0')), i), { ok: true, baru: true });
  assert.deepEqual(r.daftar(p('29'), 99), { ok: false, kode: 'PENUH', pesan: 'Kelas sudah penuh (28 peserta). Hubungi trainer.' });
  assert.equal(r.semua().length, 28);
});

test('registri: tablet yang sama mendaftar ulang → baru:false, data diperbarui, jumlah tetap', () => {
  const r = new RegistriTablet(28);
  r.daftar(p('05', 'Siti'), 1);
  assert.deepEqual(r.daftar(p('05', 'Siti Nur', 'Tim Elang'), 2), { ok: true, baru: false });
  assert.deepEqual(r.semua(), [{ tablet: '05', nama: 'Siti Nur', grup: 'Tim Elang', terakhirTerlihat: 2 }]);
});

test('registri: tablet lama tetap diterima walau kelas penuh', () => {
  const r = new RegistriTablet(2);
  r.daftar(p('01'), 1);
  r.daftar(p('02'), 1);
  assert.deepEqual(r.daftar(p('01'), 5), { ok: true, baru: false });
});

test('registri: nama kosong → "Tablet <nomor>"', () => {
  const r = new RegistriTablet(28);
  r.daftar({ tablet: '09', nama: null, grup: null, mode: 'peserta' }, 1);
  assert.equal(r.semua()[0].nama, 'Tablet 09');
});
