# Storyboard 6: Seruni Pangan, "Perang Harga atau Perang Data?"

> **Status:** DRAF untuk ditinjau pemilik produk (13 Desember 2026). Ini storyboard **percontohan rancangan baru**: alur tugas berantai, telepon mendadak, Rapat Direksi sebagai event akhir, Kepada/CC, dan 5 aspek penilaian. Setelah disetujui, Ritel dan skenario lain menyusul dengan pola yang sama.
> Semua nama perusahaan, merek, tokoh, dan angka di sini **fiktif dan orisinal** buatan Briktru.

**Industri:** FMCG (minuman teh siap minum) · **Tingkat:** ★★☆ Menengah · **Batas waktu:** 40 menit (bisa selesai lebih cepat)
**Isi:** 9 tugas utama · 2 telepon mendadak · 2 email sampingan · Rapat Direksi (5 pertanyaan) · **18 penilaian**

## Ringkasan

**PT Seruni Pangan Nusantara** memproduksi **Teh Seruni**, teh siap minum dalam botol PET 350 ml (Rp5.000). Pesaing utamanya **PT Mustika Boga Prima** dengan merek **Teh Sejuk**. Pada Juli, Mustika meluncurkan **Teh Sejuk Rendah Gula** di minimarket Jabodetabek.

Laporan audit toko Q3 dari vendor riset menunjukkan pangsa pasar Teh Seruni **turun dari 32,0% ke 27,5%** (−4,5 poin), sementara Teh Sejuk naik. CEO, **Pak Harjono Wiratama**, ingin membalas dengan **memotong harga Rp1.000 per botol secara nasional** dan meminta analisis untuk Rapat Direksi sore ini.

Pemain berperan sebagai **Manajer Analitik Bisnis** yang baru 2 minggu menjabat, melapor ke Direktur Pemasaran & Penjualan, dan memimpin dua analis.

**Kebenaran tersembunyi:**
1. **2,6 poin dari 4,5 poin hanya karena panel berubah.** Sejak Juli vendor menambah 400 toko baru di Sumatra, wilayah yang distribusi Seruni-nya masih tipis. Di toko yang sama (panel sebanding), pangsa Seruni turun **32,0% → 30,1% (−1,9 poin)**.
2. Penurunan riil 1,9 poin terpusat di dua tempat:
   - **minimarket (kanal modern) Jabodetabek, −1,2 poin**: pembeli beralih ke Teh Sejuk Rendah Gula. Seruni belum punya varian rendah gula;
   - **Jawa Barat, −0,7 poin**: distributor Seruni di Jabar berhenti mengirim selama Agustus karena masalah kredit, sehingga barang kosong di toko. Harga pesaing di Jabar tidak berubah.
3. Toko tradisional (warung) di luar Jabar **stabil**.
4. Pasar teh siap minum tumbuh **9%** (musim kemarau). **Nilai penjualan Seruni justru naik sekitar 2,5%.** Pangsa turun, penjualan naik.
5. Potong harga nasional berbiaya **Rp18 M per kuartal** (18 juta botol × Rp1.000), termasuk di kanal yang tidak bermasalah. **Jawaban yang tepat:** pulihkan pasokan Jabar, uji varian rendah gula dan promo terarah di minimarket Jabodetabek, tanpa potong harga nasional.

## Hierarki perusahaan

```
                         Pak Harjono Wiratama · CEO
        ┌───────────────────────┼──────────────────────────────┐
Ibu Melinda Sutanto · CFO   Pak Teguh Wibisono ·          Ibu Laras Pramesti ·
        │                   Direktur Operasional          Direktur Pemasaran & Penjualan
Kevin Wijaya ·              (tidak tampil)                       │
Data Engineer (Tim IT)            │              ┌───────────────┼──────────────────┐
                           Nadia Rahma ·    Rudi Santoso ·   Pak Yosef Manurung ·  ANDA · Manajer
                           Manajer Rantai   Brand Manager    Manajer Penjualan     Analitik Bisnis
                           Pasok            Teh Seruni       Nasional                    │
                                                                         ┌───────────────┴──────────┐
                                                                  Bayu Aditya ·            Nina Kusuma ·
                                                                  Analis Senior            Analis Data (baru)

Pihak luar: Sinta Maharani · Account Manager PT Panelindo Riset (vendor audit toko)
```

## Tokoh

