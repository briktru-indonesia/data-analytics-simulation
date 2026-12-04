# Storyboard 2: Bank Arunika, "Rollback atau Tidak?"

**Industri:** Perbankan digital · **Tingkat:** ★★☆ Menengah · **Durasi:** 30 menit · **Keputusan:** 10
**Kompetensi (keputusan utama):** RD 2 · KV 2 · ID 3 · MI 3

## Ringkasan

**Bank Arunika** baru merilis **aplikasi mobile versi 5.0** pada awal Mei. Dasbor menunjukkan **pengguna aktif bulanan (MAU) turun 20%**, dari 2,0 juta (April) ke 1,6 juta (Mei). Tim Produk panik dan mengusulkan **rollback ke versi 4.x**. Rapat keputusan dengan VP Digital Banking sore ini.

Pemain berperan sebagai **Analis Data** di Divisi Digital Banking.

**Kebenaran tersembunyi:**
- Di rilis yang sama, definisi "pengguna aktif" di dasbor **berubah** dari *login dalam 30 hari* menjadi *bertransaksi dalam 30 hari*. April dan Mei tidak bisa dibandingkan langsung.
- Dengan definisi yang sama (login), MAU Mei = 1,9 juta (**−5%**). Tahun lalu, pola April→Mei juga turun **4%** (pasca-Lebaran).
- Masalah nyata v5.0 **ada**, tapi kecil dan spesifik: modul kamera baru membuat **gagal verifikasi e-KYC naik dari 5% ke 8%**. Rollback seluruh aplikasi berlebihan; perbaiki modul kamera.

## Tokoh

| Nama | Jabatan | Sifat |
|---|---|---|
| **Pak Arif Nugroho** | VP Digital Banking (atasan) | Sibuk, butuh jawaban ya/tidak |
| **Bayu Pratama** | Analis Senior | Membantu, tahu sejarah dasbor |
| **Melati Kusuma** | Product Manager aplikasi | Bersemangat, terburu-buru |
| **Rizky Ramadhan** | Lead Customer Service | Ramah, membawa suara nasabah |

## Data lampiran

| Lampiran | Isi | Jebakan |
|---|---|---|
| `mau_24bulan` (tabel) | MAU bulanan 2 tahun, dua kolom definisi (login & transaksi) | Dasbor memakai kolom berbeda sebelum dan sesudah Mei |
| `ab_transfer_cepat` (tabel) | Uji A/B fitur "Transfer Cepat" | Hanya **50 pengguna per varian**; selisih konversi = 1 orang |
| `pengguna_transfer_cepat` (tabel) | Saldo rata-rata pengguna vs bukan pengguna fitur, sebelum & sesudah rilis | Fitur hanya untuk nasabah lama; saldonya sudah besar sejak awal |
| `keluhan_mei` (grafik pie) | 14 kategori keluhan CS | Terlalu banyak irisan |
| `onboarding_mei` (tabel) | Unduh 100.000 → Registrasi 72.000 → Verifikasi e-KYC 43.000 → Transaksi pertama 38.000 | Kehilangan terbesar di langkah e-KYC (**40%**) |

Notasi: `ID+3 ▲10` = Interpretasi Data +3 poin, Kepercayaan Pimpinan naik 10. **Tebal** = pilihan terbaik. *Chat langsung* muncul di tengah layar ("Balas Sekarang"); tidak ada batas waktu, tapi skor live dan waktu jawaban terakhir (penentu seri) tetap berjalan.

---

## Alur

### K1 · Menit 00 · Email · Pak Arif: "MAU anjlok 20%" · **MI**
> MAU turun 20% sejak v5.0 dirilis. Melati usul rollback. Rollback itu mahal dan memalukan, jadi saya butuh analisismu sebelum rapat sore. Mulai dari mana?

