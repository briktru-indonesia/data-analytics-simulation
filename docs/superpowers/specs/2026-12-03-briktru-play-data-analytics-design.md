# Desain: Briktru Play!: Data Analytics Simulation

**Status:** DISETUJUI pemilik produk (3 Des 2026) · **Tanggal:** 3 Desember 2026
**Repo:** `briktru-indonesia/data-analytics-simulation` · **Saudara:** `briktru-indonesia/team-trading-game` (Briktru Play!: Corporate Alliance Game)

Tanda **[Claude]** = keputusan yang diambil Claude dan belum dibahas khusus. Silakan koreksi.

---

## 1. Tujuan dan alasan

Briktru membutuhkan game simulasi **Data Analytics** untuk training korporat. Peserta (karyawan klien korporat) bermain **sendiri** di tablet sebagai analis data baru di perusahaan fiktif. Selama **30 menit**, email dan chat dari rekan kerja masuk; setiap keputusan menguji kemampuan mengolah, menampilkan, dan menafsirkan data, lalu membangun insight untuk pimpinan.

Mekanik permainan mengikuti referensi video yang diberikan pemilik produk (kotak masuk + chat langsung, pilihan balasan, timer, skor live, papan peringkat, laporan kompetensi). **Semua isi orisinal** buatan Briktru: nama, tokoh, cerita, data, dan tampilan.

Game ini adalah anggota kedua keluarga produk **Briktru Play!**, setelah Team Trading. Keduanya harus terasa sebagai satu produk di kelas: alur Kiosk sama, konsol GM sama, gaya proyektor sama, satu Laptop Server.

## 2. Keputusan yang sudah diambil

| Topik | Keputusan | Oleh |
|---|---|---|
| Mode bermain | Solo, satu peserta satu tablet | Pemilik |
| Tema | Data Analytics, untuk klien korporat | Pemilik |
| Kompetensi | 4, mengikuti video: **Representasi Data, Kejelasan Visual, Interpretasi Data, Membangun Insight** | Pemilik |
| Durasi | **30 menit** | Pemilik |
| Batas waktu per pesan | **Tidak ada**, mengikuti video referensi; hanya timer 30 menit (4 Des) | Pemilik |
| Isi skenario | Hanya yang relevan dengan 4 kompetensi; soal privasi tidak dinilai; keempat kompetensi seimbang (RD 2 · KV 2 · ID 3 · MI 3) (4 Des) | Pemilik |
| Bahasa | Bahasa Indonesia dulu; format siap untuk bahasa kedua | Pemilik |
| Laporan per peserta | **Boleh diberikan ke klien** (HR klien) | Pemilik |
| Skenario | 5 storyboard (Ritel, Perbankan, Manufaktur, Logistik, SDM), direvisi ke 4 kompetensi & 30 menit | Pemilik (draf disetujui untuk dilanjutkan) |
| Pendekatan | **C: inti bersama Briktru Play!** | Pemilik |
| Repo | Satu repo per game; tidak ada repo ketiga | Pemilik |
| Letak inti bersama | `packages/core` di repo ini (sumber utama); Team Trading menerima salinan setelah overhaul-nya selesai | Pemilik menyetujui usulan Claude |
| Judul | "Briktru Play!: Data Analytics Simulation"; tombol Kiosk "Data Analytics" | Pemilik menyetujui usulan Claude |
| Port | Team Trading 3000, Data Analytics **3001**; keduanya bisa menyala bersamaan | Pemilik menyetujui usulan Claude |

## 3. Sasaran, bukan sasaran, anti-sasaran

**Sasaran**
- Satu kelas (hingga **28 peserta**, sesuai jumlah tablet Briktru Kiosk) bermain serentak, dipandu trainer, tanpa internet.
- Peserta merasa sedang bekerja sungguhan: pesan datang bertahap, tokoh membalas sesuai pilihan, ada tekanan waktu.
- Setiap peserta pulang dengan laporan 4 kompetensi; trainer punya bahan debrief dan rekap kelas.
- Tim Briktru bisa menambah atau mengubah skenario **tanpa mengubah kode**.
- Kode inti dipakai ulang oleh Team Trading setelah overhaul-nya.