| Nama | Jabatan | Hubungan dengan pemain | Sifat |
|---|---|---|---|
| **Pak Harjono Wiratama** | CEO | Atasan dari atasan | Cepat mengambil keputusan, tidak suka kalah dari pesaing |
| **Ibu Melinda Sutanto** | CFO | Pimpinan | Hemat, selalu menanyakan biaya dan dampak ke laba |
| **Ibu Laras Pramesti** | Direktur Pemasaran & Penjualan | **Atasan langsung** | Lugas, suka jawaban singkat, tidak suka dikejutkan di rapat |
| **Pak Yosef Manurung** | Manajer Penjualan Nasional | Rekan sejawat | Berpengalaman di lapangan, yakin semua karena harga pesaing |
| **Rudi Santoso** | Brand Manager Teh Seruni | Rekan sejawat | Kreatif, ingin slide-nya terlihat meyakinkan |
| **Nadia Rahma** | Manajer Rantai Pasok | Rekan lintas divisi | Terus terang, tahu kondisi distributor |
| **Bayu Aditya** | Analis Senior | **Anak buah** | Cekatan, paham data panel; di Rapat Direksi ia yang meluruskan jawaban yang keliru |
| **Nina Kusuma** | Analis Data | **Anak buah** (baru) | Rajin, tapi grafiknya kadang menyesatkan |
| **Kevin Wijaya** | Data Engineer, Tim IT | Rekan lintas divisi | Teliti, jujur soal data yang belum lengkap |
| **Sinta Maharani** | Account Manager PT Panelindo Riset | Vendor | Ramah, menjelaskan metodologi bila ditanya |

## Data lampiran

| Lampiran | Isi | Jebakan |
|---|---|---|
| `audit_toko_q3` (tabel 18 baris contoh) | Pangsa Seruni, Sejuk, dan lainnya per wilayah × kanal, Q2 dan Q3, jumlah toko panel | 3 baris Sumatra "toko panel baru sejak Juli" tanpa angka Q2; 1 baris yang totalnya 112% (salah input) |
| `share_per_kanal` (tabel) | Pangsa Seruni Q2 vs Q3 di toko yang sama, per kanal × wilayah, plus sumbangan ke penurunan nasional | Penurunan terpusat di minimarket Jabodetabek dan Jabar; warung di luar Jabar stabil |
| `share_provinsi` (tabel) | Pangsa Seruni vs Sejuk per provinsi, Q3 | Panel vendor hanya mencakup **22 dari 38 provinsi**; 16 provinsi kosong |
| `distribusi_jabar` (tabel) | Distribusi numerik Seruni di Jabar (persentase toko yang menjual): Juli 88%, Agustus 71%, September 85% | Penurunan Jabar sejalan dengan barang kosong, bukan harga pesaing |
| `tren_pangsa` (grafik, untuk draf Nina) | Pangsa bulanan 12 bulan Seruni vs Sejuk, dengan volume pasar di sumbu kedua | Dua sumbu dan sumbu pangsa dimulai dari 25% membuat Sejuk tampak "menyalip jauh" |

**Angka kunci:**
- Panel Q2 = 2.000 toko. Panel Q3 = 2.400 toko (+400 di Sumatra).
- Pangsa Seruni: Q2 **32,0%**, Q3 semua toko **27,5%** (−4,5 poin), Q3 toko yang sama **30,1%** (−1,9 poin). Efek panel: **2,6 poin**.
- Sumbangan penurunan riil: minimarket Jabodetabek **−1,2 poin**, Jabar **−0,7 poin**, lainnya ±0.
- Pasar tumbuh **9%**. Penjualan Seruni: 32,0 × 1,00 → 30,1 × 1,09 = **naik ±2,5%**.
- Volume Seruni **18 juta botol per kuartal**. Potong harga Rp1.000 = **Rp18 M per kuartal**.

Angka per baris lampiran dikunci saat CSV ditulis, dengan syarat semua total di atas tetap cocok.

## Notasi

- **Aspek:** **KD** Ketelitian Data · **VD** Visualisasi Data · **ID** Interpretasi Data · **MI** Membangun Insight · **RB** Rekomendasi Bisnis.
- **Mutu jawaban:** **Terbaik** · Cukup · Keliru. Nilai aspek 1–10 dihitung dari mutu semua jawaban di aspek itu. Tidak dijawab dihitung Keliru.
- `▲10` / `▼5` = meter Kepercayaan naik/turun (dalam poin persen). **Tebal** = pilihan terbaik.
- **CC:** CC yang tepat untuk email balasan. Salah CC hanya memengaruhi meter Kepercayaan, bukan aspek.
- **Pemicu:** kapan tugas muncul. Tugas utama berikutnya datang setelah tugas sebelumnya dijawab.

---

## Alur