| Pilihan | Skor | Balasan Arif |
|---|---|---|
| A. "Saya siapkan rencana rollback, Pak." | MI+0 ▼10 | "Saya belum memutuskan rollback." |
| **B. "Saya pastikan dulu angka 20% itu membandingkan hal yang sama (definisi, periode) dan cek pola tahun lalu. Setelah itu saya cari bagian aplikasi mana yang bermasalah."** | **MI+3 ▲10** | "Oke. Cepat ya." |
| C. "Kita survei pengguna dulu, Pak, kira-kira 2 minggu." | MI+1 ▼5 | "Saya tidak punya 2 minggu." |

### K2 · Menit 02 · Chat langsung · Bayu · **ID**
> Bayu: Eh, FYI. Di rilis v5.0 tim BI juga mengganti rumus MAU di dasbor. Dulu "login 30 hari", sekarang "transaksi 30 hari". Kamu sudah tahu?

| Pilihan | Skor | Balasan Bayu |
|---|---|---|
| A. "Tidak masalah, tren tetap tren." | ID+0 ▼5 | "Hmm, bukan begitu…" |
| **B. "Wah, berarti April dan Mei tidak bisa dibandingkan. Ada data Mei dengan definisi lama?"** | **ID+3 ▲10** | "Ada! Dengan definisi login, Mei 1,9 juta, jadi turunnya 5%, bukan 20%. Saya kirim file 24 bulan." 📎 `mau_24bulan` |
| C. "Kalau begitu angka Mei salah, saya abaikan." | ID+1 | "Angkanya benar, definisinya yang beda. Ini file dua definisi." 📎 `mau_24bulan` |

### K3 · Menit 05 · Email · Pak Arif: "Wajar atau tidak?" · **RD** · *Pilih grafik*
> Turun 5% pun tetap turun. Tunjukkan ke saya apakah ini wajar. Satu grafik saja.

| Pilihan | Skor | Balasan Arif |
|---|---|---|
| **A. Grafik garis MAU (definisi login) Jan–Jun, dua garis: tahun ini vs tahun lalu, dengan penanda Lebaran** | **RD+3 ▲10** | "Oh, tahun lalu juga turun setelah Lebaran. Jadi tidak separah itu." |
| B. Dua diagram pie: komposisi pengguna April vs Mei | RD+0 ▼5 | "Saya tidak melihat jawabannya di sini." |
| C. Tabel 24 baris angka | RD+1 | "Saya tidak sempat membaca 24 baris." |

### K4 · Menit 08 · Email · Melati: "Varian B menang!" · **ID**
> Kabar baik di tengah badai: uji A/B fitur Transfer Cepat, varian B konversinya 12% vs varian A 10%. Saya mau rilis B ke semua pengguna minggu ini. Setuju? 📎 `ab_transfer_cepat`

Lampiran: 50 pengguna per varian. B = 6 konversi, A = 5 konversi.

| Pilihan | Skor | Balasan Melati |
|---|---|---|
| A. "Setuju, B lebih baik 20%!" | ID+0 ▼5 | "Siap rilis!" *(Bayu kemudian mengoreksi)* |
| **B. "Selisihnya hanya 1 orang dari 50. Itu belum bisa dibedakan dari kebetulan. Lanjutkan uji sampai ribuan pengguna per varian sebelum memutuskan."** | **ID+3 ▲10** | "Duh, iya ya. Saya perpanjang ujinya." |
| C. "Uji A/B tidak berguna, kita pakai intuisi saja." | ID+0 ▼5 | "…" |

### K5 · Menit 11 · Chat langsung · Melati: "Transfer Cepat bikin nasabah rajin menabung" · **ID**
> Melati: Satu lagi! Nasabah yang memakai Transfer Cepat saldonya rata-rata **2× lebih besar** dari yang tidak memakai. Jadi fitur ini bikin nasabah menabung lebih banyak. Boleh saya tulis begitu di laporan ke Direksi? 📎 `pengguna_transfer_cepat`

