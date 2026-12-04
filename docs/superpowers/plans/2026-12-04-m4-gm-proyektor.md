# M4: Konsol GM, Proyektor, Penyesuaian Video, Naskah Excel: Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Tujuan:** Satu kelas uji bisa dijalankan penuh dari konsol GM (tablet trainer atau laptop), proyektor menampilkan papan skor, tablet peserta disesuaikan dengan video referensi, dan tim Briktru bisa menyunting semua teks skenario lewat Excel.

**Arsitektur:**
- Hub WebSocket yang sudah ada menerima dua peran baru:
  - `gm` memakai PIN dan bisa mengirim perintah;
  - `proyektor` hanya menerima tampilan.
- Masing-masing peran menerima state yang disaring khusus untuknya, mengikuti pola `views.ts` di Team Trading.
- Halaman web memakai satu bundel dengan router sederhana: `/` untuk tablet, `/gm`, dan `/proyektor`. Tablet dengan `mode=trainer` langsung membuka konsol GM.
- Naskah Excel dibuat dengan skrip Node (`exceljs`). Impor menulis kembali ke YAML lewat `yaml` Document API supaya format dan komentar tetap terjaga.

**Tech Stack:** Node 22, TypeScript, Fastify 5 + @fastify/websocket, React 18 + Vite 5, `yaml`, `exceljs` (JS murni, tanpa compiler).

**Spec:** `docs/superpowers/specs/2026-12-03-briktru-play-data-analytics-design.md` (bagian 6.4, 6.5, 8, 12). Keputusan pemilik dalam percakapan 4 Des, yang menggantikan bagian spec yang bertentangan:
1. Proyektor hanya menampilkan **papan skor**, dengan mode **10 besar** (bawaan) atau **semua nama** yang bisa diganti dari GM, ditambah timer kecil dan jumlah peserta saat lobi. Pengumuman ke proyektor **tidak** dibuat.
2. Tombol "Nanti" pada kartu chat **dihapus**. Chat yang belum dijawab tidak bisa ditutup, dan selama itu kotak masuk tidak bisa dibuka; peserta harus mengingat data yang sudah dibaca.
3. "+1 menit" hanya bisa dipakai sebelum waktu habis (sudah ada di server sejak M3).
4. Teks harus profesional dan mudah disunting serta di-proofread oleh tim Briktru saat QC prototipe.
5. **Bonus kecepatan kecil, hanya untuk papan skor.** +0,1 per keputusan bila jawaban **terbaik** dikirim paling lambat 2 menit setelah pesan muncul (maks. 1,0). Jawaban yang tidak terbaik tidak pernah mendapat bonus. Laporan kompetensi, bintang, dan akhir cerita tidak berubah. Spec bagian 8 (kecepatan hanya penentu seri) diperluas dengan aturan ini.

## Global Constraints
- Semua teks UI, pesan galat, dan dokumen dalam Bahasa Indonesia.
- Tanpa internet saat bermain: tidak ada CDN atau font online. `exceljs` hanya dipakai skrip naskah, tidak ikut bundel web.
- Perintah dan skrip harus jalan di Windows (path dengan `fileURLToPath`/`join`, tidak memakai perintah shell khusus Unix).
- PIN GM = PIN admin Kiosk, bawaan `2468`, bisa diganti lewat env `GM_PIN` (sama dengan Team Trading).
- Kunci jawaban (`hasil`, `benar`, `barisBenar`, `urutanBenar`, `toleransi`, `terbaik`) tidak pernah masuk state proyektor, dan masuk state GM hanya setelah SELESAI.
- Jangan simpan `{EMAIL}`. Logo dari `#` Kiosk hanya dikirim oleh tablet **trainer**.
- Semua perubahan state permainan lewat `Sesi.act()`. Mode tampilan proyektor bukan state permainan: disimpan di `MetaSesiGame` lewat `store.saveMeta`.
- Jangan ubah `packages/core` kecuali sangat perlu; bila diubah, naikkan `VERSION`. Jangan sinkron ke Team Trading.
- Maksimal 28 peserta. Tablet trainer tidak dihitung.

