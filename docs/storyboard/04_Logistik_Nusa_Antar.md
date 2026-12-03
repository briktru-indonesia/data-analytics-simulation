# Storyboard 4: Nusa Antar Logistik, "Tiga Minggu Menuju Harbolnas"

**Industri:** Logistik / e-commerce · **Tingkat:** ★★★ Lanjut · **Durasi:** 40 menit · **Keputusan:** 13

## Ringkasan

**Nusa Antar Logistik** mengirim paket e-commerce ke seluruh Indonesia. **Ketepatan waktu kirim (on-time) turun dari 93% (September) ke 86% (Oktober)**, rating aplikasi turun, dan **Harbolnas 12.12 tinggal 3 minggu**. COO mempertimbangkan membeli 50 armada baru dan memindahkan semua kiriman Indonesia Timur ke kargo udara.

Pemain berperan sebagai **Analis Data** di kantor pusat Jakarta, tim Network Planning.

**Kebenaran tersembunyi:**
- Sejak migrasi sistem pelacakan di Oktober, hub **Makassar (WITA)** dan **Jayapura (WIT)** mencatat jam lokal, tapi sistem membacanya sebagai **WIB**. Banyak kiriman tepat waktu tercatat terlambat. Setelah dikoreksi, on-time nasional **89%**, bukan 86%.
- Penurunan riil (93% → 89%) terpusat di rute **Indonesia Timur**, karena maskapai kargo mengurangi frekuensi penerbangan.
- **Rata-rata 2,1 hari** menyembunyikan ekor panjang: **12% kiriman > 5 hari**.
- Masalah Harbolnas adalah **kapasitas puncak harian**, bukan armada permanen.

## Tokoh

| Nama | Jabatan | Sifat |
|---|---|---|
| **Ibu Maya Siregar** | COO (atasan) | Visioner, suka keputusan besar, sedang ditekan investor |
| **Kevin Wijaya** | Analis Senior | Pintar Excel, kadang terlalu percaya rumus |
| **Andre Kurniawan** | Data Engineer | Pendiam, sangat teliti |
| **Pak Robert Manurung** | Kepala Hub Makassar | Bangga pada timnya, frustrasi dengan "data pusat" |
| **Intan Permata** | Lead Customer Experience | Peka terhadap media sosial |
| **Pak Bambang Susilo** | Head of Finance | Hemat, suka hitungan untung-rugi |

## Data lampiran

| File | Isi | Jebakan |
|---|---|---|
| `waktu_kirim_okt.xlsx` | Distribusi lama kirim (hari) | Rata-rata 2,1 hari, tapi 12% > 5 hari |
| `scan_hub_timur.xlsx` | Contoh 10 baris log scan Makassar & Jayapura | Jam lokal dibaca sebagai WIB |
| `ulasan_aplikasi.xlsx` | 4.800 ulasan Oktober, sudah dikategorikan | Kontras dengan 20 unggahan marah di media sosial |
| `volume_harian.xlsx` | Volume paket harian 2 tahun | Lonjakan 12.12 tahun lalu = **3,1×** hari biasa |
| `ontime_hub_mingguan.xlsx` | On-time per hub per minggu | Jayapura "100%" minggu ini dari **4 kiriman** |

**Distribusi lama kirim Oktober:** 1 hari 31%, 2 hari 38%, 3 hari 12%, 4–5 hari 7%, 6–7 hari 8%, > 7 hari 4%.

---

## Alur

### B1 · Menit 00 · Email · Ibu Maya: "50 armada baru?"
> On-time turun ke 86%, investor menanyakannya minggu ini, dan Harbolnas tinggal 3 minggu. Saya condong membeli 50 truk baru (Rp35 M). Saya butuh pandanganmu. Apa yang harus kita ketahui dulu?

| Pilihan | Skor | Balasan Maya |
|---|---|---|
| A. "Saya hitung berapa truk yang dibutuhkan untuk naik ke 93%, Bu." | PB+1 | "Silakan, tapi cepat." |
| **B. "Di mana dan kenapa keterlambatannya terjadi: rute mana, langkah mana (pickup, sortir, linehaul, antar), dan apakah angkanya akurat. Armada belum tentu jawabannya."** | **PB+3 ▲10** | "Oke, saya tahan dulu pembeliannya sampai sore." |
| C. "Kita minta maaf ke pelanggan dulu, Bu." | PB+0 ▼5 | "Itu tugas Intan." |

### B2 · Menit 03 · Chat langsung · Ibu Maya
> Maya: Tapi rata-rata lama kirim kita 2,1 hari. Itu bagus kan? Kenapa orang komplain? Tunjukkan dengan satu grafik.

**Interaksi:** Pilih grafik

| Pilihan | Skor |
|---|---|
| **A. Histogram lama kirim (1, 2, 3, 4–5, 6–7, > 7 hari), batang 6+ hari diberi warna mencolok** | **VD+3 ▲10** |
| B. Satu kartu angka besar "2,1 hari" | VD+0 ▼5 |
| C. Diagram pie lama kirim | VD+1 |

