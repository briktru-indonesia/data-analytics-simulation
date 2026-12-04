# M2 Skenario Ritel + M3 Tablet Peserta: Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Skenario Ritel (Sentosa Mart) tersedia sebagai file permainan, dan satu kelas bisa memainkannya penuh di tablet: gabung dari tombol Kiosk, lobi, kotak masuk + chat, empat jenis interaksi, skor live, email penutup, dan laporan kompetensi.

**Architecture:** Mengikuti Team Trading. Server Fastify menambah hub WebSocket (`/ws`): tablet mengirim `halo` (parameter Kiosk), `baca`, `jawab`; server mengirim `state` per tablet segera setelah aksi dan setiap 2 detik. Tampilan React + Vite di workspace baru `web/`, dibundel ke `web/dist` dan dilayani server (tanpa CDN). Konsol GM baru dibuat di M4; untuk M3 tersedia rute HTTP GM ber-PIN dan skrip `mulai-uji` supaya kelas uji bisa dijalankan.

**Tech Stack:** Node 22, TypeScript, Fastify 5 + `@fastify/websocket` + `@fastify/static`, React 18 + Vite 5, `node:test`, Playwright (sudah terpasang di environment cloud; hanya untuk uji ujung-ke-ujung manual).

**Spec:** `docs/superpowers/specs/2026-12-03-briktru-play-data-analytics-design.md` (§6.4 server, §6.5 tablet, §7 format, §8 skor). Isi skenario: `docs/storyboard/01_Ritel_Sentosa_Mart.md` (sudah disetujui pemilik, 4 Des 2026).

## Global Constraints

- Semua teks UI dan pesan error dalam Bahasa Indonesia.
- Tanpa internet saat bermain: tidak ada CDN, font online, atau API eksternal; grafik digambar sendiri sebagai SVG.
- Port 3001. Klien dikenali dari `{TABLET}`, bukan IP. Nama dari `{NAMA_LENGKAP}` (cadangan `{NAMA_DEPAN}`). Jangan simpan `{EMAIL}`.
- Maksimal 28 peserta; tablet ke-29 mendapat "Kelas sudah penuh (28 peserta). Hubungi trainer."
- Semua perubahan state lewat `Sesi.act()` (lewat `SesiGame`). Kunci jawaban tidak pernah dikirim ke tablet sebelum dijawab.
- Tanpa batas waktu per pesan (keputusan pemilik 4 Des): skenario Ritel tidak memakai `batasMenit`. Satu-satunya batas adalah timer 30 menit.
- Skor: terbaik +3, cukup +1, keliru 0. Kepercayaan mulai 50, batas 0–100. Bintang dan akhir cerita sesuai spec §8.
- PIN GM: env `GM_PIN`, bawaan `2468` (sama dengan Team Trading), dikirim di header `x-pin`.
- Skrip dan perintah harus jalan di Windows (`start.bat`, `fileURLToPath`, glob tes dalam tanda kutip ganda).
- Inti `packages/core` tidak diubah dalam rencana ini.
- `npm test` dan `npm run typecheck` selalu lulus. Setiap commit diakhiri baris atribusi yang diberikan sesi.

## Review Focus

1. **Pesan bocor saat LOBI.** Sebelum trainer menekan Mulai, timer berada di detik 0, sehingga pesan menit 0 terlihat "sudah muncul". Tablet harus menerima `pesan: []` sampai status MAIN. Tes: Task 3.
2. **Tablet dibuka ulang di tengah permainan** (Chrome tertutup, tablet mati). `halo` ulang dengan nomor tablet yang sama harus memulihkan pesan, jawaban, dan skor yang sama, tanpa menambah peserta. Tes: Task 3.
3. **Jawaban dobel** (ketuk dua kali, atau sinyal lemah lalu mengirim ulang). Jawaban kedua untuk pesan yang sama harus ditolak dengan pesan Indonesia, dan skor tidak berubah. Tes: Task 3.
4. **Waktu habis saat peserta sedang mengisi.** Jawaban yang tiba setelah waktu habis ditolak ("Waktu permainan sudah habis."), tablet pindah ke layar akhir, dan laporan hanya dikirim saat SELESAI. Tes: Task 3.
5. **Halaman dibuka tanpa parameter Kiosk** (mis. trainer mengetik alamat di browser). Tampilkan "Buka Data Analytics dari tombol Kiosk di tablet." alih-alih layar kosong. Tes: Task 3 (server) dan Task 9 (Playwright).

---

### Task 1: Mesin: tanda `penting` dan bentuk data grafik

**Files:**
- Modify: `engine/src/types.ts`, `engine/src/permainan.ts`, `engine/src/cek.ts`
- Modify: `skenario/README.md`, `engine/test/fixture/mini/skenario.yaml`
- Test: `engine/test/cek.test.ts`, `engine/test/permainan.test.ts`