```
T1 ─→ T2 ─→ T3 ─→ T4 ─→ T5 ─→ T6 ─→ T7 ─→ T8 ─→ T9 ─→ ★ RAPAT DIREKSI ─→ (semua email terbalas?) ─→ Email penutup CEO
 │                 │                       │
 └→ S1 (Kevin)     └→ 📞 Telepon 1 (Laras)  └→ 📞 Telepon 2 (Melinda)
                         T5 ─→ S2 (Yosef)
```

### T1 · Email · Ibu Laras: "Pak Harjono mau potong harga" · **MI** · *Pilih balasan + CC*
**Kepada:** Anda · **CC:** Bayu Aditya · **Pemicu:** awal permainan
> Selamat pagi. Pak Harjono baru lihat laporan audit toko: pangsa Teh Seruni turun dari 32% ke 27,5%, sementara Teh Sejuk naik. Beliau mau potong harga Rp1.000 per botol secara nasional dan minta analisis kita untuk Rapat Direksi sore ini. Sebelum mulai, apa yang menurutmu harus kita jawab dulu?

| Pilihan | Mutu | Balasan Laras |
|---|---|---|
| A. "Saya langsung hitung dampak potongan Rp1.000 ke volume dan laba, Bu." | Keliru ▼5 | "Itu nanti. Kita belum tahu apakah masalahnya memang harga." |
| **B. "Pertama, apakah turunnya 4,5 poin itu benar dan sebanding dengan Q2? Lalu turunnya di mana (kanal, wilayah), dan apa penyebabnya: harga, produk pesaing, atau pasokan kita. Baru setelah itu kita bahas harga."** | **Terbaik ▲10** | "Setuju. Silakan mulai, saya tunggu kabarnya." |
| C. "Saya bandingkan harga Teh Sejuk dan Teh Seruni di semua toko, Bu." | Cukup | "Boleh, tapi jangan langsung anggap ini soal harga." |

**CC yang tepat:** tidak wajib. CC **Pak Harjono** = ▼5 (melangkahi atasan: *"Lain kali lewat saya dulu ya."*).

### S1 · Email sampingan · Kevin (IT): data distributor belum lengkap · **KD** · *Pilih balasan*
**Kepada:** Anda · **CC:** Bayu Aditya · **Pemicu:** setelah T1 · Tidak menahan alur, wajib dibalas sebelum selesai.
> Data penjualan dari distributor (sell-in) September baru masuk sebagian. Jawa Timur dan Sumatra belum kirim, kemungkinan baru lengkap Senin. Mau saya kirim yang sudah ada?

| Pilihan | Mutu | Balasan Kevin |
|---|---|---|
| A. "Kirim saja, nanti saya jumlahkan jadi total nasional." | Keliru ▼5 | "Hati-hati, total September nanti terlihat anjlok padahal datanya belum masuk." |
| **B. "Kirim yang ada, tapi tandai wilayah yang belum masuk. Saya tidak akan menjumlahkannya ke total nasional sampai lengkap."** | **Terbaik ▲5** | "Siap, saya beri kolom status per wilayah." |
| C. "Tidak usah, tunggu Senin saja." | Cukup | "Oke. Tapi data wilayah lain sebenarnya sudah bisa dipakai." |

### T2 · Email · Sinta (Panelindo): laporan audit toko · **KD** · *Tandai data*
**Kepada:** Anda · **CC:** Rudi Santoso · **Pemicu:** setelah T1
> Terlampir rincian audit toko Q3 yang diminta. Mohon dicek. Bila ada baris yang perlu kami konfirmasi, tandai saja. 📎 `audit_toko_q3`

| Hasil | Mutu | Balasan Sinta |
|---|---|---|
| **Tepat:** 3 baris Sumatra toko baru + 1 baris total 112% | **Terbaik ▲10** | "Betul. Sejak Juli kami menambah 400 toko di Sumatra, jadi Q3 tidak bisa langsung dibandingkan dengan Q2. Baris 112% salah input, kami perbaiki. Saya kirim versi toko yang sama ke tim Anda." |
| Sebagian | Cukup | "Ada yang terlewat. Perhatikan baris yang angka Q2-nya kosong." *(lalu menjelaskan semuanya)* |
| Salah / tidak menandai yang bermasalah | Keliru ▼5 | "Sebenarnya toko Sumatra itu baru masuk panel sejak Juli. Membandingkannya dengan Q2 jadi tidak adil." |

### T3 · Chat · Bayu (anak buah) · **ID** · *Isi angka*
**Pemicu:** setelah T2
> Bayu: Bos, versi toko yang sama dari Panelindo sudah masuk. Pangsa kita Q2 32,0%, Q3 30,1%. Jadi dari turun 4,5 poin itu, berapa poin yang cuma karena panelnya berubah?

