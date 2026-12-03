# Storyboard 5: PT Surya Daya Energi, "Kenapa Engineer Muda Pergi?"

**Industri:** SDM / HR Analytics (cocok untuk klien lintas industri) · **Tingkat:** ★★★ Lanjut · **Durasi:** 40 menit · **Keputusan:** 13

## Ringkasan

**PT Surya Daya Energi** adalah perusahaan jasa energi dengan 2.400 karyawan, kantor pusat di Jakarta dan beberapa site di Kalimantan. **Turnover engineer muda (masa kerja < 3 tahun) mencapai 28% per tahun**, padahal rata-rata perusahaan 9%. Direktur HR harus mempresentasikan rencana retensi ke direksi minggu ini.

Pemain berperan sebagai **Analis People Analytics** yang baru bergabung di Divisi HR.

**Kebenaran tersembunyi:**
- Survei engagement "4,2 dari 5, karyawan bahagia" menyesatkan: tingkat respons **31%**, dan engineer muda hanya **12%** yang mengisi.
- "Rata-rata gaji engineer Rp18,4 jt, di atas pasar" ternyata terdistorsi 2 manajer senior; **median Rp13 jt, di bawah pasar (Rp15 jt)**.
- Analisis kohort: engineer angkatan 2023, **45% keluar dalam 18 bulan**, dan lonjakan terjadi di **bulan 12–14**, tepat setelah **ikatan dinas 12 bulan** berakhir dan tidak ada jenjang karier yang jelas.
- Site **Balikpapan** paling parah: lembur tinggi + rotasi kerja jauh dari keluarga.

## Tokoh

| Nama | Jabatan | Sifat |
|---|---|---|
| **Ibu Kartika Rahman** | Direktur HR (atasan) | Empatik, ingin keputusan adil |
| **Pak Yudi Prasetyo** | VP Operasional | Keras, menganggap anak muda "kurang loyal" |
| **Rina Oktaviani** | HR Business Partner | Dekat dengan karyawan, pegang data exit interview |
| **Pak Samuel Lumban Tobing** | Kepala Site Balikpapan | Pragmatis, kekurangan orang |
| **Tomi Saragih** | Analis HRIS | Penguasa data, kadang ceplas-ceplos |

## Data lampiran

| File | Isi | Jebakan |
|---|---|---|
| `survei_engagement.xlsx` | Skor rata-rata & jumlah responden per kelompok | Respons rendah, engineer muda nyaris tidak mengisi |
| `gaji_engineer_tim_A.xlsx` | 10 gaji (Rp jt): 12, 12, 13, 13, 13, 13, 14, 14, 40, 40 | Rata-rata 18,4 vs median 13 |
| `kohort_2023.png` | Kurva retensi angkatan 2021, 2022, 2023 | Penurunan tajam di bulan 12–14 |
| `turnover_per_tim.xlsx` | Turnover per tim, termasuk tim berisi 3 orang | Tim kecil = individu bisa dikenali |
| `exit_interview.xlsx` | 86 exit interview, alasan sudah dikodekan | Alasan teratas: jenjang karier 38%, gaji 24%, lokasi/keluarga 21% |
| `lembur_vs_turnover.png` | Lembur rata-rata per site vs turnover | Korelasi; site juga berbeda lokasi |

---

## Alur

### B1 · Menit 00 · Email · Ibu Kartika: "Kenapa mereka pergi?"
> Turnover engineer muda 28%. Pak Yudi bilang ini soal loyalitas generasi muda. Saya tidak yakin. Kamis saya presentasi ke direksi. Dari mana kita mulai?

| Pilihan | Skor | Balasan Kartika |
|---|---|---|
| A. "Kita bandingkan gaji dengan kompetitor, Bu." | PB+1 | "Bisa jadi, tapi itu baru satu dugaan." |
| **B. "Kita cari tahu siapa yang keluar (masa kerja, site, tim, atasan), kapan mereka keluar, dan alasan yang mereka sampaikan, lalu bandingkan dengan yang bertahan."** | **PB+3 ▲10** | "Setuju. Tomi akan bantu datanya." |
| C. "Kita buat program team building, Bu." | PB+0 ▼5 | "Itu solusi sebelum kita tahu masalahnya." |

