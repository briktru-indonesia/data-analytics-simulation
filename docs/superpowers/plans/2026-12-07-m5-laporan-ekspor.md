# M5 Laporan & Ekspor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tombol Ekspor di konsol GM menulis laporan PDF per peserta, `Rekap kelas.xlsx`, dan `arsip.json` ke folder di Laptop Server; Reset sesi SELESAI hanya boleh setelah ekspor.

**Architecture:** Mesin mendapat dua fungsi bantu murni (uraian jawaban, jawaban terbaik berhuruf). Server mendapat modul `server/src/ekspor/`: `data.ts` (SesiGame → `DataEkspor`, murni), `pdf.ts` (pdfkit), `xlsx.ts` (exceljs), `ekspor.ts` (tulis folder + tandai meta). Perintah GM `ekspor` berjalan async di hub dan rute HTTP; status ekspor tersimpan di meta sesi dan ikut `StateGm`.

**Tech Stack:** Node 22 + TypeScript (tsx), node --test, Fastify 5, pdfkit (baru), exceljs (pindah ke dependensi server), React 18.

**Spec:** `docs/superpowers/specs/2026-12-07-m5-laporan-ekspor-design.md`

## Global Constraints
- Semua teks UI, file, pesan galat: Bahasa Indonesia.
- Tanpa internet saat main: pustaka JS murni, tanpa modul native; PDF memakai font standar pdfkit (Helvetica), tanpa font online.
- Windows: path lewat `path.join`; nama file/folder tanpa `\ / : * ? " < > |` dan tanpa titik/spasi di ujung.
- Jangan simpan `{EMAIL}`. Laporan pribadi **tanpa peringkat**.
- Kunci jawaban dan laporan per peserta tidak pernah dikirim ke tablet atau proyektor (ekspor hanya menulis ke disk server; `StateGm` hanya memuat path folder, waktu, jumlah file).
- Semua perubahan state permainan lewat `Sesi.act()`; status ekspor adalah meta sesi (seperti `modeProyektor`), bukan aksi.
- Commit diakhiri dua baris atribusi proyek (lihat CLAUDE.md / pengingat sesi). Tanpa identitas model di artefak repo.
- `npm test` dan `npm run typecheck` harus lulus di akhir tiap tugas.

## Review Focus
1. **Karakter di luar WinAnsi** (panah `→` dari jawaban urutkan, bintang `★`, kutip miring, emoji di nama) → PDF tetap terbaca: diganti padanan ASCII, tidak menjadi sampah atau galat. Tes: `teksPdf` (Task 3) + PDF dengan nama ber-emoji (Task 4).
2. **Dua peserta bernama sama / nama berkarakter terlarang Windows** (`Budi/Ani: "A"`) → dua file berbeda, nama aman. Tes di Task 3 (`namaBerkas`).
3. **Logo tidak ada, SVG, URL http, atau data URL rusak** → PDF tetap jadi dengan teks pengganti. Tes di Task 4.
4. **Ekspor ditekan dua kali cepat / ekspor sebelum SELESAI / Reset sebelum ekspor setelah server restart** → satu ekspor berjalan, yang lain ditolak; Reset ditolak `BELUM_EKSPOR` meski server dimulai ulang. Tes di Task 2 dan Task 5.
5. **Folder ekspor sudah ada (ekspor ulang dalam menit yang sama) atau tidak bisa ditulis** → folder ` (2)`; galat Indonesia yang jelas, meta tidak ditandai. Tes di Task 5.

---

### Task 1: Uraian jawaban untuk laporan di mesin

**Files:**
- Modify: `engine/src/struktur.ts`
- Test: `engine/test/struktur.test.ts` (buat bila belum ada; ikuti gaya tes mesin yang ada)

**Interfaces:**
- Produces: `uraianJawaban(i: Interaksi, j: Jawaban | undefined): string`, `uraianTerbaikBerhuruf(i: Interaksi): string` (pilih/grafik: `'B. ' + teks`; jenis lain = `uraianTerbaik(i)`)