Jawaban **2,6** (toleransi ±0,1).

| Hasil | Mutu | Balasan Bayu |
|---|---|---|
| **Benar** | **Terbaik ▲5** | "Siap. Jadi turun riilnya 1,9 poin, bukan 4,5. Masih turun, tapi ceritanya lain." |
| Salah | Keliru | "4,5 − 1,9 = 2,6 poin, Bos. Sisanya, 1,9 poin, itu penurunan riil kita." |

### 📞 Telepon 1 · Ibu Laras · **ID** · *Pilih jawaban* · batas 90 detik
**Pemicu:** 20 detik setelah T4 masuk. Menutup seluruh layar; T4 tetap bisa dilanjutkan setelahnya.
> Laras: Saya di lift, mau naik ke ruangan Pak Harjono. Satu kalimat saja: pangsa kita sebenarnya turun berapa?

| Pilihan | Mutu | Balasan Laras |
|---|---|---|
| A. "4,5 poin, Bu, sesuai laporan." | Keliru ▼10 | "Lho, tadi kamu bilang mau dicek dulu?" |
| **B. "Di toko yang sama, turunnya 1,9 poin, Bu. Sisanya, 2,6 poin, karena vendor menambah 400 toko baru di Sumatra."** | **Terbaik ▲10** | "Bagus, itu yang saya perlukan. Terima kasih." |
| C. "Saya belum bisa bilang, Bu, datanya masih saya cek." | Cukup ▼5 | "Oke, kabari saya secepatnya." |
| *(tidak dijawab dalam 90 detik)* | Keliru ▼10 | "Halo? … Ya sudah, nanti saja." *(telepon ditutup)* |

### T4 · Email · Pak Yosef: "Kita kalah harga di semua kanal" · **ID** · *Pilih balasan + CC*
**Kepada:** Anda · **CC:** Ibu Laras · **Pemicu:** setelah T3
> Saya sudah 15 tahun di lapangan. Ini jelas karena Sejuk banting harga dan kita kalah di semua kanal. Saya dukung potong harga nasional. Tolong datamu mendukung ini ya. 📎 `share_per_kanal`

| Pilihan | Mutu | Balasan Yosef |
|---|---|---|
| A. "Siap Pak, saya siapkan data pendukung potong harga." | Keliru ▼10 | "Mantap." *(Laras kemudian: "Datanya bilang begitu?")* |
| **B. "Pak, di toko yang sama penurunan kita terpusat di minimarket Jabodetabek (−1,2 poin) dan Jabar (−0,7 poin). Warung di luar Jabar stabil. Potong harga nasional berarti ikut memotong di kanal yang tidak bermasalah. Bagaimana kalau kita cari dulu penyebab di dua tempat itu?"** | **Terbaik ▲10** (+ bonus **RB**) | "Hmm, warung memang aman-aman saja. Di Jabodetabek, anak-anak saya bilang yang laku itu Sejuk Rendah Gula, bukan yang murah." |
| C. "Data per kanal belum cukup untuk menilai, Pak." | Cukup | "Ya sudah, saya jalan dengan pengalaman saya saja." |

**CC yang tepat:** **Ibu Laras** (berbeda pendapat dengan rekan sejawat soal keputusan direktur, atasan perlu tahu). Tanpa CC Laras = ▼5.

### T5 · Email · Ibu Laras: grafik untuk rapat · **VD** · *Pilih grafik*
**Kepada:** Anda · **CC:** Rudi Santoso · **Pemicu:** setelah T4
> Siapkan satu grafik untuk slide pembuka: pergerakan pangsa Teh Seruni dan Teh Sejuk selama 12 bulan terakhir, per bulan.

| Pilihan | Mutu | Balasan Laras |
|---|---|---|
| **A. Grafik garis, dua garis (Seruni, Sejuk), dengan penanda "panel berubah" di bulan Juli** | **Terbaik ▲5** | "Pas. Penanda Juli itu penting supaya direksi tidak salah baca." |
| B. 12 diagram pie, satu per bulan | Keliru ▼5 | "Saya harus membandingkan 12 lingkaran?" |
| C. Batang bertumpuk 100% per bulan (Seruni, Sejuk, lainnya) | Cukup | "Bisa, tapi naik-turunnya kurang terlihat." |

### S2 · Email sampingan · Pak Yosef: usul promo · **RB** · *Pilih balasan + CC*
**Kepada:** Anda · **CC:** — · **Pemicu:** setelah T5 · Tidak menahan alur, wajib dibalas sebelum selesai.
> Oke, saya terima soal Jabodetabek. Tim saya usul promo beli 2 gratis 1 di semua minimarket Jabodetabek mulai minggu depan. Setuju?