**Bukan sasaran (versi ini)**
- Editor skenario di dalam aplikasi (skenario ditulis sebagai file).
- Bahasa Inggris (format disiapkan, isinya belum).
- Mode tim/grup. Grup Flipchart hanya dipakai untuk rata-rata grup di proyektor.
- Memindahkan Team Trading ke inti bersama (dikerjakan setelah overhaul-nya selesai).
- Bermain dari rumah / lewat internet.

**Anti-sasaran (gagal walau secara teknis jalan)**
- Peserta bisa melihat kunci jawaban atau skor pilihan dari browser sebelum menjawab.
- Tiruan produk komersial yang menjadi referensi (nama, tokoh, cerita, tampilan).
- Kelas terhenti karena satu tablet bermasalah atau server restart.
- Trainer harus mengetik perintah atau mengedit file saat kelas berjalan.
- Mengganggu Team Trading yang sedang di-overhaul.

## 4. Batasan

- **Offline penuh** saat permainan: tidak ada CDN, font online, atau API eksternal. Aset dibundel.
- **Laptop Server Windows 11** di `192.168.137.1` (port WAN router + ICS), sama dengan Team Trading. Server mendengar di `0.0.0.0:3001`. `setup-firewall.bat` membuka port 3001.
- **Kontrak URL Kiosk** sama dengan Team Trading (SPEC Bab 3): `{TABLET}`, `{NAMA_DEPAN}`, `{NAMA_LENGKAP}`, `{GRUP}`, `{MODE}`, logo setelah `#`. Klien dikenali dari nomor tablet, bukan IP.
- **Tanpa dependensi native** yang butuh compiler. Node.js 22.
- **Privasi:** jangan simpan `{EMAIL}`. Nama lengkap boleh tampil di proyektor, laporan, dan ekspor. Data sesi dihapus setelah ekspor (reset).
- Tablet: Redmi Pad 2 (11 inci), Chrome lewat Briktru Kiosk. Layar sentuh, tombol besar.

## 5. Pendekatan

| | Pendekatan | Kelebihan | Kekurangan |
|---|---|---|---|
| A | Aplikasi terpisah meniru pola Team Trading | Cepat, tidak mengganggu Team Trading | Kode kembar di dua repo |
| B | Mode baru di server Team Trading | Satu server, satu GM | Bertentangan dengan repo baru; berisiko saat overhaul |
| **C** | **Inti bersama Briktru Play!, dipakai kedua game** | **Paling rapi jangka panjang; satu produk** | Butuh batas inti yang jelas sejak awal |

**Dipilih: C.** Inti dibangun sekarang di repo ini dengan game Data Analytics sebagai pemakai pertama. Team Trading pindah ke inti setelah overhaul-nya selesai, dengan menerima salinan `packages/core` lewat perintah sinkron.

## 6. Arsitektur

### 6.1 Susunan repo (npm workspaces)

```
packages/core/        inti bersama Briktru Play! (lihat 6.2)
  server/             modul server bersama
  web/                komponen tampilan bersama
  VERSION             nomor versi inti (mis. 1.0.0)
engine/               mesin skenario: murni, deterministik, jam disuntikkan
skenario/             file skenario (satu folder per skenario) + skema
server/               server game: rute, sesi, aksi, ekspor
web/                  React + Vite: tablet, GM, proyektor
scripts/              sinkron-core, cek-skenario
docs/                 storyboard, desain, panduan
start.bat, setup-firewall.bat
```

### 6.2 Inti bersama (`packages/core`)

Diambil dari pola yang sudah terbukti di Team Trading, dibuat umum (tidak tahu apa-apa tentang aturan game):

