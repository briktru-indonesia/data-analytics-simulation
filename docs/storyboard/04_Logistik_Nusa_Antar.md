# Storyboard 4: Nusa Antar Logistik, "Tiga Minggu Menuju Harbolnas"

**Industri:** Logistik / e-commerce · **Tingkat:** ★★★ Lanjut · **Durasi:** 30 menit · **Keputusan:** 10
**Kompetensi (keputusan utama):** RD 2 · KV 2 · ID 3 · MI 3

## Ringkasan

**Nusa Antar Logistik** mengirim paket e-commerce ke seluruh Indonesia. **Ketepatan waktu kirim (on-time) turun dari 93% (September) ke 86% (Oktober)**, rating aplikasi turun, dan **Harbolnas 12.12 tinggal 3 minggu**. COO mempertimbangkan membeli 50 truk baru dan memindahkan semua kiriman Indonesia Timur ke kargo udara.

Pemain berperan sebagai **Analis Data** di kantor pusat Jakarta, tim Network Planning.

**Kebenaran tersembunyi:**
- Sejak migrasi sistem pelacakan di Oktober, hub **Makassar (WITA)** dan **Jayapura (WIT)** mencatat jam lokal, tapi sistem membacanya sebagai **WIB**. Banyak kiriman tepat waktu tercatat terlambat. Setelah dikoreksi, on-time nasional **89%**, bukan 86%.
- Penurunan riil (93% → 89%) terpusat di rute **Indonesia Timur**, karena maskapai kargo mengurangi frekuensi penerbangan.
- **Rata-rata 2,1 hari** menyembunyikan ekor panjang: **12% kiriman > 5 hari**.
- Masalah Harbolnas adalah **kapasitas puncak beberapa hari**, bukan armada permanen.

## Tokoh

| Nama | Jabatan | Sifat |
|---|---|---|
| **Ibu Maya Siregar** | COO (atasan) | Visioner, suka keputusan besar, sedang ditekan investor |
| **Kevin Wijaya** | Analis Senior | Pintar Excel, kadang terlalu percaya rumus |
| **Andre Kurniawan** | Data Engineer | Pendiam, sangat teliti |
| **Pak Robert Manurung** | Kepala Hub Makassar | Bangga pada timnya, frustrasi dengan "data pusat" |
| **Pak Bambang Susilo** | Head of Finance | Hemat, suka hitungan untung-rugi |

## Data lampiran

| Lampiran | Isi | Jebakan |
|---|---|---|
| `waktu_kirim_okt` (tabel) | Distribusi lama kirim (hari) | Rata-rata 2,1 hari, tapi 12% > 5 hari |
| `scan_hub_timur` (tabel) | 10 baris log scan Makassar & Jayapura | Jam lokal dibaca sebagai WIB |
| `ontime_provinsi` (tabel) | On-time per provinsi (sudah dikoreksi) | — |
| `volume_harian` (grafik) | Volume paket harian 2 tahun | Lonjakan 12.12 tahun lalu = **3,1×** hari biasa |
| `ontime_hub_mingguan` (grafik) | On-time per hub minggu ini | Jayapura "100%" dari **4 kiriman** |

**Distribusi lama kirim Oktober:** 1 hari 31%, 2 hari 38%, 3 hari 12%, 4–5 hari 7%, 6–7 hari 8%, > 7 hari 4%.

Notasi: `ID+3 ▲10` = Interpretasi Data +3 poin, Kepercayaan Pimpinan naik 10. **Tebal** = pilihan terbaik. *Chat langsung* harus dijawab dalam **1 menit**.

---

## Alur

### K1 · Menit 00 · Email · Ibu Maya: "50 truk baru?" · **MI**
> On-time turun ke 86%, investor menanyakannya minggu ini, dan Harbolnas tinggal 3 minggu. Saya condong membeli 50 truk baru (Rp35 M). Saya butuh pandanganmu. Apa yang harus kita ketahui dulu?