- [ ] **Step 1: Tes gagal** — memakai fixture `engine/test/fixture/mini` (muat dengan fungsi muat yang dipakai tes mesin lain):
  - `uraianJawaban(pilih, undefined) === 'Tidak dijawab'`
  - pilih/grafik: `uraianJawaban(i, { pilihan: <id opsi ke-2> }) === 'B. ' + <teks opsi ke-2>`; id tak dikenal → `'Pilihan <id>'`
  - angka: `{ angka: 12.5 }` → `'12,5'`
  - tandai: `{ baris: [0, 3] }` → `'Baris 1, 4'`
  - urutkan: → teks item digabung `' → '`
  - `uraianTerbaikBerhuruf(pilih)` = huruf + teks opsi terbaik; angka = `uraianTerbaik(i)`
- [ ] **Step 2:** `npm test -w engine` → FAIL (fungsi belum ada).
- [ ] **Step 3:** Implementasi di `struktur.ts` (diekspor lewat `engine/src/index.ts` yang sudah `export *`).
- [ ] **Step 4:** `npm test -w engine` → PASS.
- [ ] **Step 5:** Commit `Mesin: uraian jawaban dan jawaban terbaik berhuruf untuk laporan`.

### Task 2: Status ekspor di meta sesi dan Reset berpagar

**Files:**
- Modify: `server/src/sesiGame.ts`, `server/src/gm.ts`, `server/src/stateGm.ts`, `scripts/mulai-uji.mjs`
- Test: `server/test/sesiGame.test.ts`, `server/test/gm.test.ts`

**Interfaces:**
- Produces:
  - `interface InfoEkspor { folder: string; pada: string /* ISO */; jumlah: number }`; `MetaSesiGame.ekspor?: InfoEkspor` (satu bidang menggantikan `eksporKe/eksporPada` di spec, plus jumlah file untuk konsol).
  - `SesiGame.ekspor: InfoEkspor | null` (getter) dan `SesiGame.tandaiEkspor(info: InfoEkspor): void` (mengubah `this.sesi.meta` seperti `setModeProyektor`).
  - `SesiGame.skenarioLengkap: Skenario` (getter salinan skenario sesi, untuk Task 3).
  - `StateGm.ekspor: InfoEkspor | null`.
  - `PerintahGm` tambah `{ op: 'ekspor' }` (ditangani Task 5; `jalankanGm` melempar `PERINTAH_TIDAK_SAH` bila dipanggil sinkron dengan op ini).
  - Kode galat baru `BELUM_EKSPOR` dan `BELUM_SELESAI`, keduanya masuk `KODE_KONFLIK` (HTTP 409).

- [ ] **Step 1: Tes gagal**
  - sesiGame: `tandaiEkspor` lalu `SesiGame.pulihkan(store, dir, id).sesi.ekspor` sama dengan info yang ditandai (bertahan restart).
  - gm.test: sesi → mulai → akhiri → `POST /api/gm/reset` → 409 `{ kode: 'BELUM_EKSPOR', pesan: 'Ekspor hasil dulu sebelum menghapus sesi.' }`; folder sesi masih ada.
  - gm.test: reset di LOBI dan di MAIN tetap 200 (tes LOBI yang ada tetap lulus; tambah MAIN).
  - gm.test: setelah `tandaiEkspor` (lewat `s` konteks uji atau sesi yang dipulihkan), reset SELESAI → 200.
- [ ] **Step 2:** `npm test -w server` → FAIL.
- [ ] **Step 3:** Implementasi. `stateGm` mengisi `ekspor: s.ekspor` (null tanpa sesi). Di `mulai-uji.mjs`, tambahkan perintah `ekspor` (POST `/api/gm/ekspor`, cetak folder) dan jelaskan di bantuan bahwa `reset` setelah `akhiri` butuh `ekspor` dulu.
- [ ] **Step 4:** `npm test` → PASS (perbarui tes lain yang mereset sesi SELESAI tanpa ekspor, bila ada).
- [ ] **Step 5:** Commit `Server: status ekspor di meta sesi; reset sesi selesai menunggu ekspor`.

