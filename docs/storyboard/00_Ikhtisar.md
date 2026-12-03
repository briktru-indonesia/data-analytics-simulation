# Simulasi Data Analytics (Briktru): Ikhtisar Storyboard

> **Status:** DRAF untuk ditinjau. Nama game, tokoh, perusahaan, dan data di semua storyboard adalah **fiktif dan orisinal** buatan Briktru. Kemiripan dengan perusahaan atau orang nyata tidak disengaja.
> **Diperbarui 3 Des 2026:** dokumen desain `docs/superpowers/specs/2026-12-03-briktru-play-data-analytics-design.md` mengganti beberapa hal di sini: judul **Briktru Play!: Data Analytics Simulation**, **4 kompetensi** (Representasi Data, Kejelasan Visual, Interpretasi Data, Membangun Insight), **30 menit** dengan 9–10 keputusan, dan laporan per peserta **boleh** diberikan ke klien. Storyboard akan direvisi di tahap M0.

## 1. Konsep singkat

Peserta bermain **sendiri** di tablet. Ia berperan sebagai **analis data yang baru bergabung** di sebuah perusahaan fiktif yang sedang menghadapi masalah bisnis. Selama **40 menit**, email dan chat dari rekan kerja masuk silih berganti. Banyak di antaranya membawa lampiran data (tabel, grafik). Setiap pesan menuntut keputusan: pertanyaan apa yang harus dijawab, apakah datanya bisa dipercaya, apa arti angkanya, grafik apa yang tepat, dan rekomendasi apa yang disampaikan ke pimpinan.

Setiap keputusan memengaruhi **skor kompetensi** dan **Kepercayaan Pimpinan**. Di akhir permainan, peserta menerima **laporan kompetensi**, dan trainer mendapat rekap kelas untuk debrief.

## 2. Alur kelas (mengikuti pola Team Trading)

1. Peserta membuka tombol Kiosk (mis. `6. Ruang Data.txt`). Pemain dikenali dari `{TABLET}` dan namanya dari `{NAMA_LENGKAP}`.
2. Trainer memilih **storyboard** (skenario) di konsol GM. Satu kelas memainkan skenario yang sama.
3. Layar pembukaan: cerita perusahaan, peran pemain, struktur tim (bagan tokoh).
4. Trainer menekan **Mulai**: timer 40 menit berjalan serentak di semua tablet.
5. Proyektor menampilkan timer, papan peringkat individu (dan rata-rata per grup Flipchart, opsional), serta pengumuman.
6. Waktu habis: semua jawaban dikunci, lalu laporan kompetensi tampil di tablet. Trainer mengekspor hasil, lalu me-reset sesi.

## 3. Lima kompetensi yang diukur

| Kode | Kompetensi | Yang diuji |
|---|---|---|
| **PB** | Merumuskan Pertanyaan Bisnis | Mengubah permintaan kabur menjadi pertanyaan yang bisa dijawab data; memilih metrik yang tepat |
| **KD** | Kualitas & Tata Kelola Data | Data hilang, duplikat, outlier, definisi metrik berubah, zona waktu, privasi & keamanan data |
| **AI** | Analisis & Interpretasi | Rata-rata vs median, persen vs poin persen, korelasi vs sebab-akibat, bias seleksi, musiman, paradoks Simpson, ukuran sampel |
| **VD** | Visualisasi Data | Memilih grafik yang tepat, sumbu yang jujur, kejelasan (tanpa 3D, tanpa pie beririsan banyak) |
| **IR** | Insight & Rekomendasi | Merangkum untuk pimpinan, menyampaikan ketidakpastian, mengoreksi kesalahan dengan jujur, rekomendasi yang bisa dijalankan |

> Ini usulan Claude. Daftarnya bisa diubah sesuai kurikulum Briktru (mis. menambah "Excel/Pivot" atau "Presentasi ke Manajemen").

## 4. Jenis interaksi

| Jenis | Contoh |
|---|---|
| **Pilih balasan** | 2–3 pilihan email balasan |
| **Pilih grafik** | Memilih 1 dari 3 gambar grafik |
| **Isi angka** | Menghitung persentase dari tabel (ada toleransi) |
| **Tandai data** | Mengetuk baris/sel yang bermasalah di lampiran |
| **Urutkan** | Mengurutkan prioritas atau poin rangkuman |
| **Chat langsung** | Muncul di tengah layar, harus dijawab dalam 60 detik |