| Pilihan | Skor | Balasan Maya |
|---|---|---|
| A. "Saya hitung berapa truk yang dibutuhkan untuk naik ke 93%, Bu." | MI+1 | "Silakan, tapi cepat." |
| **B. "Di mana dan kenapa keterlambatannya terjadi: rute mana, langkah mana (pickup, sortir, linehaul, antar), dan apakah angkanya akurat. Armada belum tentu jawabannya."** | **MI+3 ▲10** | "Oke, saya tahan dulu pembeliannya sampai sore." |
| C. "Kita minta maaf ke pelanggan dulu, Bu." | MI+0 ▼5 | "Itu tugas tim Customer Experience." |

### K2 · Menit 02 · Chat langsung · Ibu Maya: "Rata-rata 2,1 hari kan bagus?" · **RD** · *Pilih grafik*
> Maya: Tapi rata-rata lama kirim kita 2,1 hari. Itu bagus kan? Kenapa orang komplain? Tunjukkan dengan satu grafik. 📎 `waktu_kirim_okt`

| Pilihan | Skor | Balasan Maya |
|---|---|---|
| **A. Histogram lama kirim (1, 2, 3, 4–5, 6–7, > 7 hari)** | **RD+3 ▲10** | "Oh. Ekornya panjang sekali." |
| B. Satu kartu angka besar "2,1 hari" | RD+0 ▼5 | "Itu yang saya sudah tahu." |
| C. Diagram pie lama kirim | RD+1 | "Hmm, susah lihat urutannya." |
| *(lewat 1 menit)* | RD+0 ▼5 | "Ya sudah, nanti saja." |

### K3 · Menit 04 · Email · Kevin · **ID** · *Isi angka*
> Bu Maya minta satu angka untuk slide: berapa persen kiriman Oktober yang butuh **lebih dari 5 hari**? 📎 `waktu_kirim_okt`

Jawaban **12** (8% + 4%, toleransi 0).

| Hasil | Skor | Balasan Kevin |
|---|---|---|
| **Benar** | **ID+3 ▲5** | "Satu dari delapan paket. Itu yang bikin ulasan jelek." |
| Salah | ID+0 | "6–7 hari 8% + lebih dari 7 hari 4% = 12%." |

### K4 · Menit 07 · Email · Pak Robert (Hub Makassar): "Data pusat salah" · **ID** · *Tandai data*
> Dengan hormat, tim saya TIDAK terlambat. Kami antar sebelum jam 5 sore setiap hari. Silakan cek sendiri log ini dan tandai yang menurut Anda janggal. 📎 `scan_hub_timur`

Isi: 10 baris log. 4 kiriman bertanda "TERLAMBAT" semuanya discan antara **16.00 dan 16.59 waktu setempat**, padahal batas antar 17.00.

| Hasil | Skor | Balasan |
|---|---|---|
| **Tepat:** 4 baris "terlambat" yang discan 16.00–16.59 | **ID+3 ▲10** | Andre (menit 10): "Kamu benar. Sejak migrasi Oktober, jam lokal WITA/WIT dibaca sebagai WIB. Setelah dikoreksi, on-time nasional 89%. Pak Robert benar." |
| Sebagian: sebagian dari 4 baris itu | ID+1 | Andre: "Polanya ada di semua baris 16.xx. Saya cek… ya, ini soal zona waktu." |
| Salah | ID+0 ▼10 | Robert: "Silakan datang ke Makassar dan lihat sendiri." |

### K5 · Menit 11 · Email · Ibu Maya: on-time per provinsi · **RD** · *Pilih grafik*
> Saya mau satu visual on-time per provinsi (data sudah dikoreksi Andre) untuk layar rapat. Saya ingin langsung terlihat wilayah mana yang bermasalah. 📎 `ontime_provinsi`

