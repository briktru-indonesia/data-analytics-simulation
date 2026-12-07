# Briktru Play!: Data Analytics Simulation

Game simulasi **Data Analytics** untuk training korporat Briktru. Peserta bermain **sendiri** di tablet sebagai analis data baru di perusahaan fiktif. Selama 30 menit, email dan chat dari rekan kerja masuk; setiap keputusan memengaruhi skor empat kompetensi (Representasi Data, Kejelasan Visual, Interpretasi Data, Membangun Insight) dan Kepercayaan Pimpinan. Di akhir, peserta menerima laporan kompetensi dan trainer mendapat rekap kelas.

Bagian dari keluarga produk **Briktru Play!** bersama Team Trading (`briktru-indonesia/team-trading-game`): satu Laptop Server di jaringan lokal tanpa internet, tombol Briktru Kiosk, konsol GM, dan proyektor.

## Status

| Bagian | Status |
|---|---|
| Storyboard 5 skenario (`docs/storyboard/`) | M0 selesai: disetujui pemilik |
| Desain (`docs/superpowers/specs/`) | Disetujui |
| M1: inti bersama + server dasar (port 3001, file Kiosk, sesi, pemulihan) | Selesai |
| M2: mesin skenario (format YAML, pemeriksaan, permainan, skor, laporan) + skenario Ritel | Selesai |
| M3: tablet peserta (lobi, kotak masuk, chat langsung, 4 jenis interaksi, grafik, laporan akhir) | Selesai |
| M4: konsol GM (`/gm`), layar proyektor (`/proyektor`), chat modal, bonus kecepatan, naskah Excel | Selesai |
| Tampilan desktop kantor: layar masuk, taskbar, jendela Surat/Chat/File, lampiran bergaya lembar kerja, foto wajah AI tokoh, jam kantor fiktif 08.00–17.00 | Selesai |
| M5: ekspor hasil (laporan PDF per peserta, rekap kelas Excel, arsip JSON) ke Laptop Server; Reset setelah ekspor | Selesai |
| M6–M8: skenario 2–5, uji beban, sinkron ke Team Trading | Belum |

## Cara menjalankan

Kebutuhan: Node.js 22 atau lebih baru.

```bash
npm install
npm test          # tes inti + mesin + server + pemeriksaan skenario
npm start         # server di 0.0.0.0:3001
```

Di Laptop Server (Windows): jalankan `setup-firewall.bat` **sekali** sebagai Administrator (membuka port 3001), lalu klik dua kali `start.bat`. `start.bat` memasang dependensi bila perlu, menyiapkan tampilan tablet (`web/dist`, tanpa internet, sekitar setengah menit setelah pembaruan), lalu menyalakan server. Server menulis file tombol Kiosk `kiosk/6. Data Analytics.txt` dengan alamat IP yang benar.

### Menjalankan kelas

1. Laptop Server: klik dua kali `start.bat` dan biarkan jendelanya terbuka.
2. **Konsol GM:** ketuk tombol Kiosk **Data Analytics** di tablet trainer (mode trainer langsung membuka konsol), atau buka `http://192.168.137.1:3001/gm` di laptop. Masukkan PIN admin Kiosk (bawaan `2468`; ubah lewat variabel lingkungan `GM_PIN`).
3. **Proyektor:** di Laptop Presentasi buka `http://192.168.137.1:3001/proyektor`, lalu tekan **F11** untuk layar penuh. Proyektor hanya menampilkan papan skor (tanpa PIN dan tanpa tombol): jumlah peserta saat lobi, papan skor dengan timer kecil saat bermain, lalu podium dan rata-rata kelas per kompetensi.
4. Di konsol: pilih skenario → **Siapkan sesi**. Peserta mengetuk tombol Kiosk **Data Analytics**; nama mereka muncul di konsol dan hitungan `n/28` di proyektor.
5. **Mulai permainan.** Selama bermain tersedia **Jeda/Lanjutkan**, **+1 menit** (hanya sebelum waktu habis), **Akhiri** (laporan langsung tampil di tablet), serta sakelar proyektor **10 besar / Semua nama**.
6. Setelah selesai: **Ekspor hasil** di konsol. File tersimpan di Laptop Server (lihat bagian berikut) dan konsol menampilkan foldernya.
7. Baru setelah ekspor berhasil, **Reset sesi** bisa ditekan (konfirmasi dua langkah). Reset sebelum mulai atau di tengah permainan tetap bisa langsung.

### Ekspor hasil

