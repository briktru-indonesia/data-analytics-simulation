# Briktru Play!: Data Analytics Simulation: Ikhtisar Storyboard

> **Status:** REVISI M0 kedua, sudah memuat keputusan pemilik produk (4 Desember 2026), menunggu persetujuan akhir. Sudah disesuaikan dengan desain yang disetujui (`docs/superpowers/specs/2026-12-03-briktru-play-data-analytics-design.md`): 4 kompetensi, 30 menit, 10 keputusan per skenario.
> Nama perusahaan, tokoh, dan data di semua storyboard adalah **fiktif dan orisinal** buatan Briktru. Kemiripan dengan perusahaan atau orang nyata tidak disengaja.

## 1. Konsep singkat

Peserta bermain **sendiri** di tablet sebagai **analis data yang baru bergabung** di sebuah perusahaan fiktif yang sedang menghadapi masalah bisnis. Selama **30 menit**, email dan chat dari rekan kerja masuk silih berganti, banyak yang membawa lampiran data (tabel, grafik). Setiap pesan menuntut keputusan: apa yang harus ditanyakan dulu, grafik apa yang tepat, bagaimana membuatnya jelas, apa arti angkanya, dan apa yang disampaikan ke pimpinan.

Setiap keputusan memengaruhi **skor kompetensi** dan **Kepercayaan Pimpinan**. Di akhir, peserta menerima **laporan kompetensi** (boleh diberikan ke HR klien), dan trainer mendapat rekap kelas untuk debrief.

## 2. Alur kelas (mengikuti pola Team Trading)

1. Peserta mengetuk tombol Kiosk **"Data Analytics"** (`6. Data Analytics.txt`). Pemain dikenali dari `{TABLET}`, namanya dari `{NAMA_LENGKAP}`. Maksimal 28 peserta.
2. Trainer memilih skenario di konsol GM. Satu kelas memainkan skenario yang sama.
3. Layar pembukaan: cerita perusahaan, peran pemain, dan tokoh.
4. Trainer menekan **Mulai**: timer 30 menit berjalan serentak. Peserta yang terlambat tetap bisa bergabung dengan sisa waktu.
5. Proyektor menampilkan timer, papan peringkat (dan rata-rata grup Flipchart bila ada), serta pengumuman.
6. Waktu habis: jawaban dikunci, email penutup dan laporan kompetensi tampil di tablet. Trainer mengekspor hasil, lalu me-reset sesi.

## 3. Empat kompetensi

| Kode | Kompetensi | Yang diuji |
|---|---|---|
| **RD** | Representasi Data | Memilih jenis grafik yang sesuai pertanyaan: tren → garis, perbandingan → batang diurutkan, distribusi → histogram, langkah berurutan → funnel, wilayah → peta |
| **KV** | Kejelasan Visual | Membuat grafik mudah dibaca dan jujur: sumbu tidak terpotong, tanpa 3D, warna bermakna, label langsung, judul berisi kesimpulan, menampilkan jumlah data |
| **ID** | Interpretasi Data | Membaca data dengan benar: data hilang/duplikat, outlier, definisi metrik, rata-rata vs median, bias seleksi, ukuran sampel, paradoks Simpson, musiman, arah sebab-akibat |
| **MI** | Membangun Insight | Merumuskan pertanyaan yang tepat di awal, mengusulkan uji kecil, merangkum untuk pimpinan, dan memberi rekomendasi yang bisa dijalankan |

## 4. Jenis interaksi

| Jenis | Contoh |
|---|---|
| **Pilih balasan** | 3 pilihan email/chat balasan |
| **Pilih grafik** | Memilih 1 dari 3 grafik (RD) |
| **Perbaiki grafik ini** | Grafik sudah ada tapi sulit dibaca; pilih perbaikan yang tepat (KV) |
| **Isi angka** | Menghitung dari lampiran (ada toleransi) |
| **Tandai data** | Mengetuk baris yang bermasalah di tabel lampiran (tepat / sebagian / salah) |
| **Urutkan** | Mengurutkan poin ringkasan (tepat / dua teratas tepat / salah) |

**Waktu (mengikuti video referensi):** tidak ada batas waktu per pesan. Satu-satunya batas adalah timer permainan 30 menit; pesan yang belum dijawab saat waktu habis bernilai 0.
- **Email** masuk ke kotak masuk; yang belum dibalas diberi tanda *menunggu*. Email PENTING hanya ditandai di daftar, tanpa hitung mundur.
- **Chat langsung** muncul di tengah layar ("Percakapan Baru · Balas Sekarang"). Selama percakapan, tablet menampilkan lama percakapan yang berjalan naik, bukan hitung mundur.
- Tekanan waktu datang dari timer 30 menit, pesan yang terus berdatangan, dan papan peringkat (waktu jawaban terakhir menjadi penentu seri).

## 5. Skor

