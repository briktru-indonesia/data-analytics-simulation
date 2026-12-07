# CLAUDE.md: Briktru Play!: Data Analytics Simulation

Game simulasi Data Analytics **satu pemain** untuk training korporat Briktru. Peserta memakai Tablet Workbook (Chrome lewat Briktru Kiosk), laptop menjadi server, proyektor menampilkan timer dan papan peringkat.

## Status
- **Storyboard M0** 5 skenario di `docs/storyboard/` (ikhtisar di `00_Ikhtisar.md`): 4 kompetensi, 30 menit, 10 keputusan, tanpa batas waktu per pesan. **Disetujui pemilik (4 Des 2026).**
- **Desain (disetujui):** `docs/superpowers/specs/2026-12-03-briktru-play-data-analytics-design.md`. Judul "Briktru Play!: Data Analytics Simulation", solo, 30 menit, 4 kompetensi, port 3001, inti bersama Briktru Play! di `packages/core` (sumber utama; Team Trading menerima salinan setelah overhaul-nya).
- **M1 selesai:** inti bersama (`packages/core`), server dasar di `0.0.0.0:3001`, file Kiosk `kiosk/6. Data Analytics.txt`, sesi + log aksi + pemulihan, `start.bat`, `setup-firewall.bat` (port 3001). Rencana: `docs/superpowers/plans/2026-12-03-m1-m2-fondasi-inti-mesin.md`.
- **M2 selesai:** mesin (format YAML + pemeriksaan, permainan satu peserta, skor, laporan) + skenario Ritel (`skenario/ritel/`).
- **M3 selesai:** tablet peserta lewat WebSocket `/ws` (lobi, kotak masuk, chat langsung "Percakapan Baru", 4 jenis interaksi, grafik SVG, pop-up skor, email penutup + laporan). Kelas uji: `start.bat` + `npm run mulai-uji -- ritel [mulai|jeda|lanjut|akhiri|ekspor|reset]`. Rencana: `docs/superpowers/plans/2026-12-04-m2-ritel-m3-tablet.md`.
- **M4 selesai:** konsol GM `/gm` (PIN lewat WebSocket, persiapan, kendali, peserta, reset dua langkah), tablet trainer membuka konsol dan mengirim logo, proyektor `/proyektor` (papan skor 10 besar / semua nama, podium), bonus kecepatan (papan skor saja), chat modal tanpa "Nanti" dan transkrip di Kotak Masuk, naskah Excel (`npm run naskah`), nada teks Ritel dirapikan (`docs/naskah/ritel-perubahan-nada.md`). Rencana: `docs/superpowers/plans/2026-12-04-m4-gm-proyektor.md`.
- **Tampilan desktop kantor selesai:** tablet peserta sebagai desktop Sentosa Mart (layar masuk, taskbar, jendela Surat berfolder Kotak Masuk/Percakapan, chat sebagai notifikasi + jendela messenger, aplikasi File, lampiran bergaya lembar kerja/penampil gambar, laporan sebagai dokumen). Jam kantor fiktif 08.00–17.00 (`jamKantor`). Foto wajah AI tokoh Ritel di `web/public/foto/` (kredit `KREDIT.md`; bidang `foto:` di skenario). Desain: `docs/superpowers/specs/2026-12-04-tampilan-desktop-kantor-design.md`; rencana: `docs/superpowers/plans/2026-12-04-tampilan-desktop-kantor.md`.
- **M5 selesai:** perintah GM `ekspor` (konsol + `POST /api/gm/ekspor`) menulis `Laporan - <Nama>.pdf` (pdfkit, 2 halaman, tanpa peringkat), `Rekap kelas.xlsx` (exceljs), `arsip.json` ke `Dokumen\Briktru Ekspor\<YYYY-MM-DD HHmm perusahaan>` di Laptop Server (Dokumen OneDrive juga dikenali; ganti lewat `EKSPOR_DIR` di `pengaturan.bat` lokal, contoh `pengaturan.contoh.bat`, dibaca `start.bat`, tidak ikut git). Status ekspor di meta sesi; reset sesi SELESAI ditolak `BELUM_EKSPOR` sebelum ekspor. Desain: `docs/superpowers/specs/2026-12-07-m5-laporan-ekspor-design.md`; rencana: `docs/superpowers/plans/2026-12-07-m5-laporan-ekspor.md`.
- Berikutnya: M6 skenario 2–5.

