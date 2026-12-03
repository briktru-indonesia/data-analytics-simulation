# Storyboard 3: PT Kencana Kemasindo, "Salah Shift Malam?"

**Industri:** Manufaktur · **Tingkat:** ★★☆ Menengah · **Durasi:** 40 menit · **Keputusan:** 12

## Ringkasan

**PT Kencana Kemasindo** memproduksi kemasan karton cetak untuk produk makanan. Klien terbesarnya, **Nirwana Foods** (fiktif), mengeluh karena **tingkat cacat naik dari 1,5% (September) ke 2,4% (Oktober)** dan mengancam memindahkan pesanan. Plant Manager menduga **shift malam** penyebabnya dan ingin menghentikannya.

Pemain berperan sebagai **Analis Data** di tim Operational Excellence.

**Kebenaran tersembunyi:**
- Shift malam **terlihat** lebih buruk (3,36% vs 1,40%), tapi itu karena shift malam mengerjakan **80% produk Lini B yang sulit**. Di **masing-masing lini, shift malam justru lebih baik** (paradoks Simpson).
- Dua penyebab nyata: **tinta dari pemasok baru** (cacat cetak buram melonjak sejak minggu 41) dan **kelembapan gudang** musim hujan (lem lepas).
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

| File | Isi | Jebakan |
|---|---|---|
| `cacat_oktober.xlsx` | Cacat per jenis, per lini, per shift | Agregat per shift menyesatkan (Simpson) |
| `downtime_mesin.xlsx` | Downtime harian 30 hari | Satu hari tercatat **9.999 menit** (kode reset sensor) |
| `cacat_mingguan.png` | Peta kendali 20 minggu | Minggu 41–42 di luar batas kendali; sisanya variasi wajar |
| `kelembapan_vs_lem.png` | Diagram sebar kelembapan gudang vs cacat lem lepas | Korelasi kuat **dan** ada mekanisme fisik (perlu uji) |

**Tabel shift × lini (Oktober)**

| | Lini A (mudah): unit / cacat / % | Lini B (sulit): unit / cacat / % | Total |
|---|---|---|---|
| **Shift pagi** | 9.000 / 90 / **1,0%** | 1.000 / 50 / **5,0%** | 10.000 / 140 / **1,40%** |
| **Shift malam** | 2.000 / 16 / **0,8%** | 8.000 / 320 / **4,0%** | 10.000 / 336 / **3,36%** |

**Jenis cacat Oktober:** cetak buram 42%, lem lepas 31%, ukuran meleset 12%, sobek 8%, lainnya 7%.

---

## Alur

### B1 · Menit 00 · Email · Pak Joko: "Hentikan shift malam?"
> Nirwana Foods komplain: cacat naik ke 2,4%. Dari laporan, shift malam paling banyak cacat. Saya berencana menghentikan shift malam mulai minggu depan. Tolong konfirmasi dengan data.

| Pilihan | Skor | Balasan Joko |
|---|---|---|
| A. "Siap Pak, saya buat data pendukungnya." | PB+0 ▼10 | "Bagus." *(pemain terjebak mencari pembenaran)* |
| **B. "Sebelum memutuskan, saya pecah cacatnya per jenis, per lini, dan per minggu, lalu cek apa yang berubah sejak September. Shift malam mungkin terlihat buruk karena hal lain."** | **PB+3 ▲10** | "Oke, tapi saya tunggu jawabannya hari ini." |
| C. "Saya tanya ke Teguh dulu, Pak." | PB+1 | "Teguh pasti membela timnya." |

### B2 · Menit 03 · Email · Ibu Dewi (QC): data cacat
> Data cacat Oktober terlampir. Saya perlu satu grafik untuk menentukan jenis cacat mana yang harus diprioritaskan. 📎 `cacat_oktober.xlsx`

**Interaksi:** Pilih grafik

| Pilihan | Skor |
|---|---|
| **A. Diagram Pareto: batang jenis cacat diurutkan dari terbesar + garis kumulatif** | **VD+3 ▲5** |
| B. Diagram pie 5 irisan | VD+1 |
| C. Grafik garis jenis cacat | VD+0 |

### B3 · Menit 06 · Chat langsung · Ibu Dewi
> Dewi: Dari Pareto itu, berapa persen total cacat yang berasal dari 2 jenis teratas?

**Interaksi:** Isi angka. Jawaban **73%**.

