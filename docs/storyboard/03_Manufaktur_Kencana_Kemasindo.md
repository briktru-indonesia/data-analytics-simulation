# Storyboard 3: PT Kencana Kemasindo, "Salah Shift Malam?"

**Industri:** Manufaktur · **Tingkat:** ★★☆ Menengah · **Durasi:** 30 menit · **Keputusan:** 10
**Kompetensi (keputusan utama):** RD 2 · KV 2 · ID 3 · MI 3

## Ringkasan

**PT Kencana Kemasindo** memproduksi kemasan karton cetak untuk produk makanan. Klien terbesarnya, **Nirwana Foods** (fiktif), mengeluh karena **tingkat cacat naik dari 1,5% (September) ke 2,4% (Oktober)** dan mengancam memindahkan pesanan. Plant Manager menduga **shift malam** penyebabnya dan ingin menghentikannya.

Pemain berperan sebagai **Analis Data** di tim Operational Excellence.

**Kebenaran tersembunyi:**
- Shift malam **terlihat** lebih buruk (3,36% vs 1,40%), tapi itu karena shift malam mengerjakan **80% produk Lini B yang sulit**. Di **masing-masing lini, shift malam justru lebih baik** (paradoks Simpson).
- Penyebab utama: **tinta dari pemasok baru** sejak minggu 41 (cacat cetak buram melonjak). Lem lepas ikut naik karena gudang lembap di musim hujan.
- Data downtime mesin mengandung **outlier 9.999 menit** (kode reset sensor), sehingga mesin tampak rusak parah.

## Tokoh

| Nama | Jabatan | Sifat |
|---|---|---|
| **Pak Joko Santoso** | Plant Manager (atasan) | Cepat memutuskan, cenderung mencari kambing hitam |
| **Ibu Dewi Anggraini** | Manajer Quality Control | Metodis, pegang data cacat |
| **Teguh Wibowo** | Supervisor Shift Malam | Defensif, protektif terhadap timnya |
| **Fajar Hidayat** | Maintenance Engineer | Ingin mesin baru |
| **Ms. Clara Tan** | Head of Procurement, Nirwana Foods (klien) | Profesional, butuh bukti |

## Data lampiran

| Lampiran | Isi | Jebakan |
|---|---|---|
| `cacat_jenis` (tabel) | Cacat Oktober per jenis | — |
| `shift_lini` (tabel) | Cacat per shift × lini | Agregat per shift menyesatkan (Simpson) |
| `downtime_mesin` (tabel) | Downtime harian mesin cetak, 30 hari | 17 Oktober tercatat **9.999 menit** (kode reset sensor) |
| `cacat_mingguan` (grafik) | Cacat mingguan 20 minggu | Minggu 41–42 di luar batas kendali; sisanya variasi wajar |

**Tabel shift × lini (Oktober)**

| | Lini A (mudah): unit / cacat / % | Lini B (sulit): unit / cacat / % | Total |
|---|---|---|---|
| **Shift pagi** | 9.000 / 90 / **1,0%** | 1.000 / 50 / **5,0%** | 10.000 / 140 / **1,40%** |
| **Shift malam** | 2.000 / 16 / **0,8%** | 8.000 / 320 / **4,0%** | 10.000 / 336 / **3,36%** |

**Jenis cacat Oktober:** cetak buram 42%, lem lepas 31%, ukuran meleset 12%, sobek 8%, lainnya 7%.
**Downtime:** 29 hari normal rata-rata 47 menit (median 48); dengan baris 9.999, rata-rata menjadi 379 menit.

Notasi: `ID+3 ▲10` = Interpretasi Data +3 poin, Kepercayaan Pimpinan naik 10. **Tebal** = pilihan terbaik. *Chat langsung* harus dijawab dalam **1 menit**.

---

## Alur

### K1 · Menit 00 · Email · Pak Joko: "Hentikan shift malam?" · **MI**
> Nirwana Foods komplain: cacat naik ke 2,4%. Dari laporan, shift malam paling banyak cacat. Saya berencana menghentikan shift malam mulai minggu depan. Tolong konfirmasi dengan data.

| Pilihan | Skor | Balasan Joko |
|---|---|---|
| A. "Siap Pak, saya buat data pendukungnya." | MI+0 ▼10 | "Bagus." *(pemain terjebak mencari pembenaran)* |
| **B. "Sebelum memutuskan, saya pecah cacatnya per jenis, per lini, dan per minggu, lalu cek apa yang berubah sejak September. Shift malam mungkin terlihat buruk karena hal lain."** | **MI+3 ▲10** | "Oke, tapi saya tunggu jawabannya hari ini." |
| C. "Saya tanya ke Teguh dulu, Pak." | MI+1 | "Teguh pasti membela timnya." |

### K2 · Menit 02 · Email · Ibu Dewi (QC): prioritas cacat · **RD** · *Pilih grafik*
> Data cacat Oktober terlampir. Saya perlu satu grafik untuk menentukan jenis cacat mana yang harus diprioritaskan. 📎 `cacat_jenis`