**Interfaces:**
- Produces (`engine/src/types.ts`):
  ```ts
  // Pesan: tambah
  penting?: boolean;
  // Bentuk data per tipe grafik (dipakai cek dan penggambar SVG di web/)
  export interface DataSeri { label: string[]; seri: { nama: string; nilai: number[] }[] }   // garis, batang, batangH
  export interface DataPie { label: string[]; nilai: number[] }                               // pie
  export interface DataKartu { nilai: string; keterangan?: string }                            // kartu
  export interface DataTabel { kolom: string[]; baris: (string | number)[][] }                 // tabel
  export interface OpsiGrafik {
    sumbuMulai?: number;      // nilai awal sumbu Y (untuk menunjukkan sumbu terpotong)
    tumpuk?: boolean;         // batang bertumpuk
    sorot?: string;           // nama seri yang diberi warna tegas, seri lain abu-abu
    labelUjung?: boolean;     // label seri di ujung garis, tanpa legenda
    labelNilai?: boolean;     // label angka di setiap titik/batang
    satuan?: string;          // mis. "Rp M"
  }
  ```
  `SpekGrafik.opsi` bertipe `OpsiGrafik`. Tipe `histogram`, `pareto`, `peta`, `sebar` tetap ada di union tetapi belum digambar (tidak dipakai Ritel).
- Produces (`engine/src/permainan.ts`): `PesanTampil.penting?: boolean` (diteruskan apa adanya).

- [ ] **Step 1: Tes gagal**
  - `cek.test.ts` › `"grafik pilihan dengan data tidak sesuai tipe ditolak"`: pada salinan fixture mini, ubah `grafik.data` pilihan A p3 menjadi `[1, 2, 3]` (tipe `garis`) → `cekSkenario` memuat pesan yang mengandung `"Pesan p3"` dan `"data grafik"`.
  - `cek.test.ts` › `"grafik lampiran diperiksa juga"`: lampiran `jenis: grafik` bertipe `pie` dengan `label` 3 dan `nilai` 2 → masalah mengandung `"jumlah label dan nilai"`.
  - `cek.test.ts` › `"tipe grafik yang belum bisa digambar ditolak"`: `tipe: peta` → masalah mengandung `"belum bisa digambar"`.
  - `permainan.test.ts` › `"tanda penting diteruskan ke tampilan"`: pesan fixture dengan `penting: true` → `tampilan().pesan` item itu `penting === true`; pesan lain tidak punya properti `penting`.
- [ ] **Step 2: Jalankan** `npm test -w engine` → keempat tes GAGAL.
- [ ] **Step 3: Implementasi.** Tambah `cekGrafik(spek: SpekGrafik, di: string): string[]` di `cek.ts`, dipanggil untuk setiap `pilihan.grafik` dan setiap lampiran `jenis: grafik`. Aturan: tipe harus salah satu dari `garis | batang | batangH | pie | kartu | tabel`; untuk seri, setiap `seri[i].nilai.length === label.length` dan semua nilai angka berhingga; untuk pie, `label.length === nilai.length` dan nilai ≥ 0; untuk tabel, setiap baris sepanjang `kolom`. Pesan masalah dalam Bahasa Indonesia, diawali `${di}: data grafik ...`. Perbarui fixture mini supaya semua grafik memakai bentuk baru (fixture harus tetap lulus `cekSkenario`).
- [ ] **Step 4: Perbarui `skenario/README.md`:** bagian "Bentuk data grafik" (contoh YAML untuk garis, batangH dengan `sorot`, pie, tabel, kartu, dan daftar `opsi`), contoh `penting: true`. Hapus `batasMenit`/`lewatBatas` dari contoh `b1` dan tambahkan catatan "Batas waktu per pesan didukung mesin tetapi tidak dipakai di skenario Briktru (keputusan pemilik, 4 Des 2026)". Ubah contoh `hasilDuaTeratas` menjadi `{ MI: 1 }` (cukup = +1).
- [ ] **Step 5: Jalankan** `npm test && npm run typecheck` → lulus.
- [ ] **Step 6: Commit** `feat(mesin): tanda penting dan pemeriksaan bentuk data grafik`.

---

### Task 2: Skenario Ritel sebagai file

**Files:**
- Create: `skenario/ritel/skenario.yaml`, `skenario/ritel/data/penjualan_q3.csv`, `skenario/ritel/data/ringkasan_wilayah.csv`, `skenario/ritel/data/promo_b2g1.csv`
- Test: `engine/test/ritel.test.ts`

**Interfaces:**
- Consumes: `muatSkenario`, `cekSkenario`, `Permainan`, `keputusanUtama`, `poinMaks` (mesin yang ada).
- Produces: skenario id `ritel`, dimuat lewat `muatSkenarioDariFolder(dirSkenario, 'ritel')`. Id pesan `k1`…`k10`, penutup tidak berupa pesan (memakai `akhir`). Id tokoh: `ratna`, `dimas`, `sari`, `hendra`, `ayu`, `gunawan`, `bonar`.

Isi mengikuti `docs/storyboard/01_Ritel_Sentosa_Mart.md` kata demi kata (teks pesan, pilihan, skor, kepercayaan, balasan, akhir, debrief). Keputusan penerjemahan yang harus diikuti:
- K1–K10 sesuai storyboard: `menit` 0, 2, 5, 8, 11, 14, 16, 19, 22, 25. `kanal: chat` untuk K3, K5, K8. Tidak ada `batasMenit`. K10 `penting: true`.
- Jenis interaksi: K2 `tandai` (lampiran `penjualan`), K3 `angka` (`benar: 4.3`, `toleransi: 0.2`, `hitung: { lampiran: wilayah, rumus: persenTurun, dari: [4, q2], ke: [4, q3_koreksi] }`), K6 dan K9 `grafik` (setiap pilihan membawa `grafik`), K7 `pilih` dengan grafik pratinjau pada pilihan A (`sorot: Jawa Barat`, `labelUjung: true`) dan C (`labelNilai: true`), K1/K4/K5/K8/K10 `pilih`. K8 melampirkan grafik `draf_total` (batang Q2 vs Q3, `sumbuMulai: 45`, `satuan: Rp M`).
- Lampiran: `penjualan` (tabel dari `penjualan_q3.csv`), `wilayah` (tabel dari `ringkasan_wilayah.csv`), `promo` (tabel dari `promo_b2g1.csv`), `mingguan` (grafik garis 13 minggu × 4 wilayah), `draf_total` (grafik batang).
- Penutup storyboard "menit 29" = `akhir` dengan `dari: bonar`.