## Review Focus
1. **Dua konsol GM sekaligus** (tablet trainer dan laptop): keduanya selalu melihat state yang sama; "Mulai" yang diketuk dua kali tidak memulai ulang timer dan tidak menghasilkan galat yang membingungkan. Tes: Task 1.
2. **PIN salah lewat WebSocket**: tidak menerima state GM (nama peserta dan skor) dan tidak satu pun perintah dijalankan. Konsol meminta PIN lagi dan PIN salah tidak tersimpan di perangkat. Tes: Task 1 (server), Task 3 (`pinTersimpan`).
3. **Proyektor tidak pernah menerima kunci jawaban atau jawaban per peserta**, termasuk saat SELESAI. Isinya hanya nama, skor, peringkat, rata-rata kompetensi kelas, dan rata-rata grup. Tes: Task 2.
4. **Skor sama di papan skor**: yang waktu jawaban terakhirnya lebih awal menang; peserta tanpa jawaban di urutan terakhir; urutan stabil (nama A–Z) bila semuanya sama. Tes: Task 2.
5. **Impor naskah yang basi atau salah**:
   - Baris yang "teks sekarang"-nya tidak lagi cocok dengan file ditolak dengan nomor baris Excel.
   - Teks perbaikan yang membuat skenario tidak lulus pemeriksaan membatalkan seluruh impor.
   - Dalam kedua kasus file YAML tidak berubah sama sekali.

   Tes: Task 6.

---

### Task 1: Server: peran GM lewat WebSocket, tablet trainer, aturan bergabung

**Files:**
- Create: `server/src/stateGm.ts`
- Modify: `server/src/hub.ts`, `server/src/sesiGame.ts`, `server/src/app.ts`, `engine/src/permainan.ts`
- Test: `server/test/gm-ws.test.ts`, `engine/test/permainan.test.ts`

**Interfaces:**
- Consumes: `Hub`, `SesiGame`, `stateTablet` (M3), `OpTimer` (core).
- Produces:
  ```ts
  // engine/src/permainan.ts (Permainan)
  detikJawabTerakhir(): number | null      // detik permainan jawaban terakhir; null bila belum menjawab
  jumlahDijawab(): number

  // server/src/sesiGame.ts (SesiGame)
  barisPeserta(nowMs: number): BarisPeserta[]
  export interface BarisPeserta { tablet: string; nama: string; grup: string | null; skor: number; persen: number; dijawab: number; detikTerakhir: number | null }

  // server/src/stateGm.ts
  export interface StateGm {
    status: 'TANPA_SESI' | StatusSesi;
    sesi: { id: string; skenario: InfoSkenario } | null;
    skenario: InfoSkenario[];                       // pilihan saat TANPA_SESI / LOBI
    timer: { status: StatusTimer; sisaDetik: number; durasiDetik: number } | null;
    peserta: (BarisPeserta & { online: boolean })[];  // urut nomor tablet (angka)
    modeProyektor: 'sepuluh' | 'semua';
  }
  export function stateGm(ctx, nowMs): StateGm

  // Protokol /ws (tambahan)
  // klien → server: { type: 'halo', peran: 'gm', pin } | { type: 'gm', pin, perintah: PerintahGm }
  // server → klien: { type: 'state', state: StateGm } | { type: 'hasilGm', ok: boolean, error?: { kode, pesan } }
  export type PerintahGm =
    | { op: 'sesi'; skenario: string }
    | { op: 'timer'; timer: OpTimer }
    | { op: 'proyektor'; mode: 'sepuluh' | 'semua' }
    | { op: 'reset' };
  ```
- Rute HTTP GM yang sudah ada tetap dipertahankan (dipakai `mulai-uji`). Rute HTTP dan WS memanggil satu fungsi yang sama, `jalankanGm(perintah)`, supaya aturannya tidak bercabang.
- Tablet `halo` dengan `kiosk.mode === 'trainer'` **tidak didaftarkan** sebagai peserta dan menerima `{ type: 'error', error: { kode: 'TRAINER', pesan: 'Tablet trainer membuka konsol GM.' } }`. Web memakai kode ini untuk berpindah ke `/gm` (Task 3).
- Tablet **baru** yang `halo` saat SELESAI ditolak: `SESI_SELESAI` "Permainan sudah selesai. Tunggu sesi berikutnya." Tablet yang sudah terdaftar tetap menerima laporannya.
- Pesan 409 untuk `sesi` saat SELESAI: `SESI_SELESAI` "Sesi sebelumnya sudah selesai. Reset dulu sebelum membuat sesi baru." Saat MAIN tetap `SESI_AKTIF`.