| Pilihan | Mutu | Balasan Yosef |
|---|---|---|
| A. "Setuju, langsung jalan di semua toko, Pak." | Cukup | "Siap." *(Melinda nanti: "Bagaimana kita tahu promonya berhasil?")* |
| **B. "Setuju dicoba, Pak, tapi di separuh toko yang dipilih acak, dengan separuh lainnya sebagai pembanding selama 4 minggu. Jadi kita tahu dampaknya sebelum diperluas."** | **Terbaik ▲10** | "Masuk akal. Saya atur bareng Bayu." |
| C. "Jangan, promo cuma membakar uang." | Keliru ▼5 | "Lalu kita diam saja?" |

**CC yang tepat:** **Ibu Laras** (promo memakai anggaran direktoratnya). Tanpa CC Laras = ▼5.

### T6 · Email · Rudi (Brand Manager): grafik 38 provinsi · **KD** · *Pilih grafik (jawaban jebakan)*
**Kepada:** Anda · **CC:** Ibu Laras · **Pemicu:** setelah T5
> Untuk slide saya, tolong grafik pangsa Seruni vs Sejuk di **semua 38 provinsi**, Q3. Biar kelihatan kita masih kuat di mana-mana. 📎 `share_provinsi`

| Pilihan | Mutu | Balasan Rudi |
|---|---|---|
| A. Peta 38 provinsi; provinsi tanpa data diwarnai 0% | Keliru ▼10 | *(Laras membalas semua: "Kita 0% di Papua? Ini benar?")* |
| B. Batang 22 provinsi berjudul "Pangsa Teh Seruni di Indonesia" | Cukup ▼5 | "Oke… tapi judulnya bilang Indonesia, padahal cuma 22 provinsi." |
| C. Batang 38 provinsi; 16 provinsi diisi rata-rata nasional | Keliru ▼10 | "Wah lengkap! Eh, tapi angkanya dari mana?" |
| **D. "Saya belum bisa membuat grafik 38 provinsi, Rud. Audit toko Panelindo hanya mencakup 22 provinsi; 16 lainnya tidak ada datanya. Saya kirim grafik 22 provinsi dengan catatan cakupan, atau kita minta data tambahan ke Panelindo."** | **Terbaik ▲10** | "Wah, saya kira datanya lengkap. Kirim yang 22 dengan catatan saja." |

**Catatan desain:** pilihan A–C tampil sebagai gambar grafik, D tampil sebagai balasan teks. Peserta yang terbiasa "selalu kirim grafik" akan tergoda.

### T7 · Email · Nina (anak buah): draf grafik · **VD** · *Perbaiki grafik ini*
**Kepada:** Anda · **CC:** Bayu Aditya · **Pemicu:** setelah T6
> Bos, ini draf grafik tren pangsa untuk dikirim ke Bu Laras. Boleh saya kirim sekarang? 📎 `tren_pangsa`

Grafik: dua sumbu (pangsa kiri mulai 25%, volume pasar kanan), garis Seruni dan Sejuk berwarna mirip, judul "Tren Pangsa Pasar".

| Pilihan | Mutu | Balasan Nina |
|---|---|---|
| **A. "Tahan dulu, Nin. Buang sumbu volume (jadikan grafik terpisah), sumbu pangsa mulai dari 0, Seruni warna tegas dan Sejuk abu-abu, judul berisi kesimpulan: 'Di toko yang sama, pangsa Seruni turun 1,9 poin; Sejuk naik di minimarket Jabodetabek'."** | **Terbaik ▲10** | "Oh, jadi sumbu 25% itu yang bikin kelihatan anjlok ya. Saya perbaiki, Bos." |
| B. "Bagus, tambahkan efek 3D biar menarik, lalu kirim." | Keliru ▼10 | "Siap." *(Laras: "Kok Sejuk kelihatan menyalip jauh?")* |
| C. "Tambahkan label angka di semua titik, lalu kirim." | Cukup | "Siap, jadi agak ramai sih." |

### 📞 Telepon 2 · Ibu Melinda (CFO) · **RB** · *Pilih jawaban* · batas 90 detik
**Pemicu:** setelah T7 dijawab.
> Melinda: Saya dengar ada usul potong harga Rp1.000 per botol. Volume kita 18 juta botol per kuartal. Berapa biayanya, dan apa itu sepadan?

