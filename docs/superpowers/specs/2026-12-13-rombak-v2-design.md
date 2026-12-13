# Desain Rombak v2: alur tugas berantai, telepon, Rapat Direksi, 5 aspek

> **Status:** DRAF untuk disetujui pemilik produk (13 Desember 2026).
> Menggantikan aturan permainan di `2026-12-03-briktru-play-data-analytics-design.md` (bagian alur, skor, kompetensi) dan `docs/storyboard/00_Ikhtisar.md` bagian 3–5. Infrastruktur (Kiosk, server, GM, proyektor, ekspor M5) tetap.
> Storyboard percontohan: `docs/storyboard/06_FMCG_Seruni_Pangan.md` (disetujui pemilik 13 Des 2026: "Bangun dulu boleh").

## 1. Maksud dan alasan

Pemilik produk ingin permainan terasa seperti **hari kerja nyata seorang manajer**:
- tugas datang satu per satu begitu tugas sebelumnya selesai;
- atasan bisa menelepon mendadak dan minta jawaban saat itu juga;
- puncaknya Rapat Direksi;
- kecepatan dihargai, seperti di dunia kerja.

Laporan harus menilai kemampuan **Data Analysis & Data Recommendation** secara lebih rinci (5 aspek, Poin Kunci, Saran Perbaikan), bukan hanya skor total.

**Tujuan**
- Alur berantai: peserta cepat bisa selesai dalam ±10 menit, batas 40 menit.
- Telepon mendadak yang menutup layar, dengan durasi dan batas waktu.
- Rapat Direksi sebagai event akhir. Jawaban yang keliru diluruskan tokoh lain.
- Email sampingan yang tidak menahan alur tetapi wajib dibalas sebelum selesai.
- Hierarki perusahaan, Kepada/CC di email, dan pilihan CC yang dinilai.
- Jawaban jebakan: jawaban terbaik adalah menolak menampilkan data yang tidak lengkap.
- Nilai baru: Bintang 0,00–5,00, meter Kepercayaan %, 5 aspek 1–10.
- Laporan dengan Poin Kunci dan Saran Perbaikan.
- Tampilan: taskbar di atas, landscape dan portrait, tanpa teks terpotong.

**Bukan tujuan**
- Suara pada telepon.
- Mengetik bebas (semua jawaban tetap berupa pilihan, angka, tandai, urutkan).
- Multi-bahasa baru.
- Sinkron inti ke Team Trading (tetap M8).

**Anti-tujuan** (gagal walau "jalan")
- Kunci jawaban bocor ke tablet atau proyektor.
- Peserta yang asal klik cepat mengalahkan peserta yang teliti.
- Telepon atau rapat bisa dilewati dengan memuat ulang tablet.
- Peserta terjebak tanpa tahu apa yang harus dikerjakan.

## 2. Pendekatan

| Pendekatan | Inti | Untung | Rugi |
|---|---|---|---|
| A. Mesin v2 berdampingan | Format baru untuk FMCG, Ritel tetap di mesin lama | Ritel tetap bisa dimainkan | Dua mesin untuk sementara |
| **B. Rombak semuanya (dipilih)** | Satu mesin baru; kelima storyboard lama ditulis ulang ke format baru | Satu mesin, satu format, tanpa sisa | Selama pembangunan belum ada skenario siap main selain FMCG |
| C. Tambal mesin lama | Menit diganti pemicu, telepon/rapat ditempel | Paling sedikit kode baru | Skor desimal, 5 aspek, CC, dan batas telepon tidak cocok; rapuh |

**Pilihan pemilik produk: B**, "Rombak aja semuanya, termasuk untuk storyboard yang lama." Mesin lama, format YAML lama, dan `skenario/ritel` versi lama dihapus. Kelima storyboard lama ditulis ulang ke format baru (lihat bagian 11).

## 3. Batasan

Semua aturan `CLAUDE.md` tetap berlaku:
- tanpa internet; klien dikenali dari `{TABLET}`; Windows; Bahasa Indonesia;
- konten orisinal; semua perubahan state lewat `Sesi.act()`;
- kunci jawaban hanya di server; proyektor tanpa isi pesan dan jawaban;
- maksimal 28 peserta; `npm test` selalu lulus.

