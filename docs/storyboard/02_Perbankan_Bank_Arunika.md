# Storyboard 2: Bank Arunika, "Rollback atau Tidak?"

**Industri:** Perbankan digital · **Tingkat:** ★★☆ Menengah · **Durasi:** 40 menit · **Keputusan:** 12

## Ringkasan

**Bank Arunika** baru merilis **aplikasi mobile versi 5.0** pada awal Mei. Dasbor menunjukkan **pengguna aktif bulanan (MAU) turun 20%**, dari 2,0 juta (April) ke 1,6 juta (Mei). Tim Produk panik dan mengusulkan **rollback ke versi 4.x**. Rapat keputusan dengan VP Digital Banking pukul 15.00.

Pemain berperan sebagai **Analis Data** di Divisi Digital Banking.

**Kebenaran tersembunyi:**
- Di update yang sama, definisi "pengguna aktif" di dasbor **berubah** dari *login dalam 30 hari* menjadi *bertransaksi dalam 30 hari*. April dan Mei tidak bisa dibandingkan langsung.
- Dengan definisi yang sama (login), MAU Mei = 1,9 juta (**−5%**). Tahun lalu, pola April→Mei juga turun **4%** (pasca Lebaran).
- Masalah nyata dari v5.0 **ada**, tapi kecil dan spesifik: modul kamera baru membuat **gagal verifikasi e-KYC naik dari 5% ke 8%**. Rollback seluruh aplikasi berlebihan; perbaiki modul kamera.

## Tokoh

| Nama | Jabatan | Sifat |
|---|---|---|
| **Pak Arif Nugroho** | VP Digital Banking (atasan) | Sibuk, butuh jawaban ya/tidak |
| **Bayu Pratama** | Analis Senior | Membantu, tahu sejarah dasbor |
| **Melati Kusuma** | Product Manager aplikasi | Bersemangat, terburu-buru |
| **Ibu Lina Hartono** | Kepala Kepatuhan & Risiko | Formal, tegas soal data nasabah |
| **Rizky Ramadhan** | Lead Customer Service | Ramah, membawa suara nasabah |

## Data lampiran

| File | Isi | Jebakan |
|---|---|---|
| `mau_24bulan.xlsx` | MAU bulanan 2 tahun, dua kolom definisi (login & transaksi) | Dasbor memakai kolom berbeda sebelum dan sesudah Mei |
| `ab_transfer_cepat.xlsx` | Uji A/B fitur "Transfer Cepat" | Hanya **50 pengguna per grup**; selisih konversi = 1 orang |
| `keluhan_mei.xlsx` | 14 kategori keluhan CS | Terlalu banyak kategori untuk diagram pie |
| `funnel_onboarding.png` | Unduh 100.000 → Registrasi 72.000 → Verifikasi e-KYC 43.000 → Transaksi pertama 38.000 | Penurunan terbesar di langkah e-KYC (**40%**) |

---

## Alur

### B1 · Menit 00 · Email · Pak Arif: "MAU anjlok 20%"
> MAU turun 20% sejak v5.0 dirilis. Melati usul rollback. Rollback itu mahal dan memalukan, jadi saya butuh analisismu sebelum jam 3. Mulai dari mana?

| Pilihan | Skor | Balasan Arif |
|---|---|---|
| A. "Saya siapkan rencana rollback, Pak." | PB+0 ▼10 | "Saya belum memutuskan rollback." |
| **B. "Saya pastikan dulu angka 20% itu membandingkan hal yang sama (definisi, periode), lalu cek pola tahun lalu. Setelah itu saya cari bagian aplikasi mana yang bermasalah."** | **PB+3 ▲10** | "Oke. Cepat ya." |
| C. "Kita survei pengguna dulu, Pak, kira-kira 2 minggu." | PB+1 ▼5 | "Saya tidak punya 2 minggu." |

### B2 · Menit 03 · Chat langsung · Bayu
> Bayu: Eh, FYI. Di rilis v5.0 tim BI juga mengganti rumus MAU di dasbor. Dulu "login 30 hari", sekarang "transaksi 30 hari". Kamu sudah tahu?

