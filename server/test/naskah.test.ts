import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ambilNaskah, terapkanNaskah } from '../src/naskah.ts';

const dir = fileURLToPath(new URL('../../engine/test/fixture/mini/', import.meta.url));
const yaml = readFileSync(dir + 'skenario.yaml', 'utf8');
const csv = Object.fromEntries(readdirSync(dir + 'data').map((f) => [`data/${f}`, readFileSync(`${dir}data/${f}`, 'utf8')]));
const dengan = (y: string, kunci: string) => ambilNaskah(y).find((b) => b.kunci === kunci)?.teks;

test('ambilNaskah: semua teks dengan kunci berbasis id', () => {
  const n = ambilNaskah(yaml);
  const kunci = n.map((b) => b.kunci);
  assert.ok(kunci.includes('pesan.p1.judul'));
  assert.ok(kunci.includes('pesan.p1.pilihan.B.teks'));
  assert.ok(kunci.includes('pesan.p1.pilihan.B.balasan'));
  assert.ok(kunci.includes('pesan.p2.hasilSalah.balasan'));
  assert.ok(kunci.includes('pesan.p5.item.c.teks'));
  assert.ok(kunci.includes('tokoh.rekan.jabatan'));
  assert.ok(kunci.includes('akhir.perluBelajar.isi'));
  assert.ok(kunci.includes('debrief.1'));
  assert.equal(new Set(kunci).size, kunci.length, 'kunci unik');
  // Hitungan manual fixture mini: judul, industri, cerita, peran (4) + tokoh 2×2 (4)
  // + pesan 10×(judul+isi) (20) + pilihan teks p1 3, p3 3, p6 2, p7 2, p8 2, p9 2, p10 2 (16)
  // + balasan: p1.B, p2.hasilSalah (2) + item p5 (4) + akhir 3×2 (6) + debrief (1) = 57. lewatBatas.balasan p3 (1) = 58.
  assert.equal(n.length, 58);
  assert.equal(dengan(yaml, 'pesan.p1.pilihan.B.teks'), 'Cek angkanya dulu');
  const p1 = n.find((b) => b.kunci === 'pesan.p1.judul')!;
  assert.equal(p1.pengirim, 'Ibu Bos');
  assert.match(p1.pesan, /p1/);
});

test('terapkanNaskah mengganti teks, sisa file (komentar, urutan) tidak berubah', () => {
  const asal = '# komentar penting\n' + yaml;
  const r = terapkanNaskah(asal, [{ baris: 2, kunci: 'pesan.p1.judul', lama: 'Mulai dari mana?', baru: 'Dari mana kita mulai?' }], csv);
  assert.ok('yaml' in r, JSON.stringify(r));
  assert.equal(dengan(r.yaml, 'pesan.p1.judul'), 'Dari mana kita mulai?');
  assert.match(r.yaml, /^# komentar penting/);
  const beda = r.yaml.split('\n').filter((l, i) => l !== asal.split('\n')[i]);
  assert.equal(beda.length, 1, beda.join('\n'));
});

test('baris basi ditolak dengan nomor baris, tidak ada yang ditulis', () => {
  const r = terapkanNaskah(yaml, [
    { baris: 3, kunci: 'pesan.p1.isi', lama: 'Apa yang harus kita jawab dulu?', baru: 'Apa dulu?' },
    { baris: 12, kunci: 'pesan.p2.isi', lama: 'Teks lama yang sudah tidak ada', baru: 'Baru' },
  ], csv);
  assert.ok('galat' in r);
  assert.deepEqual(r.galat, ['Baris 12: teks di file skenario sudah berubah sejak naskah diekspor. Ekspor ulang naskahnya.']);
});

test('perbaikan yang membuat cek gagal membatalkan semua', () => {
  const r = terapkanNaskah(yaml, [
    { baris: 2, kunci: 'pesan.p1.isi', lama: 'Apa yang harus kita jawab dulu?', baru: 'Apa dulu?' },
    { baris: 5, kunci: 'pesan.p1.judul', lama: 'Mulai dari mana?', baru: '' },
  ], csv);
  assert.ok('galat' in r);
  assert.match(r.galat.join('\n'), /Baris 5/);
});

test('semua teks Ritel bisa diganti (karakter khusus, baris baru) dan terbaca kembali persis', () => {
  const d = fileURLToPath(new URL('../../skenario/ritel/', import.meta.url));
  const y = readFileSync(d + 'skenario.yaml', 'utf8');
  const c = Object.fromEntries(readdirSync(d + 'data').map((f) => [`data/${f}`, readFileSync(`${d}data/${f}`, 'utf8')]));
  const awal = ambilNaskah(y);
  const varian = ['{t}, ya: "kutip" #bukan komentar', "{t} 'satu'", '{t}\nbaris kedua', '- {t} [x]', '{t} ✓'];
  const ubah = awal.map((b, i) => ({ baris: i + 2, kunci: b.kunci, lama: b.teks, baru: varian[i % varian.length].replace('{t}', b.teks) }));
  const r = terapkanNaskah(y, ubah, c);
  assert.ok('yaml' in r, 'galat' in r ? r.galat.join('\n') : '');
  const akhir = new Map(ambilNaskah(r.yaml).map((b) => [b.kunci, b.teks]));
  for (const u of ubah) assert.equal(akhir.get(u.kunci), u.baru, u.kunci);
  // Tanpa perubahan: file identik.
  const sama = terapkanNaskah(y, [], c);
  assert.ok('yaml' in sama && sama.yaml === y);
});

test('kunci yang sama di dua baris ditolak dengan kedua nomor baris', () => {
  const r = terapkanNaskah(yaml, [
    { baris: 4, kunci: 'pesan.p1.judul', lama: 'Mulai dari mana?', baru: 'X' },
    { baris: 9, kunci: 'pesan.p1.judul', lama: 'Mulai dari mana?', baru: 'Y' },
  ], csv);
  assert.ok('galat' in r);
  assert.match(r.galat.join('\n'), /Baris 9.*baris 4/);
});

test('teks yang tidak bisa ditulis apa adanya (indentasi di blok >) ditolak, bukan diubah diam-diam', () => {
  const d = fileURLToPath(new URL('../../skenario/ritel/', import.meta.url));
  const y = readFileSync(d + 'skenario.yaml', 'utf8');
  const c = Object.fromEntries(readdirSync(d + 'data').map((f) => [`data/${f}`, readFileSync(`${d}data/${f}`, 'utf8')]));
  const lama = ambilNaskah(y).find((b) => b.kunci === 'pembuka.cerita')!.teks;
  const r = terapkanNaskah(y, [{ baris: 3, kunci: 'pembuka.cerita', lama, baru: 'Baris satu\n  menjorok dua' }], c);
  if ('yaml' in r) assert.equal(ambilNaskah(r.yaml).find((b) => b.kunci === 'pembuka.cerita')!.teks, 'Baris satu\n  menjorok dua');
  else assert.match(r.galat.join('\n'), /Baris 3/);
});