### Task 3: Data ekspor (murni)

**Files:**
- Create: `server/src/ekspor/data.ts`
- Test: `server/test/eksporData.test.ts`

**Interfaces:**
- Consumes: `uraianJawaban`, `uraianTerbaikBerhuruf` (Task 1); `SesiGame.skenarioLengkap`, `barisPeserta`, `laporan`, `akhirCerita`, `rataKompetensi`, `pembuka` (ada).
- Produces:
```ts
export interface BarisKeputusan { pesan: string; judul: string; jawaban: string; terbaik: string; tanggapan: string | null /* hasil.balasan jawaban peserta */; tepat: boolean; dijawab: boolean; pilihan?: string /* id opsi dipilih, untuk debrief */ }
export interface DataPeserta { tablet: string; nama: string; grup: string | null; laporan: Laporan; akhir: { judul: string; isi: string; dari: string }; keputusan: BarisKeputusan[] }
export interface StatDebrief { pesan: string; judul: string; jenis: Interaksi['jenis']; ditampilkan: number; opsi: { huruf: string; teks: string; persen: number; terbaik: boolean }[]; persenTepat: number }
export interface DataEkspor { sesiId: string; skenario: { id: string; judul: string; perusahaan: string }; tanggal: Date; durasiMenit: number; peserta: DataPeserta[]; rataKelas: Record<Kompetensi, number>; rataPersen: number; grup: { grup: string; jumlah: number; rataPersen: number; kompetensi: Record<Kompetensi, number> }[]; debrief: StatDebrief[] }
export function bangunDataEkspor(sesi: SesiGame, nowMs: number): DataEkspor;
export function teksPdf(s: string): string;           // ganti karakter di luar WinAnsi
export function namaBerkas(s: string): string;        // aman untuk Windows, maks. 80 karakter
export function namaFolderEkspor(tanggal: Date, perusahaan: string): string; // 'YYYY-MM-DD HHmm <perusahaan>' (waktu lokal)
export function berkasLaporan(peserta: DataPeserta[]): Map<string /*tablet*/, string /*nama file*/>; // 'Laporan - <Nama>.pdf', nama kembar → 'Laporan - <Nama> (Tablet 07).pdf'
export function tanggalId(d: Date): string;           // '7 Desember 2026'
```
- `perusahaan` = bagian `judul` skenario sebelum `:` (Ritel → `Sentosa Mart`); tanpa `:` → seluruh judul.
- `tepat` = `hasil?.terbaik === true`. Peserta urut nomor tablet (bukan skor). `grup` null tampil sebagai `(tanpa grup)`.
- Debrief: penyebut `ditampilkan` = jumlah peserta yang laporannya memuat pesan itu; `opsi` hanya untuk jenis pilih/grafik (huruf A, B, C… urut opsi di skenario), kosong untuk jenis lain; `persenTepat` dibulatkan.

- [ ] **Step 1: Tes gagal** (fixture mini, 3 peserta, dua bergrup `A`, satu tanpa grup; satu peserta tidak menjawab apa pun):
  - `peserta.map(p => p.tablet)` urut `['01','02','03']`; peserta tanpa jawaban: semua `jawaban === 'Tidak dijawab'`, `dijawab === false`.
  - `grup` berisi `A` (jumlah 2) dan `(tanpa grup)` (jumlah 1); `rataPersen` cocok dengan rata `laporan.persen`.
  - debrief pesan pilih pertama: jumlah `opsi[].persen` dari yang menjawab sesuai pilihan yang dibuat di tes.
  - `teksPdf('A → B ★ “x” — y − z × 2 … 😀') === 'A -> B * "x" - y - z x 2 ... ?'`; huruf Latin beraksen (`é`) dipertahankan.
  - `namaBerkas('Budi/Ani: "A" ') === 'Budi-Ani- -A-'` (karakter terlarang → `-`, ujung spasi/titik dibuang); string kosong → `'Tanpa nama'`.
  - `namaFolderEkspor(new Date(2026, 11, 7, 9, 30), 'Sentosa Mart') === '2026-12-07 0930 Sentosa Mart'`.
  - `berkasLaporan` dua peserta bernama `Ani` → `Laporan - Ani (Tablet 01).pdf`, `Laporan - Ani (Tablet 02).pdf`.
  - `tanggalId(new Date(2026, 11, 7)) === '7 Desember 2026'`.
