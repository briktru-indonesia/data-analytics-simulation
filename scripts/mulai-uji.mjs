// Kendali cepat kelas uji dari terminal (tanpa konsol GM).
// Pakai: npm run mulai-uji -- <skenario> [buat|mulai|jeda|lanjut|akhiri|ekspor|reset]
// Sesi yang sudah selesai harus diekspor dulu sebelum reset.
// Server harus sudah jalan (start.bat). PIN dari env GM_PIN (bawaan 2468).

const BASE = process.env.SERVER_UJI ?? 'http://127.0.0.1:3001';
const PIN = process.env.GM_PIN ?? '2468';
const [skenario = 'ritel', aksi = 'buat'] = process.argv.slice(2);

async function gm(path, body = {}) {
  let r;
  try {
    r = await fetch(BASE + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-pin': PIN }, body: JSON.stringify(body) });
  } catch {
    console.error(`[!] Server tidak bisa dihubungi di ${BASE}. Jalankan start.bat dulu.`);
    process.exit(1);
  }
  const isi = await r.json().catch(() => ({}));
  return { status: r.status, isi };
}

function gagal(h) {
  console.error(`[!] ${h.isi?.pesan ?? `Gagal (HTTP ${h.status}).`}`);
  process.exit(1);
}

const lanjutan = (a) => `npm run mulai-uji -- ${skenario} ${a}`;

if (aksi === 'buat') {
  let h = await gm('/api/gm/sesi', { skenario });
  if (h.status === 409) {
    console.log('Masih ada sesi berjalan; sesi lama di-reset.');
    const r = await gm('/api/gm/reset');
    if (r.status !== 200) gagal(r);
    h = await gm('/api/gm/sesi', { skenario });
  }
  if (h.status !== 200) gagal(h);
  console.log(`Sesi ${skenario} dibuat. Buka di tablet lewat tombol Kiosk, lalu jalankan: ${lanjutan('mulai')}`);
  console.log(`Uji di browser laptop: ${BASE}/?tablet=1&nama_lengkap=Peserta%20Uji`);
} else if (['mulai', 'jeda', 'lanjut', 'akhiri'].includes(aksi)) {
  const h = await gm('/api/gm/timer', { op: aksi });
  if (h.status !== 200) gagal(h);
  const pesan = { mulai: 'Permainan dimulai. Timer 30 menit berjalan.', jeda: 'Permainan dijeda.', lanjut: 'Permainan dilanjutkan.', akhiri: 'Permainan diakhiri. Laporan tampil di tablet.' };
  console.log(pesan[aksi]);
  if (aksi === 'akhiri') console.log(`Simpan hasil: ${lanjutan('ekspor')}; lalu hapus sesi: ${lanjutan('reset')}`);
} else if (aksi === 'ekspor') {
  const h = await gm('/api/gm/ekspor');
  if (h.status !== 200) gagal(h);
  console.log(`Hasil tersimpan (${h.isi.jumlah} file) di: ${h.isi.folder}`);
} else if (aksi === 'reset') {
  const h = await gm('/api/gm/reset');
  if (h.status !== 200) gagal(h);
  console.log('Sesi dihapus.');
} else {
  console.error(`[!] Aksi tidak dikenal: ${aksi}. Pilihan: buat, mulai, jeda, lanjut, akhiri, ekspor, reset.`);
  process.exit(1);
}
