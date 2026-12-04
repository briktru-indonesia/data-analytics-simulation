# Desain: Tampilan "Desktop Kantor" untuk Tablet Peserta

Tanggal: 2026-12-04 · Status: menunggu persetujuan pemilik

## Maksud

Pemilik menilai tampilan tablet saat ini monoton dan "terlihat AI banget": kartu putih
di latar krem, header biru polos, avatar inisial. Peserta harus merasa sedang duduk di
depan komputer kantor Sentosa Mart, seperti di video referensi: membuka surat, menerima
chat dari rekan, membuka lampiran. Rekan kerja punya foto wajah, bukan inisial.

Berhasil bila: orang yang melihat tablet sekilas berkata "itu layar komputer kantor",
dan alur permainan tidak berubah sama sekali.

## Tujuan

- Tablet peserta tampil sebagai desktop kantor: layar masuk, wallpaper, taskbar, jendela.
- Tujuh tokoh Ritel tampil dengan foto wajah AI (bukan inisial).
- Lampiran terasa seperti berkas sungguhan: tabel seperti spreadsheet, grafik seperti
  jendela penampil gambar, laporan akhir seperti dokumen.
- Konsol GM dan proyektor diselaraskan warnanya saja.

## Bukan tujuan

- Tidak mengubah logika permainan, skor, bonus kecepatan, protokol WebSocket, atau isi naskah.
- Jendela tidak bisa digeser atau diubah ukurannya. Tombol jendela hanya yang berfungsi
  (Tutup); hiasan minimize/maximize tidak dipasang supaya tidak memancing ketukan sia-sia.
- Tata letak konsol GM dan proyektor tidak diubah.
- Tidak ada suara notifikasi.

## Anti-tujuan (gagal walau berfungsi)

- Meniru sistem operasi tertentu (Windows 11, macOS, ChromeOS) secara mencolok: ikon,
  logo, tombol Start, atau tata letak yang langsung dikenali. Desktop ini milik
  "Sentosa Mart" fiktif dengan gaya sendiri.
- Tampilan template AI: gradien ungu-biru generik, ikon emoji, semua sudut membulat sama,
  kartu melayang di mana-mana.
- Butuh internet: font online, CDN, atau gambar dari luar.
- Sentuhan sulit: target sentuh di bawah 44 px, teks di bawah 14 px.

## Batasan

- Offline penuh. Font sistem saja (Segoe UI di Windows, sistem di lainnya). Ikon SVG
  buatan sendiri, ditanam di kode.
- Tablet 10 inci lanskap sekitar 1280×800 sebagai ukuran utama; tetap layak di 1024×768.
- Semua teks UI bahasa Indonesia.
- Foto disimpan di repo dan dilayani server lokal.
- Tidak menyentuh repo Team Trading.

## Pendekatan yang dipertimbangkan

- **A. Desktop kantor (dipilih pemilik).** Layar masuk, wallpaper, taskbar, jendela
  aplikasi Surat/Chat/File. Paling dekat dengan video referensi; pekerjaan paling banyak.
- **B. Aplikasi surat layar penuh.** Hanya mempercantik Kotak Masuk menjadi klien email
  realistis, tanpa desktop. Lebih murah, tetapi tetap terasa "satu aplikasi web".
- **C. Ganti tema warna saja.** Termurah, tidak menjawab keluhan "monoton".

## Rancangan

### 1. Layar masuk (menggantikan Lobi)

Wallpaper desktop dengan jam besar dan tanggal fiktif di kiri atas (07.55, Senin, 12 Oktober). Di tengah: kotak
masuk akun dengan avatar inisial peserta, nama peserta, dan tulisan
"Menunggu trainer memulai…" berkedip. Di kanan: jendela "Selamat datang di Sentosa Mart"
berisi cerita pembuka dan peran, lalu daftar "Rekan kerjamu" dengan foto, nama, jabatan.
Saat trainer menekan Mulai, layar bergeser ke desktop (animasi singkat ≤300 ms).

```
┌────────────────────────────────────────────────────────────┐
│ 08.12                          ┌ Selamat datang ─────────┐ │
│ Senin, 14 Oktober               │ cerita pembuka…         │ │
│                                 │ Peranmu: …              │ │
│        ( RA )                   │ Rekan kerjamu           │ │
│     Rina Andini                 │ [foto] Ibu Ratna …      │ │
│  Menunggu trainer memulai…      │ [foto] Dimas …          │ │
│                                 └─────────────────────────┘ │
└────────────────────────────────────────────────────────────┘
```

### 2. Desktop dan taskbar

- **Wallpaper:** CSS murni (bidang warna berlapis dengan pola halus dan logo
  "Sentosa Mart" tipis di pojok), tanpa berkas gambar besar.
- **Taskbar bawah (56 px):** kiri: lencana Sentosa Mart. Tengah: ikon **Surat**
  (lencana jumlah belum dibaca), **Chat** (lencana chat baru), **File** (lampiran yang
  sudah diterima). Kanan (baki sistem): bintang/skor, meter Kepercayaan, indikator koneksi,
  jam kantor fiktif, dan **sisa waktu** (berubah merah ≤5 menit, seperti sekarang).
- **Jam kantor fiktif** (keputusan pemilik): 30 menit permainan = satu hari kerja 08.00–17.00, berjalan linear. Dipakai di taskbar, layar masuk, dan sebagai jam masuk tiap surat.
- Header lama (`Header.tsx`) dihapus; isinya pindah ke taskbar.

### 3. Jendela Surat (terbuka penuh)

Bilah judul ("Surat — Kotak Masuk", tombol Tutup tidak ada karena Surat adalah jendela
utama). Tiga kolom:

