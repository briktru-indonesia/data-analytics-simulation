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
  - { id: ratna, nama: Ibu Ratna Widjaja, jabatan: Direktur Komersial }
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

## Satu pesan per jenis interaksi

**Pilih balasan** (`pilih`) dan **pilih grafik** (`grafik`, tiap pilihan membawa `grafik`):

```yaml
- id: b1
  menit: 0
  kanal: email          # email | chat
  dari: ratna
  judul: Selamat datang
  isi: Apa yang harus kita jawab dulu?
  batasMenit: 3         # opsional
  lewatBatas: { poin: {}, kepercayaan: -15, balasan: Saya putuskan tanpa analisismu. }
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
    hasilDuaTeratas: { poin: { MI: 2 }, kepercayaan: 0 }
    hasilSalah: { poin: { MI: 0 }, kepercayaan: -5 }
```

**Pesan bersyarat:** `syarat: { pesan: b9, pilihan: [B] }` → hanya muncul bila b9 dijawab B. Pesan bersyarat dan pesan susulan tidak menambah skor maksimum.
