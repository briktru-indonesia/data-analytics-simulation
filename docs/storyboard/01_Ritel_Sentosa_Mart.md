# Storyboard 1: Sentosa Mart, "Benarkah Kita Harus Menutup Gerai?"

**Industri:** Ritel / FMCG · **Tingkat:** ★☆☆ Dasar · **Durasi:** 30 menit · **Keputusan:** 10
**Kompetensi (keputusan utama):** RD 2 · KV 2 · ID 3 · MI 3

## Ringkasan

**Sentosa Mart** adalah jaringan minimarket dengan **120 gerai** di Jawa Barat, Jawa Tengah, DKI, dan Banten. Dasbor penjualan Q3 menunjukkan penjualan **turun 7,9% (dibulatkan "8%")** dibanding Q2. CEO, **Pak Bonar Situmorang**, meminta usulan **gerai mana yang harus ditutup** dalam rapat direksi sore ini.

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

| Lampiran | Isi | Jebakan |
|---|---|---|
| `penjualan_q3` (tabel contoh 20 gerai) | Penjualan bulanan per gerai, Juli–September | 3 gerai bernilai **0** di September; 2 baris **duplikat** |
| `ringkasan_wilayah` (tabel) | Penjualan Q2 vs Q3 per wilayah & 6 gerai koridor flyover | Penurunan Jabar terpusat di 6 gerai |
| `promo_b2g1` (tabel) | 30 gerai promo vs 90 gerai lain, sebelum & sesudah promo | Gerai promo dipilih dari gerai yang **sudah ramai** |
| `mingguan_wilayah` (grafik) | Penjualan mingguan 13 minggu × 4 wilayah | Jabar turun mulai minggu ke-7 |

Angka kunci: Q2 = **Rp49,2 M**. Q3 di dasbor = **Rp45,3 M** (−7,9%). Q3 setelah data September dilengkapi (+Rp1,9 M) dan duplikat dibuang (−Rp0,1 M) = **Rp47,1 M** (**−4,3%**). Penurunan riil Rp2,1 M: **Rp1,4 M (67%)** dari 6 gerai flyover, Rp0,7 M dari 114 gerai lain.

Notasi: `ID+3 ▲10` = Interpretasi Data +3 poin, Kepercayaan Pimpinan naik 10. **Tebal** = pilihan terbaik. *Chat langsung* muncul di tengah layar ("Balas Sekarang"); tidak ada batas waktu, tapi skor live dan waktu jawaban terakhir (penentu seri) tetap berjalan.

---

## Alur

### K1 · Menit 00 · Email · Ibu Ratna: "Selamat datang, langsung kerja ya" · **MI**
> Halo! Maaf langsung serius di hari ke-14 kamu. Pak Bonar lihat dasbor: penjualan Q3 turun 8%. Beliau minta daftar gerai yang ditutup untuk rapat direksi sore ini. Sebelum mengolah data, apa yang menurutmu harus kita jawab dulu?

| Pilihan | Skor | Balasan Ratna |
|---|---|---|
| A. "Saya urutkan 120 gerai dari penjualan terendah, Bu. Sepuluh terbawah jadi kandidat tutup." | MI+0 ▼5 | "Cepat, tapi kita belum tahu apakah gerai terbawah itu memang masalahnya." |
| **B. "Pertama, apakah angka 8% itu benar? Lalu, penurunannya merata atau terpusat (wilayah, gerai), dan apa penyebabnya? Baru setelah itu kita bahas tutup gerai."** | **MI+3 ▲10** | "Nah, itu pertanyaan yang tepat. Silakan." |
| C. "Berapa biaya yang perlu dihemat? Dari situ kita hitung berapa gerai yang ditutup." | MI+1 | "Itu pertanyaan Pak Gunawan nanti. Kita perlu tahu dulu masalahnya apa." |

### K2 · Menit 02 · Email · Sari (IT): data penjualan · **ID** · *Tandai data*
> Ini contoh data penjualan per gerai yang diminta Bu Ratna. Tolong tandai baris yang menurutmu tidak boleh langsung dipakai. 📎 `penjualan_q3`

| Hasil | Skor | Balasan Sari |
|---|---|---|
| **Tepat:** 3 gerai bernilai 0 di September + 2 baris duplikat | **ID+3 ▲10** | "Betul semua! Gerai itu baru migrasi kasir, datanya belum terunggah, totalnya 14 gerai. Duplikatnya juga dari migrasi. Saya kejar ya." |
| Sebagian: hanya sebagian baris bermasalah | ID+1 | "Ada yang terlewat. Cek lagi baris yang kembar." *(lalu menjelaskan semuanya)* |
| Salah / tidak menandai yang bermasalah | ID+0 ▼5 | "Hmm, gerai yang nol di September itu sebenarnya buka. Datanya saja yang belum masuk." |