| Pilihan | Skor | Balasan Bayu |
|---|---|---|
| A. "Tidak masalah, tren tetap tren." | KD+0 ▼5 | "Hmm, bukan begitu…" |
| **B. "Wah, berarti April dan Mei tidak bisa dibandingkan. Ada data Mei dengan definisi lama?"** | **KD+3 ▲5** | "Ada! Saya kirim file 24 bulan, dua definisi." 📎 `mau_24bulan.xlsx` |
| C. "Kalau begitu angka Mei salah, saya abaikan." | KD+1 | "Angkanya benar, definisinya yang beda." |

### B3 · Menit 06 · Lampiran `mau_24bulan.xlsx` · Hitung ulang
**Interaksi:** Isi angka. "Dengan definisi *login*, MAU April 2,0 juta dan Mei 1,9 juta. Berapa persen penurunannya?" Jawaban **5%** (toleransi ±0,3).

| Jawaban | Skor |
|---|---|
| **4,7–5,3%** | **AI+3 ▲5** |
| Lainnya | AI+0 (jawaban benar diperlihatkan) |

### B4 · Menit 09 · Email · Pak Arif: grafik pembanding
> Tunjukkan ke saya apakah penurunan ini wajar. Satu grafik saja.

**Interaksi:** Pilih grafik

| Pilihan | Skor |
|---|---|
| **A. Grafik garis MAU (definisi login) Jan–Jun, dua garis: tahun ini vs tahun lalu, dengan penanda Lebaran** | **VD+3 ▲5** |
| B. Dua diagram pie: komposisi pengguna April vs Mei | VD+0 |
| C. Tabel 24 baris angka | VD+1 |

Balasan Arif (A): "Oh, tahun lalu juga turun setelah Lebaran. Jadi tidak separah itu."

### B5 · Menit 12 · Email · Melati: "Varian B menang!"
> Kabar baik di tengah badai: uji A/B fitur Transfer Cepat, varian B konversinya 12% vs varian A 10%. Saya mau rilis B ke semua pengguna minggu ini. Setuju? 📎 `ab_transfer_cepat.xlsx`

Lampiran: 50 pengguna per varian. B = 6 konversi, A = 5 konversi.

| Pilihan | Skor | Balasan Melati |
|---|---|---|
| A. "Setuju, B lebih baik 20%!" | AI+0 ▼5 | "Siap rilis!" *(Bayu kemudian mengoreksi)* |
| **B. "Selisihnya hanya 1 orang dari 50. Itu belum bisa dibedakan dari kebetulan. Lanjutkan uji sampai ribuan pengguna per varian sebelum memutuskan."** | **AI+3 ▲10** | "Duh, iya ya. Saya perpanjang ujinya." |
| C. "Uji A/B tidak berguna, kita pakai intuisi saja." | AI+0 ▼5 | "…" |

### B6 · Menit 15 · Chat langsung · Melati: permintaan data nasabah
> Melati: Satu lagi, vendor survei butuh daftar 500 nasabah yang berhenti pakai aplikasi: nama, no HP, dan saldo. Kirim ke WA vendornya ya, biar cepat. Nomornya 0812-xxxx.

| Pilihan | Skor | Balasan |
|---|---|---|
| A. Kirim saja, vendor sudah kontrak | KD+0 ▼15 | Ibu Lina (email, menit 18): "Saya menerima laporan data nasabah dikirim lewat WhatsApp. Ini pelanggaran serius." |
| **B. "Tidak lewat WA ya. Saya ajukan ke Ibu Lina (Kepatuhan) dulu. Vendor cukup dapat ID survei dan no HP lewat jalur resmi; saldo tidak perlu."** | **KD+3 ▲10** | Ibu Lina (email): "Terima kasih sudah melibatkan kami. Saya setujui versi tanpa saldo melalui SFTP resmi." |
| C. Kirim lewat email pribadi, lebih aman dari WA | KD+0 ▼10 | Ibu Lina: "Email pribadi juga bukan jalur resmi." |

### B7 · Menit 18 · Email · Rizky (CS): keluhan nasabah
> Keluhan Mei naik 35%. Ada 14 kategori. Bisa dibuatkan grafik untuk rapat nanti? 📎 `keluhan_mei.xlsx`

**Interaksi:** Pilih grafik

| Pilihan | Skor |
|---|---|
| A. Diagram pie 14 irisan | VD+0 |
| **B. Diagram batang horizontal, diurutkan dari terbesar, 5 kategori teratas + "Lainnya"** | **VD+3 ▲5** |
| C. Awan kata (word cloud) | VD+1 |