| Pilihan | Skor |
|---|---|
| **A. Peta Indonesia berwarna sesuai on-time per provinsi** | **RD+3 ▲5** |
| B. Diagram pie 38 irisan | RD+0 ▼5 |
| C. Tabel 38 provinsi menurut abjad | RD+1 |

Balasan Maya (A): "Bagus idenya. Tapi draf dari tim desain begini, coba lihat." → K6

### K6 · Menit 13 · Email · Ibu Maya: draf peta · **KV** · *Perbaiki grafik ini*
> Tim desain memberi setiap provinsi warna berbeda (38 warna pelangi), tanpa label. Saya tidak bisa membedakan mana yang baik dan buruk.

| Pilihan | Skor | Balasan Maya |
|---|---|---|
| **A. Satu warna bergradasi (terang = on-time tinggi, gelap = rendah), legenda skala, dan label hanya untuk 5 provinsi terburuk** | **KV+3 ▲10** | "Sekarang jelas: Sulawesi, Maluku, dan Papua paling gelap." |
| B. Tetap pelangi, tambahkan label 38 nama provinsi | KV+1 | "Penuh tulisan, saya tetap tidak tahu mana yang buruk." |
| C. Pakai merah-hijau supaya kontras | KV+0 ▼5 | "Pak Bambang buta warna merah-hijau, lho." |

### K7 · Menit 16 · Email · Kevin: prakiraan Harbolnas · **ID**
> Saya sudah buat prakiraan volume 12.12 pakai tren linier 24 bulan: **44.000 paket** (hari biasa sekarang 40.000). Jadi kapasitas aman. 📎 `volume_harian`

Lampiran: 12.12 tahun lalu = **3,1×** hari biasa saat itu.

| Pilihan | Skor | Balasan Kevin |
|---|---|---|
| A. "Mantap, kapasitas aman." | ID+0 ▼15 | — |
| **B. "Tren linier meratakan lonjakan. Tahun lalu 12.12 = 3,1× hari biasa. Kalau polanya sama, perkiraannya sekitar 120.000–125.000 paket. Kita siapkan skenario rendah/sedang/tinggi."** | **ID+3 MI+1 ▲10** | "Waduh, beda tiga kali lipat. Saya revisi. Berarti yang kurang kapasitas beberapa hari puncak saja, ya?" |
| C. "Pakai angka tahun lalu persis." | ID+1 | "Tapi bisnis kita tumbuh…" |

### K8 · Menit 19 · Chat langsung · Kevin: "Jayapura hub terbaik!" · **KV**
> Kevin: Kabar bagus! Di grafik on-time per hub minggu ini, Jayapura **100%**, saya beri warna emas di paling atas. Kita jadikan contoh di rapat? 📎 `ontime_hub_mingguan`

Lampiran: minggu ini Jayapura hanya mengirim **4 paket** (penerbangan kargo dibatalkan, paket menumpuk di Makassar).

| Pilihan | Skor | Balasan Kevin |
|---|---|---|
| A. "Setuju, luar biasa!" | KV+0 ▼5 | — |
| **B. "Jangan dulu. Tampilkan jumlah kiriman di samping persentasenya, dan beri tanda hub dengan kiriman sangat sedikit. 100% dari 4 paket belum berarti apa-apa; sisanya justru tertahan di Makassar."** | **KV+3 ID+1 ▲10** | "Oh iya, penerbangannya batal. Untung kamu cek." |
| C. "Hapus Jayapura dari grafik." | KV+0 | "Lho, nanti malah hilang masalahnya." |
| *(lewat 1 menit)* | KV+0 ▼5 | "Oke, saya masukkan ke slide ya." |

### K9 · Menit 22 · Email · Pak Bambang (Finance): kargo udara · **MI**
> Usulan Bu Maya: semua kiriman ke Papua & Maluku pakai kargo udara. Biaya tambahan **Rp2,4 M/bulan**. Pendapatan rute itu **Rp1,1 M/bulan**. Pendapatmu?