| Pilihan | Skor |
|---|---|
| **A. Diagram Pareto: batang jenis cacat diurutkan dari terbesar + garis kumulatif** | **RD+3 ▲5** |
| B. Diagram pie 5 irisan | RD+1 |
| C. Grafik garis jenis cacat | RD+0 |

### K3 · Menit 04 · Chat langsung · Ibu Dewi · **ID** · *Isi angka*
> Dewi: Dari Pareto itu, berapa persen total cacat yang berasal dari 2 jenis teratas?

Jawaban **73** (toleransi 0).

| Hasil | Skor | Balasan Dewi |
|---|---|---|
| **Benar** | **ID+3 ▲5** | "Tepat. Fokus ke cetak buram dan lem lepas, tiga perempat masalah selesai." |
| Salah / lewat 1 menit | ID+0 | "42 + 31 = 73." |

### K4 · Menit 07 · Chat langsung · Pak Joko · **ID**
> Joko: Saya sudah lihat datanya. Shift malam 3,36%, shift pagi 1,40%. Lebih dari dua kali lipat! Jelas kan? 📎 `shift_lini`

| Pilihan | Skor | Balasan Joko |
|---|---|---|
| A. "Jelas Pak, shift malam bermasalah." | ID+0 ▼15 | "Saya kirim memo ke HR." *(Teguh mengirim email protes di menit 10)* |
| **B. "Kalau dilihat per lini, shift malam justru lebih baik di kedua lini (0,8% vs 1,0%, dan 4,0% vs 5,0%). Angka totalnya tinggi karena 80% produksi malam adalah Lini B yang memang sulit."** | **ID+3 ▲15** | "…Saya tidak sadar jadwalnya begitu. Jadi apa penyebabnya?" |
| C. "Bedanya tidak signifikan, Pak." | ID+0 ▼5 | "Dua kali lipat tidak signifikan?" |
| *(lewat 1 menit)* | ID+0 ▼10 | "Tidak ada bantahan, berarti saya benar." |

### K5 · Menit 10 · Email · Fajar (Maintenance): "Mesin kita sudah tua" · **ID** · *Tandai data*
> Rata-rata downtime mesin cetak Oktober **379 menit per hari**. Itu lebih dari 6 jam! Saya usul beli mesin cetak baru Rp4 miliar. Kalau kamu ragu, tandai saja baris yang menurutmu janggal. 📎 `downtime_mesin`

| Hasil | Skor | Balasan Fajar |
|---|---|---|
| **Tepat:** hanya baris 17 Oktober (9.999 menit) | **ID+3 ▲10** | "Astaga, itu kode reset panel, lebih dari 24 jam sehari mana mungkin. Tanpa itu rata-ratanya 47 menit. Usulan mesin baru saya tarik dulu." |
| Sebagian: 17 Oktober + beberapa baris normal | ID+1 | "17 Oktober memang kode reset. Yang lain normal kok, 40–55 menit." |
| Salah / tidak menandai 17 Oktober | ID+0 ▼10 | "Berarti setuju ya, mesin baru?" |

### K6 · Menit 13 · Email · Ibu Dewi: "Mana yang perlu diselidiki?" · **KV** · *Perbaiki grafik ini*
> Ini grafik cacat mingguan 20 minggu. Setiap minggu angkanya naik-turun dan Pak Joko jadi panik tiap kali naik sedikit. Bagaimana supaya grafiknya langsung menunjukkan minggu mana yang perlu diselidiki? 📎 `cacat_mingguan`

| Pilihan | Skor | Balasan Dewi |
|---|---|---|
| **A. Tambah garis batas kendali atas (2,0%) dan rata-rata, beri warna mencolok hanya pada titik di luar batas (minggu 41–42), sisanya abu-abu** | **KV+3 ▲10** | "Sekarang jelas: naik-turun 1,3–1,8% itu wajar. Ada sesuatu yang mulai di minggu 41." |
| B. Beri warna berbeda untuk setiap minggu | KV+0 ▼5 | "Jadi seperti pelangi, makin bingung." |
| C. Tambah label angka di setiap titik | KV+1 | "Lengkap, tapi orang tetap tidak tahu mana yang tidak wajar." |

### K7 · Menit 16 · Chat langsung · Ibu Dewi: tinta baru · **MI**
> Dewi: Info dari Purchasing: mulai minggu 41 kita pakai tinta dari pemasok baru, lebih murah 12%. Dan cacat terbesar memang cetak buram. Kamu mau usul apa?

| Pilihan | Skor | Balasan Dewi |
|---|---|---|
| A. "Ganti semua tinta ke pemasok lama hari ini." | MI+1 | "Purchasing akan tanya buktinya." |
| **B. "Uji cepat: satu mesin pakai tinta lama, satu mesin tinta baru, produk dan shift sama, selama 3 hari. Bandingkan cacat cetak buram."** | **MI+3 ▲10** | "Itu bukti yang bisa diterima semua pihak. Saya atur." |
| C. "Kebetulan saja, tintanya pasti tidak masalah." | MI+0 ▼5 | "Hmm." |
| *(lewat 1 menit)* | MI+0 ▼5 | "Oke, saya putuskan sendiri dengan Purchasing." |