- [ ] **Step 1: Tes gagal.**
  - `engine/test/permainan.test.ts` › `"detikJawabTerakhir dan jumlahDijawab"`: belum menjawab → `null`/`0`; jawab p1 di detik 30 lalu p3 di detik 400 → `400`/`2`.
  - `server/test/gm-ws.test.ts`:
    - `"halo gm PIN salah → error PIN, tanpa state"`: `{ type:'error', error.kode:'PIN' }` dan tidak ada pesan `state` dalam 300 ms.
    - `"gm PIN benar menerima StateGm berisi daftar skenario"`: `status === 'TANPA_SESI'`, `skenario[0].id === 'mini'`.
    - `"perintah gm: sesi, timer mulai dua kali, jeda, lanjut, akhiri → kedua konsol menerima state yang sama"`: dua klien gm; setelah `mulai` kedua kali, `hasilGm.ok === true` dan `timer.sisaDetik` tidak kembali ke durasi penuh.
    - `"perintah gm dengan PIN salah ditolak, sesi tidak berubah"`.
    - `"peserta di StateGm: online, dijawab, skor"`: 2 tablet, satu menjawab p1 → baris tablet 1 `dijawab === 1`, `skor > 0`; tablet 2 ditutup → `online === false`.
    - `"StateGm tidak memuat kunci jawaban selama MAIN"`: JSON tidak mengandung `"barisBenar"`, `"urutanBenar"`, `"toleransi"`, `"terbaik"`.
    - `"tablet mode=trainer tidak terdaftar dan mendapat TRAINER"`: `peserta.length === 0` di StateGm.
    - `"tablet baru saat SELESAI ditolak SESI_SELESAI; tablet lama tetap menerima laporan"`.
    - `"buat sesi saat SELESAI → 409 SESI_SELESAI"`.
    - `"mode proyektor disimpan dan bertahan setelah server dipulihkan"`: `op:'proyektor', mode:'semua'` → `meta.modeProyektor === 'semua'` setelah `SesiGame.pulihkan`.
- [ ] **Step 2: Jalankan** `npm test -w engine && npm test -w server` → GAGAL (fungsi dan rute belum ada).
- [ ] **Step 3: Implementasi.**
  - `Permainan.detikJawabTerakhir`/`jumlahDijawab` dari map jawaban.
  - `SesiGame.barisPeserta` dari registri dan `Permainan`.
  - `MetaSesiGame.modeProyektor?: 'sepuluh' | 'semua'` (bawaan `'sepuluh'`).
  - `stateGm`, `jalankanGm`, dan peran pada koneksi hub (`'tablet' | 'gm' | 'proyektor'`).
  - Siaran: GM dan proyektor ikut menerima siaran berkala dan siaran setelah setiap aksi.
  - Status online = koneksi tablet itu sedang terbuka.
- [ ] **Step 4: Jalankan** `npm test && npm run typecheck` → lulus.
- [ ] **Step 5: Commit** `feat(server): peran GM lewat WebSocket, tablet trainer, aturan bergabung setelah selesai`.

---

### Task 2: Bonus kecepatan, state proyektor, dan papan skor

**Files:**
- Create: `server/src/stateProyektor.ts`
- Modify: `engine/src/permainan.ts`, `server/src/sesiGame.ts` (`BarisPeserta.bonus`), `server/src/hub.ts`, `server/src/app.ts`, `web/src/interaksi/PopSkor.tsx`
- Test: `engine/test/bonus.test.ts`, `server/test/proyektor.test.ts`, `web/test/popSkor.test.ts`

**Bonus kecepatan (mesin, deterministik dari `detik` yang tercatat):**
```ts
// engine/src/permainan.ts
export const BONUS_CEPAT = 0.1;
export const BATAS_CEPAT_DETIK = 120;
// HasilJawab: tambah  bonusCepat: number   // 0 atau BONUS_CEPAT
// TampilanPemain: tambah  bonus: number    // jumlah bonus, dibulatkan 1 desimal
// Laporan: tambah  bonus: number           // TIDAK ikut skor, persen, bintang, akhir
```
- Bonus diberikan bila `hasil.terbaik === true` **dan** `detikJawab - max(munculDetik, detikBergabung) <= BATAS_CEPAT_DETIK`.
- `detikBergabung` adalah detik permainan saat `Permainan` dibuat (peserta terlambat).
- Detik permainan berhenti saat jeda, jadi jeda tidak memakan jatah 2 menit.
- Pembulatan memakai `Math.round(x * 10) / 10` supaya tidak muncul 0,30000000000000004.

