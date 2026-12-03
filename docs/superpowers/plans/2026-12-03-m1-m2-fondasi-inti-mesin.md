# M1–M2: Fondasi Inti Bersama, Server Dasar, dan Mesin Skenario: Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun inti bersama Briktru Play! (`packages/core`), mesin skenario yang deterministik, dan server dasar di port 3001 yang menulis file Kiosk, membuat sesi, mencatat aksi, dan bisa dipulihkan setelah restart.

**Architecture:** npm workspaces `packages/core`, `engine`, `server`. Modul inti diambil dari pola Team Trading (`/home/user/team-trading-game/server/src/{network,kiosk,store,session,tablets}.ts`) lalu dibuat umum: tidak tahu aturan game apa pun. Mesin skenario murni (tanpa I/O, jam disuntikkan dalam *detik permainan*). Server hanya menyambungkan inti + mesin; semua perubahan state lewat `Sesi.act()` yang mencatat ke `actions.jsonl` sebelum hasilnya dipakai.

**Tech Stack:** Node.js 22, TypeScript (tsc, `tsx`), `node --test`, Fastify 5, `yaml` (JS murni). Tanpa dependensi native.

**Spec:** `docs/superpowers/specs/2026-12-03-briktru-play-data-analytics-design.md`

## Global Constraints

- Semua teks UI, pesan error, dan dokumen dalam Bahasa Indonesia.
- Tanpa internet saat permainan; tanpa dependensi native yang butuh compiler.
- Server mendengar di `0.0.0.0:3001`. File Kiosk: `kiosk/6. Data Analytics.txt`.
- URL Kiosk persis: `http://<ip>:3001/?tablet={TABLET}&nama={NAMA_DEPAN}&nama_lengkap={NAMA_LENGKAP}&grup={GRUP}&mode={MODE}#logo_klien={LOGO_KLIEN}&logo_briktru={LOGO_BRIKTRU}`
- Pemain dikenali dari `{TABLET}`, bukan IP. Jangan simpan `{EMAIL}`. Nama = `{NAMA_LENGKAP}`, cadangan `{NAMA_DEPAN}`; nilai kosong, hanya spasi, atau berbentuk `{...}` = tidak ada.
- `{GRUP}` boleh kosong.
- Maksimal **28 peserta** per sesi.
- Durasi permainan **30 menit** (1.800 detik permainan).
- Kompetensi: `RD` Representasi Data, `KV` Kejelasan Visual, `ID` Interpretasi Data, `MI` Membangun Insight.
- Poin pilihan: terbaik 3, cukup 1, keliru 0. Kepercayaan Pimpinan mulai 50, batas 0–100.
- Bintang dari % skor total: <20 → 1, 20–39 → 2, 40–59 → 3, 60–79 → 4, ≥80 → 5. Akhir: ≥80 `hebat`, 50–79 `cukup`, <50 `perluBelajar`.
- Path dan skrip harus jalan di Windows (`start.bat`, `setup-firewall.bat`).
- Inti (`packages/core`) tidak boleh mengimpor `engine/` atau `server/`.

## Review Focus

1. **Server restart di tengah permainan:** setelah `Sesi.restore()`, skor, pesan terlihat, dan sisa waktu setiap peserta harus identik dengan sebelum restart (tes di Task 7).
2. **Ekor `actions.jsonl` rusak** (listrik padam saat menulis): baris terakhir yang terpotong dibuang, sisanya dipulihkan (tes di Task 3).
3. **Jawaban ganda / jawaban setelah kedaluwarsa / jawaban untuk pesan yang belum muncul:** ditolak dengan `GameError` berkode, dicatat sebagai aksi ditolak, state tidak berubah (tes di Task 6).
4. **Peserta ke-29** atau tablet yang membuka ulang tombol Kiosk: peserta ke-29 ditolak dengan pesan jelas; tablet yang sama dikenali kembali, tidak dihitung dua kali (tes di Task 7).
5. **Tampilan pemain tidak membocorkan kunci jawaban:** `tampilan()` tidak pernah berisi `hasil`, `benar`, `barisBenar`, atau `urutanBenar` untuk pesan yang belum dijawab (tes di Task 6).

---

## Struktur file