Data yang dipatok (penulis mengisi baris lain bebas, asal lolos tes di bawah):
- `penjualan_q3.csv` kolom `gerai,wilayah,juli,agustus,september` (Rp juta), 20 baris. Tepat 3 gerai bernilai `0` di `september`, dan tepat 2 baris yang persis sama dengan baris lain (duplikat). `barisBenar` K2 = indeks ketiga gerai nol + indeks kemunculan kedua tiap duplikat (5 baris).
- `ringkasan_wilayah.csv` kolom `wilayah,q2,q3_dasbor,q3_koreksi` (Rp miliar), baris: Jawa Barat, Jawa Tengah, DKI Jakarta, Banten, Total. Total = 49.2 / 45.3 / 47.1; setiap kolom Total = jumlah keempat wilayah (±0,05). Penurunan Jawa Barat (q2 − q3_koreksi) = 1.6 (1,4 dari 6 gerai flyover + 0,2 gerai Jabar lain); wilayah lain bersama-sama turun 0.5.
- `promo_b2g1.csv` kolom `kelompok,jumlah_gerai,sebelum_promo,selama_promo` (Rp juta/bulan): `Gerai promo,30,148,152` dan `Gerai lain,90,133,132`.
- Grafik `mingguan`: Jawa Barat turun mulai minggu ke-7; tiga wilayah lain naik-turun dalam ±3%.

- [ ] **Step 1: Tes gagal** `engine/test/ritel.test.ts` (muat dari `../../skenario/ritel` dengan `fileURLToPath`):
  - `"ritel lulus pemeriksaan"`: `cekSkenario(s)` → `[]`.
  - `"10 keputusan, durasi 30, tanpa batas waktu"`: `keputusanUtama(s).length === 10`, `s.durasiMenit === 30`, tidak ada pesan dengan `batasMenit`.
  - `"kompetensi utama RD2 KV2 ID3 MI3 dan poin maksimum 32"`: hitung kompetensi berpoin 3 pada pilihan terbaik tiap keputusan → `{RD:2, KV:2, ID:3, MI:3}`; total poin maksimum = 32 (RD 6, KV 6, ID 10, MI 10).
  - `"angka data konsisten"`: Total wilayah = jumlah keempat wilayah per kolom; persen turun Total q2→q3_koreksi dibulatkan 1 desimal = 4.3; tepat 3 gerai `september == 0`; tepat 2 baris duplikat.
  - `"main terbaik → hebat, bintang 5"`: jawab setiap keputusan dengan jawaban terbaik (pilihan terbaik; angka 4.3; `barisBenar`) pada detik munculnya → `laporan().akhir === 'hebat'`, `persen === 100`, `bintang === 5`.
  - `"main terburuk → perluBelajar"`: jawab setiap keputusan dengan pilihan berpoin 0 (tandai: satu baris yang tidak bermasalah; angka: 8) → `akhir === 'perluBelajar'`, kepercayaan ≥ 0.
- [ ] **Step 2: Jalankan** `npm test -w engine` → tes ritel GAGAL (folder belum ada).
- [ ] **Step 3: Tulis keempat file skenario** sesuai keputusan di atas.
- [ ] **Step 4: Jalankan** `npm test` → lulus, dan `npm run cek-skenario` tidak melaporkan masalah untuk `ritel`.
- [ ] **Step 5: Commit** `feat(skenario): Ritel Sentosa Mart sebagai file permainan`.

---

### Task 3: Server: hub WebSocket tablet + rute GM ber-PIN

**Files:**
- Create: `server/src/hub.ts`, `server/src/stateTablet.ts`
- Modify: `server/src/sesiGame.ts`, `server/src/app.ts`, `server/src/main.ts`, `server/package.json` (tambah `@fastify/websocket`, `@fastify/static`; dev `ws`, `@types/ws`)
- Test: `server/test/hub.test.ts`, `server/test/gm.test.ts`, `server/test/wsHelpers.ts`

**Interfaces:**
- Consumes: `SesiGame` (yang ada), `bacaParamKiosk` dari `@briktru-play/core/server`.
- Produces — tambahan di `SesiGame`:
  ```ts
  pembuka(): { judul: string; industri: string; cerita: string; peran: string; tokoh: Tokoh[] }
  pemainAda(tablet: string): boolean
  namaPemain(tablet: string): string
  statusTimer(nowMs?: number): StatusTimer          // 'belum' | 'jalan' | 'jeda' | 'habis'
  akhirCerita(tablet: string, nowMs?: number): { jenis: JenisAkhir; dari: Tokoh; judul: string; isi: string }
  ```
  (Teks dikirim sebagai string Bahasa Indonesia, `Teks.id`.)