**Interfaces:**
- Consumes: `BarisPeserta`, `MetaSesiGame.modeProyektor` (Task 1).
- Produces:
  ```ts
  // BarisPeserta (Task 1) ditambah: bonus: number
  export interface BarisPapan { peringkat: number; nama: string; grup: string | null; skor: number; bonus: number; total: number; persen: number }  // total = skor + bonus
  export interface StateProyektor {
    status: 'TANPA_SESI' | StatusSesi;
    judul: string | null;                 // judul skenario
    timer: { status: StatusTimer; sisaDetik: number } | null;
    jumlahPeserta: number;                // untuk "18/28"
    maksPeserta: number;                  // 28
    mode: 'sepuluh' | 'semua';
    papan: BarisPapan[];                  // dipotong 10 bila mode 'sepuluh'
    grup: { grup: string; rataSkor: number; jumlah: number }[];   // kosong bila tidak ada grup
    akhir: { tigaTeratas: BarisPapan[]; rataKompetensi: Record<Kompetensi, number> } | null;  // hanya SELESAI
  }
  export function urutkanPapan(baris: BarisPeserta[]): BarisPapan[]
  export function stateProyektor(ctx, nowMs): StateProyektor
  // /ws: { type: 'halo', peran: 'proyektor' } → { type: 'state', state: StateProyektor }
  ```
- Aturan urutan (spec bagian 8 + keputusan 5):
  - `total` menurun;
  - lalu `detikTerakhir` menaik (`null` paling belakang);
  - lalu nama A–Z.
- Total sama dengan waktu sama mendapat peringkat yang sama (1, 2, 2, 4).
- `rataKompetensi` = rata-rata persen tiap kompetensi seluruh peserta, dibulatkan.
- Tablet: `PopSkor` menambah label `"⚡ Cepat +0,1"` bila `hasil.bonusCepat > 0`.

- [ ] **Step 1: Tes gagal.**
  - `engine/test/bonus.test.ts` (fixture mini):
    - `"jawaban terbaik dalam 120 detik → bonusCepat 0,1"`;
    - `"jawaban terbaik pada detik ke-121 → 0"`;
    - `"jawaban cukup/keliru secepat apa pun → 0"`;
    - `"peserta terlambat: jatah dihitung dari detik bergabung"`, dengan Permainan dibuat di detik 600 dan pesan menit 0 dijawab di detik 700 → 0,1;
    - `"bonus tidak mengubah skor, persen, bintang, akhir; laporan.bonus terisi"`;
    - `"jumlah 3 bonus = 0,3 tepat"`.
  - `web/test/popSkor.test.ts` › `labelSkor` dengan `bonusCepat: 0.1` → mengandung `"⚡ Cepat +0,1"`; tanpa bonus → tidak ada label cepat.
  - `server/test/proyektor.test.ts`:
    - `"urutkanPapan: total, lalu jawaban terakhir lebih awal, lalu nama; tanpa jawaban paling akhir"`: masukan `[{nama:'Budi',skor:10,bonus:0,detikTerakhir:900},{nama:'Ani',skor:10,bonus:0,detikTerakhir:600},{nama:'Citra',skor:0,bonus:0,detikTerakhir:null},{nama:'Dodi',skor:10,bonus:0,detikTerakhir:600}]` → nama `['Ani','Dodi','Budi','Citra']`, peringkat `[1,1,3,4]`.
    - `"bonus tidak pernah mengalahkan jawaban lebih tepat"`: `{skor:32,bonus:0}` di atas `{skor:30,bonus:0.9}`, dan `{skor:31,bonus:0.9}` di atas `{skor:31,bonus:0.2}`.
  - `"mode sepuluh memotong 10, mode semua menampilkan semua"` (12 peserta bot).
  - `"rata-rata grup hanya bila ada grup"`.
  - `"proyektor tidak pernah memuat kunci atau jawaban"`: mainkan mini sampai SELESAI, lalu periksa JSON setiap state proyektor yang diterima. Tidak boleh mengandung `"jawaban"`, `"keputusan"`, `"terbaik"`, `"hasil"`, `"barisBenar"`, `"pesan"`.
  - `"SELESAI: tigaTeratas dan rataKompetensi terisi; MAIN: akhir null"`.
- [ ] **Step 2: Jalankan** `npm test -w server` → GAGAL.
- [ ] **Step 3: Implementasi** `urutkanPapan` (murni), `stateProyektor`, dan peran `proyektor` di hub.
- [ ] **Step 4: Jalankan** `npm test && npm run typecheck` → lulus.
- [ ] **Step 5: Commit** `feat(server): state proyektor dan papan skor 10 besar / semua`.

---

### Task 3: Web: router, konsol GM