- [ ] **Step 2:** `npm test -w server` → FAIL.
- [ ] **Step 3:** Implementasi.
- [ ] **Step 4:** `npm test -w server` → PASS.
- [ ] **Step 5:** Commit `Server: data ekspor (peserta, rata grup, debrief, nama file aman)`.

### Task 4: Penulis PDF, XLSX, dan arsip

**Files:**
- Create: `server/src/ekspor/pdf.ts`, `server/src/ekspor/xlsx.ts`, `server/src/ekspor/arsip.ts`
- Modify: `server/package.json` (dependensi `pdfkit`, `exceljs`; dev `@types/pdfkit`), root `package.json` (hapus `exceljs` dari devDependencies bila hanya server yang memakainya — periksa `scripts/naskah.ts` dulu; bila dipakai di sana, biarkan juga di root)
- Test: `server/test/eksporBerkas.test.ts`

**Interfaces:**
- Consumes: `DataEkspor`, `DataPeserta`, `teksPdf`, `tanggalId` (Task 3).
- Produces:
```ts
export type Logo = { klien?: string; briktru?: string }; // nilai seperti di Map logo server (data URL atau URL http)
export function tulisLaporanPdf(data: DataEkspor, p: DataPeserta, logo: Logo, file: string): Promise<void>;
export function tulisRekapXlsx(data: DataEkspor, file: string): Promise<void>;
export function tulisArsip(data: DataEkspor, file: string): Promise<void>; // JSON indent 2, tanggal ISO
```
- PDF A4, 2 halaman tepat (`autoFirstPage` + satu `addPage`; teks panjang dipotong/diperkecil agar tidak meluber ke halaman 3):
  - Hal. 1: logo kiri-kanan (data URL `image/png` atau `image/jpeg` → gambar; lainnya → teks "Briktru" / `perusahaan`), judul "Laporan Hasil Simulasi", nama, grup, tanggal (`tanggalId`), skenario, bintang (digambar sebagai bentuk, bukan karakter), skor `skor/skorMaks (persen%)`, grafik batang horizontal 4 kompetensi (`NAMA_KOMPETENSI`) peserta vs penanda rata kelas, Kepercayaan Pimpinan, judul + isi akhir cerita. Tidak ada peringkat.
  - Hal. 2: "Pembahasan keputusan" + "N dari M keputusan sudah tepat.": per keputusan: nomor berwarna, judul, status TEPAT / BELUM TEPAT / TIDAK DIJAWAB, "Jawabanmu", "Jawaban terbaik" (hanya bila belum tepat), "Tanggapan" (bila ada). Kaki halaman "Halaman n dari 2" ditulis dengan `margins.bottom = 0` dulu (tanpa itu pdfkit membuat halaman kosong). Tata letak acuan: contoh yang disetujui pemilik, `docs/superpowers/contoh/m5-mock-laporan.mts` (skrip sekali pakai; salin ukuran, warna, dan posisinya).
  - Semua teks lewat `teksPdf`. Warna dari palet desktop kantor (`web/src/desktop.css`).
- XLSX sheet (nama persis): `Peserta`, `Jawaban per keputusan`, `Rata-rata per grup`, `Debrief`. Baris judul tebal + freeze baris 1. Kolom `Peserta`: Tablet, Nama, Grup, Skor, Skor maks, Persen, Bintang, 4 nama kompetensi (%), Kepercayaan, Akhir. `Jawaban per keputusan`: Tablet, Nama, lalu per keputusan dua kolom `<judul>` (uraian jawaban) dan `<judul> ✓` (Ya/Tidak). `Debrief`: Keputusan, Jenis, Ditampilkan, A, B, C, D (persen, kosong bila tak ada), % tepat.