- Produces — `server/src/stateTablet.ts`:
  ```ts
  export interface StateTablet {
    status: 'TANPA_SESI' | StatusSesi;
    timer: { status: StatusTimer; sisaDetik: number; durasiDetik: number } | null;
    pemain: { tablet: string; nama: string } | null;
    pembuka: ReturnType<SesiGame['pembuka']> | null;
    tampilan: TampilanPemain | null;     // pesan [] selama LOBI
    akhir: ReturnType<SesiGame['akhirCerita']> | null;   // hanya SELESAI
    laporan: Laporan | null;             // hanya SELESAI
  }
  export function stateTablet(sesi: SesiGame | null, tablet: string | null, nowMs?: number): StateTablet
  ```
- Produces — protokol `/ws` (JSON):
  - Klien → server: `{ type: 'halo', peran: 'tablet', kiosk: Record<string, string> }`, `{ type: 'baca', pesan: string }`, `{ type: 'jawab', pesan: string, jawaban: Jawaban }`.
  - Server → klien: `{ type: 'state', state: StateTablet }`, `{ type: 'hasil', pesan: string, ok: true, hasil: HasilJawab }`, `{ type: 'hasil', pesan: string, ok: false, error: { kode: string; pesan: string } }`, `{ type: 'error', error: { kode: string; pesan: string } }`.
  - Server mengirim `state` ke setiap tablet segera setelah aksinya, setelah setiap perintah timer, dan setiap `INTERVAL_SIARAN_MS = 2000`.
  - Bila `halo` datang saat belum ada sesi: kirim `state` berstatus `TANPA_SESI`; tablet itu didaftarkan otomatis saat sesi dibuat (hub menyimpan parameter Kiosk per koneksi).
- Produces — rute GM (header `x-pin`, salah → 403 `{ kode: 'PIN', pesan: 'PIN salah.' }`):
  - `POST /api/gm/sesi` body `{ skenario: string }` → 200 `ringkasan()`; 409 `SESI_AKTIF` "Masih ada sesi yang berjalan. Reset dulu sebelum membuat sesi baru." bila sesi ada dan statusnya bukan LOBI.
  - `POST /api/gm/timer` body `OpTimer` → 200 `ringkasan()`; 400 bila belum ada sesi.
  - `POST /api/gm/reset` → menutup sesi (`close()`), lalu menghapus foldernya lewat `store`, `ctx.sesi = null`, menyiarkan `TANPA_SESI`. (Pemeriksaan "sudah diekspor" ditambahkan di M5.)
- `buildApp(opsi)` menambah `opsi.gmPin?: string` (bawaan `process.env.GM_PIN || '2468'`), `opsi.webDir?: string`, `opsi.jam?: () => number` (bawaan `Date.now`; semua waktu di hub dan rute GM lewat `jam()`, supaya tes dan uji ujung-ke-ujung bisa memajukan waktu), dan mengembalikan app yang memiliki `app.hub` untuk tes. `main.ts` memberi `webDir = <root>/web/dist` dan menghentikan interval siaran saat app ditutup (`onClose`).

- [ ] **Step 1: Tes gagal** (`wsHelpers.ts`: `app.listen({ port: 0 })`, klien `ws` dengan antrean pesan dan `tunggu(type)`; meniru `../team-trading-game/server/test/wsHelpers.ts` boleh). Pakai fixture mini (`engine/test/fixture`) sebagai `dirSkenario` dan `opsi.jam` palsu yang bisa dimajukan.
  - `hub.test.ts` › `"halo tanpa sesi → TANPA_SESI"`.
  - `"halo saat LOBI → terdaftar, pembuka terkirim, pesan kosong"`: `state.status === 'LOBI'`, `state.pembuka.tokoh.length > 0`, `state.tampilan.pesan.length === 0`. *(Review Focus 1)*
  - `"setelah mulai, pesan menit 0 muncul dan tidak memuat kunci"`: JSON `state` tidak mengandung `"hasil"`, `"barisBenar"`, `"urutanBenar"`, `"toleransi"`, `"benar"` untuk pesan yang belum dijawab.
  - `"jawab → hasil ok lalu state berskor"`; `"jawab kedua untuk pesan sama ditolak, skor tetap"`. *(Review Focus 3)*
  - `"halo ulang tablet yang sama memulihkan jawaban dan skor, peserta tetap 1"`. *(Review Focus 2)*
  - `"tablet ke-29 mendapat error PENUH"`: daftarkan 28 tablet, tablet ke-29 menerima `{ type: 'error', error.kode: 'PENUH' }` dengan pesan "Kelas sudah penuh (28 peserta). Hubungi trainer.".
  - `"halo tanpa nomor tablet → error TANPA_TABLET"` dengan pesan "Buka Data Analytics dari tombol Kiosk di tablet.". *(Review Focus 5)*
  - `"peserta terlambat bisa bergabung saat MAIN dan menjawab"`.
  - `"setelah akhiri: jawab ditolak WAKTU_HABIS, state berisi akhir + laporan"`; dan `"laporan null selama MAIN"`. *(Review Focus 4)*
  - `"tablet yang halo sebelum sesi dibuat otomatis terdaftar saat sesi dibuat"`.
  - `gm.test.ts` › `"PIN salah → 403"`, `"buat sesi, mulai, jeda, lanjut, akhiri"`, `"buat sesi saat MAIN → 409 SESI_AKTIF"`, `"reset menutup sesi dan menghapus foldernya"` (folder tidak ada lagi; `/api/status` `sesi: null`).