**Files:**
- Create: `web/src/Halaman.tsx`, `web/src/gm/Gm.tsx`, `web/src/gm/Pin.tsx`, `web/src/gm/Persiapan.tsx`, `web/src/gm/Kendali.tsx`, `web/src/gm/Peserta.tsx`, `web/src/gm/pin.ts`
- Modify: `web/src/main.tsx`, `web/src/server.ts` (peran sebagai parameter), `web/src/Tablet.tsx`, `server/src/app.ts` (sajikan `index.html` untuk `/gm` dan `/proyektor`)
- Test: `web/test/pin.test.ts`, `server/test/app.test.ts`

**Interfaces:**
- Consumes: `StateGm`, `PerintahGm`, kode error `TRAINER` (Task 1).
- Produces:
  ```ts
  // web/src/server.ts
  useServer(halo: KeluarHalo) // KeluarHalo = {type:'halo',peran:'tablet',kiosk} | {type:'halo',peran:'gm',pin} | {type:'halo',peran:'proyektor'}
  // web/src/gm/pin.ts
  export function pinTersimpan(simpan: Pick<Storage,'getItem'>): string | null
  export function simpanPin(simpan: Pick<Storage,'setItem'|'removeItem'>, pin: string | null): void
  ```
- Router (`Halaman.tsx`): `location.pathname` `/gm` → `Gm`, `/proyektor` → `Proyektor` (Task 4), selain itu `Tablet`. Bila tablet menerima error `TRAINER`, halaman berpindah ke `/gm` dengan `location.replace`. Hash tetap dibawa supaya logo bisa dikirim.
- Logo: tablet trainer mengirim `POST /api/logo` `{ klien?: string, briktru?: string }` (data URL atau URL dari `#logo_klien`/`#logo_briktru`, maks. 2 MB) ber-PIN. Server menyimpannya di memori dan menyajikan `GET /api/logo/klien` dan `GET /api/logo/briktru` (404 bila kosong). Tablet peserta **tidak lagi** mengirim parameter hash dalam `halo`; `paramKiosk` dipisah menjadi `paramQuery` (dikirim) dan `paramHash` (khusus trainer).
- Alur konsol:
  1. **Pin:** isian angka. PIN yang benar disimpan di `localStorage['da-gm-pin']`. Bila server membalas error `PIN`, PIN dihapus dari penyimpanan dan layar kembali ke isian.
  2. **Persiapan** (TANPA_SESI/LOBI): kartu skenario (judul, industri, tingkat ★). Tombol "Siapkan sesi" diikuti daftar peserta yang sudah bergabung (n/28), lalu tombol besar **Mulai**.
  3. **Kendali** (MAIN/SELESAI):
     - timer besar;
     - tombol **Jeda/Lanjut**, **+1 menit** (nonaktif saat waktu habis), dan **Akhiri** (konfirmasi "Akhiri permainan sekarang? Laporan langsung tampil di tablet.");
     - sakelar proyektor **10 besar / Semua nama**;
     - tabel peserta: tablet, nama, online ●/○, dijawab n/10, skor, %.
  4. **Reset:** tombol dengan konfirmasi dua langkah, berteks "Hapus sesi ini? Hasil peserta akan hilang (ekspor tersedia di M5)."
- Tombol perintah nonaktif selama menunggu `hasilGm`. Galat ditampilkan sebagai toast dengan pesan dari server.

- [ ] **Step 1: Tes gagal.**
  - `web/test/pin.test.ts` › `"simpan lalu baca PIN; null menghapus"`, memakai objek penyimpanan palsu.
  - `server/test/app.test.ts` › `"GET /gm dan /proyektor menyajikan index.html"` dan `"POST /api/logo ber-PIN, GET /api/logo/klien mengembalikan gambar; tanpa PIN 403"`.
- [ ] **Step 2: Jalankan** `npm test -w web && npm test -w server` → GAGAL.
- [ ] **Step 3: Implementasi** router, `useServer` berperan, layar GM, rute logo, dan pemisahan `paramKiosk`.
- [ ] **Step 4: Jalankan** `npm test && npm run typecheck && npm run build` → lulus.
- [ ] **Step 5: Commit** `feat(web): konsol GM (PIN, persiapan, kendali, peserta) dan tablet trainer`.

---

### Task 4: Web: layar proyektor

**Files:**
- Create: `web/src/proyektor/Proyektor.tsx`, `web/src/proyektor/proyektor.css`, `web/src/proyektor/format.ts`
- Test: `web/test/proyektor.test.ts`