| Modul | Isi |
|---|---|
| `server/network` | Pemilihan IP adaptor (ICS `192.168.137.1` → `192.168.0.x` → lainnya) |
| `server/kiosk` | Membaca penanda Kiosk dari URL; menulis file tombol `kiosk/<n>. <Nama>.txt` dengan IP & port yang benar |
| `server/identitas` | Pemain dari `{TABLET}` (cadangan token), nama dari `{NAMA_LENGKAP}`/`{NAMA_DEPAN}`, penanda kosong/tertinggal dianggap tidak ada |
| `server/store` | Sesi di `data/sessions/<id>/`: `session.json` + `actions.jsonl` (fsync per baris, ekor rusak dibuang), penunjuk sesi aktif |
| `server/sesi` | Kerangka sesi: `create / act / restore` dengan log aksi; game memasang fungsi penerap aksinya sendiri |
| `server/timer` | Timer server (mulai, jeda, lanjut, +1 menit), dicatat sebagai aksi `type: 'timer'` |
| `server/hub` | WebSocket: `halo` per peran (peserta / gm / proyektor), siaran tampilan tersaring per penerima, perintah GM ber-PIN |
| `server/logo` | Logo Briktru & klien dari Kiosk (`POST /api/logo`, `GET /api/logo/<klien|briktru>`) |
| `server/ekspor` | Kerangka ekspor (Excel via `exceljs`, PDF via pustaka JS murni) dan reset setelah ekspor |
| `web/useServer` | WebSocket + sambung ulang + selisih jam server |
| `web/tema` | Warna, font (dibundel), ikon, gaya tombol Briktru Play! |
| `web/kerangka` | Kerangka layar GM (PIN, kepala), kerangka proyektor (logo kiri atas, timer, layar penuh), bel |

**Sinkron ke Team Trading:** `scripts/sinkron-core.mjs <path ke repo team-trading-game>` menyalin `packages/core` dan `VERSION`. Tes di masing-masing repo membandingkan `VERSION` dengan catatan sinkron terakhir, supaya ketahuan bila salinan tertinggal. Perubahan inti selalu dibuat di repo ini dulu.

### 6.3 Mesin skenario (`engine/`)

Murni TypeScript, tanpa I/O, **jam disuntikkan**. Masukan: file skenario + daftar aksi pemain (jawaban, waktu jawab) + waktu sekarang. Keluaran:
- pesan yang sudah terlihat pada menit itu (termasuk pesan susulan akibat pilihan sebelumnya);
- status tiap pesan: belum dibaca, dibaca, dijawab, kedaluwarsa;
- skor per kompetensi, Kepercayaan Pimpinan, bintang, akhir cerita;
- hasil tiap jawaban (poin, perubahan kepercayaan, balasan tokoh).

Deterministik: data yang sama selalu memberi hasil yang sama. Dipakai untuk memulihkan sesi dan untuk audit.

### 6.4 Server game (`server/`)

- Tahap sesi: **LOBI** (GM memilih skenario, peserta bergabung dan melihat layar pembukaan) → **MAIN** (timer 30 menit) → **SELESAI** (laporan tampil) → ekspor → reset.
- **Semua perubahan state lewat `act()`** dan dicatat ke `actions.jsonl` sebelum hasilnya dikirim. Server restart = putar ulang log.
- **Kunci jawaban hanya di server.** Tablet menerima isi pesan dan teks pilihan saja. Poin dan balasan tokoh dikirim **setelah** peserta menjawab.
- Satu jawaban per keputusan, tidak bisa diubah.
- **Peserta terlambat** [Claude]: bergabung dengan sisa waktu kelas; pesan yang sudah lewat langsung muncul di kotak masuk.
- **Tablet mati/terputus:** membuka ulang tombol Kiosk memulihkan peserta ke keadaannya (dikenali dari `{TABLET}`). Timer tetap berjalan di server.
- `{GRUP}` **boleh kosong** (beda dengan Team Trading). Jika terisi, dipakai untuk rata-rata grup di proyektor.
- Mode `trainer` → konsol GM (PIN admin Kiosk, sama dengan Team Trading).

### 6.5 Tampilan (`web/`)

Rute: `/` tablet peserta, `/gm` konsol GM, `/proyektor` proyektor.

**Tablet peserta**

```
┌───────────────────────────────────────────────────────────────┐
│ Briktru Play!  │ ⏱ 24:13 │ ★★★☆☆ │ Kepercayaan ▓▓▓▓▓░░ 62% │ Skor 41 │
├───────────────────────────────────────────────────────────────┤
│ [Kotak Masuk 3] [Terkirim]                    Saring: semua ▾ │
│ ● Ibu Ratna   Rangkuman untuk CEO          ⚠ 2:41  baru saja  │
│   Sari (IT)   Data September sudah lengkap          3 mnt     │
│ ✓ Ayu         Promo B2G1 sukses besar! 🎉            9 mnt     │
│ ✓ Ibu Ratna   Selamat datang, langsung kerja ya     24 mnt    │
└───────────────────────────────────────────────────────────────┘
```