```
package.json                       workspaces: packages/core, engine, server
tsconfig.base.json
packages/core/package.json         @briktru-play/core
packages/core/VERSION              1.0.0
packages/core/server/network.ts    pilih IP adaptor
packages/core/server/kiosk.ts      kontrak URL Kiosk, tulis file tombol, baca penanda
packages/core/server/store.ts      SessionStore + ActionLog (JSONL, fsync)
packages/core/server/sesi.ts       kerangka Sesi: create/act/restore
packages/core/server/timer.ts      timer permainan (detik permainan, jeda/lanjut/+menit)
packages/core/server/tablet.ts     registri tablet + batas peserta
packages/core/server/index.ts      ekspor publik
packages/core/test/*.test.ts
engine/src/types.ts                tipe skenario, jawaban, tampilan
engine/src/muat.ts                 muat YAML + CSV → Skenario, normalisasi teks
engine/src/cek.ts                  pemeriksaan skenario
engine/src/permainan.ts            kelas Permainan (state satu peserta)
engine/src/skor.ts                 bintang, akhir, % kompetensi
engine/test/fixture/mini/          skenario kecil untuk tes
engine/test/*.test.ts
server/src/main.ts                 titik masuk
server/src/app.ts                  rute HTTP
server/src/sesiGame.ts             Sesi + Permainan per tablet
server/src/skenario.ts             daftar & muat skenario dari folder skenario/
server/test/*.test.ts
skenario/README.md                 cara menulis skenario
scripts/sinkron-core.mjs
scripts/cek-skenario.mjs
start.bat, setup-firewall.bat
```

---

### Task 1: Kerangka workspace

**Files:**
- Create: `package.json`, `tsconfig.base.json`, `packages/core/package.json`, `packages/core/tsconfig.json`, `packages/core/VERSION`, `engine/package.json`, `engine/tsconfig.json`, `server/package.json`, `server/tsconfig.json`, `.gitignore`
- Test: `packages/core/test/versi.test.ts`

**Interfaces:**
- Produces: perintah root `npm test`, `npm run typecheck`, `npm start` (= `npm start -w server`). Nama paket: `@briktru-play/core`, `@data-analytics/engine`, `@data-analytics/server`. Impor inti: `@briktru-play/core/server`.

- [ ] **Step 1:** Tulis tes `versi.test.ts`: `VERSION` berisi semver (`/^\d+\.\d+\.\d+\n?$/`) dan sama dengan `version` di `packages/core/package.json`.
- [ ] **Step 2:** Jalankan `npm test -w packages/core`. Harapan: GAGAL (file belum ada).
- [ ] **Step 3:** Buat semua file di atas. Versi devDependency sama dengan Team Trading (`typescript ^7.0.2`, `tsx ^4.23.15`, `@types/node ^26.6.11`). `.gitignore`: `node_modules/`, `data/`, `kiosk/`, `dist/`. Skrip tiap workspace: `test` = `node --import tsx --test test/*.test.ts`, `typecheck` = `tsc -p .`.
- [ ] **Step 4:** `npm install && npm test && npm run typecheck`. Harapan: LULUS.
- [ ] **Step 5:** Commit `chore: kerangka workspace core, engine, server`.

### Task 2: Inti: jaringan, Kiosk, identitas

**Files:**
- Create: `packages/core/server/network.ts`, `packages/core/server/kiosk.ts`, `packages/core/server/index.ts`
- Test: `packages/core/test/network.test.ts`, `packages/core/test/kiosk.test.ts`

**Interfaces:**
- Produces:
  - `pickHostIp(ifaces?): { address: string; iface: string } | null`, `ICS_ADDRESS = '192.168.137.1'` (port dari Team Trading `network.ts`, perilaku sama).
  - `kioskUrl(ip: string, port: number): string`
  - `writeKioskFile(dir: string, namaFile: string, ip: string, port: number): string` (mengembalikan path)
  - `interface ParamKiosk { tablet: string | null; nama: string | null; grup: string | null; mode: 'peserta' | 'trainer' }`
  - `bacaParamKiosk(q: Record<string, unknown>): ParamKiosk`