**Nama dari game referensi tidak dipakai.** Kita memakai "Bintang" dan "Kepercayaan".

## 4. Konsep permainan

### 4.1 Peran dan hierarki
Peserta selalu menjabat **manajer menengah**, baru 2 minggu, dengan atasan langsung (direktur), rekan sejawat, dan 1–2 anak buah. Setiap skenario menuliskan hierarkinya:
- `tokoh[].atasan`: id tokoh atasan, atau `pemain`;
- `tokoh[].hubungan`: atasan | pimpinan | sejawat | anakBuah | lintasDivisi | luar.

Pembuka permainan menampilkan bagan hierarki. Bagan juga tersedia sebagai aplikasi **"Organisasi"** di desktop.

### 4.2 Jenis tugas (kanal)
| Kanal | Tampilan | Aturan |
|---|---|---|
| `email` | Jendela Surat. Kepala surat menampilkan **Dari, Kepada, CC** | Balasan bisa memuat pilihan CC |
| `chat` | Notifikasi lalu jendela messenger (seperti sekarang) | Tanpa CC |
| `telepon` | **Layar penuh**, menutup semua jendela. Landscape: kiri berisi foto, nama, jabatan, durasi berjalan, dan hitung mundur kecil; kanan berisi percakapan dan pilihan. Portrait: atas–bawah | Batas waktu per telepon (bawaan 90 detik). Lewat batas: telepon ditutup, dinilai Keliru, dan meter turun sesuai `lewatBatas` |
| `rapat` | **Layar penuh** seperti telepon. Kiri/atas berisi daftar peserta rapat (foto) dan durasi; kanan/bawah berisi percakapan | Beberapa pertanyaan berurutan dan satu batas waktu untuk seluruh rapat. Setelah tiap jawaban, tampil tanggapan; bila tidak terbaik, tampil **koreksi dari tokoh lain**. Tepat satu rapat per skenario, dan rapat adalah event akhir |

Paling banyak satu telepon atau rapat aktif sekaligus. Bila pemicu telepon tiba saat telepon lain masih berlangsung, telepon itu mengantre dan muncul begitu yang pertama berakhir. Batas waktunya dihitung sejak muncul.

Telepon dan rapat **tidak bisa ditutup** sebelum dijawab atau waktunya habis. Memuat ulang tablet langsung menampilkannya lagi, dengan sisa waktu yang sama (dihitung server dari detik permainan).

### 4.3 Alur berantai
Setiap tugas punya `pemicu`:
- `pemicu: awal`: muncul saat peserta mulai (detik bergabung, atau detik mulai bila bergabung sebelum mulai);
- `pemicu: { setelah: <id>, saat: dijawab | muncul, jedaDetik: <n> }`: muncul `jedaDetik` (bawaan 0) setelah tugas `<id>` dijawab atau muncul.

`peran` setiap tugas:
- `utama`: rantai utama;
- `sampingan`: tidak menahan rantai, tetapi wajib dibalas;
- `info`: tanpa interaksi, misalnya pengumuman.

Syarat dari pilihan tertentu (`syarat`, seperti sekarang) tetap didukung untuk cabang cerita.

**Selesai bagi peserta** = rapat sudah selesai (semua pertanyaan dijawab atau waktunya habis) **dan** semua tugas `sampingan` yang sudah muncul sudah dijawab. Bila rapat selesai tetapi masih ada sampingan yang menunggu, tablet menampilkan pengingat dari anak buah (teks di skenario: `pengingatSampingan`), dan permainan berlanjut.

**Waktu:** timer kelas 40 menit (`durasiMenit: 40`), dimulai trainer, tetap serentak. Peserta yang selesai lebih awal melihat layar **"Pekerjaan hari ini selesai"**:
- yang tampil: Bintang, meter Kepercayaan, waktu selesai, dan nilai 5 aspek;
- **tanpa pembahasan dan tanpa kunci jawaban**, supaya peserta lain tidak bisa mengintip;
- email penutup CEO tampil di sini.

Laporan lengkap (pembahasan) tampil saat **sesi SELESAI**. Sesi SELESAI bila:
- timer habis; atau
- trainer menekan Akhiri; atau
- **semua peserta terdaftar sudah selesai** (baru).