Balasan Maya (A): "Oh. Ekornya panjang sekali."

### B3 · Menit 06 · Lampiran `waktu_kirim_okt.xlsx`
**Interaksi:** Isi angka. "Berapa persen kiriman yang butuh lebih dari 5 hari?" Jawaban **12%** (8% + 4%).

| Jawaban | Skor |
|---|---|
| **12%** | **AI+3 ▲5** |
| Lainnya | AI+0 (jawaban benar diperlihatkan) |

### B4 · Menit 09 · Email · Pak Robert (Hub Makassar)
> Dengan hormat, tim saya TIDAK terlambat. Kami antar sebelum jam 5 sore setiap hari. Data pusat yang salah. 📎 `scan_hub_timur.xlsx`

**Interaksi:** Tandai data. Pemain melihat 10 baris log. Kiriman bertanda "TERLAMBAT" semuanya discan antara **16.00 dan 16.59 waktu setempat**, padahal batas antar 17.00. Menandai pola ini = **KD+1**.

| Tindakan | Skor | Balasan |
|---|---|---|
| A. "Data tidak bohong, Pak." | KD+0 ▼10 | Robert: "Silakan datang ke Makassar dan lihat sendiri." |
| **B. Tanya Andre: "Apakah jam scan di hub WITA/WIT disimpan sebagai jam lokal tapi dibaca sistem sebagai WIB?"** | **KD+2 ▲10** | Andre (menit 12): "Kamu benar. Sejak migrasi Oktober. Setelah dikoreksi, on-time nasional 89%. Pak Robert benar." |
| C. Abaikan data hub timur dari analisis | KD+0 ▼5 | Andre: "Tapi timur justru yang penting." |

### B5 · Menit 12 · Email · Andre: perbaikan permanen
> Saya bisa koreksi data Oktober. Untuk ke depan, usulanmu apa supaya kejadian seperti ini tidak terulang?

| Pilihan | Skor |
|---|---|
| A. Minta hub timur mengatur jam scanner ke WIB | KD+1 |
| **B. Simpan semua waktu dalam satu standar (mis. UTC) plus kolom zona waktu hub; tambahkan pemeriksaan otomatis bila pola terlambat menumpuk tepat sebelum batas waktu** | **KD+3 ▲5** |
| C. Koreksi manual tiap bulan | KD+0 |

### B6 · Menit 15 · Chat langsung · Intan (CX)
> Intan: Darurat! Ada 20 unggahan viral soal kurir kita yang kasar 😱 Saya usul training ulang 3.000 kurir minggu ini.

Pemain bisa membuka `ulasan_aplikasi.xlsx`: dari 4.800 ulasan, **61% soal keterlambatan**, 14% paket rusak, **9% sikap kurir**.

| Pilihan | Skor | Balasan Intan |
|---|---|---|
| A. "Setuju, segera training." | AI+0 ▼5 | — |
| **B. "20 unggahan viral bukan gambaran semua pelanggan. Dari 4.800 ulasan, keluhan kurir hanya 9%, keterlambatan 61%. Tangani 20 kasus itu langsung, tapi fokus utama tetap keterlambatan."** | **AI+3 ▲10** | "Iya juga. Saya hubungi 20 orang itu secara pribadi." |
| C. "Media sosial tidak penting." | AI+0 ▼10 | "Hmm, investor juga baca medsos lho." |

### B7 · Menit 18 · Email · Ibu Maya: grafik untuk rapat
> Saya mau satu visual on-time per provinsi (data sudah dikoreksi) untuk layar rapat.

**Interaksi:** Pilih grafik

| Pilihan | Skor |
|---|---|
| **A. Peta Indonesia, satu warna bergradasi (terang = on-time tinggi, gelap = rendah), label provinsi terburuk** | **VD+3 ▲5** |
| B. Peta warna pelangi (38 warna berbeda) | VD+0 ▼5 |
| C. Tabel 38 provinsi tanpa urutan | VD+1 |

Peta A memperlihatkan Sulawesi, Maluku, dan Papua paling gelap.

### B8 · Menit 21 · Email · Kevin: prakiraan Harbolnas
> Saya sudah buat prakiraan volume 12.12 pakai tren linier 24 bulan: **44.000 paket** (hari biasa sekarang 40.000). Jadi kapasitas aman. 📎 `volume_harian.xlsx`

Data: 12.12 tahun lalu = **3,1×** hari biasa saat itu.

| Pilihan | Skor | Balasan Kevin |
|---|---|---|
| A. "Mantap, kapasitas aman." | AI+0 ▼15 | — *(akhir cerita memburuk bila tidak dikoreksi di B9)* |
| **B. "Tren linier meratakan lonjakan. Tahun lalu 12.12 = 3,1× hari biasa. Kalau polanya sama, perkiraannya sekitar 120.000–125.000 paket. Kita siapkan skenario rendah/sedang/tinggi."** | **AI+3 ▲10** | "Waduh, beda tiga kali lipat. Saya revisi." |
| C. "Pakai angka tahun lalu persis." | AI+1 | "Tapi bisnis kita tumbuh…" |