## Acuan dari Team Trading
Game ini mengikuti infrastruktur `briktru-indonesia/team-trading-game` (lihat `CLAUDE.md` dan `docs/SPEC_PEMBANGUNAN.md` di repo itu): Laptop Server di `192.168.137.1` (port WAN router + ICS), kontrak URL Kiosk (`{TABLET}`, `{NAMA_LENGKAP}`, `{GRUP}`, `{MODE}`, logo setelah `#`), konsol GM dengan PIN admin Kiosk, proyektor di Laptop Presentasi, ekspor lalu reset (M5).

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
- **Kunci jawaban hanya di server; tablet tidak pernah menerima kunci jawaban.** `Permainan.tampilan()` tidak boleh memuat `hasil`, `benar`, `barisBenar`, `urutanBenar`, `toleransi` untuk pesan yang belum dijawab; `laporan`/`akhir` hanya dikirim saat SELESAI. **Proyektor tidak pernah menerima jawaban, kunci, isi pesan, atau laporan per peserta** (hanya `StateProyektor`: nama, skor, bonus, persen, rata-rata). Tesnya di `server/test/proyektor.test.ts` dan `bot.test.ts`. Tes kunci tablet di `engine/test`, `server/test/hub.test.ts`, dan `server/test/bot.test.ts` (28 bot memainkan Ritel penuh).
- **Inti tidak mengimpor `engine/` atau `server/`.** Ubah inti → naikkan `packages/core/VERSION` (+ `version` di `package.json`). Salin ke repo lain dengan `node scripts/sinkron-core.mjs <repo>`; jangan sinkron ke Team Trading sebelum overhaul-nya selesai (M8).

## Perintah
```bash
npm install
npm test                 # inti + mesin + server + cek semua skenario
npm run typecheck
npm run cek-skenario     # periksa file skenario/
npm run build            # tampilan tablet ke web/dist (start.bat melakukannya otomatis)
npm start                # server di 0.0.0.0:3001 (Windows: start.bat)
npm run naskah -- ekspor ritel    # naskah/ritel.xlsx untuk proofreading; ... impor ritel
npm run mulai-uji -- ritel        # cadangan tanpa konsol GM: buat sesi; lalu ... ritel mulai
node scripts/uji-tablet.mjs       # uji ujung-ke-ujung Playwright (tidak ikut npm test)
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
| `server/src/app.ts`, `main.ts` | Rute HTTP (`/api/status`, `/api/skenario`, rute GM ber-PIN), `/ws`, file statis `web/dist`, titik masuk |
| `server/src/hub.ts` | Hub WebSocket: peran tablet (`baca`/`jawab`), gm (perintah ber-PIN), proyektor; siaran state berkala |
| `server/src/gm.ts`, `stateGm.ts` | Perintah GM (sesi, timer, proyektor, reset; ekspor async di hub) untuk WS dan HTTP; state konsol GM |
| `server/src/ekspor/` | Ekspor hasil: `data.ts` (SesiGame → data murni, nama file aman, `teksPdf`), `pdf.ts`, `xlsx.ts`, `arsip.ts`, `ekspor.ts` (folder + tandai meta) |
| `server/src/stateProyektor.ts` | Papan skor proyektor (`urutkanPapan`, tanpa jawaban) |
| `server/src/naskah.ts` | Teks skenario ↔ baris naskah berkunci id; impor semua-atau-tidak, format YAML dipertahankan |
| `server/src/stateTablet.ts` | `StateTablet` yang dikirim ke tablet (tanpa kunci jawaban) |
| `web/` | Satu bundel React (`src/Halaman.tsx`: `/` tablet, `/gm` konsol, `/proyektor`): `src/layar/`, `src/desktop/` (taskbar, jendela, notifikasi, ikon SVG, aplikasi File, logika folder/lencana/jam kantor/berkas), `src/interaksi/`, `src/grafik/` (SVG tanpa pustaka), `src/gm/`, `src/proyektor/`; gaya `src/gaya.css` + `src/desktop.css`; foto tokoh `public/foto/` |
| `skenario/` | File skenario (cara menulis: `skenario/README.md`) |
| `docs/naskah/` | Catatan perubahan teks skenario |
| `scripts/` | `naskah.ts`, `cek-skenario.ts`, `sinkron-core.mjs`, `perlu-ci.mjs`, `perlu-build.mjs`, `mulai-uji.mjs`, `uji-tablet.mjs` |