- [ ] **Step 2: Jalankan** `npm test -w server` → tes baru GAGAL.
- [ ] **Step 3: Implementasi** `stateTablet()` (fungsi murni dari `SesiGame` + jam), `Hub` (`attach(socket)`, `siarkan()`, `mulaiInterval()`, `berhenti()`), rute GM, dan registrasi `@fastify/websocket` + `@fastify/static` (hanya bila `webDir` ada; `GET /` mengirim `index.html` dengan `cache-control: no-cache`, atau teks "Tampilan belum dibangun. Tutup jendela ini lalu jalankan start.bat." bila belum ada). Error `GameError`/`StoreError` diteruskan dengan `kode` dan `pesan` aslinya.
- [ ] **Step 4: Jalankan** `npm test && npm run typecheck` → lulus.
- [ ] **Step 5: Commit** `feat(server): hub WebSocket tablet dan rute GM ber-PIN`.

---

### Task 4: Tampilan: kerangka web, koneksi, layar gabung & lobi

**Files:**
- Create: `web/package.json` (`@data-analytics/web`; dependensi mengikuti `../team-trading-game/web/package.json`), `web/tsconfig.json`, `web/vite.config.ts`, `web/index.html`, `web/src/main.tsx`, `web/src/gaya.css`, `web/src/server.ts`, `web/src/format.ts`, `web/src/Tablet.tsx`, `web/src/layar/Lobi.tsx`, `web/src/layar/Pesan.tsx` (layar galat)
- Modify: `package.json` root (workspace `web`, skrip `build`, `test` dan `typecheck` ikut `web`)
- Test: `web/test/format.test.ts`

**Interfaces:**
- Consumes: protokol `/ws` dan `StateTablet` dari Task 3 (impor tipe dari `../../server/src/stateTablet.ts` dengan `import type`).
- Produces:
  ```ts
  // web/src/format.ts
  export function mmss(detik: number): string               // 1805 → "30:05", -3 → "00:00"
  export function sisaSekarang(t: StateTablet['timer'], diterimaMs: number, nowMs: number): number   // turun hanya saat status 'jalan'
  export function paramKiosk(search: string, hash: string): Record<string, string>   // gabung query + hash (logo)
  // web/src/server.ts
  export function useServer(kiosk: Record<string, string>): {
    state: StateTablet | null; tersambung: boolean; galat: { kode: string; pesan: string } | null;
    kirim(msg: { type: 'baca'; pesan: string } | { type: 'jawab'; pesan: string; jawaban: Jawaban }): void;
    hasilTerakhir: { pesan: string; ok: boolean; hasil?: HasilJawab; error?: { kode: string; pesan: string } } | null;
  }
  ```
  `useServer` menyambung ulang otomatis (jeda 1, 2, 4 … maks 10 detik) dan mengirim `halo` ulang setiap tersambung.
- Gaya: variabel warna `:root` disalin dari `../team-trading-game/web/src/gaya.css` (Briktru Play! satu keluarga), font sistem, tombol ≥ 52 px. Tata letak untuk tablet 11 inci lanskap.

- [ ] **Step 1: Tes gagal** `format.test.ts`: `mmss(1805) === '30:05'`, `mmss(0) === '00:00'`, `mmss(-3) === '00:00'`; `sisaSekarang({status:'jalan', sisaDetik:100, durasiDetik:1800}, 0, 5000) === 95`; status `'jeda'` → tetap 100; `paramKiosk('?tablet=7&nama_lengkap=Ani%20Lestari', '#logo_klien=x')` → `{ tablet: '7', nama_lengkap: 'Ani Lestari', logo_klien: 'x' }`.
- [ ] **Step 2: Jalankan** `npm test -w web` → GAGAL.
- [ ] **Step 3: Implementasi.** `Tablet.tsx` memilih layar dari `state.status`: tanpa koneksi → "Menyambungkan…"; `galat` (TANPA_TABLET, PENUH) → layar `Pesan` dengan teks galat; `TANPA_SESI` → "Halo, {nama}! Trainer belum menyiapkan permainan."; `LOBI` → `Lobi` (judul skenario, cerita, peran, kartu tokoh, "Menunggu trainer memulai…"); `MAIN` → placeholder untuk Task 5; `SELESAI` → placeholder untuk Task 8. Titik koneksi di pojok seperti Team Trading.
- [ ] **Step 4: Jalankan** `npm test && npm run typecheck && npm run build` → lulus, `web/dist/index.html` ada.
- [ ] **Step 5: Commit** `feat(web): kerangka tablet, koneksi, layar gabung dan lobi`.

---

### Task 5: Kotak masuk, isi pesan, lampiran tabel & grafik SVG

**Files:**
- Create: `web/src/grafik/skala.ts`, `web/src/grafik/Grafik.tsx`, `web/src/layar/Main.tsx`, `web/src/layar/KotakMasuk.tsx`, `web/src/layar/BukaPesan.tsx`, `web/src/layar/Lampiran.tsx`
- Test: `web/test/skala.test.ts`