- [ ] **Step 1:** Port tes jaringan dari Team Trading (`server/test` yang menguji `pickHostIp`) ke `network.test.ts`: ICS dipilih lebih dulu, lalu `192.168.0.x`, lalu lainnya, `null` bila tidak ada IPv4 non-internal.
- [ ] **Step 2:** Tulis `kiosk.test.ts`:
  - `kioskUrl('192.168.137.1', 3001)` sama persis dengan URL di Global Constraints.
  - `writeKioskFile(tmp, '6. Data Analytics.txt', ip, 3001)` menulis satu baris itu.
  - `bacaParamKiosk({tablet:'07', nama:'Siti', nama_lengkap:'Siti Nur\'aini', grup:'Tim Elang', mode:'peserta'})` → `{tablet:'07', nama:"Siti Nur'aini", grup:'Tim Elang', mode:'peserta'}`.
  - `nama_lengkap:'{NAMA_LENGKAP}'` → nama dari `nama`; `grup:'  '` → `null`; `mode` selain `trainer` → `'peserta'`; tanpa `tablet` → `tablet: null`.
  - Parameter `email` diabaikan (tidak ada di hasil).
- [ ] **Step 3:** Jalankan tes. Harapan: GAGAL.
- [ ] **Step 4:** Implementasikan (port `network.ts` & `kiosk.ts` Team Trading; nama file Kiosk jadi parameter).
- [ ] **Step 5:** Tes lulus. Commit `feat(core): jaringan dan kontrak Kiosk`.

### Task 3: Inti: penyimpanan sesi dan log aksi

**Files:**
- Create: `packages/core/server/store.ts`
- Test: `packages/core/test/store.test.ts`

**Interfaces:**
- Produces:
  - `interface EntriLog { t: number; by: string; type: string; args: unknown; ok: boolean; err?: string }`
  - `class ActionLog { append(e: EntriLog): void; close(): void }` (fsync tiap baris)
  - `readActionLog(file): { entries: EntriLog[]; validBytes: number; dibuang: number }`
  - `class SessionStore<M extends { id: string }> { constructor(root); create(meta: M); saveMeta(meta: M); loadMeta(id): M; logFile(id); exists(id); remove(id); activeId(): string | null; setActive(id | null) }`
  - `class StoreError extends Error { code: string }`

- [ ] **Step 1:** Tes: tulis 3 entri, baca kembali sama persis. Tulis 2 entri + setengah baris JSON → `readActionLog` mengembalikan 2 entri, `dibuang: 1`, dan `ActionLog` baru memotong file ke `validBytes` sebelum menambah. `setActive`/`activeId` bertahan antar-instance. `remove` menghapus folder.
- [ ] **Step 2:** Tes GAGAL.
- [ ] **Step 3:** Port dari Team Trading `store.ts`, buang bagian khusus game (foto, arsip, field meta Team Trading); meta jadi generik `M`.
- [ ] **Step 4:** Tes lulus. Commit `feat(core): penyimpanan sesi dan log aksi JSONL`.

### Task 4: Inti: timer permainan dan registri tablet

**Files:**
- Create: `packages/core/server/timer.ts`, `packages/core/server/tablet.ts`
- Test: `packages/core/test/timer.test.ts`, `packages/core/test/tablet.test.ts`

**Interfaces:**
- Produces:
  - `type OpTimer = { op: 'mulai' } | { op: 'jeda' } | { op: 'lanjut' } | { op: 'tambah'; detik: number } | { op: 'akhiri' }`
  - `class TimerPermainan { constructor(durasiDetik: number); terapkan(op: OpTimer, nowMs: number): void; detik(nowMs: number): number /* detik permainan berjalan, berhenti saat jeda, maks durasi */; sisa(nowMs: number): number; status(nowMs): 'belum' | 'jalan' | 'jeda' | 'habis' }`
  - `interface Tablet { tablet: string; nama: string; grup: string | null; terakhirTerlihat: number }`
  - `class RegistriTablet { constructor(maks: number); daftar(p: ParamKiosk & { tablet: string }, nowMs): { ok: true; baru: boolean } | { ok: false; kode: 'PENUH'; pesan: string }; semua(): Tablet[] }`

- [ ] **Step 1:** Tes timer: mulai di t=0, `detik(60_000)=60`; jeda di 60 s, `detik(120_000)=60`; lanjut di 120 s, `detik(180_000)=120`; `tambah 60` menambah durasi; `detik` tidak melebihi durasi; `status` = `habis` setelah durasi; `akhiri` → `habis` seketika.
- [ ] **Step 2:** Tes registri: maks 28; tablet `01`..`28` diterima; tablet `29` → `{ok:false, kode:'PENUH', pesan:'Kelas sudah penuh (28 peserta). Hubungi trainer.'}`; tablet `05` mendaftar ulang → `baru:false`, jumlah tetap 28, nama/grup diperbarui.
- [ ] **Step 3:** Tes GAGAL. **Step 4:** Implementasikan. **Step 5:** Tes lulus. Commit `feat(core): timer permainan dan registri tablet`.