### B2 · Menit 03 · Email · Pak Yudi: "Lihat survei ini"
> Survei engagement tahun ini 4,2 dari 5. Karyawan kita bahagia. Yang keluar itu memang tidak loyal. 📎 `survei_engagement.xlsx`

Isi: responden keseluruhan **31%**; engineer < 3 tahun **12%** (37 dari 310 orang).

| Pilihan | Skor | Balasan Yudi |
|---|---|---|
| A. "Benar Pak, skornya tinggi." | KD+0 ▼5 | — |
| **B. "Hanya 31% yang mengisi, dan engineer muda cuma 12%. Yang tidak puas cenderung tidak mengisi survei, jadi 4,2 belum mewakili kelompok yang paling banyak keluar."** | **KD+3 ▲10** | "Hmm. Lalu data apa yang lebih bisa dipercaya?" |
| C. "Survei tidak berguna." | KD+0 ▼5 | "Survei itu mahal lho." |

### B3 · Menit 06 · Chat langsung · Tomi (HRIS)
> Tomi: Pak Yudi minta saya bilang ke kamu: rata-rata gaji engineer tim A Rp18,4 jt, di atas pasar Rp15 jt. Jadi bukan soal gaji 😅 📎 `gaji_engineer_tim_A.xlsx`

**Interaksi:** Isi angka. "Berapa median gaji tim A?" Jawaban **13** (Rp13 jt).

| Jawaban | Skor | Balasan Tomi |
|---|---|---|
| **13** | **AI+3 ▲10** | "Wah iya, dua manajer senior Rp40 jt ikut terhitung. Delapan engineer lainnya di bawah pasar." |
| Lainnya | AI+0 | "Urutkan dulu, ambil nilai tengah: (13 + 13) / 2 = 13." |

### B4 · Menit 09 · Email · Rina (HRBP): exit interview
> Ini rekap 86 exit interview. Bu Kartika minta satu grafik alasan keluar. 📎 `exit_interview.xlsx`

**Interaksi:** Pilih grafik

| Pilihan | Skor |
|---|---|
| **A. Batang horizontal diurutkan: jenjang karier 38%, gaji 24%, lokasi/keluarga 21%, atasan 9%, lainnya 8%** | **VD+3 ▲5** |
| B. Diagram donat 3D | VD+0 ▼5 |
| C. Awan kata dari jawaban terbuka | VD+1 |

### B5 · Menit 12 · Lampiran `kohort_2023.png` · Kapan mereka pergi?
Tomi: "Saya buat kurva retensi per angkatan. Kamu lihat apa?"

| Pilihan | Skor | Balasan Tomi |
|---|---|---|
| A. "Turnover tinggi di semua bulan." | AI+0 | "Coba lihat lagi kurvanya." |
| **B. "Kurvanya landai sampai bulan 11, lalu anjlok di bulan 12–14 di ketiga angkatan. Ada sesuatu yang terjadi di bulan ke-12."** | **AI+3 ▲10** | "Bulan 12 itu ikatan dinas habis! Setelah itu mereka bebas pergi tanpa penalti." |
| C. "Angkatan 2023 paling tidak loyal." | AI+0 ▼5 | "Tapi pola 2021 dan 2022 sama persis…" |

### B6 · Menit 15 · Chat langsung · Pak Yudi
> Yudi: Kalau begitu, perpanjang saja ikatan dinas jadi 36 bulan. Masalah selesai.

