# Storyboard 5: PT Surya Daya Energi, "Kenapa Engineer Muda Pergi?"

**Industri:** SDM / HR Analytics (cocok untuk klien lintas industri) · **Tingkat:** ★★★ Lanjut · **Durasi:** 30 menit · **Keputusan:** 10
**Kompetensi (keputusan utama):** RD 2 · KV 2 · ID 3 · MI 3

## Ringkasan

**PT Surya Daya Energi** adalah perusahaan jasa energi dengan 2.400 karyawan, kantor pusat di Jakarta dan beberapa site di Kalimantan. **Turnover engineer muda (masa kerja < 3 tahun) mencapai 28% per tahun**, padahal rata-rata perusahaan 9%. Direktur HR harus mempresentasikan rencana retensi ke direksi minggu ini.

Pemain berperan sebagai **Analis People Analytics** yang baru bergabung di Divisi HR.

**Kebenaran tersembunyi:**
- Survei engagement "4,2 dari 5, karyawan bahagia" menyesatkan: tingkat respons **31%**, dan engineer muda hanya **12%** yang mengisi.
- "Rata-rata gaji engineer Rp18,4 jt, di atas pasar" ternyata terdistorsi 2 manajer senior; **median Rp13 jt, di bawah pasar (Rp15 jt)**.
- Analisis kohort: di ketiga angkatan, karyawan bertahan stabil sampai bulan 11, lalu **banyak yang keluar di bulan 12–14**, tepat setelah **ikatan dinas 12 bulan** berakhir dan tanpa jenjang karier yang jelas.

## Tokoh

| Nama | Jabatan | Sifat |
|---|---|---|
| **Ibu Kartika Rahman** | Direktur HR (atasan) | Empatik, ingin keputusan adil |
| **Pak Yudi Prasetyo** | VP Operasional | Keras, menganggap anak muda "kurang loyal" |
| **Rina Oktaviani** | HR Business Partner | Dekat dengan karyawan, pegang data exit interview |
| **Tomi Saragih** | Analis HRIS | Penguasa data, kadang ceplas-ceplos |

## Data lampiran

| Lampiran | Isi | Jebakan |
|---|---|---|
| `survei_engagement` (tabel) | Skor rata-rata & jumlah responden per kelompok | Respons rendah, engineer muda nyaris tidak mengisi |
| `gaji_engineer_tim_A` (tabel) | 10 gaji (Rp jt): 12, 12, 13, 13, 13, 13, 14, 14, 40, 40 | Rata-rata 18,4 vs median 13 |
| `exit_interview` (tabel) | 86 exit interview, alasan sudah dikodekan | Jenjang karier 38%, gaji 24%, lokasi/keluarga 21%, atasan 9%, lainnya 8% |
| `kohort_retensi` (grafik) | Kurva retensi angkatan 2021, 2022, 2023 | Penurunan tajam di bulan 12–14 |

Notasi: `ID+3 ▲10` = Interpretasi Data +3 poin, Kepercayaan Pimpinan naik 10. **Tebal** = pilihan terbaik. *Chat langsung* muncul di tengah layar ("Balas Sekarang"); tidak ada batas waktu, tapi skor live dan waktu jawaban terakhir (penentu seri) tetap berjalan.

---

## Alur

### K1 · Menit 00 · Email · Ibu Kartika: "Kenapa mereka pergi?" · **MI**
> Turnover engineer muda 28%. Pak Yudi bilang ini soal loyalitas generasi muda. Saya tidak yakin. Kamis saya presentasi ke direksi. Dari mana kita mulai?

| Pilihan | Skor | Balasan Kartika |
|---|---|---|
| A. "Kita bandingkan gaji dengan kompetitor, Bu." | MI+1 | "Bisa jadi, tapi itu baru satu dugaan." |
| **B. "Kita cari tahu siapa yang keluar (masa kerja, site, tim), kapan mereka keluar, dan alasan yang mereka sampaikan, lalu bandingkan dengan yang bertahan."** | **MI+3 ▲10** | "Setuju. Tomi akan bantu datanya." |
| C. "Kita buat program team building, Bu." | MI+0 ▼5 | "Itu solusi sebelum kita tahu masalahnya." |

### K2 · Menit 02 · Email · Pak Yudi: "Lihat survei ini" · **ID**
> Survei engagement tahun ini 4,2 dari 5. Karyawan kita bahagia. Yang keluar itu memang tidak loyal. 📎 `survei_engagement`

Isi: responden keseluruhan **31%**; engineer < 3 tahun **12%** (37 dari 310 orang).

| Pilihan | Skor | Balasan Yudi |
|---|---|---|
| A. "Benar Pak, skornya tinggi." | ID+0 ▼5 | — |
| **B. "Hanya 31% yang mengisi, dan engineer muda cuma 12%. Yang tidak puas cenderung tidak mengisi survei, jadi 4,2 belum mewakili kelompok yang paling banyak keluar."** | **ID+3 ▲10** | "Hmm. Lalu data apa yang lebih bisa dipercaya?" |
| C. "Survei tidak berguna." | ID+0 ▼5 | "Survei itu mahal lho." |

