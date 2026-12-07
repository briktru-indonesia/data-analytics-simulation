import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { GameError } from '@data-analytics/engine';
import { MAKS_PESERTA, SesiGame } from '../src/sesiGame.ts';
import { dirSkenarioUji, peserta, storeUji } from './helpers.ts';

const kode = (k: string) => (e: unknown) => e instanceof GameError && e.kode === k;
const T0 = 1_000_000;

test('maksimal 28 peserta; ke-29 ditolak PENUH; tablet sama tidak dihitung dua kali', () => {
  const s = SesiGame.buat(storeUji(), dirSkenarioUji(), 'mini', T0);
  assert.equal(MAKS_PESERTA, 28);
  for (let i = 1; i <= 28; i++) s.daftar(peserta(i), T0 + i);
  assert.throws(() => s.daftar(peserta(29), T0 + 50), (e: unknown) => kode('PENUH')(e) && /28 peserta/.test((e as Error).message));
  s.daftar({ ...peserta(5), nama: 'Siti Nur' }, T0 + 60);
  assert.equal(s.ringkasan(T0 + 60).peserta, 28);
  s.close();
});

test('jawab sebelum mulai → BELUM_MULAI; setelah habis → WAKTU_HABIS; tablet asing → TABLET_TIDAK_DIKENAL', () => {
  const s = SesiGame.buat(storeUji(), dirSkenarioUji(), 'mini', T0);
  s.daftar(peserta(1), T0);
  assert.throws(() => s.jawab('01', 'p1', { pilihan: 'B' }, T0 + 1), kode('BELUM_MULAI'));
  s.timer({ op: 'mulai' }, 'gm', T0 + 1000);
  assert.equal(s.ringkasan(T0 + 1000).status, 'MAIN');
  assert.throws(() => s.jawab('99', 'p1', { pilihan: 'B' }, T0 + 2000), kode('TABLET_TIDAK_DIKENAL'));
  assert.equal(s.jawab('01', 'p1', { pilihan: 'B' }, T0 + 2000).terbaik, true);
  const habis = T0 + 1000 + 1800 * 1000;
  assert.equal(s.ringkasan(habis).status, 'SELESAI');
  assert.throws(() => s.jawab('01', 'p2', { angka: 4.3 }, habis), kode('WAKTU_HABIS'));
  s.close();
});

test('peserta terlambat bergabung dengan sisa waktu kelas; pesan lewat langsung terlihat', () => {
  const s = SesiGame.buat(storeUji(), dirSkenarioUji(), 'mini', T0);
  s.timer({ op: 'mulai' }, 'gm', T0);
  s.daftar(peserta(7), T0 + 400_000);
  const t = s.tampilan('07', T0 + 400_000);
  assert.equal(t.detik, 400);
  assert.deepEqual(t.pesan.map((p) => p.id), ['p1', 'p2', 'p3']);
  s.close();
});

test('restore setelah restart: tampilan & laporan identik, timer tetap berjalan', () => {
  const store = storeUji();
  const dir = dirSkenarioUji();
  const s = SesiGame.buat(store, dir, 'mini', T0);
  [1, 2, 3].forEach((i) => s.daftar(peserta(i, 'Tim A'), T0));
  s.timer({ op: 'mulai' }, 'gm', T0 + 10_000);
  s.baca('01', 'p1', T0 + 20_000);
  s.jawab('01', 'p1', { pilihan: 'B' }, T0 + 30_000);
  s.jawab('02', 'p1', { pilihan: 'A' }, T0 + 31_000);
  s.jawab('01', 'p2', { angka: 4.3 }, T0 + 200_000);
  assert.throws(() => s.jawab('03', 'p2', { angka: 1 }, T0 + 20_000), kode('BELUM_MUNCUL'));
  s.timer({ op: 'jeda' }, 'gm', T0 + 250_000);
  const nanti = T0 + 900_000;
  const sebelum = ['01', '02', '03'].map((t) => [s.tampilan(t, nanti), s.laporan(t, nanti)]);
  const ringkas = s.ringkasan(nanti);
  s.close();
  const { sesi, laporan } = SesiGame.pulihkan(store, dir, s.id);
  assert.equal(laporan.selisih, 0);
  assert.equal(laporan.ditolak, 1);
  assert.deepEqual(['01', '02', '03'].map((t) => [sesi.tampilan(t, nanti), sesi.laporan(t, nanti)]), sebelum);
  assert.deepEqual(sesi.ringkasan(nanti), ringkas);
  assert.equal(ringkas.sisaDetik, 1800 - 240);
  sesi.timer({ op: 'lanjut' }, 'gm', nanti);
  assert.equal(sesi.ringkasan(nanti + 60_000).sisaDetik, 1800 - 300);
  sesi.close();
});

test('peserta terlambat bisa menjawab pesan yang batas waktunya lewat sebelum ia bergabung', () => {
  const s = SesiGame.buat(storeUji(), dirSkenarioUji(), 'mini', T0);
  s.timer({ op: 'mulai' }, 'gm', T0);
  s.daftar(peserta(8), T0 + 660_000);
  assert.equal(s.jawab('08', 'p3', { pilihan: 'A' }, T0 + 670_000).terbaik, true);
  s.close();
});

test('restore memakai salinan skenario saat sesi dibuat, bukan file yang sudah diubah', () => {
  const store = storeUji();
  const dir = dirSkenarioUji();
  const s = SesiGame.buat(store, dir, 'mini', T0);
  s.daftar(peserta(1), T0);
  s.timer({ op: 'mulai' }, 'gm', T0);
  s.jawab('01', 'p1', { pilihan: 'B' }, T0 + 5000);
  const sebelum = s.laporan('01', T0 + 10_000);
  s.close();
  const f = join(dir, 'mini', 'skenario.yaml');
  writeFileSync(f, readFileSync(f, 'utf8').replace('hasil: { poin: { MI: 3 }, kepercayaan: 10, balasan: Tepat. }', 'hasil: { poin: { MI: 0 }, kepercayaan: 0 }'));
  const { sesi, laporan } = SesiGame.pulihkan(store, dir, s.id);
  assert.equal(laporan.selisih, 0);
  assert.deepEqual(sesi.laporan('01', T0 + 10_000), sebelum);
  sesi.close();
});

test('daftar tanpa nomor tablet ditolak TANPA_TABLET', () => {
  const s = SesiGame.buat(storeUji(), dirSkenarioUji(), 'mini', T0);
  assert.throws(() => s.daftar({ tablet: null as never, nama: 'X', grup: null, mode: 'peserta' }, T0), kode('TANPA_TABLET'));
  assert.equal(s.ringkasan(T0).peserta, 0);
  s.close();
});

test('status ekspor tersimpan di meta dan bertahan saat sesi dipulihkan', () => {
  const store = storeUji();
  const dir = dirSkenarioUji();
  const s = SesiGame.buat(store, dir, 'mini', T0);
  assert.equal(s.ekspor, null);
  const info = { folder: 'C:\\Ekspor\\2026-12-07 0930 Mini', pada: '2026-12-07T09:30:00.000Z', jumlah: 3 };
  s.tandaiEkspor(info);
  assert.deepEqual(s.ekspor, info);
  assert.equal(s.skenarioLengkap.id, 'mini');
  s.close();
  const p = SesiGame.pulihkan(store, dir, s.id).sesi;
  assert.deepEqual(p.ekspor, info);
  p.close();
});