Isi lampiran: fitur hanya muncul untuk nasabah yang sudah **lebih dari 6 bulan** memakai aplikasi; saldo pengguna fitur sudah 2× lebih besar **sebelum** fitur dirilis.

| Pilihan | Skor | Balasan Melati |
|---|---|---|
| A. "Boleh, angkanya jelas." | ID+0 ▼10 | "Siap!" *(Bayu kemudian: "Direksi bisa salah ambil kesimpulan.")* |
| **B. "Jangan dulu. Fitur ini hanya muncul untuk nasabah lama, dan saldo mereka sudah 2× lebih besar sebelum fiturnya ada. Bisa jadi nasabah bersaldo besar yang lebih sering memakai fitur, bukan sebaliknya. Tulis saja 'pengguna fitur cenderung bersaldo lebih besar'."** | **ID+3 ▲10** | "Hmm, iya juga. Saya ubah kalimatnya." |
| C. "Data saldo itu rahasia, jangan dipakai." | ID+1 | "Ini data agregat kok, bukan per nasabah." |

### K6 · Menit 14 · Email · Rizky (CS): grafik keluhan · **KV** · *Perbaiki grafik ini*
> Keluhan Mei naik 35%. Saya sudah buat grafik untuk rapat, tapi kok rasanya susah dibaca ya? 📎 `keluhan_mei` (pie 14 irisan, warna acak, legenda di samping)

| Pilihan | Skor | Balasan Rizky |
|---|---|---|
| A. Biarkan pie, beri label persen di setiap irisan | KV+1 | "Labelnya bertumpuk di irisan kecil…" |
| **B. Ubah ke batang horizontal diurutkan dari terbesar: 5 kategori teratas + "Lainnya", satu warna, kategori teratas ditonjolkan** | **KV+3 ▲5** | "Langsung kelihatan: 'Gagal verifikasi wajah/KTP' paling banyak!" |
| C. Ganti jadi pie 3D supaya lebih menarik | KV+0 ▼5 | "Hmm, malah makin susah." |

### K7 · Menit 17 · Email · Bayu: "Di mana nasabah baru hilang?" · **RD** · *Pilih grafik*
> Keluhan teratas soal verifikasi. Ini data onboarding Mei. Grafik apa yang paling cepat menunjukkan di langkah mana nasabah baru hilang? 📎 `onboarding_mei`

| Pilihan | Skor | Balasan Bayu |
|---|---|---|
| **A. Batang horizontal per langkah (100.000 → 72.000 → 43.000 → 38.000) dengan label persen hilang di antara langkah** | **RD+3 ▲5** | "Jelas: 40% hilang di e-KYC. Tim QA bilang modul kamera e-KYC diganti di v5.0. Kebetulan?" |
| B. Grafik garis jumlah unduhan harian | RD+0 | "Ini tren unduhan, bukan di mana mereka hilang." |
| C. Diagram pie 4 langkah | RD+0 ▼5 | "Langkahnya berurutan, bukan bagian dari satu kue." |

### K8 · Menit 20 · Chat langsung · Rizky: judul slide · **KV**
> Rizky: Data QA: gagal verifikasi naik dari 5% ke 8%. Judul slide saya "Gagal verifikasi naik 3%". Cuma 3%, kecil kan?

| Pilihan | Skor | Balasan Rizky |
|---|---|---|
| A. "Iya, judulnya sudah pas." | KV+0 ▼5 | "Oke…" |
| **B. "Ganti judulnya: 'Gagal verifikasi naik dari 5% ke 8% (+3 poin persen, 60% lebih banyak nasabah gagal)'. Itu besar."** | **KV+3 ID+1 ▲5** | "Wah, pantas antrean CS saya penuh." |
| C. "Tulis saja 'naik 8%'." | KV+0 ▼5 | "Hah? Bukannya jadi 8%?" |