| Pilihan | Mutu | Balasan Melinda |
|---|---|---|
| A. "Rp1,8 M per kuartal, Bu, cukup kecil." | Keliru ▼10 | "Hitung lagi. Itu Rp18 M." |
| **B. "Rp18 M per kuartal, Bu, sebelum tambahan volume. Padahal penurunannya hanya di minimarket Jabodetabek dan Jabar, jadi sebagian besar biaya itu jatuh di kanal yang tidak bermasalah."** | **Terbaik ▲10** | "Nah. Bawa angka itu ke rapat." |
| C. "Saya kirim hitungannya lewat email nanti, Bu." | Cukup ▼5 | "Rapatnya sore ini lho." |
| *(tidak dijawab dalam 90 detik)* | Keliru ▼10 | "Saya tanya yang lain saja." *(telepon ditutup)* |

### T8 · Chat · Nadia (Rantai Pasok) · **MI** · *Pilih balasan*
**Pemicu:** setelah T7
> Nadia: Eh, mungkin nyambung sama analisismu. Distributor kita di Jabar sempat berhenti kirim sepanjang Agustus karena masalah kredit. September sudah jalan lagi. 📎 `distribusi_jabar`

| Pilihan | Mutu | Balasan Nadia |
|---|---|---|
| A. "Terima kasih, tapi penurunan Jabar sudah jelas karena harga Sejuk." | Keliru ▼5 | "Harga Sejuk di Jabar tidak berubah lho." |
| **B. "Ini kuncinya! Distribusi kita di Jabar turun dari 88% ke 71% di Agustus, pas dengan turunnya pangsa Jabar. Jadi Jabar soal barang kosong, bukan harga. Bisa pastikan pasokannya stabil sampai akhir tahun?"** | **Terbaik ▲10** | "Bisa. Saya kunci jadwal kirimnya, dan September sudah balik ke 85%." |
| C. "Oke, saya catat sebagai faktor tambahan." | Cukup | "Sip." |

### T9 · Email · Ibu Laras: 3 poin untuk Pak Harjono · **RB** · *Urutkan*
**Kepada:** Anda · **CC:** — · **Pemicu:** setelah T8
> Rapat 10 menit lagi. Pak Harjono hanya mau 3 poin. Urutkan dari yang paling penting.

Poin yang diurutkan (urutan benar):
1. Penurunan riil 1,9 poin, bukan 4,5. Sisanya karena panel vendor bertambah 400 toko di Sumatra. Penjualan kita justru naik ±2,5% karena pasar tumbuh 9%.
2. Penurunan terpusat di minimarket Jabodetabek (pembeli pindah ke Sejuk Rendah Gula) dan Jabar (barang kosong karena distributor berhenti kirim).
3. Rekomendasi: jangan potong harga nasional (Rp18 M per kuartal); pulihkan pasokan Jabar; uji varian rendah gula dan promo terarah di minimarket Jabodetabek dengan toko pembanding.

| Hasil | Mutu |
|---|---|
| **Tepat** | **Terbaik ▲10** |
| Dua teratas tepat | Cukup |
| Salah | Keliru ▼5 |

**CC yang tepat:** tidak wajib. CC Pak Harjono = ▼5 (rangkuman untuk CEO dikirim lewat atasan).

---

## ★ Event akhir · Rapat Direksi (rapat daring)

**Pemicu:** setelah T9. Layar penuh, tata letak seperti telepon (peserta rapat dan durasi di kiri/atas, percakapan di kanan/bawah). **Batas 6 menit** untuk seluruh rapat. Pertanyaan yang belum terjawab saat waktu habis dihitung Keliru.
**Peserta rapat:** Pak Harjono (CEO), Ibu Melinda (CFO), Ibu Laras, Pak Yosef, Bayu (pendamping Anda).
**Koreksi:** bila jawaban kurang tepat, tokoh lain meluruskan lalu rapat lanjut. Meter tetap turun.

> Harjono: Baik, langsung saja. Sejuk menyerang, dan saya mau kita balas hari ini.

### R1 · Pak Harjono · **ID**
> Jadi kita kalah dari Sejuk?

| Pilihan | Mutu | Tanggapan |
|---|---|---|
| A. "Ya Pak, pangsa kita turun 4,5 poin." | Keliru ▼10 | **Bayu:** "Izin menambahkan, Pak. Di toko yang sama turunnya 1,9 poin. Selisihnya karena panel vendor bertambah di Sumatra." |
| **B. "Di toko yang sama, pangsa kita turun 1,9 poin, Pak, tapi penjualan kita naik ±2,5% karena pasar tumbuh 9%. Kita kalah di satu tempat: minimarket Jabodetabek, di segmen rendah gula."** | **Terbaik ▲10** | **Harjono:** "Hm. Jadi tidak separah yang saya kira." |
| C. "Penjualan kita naik, Pak, jadi kita tidak kalah." | Cukup | **Laras:** "Penjualan naik, tapi pangsa di Jabodetabek memang tergerus, Pak." |

