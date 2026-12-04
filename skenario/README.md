# Cara menulis skenario

Setiap skenario = satu folder di `skenario/<id>/`:

```
skenario/ritel/
  skenario.yaml        cerita, tokoh, pesan, pilihan, skor, akhir
  data/penjualan.csv   lampiran tabel (koma sebagai pemisah, titik sebagai desimal)
```

Setelah mengubah skenario, jalankan `npm run cek-skenario` (juga ikut `npm test`). Semua masalah ditampilkan dalam Bahasa Indonesia.

## Kerangka

```yaml
id: ritel
judul: Sentosa Mart
industri: Ritel / FMCG
tingkat: 1            # 1 Dasar, 2 Menengah, 3 Lanjut
durasiMenit: 30
pembuka:
  cerita: Sentosa Mart adalah jaringan minimarket ...
  peran: Kamu Analis Data yang baru 2 minggu bergabung ...
tokoh:
  - { id: ratna, nama: Ibu Ratna Widjaja, jabatan: Direktur Komersial, foto: foto/ritel/ratna.jpg }   # foto opsional
lampiran:
  penjualan: { nama: penjualan_q3.xlsx, jenis: tabel, berkas: data/penjualan.csv }
pesan: [ ... ]
akhir:
  hebat:        { dari: ratna, judul: ..., isi: ... }   # skor >= 80%
  cukup:        { dari: ratna, judul: ..., isi: ... }   # 50-79%
  perluBelajar: { dari: ratna, judul: ..., isi: ... }   # < 50%
debrief:
  - Jangan percaya dasbor mentah-mentah.
```

**Kompetensi:** `RD` Representasi Data, `KV` Kejelasan Visual, `ID` Interpretasi Data, `MI` Membangun Insight. Setiap kompetensi minimal 2 keputusan.

**Hasil** setiap jawaban: `poin` (terbaik 3, cukup 1, keliru 0), `kepercayaan` (perubahan Kepercayaan Pimpinan), `balasan` (opsional), `susulan` (opsional: id pesan yang langsung muncul).

## Foto tokoh

`foto` (opsional) adalah path di `web/public/`, mis. `foto/ritel/ratna.jpg` (JPEG 256×256, wajah dan bahu). Tanpa foto, atau bila berkas gagal dimuat, tablet menampilkan inisial. Catat sumber dan lisensi setiap foto di `web/public/foto/KREDIT.md`. `npm test` memeriksa bahwa setiap foto yang disebut ada.

## Menyunting teks lewat Excel
Untuk proofreading, tidak perlu membuka file ini: `npm run naskah -- ekspor <id>` membuat `naskah/<id>.xlsx`, lalu `npm run naskah -- impor <id>` menerapkan kolom "Teks perbaikan" (lihat README utama). Kunci baris memakai id (`pesan.k1.judul`, `pesan.k1.pilihan.B.teks`), jadi **jangan mengganti id** pesan, pilihan, atau item di antara ekspor dan impor.

## Aturan chat langsung
Chat langsung muncul sebagai kartu "Percakapan Baru" dengan satu tombol, **Balas Sekarang**. Selama chat belum dijawab, jendelanya menutup kotak masuk.
- **Setiap chat harus bisa dijawab dari isinya sendiri, lampirannya sendiri, atau ingatan atas pesan sebelumnya; peserta tidak bisa membuka kotak masuk selama chat berlangsung.**
- Bila jawaban membutuhkan angka dari email sebelumnya, sebutkan di chat atau lampirkan datanya lagi, kecuali memang sengaja menguji ingatan.
- Setelah dijawab, chat masuk ke Kotak Masuk sebagai "Percakapan dengan {nama}" (transkrip).

## Satu pesan per jenis interaksi

**Pilih balasan** (`pilih`) dan **pilih grafik** (`grafik`, tiap pilihan membawa `grafik`):

```yaml
- id: b1
  menit: 0
  kanal: email          # email | chat
  dari: ratna
  judul: Selamat datang
  isi: Apa yang harus kita jawab dulu?
  penting: true         # opsional: ditandai PENTING di kotak masuk (tanpa hitung mundur)
  interaksi:
    jenis: pilih
    pilihan:
      - { id: A, teks: Urutkan gerai terendah, hasil: { poin: { MI: 0 }, kepercayaan: -5 } }
      - { id: B, teks: Cek dulu angkanya, hasil: { poin: { MI: 3 }, kepercayaan: 10, balasan: Tepat. } }
```