### K3 · Menit 05 · Chat langsung · Dimas · **ID** · *Isi angka*
> Dimas: Hei analis baru 👋 Kalau September 14 gerai itu kira-kira Rp1,9 M dan duplikat Rp0,1 M, penurunan aslinya berapa persen dibanding Q2 Rp49,2 M?

Jawaban **4,3** (toleransi ±0,2).

| Hasil | Skor | Balasan Dimas |
|---|---|---|
| **Benar** | **ID+3 ▲5** | "Mantap. Jadi bukan 8%, tapi sekitar 4%. Masih turun, tapi ceritanya beda." |
| Salah | ID+0 | "(45,3 + 1,9 − 0,1) = 47,1. Bandingkan dengan 49,2: turun 4,3%." |

### K4 · Menit 08 · Email · Pak Hendra (Jabar): "Ini gara-gara kompetitor" · **ID**
> Saya yakin Jabar turun karena minimarket kompetitor buka di banyak titik. Usul saya: diskon 20% se-Jawa Barat. 📎 `ringkasan_wilayah`

| Pilihan | Skor | Balasan Hendra |
|---|---|---|
| A. "Setuju Pak, saya masukkan usulan diskon 20%." | ID+0 ▼5 | "Terima kasih." *(Ratna kemudian: "Dasarnya apa?")* |
| **B. "Pak, 67% penurunan riil berasal dari 6 gerai di koridor flyover; gerai Jabar lain stabil. Apakah kompetitor juga buka di sana, atau aksesnya yang terganggu?"** | **ID+3 MI+1 ▲10** | "Hmm... benar, jalan di depan 6 gerai itu ditutup sejak Agustus. Saya kira pengaruhnya tidak sebesar itu. Mungkin kita pasang spanduk arah dan layanan antar sementara." |
| C. "Data kita tidak mencatat kompetitor, jadi saya tidak bisa menilai, Pak." | ID+1 | "Ya sudah." |

### K5 · Menit 11 · Chat langsung · Ayu (Marketing) · **MI**
> Ayu: Promo B2G1 sukses besar! 🎉 Gerai yang ikut promo penjualannya 15% lebih tinggi dari gerai lain. Bantu bilang ke Bu Ratna supaya promo diperluas ke semua gerai ya? 📎 `promo_b2g1`

Isi lampiran: gerai promo Rp152 jt/bulan vs lainnya Rp132 jt. **Sebelum promo**, gerai promo sudah Rp148 jt vs Rp133 jt.

| Pilihan | Skor | Balasan Ayu |
|---|---|---|
| A. "Keren! Saya rekomendasikan diperluas ke semua gerai." | MI+0 ▼5 | "Yeay!" *(Gunawan kemudian mempertanyakan biaya promo)* |
| **B. "Gerai promo memang sudah 11% lebih ramai sebelum promo, jadi kenaikan riilnya sekitar 3–4%. Usul saya: uji dulu di 20 gerai acak vs 20 gerai pembanding selama sebulan, lalu putuskan."** | **MI+3 ID+1 ▲10** | "Oh... iya, gerainya dipilih yang ramai. Oke, uji dulu masuk akal." |
| C. "Hentikan promonya, tidak berhasil." | MI+0 | "Kok begitu? Penjualannya naik kok!" |

### K6 · Menit 14 · Email · Ibu Ratna: grafik untuk rapat · **RD** · *Pilih grafik*
> Tolong siapkan satu grafik: tren penjualan **mingguan** (13 minggu Q3) untuk **4 wilayah**, untuk slide direksi.

| Pilihan | Skor |
|---|---|
| **A. Grafik garis, 4 garis (satu per wilayah)** | **RD+3 ▲5** |
| B. 13 diagram pie (satu per minggu) | RD+0 ▼5 |
| C. Diagram batang bertumpuk per minggu | RD+1 |

Balasan Ratna (A): "Jenisnya pas. Sebentar, saya kirim catatan soal tampilannya."

### K7 · Menit 16 · Email · Ibu Ratna: "Direksi bingung membacanya" · **KV** · *Perbaiki grafik ini*
> Grafik garismu sudah benar, tapi waktu saya coba tunjukkan ke Dimas, ia butuh setengah menit untuk menemukan intinya. Legenda di bawah, empat warnanya mirip biru semua, judulnya "Penjualan Mingguan Q3". Apa yang kamu ubah?

