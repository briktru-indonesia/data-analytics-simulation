# Storyboard 1: Sentosa Mart, "Benarkah Kita Harus Menutup Gerai?"

**Industri:** Ritel / FMCG · **Tingkat:** ★☆☆ Dasar · **Durasi:** 40 menit · **Keputusan:** 12

## Ringkasan

**Sentosa Mart** adalah jaringan minimarket dengan **120 gerai** di Jawa Barat, Jawa Tengah, DKI, dan Banten. Dasbor penjualan Q3 menunjukkan penjualan **turun 7,9% (dibulatkan "8%")** dibanding Q2. CEO, **Pak Bonar Situmorang**, meminta usulan **gerai mana yang harus ditutup** dalam rapat direksi akhir hari ini.

Pemain berperan sebagai **Analis Data** yang baru 2 minggu bergabung di Divisi Komersial.

**Kebenaran tersembunyi:** penurunan riil hanya **±4,3%**. Sebagian "penurunan" disebabkan **data September 14 gerai belum masuk** (migrasi kasir). Dua pertiga penurunan riil terpusat di **6 gerai Jawa Barat** yang aksesnya terganggu proyek flyover. **Menutup gerai bukan jawaban**.

## Tokoh

| Nama | Jabatan | Sifat |
|---|---|---|
| **Ibu Ratna Widjaja** | Direktur Komersial (atasan pemain) | Tegas, suka ringkas, menghargai kejujuran |
| **Dimas Prakoso** | Analis Senior (mentor) | Santai, suka bertanya balik lewat chat |
| **Sari Anggraeni** | Data Engineer, Tim IT | Teliti, cepat merespons |
| **Pak Hendra Saputra** | Manajer Regional Jawa Barat | Defensif, yakin masalahnya kompetitor |
| **Ayu Lestari** | Manajer Marketing | Antusias, ingin promonya dianggap sukses |
| **Pak Gunawan Halim** | CFO | Skeptis terhadap grafik, detail pada angka |

## Data lampiran

| File | Isi | Jebakan |
|---|---|---|
| `penjualan_q3.xlsx` | Penjualan bulanan per gerai, Q2–Q3 | 14 gerai bernilai **0** di September; 37 baris transaksi **duplikat** (Rp0,1 M) |
| `ringkasan_wilayah.xlsx` | Penjualan per wilayah & per gerai | Penurunan Jabar terpusat di 6 gerai koridor flyover |
| `promo_b2g1.xlsx` | 30 gerai ikut promo "Beli 2 Gratis 1" vs 90 gerai lain | Gerai promo dipilih dari gerai yang **memang sudah ramai** |
| `karyawan_vs_penjualan.png` | Diagram sebar: jumlah karyawan vs penjualan | Gerai besar punya karyawan lebih banyak **dan** penjualan lebih tinggi |

Angka kunci: Q2 = **Rp49,2 M**. Q3 di dasbor = **Rp45,3 M** (−7,9%). Q3 setelah data September dilengkapi (+Rp1,9 M) dan duplikat dibuang (−Rp0,1 M) = **Rp47,1 M** (**−4,3%**). Penurunan riil Rp2,1 M, dengan **Rp1,4 M (67%)** dari 6 gerai Jabar.

---

## Alur

### B1 · Menit 00 · Email · Ibu Ratna: "Selamat datang, langsung kerja ya"
> Halo! Maaf langsung serius di hari ke-14 kamu. Pak Bonar lihat dasbor: penjualan Q3 turun 8%. Beliau minta daftar gerai yang ditutup untuk rapat direksi jam 5 sore. Sebelum mulai mengolah data, apa yang menurutmu harus kita jawab dulu?

**Interaksi:** Pilih balasan

