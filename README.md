# Briktru Play!: Data Analytics Simulation

Game simulasi **Data Analytics** untuk training korporat Briktru. Peserta bermain **sendiri** di tablet sebagai analis data baru di perusahaan fiktif. Selama 30 menit, email dan chat dari rekan kerja masuk; setiap keputusan memengaruhi skor empat kompetensi (Representasi Data, Kejelasan Visual, Interpretasi Data, Membangun Insight) dan Kepercayaan Pimpinan. Di akhir, peserta menerima laporan kompetensi dan trainer mendapat rekap kelas.

Bagian dari keluarga produk **Briktru Play!** bersama Team Trading (`briktru-indonesia/team-trading-game`): satu Laptop Server di jaringan lokal tanpa internet, tombol Briktru Kiosk, konsol GM, dan proyektor.

## Status

| Bagian | Status |
|---|---|
| Storyboard 5 skenario (`docs/storyboard/`) | M0: revisi 4 kompetensi, 30 menit, 10 keputusan; menunggu tinjauan |
| Desain (`docs/superpowers/specs/`) | Disetujui |
| M1: inti bersama + server dasar (port 3001, file Kiosk, sesi, pemulihan) | Selesai |
| M2: mesin skenario (format YAML, pemeriksaan, permainan, skor, laporan) | Mesin selesai; skenario Ritel menyusul setelah M0 |
| M3–M8: tablet, GM + proyektor, laporan & ekspor, skenario 2–5, uji beban, sinkron ke Team Trading | Belum |

## Cara menjalankan

Kebutuhan: Node.js 22 atau lebih baru.

```bash
npm install
npm test          # tes inti + mesin + server + pemeriksaan skenario
npm start         # server di 0.0.0.0:3001
```

Di Laptop Server (Windows): jalankan `setup-firewall.bat` **sekali** sebagai Administrator (membuka port 3001), lalu klik dua kali `start.bat`. Server menulis file tombol Kiosk `kiosk/6. Data Analytics.txt` dengan alamat IP yang benar. Saat ini halaman yang tersedia hanya halaman status (`/`, `/api/status`); tampilan tablet dibangun di M3.

## Struktur repo

```
packages/core/   inti bersama Briktru Play! (Kiosk, sesi, log aksi, timer, jaringan)
engine/          mesin skenario (murni, deterministik)
server/          server game (Fastify)
skenario/        file skenario YAML + CSV (lihat skenario/README.md)
scripts/         cek-skenario, sinkron-core
docs/            storyboard, desain, rencana
start.bat, setup-firewall.bat
```

Semua perusahaan, tokoh, dan data dalam skenario adalah fiktif dan orisinal.