Peserta yang terlambat bergabung memulai rantai dari detik bergabung, tetapi tetap dibatasi timer kelas.

### 4.4 Jawaban dan CC
Jenis interaksi tetap: `pilih`, `grafik`, `angka`, `tandai`, `urutkan`. Satu pilihan baru dalam `pilih`/`grafik`: pilihan boleh berupa **teks penolakan** di antara pilihan bergambar. Ini untuk jawaban jebakan, dan format yang ada sudah cukup: pilihan tanpa `grafik`.

Email boleh memuat `cc`:
```yaml
cc:
  kandidat: [laras, harjono, bayu, rudi]   # kotak centang yang tampil
  wajib: [laras]                            # harus dicentang
  dilarang: [harjono]                       # tidak boleh dicentang
  kepercayaanSalah: -5                      # per pelanggaran
  saran: "Libatkan atasan saat ..."         # masuk Saran Perbaikan bila salah
```
`Jawaban` mendapat bidang opsional `cc: string[]`. CC **hanya memengaruhi meter Kepercayaan**, tidak memengaruhi aspek maupun Bintang. Kepada untuk balasan otomatis berisi pengirim.

## 5. Penilaian

### 5.1 Lima aspek
| Kode | Aspek | Yang diuji |
|---|---|---|
| **KD** | Ketelitian Data | Kelengkapan, keabsahan, keterbandingan data; berani menolak data yang belum lengkap |
| **VD** | Visualisasi Data | Memilih grafik sesuai pertanyaan dan menyajikannya jelas dan jujur |
| **ID** | Interpretasi Data | Membaca angka, pola, dan metrik dengan benar |
| **MI** | Membangun Insight | Merumuskan pertanyaan yang tepat dan menghubungkan data menjadi temuan |
| **RB** | Rekomendasi Bisnis | Saran yang bisa dijalankan, menyebut biaya dan dampak, diuji dulu |

Setiap skenario: setiap aspek **minimal 3 penilaian**.

### 5.2 Mutu jawaban
Setiap hasil berisi `mutu: terbaik | cukup | keliru` (menggantikan `poin`), `aspek` diambil dari tugas, dan `kepercayaan` (▲▼).

**Nilai mutu:** terbaik = 1, cukup = 0,5, keliru = 0. Tidak dijawab = keliru.

**Pembagi:** semua penilaian yang pasti muncul (tugas tanpa `syarat`, termasuk sampingan, telepon, dan setiap pertanyaan rapat). Tugas yang belum sempat muncul saat waktu habis dihitung keliru. Dengan begitu, peserta yang berhenti di tengah tidak mendapat rata-rata tinggi dari sedikit jawaban. Tugas bersyarat hanya dihitung bila muncul.

Tugas boleh punya `aspekBonus`: bila dijawab terbaik, aspek itu mendapat **+0,5** pada nilai akhirnya (maks. 10).

### 5.3 Rumus
- **Nilai aspek (1–10, satu desimal)** = 1 + 9 × rata-rata nilai mutu penilaian aspek itu, ditambah bonus, maks. 10.
- **Bintang (0,00–5,00, dua desimal)** = 5 × rata-rata nilai mutu **semua** penilaian. Murni mutu, tanpa kecepatan.
- **Meter Kepercayaan (0–100%)** dimulai di 50, lalu ditambah semua ▲▼ jawaban, ▼ pelanggaran CC, dan ▼ telepon atau rapat yang lewat batas. Nilainya dibatasi 0–100 di setiap langkah. Saat peserta selesai, meter mendapat **bonus selesai cepat**.
- **Bonus selesai cepat** = ⌊sisa menit ÷ 2⌋. Selesai di menit 10 dari 40 berarti +15. Bonus hanya diberikan bila peserta selesai sebelum waktu habis **dan Bintang ≥ 2,50** (pengaman dari asal klik). Bonus ini ditambahkan ke meter (tetap maks. 100) dan ke skor papan.
- **Akhir cerita:**
  - Hebat bila Bintang ≥ 4,00;
  - Cukup bila 2,50–3,99;
  - Perlu Belajar bila < 2,50.