| Pilihan | Skor | Balasan Ratna |
|---|---|---|
| A. "Saya urutkan 120 gerai dari penjualan terendah, Bu. Sepuluh terbawah jadi kandidat tutup." | PB+0 ▼5 | "Cepat, tapi kita belum tahu apakah gerai terbawah itu memang masalahnya." |
| **B. "Pertama, apakah angka 8% itu benar? Lalu, penurunannya merata atau terpusat (wilayah, gerai, kategori), dan apa penyebabnya? Baru setelah itu kita bahas tutup gerai."** | **PB+3 ▲10** | "Nah, itu pertanyaan yang tepat. Silakan." |
| C. "Berapa biaya yang perlu dihemat? Dari situ kita hitung berapa gerai yang perlu ditutup." | PB+1 | "Itu pertanyaan Pak Gunawan nanti. Kita perlu tahu dulu masalahnya apa." |

### B2 · Menit 03 · Email · Sari (IT): data penjualan
> Ini data penjualan per gerai Q2–Q3 yang diminta Bu Ratna. 📎 `penjualan_q3.xlsx`

**Interaksi:** Tandai data. Pemain membuka tabel dan mengetuk baris yang mencurigakan, lalu memilih tindakan.
- Baris yang benar ditandai: 14 gerai bernilai 0 di September (**KD+2**), baris duplikat (**KD+1**).

| Tindakan | Skor | Balasan Sari |
|---|---|---|
| A. Langsung jumlahkan dan laporkan | KD+0 ▼5 | (tidak ada balasan) |
| **B. Tanyakan ke Sari soal nilai 0 dan duplikat sebelum dipakai** | **▲10** | "Betul! 14 gerai itu baru migrasi kasir di September, datanya belum terunggah. Duplikat juga dari migrasi. Saya kejar, kira-kira 15 menit lagi." |
| C. Hapus semua gerai bernilai 0 dari analisis | KD+0 | "Hati-hati, gerainya buka kok, cuma datanya belum masuk." |

### B3 · Menit 07 · Chat langsung · Dimas
> Dimas: Hei analis baru 👋 Sari bilang ada data bolong. Kalau September 14 gerai itu kira-kira Rp1,9 M dan duplikat Rp0,1 M, penurunan aslinya berapa persen dibanding Q2 Rp49,2 M?

**Interaksi:** Isi angka. Jawaban **4,3%** (toleransi ±0,2).

| Jawaban | Skor | Balasan Dimas |
|---|---|---|
| **4,1–4,5%** | **AI+3 ▲5** | "Mantap. Jadi bukan 8%, tapi sekitar 4%. Masih turun, tapi ceritanya beda." |
| Lainnya | AI+0 | "Coba lagi: (45,3 + 1,9 − 0,1) = 47,1. Lalu bandingkan dengan 49,2." *(jawaban benar diperlihatkan)* |

### B4 · Menit 10 · Email · Pak Hendra (Jabar): "Ini gara-gara kompetitor"
> Saya yakin Jabar turun karena minimarket kompetitor buka di banyak titik. Usul saya: diskon 20% se-Jawa Barat. 📎 `ringkasan_wilayah.xlsx`

| Pilihan | Skor | Balasan Hendra |
|---|---|---|
| A. "Setuju Pak, saya masukkan usulan diskon 20%." | AI+0 ▼5 | "Terima kasih." *(Ratna kemudian: "Dasarnya apa?")* |
| **B. "Pak, dari data, 67% penurunan riil berasal dari 6 gerai di koridor flyover. Gerai Jabar lain stabil. Apakah kompetitor juga buka di sana, atau aksesnya yang terganggu?"** | **AI+3 ▲10** | "Hmm... benar, jalan di depan 6 gerai itu ditutup sejak Agustus. Saya kira itu tidak berpengaruh sebesar itu." |
| C. "Data kita tidak mencatat kompetitor, jadi saya tidak bisa menilai, Pak." | AI+1 | "Ya sudah." |

### B5 · Menit 13 · Chat langsung · Ayu (Marketing)
> Ayu: Promo B2G1 sukses besar! 🎉 Gerai yang ikut promo penjualannya 15% lebih tinggi dari gerai lain. Bisa bantu bilang ke Bu Ratna supaya promo diperluas ke semua gerai? 📎 `promo_b2g1.xlsx`