- Setiap keputusan punya satu kompetensi utama. Pilihan **terbaik +3**, **cukup +1**, **keliru 0**. Beberapa pilihan terbaik memberi **+1 bonus** ke kompetensi kedua.
- **Nilai kompetensi** = poin ÷ poin maksimum kompetensi itu.
- **Kepercayaan Pimpinan** mulai 50%, naik/turun per keputusan (`▲` / `▼`), batas 0–100%. Tampil live; hanya untuk cerita, tidak memengaruhi peringkat.
- **Bintang 1–5** dari % skor total (< 20%, 20–39%, 40–59%, 60–79%, ≥ 80%).
- **Akhir cerita:** *Hebat* (≥ 80%), *Cukup* (50–79%), *Perlu Belajar* (< 50%).
- **Papan peringkat:** skor total, lalu waktu jawaban terakhir (lebih cepat menang).

Notasi: `ID+3 ▲10` = Interpretasi Data +3 poin, Kepercayaan naik 10.

## 6. Lima storyboard

| # | File | Industri | Perusahaan fiktif | Masalah | Tingkat | Jebakan utama |
|---|---|---|---|---|---|---|
| 1 | `01_Ritel_Sentosa_Mart.md` | Ritel / FMCG | Sentosa Mart (120 gerai) | Penjualan Q3 "turun 8%", CEO ingin menutup gerai | ★☆☆ Dasar | Data hilang & duplikat, bias seleksi promo, sumbu terpotong |
| 2 | `02_Perbankan_Bank_Arunika.md` | Perbankan digital | Bank Arunika | Pengguna aktif "turun 20%" setelah update aplikasi | ★★☆ Menengah | Definisi metrik berubah, musiman Lebaran, sampel kecil, arah sebab-akibat, poin persen |
| 3 | `03_Manufaktur_Kencana_Kemasindo.md` | Manufaktur | PT Kencana Kemasindo | Cacat produk naik, klien besar mengancam pindah | ★★☆ Menengah | Paradoks Simpson, outlier sensor, Pareto, variasi wajar vs penyebab khusus |
| 4 | `04_Logistik_Nusa_Antar.md` | Logistik / e-commerce | Nusa Antar Logistik | Ketepatan kirim turun jelang Harbolnas | ★★★ Lanjut | Rata-rata menyembunyikan ekor, zona waktu WIB/WITA/WIT, prakiraan musiman, persen dari data sedikit |
| 5 | `05_SDM_Surya_Daya_Energi.md` | SDM (HR Analytics) | PT Surya Daya Energi | Engineer muda banyak resign | ★★★ Lanjut | Bias responden survei, rata-rata gaji terdistorsi, analisis kohort |

### Cakupan kompetensi

Jumlah keputusan per kompetensi utama, dan poin maksimum (termasuk bonus).

| Storyboard | RD | KV | ID | MI | Poin maks. |
|---|---|---|---|---|---|
| 1 Ritel | 2 (6) | 2 (6) | 3 (10) | 3 (10) | 32 |
| 2 Perbankan | 2 (6) | 2 (6) | 3 (10) | 3 (9) | 31 |
| 3 Manufaktur | 2 (6) | 2 (6) | 3 (9) | 3 (9) | 30 |
| 4 Logistik | 2 (6) | 2 (6) | 3 (10) | 3 (10) | 32 |
| 5 SDM | 2 (6) | 2 (6) | 3 (9) | 3 (9) | 30 |

Setiap skenario: 10 keputusan antara menit 0 dan 26, email penutup di menit 29, setiap kompetensi minimal 2 keputusan.

## 7. Struktur setiap storyboard

1. **Ringkasan**: perusahaan, peran pemain, krisis, kebenaran tersembunyi.
2. **Tokoh**: nama, jabatan, sifat.
3. **Data lampiran**: isi dan jebakan yang sengaja ditanam.
4. **Alur K1–K10**: menit, kanal, pengirim, kompetensi, interaksi, pilihan, skor, balasan tokoh.
5. **Tiga akhir cerita**.
6. **Bahan debrief trainer**.
7. **Perubahan dari draf**: apa yang dibuang atau dipecah.

## 8. Keputusan pemilik produk (4 Desember 2026)

1. **Isi disesuaikan dengan relevansi untuk sesi training.** Yang diukur hanya 4 kompetensi analitik, jadi soal privasi (data nasabah lewat WA, anonimitas tim kecil, daftar nama "berisiko resign") tidak dijadikan keputusan bernilai. Di Perbankan, soal privasi diganti soal arah sebab-akibat. Etika data karyawan tetap ada sebagai bahan debrief opsional di SDM.
2. **Ritel diseimbangkan** dengan kriteria yang sama: soal promo kini Membangun Insight (mengusulkan uji terkontrol). Kelima skenario kini RD 2 · KV 2 · ID 3 · MI 3.
3. **Waktu mengikuti video referensi:** tanpa batas per pesan (lihat bagian 4).