```
┌ Surat ─────────────────────────────────────────────────────┐
│ Kotak Masuk 3 │ [foto] Ibu Ratna   09.02 │ Dari: Ibu Ratna   │
│ Percakapan    │  Gerai Bandung…          │ Perihal: …        │
│               │ [foto] Dimas       09.05 │ isi surat…        │
│               │  Data penjualan…         │ 📎 penjualan_q3   │
│               │                          │ [ jawaban ]       │
└───────────────┴──────────────────────────┴───────────────────┘
[◆] [Surat 3] [Chat] [File]          ★★☆ 12  Kepercayaan ▮▮▮▯  24:31
```

- Folder: **Kotak Masuk** (email) dan **Percakapan** (transkrip chat yang sudah dimulai).
  Ini memecah daftar gabungan sekarang menjadi dua folder; isi dan urutannya tetap.
- Daftar pesan memakai foto pengirim, nama, perihal, cuplikan, jam permainan.
- Panel baca memuat interaksi jawaban seperti sekarang.

### 4. Chat

- Chat baru muncul sebagai **notifikasi** di kanan bawah, di atas taskbar: foto, nama,
  cuplikan, tombol "Buka". Aturan kapan boleh muncul tetap (`bolehUmumkan`).
- "Buka" membuka **jendela Chat** di tengah layar, desktop di belakangnya diredupkan
  (modal tetap seperti sekarang: tidak bisa ditutup sebelum dijawab). Gaya messenger:
  gelembung pesan, foto pengirim, bilah judul dengan nama dan jabatan.
- Ikon Chat di taskbar membuka folder Percakapan di jendela Surat.

### 5. Skor dan pemberitahuan

- `PopSkor` menjadi notifikasi di atas baki sistem (kanan bawah), lalu hilang sendiri.
- Toast gagal-kirim dan pita jeda: toast tampil sebagai notifikasi sistem; jeda tampil
  sebagai layar kunci tipis di atas desktop ("Permainan dijeda. Tunggu aba-aba trainer.").

### 6. Lampiran dan File

- **Tabel** tampil seperti spreadsheet: huruf kolom (A, B, C…), nomor baris, garis sel,
  tab nama berkas di bawah. Tetap hanya-baca.
- **Grafik** tampil di jendela penampil gambar dengan bilah judul nama berkas.
- Tombol perbesar lampiran membuka jendela tersendiri di atas Surat.
- **Aplikasi File:** jendela daftar semua lampiran dari surat yang sudah diterima
  (nama, jenis, dari siapa). Mengetuk satu berkas membukanya di jendela yang sama seperti
  di atas. Tidak ada data baru: hanya lampiran yang sudah terlihat di surat.

### 7. Akhir permainan

Surat penutup tampil di jendela Surat seperti surat biasa. Laporan kompetensi tampil
sebagai **jendela dokumen**: halaman putih seperti kertas A4 di atas latar abu, judul,
tabel kompetensi, grafik.

### 8. Foto tokoh

- Sumber: dataset SFHQ-T2I (gambar sintetis, repo berlisensi MIT, pembuat menyatakan
  bebas masalah lisensi). Hanya gambar buatan model Flux. Pemilik mengunduh CSV dan
  gambar terpilih dari Kaggle; tim memilih 7 wajah lewat teks prompt-nya.
- Kriteria: tampak Indonesia/Asia Tenggara, pakaian kantor, latar polos, usia dan
  gender sesuai tokoh: Ratna (perempuan ±48), Dimas (laki-laki ±30), Sari (perempuan ±27),
  Hendra (laki-laki ±45), Ayu (perempuan ±33), Gunawan (laki-laki ±55), Bonar (laki-laki ±58).
- Diproses menjadi JPEG 256×256 (dipotong ke wajah) di `web/public/foto/ritel/<id>.jpg`,
  dicatat di `web/public/foto/KREDIT.md` (nama berkas asli, model, sumber, lisensi).
- `skenario/ritel/skenario.yaml` mengisi `foto:` per tokoh. Bidang `foto` sudah ada
  di engine; `Avatar` memakai foto bila ada dan kembali ke inisial bila berkas gagal dimuat.
- Peserta tetap memakai avatar inisial (bukan foto).

### 9. Konsol GM dan proyektor

Hanya variabel warna diselaraskan dengan palet desktop baru. Tata letak tidak berubah.

## Palet dan gaya (keputusan tim, boleh dikoreksi)

- Desktop: wallpaper biru-petrol tua ke hijau laut; jendela putih dengan bilah judul
  abu terang; aksen tetap biru Briktru `#1f5f8b`; oranye untuk lencana dan peringatan.
- Sudut jendela 8 px, bayangan tegas tapi tipis; taskbar gelap semi-transparan.
- Ikon Surat/Chat/File/Kepercayaan: SVG garis sederhana buatan sendiri.

## Diserahkan ke pelaksana

- Struktur komponen (mis. `Desktop`, `Jendela`, `Taskbar`, `Notifikasi`) dan pemecahan CSS.
- Detail animasi selama ≤300 ms dan tidak mengganggu sentuhan.
- Cara memastikan `foto` ikut terkirim ke tablet (cek `stateTablet`/pembuka di server).

## Verifikasi

- Semua tes yang ada tetap lulus; tes baru untuk logika yang berubah (folder Surat,
  daftar File, fallback foto).
- `scripts/uji-tablet.mjs` diperbarui; tangkapan layar layar masuk, desktop, chat,
  lampiran, akhir, GM, proyektor dikirim ke pemilik sebelum push ke `main`.