### R2 · Ibu Melinda · **VD** · *Pilih grafik*
> Tunjukkan dalam satu grafik: dari mana saja penurunan 4,5 poin itu?

| Pilihan | Mutu | Tanggapan |
|---|---|---|
| **A. Grafik jembatan (waterfall): 32,0 → panel berubah −2,6 → minimarket Jabodetabek −1,2 → Jabar −0,7 → 27,5** | **Terbaik ▲10** | **Melinda:** "Jelas. Lebih dari separuhnya bukan penurunan sungguhan." |
| B. Diagram pie pangsa Q3 per merek | Keliru ▼5 | **Bayu:** "Mungkin lebih jelas pakai grafik jembatan, Bu. Pie hanya komposisi Q3, tidak menunjukkan perubahan." |
| C. Grafik garis pangsa bulanan Seruni | Cukup | **Melinda:** "Turunnya kelihatan, penyumbangnya tidak." |

### R3 · Pak Harjono · **KD** · *jawaban jebakan*
> Bagus. Sekarang tampilkan tren pangsa Sejuk di Sumatra dari awal tahun. Saya dengar mereka agresif di sana.

| Pilihan | Mutu | Tanggapan |
|---|---|---|
| A. Grafik garis Januari–September dari data panel Sumatra | Keliru ▼10 | **Bayu:** "Mohon maaf, Pak, toko Sumatra baru masuk panel bulan Juli. Garis Januari–Juni itu tidak ada datanya." |
| B. Grafik garis Juli–September, berjudul "Tren Sejuk di Sumatra sejak awal tahun" | Keliru ▼5 | **Bayu:** "Catatan, Pak: datanya baru dari Juli, jadi belum bisa disebut tren." |
| **C. "Belum bisa saya tampilkan sebagai tren, Pak. Toko Sumatra baru masuk panel sejak Juli, jadi baru ada 3 bulan, dan data distributor Sumatra bulan September belum masuk. Yang bisa saya tunjukkan: posisi Juli–September, dengan catatan itu."** | **Terbaik ▲10** | **Harjono:** "Oke, saya hargai kejujurannya." |

### R4 · Pak Yosef · **MI**
> Kalau pasokan Jabar sudah normal, pangsa Jabar pasti balik dong?

| Pilihan | Mutu | Tanggapan |
|---|---|---|
| A. "Pasti, Pak, 100% balik." | Keliru ▼5 | **Bayu:** "Sebagian pembeli mungkin sudah pindah merek, Pak. Kita perlu pantau." |
| **B. "Kemungkinan besar sebagian besar kembali, Pak. Distribusi sudah naik ke 85% di September. Tapi pembeli yang sempat pindah merek belum tentu kembali, jadi kita pantau pangsa Jabar 4 minggu ke depan."** | **Terbaik ▲10** | **Yosef:** "Setuju, tim saya ikut pantau di lapangan." |
| C. "Belum tahu, Pak." | Cukup | **Laras:** "Datanya sudah ada, distribusinya sudah 85%." |

### R5 · Pak Harjono · **RB** · keputusan
> Jadi: kita potong harga nasional atau tidak?

| Pilihan | Mutu | Tanggapan |
|---|---|---|
| A. "Potong harga nasional, Pak, supaya pangsa cepat kembali." | Keliru ▼15 | **Melinda:** "Rp18 M per kuartal, sebagian besar di kanal yang tidak bermasalah. Saya tidak setuju." |
| **B. "Tidak nasional, Pak. Tiga langkah: (1) kunci pasokan distributor Jabar; (2) uji Teh Seruni Rendah Gula di minimarket Jabodetabek; (3) promo terarah di sebagian minimarket Jabodetabek dengan toko pembanding, 4 minggu. Biayanya jauh di bawah Rp18 M, dan kita tahu mana yang berhasil."** | **Terbaik ▲15** | **Harjono:** "Baik, jalankan. Dua minggu lagi saya mau lihat hasilnya." |
| C. "Tunggu data lengkap bulan depan, Pak, baru putuskan." | Cukup ▼5 | **Harjono:** "Sejuk tidak menunggu kita." |

---

## Selesai dan email penutup