| Pilihan | Skor | Balasan Bambang |
|---|---|---|
| A. "Pelanggan nomor satu, Pak. Jalankan." | MI+0 ▼10 | "Kita rugi Rp1,3 M per bulan." |
| **B. "Jangan untuk semua. Tawarkan opsi 'Ekspres Udara' berbayar untuk yang butuh cepat; kiriman reguler tetap laut, tapi estimasi tiba di aplikasi dibuat jujur sesuai rute."** | **MI+3 ▲10** | "Ini yang saya suka: pelanggan memilih, kita tidak rugi." |
| C. "Hentikan layanan ke Papua." | MI+0 ▼15 | "Itu melanggar komitmen ke mitra e-commerce." |

### K10 · Menit 25 · Email MENDESAK · Ibu Maya: telepon investor · **MI** · *Batas 2 menit*
> Investor menelepon dalam **2 menit**. Satu kalimat: apa yang terjadi dengan on-time kita, dan jadi beli 50 truk atau tidak?

| Pilihan | Skor |
|---|---|
| A. "On-time turun ke 86% karena kurang armada; kita beli 50 truk." | MI+0 ▼15 |
| **B. "Sebagian penurunan adalah kesalahan pencatatan zona waktu yang sudah dikoreksi (riilnya 89%); sisanya dari berkurangnya penerbangan kargo ke Indonesia Timur. Untuk Harbolnas kita sewa armada dan tenaga sortir harian, bukan beli 50 truk, plus opsi Ekspres Udara."** | **MI+3 ▲15** |
| C. "Kami sedang menyelidikinya." | MI+1 ▼5 |
| *(lewat 2 menit)* | MI+0 ▼15 |

### Menit 29 · Email · Ibu Maya · penutup
Isi ditentukan oleh akhir cerita.

---

## Akhir cerita

| Akhir | Syarat | Email Ibu Maya |
|---|---|---|
| **Hebat** | ≥ 80% | "Investor puas, Rp35 M tidak jadi keluar, dan Harbolnas kita siap. Saya mau kamu ikut di war room 12.12." |
| **Cukup** | 50–79% | "Kita selamat, tapi beberapa hal terlambat ketahuan. Kita perlu dasbor yang lebih bisa dipercaya." |
| **Perlu Belajar** | < 50% | "Truk sudah dipesan dan 12.12 kemarin kita kewalahan. Kita harus duduk bersama membahas apa yang terlewat." |

## Bahan debrief trainer

1. **Rata-rata bisa menipu.** Lihat distribusinya (histogram, persentil 90).
2. **Zona waktu, satuan, dan format tanggal** adalah sumber kesalahan data yang klasik di Indonesia (WIB/WITA/WIT).
3. **Dengarkan orang lapangan:** ketika data dan pengalaman berbeda, periksa datanya.
4. **Warna punya makna:** satu warna bergradasi untuk nilai; pelangi dan merah-hijau menyulitkan pembaca.
5. **Prakiraan:** tren linier tidak menangkap lonjakan musiman; pakai skenario.
6. **Angka kecil:** persentase dari 4 data tidak bermakna; selalu tampilkan jumlahnya.
7. **Biaya vs layanan:** beri pelanggan pilihan daripada menyamaratakan.

## Perubahan dari draf

- 13 → 10 keputusan. Dibuang: standar waktu UTC (digabung ke balasan Andre), 20 unggahan viral (bias "suara keras"; tema serupa ada di survei SDM), "butuh 50 truk?" dan rencana tertulis (keduanya digabung ke email mendesak). Tokoh Intan (CX) dihapus.
- Peta dipecah: pilih jenis (RD) lalu perbaiki warnanya (KV). Jayapura 4 paket menjadi soal tampilan jumlah data (KV + ID).
- Batas email mendesak 3 → 2 menit.