- **Skor papan peringkat** = Bintang × 20 (0–100) + bonus selesai cepat + bonus jawaban cepat (+0,1 per jawaban terbaik dalam 2 menit sejak muncul, seperti sekarang). Ditampilkan dengan satu desimal. Penentu seri: waktu selesai lebih awal, lalu waktu jawaban terakhir.

### 5.4 Poin Kunci dan Saran Perbaikan
- **Poin Kunci** disusun otomatis:
  - "Kekuatan": 2 aspek tertinggi yang nilainya ≥ 7;
  - "Perlu diasah": 1–2 aspek terendah yang nilainya < 7;
  - plus satu kalimat waktu, misalnya "Selesai di menit 18 dari 40" atau "Belum selesai saat waktu habis".
  - Kalimat per aspek ditulis sekali di mesin (`teksAspek`), bukan per skenario.
- **Saran Perbaikan:** setiap tugas boleh punya `saran:` yang tampil bila jawabannya tidak terbaik. CC yang salah menambahkan `cc.saran`. Saran yang sama tampil satu kali saja. Saran diurutkan menurut aspek terlemah dulu, maksimal 6 butir.

## 6. Format skenario (ringkas)

```yaml
id: fmcg
judul: Seruni Pangan
industri: FMCG
tingkat: 2
durasiMenit: 40
pembuka: { cerita: ..., peran: ... }
pemain: { jabatan: Manajer Analitik Bisnis, atasan: laras }
tokoh:
  - { id: laras, nama: Ibu Laras Pramesti, jabatan: Direktur Pemasaran & Penjualan, atasan: harjono, hubungan: atasan, foto: foto/fmcg/laras.jpg }
lampiran: { ... seperti sekarang ... }
tugas:
  - id: t1
    kanal: email
    peran: utama
    pemicu: awal
    aspek: MI
    dari: laras
    kepada: [pemain]
    cc: [bayu]                   # CC surat masuk (tampilan)
    judul: ...
    isi: ...
    interaksi: { jenis: pilih, pilihan: [ { id: A, teks: ..., hasil: { mutu: keliru, kepercayaan: -5, balasan: ... } } ] }
    balasCc: { kandidat: [...], wajib: [], dilarang: [harjono], kepercayaanSalah: -5, saran: ... }
    saran: ...
  - id: tel1
    kanal: telepon
    peran: utama                 # telepon menahan rantai bila utama
    pemicu: { setelah: t4, saat: muncul, jedaDetik: 20 }
    batasDetik: 90
    lewatBatas: { mutu: keliru, kepercayaan: -10, balasan: "Halo? ... Ya sudah." }
  - id: rapat
    kanal: rapat
    peran: utama
    pemicu: { setelah: t9, saat: dijawab }
    batasDetik: 360
    hadir: [harjono, melinda, laras, yosef, bayu]
    pembuka: "Baik, langsung saja ..."
    pertanyaan:
      - { id: r1, dari: harjono, aspek: ID, isi: ..., interaksi: { ... hasil: { mutu: keliru, kepercayaan: -10, tanggapan: { dari: bayu, teks: "Izin menambahkan ..." } } } }
pengingatSampingan: { dari: bayu, teks: "Bos, masih ada email yang belum dibalas." }
akhir: { hebat: ..., cukup: ..., perluBelajar: ... }
debrief: [ ... ]
```

`skenario/README.md` ditulis ulang untuk format ini.

**Pemeriksaan (`cek-skenario`)**:
- id unik; rujukan tokoh, lampiran, dan pemicu sah;
- rantai tanpa siklus, dan setiap tugas bisa muncul;
- tepat satu `rapat`, dan rapat adalah ujung rantai utama;
- tidak ada telepon yang dipicu setelah rapat;
- setiap aspek ≥ 3 penilaian;
- setiap interaksi punya tepat satu hasil `terbaik`;
- `balasCc` hanya di email, dan `wajib` ∩ `dilarang` = ∅;
- `batasDetik` telepon 30–300;
- isi CSV cocok dengan lampiran (seperti sekarang).

## 7. Server
- `Permainan` ditulis ulang (tetap murni dan deterministik; detik disuntikkan). Fungsi baru:
  - `muncul()` berdasarkan pemicu;
  - `kedaluwarsa()` untuk telepon dan rapat;
  - `selesaiDetik()`;
  - `nilaiAspek()`, `bintang()`, `kepercayaan()`, `bonusWaktu()`;
  - `poinKunci()`, `saran()`.