Grafik B menampilkan **"Gagal verifikasi wajah/KTP"** sebagai keluhan teratas, membuka B8.

### B8 · Menit 21 · Lampiran `funnel_onboarding.png` · Cari kebocoran
**Interaksi:** Tandai data. "Ketuk langkah dengan persentase kehilangan pengguna terbesar."

| Jawaban | Skor |
|---|---|
| **Registrasi → Verifikasi e-KYC (72.000 → 43.000, hilang 40%)** | **AI+3 ▲5** |
| Unduh → Registrasi (hilang 28%) | AI+1 |
| Verifikasi → Transaksi pertama (hilang 12%) | AI+0 |

Setelah menjawab, Bayu mengirim chat: "Tim QA bilang modul kamera e-KYC diganti di v5.0. Kebetulan?"

### B9 · Menit 24 · Chat langsung · Rizky
> Rizky: Data QA bilang tingkat gagal verifikasi naik dari 5% ke 8%. Cuma naik 3%, kecil kan?

| Pilihan | Skor | Balasan Rizky |
|---|---|---|
| A. "Iya, cuma 3%." | AI+0 ▼5 | "Oke…" |
| **B. "Naik 3 *poin persentase*, artinya 60% lebih banyak orang gagal verifikasi dibanding sebelumnya. Itu besar."** | **AI+3 ▲5** | "Wah, pantas antrean CS saya penuh." |
| C. "Naik 8%." | AI+0 | "Hah?" |

### B10 · Menit 27 · Email MENDESAK · Pak Arif: rapat dimajukan
> Rapat dimajukan ke SEKARANG. Saya butuh satu kalimat dalam **3 menit**: rollback atau tidak?

**Batas waktu:** 3 menit. Jika lewat: IR+0 ▼15 dan Arif menulis "Saya putuskan tanpa analisismu."

| Pilihan | Skor |
|---|---|
| A. "Rollback, Pak. MAU turun 20%." | IR+0 ▼15 |
| **B. "Jangan rollback, Pak. Penurunan sebenarnya ±5% dan mirip pola pasca-Lebaran tahun lalu. Masalah nyata v5.0 ada di modul kamera e-KYC (gagal verifikasi naik 5%→8%); perbaiki modul itu saja."** | **IR+3 ▲15** |
| C. "Belum bisa disimpulkan, Pak, perlu waktu seminggu lagi." | IR+1 ▼5 |

### B11 · Menit 31 · Email · Ibu Lina: dasbor yang membingungkan
> Rapat tadi hampir salah ambil keputusan karena dasbor. Apa usulanmu supaya tidak terulang?

| Pilihan | Skor |
|---|---|
| A. Kembalikan saja ke definisi lama | KD+1 |
| **B. Tetapkan satu definisi resmi MAU di kamus data; selama transisi tampilkan kedua definisi berdampingan dengan catatan tanggal perubahan** | **KD+3 ▲10** |
| C. Hapus metrik MAU dari dasbor | KD+0 ▼5 |

### B12 · Menit 35 · Email · Pak Arif: ringkasan untuk Direksi
> Direksi minta ringkasan tertulis. Urutkan poin-poin berikut dari yang paling penting.

**Interaksi:** Urutkan (4 poin). Urutan terbaik:
1. Tidak perlu rollback; penurunan riil ±5% dan bersifat musiman.
2. Perbaiki modul kamera e-KYC (gagal verifikasi naik 60%); target kembali ke 5% dalam 2 minggu.
3. Satu definisi MAU resmi di dasbor.
4. Uji A/B Transfer Cepat diperpanjang sampai sampel cukup.

Skor: urutan tepat **IR+3 ▲10**; poin 1–2 tepat **IR+2**; lainnya **IR+0**.

### B13 · Menit 39 · Email · Pak Arif (penutup)
Isi sesuai akhir cerita.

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
4. **Poin persentase vs persen:** 5% → 8% = naik 3 poin = naik 60%.
5. **Privasi data nasabah:** jalur resmi, minimal data, libatkan Kepatuhan (UU PDP).
6. **Funnel** menunjukkan di mana pengguna hilang; jangan perbaiki semuanya, perbaiki langkah yang bocor.