| Jawaban | Skor | Balasan Dewi |
|---|---|---|
| **73%** | **AI+3 ▲5** | "Tepat. Fokus ke cetak buram dan lem lepas, tiga perempat masalah selesai." |
| Lainnya | AI+0 | "42 + 31 = 73." |

### B4 · Menit 09 · Chat langsung · Pak Joko
> Joko: Saya sudah lihat datanya. Shift malam 3,36%, shift pagi 1,40%. Lebih dari dua kali lipat! Jelas kan?

Pemain bisa membuka tabel shift × lini.

| Pilihan | Skor | Balasan Joko |
|---|---|---|
| A. "Jelas Pak, shift malam bermasalah." | AI+0 ▼15 | "Saya kirim memo ke HR." *(Teguh mengirim email protes di menit 12)* |
| **B. "Kalau dilihat per lini, shift malam justru lebih baik di kedua lini (0,8% vs 1,0%, dan 4,0% vs 5,0%). Angka totalnya tinggi karena 80% produksi malam adalah Lini B yang memang sulit."** | **AI+3 ▲15** | "…Saya tidak sadar jadwalnya begitu. Jadi apa penyebabnya?" |
| C. "Bedanya tidak signifikan, Pak." | AI+0 ▼5 | "Dua kali lipat tidak signifikan?" |

### B5 · Menit 12 · Email · Fajar (Maintenance): "Mesin kita sudah tua"
> Rata-rata downtime mesin cetak Oktober **379 menit per hari**. Itu lebih dari 6 jam! Saya usul beli mesin cetak baru Rp4 miliar. 📎 `downtime_mesin.xlsx`

**Interaksi:** Tandai data, lalu pilih tindakan. Baris tanggal 17 Oktober bernilai **9.999** (**KD+1** bila ditandai).

| Tindakan | Skor | Balasan Fajar |
|---|---|---|
| A. "Setuju, 6 jam per hari itu parah." | KD+0 ▼10 | — |
| **B. "Ada nilai 9.999 menit di 17 Oktober, itu lebih dari 24 jam, kemungkinan kode error sensor. Tanpa itu, rata-ratanya 47 menit per hari (median 48). Bisa dicek?"** | **KD+2 ▲10** | "Astaga, itu kode reset panel. Betul, downtime normal 45–50 menit. Usulan mesin baru saya tarik dulu." |
| C. "Pakai median saja tanpa dicek." | KD+1 | "Oke…" |

### B6 · Menit 15 · Email · Ibu Dewi: "Naik-turunnya normal?"
> Ini peta kendali cacat mingguan 20 minggu terakhir. Setiap minggu angkanya naik-turun. Mana yang perlu diselidiki? 📎 `cacat_mingguan.png`

Isi: minggu 22–40 di rentang 1,3–1,8% (batas kendali atas 2,0%). Minggu 41 = 2,9%, minggu 42 = 2,7%.

| Pilihan | Skor |
|---|---|
| A. Setiap minggu yang naik harus diselidiki | AI+1 |
| **B. Naik-turun 1,3–1,8% adalah variasi wajar. Minggu 41–42 di luar batas kendali: ada penyebab khusus yang mulai minggu 41** | **AI+3 ▲10** |
| C. Semuanya fluktuasi biasa | AI+0 ▼5 |

### B7 · Menit 18 · Chat langsung · Ibu Dewi
> Dewi: Info dari Purchasing: mulai minggu 41 kita pakai tinta dari pemasok baru, lebih murah 12%. Dan cacat terbesar memang cetak buram. Kamu mau usul apa?

| Pilihan | Skor | Balasan Dewi |
|---|---|---|
| A. "Ganti semua tinta ke pemasok lama hari ini." | PB+1 | "Purchasing akan tanya buktinya." |
| **B. "Uji cepat: satu mesin pakai tinta lama, satu mesin tinta baru, produk dan shift sama, selama 3 hari. Bandingkan cacat cetak buram."** | **PB+3 ▲10** | "Itu bukti yang bisa diterima semua pihak. Saya atur." |
| C. "Kebetulan saja, tintanya pasti tidak masalah." | PB+0 ▼5 | "Hmm." |

### B8 · Menit 21 · Email · Fajar: kelembapan gudang
> Saya iseng plot kelembapan gudang vs cacat lem lepas. Korelasinya kuat (r = 0,71)! Usul: pasang dehumidifier di 4 gudang, Rp1,2 miliar. 📎 `kelembapan_vs_lem.png`