Folder: `Dokumen\Briktru Ekspor\<tanggal> <jam> <perusahaan>\`, misalnya `Dokumen\Briktru Ekspor\2026-12-07 0930 Sentosa Mart\` (juga Dokumen yang dipindah ke OneDrive; bila tidak ada: `Briktru Ekspor` di folder pengguna). **Mengganti folder ekspor:** salin `pengaturan.contoh.bat` menjadi `pengaturan.bat`, ubah baris `set EKSPOR_DIR=...` (tanpa tanda kutip), lalu jalankan ulang `start.bat`. `pengaturan.bat` khusus laptop itu dan tidak ikut git. Jendela server menulis folder yang dipakai: "Hasil ekspor disimpan di: ...". Isinya:

- `Laporan - <Nama>.pdf`: satu per peserta, 2 halaman, **tanpa peringkat**. Halaman 1: logo, skor, bintang, Kepercayaan Pimpinan, grafik 4 kompetensi dibanding rata-rata kelas, akhir cerita. Halaman 2: pembahasan tiap keputusan (jawaban, jawaban terbaik, tanggapan pimpinan). Logo diambil dari tablet trainer (PNG/JPEG); bila tidak ada atau berupa SVG, diganti teks. Nama peserta kembar diberi nomor tablet.
- `Rekap kelas.xlsx`: sheet Peserta, Jawaban per keputusan, Rata-rata per grup, Debrief (persentase tiap pilihan per keputusan; hijau = jawaban terbaik).
- `arsip.json`: data lengkap sesi (tanpa email).

Ekspor boleh diulang; setiap ekspor membuat folder baru (berakhiran ` (2)` bila namanya sama). Status "sudah diekspor" tetap tercatat meski server dinyalakan ulang.

Papan skor memakai skor + **bonus kecepatan** kecil: +0,1 per keputusan bila jawabannya terbaik dan dikirim dalam 2 menit sejak pesan muncul (maks. +1,0). Bonus hanya untuk papan skor; laporan kompetensi, bintang, dan akhir cerita tidak berubah.

Cadangan tanpa konsol (terminal): `npm run mulai-uji -- ritel` lalu `npm run mulai-uji -- ritel mulai|jeda|lanjut|akhiri|ekspor|reset`.

Uji di browser laptop tanpa tablet: buka `http://127.0.0.1:3001/?tablet=1&nama_lengkap=Peserta%20Uji`.

### Uji ujung-ke-ujung (pengembang)

`node scripts/uji-tablet.mjs` (butuh Playwright terpasang dan `npm run build`) menjalankan kelas dari konsol GM dengan proyektor terbuka, memainkan Ritel di dua tablet maya dengan jam dipercepat (satu jawaban terbaik, satu terburuk), dan menyimpan tangkapan layar tablet (termasuk aplikasi File, lembar kerja, dan ukuran 1024×768), konsol, dan proyektor di `uji-tablet/`.

## Tampilan tablet

Tablet peserta tampil sebagai komputer kantor Sentosa Mart: layar masuk saat menunggu trainer, lalu desktop dengan taskbar (Surat, Chat, File, bintang, skor, Kepercayaan Pimpinan, jam kantor fiktif, sisa waktu). 30 menit permainan = satu hari kerja pukul 08.00–17.00. Foto tokoh adalah wajah sintetis buatan AI (dataset SFHQ-T2I); sumber dan lisensinya di `web/public/foto/KREDIT.md`.

## Menyunting teks skenario lewat Excel (QC dan proofreading)
Tim bisa memperbaiki semua teks skenario (email, chat, pilihan, balasan, email penutup, pembahasan) tanpa menyentuh file YAML.

1. Ekspor naskah: `npm run naskah -- ekspor ritel` → `naskah/ritel.xlsx` (satu baris per teks).
2. Buka di Excel. Isi kolom **Teks perbaikan** (kuning) hanya untuk teks yang diubah; kolom **Catatan** bebas untuk diskusi tim. Kolom "Teks sekarang" dan "Kunci" dikunci supaya tidak tertimpa.
3. Impor: `npm run naskah -- impor ritel`. Semua perbaikan diterapkan sekaligus, atau tidak sama sekali bila ada masalah (mis. "Baris 12: teks di file skenario sudah berubah sejak naskah diekspor. Ekspor ulang naskahnya.").
4. Jalankan `npm test`, lalu commit `skenario/ritel/skenario.yaml`. Folder `naskah/` tidak ikut git.

Impor hanya mengganti teks yang diperbaiki; komentar dan susunan file skenario tetap sama.

## Struktur repo

```
packages/core/   inti bersama Briktru Play! (Kiosk, sesi, log aksi, timer, jaringan)
engine/          mesin skenario (murni, deterministik)
server/          server game (Fastify + WebSocket)
web/             tampilan tablet (React + Vite, dibundel tanpa CDN); foto tokoh di web/public/foto/
skenario/        file skenario YAML + CSV (lihat skenario/README.md)
scripts/         cek-skenario, sinkron-core, mulai-uji, uji-tablet, perlu-ci, perlu-build
docs/            storyboard, desain, rencana
start.bat, setup-firewall.bat
```

Semua perusahaan, tokoh, dan data dalam skenario adalah fiktif dan orisinal.