**Interfaces:**
- Consumes: `SpekGrafik`, `OpsiGrafik`, `DataSeri`, `DataPie`, `DataKartu`, `DataTabel` (Task 1), `PesanTampil` (mesin).
- Produces:
  ```ts
  // web/src/grafik/skala.ts (murni, teruji)
  export function rentangSumbu(nilai: number[], sumbuMulai?: number): { min: number; maks: number; centang: number[] }  // min = sumbuMulai ?? min(0, terkecil); 4–6 centang "rapi" (1/2/5 × 10^n)
  export function sudutPie(nilai: number[]): { mulai: number; akhir: number }[]   // radian, total 2π
  export function warnaSeri(nama: string[], sorot?: string): string[]              // sorot → warna utama, lainnya abu-abu; tanpa sorot → palet 6 warna yang bisa dibedakan
  // web/src/grafik/Grafik.tsx
  export function Grafik(p: { spek: SpekGrafik; kecil?: boolean }): JSX.Element  // SVG; `kecil` untuk pratinjau di kartu pilihan
  ```
  `BukaPesan` menerima `onBaca(pesan)` dan memanggilnya sekali saat pesan berstatus `baru` dibuka.
- Tampilan: header tetap (Task 7 mengisinya) + dua kolom: daftar pesan (pengirim, jabatan, judul, potongan isi, waktu relatif "3 mnt lalu", label **Baru** / *menunggu* / ✓ dijawab, ikon 📎 bila ada lampiran, label **PENTING** bila `penting`) dan isi pesan terbuka (pengirim, isi, lampiran yang bisa diketuk untuk diperbesar, lalu area interaksi dari Task 6). Pesan chat tidak muncul di kotak masuk utama; muncul di tab "Percakapan" (Task 7).

- [ ] **Step 1: Tes gagal** `skala.test.ts`: `rentangSumbu([45.3, 49.2])` → `min === 0`; `rentangSumbu([45.3, 49.2], 45)` → `min === 45`; semua centang di dalam `[min, maks]` dan `maks ≥ 49.2`; `sudutPie([1,1,2])` → sudut akhir terakhir = 2π (±1e-9) dan irisan ketiga = π; `warnaSeri(['A','B'], 'B')[0]` adalah abu-abu dan `[1]` warna utama.
- [ ] **Step 2: Jalankan** `npm test -w web` → GAGAL.
- [ ] **Step 3: Implementasi** fungsi skala, komponen `Grafik` untuk `garis`, `batang` (termasuk `tumpuk`), `batangH`, `pie`, `kartu`, `tabel`, menghormati `sumbuMulai`, `sorot`, `labelUjung`, `labelNilai`, `satuan`; kotak masuk dan pembuka pesan. Lampiran tabel ditampilkan sebagai tabel yang bisa digulir.
- [ ] **Step 4: Jalankan** `npm test && npm run typecheck && npm run build` → lulus.
- [ ] **Step 5: Commit** `feat(web): kotak masuk, pesan, lampiran tabel dan grafik SVG`.

---

### Task 6: Empat jenis interaksi + balasan tokoh + pop-up skor

**Files:**
- Create: `web/src/interaksi/Pilih.tsx`, `web/src/interaksi/Angka.tsx`, `web/src/interaksi/Tandai.tsx`, `web/src/interaksi/Urutkan.tsx`, `web/src/interaksi/Interaksi.tsx`, `web/src/interaksi/angka.ts`
- Modify: `web/src/layar/BukaPesan.tsx`
- Test: `web/test/angka.test.ts`

**Interfaces:**
- Consumes: `InteraksiTampil`, `Jawaban`, `HasilJawab` (mesin); `kirim` dan `hasilTerakhir` dari `useServer` (Task 4).
- Produces:
  ```ts
  // web/src/interaksi/angka.ts
  export function bacaAngka(teks: string): number | null   // "4,3" → 4.3, "4.3" → 4.3, "4,3%" → 4.3, "" / "abc" → null
  export function pindah<T>(daftar: T[], dari: number, ke: number): T[]   // untuk Urutkan (tombol ▲/▼)
  // web/src/interaksi/Interaksi.tsx
  export function Interaksi(p: { pesan: PesanTampil; onJawab(j: Jawaban): void; sibuk: boolean }): JSX.Element
  ```
- Perilaku:
  - **Pilih / grafik:** kartu pilihan berdampingan (seperti video referensi), masing-masing dengan teks dan pratinjau `Grafik kecil` bila ada. Ketuk kartu → konfirmasi "Kirim balasan ini?" → `jawab`.
  - **Angka:** kolom angka dengan papan angka tablet (`inputMode="decimal"`), tombol Kirim nonaktif bila `bacaAngka` null.
  - **Tandai:** baris tabel lampiran bisa diketuk (tersorot), penghitung "3 baris ditandai", tombol Kirim (minimal 1 baris).
  - **Urutkan:** daftar dengan tombol ▲/▼ per item (tanpa seret, ramah sentuh), tombol Kirim.
  - Semua tombol Kirim nonaktif saat `sibuk` (menunggu `hasil`), mencegah ketuk dua kali.
  - Setelah dijawab: jawaban peserta tampil sebagai balasan "Kamu", disusul balasan tokoh (`hasil.balasan`) sebagai pesan berikutnya di utas; interaksi tidak bisa diubah.
  - **Pop-up skor:** setelah `hasil` ok, label hijau di bawah header selama 3 detik, satu per kompetensi yang mendapat poin (mis. "+3 Interpretasi Data", "+1 Membangun Insight") dan perubahan Kepercayaan ("Kepercayaan +10" hijau / "Kepercayaan −5" merah). Jawaban berpoin 0 hanya menampilkan perubahan Kepercayaan.
  - `hasil` gagal → toast merah dengan `error.pesan`.