- [ ] **Step 1: Tes gagal** (data dari Task 3 dengan fixture mini, folder `mkdtempSync`):
  - PDF: file diawali `%PDF`; jumlah halaman 2 (hitung `/Type /Page\b` yang bukan `/Pages`); berhasil untuk: tanpa logo, logo PNG data URL 1×1, logo SVG data URL, logo `http://…`, data URL rusak, nama `Ani 😀 → Budi`.
  - XLSX: dibaca ulang dengan exceljs → nama sheet persis empat di atas; `Peserta` baris 2 kolom Nama = nama peserta `01`; jumlah baris data = jumlah peserta.
  - Arsip: `JSON.parse` → `peserta.length` dan `skenario.id` cocok; tidak ada kunci `email`.
- [ ] **Step 2:** `npm install pdfkit exceljs -w server && npm install -D @types/pdfkit -w server`, lalu `npm test -w server` → FAIL (modul belum ada).
- [ ] **Step 3:** Implementasi.
- [ ] **Step 4:** `npm test -w server` → PASS; buka satu PDF hasil tes (simpan contoh ke scratchpad, render ke PNG dengan Playwright/Chromium) dan periksa tata letak 2 halaman.
- [ ] **Step 5:** Commit `Server: laporan PDF peserta, rekap kelas XLSX, arsip JSON`.

### Task 5: Perintah ekspor (hub, HTTP, folder Dokumen)

**Files:**
- Create: `server/src/ekspor/ekspor.ts`
- Modify: `server/src/gm.ts` (`KonteksGame` + `logo`, `dirEkspor`), `server/src/app.ts` (Map logo pindah ke `ctx.logo`; `OpsiApp.dirEkspor?`; rute `POST /api/gm/ekspor`), `server/src/hub.ts` (op `ekspor` async), `server/src/main.ts` (default folder)
- Test: `server/test/gm.test.ts`, `server/test/gm-ws.test.ts`, `server/test/ekspor.test.ts`

**Interfaces:**
- Consumes: Task 2 (`tandaiEkspor`, `InfoEkspor`, kode galat), Task 3 (`bangunDataEkspor`, `namaFolderEkspor`, `berkasLaporan`), Task 4 (penulis).
- Produces:
  - `KonteksGame.logo: Map<JenisLogo, string>`; `KonteksGame.dirEkspor: string`.
  - `eksporSesi(ctx: KonteksGame): Promise<InfoEkspor>` — menolak `TANPA_SESI` / `BELUM_SELESAI` ('Ekspor tersedia setelah sesi selesai.'); membuat `<dirEkspor>/<namaFolderEkspor>` (bila ada: ` (2)`, ` (3)`…); menulis semua PDF, `Rekap kelas.xlsx`, `arsip.json`; lalu `tandaiEkspor({ folder, pada, jumlah })`. Galat tulis → `GameError('EKSPOR_GAGAL', 'Ekspor gagal: folder tidak bisa ditulis (<folder>).')`, meta tidak ditandai.
  - `dirEksporBawaan(): string` di `ekspor.ts` = `join(homedir(), 'Documents', 'Briktru Ekspor')` bila `~/Documents` ada, selain itu `join(homedir(), 'Briktru Ekspor')`. `main.ts` memakainya (bisa ditimpa env `EKSPOR_DIR`).
  - Hub: `{ type: 'gm', perintah: { op: 'ekspor' } }` → bila ekspor lain sedang berjalan, `hasilGm` gagal `EKSPOR_BERJALAN` ('Ekspor sedang berjalan.'); selain itu `await eksporSesi`, kirim `{ type: 'hasilGm', ok: true }`, lalu siarkan (StateGm membawa `ekspor`). `jalankan()` sinkron tidak berubah.
  - HTTP `POST /api/gm/ekspor` (ber-PIN lewat preHandler yang ada) → 200 `InfoEkspor`; galat → 409 untuk kode konflik, 400 lainnya.