### Task 5: Mesin: tipe, muat, dan pemeriksaan skenario

**Files:**
- Create: `engine/src/types.ts`, `engine/src/muat.ts`, `engine/src/cek.ts`, `engine/test/fixture/mini/skenario.yaml`, `engine/test/fixture/mini/data/penjualan.csv`, `skenario/README.md`
- Test: `engine/test/muat.test.ts`, `engine/test/cek.test.ts`

**Interfaces:**
- Produces (`engine/src/types.ts`):
  ```ts
  type Kompetensi = 'RD' | 'KV' | 'ID' | 'MI';
  type Teks = { id: string; en?: string };            // YAML boleh string polos → { id }
  interface Hasil { poin: Partial<Record<Kompetensi, number>>; kepercayaan: number; balasan?: Teks; susulan?: string[] }
  interface Pilihan { id: string; teks: Teks; grafik?: SpekGrafik; hasil: Hasil }
  type Interaksi =
    | { jenis: 'pilih' | 'grafik'; pilihan: Pilihan[] }
    | { jenis: 'angka'; benar: number; toleransi: number; hasilBenar: Hasil; hasilSalah: Hasil }
    | { jenis: 'tandai'; lampiran: string; barisBenar: number[]; hasilTepat: Hasil; hasilSebagian: Hasil; hasilSalah: Hasil }
    | { jenis: 'urutkan'; item: { id: string; teks: Teks }[]; urutanBenar: string[]; hasilTepat: Hasil; hasilDuaTeratas: Hasil; hasilSalah: Hasil };
  interface Pesan { id: string; menit: number; kanal: 'email' | 'chat'; dari: string; judul: Teks; isi: Teks;
    lampiran?: string[]; interaksi?: Interaksi; batasMenit?: number; syarat?: { pesan: string; pilihan: string[] };
    lewatBatas?: Hasil }
  interface Lampiran { id: string; nama: string; jenis: 'tabel'; kolom: string[]; baris: (string | number)[][]; berkas?: string }
            | { id: string; nama: string; jenis: 'grafik'; spek: SpekGrafik }
  interface SpekGrafik { tipe: 'garis' | 'batang' | 'batangH' | 'pie' | 'sebar' | 'histogram' | 'pareto' | 'peta' | 'kartu' | 'tabel';
    judul?: Teks; data: unknown; opsi?: Record<string, unknown> }   // digambar web; mesin hanya membawa
  interface Skenario { id: string; judul: Teks; industri: Teks; tingkat: 1 | 2 | 3; durasiMenit: number;
    pembuka: { cerita: Teks; peran: Teks }; tokoh: { id: string; nama: string; jabatan: Teks; foto?: string }[];
    lampiran: Record<string, Lampiran>; pesan: Pesan[];
    akhir: Record<'hebat' | 'cukup' | 'perluBelajar', { dari: string; judul: Teks; isi: Teks }>;
    debrief: Teks[] }
  type Jawaban = { pilihan: string } | { angka: number } | { baris: number[] } | { urutan: string[] };
  class GameError extends Error { constructor(public kode: string, pesan: string) }
  ```
- Produces: `muatSkenario(yamlTeks: string, csv: Record<string, string>): Skenario` (lampiran `jenis: tabel` boleh menunjuk `berkas: data/x.csv`; baris angka diubah ke number), `cekSkenario(s: Skenario): string[]` (daftar masalah berbahasa Indonesia; kosong = lulus).