### K3 · Menit 05 · Chat langsung · Tomi (HRIS) · **ID** · *Isi angka*
> Tomi: Pak Yudi minta saya bilang ke kamu: rata-rata gaji engineer tim A Rp18,4 jt, di atas pasar Rp15 jt. Jadi bukan soal gaji 😅 Coba hitung **median**-nya, berapa (Rp jt)? 📎 `gaji_engineer_tim_A`

Jawaban **13** (toleransi 0).

| Hasil | Skor | Balasan Tomi |
|---|---|---|
| **Benar** | **ID+3 ▲10** | "Wah iya, dua manajer senior Rp40 jt ikut terhitung. Delapan engineer lainnya di bawah pasar." |
| Salah | ID+0 | "Urutkan dulu, ambil nilai tengah: (13 + 13) / 2 = 13." |

### K4 · Menit 07 · Email · Pak Yudi: slide gaji · **KV** · *Perbaiki grafik ini*
> Saya sudah siapkan slide untuk direksi: dua batang, "Rata-rata gaji kita Rp18,4 jt" vs "Pasar Rp15 jt", sumbu mulai dari Rp14 jt supaya bedanya kelihatan. Sudah oke kan?

| Pilihan | Skor | Balasan Yudi |
|---|---|---|
| A. "Sudah oke, Pak." | KV+0 ▼10 | *(Kartika kemudian: "Slide ini menyesatkan direksi.")* |
| **B. "Saya usul diganti: satu titik per engineer, garis median (Rp13 jt) dan garis pasar (Rp15 jt), sumbu mulai dari 0, judul 'Delapan dari sepuluh engineer digaji di bawah pasar'. Dua manajer senior diberi warna berbeda."** | **KV+3 ▲10** | "…Kalau dilihat begitu, memang jauh berbeda dari yang saya kira." |
| C. "Cukup ganti kata 'rata-rata' jadi 'median', angkanya tetap." | KV+0 ▼5 | "Lho, angkanya jadi salah dong." |

### K5 · Menit 10 · Email · Rina (HRBP): alasan keluar · **RD** · *Pilih grafik*
> Ini rekap 86 exit interview. Bu Kartika minta satu grafik alasan keluar. 📎 `exit_interview`

| Pilihan | Skor | Balasan Rina |
|---|---|---|
| **A. Batang horizontal diurutkan dari alasan terbanyak** | **RD+3 ▲5** | "Jenjang karier jelas nomor satu, bahkan di atas gaji." |
| B. Diagram donat | RD+1 | "Bisa, tapi susah membandingkan 24% dan 21%." |
| C. Grafik garis 5 alasan | RD+0 ▼5 | "Alasan ini bukan urutan waktu…" |

### K6 · Menit 13 · Email · Tomi: "Kapan mereka pergi?" · **ID**
> Saya buat kurva retensi per angkatan (2021, 2022, 2023). Kamu lihat apa? 📎 `kohort_retensi`

| Pilihan | Skor | Balasan Tomi |
|---|---|---|
| A. "Turnover tinggi di semua bulan." | ID+0 | "Coba lihat lagi kurvanya." |
| **B. "Kurvanya landai sampai bulan 11, lalu anjlok di bulan 12–14 di ketiga angkatan. Ada sesuatu yang terjadi di bulan ke-12."** | **ID+3 ▲10** | "Bulan 12 itu ikatan dinas habis! Setelah itu mereka bebas pergi tanpa penalti." |
| C. "Angkatan 2023 paling tidak loyal." | ID+0 ▼5 | "Tapi pola 2021 dan 2022 sama persis…" |

### K7 · Menit 16 · Chat langsung · Pak Yudi: "Perpanjang ikatan dinas" · **MI**
> Yudi: Kalau begitu, perpanjang saja ikatan dinas jadi 36 bulan. Masalah selesai.

| Pilihan | Skor | Balasan Yudi |
|---|---|---|
| A. "Setuju, Pak." | MI+0 ▼10 | *(Rina, menit 18: "Calon karyawan sudah mulai menolak tawaran karena ikatan dinas.")* |
| **B. "Ikatan dinas hanya menunda. Alasan nomor satu mereka keluar adalah jenjang karier. Bagaimana kalau di bulan 10–12 ada evaluasi karier dan jalur promosi yang jelas, supaya bulan 12 jadi momen naik, bukan momen pergi?"** | **MI+3 ▲10** | "Hmm… itu lebih masuk akal daripada memaksa orang bertahan." |
| C. "Hapus ikatan dinas." | MI+0 ▼5 | "Lalu kita rugi biaya pelatihan." |

### K8 · Menit 19 · Email · Ibu Kartika: grafik utama presentasi · **RD** · *Pilih grafik*
> Direksi hanya punya waktu untuk satu grafik. Yang mana?