- [ ] **Step 1: Tes gagal**
  - HTTP: sesi → 2 peserta (lewat WS helper yang ada) → mulai → akhiri → ekspor 200, `jumlah === 4`, file `Laporan - Peserta 1.pdf`, `Rekap kelas.xlsx`, `arsip.json` ada di `folder`, `folder` di bawah `dirEkspor` uji; lalu reset 200.
  - Ekspor saat LOBI → 409 `BELUM_SELESAI`; tanpa sesi → 400/409 `TANPA_SESI` (ikuti pemetaan yang ada).
  - Ekspor dua kali di menit yang sama → folder kedua berakhiran ` (2)`.
  - `dirEkspor` berupa file biasa (tidak bisa jadi folder) → 400 `EKSPOR_GAGAL`; reset tetap 409 `BELUM_EKSPOR`.
  - WS: dua perintah `ekspor` dikirim berurutan tanpa menunggu → satu ok, satu `EKSPOR_BERJALAN`; state GM berikutnya memuat `ekspor.folder`.
  - Logo: `POST /api/logo` lalu ekspor → tetap berhasil (logo dibaca dari `ctx.logo`).
- [ ] **Step 2:** `npm test -w server` → FAIL.
- [ ] **Step 3:** Implementasi; uji `buildApp` di `server/test/wsHelpers.ts` dan `scripts/uji-tablet.mjs` memberi `dirEkspor` folder sementara.
- [ ] **Step 4:** `npm test` dan `npm run typecheck` → PASS.
- [ ] **Step 5:** Commit `Server: perintah ekspor ke folder Dokumen Laptop Server`.

### Task 6: Konsol GM, uji e2e, dokumen

**Files:**
- Modify: `web/src/gm/Kendali.tsx` (dan `Gm.tsx` bila perlu meneruskan state), gaya konsol di CSS GM yang ada, `scripts/uji-tablet.mjs`, `README.md`, `CLAUDE.md`
- Test: `scripts/uji-tablet.mjs` (e2e), `npm run typecheck`

**Interfaces:**
- Consumes: `StateGm.ekspor`, perintah `{ op: 'ekspor' }` (Task 2, 5).

- [ ] **Step 1: Uji e2e gagal** — di `uji-tablet.mjs` setelah "Ya, akhiri": tombol `Reset sesi` disabled; klik `Ekspor hasil`; tunggu teks folder (`.gm-ekspor` memuat `Briktru Ekspor` atau path uji dan `file`); tombol `Reset sesi` aktif; foto `12-gm-ekspor`. Periksa juga di disk: jumlah PDF = jumlah peserta bot. Jalankan `npm run build && node scripts/uji-tablet.mjs` → FAIL.
- [ ] **Step 2:** Implementasi di `Kendali.tsx` saat `state.status === 'SELESAI'`: kartu "Ekspor hasil" dengan tombol `Ekspor hasil` (label `Ekspor ulang` bila sudah), status "Menyimpan…" selama menunggu, lalu "Tersimpan di <folder> (<jumlah> file, <jam>)". Reset: `disabled` bila SELESAI dan `!state.ekspor`, dengan keterangan "Ekspor hasil dulu sebelum menghapus sesi."; teks `tanya` Reset diganti: SELESAI → "Hapus sesi ini dari server? Hasil sudah diekspor ke <folder>."; lainnya → "Hapus sesi ini? Hasil peserta akan hilang." (juga di `Persiapan.tsx`).
- [ ] **Step 3:** `npm run typecheck`, `npm test`, `npm run build && node scripts/uji-tablet.mjs` → semua PASS. Lihat foto `12-gm-ekspor` pada 1024×768.
- [ ] **Step 4:** README: bagian "Ekspor hasil" (lokasi folder, isi file, Reset setelah ekspor, `EKSPOR_DIR`). CLAUDE.md: Status M5 selesai + peta kode `server/src/ekspor/`; "Berikutnya: M6".
- [ ] **Step 5:** Commit `Konsol GM: ekspor hasil sebelum reset; dokumen M5`.