- [ ] **Step 1:** Buat fixture `mini`: 4 pesan (pilih, angka, tandai, urutkan), 1 pesan susulan bersyarat, durasi 30, semua kompetensi masing-masing ≥2 keputusan, 2 tokoh, 1 lampiran CSV.
- [ ] **Step 2:** `muat.test.ts`: teks polos jadi `{id}`; CSV `penjualan.csv` jadi `kolom` + `baris` dengan angka bertipe number; YAML rusak → `GameError('SKENARIO_RUSAK', ...)`.
- [ ] **Step 3:** `cek.test.ts`: fixture lulus (`[]`). Lalu, pada salinan yang diubah, masing-masing menghasilkan satu masalah yang menyebut id pesan:
  - `dari` menunjuk tokoh tidak ada;
  - `lampiran`/`susulan`/`syarat.pesan` menunjuk id tidak ada;
  - `menit > durasiMenit` atau `menit + batasMenit > durasiMenit`;
  - kompetensi dengan < 2 keputusan;
  - pesan `pilih`/`grafik` tanpa tepat satu pilihan bernilai poin total maksimum di pesan itu;
  - `angka.benar` di luar toleransi dari nilai `hitung` (opsional: `hitung: { lampiran, rumus: 'persenUbah', dari: [baris, kolom], ke: [baris, kolom] }`);
  - `tandai.barisBenar` di luar jumlah baris lampiran;
  - `urutkan.urutanBenar` bukan permutasi `item`;
  - id pesan ganda.
- [ ] **Step 4:** Tes GAGAL. **Step 5:** Implementasikan (`yaml` sebagai dependensi). Tulis `skenario/README.md`: contoh satu pesan per jenis interaksi, dalam Bahasa Indonesia.
- [ ] **Step 6:** Tes lulus. Commit `feat(engine): format skenario, muat, dan pemeriksaan`.

### Task 6: Mesin: permainan satu peserta

**Files:**
- Create: `engine/src/permainan.ts`, `engine/src/skor.ts`
- Test: `engine/test/permainan.test.ts`, `engine/test/skor.test.ts`

**Interfaces:**
- Consumes: tipe dari Task 5.
- Produces:
  ```ts
  interface HasilJawab { pesan: string; poin: Partial<Record<Kompetensi, number>>; kepercayaan: number /* perubahan */; balasan?: Teks; terbaik: boolean }
  interface PesanTampil { id; menit; kanal; dari; judul; isi; lampiran?: Lampiran[]; interaksi?: InteraksiTampil;
    status: 'baru' | 'dibaca' | 'dijawab' | 'kedaluwarsa'; batasDetik?: number; jawaban?: Jawaban; hasil?: HasilJawab }
  // InteraksiTampil = Interaksi tanpa hasil*, benar, toleransi, barisBenar, urutanBenar
  interface TampilanPemain { detik: number; pesan: PesanTampil[]; skor: number; kepercayaan: number; bintang: 1|2|3|4|5 }
  interface Laporan { skor: number; skorMaks: number; persen: number; bintang: 1|2|3|4|5;
    kompetensi: Record<Kompetensi, { poin: number; maks: number; persen: number }>;
    akhir: 'hebat' | 'cukup' | 'perluBelajar'; kepercayaan: number;
    keputusan: { pesan: string; jawaban?: Jawaban; hasil?: HasilJawab; terbaik: string /* uraian pilihan terbaik */ }[] }
  class Permainan {
    constructor(s: Skenario);
    baca(pesanId: string, detik: number): void;
    jawab(pesanId: string, j: Jawaban, detik: number): HasilJawab;   // GameError: BELUM_MUNCUL, SUDAH_DIJAWAB, KEDALUWARSA, BUKAN_INTERAKSI, JAWABAN_TIDAK_SAH
    tampilan(detik: number): TampilanPemain;
    laporan(detik: number): Laporan;
  }
  bintang(persen: number): 1|2|3|4|5;  akhir(persen: number): 'hebat'|'cukup'|'perluBelajar';
  ```
- Aturan: pesan terlihat bila `menit*60 <= detik` **dan** syaratnya terpenuhi (pesan syarat sudah dijawab dengan salah satu `syarat.pilihan`) **atau** id-nya ada di `susulan` jawaban sebelumnya (muncul saat itu juga). Kedaluwarsa bila `batasMenit` ada dan `detik > (muncul + batasMenit*60)`; saat itu `lewatBatas` diterapkan sekali (tampilan dan laporan menghitungnya tanpa perlu aksi). `skorMaks` = jumlah poin maksimum tiap keputusan yang **bisa** muncul tanpa syarat (pesan bersyarat tidak menambah maksimum). Kepercayaan dijepit 0–100. Persen dibulatkan ke bilangan bulat.