**Interfaces:**
- Consumes: `StateProyektor` (Task 2), `GET /api/logo/*` (Task 3), `mmss` (M3).
- Produces: `export function teksPeringkat(b: BarisPapan): string` (mis. `"1"`, atau `"="` untuk peringkat sama dengan baris di atasnya) dan `export function kolomPapan(n: number): 1 | 2` (2 kolom bila lebih dari 14 baris).
- Layar (1920×1080; teks terbaca dari belakang kelas: nama ≥ 32 px, timer pojok ≥ 48 px):
  - **TANPA_SESI:** logo dan nama produk.
  - **LOBI:** logo kiri atas, judul skenario, "Ketuk tombol **Data Analytics** di tablet", dan penghitung besar `18/28 peserta bergabung`.
  - **MAIN:** papan skor (peringkat, nama, skor, %) dengan timer kecil di pojok kanan atas, berwarna merah di 5 menit terakhir. Tampil "Dijeda" saat jeda. Rata-rata grup di sisi kanan bila ada.
  - **SELESAI:** "Permainan selesai", podium 3 teratas, dan batang rata-rata kelas per kompetensi (nama Indonesia).
- Tanpa PIN, tanpa tombol. Layar penuh lewat F11 (dicantumkan di README).

- [ ] **Step 1: Tes gagal** `web/test/proyektor.test.ts`:
  - `teksPeringkat`: baris dengan peringkat sama setelah baris pertama menghasilkan `"="`.
  - `kolomPapan(10) === 1` dan `kolomPapan(28) === 2`.
- [ ] **Step 2: Jalankan** `npm test -w web` → GAGAL.
- [ ] **Step 3: Implementasi** layar proyektor.
- [ ] **Step 4: Jalankan** `npm test && npm run typecheck && npm run build` → lulus.
- [ ] **Step 5: Commit** `feat(web): layar proyektor papan skor`.

---

### Task 5: Tablet: penyesuaian dari video referensi

**Files:**
- Modify: `web/src/layar/Main.tsx`, `web/src/layar/Chat.tsx`, `web/src/layar/chatBaru.ts`, `web/src/layar/KotakMasuk.tsx`, `web/src/interaksi/*.tsx` (laporan draf), `web/src/interaksi/PopSkor.tsx`, `web/src/gaya.css`, `skenario/README.md`, `scripts/uji-tablet.mjs`
- Test: `web/test/chatBaru.test.ts`

**Interfaces:**
- Consumes: `Interaksi` (M3).
- Produces:
  ```ts
  // web/src/layar/chatBaru.ts
  export const TAHAN_MAKS_MS = 30_000;
  export function bolehUmumkan(p: { adaDraf: boolean; drafSejakMs: number | null; chatTerbukaBelumDijawab: boolean; nowMs: number }): boolean
  // Interaksi, Pilih, Angka, Tandai, Urutkan: prop baru onDraf?(ada: boolean) — true saat peserta sudah memilih/mengisi tetapi belum mengirim
  ```
- Perilaku:
  - **Tombol "Nanti" dihapus.** Kartu hanya berisi "Balas Sekarang".
  - **Kartu ditahan** selama ada draf yang belum dikirim, paling lama `TAHAN_MAKS_MS` sejak draf pertama. Kartu tidak muncul selama ada chat lain yang terbuka dan belum dijawab.
  - **Chat yang terbuka dan belum dijawab bersifat modal:** jendela chat tampil di atas seluruh layar, daftar dan tab tidak bisa diketuk, dan tidak ada tombol Tutup. Setelah dijawab muncul "Percakapan selesai" dan tombol **Tutup**.
  - **Tab Percakapan dihapus**, mengikuti video. Chat yang sudah dimulai masuk ke Kotak Masuk sebagai baris "Percakapan dengan {nama}" dengan potongan "Lihat transkrip lengkap". Mengetuknya membuka transkrip (jendela chat, hanya baca bila sudah dijawab).
  - **Pop-up skor** tampil tepat di bawah meter di header, bukan di bawah layar, dan tetap `pointer-events: none`.
  - `skenario/README.md`: aturan penulisan "Setiap chat harus bisa dijawab dari isinya sendiri, lampirannya sendiri, atau ingatan atas pesan sebelumnya; peserta tidak bisa membuka kotak masuk selama chat berlangsung."
  - `uji-tablet.mjs`: hapus penanganan "Nanti". Chat dibuka hanya lewat kartu.

- [ ] **Step 1: Tes gagal** `web/test/chatBaru.test.ts` › `"bolehUmumkan"`:
  - tanpa draf → `true`;
  - draf baru 10 detik → `false`;
  - draf 31 detik → `true`;
  - ada chat terbuka belum dijawab → `false` (apa pun drafnya).