| Pilihan | Skor | Balasan Fajar |
|---|---|---|
| A. "Korelasi bukan sebab-akibat, abaikan saja." | AI+0 ▼5 | "Tapi lem memang tidak kering kalau lembap…" |
| **B. "Masuk akal secara fisik: lem butuh kering. Tapi sebelum Rp1,2 M, uji dulu satu dehumidifier sewaan di satu gudang selama 2 minggu dan bandingkan dengan gudang lain."** | **AI+2 IR+1 ▲10** | "Setuju, sewa cuma Rp15 juta." |
| C. "Langsung beli untuk 4 gudang." | AI+0 | "Siap!" *(Joko nanti: "Siapa yang setujui Rp1,2 M?")* |

### B9 · Menit 24 · Email · Ms. Clara Tan (klien)
> Kami butuh penjelasan resmi dan bukti perbaikan sebelum Jumat. Tolong kirim satu grafik yang bisa saya bawa ke manajemen kami.

**Interaksi:** Pilih grafik

| Pilihan | Skor |
|---|---|
| A. Dasbor internal 15 metrik | VD+0 ▼5 |
| **B. Grafik cacat mingguan 20 minggu dengan batas kendali, anotasi "tinta baru mulai minggu 41" dan "uji perbaikan minggu 43"** | **VD+3 ▲10** |
| C. Diagram batang 3D cacat per shift | VD+0 ▼10 |

### B10 · Menit 28 · Email MENDESAK · Pak Joko
> HR menunggu konfirmasi saya soal shift malam. Jawab dalam **3 menit**: dihentikan atau tidak?

**Batas waktu:** 3 menit. Jika lewat: IR+0 ▼15, memo penghentian shift malam terkirim.

| Pilihan | Skor |
|---|---|
| A. "Hentikan, Pak, untuk berjaga-jaga." | IR+0 ▼15 |
| **B. "Jangan dihentikan, Pak. Per lini, shift malam lebih baik. Penyebab utama: tinta pemasok baru (sedang diuji) dan kelembapan gudang (sedang diuji)."** | **IR+3 ▲15** |
| C. "Kurangi separuh dulu, Pak." | IR+1 |

### B11 · Menit 32 · Chat langsung · Teguh (Supervisor Malam)
> Teguh: Terima kasih sudah membela tim saya pakai data 🙏 Saya mau tempel data cacat **per operator, lengkap dengan nama**, di papan pengumuman supaya mereka termotivasi. Boleh minta datanya?

| Pilihan | Skor | Balasan Teguh |
|---|---|---|
| A. "Boleh, saya kirim." | KD+0 ▼10 | *(menit 35, HR: "Ada keluhan operator dipermalukan di papan.")* |
| **B. "Saya kirim per lini dan per tim saja untuk ditempel. Data per operator saya kirim ke Bapak secara pribadi untuk coaching empat mata."** | **KD+3 ▲5** | "Betul juga, jangan sampai jadi ajang saling menyalahkan." |
| C. "Tidak boleh, data itu rahasia." | KD+1 | "Lalu bagaimana saya membina tim?" |

### B12 · Menit 35 · Email · Pak Joko: ringkasan untuk direksi
> Kirim ringkasan untuk rapat direksi besok.

| Pilihan | Skor |
|---|---|
| **A. (1) Shift malam bukan penyebab; per lini justru lebih baik. (2) 73% cacat dari cetak buram dan lem lepas: diduga tinta pemasok baru dan kelembapan gudang; keduanya sedang diuji 3 hari dan 2 minggu. (3) Usulan mesin baru Rp4 M ditunda: downtime riil 47 menit/hari. (4) Laporan ke Nirwana Foods dikirim Jumat.** | **IR+3 ▲10** |
| B. "Cacat naik karena banyak faktor, kami terus memantau." | IR+0 ▼10 |
| C. Lampiran 4 file Excel tanpa ringkasan | IR+0 ▼10 |

### B13 · Menit 39 · Email · Ms. Clara Tan (penutup)
Isi sesuai akhir cerita.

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
4. **Variasi wajar vs penyebab khusus:** jangan bereaksi pada setiap naik-turun; selidiki yang keluar batas.
5. **Korelasi + mekanisme** tetap perlu diuji kecil dulu sebelum investasi besar.
6. **Data kinerja perorangan:** gunakan untuk coaching, bukan untuk mempermalukan.