- [ ] **Step 1:** `skor.test.ts`: `bintang(19)=1, bintang(20)=2, bintang(59)=3, bintang(60)=4, bintang(80)=5`; `akhir(49)='perluBelajar', akhir(50)='cukup', akhir(80)='hebat'`.
- [ ] **Step 2:** `permainan.test.ts` dengan fixture `mini`:
  - pada detik 0 hanya pesan menit 0 terlihat; pesan menit 5 terlihat pada detik 300;
  - menjawab pilihan terbaik → poin 3 di kompetensinya, kepercayaan berubah sesuai fixture, `terbaik: true`;
  - `angka` dalam toleransi → `hasilBenar`; di luar → `hasilSalah`;
  - `tandai` tepat → `hasilTepat`; subset benar tanpa salah → `hasilSebagian`; ada baris salah → `hasilSalah`;
  - `urutkan` tepat → `hasilTepat`; dua teratas tepat → `hasilDuaTeratas`;
  - jawab dua kali → `SUDAH_DIJAWAB`; jawab sebelum muncul → `BELUM_MUNCUL`; setelah batas → `KEDALUWARSA` dan `lewatBatas` terhitung tepat sekali;
  - susulan muncul segera setelah jawaban yang memicunya; pesan bersyarat tidak muncul bila pilihan lain;
  - **Review Focus 5:** `JSON.stringify(tampilan(d))` untuk pesan belum dijawab tidak memuat `"hasil"`, `"benar"`, `"barisBenar"`, `"urutanBenar"`, `"toleransi"`;
  - kepercayaan tidak pernah < 0 atau > 100;
  - `laporan`: persen kompetensi & total, bintang, akhir sesuai `skor.ts`.
- [ ] **Step 3:** Tes GAGAL. **Step 4:** Implementasikan. **Step 5:** Tes lulus. Commit `feat(engine): permainan satu peserta dan laporan`.

### Task 7: Inti `Sesi` + server game dasar

**Files:**
- Create: `packages/core/server/sesi.ts`, `server/src/skenario.ts`, `server/src/sesiGame.ts`, `server/src/app.ts`, `server/src/main.ts`, `scripts/cek-skenario.mjs`, `start.bat`, `setup-firewall.bat`
- Test: `packages/core/test/sesi.test.ts`, `server/test/sesiGame.test.ts`, `server/test/app.test.ts`

**Interfaces:**
- Consumes: Task 2–6.
- Produces:
  - Inti: `class Sesi<M extends { id: string; status: string }, S> { static create(store, meta: M, penerap: Penerap<S>, nowMs): Sesi; static restore(store, id, penerap, nowMs): { sesi: Sesi; laporan: { aksi: number; ditolak: number; dibuang: number } }; act(type: string, args: unknown, by: string, nowMs): unknown; readonly state: S; meta: M; simpanMeta(): void; close(): void }` dengan `interface Penerap<S> { awal(meta): S; terapkan(state: S, type: string, args: unknown, t: number): unknown /* boleh throw; error berkode dicatat ok:false */ }`. Aksi yang ditolak tetap dicatat (`ok:false, err:kode`) dan tidak mengubah state.
  - Server: `daftarSkenario(dir): { id, judul, industri, tingkat }[]`, `muatSkenarioDariFolder(dir, id): Skenario`.
  - `MetaSesiGame { id; status: 'LOBI' | 'MAIN' | 'SELESAI'; skenario: string; createdAt: string }`. Aksi: `daftar` (ParamKiosk + tablet), `timer` (OpTimer), `baca` {tablet, pesan}, `jawab` {tablet, pesan, jawaban}. Detik permainan untuk `baca`/`jawab` dihitung dari timer **saat aksi dicatat** dan disimpan di `args.detik`, sehingga putar ulang memakai detik yang sama.
  - `buildApp({ store, dirSkenario, port }): FastifyInstance` dengan rute `GET /api/status` → `{ sesi: id|null, status, skenario, peserta: n, sisaDetik }`, `GET /api/skenario` → daftar, `GET /` → teks sementara "Briktru Play!: Data Analytics Simulation" (tampilan dibangun di M3).
  - `main.ts`: pilih IP, pulihkan sesi aktif, listen `0.0.0.0:3001`, tulis `kiosk/6. Data Analytics.txt`, cetak alamat GM/proyektor.
  - `scripts/cek-skenario.mjs`: menjalankan `cekSkenario` untuk setiap folder di `skenario/`; keluar dengan kode 1 bila ada masalah. Ditambahkan ke `npm test` root.