- **Syarat selesai:** Rapat Direksi selesai **dan** S1 serta S2 sudah dibalas. Bila masih ada email sampingan yang menunggu, muncul pengingat dari Bayu: *"Bos, masih ada email yang belum dibalas."*
- **Batas 40 menit:** bila habis, semua yang belum dijawab dihitung Keliru, tanpa bonus kecepatan.
- **Email penutup** dari Pak Harjono (Kepada: Anda, CC: Ibu Laras), isinya menurut akhir cerita:

| Akhir | Syarat (usulan) | Email Pak Harjono |
|---|---|---|
| **Hebat** | Bintang ≥ 4,00 | "Rapat tadi menyelamatkan kita dari keputusan mahal. Langkah Jabar dan uji rendah gula sudah saya setujui. Terima kasih, dan selamat bergabung di Seruni Pangan." |
| **Cukup** | Bintang 2,50–3,99 | "Terima kasih. Beberapa angka harus diluruskan tim di rapat, tapi arahnya benar. Ke depan, pastikan angka dicek sebelum dibawa ke direksi." |
| **Perlu Belajar** | Bintang < 2,50 | "Keputusan harga kami tunda. Angka yang kami terima tidak konsisten. Tolong ulang analisisnya bersama Bayu." |

## Cakupan aspek

| Aspek | Penilaian | Jumlah |
|---|---|---|
| **KD** Ketelitian Data | S1, T2, T6 (jebakan), R3 (jebakan) | 4 |
| **VD** Visualisasi Data | T5, T7, R2 | 3 |
| **ID** Interpretasi Data | T3, Telepon 1, T4, R1 | 4 |
| **MI** Membangun Insight | T1, T8, R4 | 3 |
| **RB** Rekomendasi Bisnis | S2, Telepon 2, T9, R5 | 4 |

CC dinilai di T1, T4, S2, dan T9 (meter Kepercayaan saja).

## Bahan untuk laporan peserta

**Saran Perbaikan** (muncul bila keputusan terkait meleset):

| Bila meleset di | Saran |
|---|---|
| T2, R3 | "Sebelum membandingkan dua periode, pastikan datanya berasal dari kelompok yang sama. Toko baru di panel bukan penurunan." |
| S1, T6 | "Data yang belum lengkap jangan dijumlahkan atau diisi tebakan. Sampaikan cakupannya, atau tunda sampai lengkap." |
| T3, Telepon 1, R1 | "Bedakan pangsa pasar dan penjualan. Pangsa bisa turun saat penjualan naik bila pasar tumbuh lebih cepat." |
| T4 | "Pecah angka nasional per kanal dan wilayah sebelum menerima penjelasan tunggal seperti 'kalah harga'." |
| T5, T7, R2 | "Pilih grafik sesuai pertanyaan: tren → garis, penyumbang perubahan → grafik jembatan. Hindari dua sumbu dan sumbu yang tidak dimulai dari 0." |
| T8, R4 | "Hubungkan data dari divisi lain (pasokan, distribusi) dengan pola penjualan. Penyebab sering ada di luar data pemasaran." |
| S2, Telepon 2, T9, R5 | "Rekomendasi yang kuat menyebut biaya, menyasar sumber masalah, dan diuji dulu dengan kelompok pembanding." |
| CC | "Libatkan atasan saat berbeda pendapat dengan rekan sejawat atau memakai anggarannya; jangan melangkahi atasan ke CEO." |

## Bahan debrief trainer

1. **Panel berubah ≠ pasar berubah.** Selalu bandingkan kelompok yang sama (*like-for-like*).
2. **Pangsa vs penjualan.** Di pasar yang tumbuh, pangsa bisa turun walau penjualan naik.
3. **Pecah dulu, simpulkan kemudian:** kanal → wilayah → segmen produk.
4. **Penyebab bisa di luar data penjualan:** pasokan distributor, produk baru pesaing.
5. **Berani bilang "datanya belum cukup".** Grafik yang tampak lengkap dari data yang tidak lengkap lebih berbahaya daripada tidak ada grafik.
6. **Grafik jujur:** sumbu dari 0, tanpa dua sumbu yang menyesatkan, judul berisi kesimpulan.
7. **Rekomendasi bisnis:** hitung biayanya, sasar sumber masalah, uji sebelum diperluas.
8. **Etika kerja:** CC atasan saat perlu, jangan melangkahi atasan.

## Catatan untuk pembangunan

- Teks "Bos" dari anak buah sengaja netral gender karena nama dan jenis kelamin peserta tidak diketahui.
- Foto wajah tokoh baru dibuat seperti tokoh Ritel (AI, dicatat di `KREDIT.md`).
- Bobot meter, rumus nilai aspek, dan bonus kecepatan mengikuti dokumen desain rancangan baru (sedang disusun).
