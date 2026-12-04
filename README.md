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
| M4–M8: konsol GM + proyektor, laporan & ekspor, skenario 2–5, uji beban, sinkron ke Team Trading | Belum |

## Cara menjalankan

Kebutuhan: Node.js 22 atau lebih baru.

```bash
npm install
npm test          # tes inti + mesin + server + pemeriksaan skenario
npm start         # server di 0.0.0.0:3001
```

Di Laptop Server (Windows): jalankan `setup-firewall.bat` **sekali** sebagai Administrator (membuka port 3001), lalu klik dua kali `start.bat`. `start.bat` memasang dependensi bila perlu, menyiapkan tampilan tablet (`web/dist`, tanpa internet, sekitar setengah menit setelah pembaruan), lalu menyalakan server. Server menulis file tombol Kiosk `kiosk/6. Data Analytics.txt` dengan alamat IP yang benar.

### Kelas uji (sebelum konsol GM tersedia di M4)

1. Klik dua kali `start.bat` dan biarkan jendelanya terbuka.
2. Di terminal lain, buat sesi:
   ```bash
   npm run mulai-uji -- ritel
   ```
3. Peserta mengetuk tombol Kiosk **Data Analytics** di tablet; layar lobi tampil dengan cerita dan tokoh.
4. Mulai permainan (timer 30 menit berjalan serentak):
   ```bash
   npm run mulai-uji -- ritel mulai
   ```
5. Aksi lain: `jeda`, `lanjut`, `akhiri` (laporan langsung tampil di tablet), `reset` (hapus sesi). PIN GM bawaan `2468`; ubah lewat variabel lingkungan `GM_PIN`.

Uji di browser laptop tanpa tablet: buka `http://127.0.0.1:3001/?tablet=1&nama_lengkap=Peserta%20Uji`.

### Uji ujung-ke-ujung (pengembang)

`node scripts/uji-tablet.mjs` (butuh Playwright terpasang dan `npm run build`) memainkan Ritel di dua tablet maya dengan jam dipercepat (satu jawaban terbaik, satu terburuk) dan menyimpan tangkapan layar di `uji-tablet/`.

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
web/             tampilan tablet (React + Vite, dibundel tanpa CDN)
skenario/        file skenario YAML + CSV (lihat skenario/README.md)
scripts/         cek-skenario, sinkron-core, mulai-uji, uji-tablet, perlu-ci, perlu-build
docs/            storyboard, desain, rencana
start.bat, setup-firewall.bat
```

Semua perusahaan, tokoh, dan data dalam skenario adalah fiktif dan orisinal.