- Aksi: `daftar`, `timer`, `baca`, `jawab` (args `pesan`, opsional `pertanyaan` untuk rapat, `jawaban` dengan `cc` opsional). Semua lewat `Sesi.act()`.
- **Telepon dan rapat dibuka tanpa aksi.** Keduanya "aktif" sejak muncul. Peserta tidak bisa menghindarinya, dan putar ulang tetap sama.
- `SesiGame.status` = SELESAI juga bila semua peserta terdaftar sudah selesai. Dihitung dari state, tanpa aksi baru.
- `StateTablet` tetap tanpa kunci jawaban. Bidang baru:
  - `aktif`: telepon/rapat yang sedang berlangsung, beserta sisa detiknya;
  - `selesai`: detik selesai dan ringkasan nilai tanpa pembahasan.
- Rapat dikirim per pertanyaan: hanya pertanyaan yang sudah terbuka. Tanggapan dan koreksi dikirim setelah dijawab.
- Proyektor (`StateProyektor`): nama, skor papan, Bintang, status (main/selesai), dan jumlah selesai. Tetap tanpa isi atau jawaban.
- Konsol GM: kolom kemajuan per peserta (`Tugas 4/9`, `Rapat`, `Selesai 18:20`) dan jumlah peserta selesai.
- Ekspor M5 disesuaikan:
  - **PDF halaman 1:** Bintang, meter, waktu selesai, 5 aspek (batang 1–10 dan rata-rata kelas), Poin Kunci, Saran Perbaikan, akhir cerita;
  - **PDF halaman 2:** pembahasan per tugas (dengan jawaban peserta, jawaban terbaik, dan tanggapan);
  - **Rekap Excel:** kolom 5 aspek, Bintang, meter, waktu selesai, dan bonus;
  - laporan tetap tanpa peringkat.
- Naskah Excel (`npm run naskah`) mendukung bidang baru: teks tugas, pertanyaan rapat, tanggapan, saran, dan pengingat.

## 8. Tampilan tablet
- **Taskbar di atas.** Isinya: logo, tombol aplikasi (Surat, File, Organisasi), Bintang 0,00, meter %, aspek tidak ditampilkan saat bermain, sisa waktu, dan jam kantor.
- **Responsif.** Diuji di **1280×800 (landscape)** dan **800×1280 (portrait)**, dan tetap layak hingga 1024×768.
  - Portrait: jendela memenuhi layar; daftar surat dan isi surat bergantian dengan tombol "← Kembali"; folder menjadi menu.
  - Lembar kerja bisa digeser ke samping; grafik mengikuti lebar layar.
- **Tanpa teks terpotong:**
  - Daftar surat: nama di baris sendiri dan utuh (dibungkus bila panjang), jam dan status di baris kedua, lalu judul dan cuplikan 2 baris.
  - Kepala surat: nama dan jabatan dibungkus, tidak dipotong.
  - Pop-up skor dipindah ke pojok bawah, tidak menutupi kepala surat.
  - Huruf grafik minimal 12 px (sumbu, legenda, label).
  - Uji e2e memeriksa tidak ada elemen teks penting yang terpotong (`scrollWidth > clientWidth` pada nama, jabatan, dan judul) di kedua orientasi.
- **Layar telepon dan rapat** seperti bagian 4.2, termasuk hitung mundur kecil "sisa 0:48". Durasi berjalan naik.
- **Pilihan CC:** kotak centang berisi nama dan jabatan, di atas tombol Kirim pada email ber-`balasCc`.
- **Layar selesai** dan **laporan akhir** (dokumen) menampilkan 5 aspek, Poin Kunci, dan Saran Perbaikan.
- Pop-up skor menampilkan mutu ("Jawaban terbaik"/"Cukup"/"Kurang tepat") dan ▲▼ meter. Angka aspek tidak ditampilkan saat bermain.

## 9. Proyektor dan GM
- **Proyektor:**
  - timer;
  - papan skor (skor papan satu desimal dan Bintang);
  - tanda ✓ untuk peserta yang selesai;
  - "n peserta selesai";
  - podium seperti sekarang.