- [ ] **Step 1: Tes gagal** `angka.test.ts`: `bacaAngka('4,3') === 4.3`, `bacaAngka('4.3') === 4.3`, `bacaAngka(' 4,3 % ') === 4.3`, `bacaAngka('') === null`, `bacaAngka('abc') === null`; `pindah(['a','b','c'], 2, 0)` → `['c','a','b']`; `pindah(['a','b'], 0, 5)` → `['b','a']` (dibatasi ke ujung).
- [ ] **Step 2: Jalankan** `npm test -w web` → GAGAL.
- [ ] **Step 3: Implementasi** keempat komponen, utas balasan, pop-up skor, toast galat.
- [ ] **Step 4: Jalankan** `npm test && npm run typecheck && npm run build` → lulus.
- [ ] **Step 5: Commit** `feat(web): interaksi pilih, angka, tandai, urutkan dan pop-up skor`.

---

### Task 7: Header live + chat langsung

**Files:**
- Create: `web/src/layar/Header.tsx`, `web/src/layar/Chat.tsx`, `web/src/layar/chatBaru.ts`
- Modify: `web/src/layar/Main.tsx`
- Test: `web/test/chatBaru.test.ts`

**Interfaces:**
- Consumes: `TampilanPemain`, `StateTablet['timer']`, `sisaSekarang`, `mmss` (Task 4), `Interaksi` (Task 6).
- Produces:
  ```ts
  // web/src/layar/chatBaru.ts
  export function chatBaru(pesan: PesanTampil[], sudahDiumumkan: Set<string>): PesanTampil | null   // chat tertua berstatus 'baru' yang belum diumumkan
  ```
- Perilaku (mengikuti video referensi, tanpa batas waktu per pesan):
  - **Header:** nama produk kecil + logo (dari hash Kiosk bila ada), timer besar `mm:ss` turun tiap detik dari `sisaSekarang` (merah dan berkedip di 5 menit terakhir; "Dijeda" saat jeda), bintang 1–5, skor, dan **meter Kepercayaan Pimpinan** (batang 0–100 + angka %).
  - **Chat baru:** saat `chatBaru` mengembalikan pesan, kartu di tengah layar: foto/inisial tokoh, "Percakapan Baru · {nama}", tombol **Balas Sekarang** (membuka chat dan mengirim `baca`) dan **Nanti** (kartu ditutup; chat tetap di tab Percakapan berlabel Baru).
  - **Jendela chat:** gelembung pesan tokoh, lalu interaksi; di samping foto tertulis "Percakapan berlangsung · mm:ss" yang **naik** sejak dibuka; setelah dijawab berubah "Percakapan selesai" dan tombol Tutup.
  - Tab **Kotak Masuk** dan **Percakapan** di atas daftar, masing-masing dengan jumlah belum dibaca.

- [ ] **Step 1: Tes gagal** `chatBaru.test.ts`: dua chat `baru` (munculDetik 300 dan 120) + satu email `baru` → mengembalikan chat 120; bila 120 ada di `sudahDiumumkan` → chat 300; chat berstatus `dibaca`/`dijawab` tidak pernah dikembalikan; tanpa chat → `null`.
- [ ] **Step 2: Jalankan** `npm test -w web` → GAGAL.
- [ ] **Step 3: Implementasi** header, kartu chat baru, jendela chat, tab.
- [ ] **Step 4: Jalankan** `npm test && npm run typecheck && npm run build` → lulus.
- [ ] **Step 5: Commit** `feat(web): header live, chat langsung, tab percakapan`.

---

### Task 8: Layar akhir: email penutup + laporan kompetensi

**Files:**
- Create: `web/src/layar/Akhir.tsx`, `web/src/layar/laporan.ts`
- Test: `web/test/laporan.test.ts`

**Interfaces:**
- Consumes: `StateTablet.akhir`, `StateTablet.laporan` (Task 3), `NAMA_KOMPETENSI` (mesin, impor dari `@data-analytics/engine`).
- Produces:
  ```ts
  // web/src/layar/laporan.ts
  export function baris4Kompetensi(l: Laporan): { kode: Kompetensi; nama: string; persen: number; poin: number; maks: number }[]   // urutan RD, KV, ID, MI; persen dibulatkan
  export function teksJawaban(j: Jawaban | undefined, i?: InteraksiTampil): string   // "Pilihan B", "4,3", "5 baris ditandai", "Urutan: …", atau "Tidak dijawab"
  ```
- Perilaku: saat `SELESAI`, tablet menampilkan (1) email penutup dari tokoh `akhir.dari` dengan judul dan isi, (2) tombol "Lihat laporan saya" → bintang besar, skor `skor/skorMaks` dan persen, empat batang kompetensi berlabel nama Indonesia, Kepercayaan akhir, lalu **Pembahasan**: per keputusan, judul pesan, jawaban peserta (`teksJawaban`), ✓/✗, dan uraian pilihan terbaik (`keputusan[i].terbaik`). Tidak ada tombol untuk bermain lagi.