- [ ] **Step 2: Jalankan** `npm test -w web` → GAGAL.
- [ ] **Step 3: Implementasi** perilaku di atas.
- [ ] **Step 4: Jalankan** `npm test && npm run typecheck && npm run build`, lalu `node scripts/uji-tablet.mjs` (2 kali, keduanya exit 0). Periksa tangkapan layar kartu chat, chat modal, transkrip di kotak masuk, dan pop-up skor.
- [ ] **Step 5: Commit** `feat(web): chat langsung mengikuti video (tanpa Nanti, modal, transkrip di kotak masuk)`.

---

### Task 6: Naskah Excel: ekspor dan impor teks skenario

**Files:**
- Create: `scripts/naskah.ts`, `server/src/naskah.ts` (logika murni, bisa dites)
- Modify: `package.json` root (skrip `naskah`, dependensi `exceljs`), `.gitignore` (`naskah/`), `skenario/README.md`, `README.md`
- Test: `server/test/naskah.test.ts`

**Interfaces:**
- Produces:
  ```ts
  // server/src/naskah.ts
  export interface BarisNaskah { kunci: string; pesan: string; jenis: string; pengirim: string; teks: string }
  export function ambilNaskah(yamlTeks: string): BarisNaskah[]
  export function terapkanNaskah(yamlTeks: string, ubah: { baris: number; kunci: string; lama: string; baru: string }[]): { yaml: string } | { galat: string[] }
  ```
- `kunci` memakai id, bukan indeks, supaya tetap benar bila urutan berubah. Daftar ini mencakup semua bidang `Teks` di `engine/src/types.ts`:
  - **Skenario:** `judul`, `industri`, `pembuka.cerita`, `pembuka.peran`, `debrief.<n>` (nomor urut; debrief tidak punya id).
  - **Tokoh:** `tokoh.<id>.nama`, `tokoh.<id>.jabatan`.
  - **Lampiran:** `lampiran.<id>.judul` (grafik).
  - **Pesan:** `pesan.<id>.judul`, `pesan.<id>.isi`.
  - **Pilihan:** `pesan.<id>.pilihan.<id>.teks`, `pesan.<id>.pilihan.<id>.grafik.judul`, `pesan.<id>.pilihan.<id>.balasan`.
  - **Urutkan:** `pesan.<id>.item.<id>.teks`.
  - **Hasil non-pilihan:** `pesan.<id>.<hasilBenar|hasilSalah|hasilTepat|hasilSebagian|hasilDuaTeratas>.balasan`.
  - **Akhir cerita:** `akhir.<hebat|cukup|perluBelajar>.judul`, `akhir.<...>.isi`.

  Di YAML, pilihan, item, dan hasil berada di bawah `pesan[].interaksi`. Teks berbentuk `{ id: ... }` maupun string polos sama-sama didukung. Test `"ambilNaskah"` membandingkan jumlah baris dengan hitungan semua bidang `Teks` yang terisi di fixture.
- Kolom Excel, satu sheet per skenario dengan baris judul dibekukan dan teks di-wrap:
  `No | Pesan (id, menit, email/chat) | Pengirim | Jenis teks | Teks sekarang | Teks perbaikan | Catatan | Kunci (jangan diubah)`.
  Kolom "Teks sekarang" dan "Kunci" dikunci (sheet protection tanpa sandi, hanya untuk mencegah salah ketik).
- Perintah:
  - `npm run naskah -- ekspor ritel` → `naskah/ritel.xlsx`.
  - `npm run naskah -- impor ritel` membaca `naskah/ritel.xlsx` dan hanya memakai baris yang "Teks perbaikan"-nya terisi.
- Aturan impor (semua atau tidak sama sekali):
  - Setiap baris diperiksa terhadap "Teks sekarang". Bila tidak cocok: "Baris 12: teks di file skenario sudah berubah sejak naskah diekspor. Ekspor ulang naskahnya."
  - Hasilnya dimuat ulang (`muatSkenario`) dan diperiksa (`cekSkenario`). Bila ada galat, tidak ada yang ditulis.
  - Bila berhasil: ditulis lewat file sementara lalu `rename`, dan dicetak "N teks diperbarui. Jalankan npm test sebelum commit."
- Format YAML dipertahankan lewat `parseDocument` dan `setIn`.