- **Layar pembukaan:** cerita perusahaan, peran pemain, bagan tokoh, cara bermain (sebelum MAIN dimulai).
- **Kepala** selalu tampil: timer, bintang, Kepercayaan Pimpinan, skor. Setelah menjawab muncul tanda `+3` dan perubahan kepercayaan.
- **Pembaca pesan:** isi pesan, lampiran (tabel interaktif, grafik), lalu area interaksi.
- **Interaksi:** pilih balasan, pilih grafik, isi angka, tandai data (ketuk baris), urutkan, chat langsung (muncul di tengah layar, "Balas Sekarang"; lama percakapan berjalan naik). Tanpa batas waktu per pesan, mengikuti video referensi; batasnya hanya timer 30 menit.
- **Email mendesak:** hitung mundur di daftar dan di pesan.
- **Grafik digambar dari data** (SVG buatan sendiri), bukan file gambar. Skenario cukup menulis datanya.
- **Layar akhir:** email penutup sesuai akhir cerita, lalu laporan 4 kompetensi.

**Konsol GM:** PIN → pilih skenario (dengan ringkasan & tingkat) → daftar peserta (online/offline, jumlah pesan dijawab, skor) → Mulai / Jeda / Lanjut / +1 menit / Akhiri → Ekspor → Reset. Juga pesan pengumuman ke proyektor.

**Proyektor:** logo kiri atas, layar pembukaan skenario, timer besar, papan peringkat live (10 teratas + rata-rata grup bila ada), pengumuman, dan layar akhir (3 teratas, rata-rata kelas per kompetensi). Proyektor tidak pernah menampilkan kunci jawaban.

## 7. Format skenario

- Satu folder per skenario di `skenario/<id>/`: `skenario.yaml` (cerita, tokoh, pesan, pilihan, skor, akhir) + `data/*.csv` (lampiran tabel).
- **YAML** [Claude]: paling mudah dibaca dan diedit tim Briktru (pustaka JS murni).
- Setiap teks disimpan dengan kunci bahasa (`id:`), supaya bahasa kedua bisa ditambah nanti.
- Pesan punya: menit muncul, kanal (email/chat), pengirim, isi, lampiran, jenis interaksi, pilihan (teks, poin per kompetensi, perubahan kepercayaan, balasan tokoh, pesan susulan), batas waktu (opsional), syarat muncul (opsional, mis. "hanya jika memilih B di pesan 9").
- **Pemeriksaan otomatis** (`npm test` dan `npm run cek-skenario`): rujukan valid, menit ≤ 30, setiap kompetensi minimal 2 keputusan, setiap keputusan punya satu pilihan terbaik, angka di soal isi-angka cocok dengan data lampiran, ketiga akhir cerita ada.

## 8. Skor

- Setiap pilihan memberi poin ke 1–2 kompetensi: **terbaik +3, cukup +1, keliru 0**. Tidak menjawab sampai batas waktu atau sampai game berakhir = 0.
- **Nilai kompetensi** = poin ÷ poin maksimum kompetensi itu (dalam %).
- **Skor total** = jumlah poin. **Bintang 1–5** dari % skor total (< 20%, 20–39%, 40–59%, 60–79%, ≥ 80%) [Claude].
- **Kepercayaan Pimpinan** mulai 50%, naik/turun per keputusan, batas 0–100%. Tampil live; tidak memengaruhi peringkat, hanya cerita.
- **Akhir cerita:** Hebat (≥ 80%), Cukup (50–79%), Perlu Belajar (< 50%).
- **Papan peringkat:** skor total, lalu waktu jawaban terakhir (lebih cepat menang) sebagai penentu seri.

## 9. Laporan dan ekspor

- **Di tablet** saat SELESAI: bintang, skor, nilai 4 kompetensi (grafik), akhir cerita, dan pembahasan tiap keputusan (pilihan peserta, pilihan terbaik, alasan singkat).
- **Ekspor trainer:**
  - **Laporan per peserta (PDF)**, berlogo Briktru & klien, untuk diberikan ke HR klien.
  - **Rekap kelas (Excel):** semua peserta, skor per kompetensi, jawaban per keputusan, rata-rata per grup.
  - **Bahan debrief:** distribusi jawaban per keputusan (berapa % memilih A/B/C).
  - **JSON** lengkap untuk arsip.