- [ ] **Step 1: Tes gagal** `laporan.test.ts`: dari `Laporan` contoh (RD 6/6, KV 3/6, ID 10/10, MI 0/10) → 4 baris berurutan RD, KV, ID, MI dengan persen 100, 50, 100, 0 dan nama "Representasi Data", "Kejelasan Visual", "Interpretasi Data", "Membangun Insight"; `teksJawaban({ angka: 4.3 })` → `"4,3"`; `teksJawaban({ baris: [1,2,3] })` → `"3 baris ditandai"`; `teksJawaban(undefined)` → `"Tidak dijawab"`.
- [ ] **Step 2: Jalankan** `npm test -w web` → GAGAL.
- [ ] **Step 3: Implementasi** `Akhir.tsx` dan fungsi bantu.
- [ ] **Step 4: Jalankan** `npm test && npm run typecheck && npm run build` → lulus.
- [ ] **Step 5: Commit** `feat(web): email penutup dan laporan kompetensi di tablet`.

---

### Task 9: Menjalankan kelas uji: start.bat, skrip mulai-uji, uji ujung-ke-ujung, dokumen

**Files:**
- Create: `scripts/perlu-build.mjs` (port dari Team Trading; sumber yang dipantau: `web/src`, `web/index.html`, `web/vite.config.ts`), `scripts/mulai-uji.mjs`, `scripts/uji-tablet.mjs`
- Modify: `start.bat` (langkah build tampilan seperti Team Trading), `package.json` root (skrip `mulai-uji`), `.gitignore` (`web/dist`, `uji-tablet/`), `README.md`, `CLAUDE.md`
- Test: `server/test/bot.test.ts`

**Interfaces:**
- Consumes: rute GM dan protokol `/ws` (Task 3), seluruh tampilan (Task 4–8).
- Produces:
  - `npm run mulai-uji -- <skenario> [aksi]`: `aksi` = `buat` (bawaan: reset bila perlu, buat sesi, cetak alamat tablet uji), `mulai`, `jeda`, `lanjut`, `akhiri`, `reset`. Memakai `http://127.0.0.1:3001` dan `GM_PIN` dari env (bawaan `2468`). Keluaran Bahasa Indonesia, mis. "Sesi ritel dibuat. Buka di tablet lewat tombol Kiosk, lalu jalankan: npm run mulai-uji -- ritel mulai".
  - `scripts/uji-tablet.mjs` (Playwright, tidak ikut `npm test`): menyalakan server di dalam proses (`buildApp` dengan `webDir = web/dist` dan `opsi.jam` yang bisa dimajukan) di port acak, membuat sesi ritel, membuka 2 tablet (`?tablet=1&nama_lengkap=Uji%20Satu`, `?tablet=2&...`) dan 1 halaman tanpa parameter, memulai, memainkan tablet 1 dengan jawaban terbaik dan tablet 2 dengan jawaban terburuk lewat UI (jam dimajukan supaya setiap pesan muncul tanpa menunggu 30 menit sungguhan), mengakhiri, lalu menyimpan tangkapan layar `uji-tablet/*.png` (lobi, kotak masuk, chat baru, tiap jenis interaksi, laporan). Gagal (exit 1) bila tablet 1 tidak berakhir "Hebat" atau tablet 2 tidak "Perlu Belajar", atau halaman tanpa parameter tidak menampilkan "Buka Data Analytics dari tombol Kiosk di tablet.".

- [ ] **Step 1: Tes gagal** `server/test/bot.test.ts` › `"28 bot memainkan ritel penuh lewat /ws"`: buat sesi `ritel` dari folder `skenario/` asli, 28 klien `halo`, mulai, jam palsu `opsi.jam` dimajukan per menit, setiap bot menjawab setiap keputusan saat muncul (bot genap: terbaik; bot ganjil: terburuk), akhiri → setiap bot genap menerima `state.akhir.jenis === 'hebat'`, bot ganjil `'perluBelajar'`; `actions.jsonl` berisi 28 `daftar` + 280 `jawab` berhasil; tidak ada `state` yang memuat kunci jawaban sebelum dijawab.
- [ ] **Step 2: Jalankan** `npm test -w server` → GAGAL.
- [ ] **Step 3: Implementasi** `perlu-build.mjs`, langkah build di `start.bat` (pesan: "Menyiapkan tampilan. Tanpa internet, sekitar setengah menit." / "[!] Gagal menyiapkan tampilan. Hubungi tim teknis."), `mulai-uji.mjs`, `uji-tablet.mjs`.
- [ ] **Step 4: Jalankan** `npm test && npm run typecheck && npm run build` → lulus; lalu `node scripts/uji-tablet.mjs` → exit 0 dan tangkapan layar tersimpan. Periksa tangkapan layar secara visual (teks terpotong, grafik kosong, tombol terlalu kecil) dan perbaiki sebelum commit.
- [ ] **Step 5: Perbarui dokumen.** `README.md`: status M2 (Ritel) dan M3 selesai, cara menjalankan kelas uji (`start.bat`, lalu `npm run mulai-uji -- ritel` dan `... mulai`). `CLAUDE.md`: status, peta kode (`server/src/hub.ts`, `stateTablet.ts`, `web/`), aturan "tablet tidak pernah menerima kunci jawaban; tes di `hub.test.ts` dan `bot.test.ts`".
- [ ] **Step 6: Commit** `feat: kelas uji Ritel di tablet (start.bat, mulai-uji, uji ujung-ke-ujung)`.