| Pilihan | Skor | Balasan Yudi |
|---|---|---|
| A. "Setuju, Pak." | IR+0 ▼10 | *(Rina, menit 18: "Calon karyawan sudah mulai menolak tawaran karena ikatan dinas.")* |
| **B. "Ikatan dinas hanya menunda. Alasan nomor satu mereka keluar adalah jenjang karier. Bagaimana kalau di bulan 10–12 ada evaluasi karier dan jalur promosi yang jelas, supaya bulan 12 jadi momen naik, bukan momen pergi?"** | **IR+3 ▲10** | "Hmm… itu lebih masuk akal daripada memaksa orang bertahan." |
| C. "Hapus ikatan dinas." | IR+0 ▼5 | "Lalu kita rugi biaya pelatihan." |

### B7 · Menit 18 · Email · Ibu Kartika: tabel per tim
> Pak Yudi minta tabel turnover **per tim** untuk dibagikan ke semua manajer, supaya mereka tahu tim mana yang "bermasalah". 📎 `turnover_per_tim.xlsx`

Lampiran: beberapa tim hanya berisi **3 orang**. Turnover "33%" di tim itu berarti **satu orang tertentu** yang keluar.

| Pilihan | Skor | Balasan Kartika |
|---|---|---|
| A. Kirim tabel lengkap ke semua manajer | KD+0 ▼10 | *(menit 21: "Ada karyawan yang protes karena alasannya keluar jadi gosip.")* |
| **B. Gabungkan tim kecil (< 5 orang) ke tingkat departemen sebelum dibagikan; data per tim hanya untuk HR** | **KD+3 ▲10** | "Terima kasih sudah memikirkan privasi mereka. Itu juga sesuai UU PDP." |
| C. Jangan bagikan apa pun | KD+1 | "Tapi manajer perlu tahu sesuatu." |

### B8 · Menit 21 · Email · Pak Samuel (Site Balikpapan)
> Site saya turnover-nya paling tinggi. Coba lihat grafik ini: semakin tinggi lembur, semakin tinggi turnover. Saya butuh tambahan 15 orang supaya lembur turun. 📎 `lembur_vs_turnover.png`

| Pilihan | Skor | Balasan Samuel |
|---|---|---|
| A. "Lembur jelas penyebabnya, setujui 15 orang." | AI+0 ▼5 | — |
| **B. "Lembur mungkin berperan, tapi site dengan lembur tinggi juga yang paling jauh dari keluarga, dan 21% exit interview menyebut lokasi/keluarga. Coba kita lihat exit interview khusus Balikpapan sebelum memutuskan jumlah orang."** | **AI+3 ▲10** | "Exit interview kami memang banyak menyebut jadwal rotasi pulang. Oke, kita lihat dulu." |
| C. "Lembur tidak ada hubungannya." | AI+0 ▼5 | "Anda belum pernah ke site, ya?" |

### B9 · Menit 24 · Chat langsung · Rina
> Rina: Exit interview Balikpapan: 60% menyebut jadwal rotasi (6 minggu kerja, 1 minggu pulang). Site Kutai pakai 4:2 dan turnover-nya separuh. Kesimpulanmu?

| Pilihan | Skor | Balasan Rina |
|---|---|---|
| A. "Ubah semua site ke 4:2." | IR+1 | "Operasional bisa protes kalau langsung semua." |
| **B. "Ini petunjuk kuat. Usulkan uji coba jadwal 4:2 di Balikpapan selama 6 bulan, pantau turnover dan biaya, lalu putuskan."** | **IR+2 AI+1 ▲10** | "Saya suka. Pak Samuel pasti mau." |
| C. "Kutai dan Balikpapan beda, tidak bisa dibandingkan." | AI+0 | "Hmm, tapi beda apanya?" |

### B10 · Menit 27 · Email · Pak Yudi: "Daftar orang yang akan resign"
> Tomi bilang kamu bisa bikin model prediksi siapa yang akan resign. Kirim ke saya **daftar nama** 20 orang paling berisiko. Saya mau panggil mereka satu per satu.

