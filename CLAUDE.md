# CLAUDE.md: Simulasi Data Analytics (Briktru)

Game simulasi Data Analytics **satu pemain** untuk training korporat Briktru. Peserta memakai Tablet Workbook (Chrome lewat Briktru Kiosk), laptop menjadi server, proyektor menampilkan timer dan papan peringkat.

## Status
- **Storyboard draf** 5 skenario ada di `docs/storyboard/` (ikhtisar di `00_Ikhtisar.md`); akan direvisi di M0.
- **Desain (draf, menunggu persetujuan):** `docs/superpowers/specs/2026-12-03-briktru-play-data-analytics-design.md`. Judul "Briktru Play!: Data Analytics Simulation", solo, 30 menit, 4 kompetensi, port 3001, inti bersama Briktru Play! di `packages/core` (sumber utama; Team Trading menerima salinan setelah overhaul-nya).
- Belum ada kode.

## Acuan dari Team Trading
Game ini mengikuti infrastruktur `briktru-indonesia/team-trading-game` (lihat `CLAUDE.md` dan `docs/SPEC_PEMBANGUNAN.md` di repo itu): Laptop Server di `192.168.137.1` (port WAN router + ICS), kontrak URL Kiosk (`{TABLET}`, `{NAMA_LENGKAP}`, `{GRUP}`, `{MODE}`, logo setelah `#`), konsol GM dengan PIN admin Kiosk, proyektor di Laptop Presentasi, ekspor lalu reset.

## Aturan proyek (wajib)
1. **Bahasa:** semua teks UI, pesan, dan dokumen dalam Bahasa Indonesia. Percakapan dengan pemilik produk juga dalam Bahasa Indonesia.
2. **Tanpa internet** saat permainan: tidak ada CDN, font online, atau API eksternal. Aset dibundel.
3. **Klien dikenali dari nomor tablet `{TABLET}`**, bukan IP (semua klien ber-IP sama di balik NAT). Perintah, skrip, dan path harus jalan di Windows. Hindari dependensi native yang butuh compiler.
4. **Privasi:** nama pemain dari `{NAMA_LENGKAP}` (cadangan `{NAMA_DEPAN}`). Jangan simpan `{EMAIL}`. Data sesi dihapus setelah ekspor.
5. **Konten orisinal:** perusahaan, tokoh, dan data skenario fiktif buatan Briktru. Jangan meniru nama, tokoh, cerita, atau tampilan produk simulasi komersial lain.
6. Pemilik produk ingin **melihat dan menyetujui rencana sebelum eksekusi** untuk perubahan desain atau isi skenario.
7. Pemilik produk punya salinan lokal dan memakai `git checkout main` + `git pull`. Pekerjaan yang sudah disetujui dikirim ke `main`.