- Saran untuk trainer (dicantumkan di panduan): sampaikan di awal kelas bahwa laporan per peserta akan diterima HR klien.
- **Reset** hanya setelah ekspor; folder sesi dihapus.

## 10. Revisi storyboard

Storyboard 5 skenario (draf di `docs/storyboard/`) direvisi:

- **Kode kompetensi baru:** RD = Representasi Data, KV = Kejelasan Visual, ID = Interpretasi Data, MI = Membangun Insight.
- **Pemetaan dari draf:** memilih jenis grafik → RD; sumbu terpotong, 3D, pie terlalu banyak irisan, label → KV; kualitas data, statistik, privasi → ID; merumuskan pertanyaan dan rekomendasi → MI.
- **30 menit, 9–10 keputusan.** Pesan dibuang yang paling mirip dengan skenario lain; jebakan khas tiap skenario dipertahankan. Setiap kompetensi minimal 2 keputusan; bila RD/KV kurang, satu pesan grafik dipecah menjadi "pilih grafik" (RD) dan "perbaiki grafik ini" (KV).
- Hasil revisi ditinjau pemilik produk sebelum diubah menjadi file skenario.

## 11. Pengujian

- Tes mesin: skor, kepercayaan, akhir cerita, pesan bersyarat, batas waktu, putar ulang deterministik.
- Pemeriksaan kelima skenario (lihat bagian 7).
- Tes server: sesi, restore dari log, kunci jawaban tidak pernah terkirim sebelum menjawab, peserta terlambat, sambung ulang.
- **Uji beban:** 28 bot WebSocket (+ 2 tablet trainer) memainkan satu sesi penuh, termasuk restart server di tengah permainan.
- Uji Kiosk ujung-ke-ujung: URL Kiosk → tablet peserta dan tablet trainer.
- `npm test` harus selalu lulus.

## 12. Tahapan

| # | Tahap | Selesai jika |
|---|---|---|
| M0 | Revisi storyboard (4 kompetensi, 30 menit) | Disetujui pemilik |
| M1 | Inti bersama + server dasar | `start.bat` menyalakan server di 3001, menulis `kiosk/6. Data Analytics.txt`, sesi + log + restore teruji |
| M2 | Mesin skenario + skenario 1 (Ritel) sebagai file | Tes mesin & pemeriksaan skenario lulus |
| M3 | Tablet peserta | Skenario Ritel bisa dimainkan penuh di tablet |
| M4 | Konsol GM + proyektor | Satu kelas uji bisa dijalankan dari GM |
| M5 | Laporan & ekspor | PDF per peserta, Excel rekap, reset |
| M6 | Skenario 2–5 sebagai file | Kelimanya lulus pemeriksaan dan bisa dimainkan |
| M7 | Uji beban + roleplay internal Briktru | 28 bot lulus; masukan roleplay ditindaklanjuti |
| M8 | Sinkron inti ke Team Trading | Setelah overhaul Team Trading selesai; tes kedua repo lulus |

## 13. Yang perlu dilakukan pemilik produk

- **Sekarang:** meninjau dan menyetujui dokumen ini.
- **Setelah M0:** meninjau revisi storyboard.
- **Setelah M1:** di Laptop Server, `git pull`, jalankan `setup-firewall.bat` sekali sebagai Administrator (port 3001), lalu uji `start.bat` dan buka dari satu tablet.
- **Setelah M4:** memasang file `kiosk/6. Data Analytics.txt` di folder Briktru_Device di Google Drive (seperti Team Trading).
- **M7:** menjadwalkan roleplay internal.

## 14. Diserahkan ke pembangun

- Detail tampilan (warna persis, animasi, tata letak lampiran), selama sesuai gaya Briktru Play! dan nyaman di tablet 11 inci.
- Pilihan pustaka PDF (JS murni) dan pustaka YAML.
- Nama dan bentuk pesan WebSocket.
- Urutan pengerjaan di dalam setiap tahap.