Beberapa email punya **batas waktu**. Jika tidak dijawab sampai batasnya, Kepercayaan Pimpinan turun dan tokoh mengirim pesan susulan.

## 5. Skor

- Setiap pilihan memberi poin pada satu atau dua kompetensi: **Terbaik = +3**, **Cukup = +1**, **Keliru = 0**.
- **Kepercayaan Pimpinan** mulai di 50% dan naik/turun per keputusan (`▲` / `▼` di storyboard). Nilainya tampil live di tablet.
- **Bintang akhir (1–5)** dari total skor kompetensi (% dari maksimum).
- **Papan peringkat proyektor:** total skor, lalu waktu selesai sebagai penentu seri.
- **Akhir cerita** (3 versi per storyboard) ditentukan oleh total skor: *Hebat* (≥ 80%), *Cukup* (50–79%), *Perlu Belajar* (< 50%).

Notasi di storyboard: `PB+3 ▲10` = PB bertambah 3 poin, Kepercayaan naik 10%.

## 6. Lima storyboard

| # | File | Industri | Perusahaan fiktif | Masalah | Tingkat | Jebakan utama |
|---|---|---|---|---|---|---|
| 1 | `01_Ritel_Sentosa_Mart.md` | Ritel / FMCG | Sentosa Mart (minimarket, 120 gerai) | Penjualan Q3 "turun 8%", CEO ingin menutup gerai | ★☆☆ Dasar | Data hilang & duplikat, bias seleksi promo, sumbu terpotong, korelasi ≠ sebab |
| 2 | `02_Perbankan_Bank_Arunika.md` | Perbankan digital | Bank Arunika (aplikasi mobile) | Pengguna aktif "turun 20%" setelah update aplikasi | ★★☆ Menengah | Definisi metrik berubah, musiman Lebaran, uji A/B sampel kecil, poin persen, privasi nasabah |
| 3 | `03_Manufaktur_Kencana_Kemasindo.md` | Manufaktur | PT Kencana Kemasindo (pabrik kemasan) | Cacat produk naik, klien besar mengancam pindah | ★★☆ Menengah | Paradoks Simpson antar-shift, outlier sensor, Pareto, variasi wajar vs penyebab khusus |
| 4 | `04_Logistik_Nusa_Antar.md` | Logistik / e-commerce | Nusa Antar Logistik | Ketepatan kirim turun jelang Harbolnas | ★★★ Lanjut | Rata-rata menyembunyikan ekor, zona waktu WIB/WITA/WIT, prakiraan musiman, biaya vs layanan |
| 5 | `05_SDM_Surya_Daya_Energi.md` | SDM (HR Analytics), lintas industri | PT Surya Daya Energi | Engineer muda banyak resign | ★★★ Lanjut | Bias responden survei, rata-rata gaji terdistorsi, analisis kohort, anonimitas kelompok kecil |

### Cakupan kompetensi per storyboard (jumlah keputusan)

| Storyboard | PB | KD | AI | VD | IR |
|---|---|---|---|---|---|
| 1 Ritel | 2 | 2 | 4 | 2 | 4 |
| 2 Perbankan | 1 | 3 | 4 | 2 | 2 |
| 3 Manufaktur | 2 | 2 | 4 | 2 | 3 |
| 4 Logistik | 2 | 2 | 4 | 2 | 4 |
| 5 SDM | 2 | 3 | 4 | 2 | 4 |

Satu keputusan bisa memberi poin ke dua kompetensi, jadi jumlah per baris bisa melebihi jumlah keputusan.

## 7. Struktur setiap storyboard

1. **Ringkasan**: perusahaan, peran pemain, krisis, tujuan akhir.
2. **Tokoh**: nama, jabatan, sifat (memengaruhi gaya pesan).
3. **Data lampiran**: isi tabel dan "jebakan" yang sengaja ditanam.
4. **Alur menit demi menit**: pesan, lampiran, interaksi, pilihan, skor, dan balasan tokoh.
5. **Tiga akhir cerita**.
6. **Bahan debrief untuk trainer**.

## 8. Pertanyaan terbuka untuk tim Briktru

1. Apakah 5 kompetensi di atas sudah sesuai kurikulum?
2. Durasi 40 menit cukup? (Storyboard dirancang 12 keputusan; versi 60 menit bisa ditambah 4–5 pesan.)
3. Perlu versi bahasa Inggris untuk klien multinasional?
4. Apakah laporan kompetensi per peserta boleh dibagikan ke klien (HR klien), atau hanya untuk debrief seperti Laporan Siklus Team Trading?