Isi lampiran: gerai promo Rp152 jt/bulan vs lainnya Rp132 jt. **Sebelum promo**, gerai promo sudah Rp148 jt vs Rp133 jt.

| Pilihan | Skor | Balasan Ayu |
|---|---|---|
| A. "Keren! Saya rekomendasikan diperluas." | AI+0 ▼5 | "Yeay!" *(Gunawan nanti mempertanyakan biaya promo)* |
| **B. "Gerai promo memang sudah 11% lebih ramai sebelum promo. Kenaikan riilnya sekitar 3–4%. Bagaimana kalau kita uji dulu di 20 gerai acak vs 20 gerai pembanding?"** | **AI+3 PB+1 ▲10** | "Oh... iya, gerainya dipilih yang ramai. Oke, uji dulu masuk akal." |
| C. "Promonya tidak berhasil." | AI+0 | "Kok begitu? Penjualannya naik kok!" |

### B6 · Menit 16 · Email · Ibu Ratna: grafik untuk rapat
> Tolong siapkan satu grafik: tren penjualan **mingguan** (13 minggu Q3) untuk **4 wilayah**, untuk slide direksi.

**Interaksi:** Pilih grafik

| Pilihan | Skor |
|---|---|
| **A. Grafik garis, 4 garis berwarna, label wilayah di ujung garis** | **VD+3 ▲5** |
| B. 13 diagram pie (satu per minggu) | VD+0 ▼5 |
| C. Diagram batang 3D bertumpuk | VD+1 |

Balasan Ratna (A): "Rapi, langsung terlihat Jabar turun di pertengahan Agustus."

### B7 · Menit 19 · Email · Sari: data September sudah lengkap
> Data 14 gerai September sudah masuk, duplikat sudah dibersihkan. Total Q3 sekarang Rp47,1 M.

**Konteks:** jika di B3–B6 pemain sudah mengirim angka "8%" ke siapa pun (mis. memilih B4-A), angka lama itu sudah beredar.

| Pilihan | Skor | Balasan Ratna |
|---|---|---|
| A. Tidak perlu memberi tahu siapa-siapa, angka baru dipakai di slide akhir | IR+0 ▼5 | — |
| **B. Kirim email koreksi singkat ke Ibu Ratna dan Dimas: angka resmi Q3 kini −4,3%, sebabnya, dan apa yang berubah dari analisis** | **IR+2 KD+1 ▲10** | "Terima kasih sudah proaktif. Lebih baik ketahuan sekarang daripada di depan direksi." |
| C. Tunggu sampai rapat, lalu jelaskan secara lisan | IR+1 | "Lain kali kabari saya lebih awal ya." |

### B8 · Menit 22 · Chat langsung · Pak Gunawan (CFO)
> Gunawan: Saya lihat draf grafik total penjualan kamu. Batangnya Q3 kelihatan anjlok setengah dari Q2. Separah itu?

Draf grafik memakai sumbu Y yang dimulai dari Rp45 M.

| Pilihan | Skor | Balasan Gunawan |
|---|---|---|
| A. "Ya Pak, turunnya signifikan." | VD+0 ▼10 | "Angka saya bilang 4%. Grafik kamu menyesatkan." |
| **B. "Tidak Pak, sumbunya terpotong mulai Rp45 M. Turunnya 4,3%. Saya perbaiki sumbunya mulai dari 0 dan beri label angka."** | **VD+3 ▲10** | "Bagus. Direksi sering salah baca karena itu." |
| C. "Itu pengaturan otomatis Excel, Pak." | VD+0 ▼5 | "Excel bukan alasan." |

### B9 · Menit 26 · Email · Pak Hendra: "Tambah karyawan!"
> Lihat diagram ini: gerai dengan karyawan lebih banyak penjualannya lebih tinggi. Kalau 6 gerai saya ditambah 2 karyawan, penjualan pasti naik. 📎 `karyawan_vs_penjualan.png`