### B9 · Menit 24 · Chat langsung · Ibu Maya
> Maya: Jadi kita butuh 50 truk baru atau tidak?

| Pilihan | Skor | Balasan Maya |
|---|---|---|
| A. "Ya, beli 50 truk." | PB+0 ▼10 | — |
| **B. "Pertanyaannya: berapa kapasitas harian puncak per hub vs volume puncak 11–14 Desember. Kekurangannya hanya beberapa hari, jadi sewa armada dan tenaga sortir harian lebih masuk akal daripada membeli truk permanen."** | **PB+2 IR+1 ▲10** | "Itu jauh lebih murah. Hitung kebutuhannya per hub." |
| C. "Tidak butuh apa-apa." | PB+0 ▼10 | "Kevin bilang volume bisa 3 kali lipat!" |

### B10 · Menit 27 · Email · Pak Bambang (Finance)
> Usulan Bu Maya: semua kiriman ke Papua & Maluku pakai kargo udara. Biaya tambahan **Rp2,4 M/bulan**. Pendapatan rute itu **Rp1,1 M/bulan**. Pendapatmu?

| Pilihan | Skor | Balasan Bambang |
|---|---|---|
| A. "Pelanggan nomor satu, Pak. Jalankan." | IR+0 ▼10 | "Kita rugi Rp1,3 M per bulan." |
| **B. "Jangan untuk semua. Tawarkan opsi 'Ekspres Udara' berbayar untuk yang butuh cepat; kiriman reguler tetap laut, tapi estimasi tiba di aplikasi dibuat jujur sesuai rute."** | **IR+3 ▲10** | "Ini yang saya suka: pelanggan memilih, kita tidak rugi." |
| C. "Hentikan layanan ke Papua." | IR+0 ▼15 | "Itu pelanggaran komitmen ke mitra e-commerce." |

### B11 · Menit 30 · Chat langsung · Kevin
> Kevin: Kabar bagus! On-time Hub Jayapura minggu ini **100%**, naik dari 50%. Kita jadikan Jayapura contoh hub terbaik di rapat? 📎 `ontime_hub_mingguan.xlsx`

Lampiran: minggu ini Jayapura hanya mengirim **4 paket** (penerbangan kargo dibatalkan, paket menumpuk di Makassar).

| Pilihan | Skor | Balasan Kevin |
|---|---|---|
| A. "Setuju, luar biasa!" | AI+0 ▼5 | — |
| **B. "Hanya 4 paket minggu ini; 100% dari 4 belum berarti apa-apa, dan sisanya justru tertahan di Makassar. Tampilkan jumlah kiriman di samping persentase."** | **AI+3 ▲5** | "Oh iya, penerbangannya batal. Untung kamu cek." |
| C. "Hapus Jayapura dari laporan." | AI+0 | "Lho?" |

### B12 · Menit 33 · Email MENDESAK · Ibu Maya: telepon investor
> Investor menelepon dalam **3 menit**. Satu kalimat: apa yang terjadi dengan on-time kita?

**Batas waktu:** 3 menit. Jika lewat: IR+0 ▼15.

| Pilihan | Skor |
|---|---|
| A. "On-time turun ke 86% karena kurang armada." | IR+0 ▼15 |
| **B. "Sebagian penurunan adalah kesalahan pencatatan zona waktu yang sudah dikoreksi (angka riil 89%); sisanya dari berkurangnya penerbangan kargo ke Indonesia Timur, dan kami siapkan kapasitas sewa untuk Harbolnas serta opsi Ekspres Udara."** | **IR+3 ▲15** |
| C. "Kami sedang menyelidikinya." | IR+1 ▼5 |

### B13 · Menit 36 · Email · Ibu Maya: rencana tertulis
> Urutkan rencana aksi ini untuk rapat direksi.

**Interaksi:** Urutkan. Urutan terbaik:
1. Koreksi data zona waktu dan standar waktu baru (selesai minggu ini).
2. Sewa kapasitas armada & sortir harian per hub untuk 11–14 Desember (skenario 120.000 paket).
3. Opsi "Ekspres Udara" berbayar untuk Indonesia Timur; estimasi tiba yang jujur di aplikasi.
4. Tunda pembelian 50 truk; evaluasi lagi setelah Harbolnas.

Skor: urutan tepat **IR+3 ▲10**; poin 1–2 tepat **IR+2**; lainnya **IR+0**.

### B14 · Menit 39 · Email · Ibu Maya (penutup)
Isi sesuai akhir cerita.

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
4. **Suara keras ≠ suara mayoritas:** 20 unggahan viral vs 4.800 ulasan.
5. **Prakiraan:** tren linier tidak menangkap lonjakan musiman; pakai skenario.
6. **Angka kecil:** persentase dari 4 data tidak bermakna; selalu tampilkan jumlahnya.
7. **Keputusan biaya vs layanan:** beri pelanggan pilihan daripada menyamaratakan.