| Pilihan | Skor | Balasan Ratna |
|---|---|---|
| **A. Judul berisi kesimpulan ("Jabar turun sejak minggu ke-7; wilayah lain stabil"), label wilayah langsung di ujung garis, Jabar diberi warna tegas dan wilayah lain abu-abu** | **KV+3 ▲10** | "Nah, sekarang dalam 3 detik orang langsung paham." |
| B. Tambahkan efek 3D dan bayangan supaya lebih menarik | KV+0 ▼5 | "Menarik, tapi makin susah dibaca." |
| C. Tampilkan label angka di semua 52 titik | KV+1 | "Lengkap, tapi jadi ramai sekali." |

### K8 · Menit 19 · Chat langsung · Pak Gunawan (CFO) · **KV**
> Gunawan: Saya lihat draf grafik total penjualan kamu. Batang Q3 kelihatan anjlok setengah dari Q2. Separah itu?

Draf grafik memakai sumbu Y yang dimulai dari Rp45 M.

| Pilihan | Skor | Balasan Gunawan |
|---|---|---|
| A. "Ya Pak, turunnya signifikan." | KV+0 ▼10 | "Angka saya bilang 4%. Grafik kamu menyesatkan." |
| **B. "Tidak Pak, sumbunya terpotong mulai Rp45 M. Turunnya 4,3%. Saya perbaiki: sumbu mulai dari 0 dan beri label angka."** | **KV+3 ▲10** | "Bagus. Direksi sering salah baca karena itu." |
| C. "Itu pengaturan otomatis Excel, Pak." | KV+0 ▼5 | "Excel bukan alasan." |

### K9 · Menit 22 · Email · Pak Gunawan: "Dari 49,2 ke 47,1, siapa penyumbangnya?" · **RD** · *Pilih grafik*
> Saya mau satu grafik yang menunjukkan dari mana saja penurunan Rp2,1 M itu berasal.

| Pilihan | Skor | Balasan Gunawan |
|---|---|---|
| **A. Batang horizontal perubahan per kelompok, diurutkan: 6 gerai flyover −Rp1,4 M, 114 gerai lain −Rp0,7 M** | **RD+3 ▲5** | "Jelas. Masalahnya terkonsentrasi." |
| B. Tabel 120 gerai dengan kolom selisih | RD+1 | "Saya harus menjumlah sendiri?" |
| C. Diagram pie penjualan Q3 per wilayah | RD+0 ▼5 | "Ini komposisi, bukan perubahan." |

### K10 · Menit 25 · Email · Ibu Ratna: rangkuman untuk CEO · **MI**
> Pak Bonar hanya mau baca 3 poin. Kirim rangkumanmu.

| Pilihan | Skor |
|---|---|
| A. 12 grafik dan tabel lengkap, "silakan Bapak simpulkan" | MI+0 ▼10 |
| **B. (1) Penurunan riil 4,3%, bukan 8%; selisihnya karena data 14 gerai belum masuk, sudah dikoreksi. (2) Dua pertiga penurunan dari 6 gerai Jabar yang aksesnya terganggu flyover, sifatnya sementara. (3) Rekomendasi: jangan tutup gerai; dukung 6 gerai selama proyek; uji promo B2G1 secara terkontrol sebelum diperluas.** | **MI+3 ▲15** |
| C. "Tutup 10 gerai dengan penjualan terendah untuk menghemat biaya." | MI+0 ▼15 |

### Menit 29 · Email · Pak Bonar (CEO) · penutup
Isi ditentukan oleh akhir cerita. Tidak ada keputusan.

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
4. **Pilih grafik sesuai pertanyaan:** tren → garis; perubahan per kelompok → batang diurutkan; komposisi bukan perubahan.
5. **Grafik yang jelas** punya judul berisi kesimpulan, label langsung, dan warna yang menonjolkan satu hal.
6. **Sumbu terpotong** membuat perubahan kecil tampak dramatis.

## Perubahan dari draf

- 12 → 10 keputusan. Dibuang: pesan "tambah karyawan" (korelasi ≠ sebab; diwakili di Perbankan) dan "seberapa yakin" (digabung ke rangkuman). Email koreksi angka digabung ke poin (1) rangkuman.
- Pesan grafik dipecah: pilih jenis grafik (RD) lalu perbaiki tampilannya (KV). Ditambah grafik "penyumbang penurunan" (RD).
- Pesan promo kini dinilai sebagai Membangun Insight (mengusulkan uji terkontrol), supaya keempat kompetensi seimbang di laporan peserta.
- Tanpa batas waktu per pesan, sesuai video referensi.
- Tandai data kini dinilai dari baris yang ditandai saja (tepat / sebagian / salah), sesuai mesin.