| Pilihan | Skor | Balasan Hendra |
|---|---|---|
| A. "Setuju Pak, korelasinya kuat." | AI+0 ▼5 | — |
| **B. "Gerai besar memang butuh karyawan lebih banyak dan juga lebih ramai. Karyawan belum tentu penyebab penjualan. Untuk 6 gerai itu masalahnya akses jalan, jadi tambah karyawan belum tentu membantu."** | **AI+3 ▲5** | "Masuk akal. Jadi apa yang bisa saya lakukan?" → membuka **B9b** |
| C. "Datanya tidak cukup, Pak." | AI+1 | "Lalu?" |

**B9b (hanya jika memilih B)** · pemain memilih 1 saran: **(a) spanduk arah & layanan antar sementara selama proyek flyover** (IR+1), (b) tutup sementara, (c) diskon 20%.

### B10 · Menit 30 · Email · Ibu Ratna: rangkuman untuk CEO
> Pak Bonar hanya mau baca 3 poin. Kirim rangkumanmu.

**Interaksi:** Pilih rangkuman

| Pilihan | Skor |
|---|---|
| A. 12 grafik dan tabel lengkap, "silakan Bapak simpulkan" | IR+0 ▼10 |
| **B. (1) Penurunan riil 4,3%, bukan 8%; selisihnya karena data gerai yang belum masuk. (2) Dua pertiga penurunan dari 6 gerai Jabar yang aksesnya terganggu flyover, sifatnya sementara. (3) Rekomendasi: jangan tutup gerai; dukung 6 gerai selama proyek; uji promo B2G1 secara terkontrol sebelum diperluas.** | **IR+3 ▲15** |
| C. "Tutup 10 gerai dengan penjualan terendah untuk menghemat biaya." | IR+0 ▼15 |

### B11 · Menit 34 · Chat langsung · Dimas
> Dimas: Direksi pasti tanya: "Seberapa yakin kamu flyover penyebabnya?" Kamu jawab apa?

| Pilihan | Skor |
|---|---|
| A. "100% yakin." | IR+0 |
| **B. "Cukup yakin: penurunan mulai minggu yang sama dengan penutupan jalan, dan gerai Jabar lain stabil. Untuk memastikan, kita pantau penjualan setelah jalan dibuka kembali."** | **IR+3 ▲5** |
| C. "Tidak tahu, itu cuma dugaan." | IR+0 ▼5 |

### B12 · Menit 38 · Email · Pak Bonar (CEO)
Isi email ditentukan oleh akhir cerita (lihat bawah). Tidak ada keputusan; ini penutup.

---

## Akhir cerita

| Akhir | Syarat | Email Pak Bonar |
|---|---|---|
| **Hebat** | ≥ 80% | "Rapat tadi berjalan baik. Kita tidak menutup gerai, dan saya minta kamu ikut memantau 6 gerai Jabar. Selamat datang di Sentosa Mart." |
| **Cukup** | 50–79% | "Terima kasih. Ada beberapa angka yang harus dikoreksi di rapat, tapi arahnya benar. Ke depan, pastikan data dicek sebelum dikirim." |
| **Perlu Belajar** | < 50% | "Rapat ditunda. Angka yang kami terima tidak konsisten. Tolong duduk bersama Dimas untuk mengulang analisis." |

## Bahan debrief trainer

1. **Jangan percaya dasbor mentah-mentah.** Angka 0 bisa berarti "tidak ada penjualan" atau "data belum masuk".
2. **Pecah dulu masalahnya** (wilayah → gerai → minggu) sebelum menyimpulkan.
3. **Bias seleksi:** membandingkan kelompok yang sejak awal berbeda (gerai promo yang sudah ramai).
4. **Korelasi ≠ sebab-akibat:** jumlah karyawan dan penjualan sama-sama dipengaruhi ukuran gerai.
5. **Sumbu terpotong** membuat perubahan kecil tampak dramatis.
6. **Koreksi dengan jujur dan cepat** menaikkan kepercayaan, bukan menurunkannya.