| Pilihan | Skor | Balasan |
|---|---|---|
| A. Kirim daftar nama | KD+0 ▼15 | Kartika (menit 30): "Daftar itu bocor. Dua orang di dalamnya langsung mengajukan resign." |
| **B. "Prediksi per individu berisiko salah sasaran dan bisa merusak kepercayaan. Saya usul memakai faktor risikonya (masa kerja 10–12 bulan, site jauh, belum ada rencana karier) untuk program yang menjangkau semua orang dalam kelompok itu, melalui HRBP."** | **KD+2 PB+1 ▲10** | Yudi: "Baik, asal ada tindakan nyata." |
| C. "Model seperti itu tidak mungkin dibuat." | KD+1 | Yudi: "Tomi bilang bisa." |

### B11 · Menit 30 · Email MENDESAK · Ibu Kartika
> Direksi memajukan pembahasan ke sore ini. Dalam **3 menit**, satu kalimat: apa penyebab utama engineer muda pergi?

**Batas waktu:** 3 menit. Jika lewat: IR+0 ▼15.

| Pilihan | Skor |
|---|---|
| A. "Anak muda sekarang kurang loyal, Bu." | IR+0 ▼15 |
| **B. "Mereka pergi tepat setelah ikatan dinas 12 bulan habis karena tidak melihat jenjang karier, gajinya di bawah pasar (median Rp13 jt vs Rp15 jt), dan di Balikpapan diperparah jadwal rotasi."** | **IR+3 ▲15** |
| C. "Datanya masih kurang, Bu." | IR+1 ▼5 |

### B12 · Menit 33 · Lampiran · Grafik utama presentasi
Kartika: "Direksi hanya punya waktu untuk satu grafik. Yang mana?"

| Pilihan | Skor |
|---|---|
| **A. Kurva retensi kohort dengan anotasi "ikatan dinas berakhir" di bulan 12** | **VD+3 ▲5** |
| B. Skor survei engagement 4,2 | VD+0 ▼10 |
| C. Tabel turnover 40 tim | VD+0 ▼5 |

### B13 · Menit 36 · Email · Ibu Kartika: rencana retensi
> Urutkan usulan ini untuk direksi.

**Interaksi:** Urutkan. Urutan terbaik:
1. Jalur karier & evaluasi di bulan 10–12 untuk semua engineer muda.
2. Penyesuaian gaji engineer ke median pasar (sasaran: dari Rp13 jt ke Rp15 jt).
3. Uji coba jadwal rotasi 4:2 di Balikpapan selama 6 bulan.
4. Survei pulse anonim singkat dengan target respons ≥ 60% dari engineer muda.

Skor: urutan tepat **IR+3 ▲10**; poin 1–2 tepat **IR+2**; lainnya **IR+0**.

### B14 · Menit 39 · Email · Ibu Kartika (penutup)
Isi sesuai akhir cerita.

---

## Akhir cerita

| Akhir | Syarat | Email Ibu Kartika |
|---|---|---|
| **Hebat** | ≥ 80% | "Direksi menyetujui ketiga program. Bahkan Pak Yudi bilang ini pertama kalinya ia melihat masalah turnover dengan jelas. Terima kasih." |
| **Cukup** | 50–79% | "Direksi setuju sebagian, tapi meminta data tambahan. Kita kerjakan bersama minggu depan." |
| **Perlu Belajar** | < 50% | "Direksi memutuskan memperpanjang ikatan dinas. Saya khawatir masalahnya justru bertambah." |

## Bahan debrief trainer

1. **Bias responden:** survei dengan respons rendah mencerminkan yang mau mengisi, bukan semua orang.
2. **Rata-rata vs median:** beberapa nilai ekstrem (gaji manajer) bisa mengubah cerita.
3. **Analisis kohort** menunjukkan *kapan* orang pergi, dan "kapan" sering menunjukkan "kenapa".
4. **Anonimitas kelompok kecil:** jangan tampilkan data per kelompok < 5 orang.
5. **Prediksi per individu** di HR punya risiko etika; gunakan untuk program kelompok, bukan untuk memanggil orang satu per satu.
6. **Uji coba** (jadwal 4:2) sebelum perubahan menyeluruh.
