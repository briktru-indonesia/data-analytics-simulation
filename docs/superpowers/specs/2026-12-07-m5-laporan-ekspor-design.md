# M5 Laporan & Ekspor: Desain

Disetujui pemilik produk: 7 Des 2026 ("Ya setuju, laporan tidak perlu ada peringkat.").

## Tujuan
Setelah kelas selesai, trainer menyimpan hasil semua peserta dalam satu langkah, lalu boleh menghapus sesi. Peserta (atau HR klien) menerima laporan pribadi yang rapi; trainer mendapat rekap kelas untuk debrief.

- **Sasaran:** satu tombol Ekspor di konsol GM, file tersimpan di Laptop Server, Reset hanya terbuka setelah ekspor berhasil.
- **Bukan sasaran:** mengirim email, mengunggah ke cloud, mengunduh file lewat tablet, peringkat kelas di laporan pribadi.
- **Anti-sasaran:** data peserta hilang karena Reset ditekan sebelum ekspor; kunci jawaban atau laporan peserta lain bocor ke tablet/proyektor; laporan memuat peringkat.

## Batasan
- Tanpa internet: pustaka JS murni (tanpa modul native, tanpa compiler), font PDF bawaan (Helvetica standar).
- Windows: path folder dibentuk dengan `path.join` dan nama file disaring dari karakter terlarang Windows (`\ / : * ? " < > |`).
- Privasi: tidak ada `{EMAIL}`; data sesi tetap dihapus lewat Reset setelah ekspor.

## Pendekatan (dipilih: A)
- **A. File disimpan di Laptop Server (dipilih).** Trainer menekan Ekspor di konsol GM (dibuka dari tablet Briktru Kiosk); server menulis semua file ke satu folder di Dokumen laptop. Tidak bergantung pada unduhan di Kiosk.
- B. Unduh ZIP lewat browser konsol GM: Kiosk di tablet bisa memblokir unduhan dan file tertinggal di tablet.
- C. Keduanya: lebih banyak pekerjaan tanpa kebutuhan nyata saat ini.

## Alur
1. Sesi berstatus SELESAI → konsol GM menampilkan tombol **Ekspor hasil**.
2. Server menulis ke `<Dokumen>\Briktru Ekspor\<YYYY-MM-DD HHmm> <Nama perusahaan skenario>\` (Dokumen = `~/Documents` bila ada, selain itu folder home).
3. Konsol menampilkan path folder dan jumlah file. Ekspor boleh diulang (folder baru dengan stempel waktu; bila bentrok, akhiran ` (2)`).
4. Tombol **Reset sesi** di layar SELESAI baru aktif setelah ekspor berhasil. Status "sudah diekspor" (`eksporKe`, `eksporPada`) disimpan di meta sesi sehingga bertahan saat server dimulai ulang. Server juga menolak `reset` sesi SELESAI yang belum diekspor (bukan hanya tombolnya). Reset di LOBI (sebelum mulai) tetap seperti sekarang.

## File
1. **`Laporan - <Nama>.pdf`**, satu per peserta, 2 halaman A4:
   - Hal. 1: logo Briktru dan klien (atau teks bila tidak ada/SVG), nama, grup, tanggal, skenario, bintang, skor, grafik batang 4 kompetensi peserta vs rata-rata kelas, Kepercayaan Pimpinan, kalimat akhir cerita. **Tanpa peringkat.**
   - Hal. 2: pembahasan tiap keputusan: judul keputusan, status (Tepat / Belum tepat / Tidak dijawab), jawaban peserta, jawaban terbaik (hanya bila belum tepat), dan **Tanggapan**: balasan pimpinan atas jawaban peserta sendiri (`hasil.balasan`); dihilangkan bila tidak ada. Diputuskan pemilik setelah melihat contoh (7 Des 2026): balasan untuk jawaban terbaik sering tidak menjelaskan apa-apa.
   - Nama sama dalam satu kelas → akhiran nomor tablet.
2. **`Rekap kelas.xlsx`**, sheet:
   - Peserta: tablet, nama, grup, skor, persen, bintang, 4 kompetensi, kepercayaan, akhir.
   - Jawaban per keputusan: baris peserta × kolom keputusan (jawaban + hasil).
   - Rata-rata per grup.
   - Debrief: per keputusan, % peserta memilih tiap opsi (A/B/C) untuk jenis pilihan; % benar untuk jenis lain.
3. **`arsip.json`**: meta sesi, peserta, laporan lengkap tiap peserta (bahan impor/analisis kelak).

## Keputusan teknis (keputusan saya)
- PDF: `pdfkit` (JS murni, font standar bawaan). Excel: `exceljs` dipindah menjadi dependensi `server`.
- Logo: diambil dari Map logo di server (dikirim tablet trainer). Data URL PNG/JPEG dipakai; SVG, URL http, atau tidak ada → teks "Briktru" / nama klien.
- Map logo dipindah dari dalam `buildApp` ke konteks bersama agar modul ekspor bisa membacanya.
- Modul ekspor terpisah dan murni sejauh mungkin: `bangunData()` (dari SesiGame → objek data), `tulisPdf`, `tulisXlsx`, `tulisArsip`, lalu `ekspor()` yang menulis folder. Data dites tanpa file; penulisan dites ke folder sementara.
- Perintah GM baru `{ op: 'ekspor' }` lewat jalur yang sama dengan perintah lain (WS dan HTTP ber-PIN); hasil `{ folder, jumlah }`.

## Diserahkan ke pembangun
Tata letak persis PDF (ukuran huruf, warna mengikuti palet desktop kantor), teks label di konsol, dan pesan galat bila folder tidak bisa ditulis.