| Pilihan | Skor | Balasan Kartika |
|---|---|---|
| **A. Kurva retensi kohort (persen yang bertahan per bulan masa kerja)** | **RD+3 ▲5** | "Ya, ini yang paling menjelaskan 'kapan' dan 'kenapa'." |
| B. Kartu angka besar "Engagement 4,2" | RD+0 ▼10 | "Itu justru yang menyesatkan tadi." |
| C. Tabel turnover 40 tim | RD+0 ▼5 | "Direksi tidak akan membaca 40 baris." |

### K9 · Menit 22 · Email · Ibu Kartika: "Supaya direksi langsung menangkap" · **KV** · *Perbaiki grafik ini*
> Kurvanya tepat. Tapi tiga garis angkatannya berwarna mirip, sumbu X hanya bertuliskan "Bulan", dan judulnya "Retensi Kohort". Apa yang kamu ubah?

| Pilihan | Skor | Balasan Kartika |
|---|---|---|
| **A. Judul berisi kesimpulan ("Engineer muda pergi tepat setelah ikatan dinas 12 bulan berakhir"), garis vertikal beranotasi "ikatan dinas berakhir" di bulan 12, label angkatan langsung di ujung garis** | **KV+3 ▲10** | "Sekarang grafiknya bercerita sendiri." |
| B. Tambahkan tabel angka retensi 36 bulan × 3 angkatan di bawahnya | KV+1 | "Lengkap, tapi pesannya tenggelam." |
| C. Ganti menjadi tiga diagram pie, satu per angkatan | KV+0 ▼5 | "Pola bulan ke-12 jadi hilang." |

### K10 · Menit 25 · Email PENTING · Ibu Kartika · **MI**
> Direksi memajukan pembahasan ke sore ini. Satu kalimat: apa penyebab utama engineer muda pergi, dan apa usulan kita?

| Pilihan | Skor |
|---|---|
| A. "Anak muda sekarang kurang loyal, Bu; perpanjang ikatan dinas." | MI+0 ▼15 |
| **B. "Mereka pergi tepat setelah ikatan dinas 12 bulan habis karena tidak melihat jenjang karier, dan gajinya di bawah pasar (median Rp13 jt vs Rp15 jt). Usulan: evaluasi dan jalur karier di bulan 10–12, penyesuaian gaji ke median pasar, dan survei pulse anonim dengan target respons ≥ 60%."** | **MI+3 ▲15** |
| C. "Datanya masih kurang, Bu." | MI+1 ▼5 |

### Menit 29 · Email · Ibu Kartika · penutup
Isi ditentukan oleh akhir cerita.

---

## Akhir cerita

| Akhir | Syarat | Email Ibu Kartika |
|---|---|---|
| **Hebat** | ≥ 80% | "Direksi menyetujui ketiga program. Bahkan Pak Yudi bilang ini pertama kalinya ia melihat masalah turnover dengan jelas. Terima kasih." |
| **Cukup** | 50–79% | "Direksi setuju sebagian, tapi meminta data tambahan. Kita kerjakan bersama minggu depan." |
| **Perlu Belajar** | < 50% | "Direksi memutuskan memperpanjang ikatan dinas. Saya khawatir masalahnya justru bertambah." |

## Bahan debrief trainer

1. **Bias responden:** survei dengan respons rendah mencerminkan yang mau mengisi, bukan semua orang.
2. **Rata-rata vs median:** beberapa nilai ekstrem (gaji manajer) bisa mengubah cerita. Tunjukkan sebarannya, jangan hanya satu batang.
3. **Analisis kohort** menunjukkan *kapan* orang pergi, dan "kapan" sering menunjukkan "kenapa".
4. **Grafik yang bercerita:** judul berisi kesimpulan dan anotasi peristiwa penting (ikatan dinas berakhir).
5. **Solusi menyentuh penyebab**, bukan memaksa orang bertahan.
6. *(Opsional untuk klien HR)* Etika data karyawan: jangan tampilkan data kelompok < 5 orang, dan jangan memakai prediksi per individu untuk memanggil orang satu per satu.

## Perubahan dari draf

- 13 → 10 keputusan. Dibuang: tabel turnover per tim (anonimitas kelompok kecil), lembur vs turnover dan jadwal rotasi Balikpapan, daftar nama "berisiko resign", dan urutan rencana retensi (digabung ke email penting). Tokoh Pak Samuel dihapus.
- Tema privasi (anonimitas tim kecil, daftar nama "berisiko resign") tidak dimasukkan: bukan bagian dari 4 kompetensi yang diukur. Cocok dibahas trainer saat debrief bila kliennya HR.
- Ditambah soal slide gaji (KV). Grafik direksi dipecah: pilih jenis (RD), lalu perbaiki (KV).
-
- Tanpa batas waktu per pesan, sesuai video referensi: email mendesak menjadi email PENTING biasa.