### K8 · Menit 19 · Email · Ms. Clara Tan (klien): "Satu grafik untuk manajemen kami" · **RD** · *Pilih grafik*
> Kami butuh penjelasan resmi dan bukti perbaikan sebelum Jumat. Tolong kirim satu grafik yang bisa saya bawa ke manajemen kami.

| Pilihan | Skor |
|---|---|
| A. Dasbor internal 15 metrik | RD+0 ▼5 |
| **B. Grafik garis cacat mingguan 20 minggu dengan batas kendali** | **RD+3 ▲5** |
| C. Diagram batang cacat per shift | RD+0 ▼10 · *(mengulang kesalahan Simpson)* |

### K9 · Menit 22 · Email · Ms. Clara Tan: "Manajemen kami tidak membaca grafik teknis" · **KV** · *Perbaiki grafik ini*
> Terima kasih. Tapi manajemen kami bukan orang pabrik. Apa yang bisa Anda tambahkan supaya mereka paham ceritanya tanpa penjelasan lisan?

| Pilihan | Skor | Balasan Clara |
|---|---|---|
| **A. Judul berisi kesimpulan ("Cacat naik sejak tinta baru di minggu 41; uji perbaikan dimulai minggu 43"), dua anotasi di titik waktunya, dan istilah "batas kendali" diganti "batas normal"** | **KV+3 ▲10** | "Sempurna. Ini bisa langsung saya presentasikan." |
| B. Tambahkan tabel 20 minggu di bawah grafik | KV+1 | "Datanya lengkap, tapi ceritanya belum ada." |
| C. Ubah menjadi grafik 3D dengan gradasi warna | KV+0 ▼5 | "Terlihat canggih, tapi saya tidak bisa membacanya." |

### K10 · Menit 25 · Email MENDESAK · Pak Joko · **MI** · *Batas 2 menit*
> HR menunggu konfirmasi saya soal shift malam. Jawab dalam **2 menit**: dihentikan atau tidak?

| Pilihan | Skor |
|---|---|
| A. "Hentikan, Pak, untuk berjaga-jaga." | MI+0 ▼15 |
| **B. "Jangan dihentikan, Pak. Per lini, shift malam lebih baik. Penyebab utama tinta pemasok baru (sedang diuji 3 hari), dan usulan mesin baru Rp4 M bisa ditunda: downtime riil 47 menit/hari."** | **MI+3 ▲15** |
| C. "Kurangi separuh dulu, Pak." | MI+1 |
| *(lewat 2 menit)* | MI+0 ▼15 · memo penghentian shift malam terkirim |

### Menit 29 · Email · Ms. Clara Tan · penutup
Isi ditentukan oleh akhir cerita.

---

## Akhir cerita

| Akhir | Syarat | Email Ms. Clara Tan |
|---|---|---|
| **Hebat** | ≥ 80% | "Penjelasan Anda jelas dan berbasis data. Kami lanjutkan kontrak dan akan memantau hasil uji tinta bersama." |
| **Cukup** | 50–79% | "Kami menerima penjelasannya, tapi kami akan mengaudit pabrik Anda bulan depan." |
| **Perlu Belajar** | < 50% | "Penjelasan yang kami terima berubah-ubah. Kami mulai mengalihkan 30% pesanan ke pemasok lain." |

## Bahan debrief trainer

1. **Paradoks Simpson:** angka agregat bisa berbalik arah saat dipecah per kelompok. Selalu tanya "komposisinya sama tidak?"
2. **Pareto:** sedikit penyebab biasanya menjelaskan sebagian besar masalah.
3. **Outlier dan kode error** bisa merusak rata-rata. Lihat datanya, jangan langsung menghitung.
4. **Variasi wajar vs penyebab khusus:** garis batas kendali membantu orang tidak bereaksi pada setiap naik-turun.
5. **Uji kecil** (tinta lama vs baru) sebelum keputusan besar.
6. **Sesuaikan grafik dengan pembacanya:** untuk klien, judul berisi kesimpulan dan anotasi peristiwa, bukan istilah teknis.

## Perubahan dari draf

- 12 → 10 keputusan. Dibuang: kelembapan gudang vs lem lepas (korelasi; tema serupa ada di skenario SDM), data per operator (privasi; tema serupa ada di Perbankan dan SDM), dan ringkasan direksi (digabung ke email mendesak).
- Peta kendali menjadi "perbaiki grafik ini" (KV). Grafik untuk klien dipecah: pilih jenis (RD), lalu perbaiki untuk pembaca non-teknis (KV).
- Downtime menjadi *tandai data* murni. Batas email mendesak 3 → 2 menit.
