# CLAUDE.md: Briktru Play!: Data Analytics Simulation

Game simulasi Data Analytics **satu pemain** untuk training korporat Briktru. Peserta memakai Tablet Workbook (Chrome lewat Briktru Kiosk), laptop menjadi server, proyektor menampilkan timer dan papan peringkat.

## Status
- **Storyboard M0** 5 skenario di `docs/storyboard/` (ikhtisar di `00_Ikhtisar.md`): 4 kompetensi, 30 menit, 10 keputusan, tanpa batas waktu per pesan. **Disetujui pemilik (4 Des 2026).**
- **Desain (disetujui):** `docs/superpowers/specs/2026-12-03-briktru-play-data-analytics-design.md`. Judul "Briktru Play!: Data Analytics Simulation", solo, 30 menit, 4 kompetensi, port 3001, inti bersama Briktru Play! di `packages/core` (sumber utama; Team Trading menerima salinan setelah overhaul-nya).
- **M1 selesai:** inti bersama (`packages/core`), server dasar di `0.0.0.0:3001`, file Kiosk `kiosk/6. Data Analytics.txt`, sesi + log aksi + pemulihan, `start.bat`, `setup-firewall.bat` (port 3001). Rencana: `docs/superpowers/plans/2026-12-03-m1-m2-fondasi-inti-mesin.md`.
- **Mesin M2 selesai:** format skenario YAML + pemeriksaan, permainan satu peserta, skor, laporan. Skenario Ritel sebagai file menyusul setelah revisi storyboard (M0) disetujui.
- Berikutnya: skenario Ritel sebagai file + M3 tablet peserta (rencana: `docs/superpowers/plans/2026-12-04-m2-ritel-m3-tablet.md`, menunggu persetujuan), lalu M4 GM + proyektor.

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
8. **Tes:** `npm test` harus selalu lulus (tes inti + mesin + server + pemeriksaan semua skenario). Tambahkan tes untuk setiap aturan atau bug baru.

## Sumber kebenaran
- **Semua perubahan state lewat `Sesi.act()`** (`packages/core/server/sesi.ts`, dipakai `server/src/sesiGame.ts`). Aksi dicatat ke `actions.jsonl` (berhasil maupun ditolak). Jangan mengubah state permainan langsung; putar ulang akan berbeda.
- Detik permainan untuk `baca`/`jawab` dihitung saat aksi dicatat dan disimpan di `args.detik`.
- **Kunci jawaban hanya di server.** `Permainan.tampilan()` tidak boleh memuat `hasil`, `benar`, `barisBenar`, `urutanBenar`, `toleransi` untuk pesan yang belum dijawab (ada tesnya).
- **Inti tidak mengimpor `engine/` atau `server/`.** Ubah inti → naikkan `packages/core/VERSION` (+ `version` di `package.json`). Salin ke repo lain dengan `node scripts/sinkron-core.mjs <repo>`; jangan sinkron ke Team Trading sebelum overhaul-nya selesai (M8).

## Perintah
```bash
npm install
npm test                 # inti + mesin + server + cek semua skenario
npm run typecheck
npm run cek-skenario     # periksa file skenario/
npm start                # server di 0.0.0.0:3001 (Windows: start.bat)
```

## Peta kode
| Lokasi | Isi |
|---|---|
| `packages/core/server/` | Inti bersama: `network`, `kiosk`, `store`, `sesi`, `timer`, `tablet` (lihat `packages/core/README.md`) |
| `engine/src/types.ts` | Tipe skenario, kompetensi (RD, KV, ID, MI), `GameError` |
| `engine/src/muat.ts`, `cek.ts` | Muat YAML + CSV; pemeriksaan skenario |
| `engine/src/permainan.ts`, `skor.ts`, `struktur.ts` | Permainan satu peserta (murni, detik disuntikkan), bintang & akhir, fungsi bantu |
| `engine/test/fixture/mini/` | Skenario kecil untuk tes |
| `server/src/sesiGame.ts` | `SesiGame`: Sesi + timer + registri (maks. 28) + `Permainan` per tablet |
| `server/src/skenario.ts` | Daftar & muat skenario dari `skenario/<id>/` |
| `server/src/app.ts`, `main.ts` | Rute HTTP (`/api/status`, `/api/skenario`), titik masuk |
| `skenario/` | File skenario (cara menulis: `skenario/README.md`) |
| `scripts/` | `cek-skenario.ts`, `sinkron-core.mjs`, `perlu-ci.mjs` |