- **GM:**
  - kemajuan per peserta;
  - pengaturan durasi tetap dari skenario (40);
  - Akhiri, Ekspor, dan Reset seperti M5.

## 10. Pengujian
- **Mesin:** pemicu (awal, setelah dijawab/muncul, jeda), sampingan tidak menahan rantai, syarat selesai, telepon kedaluwarsa, rapat per pertanyaan dan batas total, CC (wajib/dilarang), rumus aspek/Bintang/meter/bonus (termasuk pengaman Bintang ≥ 2,50), Poin Kunci, Saran, akhir cerita, peserta terlambat, jeda timer.
- **Kunci:** `tampilan()`/`StateTablet` tidak memuat `mutu`, `benar`, `barisBenar`, `urutanBenar`, `toleransi`, `tanggapan` yang belum dijawab, pertanyaan rapat yang belum terbuka, atau `saran` sebelum SELESAI.
- **Server:** sesi otomatis SELESAI saat semua peserta selesai; proyektor tanpa isi.
- **Bot:** 28 bot memainkan FMCG penuh.
- **Ekspor:** PDF dan XLSX dengan kolom baru.
- **Pemeriksaan skenario:** semua aturan bagian 6.
- **E2E Playwright:** kedua orientasi, telepon (tidak bisa ditutup, muat ulang tetap tampil), rapat, CC, layar selesai, cek teks terpotong, tangkapan layar.

## 11. Urutan kerja dan storyboard lama
1. **Tahap 1, Mesin v2 + FMCG:** mesin, server, pemeriksaan, skenario `skenario/fmcg/` (CSV dan foto tokoh), tes. Mesin dan skenario lama dihapus.
2. **Tahap 2, Tampilan tablet:** taskbar atas, responsif, telepon, rapat, CC, layar selesai, perbaikan teks terpotong.
3. **Tahap 3, Laporan, ekspor, GM, proyektor:** sesuai bagian 7 dan 9.
4. **Tahap 4, Storyboard lama ditulis ulang** ke format baru, satu per satu. Setiap storyboard **disetujui pemilik sebelum dibuat YAML-nya**: Ritel, lalu Perbankan, Manufaktur, Logistik, SDM. `00_Ikhtisar.md` diperbarui.

Tahap 1–3 adalah satu rencana kerja (setelah tahap 3, FMCG bisa dimainkan penuh di kelas). Tahap 4 memakai rencana sendiri per storyboard.

**Cabang:** `rombak-v2` dari `m5-ekspor`. M5 digabung ke `main` setelah pemilik menyelesaikan uji tablet M5. Rombak v2 digabung ke `main` setelah tahap 3 disetujui.

## 12. Keputusan yang saya ambil (mohon diperiksa)
1. Nilai mutu terbaik/cukup/keliru = 1/0,5/0. Aspek ditampilkan dengan satu desimal.
2. Bonus selesai cepat = ⌊sisa menit ÷ 2⌋, hanya bila Bintang ≥ 2,50. Bonus masuk ke meter dan skor papan.
3. Skor papan = Bintang × 20 + bonus waktu + bonus jawaban cepat 0,1. Penentu seri: waktu selesai.
4. Peserta yang selesai lebih awal melihat nilai tanpa pembahasan. Pembahasan tampil setelah sesi selesai.
5. Sesi otomatis selesai saat semua peserta selesai.
6. Aspek bonus (FMCG T4) = +0,5 pada nilai aspek kedua.
7. Aplikasi "Organisasi" di desktop untuk melihat hierarki.
8. Telepon yang `peran: utama` menahan rantai sampai dijawab atau ditutup.
9. Pembagi Bintang dan aspek = semua penilaian yang pasti muncul; yang belum muncul saat waktu habis dihitung keliru.
10. Telepon mengantre bila ada telepon lain yang masih berlangsung.
11. Mesin lama dihapus (pilihan B). Sampai Tahap 4, hanya FMCG yang bisa dimainkan.

## 13. Diserahkan ke pembangun
- Nama berkas dan komponen.
- Detail gaya CSS.
- Tata letak tepat layar selesai.
- Bentuk persis pesan WebSocket.
- Angka per baris CSV FMCG (selama total di storyboard cocok).
- Foto tokoh FMCG (AI, dicatat di `KREDIT.md`).