**Isi angka** (`angka`); `hitung` opsional untuk memeriksa jawaban terhadap data lampiran:

```yaml
  interaksi:
    jenis: angka
    benar: 4.3
    toleransi: 0.2
    hitung: { lampiran: penjualan, rumus: persenTurun, dari: [3, q2], ke: [3, q3] }   # baris mulai 0
    hasilBenar: { poin: { ID: 3 }, kepercayaan: 5 }
    hasilSalah: { poin: { ID: 0 }, kepercayaan: 0, balasan: "Coba lagi: ..." }
```

**Tandai data** (`tandai`, baris mulai 0):

```yaml
  interaksi:
    jenis: tandai
    lampiran: penjualan
    barisBenar: [1, 2]
    hasilTepat: { poin: { ID: 3 }, kepercayaan: 10 }
    hasilSebagian: { poin: { ID: 1 }, kepercayaan: 0 }    # sebagian benar, tanpa baris salah
    hasilSalah: { poin: { ID: 0 }, kepercayaan: -5 }
```

**Urutkan** (`urutkan`):

```yaml
  interaksi:
    jenis: urutkan
    item:                       # urutan tampil di tablet diacak otomatis
      - { id: a, teks: Perbaiki modul kamera }
      - { id: b, teks: Tidak perlu rollback }
      - { id: c, teks: Satu definisi MAU }
    urutanBenar: [b, a, c]
    hasilTepat: { poin: { MI: 3 }, kepercayaan: 10 }
    hasilDuaTeratas: { poin: { MI: 1 }, kepercayaan: 0 }
    hasilSalah: { poin: { MI: 0 }, kepercayaan: -5 }
```

**Batas waktu per pesan** (`batasMenit`, `lewatBatas`) didukung mesin tetapi tidak dipakai di skenario Briktru (keputusan pemilik, 4 Des 2026): satu-satunya batas adalah timer 30 menit.

## Bentuk data grafik

Grafik dipakai di pilihan (`grafik:` pada `jenis: grafik`, atau pratinjau di `jenis: pilih`) dan sebagai lampiran (`jenis: grafik`, isi di `spek:`). Tipe yang bisa digambar tablet: `garis`, `batang`, `batangH`, `pie`, `kartu`, `tabel`.

```yaml
# garis / batang / batangH: setiap seri berisi angka sebanyak label
grafik:
  tipe: garis
  judul: Jawa Barat turun sejak minggu ke-7
  data:
    label: [M1, M2, M3]
    seri:
      - { nama: Jawa Barat, nilai: [4.1, 4.0, 3.6] }
      - { nama: DKI Jakarta, nilai: [3.2, 3.3, 3.2] }
  opsi: { sorot: Jawa Barat, labelUjung: true, satuan: Rp M }

# pie: jumlah label = jumlah nilai, nilai >= 0
grafik: { tipe: pie, data: { label: [Jabar, DKI], nilai: [60, 40] } }

# kartu: satu angka besar
grafik: { tipe: kartu, data: { nilai: "2,1 hari", keterangan: Rata-rata lama kirim } }

# tabel kecil
grafik: { tipe: tabel, data: { kolom: [Wilayah, Q2], baris: [[Jabar, 14.1], [DKI, 13.0]] } }

# lampiran grafik
lampiran:
  draf_total:
    nama: draf_grafik_total.png
    jenis: grafik
    spek: { tipe: batang, data: { label: [Q2, Q3], seri: [{ nama: Penjualan, nilai: [49.2, 47.1] }] }, opsi: { sumbuMulai: 45 } }
```

`opsi` (semua opsional): `sumbuMulai` (sumbu Y tidak mulai dari 0, untuk menunjukkan sumbu terpotong), `tumpuk` (batang bertumpuk), `sorot` (nama seri yang diberi warna tegas, lainnya abu-abu), `labelUjung` (nama seri di ujung garis, tanpa legenda), `labelNilai` (angka di setiap titik/batang), `satuan`.

**Pesan bersyarat:** `syarat: { pesan: b9, pilihan: [B] }` → hanya muncul bila b9 dijawab B. Pesan bersyarat dan pesan susulan tidak menambah skor maksimum.