### K9 · Menit 23 · Email PENTING · Pak Arif: rapat dimajukan · **MI**
> Rapat dimajukan ke SEKARANG. Saya butuh satu kalimat: rollback atau tidak?

| Pilihan | Skor |
|---|---|
| A. "Rollback, Pak. MAU turun 20%." | MI+0 ▼15 |
| **B. "Jangan rollback, Pak. Penurunan sebenarnya ±5% dan mirip pola pasca-Lebaran tahun lalu. Masalah nyata v5.0 ada di modul kamera e-KYC (gagal verifikasi naik 5%→8%); perbaiki modul itu saja."** | **MI+3 ▲15** |
| C. "Belum bisa disimpulkan, Pak, perlu waktu seminggu lagi." | MI+1 ▼5 |

### K10 · Menit 26 · Email · Pak Arif: ringkasan untuk Direksi · **MI** · *Urutkan*
> Direksi minta ringkasan tertulis. Urutkan poin-poin berikut dari yang paling penting.

Urutan terbaik:
1. Tidak perlu rollback; penurunan riil ±5% dan bersifat musiman.
2. Perbaiki modul kamera e-KYC (gagal verifikasi naik 60%); target kembali ke 5% dalam 2 minggu.
3. Satu definisi MAU resmi di dasbor; selama transisi tampilkan kedua definisi berdampingan.
4. Uji A/B Transfer Cepat diperpanjang sampai sampelnya cukup.

| Hasil | Skor |
|---|---|
| **Urutan tepat** | **MI+3 ▲10** |
| Dua teratas tepat | MI+1 |
| Lainnya | MI+0 ▼5 |

### Menit 29 · Email · Pak Arif · penutup
Isi ditentukan oleh akhir cerita.

---

## Akhir cerita

| Akhir | Syarat | Email Pak Arif |
|---|---|---|
| **Hebat** | ≥ 80% | "Direksi setuju: tidak rollback, perbaikan e-KYC jadi prioritas sprint ini. Analisismu menghemat biaya besar dan malu besar." |
| **Cukup** | 50–79% | "Keputusan akhirnya tepat, tapi kita sempat bingung. Lain kali, cek definisi data dari awal." |
| **Perlu Belajar** | < 50% | "Rollback sudah berjalan, dan ternyata MAU tidak membaik. Kita perlu evaluasi bersama." |

## Bahan debrief trainer

1. **Definisi metrik** harus sama sebelum membandingkan. Perubahan definisi diam-diam adalah sumber kesalahan paling umum di dasbor.
2. **Musiman:** selalu bandingkan dengan periode yang sama tahun lalu (Lebaran, akhir tahun, gajian).
3. **Ukuran sampel:** selisih 1 orang dari 50 bukan bukti.
4. **Poin persentase vs persen:** 5% → 8% = naik 3 poin = naik 60%. Tulis keduanya di judul.
5. **Arah sebab-akibat:** pengguna fitur bersaldo besar belum tentu karena fiturnya; bisa jadi nasabah bersaldo besar yang memakai fitur. Cek kondisi sebelum fitur ada.
6. **Pie dengan banyak irisan** sulit dibaca; batang diurutkan lebih cepat dipahami. Untuk langkah berurutan (funnel), tunjukkan di mana yang hilang.

## Perubahan dari draf

- 12 → 10 keputusan. Dibuang: hitung ulang 5% (angkanya kini disebut Bayu) dan usulan perbaikan dasbor (digabung ke poin 3 ringkasan).
- Permintaan data nasabah lewat WA (privasi) diganti soal arah sebab-akibat, karena privasi bukan bagian dari 4 kompetensi yang diukur. Tokoh Ibu Lina dihapus.
- Grafik keluhan menjadi "perbaiki grafik ini" (KV). Funnel menjadi "pilih grafik" (RD). Poin persen menjadi soal judul slide (KV + ID).
- Tanpa batas waktu per pesan, sesuai video referensi: email mendesak menjadi email PENTING biasa.