- [ ] **Step 1: Tes gagal** `server/test/naskah.test.ts` (memakai fixture mini):
  - `"ambilNaskah: semua teks dengan kunci berbasis id"`: mengandung kunci `pesan.p1.judul` dan `pesan.p1.pilihan.B.teks`; jumlah baris = jumlah teks di fixture.
  - `"terapkanNaskah mengganti teks, sisa file (komentar, urutan) tidak berubah"`: ganti `pesan.p1.judul`, lalu `ambilNaskah` hasilnya menunjukkan teks baru dan komentar `#` di file asal masih ada.
  - `"baris basi ditolak dengan nomor baris, tidak ada yang ditulis"`.
  - `"perbaikan yang membuat cek gagal membatalkan semua"`, misalnya menjadikan judul pesan string kosong.
- [ ] **Step 2: Jalankan** `npm test -w server` → GAGAL.
- [ ] **Step 3: Implementasi** `naskah.ts` dan skrip CLI (exceljs hanya di skrip).
- [ ] **Step 4: Jalankan** `npm test && npm run typecheck`. Lalu jalankan `npm run naskah -- ekspor ritel`, isi satu perbaikan dengan skrip kecil di scratchpad, jalankan `npm run naskah -- impor ritel`, dan pastikan `git diff` hanya mengubah baris itu. Kembalikan perubahannya.
- [ ] **Step 5: Commit** `feat: naskah Excel untuk menyunting dan proofreading teks skenario`.

---

### Task 7: Merapikan nada teks Ritel, uji kelas dari GM, dokumen

**Files:**
- Modify: `skenario/ritel/skenario.yaml` (teks saja), `scripts/uji-tablet.mjs`, `server/test/bot.test.ts`, `README.md`, `CLAUDE.md`
- Create: `docs/naskah/ritel-perubahan-nada.md`

**Interfaces:**
- Consumes: semua task sebelumnya.
- Aturan nada:
  - Email memakai bahasa kantor yang sopan dan ringkas.
  - Chat sedikit lebih luwes tetapi tetap profesional: tanpa "Yeay!", tanpa ejekan, emoji paling banyak satu per chat.
  - Angka, poin, dan makna pilihan **tidak berubah**. Pilihan "keliru" tetap terdengar masuk akal, tidak terlihat konyol.
- `docs/naskah/ritel-perubahan-nada.md` berisi tabel `Kunci | Sebelum | Sesudah` untuk semua teks yang diubah, supaya pemilik dan tim bisa menilai sekali baca. Naskah Excel hasil ekspor ulang dikirim ke pemilik.
- `uji-tablet.mjs`:
  - kelas dijalankan dari **konsol GM** (halaman `/gm`): PIN, pilih Ritel, Siapkan, Mulai, lalu Akhiri;
  - halaman `/proyektor` dibuka bersamaan;
  - tangkapan layar tambahan: `10-gm-persiapan`, `11-gm-kendali`, `12-proyektor-lobi`, `13-proyektor-papan`, `14-proyektor-selesai`;
  - gagal bila proyektor tidak menampilkan `2/28` saat lobi.
- `bot.test.ts`: 28 bot ditambah 1 konsol GM WS ditambah 1 proyektor. Seluruh permainan dikendalikan lewat perintah WS GM. Proyektor menerima papan 10 baris dengan peringkat 1 = bot genap.
- Dokumen:
  - README: kelas uji lewat `/gm` di tablet trainer atau laptop dan `/proyektor` di Laptop Presentasi (F11 untuk layar penuh); `mulai-uji` tetap ada sebagai cadangan; cara memakai naskah Excel.
  - CLAUDE.md: status M4, peta kode baru, aturan "proyektor tidak pernah menerima jawaban per peserta".

- [ ] **Step 1: Tes gagal**: ubah `bot.test.ts` sesuai di atas → GAGAL bila Task 1–2 belum lengkap. Bila sudah lengkap dan lulus, buktikan tes bisa gagal dengan mengubah harapan sementara.
- [ ] **Step 2: Rapikan nada** teks Ritel dan tulis `ritel-perubahan-nada.md`. Jalankan `npm test` → lulus (makna dan angka tidak berubah, cek skenario lulus).
- [ ] **Step 3: Perbarui** `uji-tablet.mjs`. Jalankan `npm run build` dan `node scripts/uji-tablet.mjs` → exit 0. Periksa semua tangkapan layar GM dan proyektor secara visual (teks terbaca, tidak terpotong) dan perbaiki sebelum commit.
- [ ] **Step 4: Perbarui** README dan CLAUDE.md. Jalankan `npm test && npm run typecheck && npm run build` → lulus.
- [ ] **Step 5: Commit** `feat: kelas uji dari konsol GM dan proyektor; nada teks Ritel dirapikan`. Kirim tangkapan layar dan `naskah/ritel.xlsx` ke pemilik.