- [ ] **Step 1:** `sesi.test.ts`: penerap penghitung sederhana; `act` mengubah state dan menambah log; aksi yang melempar dicatat `ok:false` dan state tetap; `restore` menghasilkan state sama.
- [ ] **Step 2:** `sesiGame.test.ts` (fixture `mini` disalin ke folder skenario tes):
  - 28 tablet bergabung; ke-29 ditolak `PENUH` (**Review Focus 4**); tablet yang sama bergabung ulang tidak menambah jumlah;
  - `jawab` sebelum `MAIN` ditolak `BELUM_MULAI`; setelah habis ditolak `WAKTU_HABIS`;
  - **Review Focus 1:** jalankan 3 peserta menjawab beberapa pesan, `close()`, `restore()`; `tampilan` dan `laporan` tiap peserta sama persis (deepEqual) dengan sebelum restart; sisa waktu tetap berjalan dari timer yang dipulihkan.
- [ ] **Step 3:** `app.test.ts` dengan `app.inject`: `/api/status` tanpa sesi → `sesi: null`; `/api/skenario` memuat fixture.
- [ ] **Step 4:** Tes GAGAL. **Step 5:** Implementasikan. `start.bat` & `setup-firewall.bat` diadaptasi dari Team Trading (judul jendela "Briktru Play! Data Analytics Server", port **3001**, nama aturan firewall "Briktru Play Data Analytics 3001").
- [ ] **Step 6:** `npm test && npm run typecheck` LULUS; `npm start` lalu `curl http://localhost:3001/api/status` mengembalikan JSON; file `kiosk/6. Data Analytics.txt` berisi URL yang benar.
- [ ] **Step 7:** Commit `feat: sesi, server dasar port 3001, file Kiosk`.

### Task 8: Sinkron inti ke Team Trading

**Files:**
- Create: `scripts/sinkron-core.mjs`, `packages/core/README.md`
- Test: `packages/core/test/sinkron.test.ts`

**Interfaces:**
- Produces: `node scripts/sinkron-core.mjs <path-repo-tujuan>` menyalin `packages/core/` (tanpa `node_modules`, `test/`) ke `<tujuan>/packages/core/` dan menulis `<tujuan>/packages/core/SINKRON.json` = `{ versi, dari: 'briktru-indonesia/data-analytics-simulation', commit, tanggal }`. Menolak bila tujuan tidak punya `package.json`.

- [ ] **Step 1:** Tes: sinkron ke folder sementara berisi `package.json` → berkas inti tersalin, `SINKRON.json.versi` = isi `VERSION`; tujuan tanpa `package.json` → keluar kode 1 dengan pesan Bahasa Indonesia.
- [ ] **Step 2:** Tes GAGAL. **Step 3:** Implementasikan; `README.md` inti menjelaskan aturan: perubahan inti hanya di repo ini, naikkan `VERSION`, lalu sinkron. **Jangan** menjalankan sinkron ke Team Trading di rencana ini (menunggu overhaul selesai, tahap M8).
- [ ] **Step 4:** Tes lulus. Commit `feat(core): skrip sinkron inti`.

### Task 9: Perbarui dokumen status

**Files:**
- Modify: `README.md`, `CLAUDE.md`

- [ ] **Step 1:** README: tabel status (M1 selesai, mesin M2 selesai), cara menjalankan (`npm install`, `npm test`, `npm start`, Windows: `start.bat`, sekali `setup-firewall.bat`), struktur repo.
- [ ] **Step 2:** CLAUDE.md: peta kode inti/mesin/server, aturan "semua perubahan state lewat `Sesi.act()`", "kunci jawaban hanya di server", "inti tidak mengimpor engine/server; ubah inti → naikkan `VERSION`".
- [ ] **Step 3:** `npm test` lulus. Commit `docs: status M1–M2 dan peta kode`.

---

Tidak termasuk rencana ini (rencana berikutnya): revisi storyboard M0 (dikerjakan terpisah, ditinjau pemilik), konversi skenario Ritel ke YAML, WebSocket hub, tampilan tablet/GM/proyektor (M3–M4), laporan PDF & ekspor (M5), skenario 2–5 (M6), uji beban (M7), sinkron ke Team Trading (M8).
