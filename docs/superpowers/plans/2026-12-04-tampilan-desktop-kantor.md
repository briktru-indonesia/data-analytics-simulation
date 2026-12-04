# Tampilan Desktop Kantor: Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tablet peserta tampil sebagai desktop kantor Sentosa Mart (layar masuk, wallpaper, taskbar, jendela Surat/Chat/File) dengan foto wajah AI untuk 7 tokoh Ritel, tanpa mengubah logika permainan.

**Architecture:** Hanya `web/` (React) yang berubah, ditambah aset foto, bidang `foto:` di skenario Ritel, satu tes server untuk berkas foto, dan uji e2e. Logika baru yang bisa dites (folder, lencana, daftar berkas, huruf kolom, sumber foto) dipisah ke modul murni `.ts` dengan tes `node --test`; komponen `.tsx` tipis di atasnya. Nama kelas CSS yang dipakai `scripts/uji-tablet.mjs` dipertahankan bila elemennya masih ada.

**Tech Stack:** React 18 + Vite 5, TypeScript, CSS biasa (`web/src/gaya.css` + berkas baru `web/src/desktop.css`), ikon SVG inline, Playwright untuk e2e.

**Spec:** `docs/superpowers/specs/2026-12-04-tampilan-desktop-kantor-design.md`

## Global Constraints

- Semua teks UI Bahasa Indonesia.
- Offline penuh: tanpa CDN, font online, atau gambar luar. Font sistem saja. Ikon SVG buatan sendiri.
- Tidak meniru OS tertentu (tanpa logo/tombol Start Windows, tanpa traffic-light macOS). Tanpa ikon emoji di chrome desktop (📎 di lampiran diganti ikon SVG).
- Target sentuh ≥ 44 px, teks ≥ 14 px. Ukuran utama 1280×800 lanskap; tetap layak di 1024×768.
- Tidak mengubah logika permainan, skor, protokol WebSocket, atau teks naskah. Kunci jawaban tetap tidak sampai ke tablet.
- Jendela tidak bisa digeser/diubah ukurannya; tanpa tombol minimize/maximize hiasan.
- Animasi ≤ 300 ms.
- Palet: wallpaper `#0f3b4c` → `#1d6b6a`; jendela `#ffffff`, bilah judul `#eef1f4`; aksen `#1f5f8b`; lencana/peringatan `#e8590c`; taskbar `rgba(14, 26, 33, .9)`; sudut jendela 8 px.
- `npm test` dan `npm run typecheck` lulus di setiap commit. Tidak menyentuh repo Team Trading.
- Setiap commit diakhiri baris atribusi sesi (lihat CLAUDE.md / instruksi sesi).

## Review Focus

1. **Foto gagal dimuat** (berkas hilang, tokoh tanpa `foto`, skenario lain tanpa foto): avatar kembali ke inisial, tidak ada ikon gambar rusak. Tes: `sumberFoto` di Task 1 + fallback `onError` diperiksa e2e.
2. **Chat modal tetap tak bisa ditutup sebelum dijawab** setelah dipindah ke jendela Chat baru; draf email di bawahnya tidak hilang. Tes: pemeriksaan e2e yang sudah ada (`modal tanpa tombol Tutup`) tetap berjalan di Task 6.
3. **Lencana belum-dibaca**: Surat = email baru (sama dengan hitungan lama), Chat = chat masuk yang belum dibuka; keduanya kembali 0 setelah dibuka. Tes: `lencana` di Task 2.
4. **Layar 1024×768:** taskbar, jendela Surat tiga kolom, dan jendela Chat tidak terpotong. Tes: tangkapan e2e tambahan 1024×768 di Task 6.
5. **Tabel lebar di spreadsheet** (lebih dari 26 kolom, sel kosong, angka panjang): huruf kolom AA, AB…; tabel bergulir di dalam jendela, bukan halaman. Tes: `hurufKolom` di Task 4.

---

### Task 1: Foto tokoh dan Avatar berfoto

**Files:**
- Create: `web/public/foto/ritel/{ratna,dimas,sari,hendra,ayu,gunawan,bonar}.jpg` (salin dari `/tmp/claude-0/-home-user/9d691522-a59a-538d-8d2c-c160d955b569/scratchpad/foto-pilih/`; 256×256 JPEG, sudah dipotong)
- Create: `web/public/foto/KREDIT.md`
- Create: `web/src/layar/foto.ts`
- Create: `web/test/foto.test.ts`
- Create: `server/test/fotoSkenario.test.ts`
- Modify: `skenario/ritel/skenario.yaml:21-27` (tambah `foto:` per tokoh)
- Modify: `web/src/layar/Avatar.tsx` (prop `foto?`)
- Modify: pemakai Avatar: `Lobi.tsx`, `KotakMasuk.tsx`, `BukaPesan.tsx`, `Chat.tsx`, `Akhir.tsx` (teruskan `t.foto`)

**Interfaces:**
- Produces: `sumberFoto(foto?: string): string | null` di `web/src/layar/foto.ts`; `Avatar({ nama, foto?, besar?, ukuran? })` dengan `ukuran?: 'kecil' | 'sedang' | 'besar'` (`besar` lama tetap diterima = `'besar'`).

- [ ] **Step 1: Tes `sumberFoto`** (`web/test/foto.test.ts`)

```ts
assert.equal(sumberFoto('foto/ritel/ratna.jpg'), '/foto/ritel/ratna.jpg');
assert.equal(sumberFoto('/foto/a.jpg'), '/foto/a.jpg');
assert.equal(sumberFoto(undefined), null);
assert.equal(sumberFoto(''), null);
assert.equal(sumberFoto('https://contoh.com/a.jpg'), null); // offline: tolak URL luar
assert.equal(sumberFoto('../rahasia.jpg'), null);
```

- [ ] **Step 2: Tes berkas foto skenario** (`server/test/fotoSkenario.test.ts`): untuk setiap folder di `skenario/`, muat dengan `muatSkenarioDariFolder`; setiap tokoh dengan `foto` harus punya berkas di `web/public/<foto>`; khusus `ritel`, ketujuh tokoh wajib punya `foto`.
- [ ] **Step 3: Jalankan** `npm test -w web` dan `npm test -w server` → keduanya FAIL (modul tidak ada; tokoh Ritel tanpa foto).
- [ ] **Step 4: Implementasi.** `sumberFoto` menerima hanya path relatif tanpa `..` dan tanpa skema, mengembalikan dengan `/` di depan. Salin 7 JPEG; isi `foto: foto/ritel/<id>.jpg` di YAML (pertahankan gaya `{ … }` satu baris). `Avatar`: bila `sumberFoto(foto)` ada, render `<img className="avatar avatar-foto" alt="" src=…>` dengan `onError` yang mengganti ke inisial (state lokal `gagal`). `KREDIT.md` berisi tabel: id tokoh, berkas asal SFHQ-T2I, model, sumber Kaggle `selfishgene/sfhq-t2i-synthetic-faces-from-text-2-image-models`, lisensi repo MIT, catatan "gambar sintetis; dipotong & diperkecil".

  | id | berkas asal | model |
  |---|---|---|
  | ratna | FLUX1_schnell_image_0009254.jpg | FLUX1_schnell |
  | dimas | FLUX1_schnell_image_0046014.jpg | FLUX1_schnell |
  | sari | FLUX1_schnell_image_0023759.jpg | FLUX1_schnell |
  | hendra | FLUX1_schnell_image_0054887.jpg | FLUX1_schnell |
  | ayu | FLUX1_schnell_image_0035980.jpg | FLUX1_schnell |
  | gunawan | FLUX1_schnell_image_0023197.jpg | FLUX1_schnell |
  | bonar | FLUX1_dev_image_0000466.jpg | FLUX1_dev |

- [ ] **Step 5: Jalankan** `npm test` dan `npm run typecheck` → PASS.
- [ ] **Step 6: Commit** `feat: foto wajah AI untuk tokoh Ritel, avatar berfoto dengan cadangan inisial`.

### Task 2: Kerangka desktop: wallpaper, taskbar, jendela

**Files:**
- Create: `web/src/desktop/desktop.ts` (logika murni), `web/test/desktop.test.ts`
- Create: `web/src/desktop/Ikon.tsx` (SVG: surat, chat, file, bintang, kepercayaan, koneksi, tutup, lampiran, tabel, grafik, gembok)
- Create: `web/src/desktop/Jendela.tsx`, `web/src/desktop/Taskbar.tsx`, `web/src/desktop/Notifikasi.tsx`
- Create: `web/src/desktop.css` (diimpor di `web/src/main.tsx` setelah `gaya.css`)
- Modify: `web/src/Tablet.tsx` (Main menerima `taskbar` alih-alih `header`), hapus `web/src/layar/Header.tsx` (isinya pindah ke `Taskbar`)

**Interfaces:**
- Produces (`desktop.ts`):
  - `type Aplikasi = 'surat' | 'chat' | 'file'`
  - `type Folder = 'masuk' | 'percakapan'`
  - `isiFolder(pesan: PesanTampil[], folder: Folder): PesanTampil[]` — `masuk` = kanal email; `percakapan` = kanal chat dengan status ≠ `baru` (sama dengan aturan "transkrip" sekarang).
  - `lencana(pesan: PesanTampil[]): { surat: number; chat: number }` — `surat` = email berstatus `baru`; `chat` = chat berstatus `baru` (chat masuk yang belum dibuka; penanda bersama notifikasi chat).
  - `jamTaskbar(sisaDetik: number, jeda: boolean): { teks: string; kritis: boolean }` — `teks` = `mmss(sisa)` atau `'Dijeda'`; `kritis` bila tidak jeda dan sisa ≤ 300.
- Produces (komponen): `<Jendela judul ikon? aksi? kelas? children>` (bilah judul + isi; `aksi` = slot tombol kanan, mis. Tutup); `<Taskbar state diterimaMs logo? aktif onBuka(app: Aplikasi)>`; `<Notifikasi foto? nama judul teks aksi?>` (kotak di kanan bawah di atas taskbar; tumpuk vertikal).

- [ ] **Step 1: Tes** `isiFolder`, `lencana`, `jamTaskbar`:

```ts
const daftar = [p('e1','email','baru'), p('e2','email','dibaca'), p('c1','chat','baru'), p('c2','chat','dibaca'), p('c3','chat','dijawab')];
assert.deepEqual(isiFolder(daftar,'masuk').map(x=>x.id), ['e1','e2']);
assert.deepEqual(isiFolder(daftar,'percakapan').map(x=>x.id), ['c2','c3']);
assert.deepEqual(lencana(daftar), { surat: 1, chat: 1 });
assert.deepEqual(jamTaskbar(301,false), { teks: '05:01', kritis: false });
assert.deepEqual(jamTaskbar(300,false), { teks: '05:00', kritis: true });
assert.deepEqual(jamTaskbar(10,true), { teks: 'Dijeda', kritis: false });
```
(sesuaikan format `mmss` dengan `web/src/format.ts` yang ada.)

- [ ] **Step 2: Jalankan** `npm test -w web` → FAIL (modul tidak ada).
- [ ] **Step 3: Implementasi** `desktop.ts`, ikon, `Jendela`, `Taskbar`, `Notifikasi`, `desktop.css`. Taskbar 56 px di bawah: kiri lencana "Sentosa Mart" (+ logo klien dari hash bila ada, perilaku `onError` sama seperti Header lama); tengah tombol ikon Surat/Chat/File dengan lencana oranye; kanan baki: bintang, skor, meter Kepercayaan (label "Kepercayaan Pimpinan" di `title`/`aria-label`), titik koneksi, lalu blok jam dua baris: atas jam kantor fiktif (`jamKantor`, Task 5) + `TANGGAL_KANTOR` kecil, bawah sisa waktu "Sisa mm:ss" (`aria-label="Sisa waktu"`, merah saat kritis). Detik main = `durasiDetik - sisa` dari `state.timer`. (Task 5 mendefinisikan `jamKantor`; kerjakan fungsinya di Task 2 bersama `jamTaskbar` agar taskbar bisa memakainya, tesnya tetap seperti tertulis di Task 5.) Wallpaper: gradien palet + pola garis halus `repeating-linear-gradient` + teks "Sentosa Mart" tipis di pojok kanan atas (CSS `::after`). Kelas akar `.desktop`.
- [ ] **Step 4: Jalankan** `npm test`, `npm run typecheck` → PASS. `npm run build` sukses.
- [ ] **Step 5: Commit** `feat: kerangka desktop (wallpaper, taskbar, jendela, notifikasi)`.

### Task 3: Jendela Surat, Chat, notifikasi, jeda

**Files:**
- Modify: `web/src/layar/Main.tsx`, `KotakMasuk.tsx`, `BukaPesan.tsx`, `Chat.tsx`, `web/src/interaksi/PopSkor.tsx`, `web/src/gaya.css` (hapus gaya header/kolom lama yang tak terpakai)

**Interfaces:**
- Consumes: Task 2 (`Jendela`, `Taskbar`, `Notifikasi`, `isiFolder`, `lencana`), Task 1 (`Avatar` dengan `foto`).
- Produces: `Main` memegang state `app: Aplikasi` (awal `'surat'`) dan `folder: Folder` (awal `'masuk'`); ikon Chat di taskbar = `app 'surat'` + `folder 'percakapan'`.

Pertahankan nama kelas yang dipakai e2e: `.daftar-pesan li`, `.kolom-baca`, `.buka-judul`, `.kartu-chat` (sekarang notifikasi), tombol "Balas Sekarang", `.chat-modal`, `.utas .gelembung.tokoh`, `.gelembung.saya`, tombol "Tutup", `.jendela-chat`.

- [ ] **Step 1: Ubah `Main`** menjadi: `.desktop` > jendela Surat maksimal (di atas taskbar) berisi tiga kolom: folder (Kotak Masuk + lencana, Percakapan + lencana), `KotakMasuk` dengan `isiFolder`, `.kolom-baca`. Kosong per folder: "Belum ada surat." / "Belum ada percakapan.".
- [ ] **Step 2: Chat baru** → `KartuChatBaru` dirender sebagai `Notifikasi` (kelas tetap `.kartu-chat`, foto, nama, jabatan, cuplikan ≤90 karakter, tombol "Balas Sekarang"). Aturan `bolehUmumkan` tidak berubah. `.chat-modal` = tirai redup + `Jendela` gaya messenger di tengah (bilah judul: foto, nama, jabatan, status "Percakapan berlangsung · mm:ss"/"Percakapan selesai"; Tutup hanya bila selesai).
- [ ] **Step 3: `PopSkor` dan toast** tampil sebagai `Notifikasi` kanan bawah (kelas `.pop-skor`/`.toast` dipertahankan). Jeda: lapisan kunci tipis di atas desktop (ikon gembok + "Permainan dijeda. Tunggu aba-aba trainer.", kelas `.pita-jeda`), taskbar tetap terlihat.
- [ ] **Step 4: Daftar pesan dan panel baca** memakai foto pengirim; label PENTING dan status tetap; waktu pesan tampil sebagai jam kantor fiktif saat pesan masuk (`jamKantor(munculDetik, durasi)`, mis. "09.12") menggantikan "3 mnt lalu". `KotakMasuk` di folder Percakapan menampilkan "Percakapan dengan …" seperti sekarang.
- [ ] **Step 5: Jalankan** `npm test`, `npm run typecheck`, `npm run build` → PASS. Periksa manual dengan `npm run mulai-uji -- ritel` + browser 1280×800 bahwa alur email → jawab → chat modal → Tutup berjalan.
- [ ] **Step 6: Commit** `feat: jendela Surat berfolder, chat sebagai notifikasi dan jendela messenger`.

### Task 4: Lampiran gaya berkas dan aplikasi File

**Files:**
- Create: `web/src/desktop/berkas.ts`, `web/test/berkas.test.ts`, `web/src/desktop/AplikasiFile.tsx`
- Modify: `web/src/layar/Lampiran.tsx`, `web/src/grafik/Grafik.tsx` (hanya `TabelData`: varian spreadsheet), `web/src/layar/Main.tsx` (buka File dari taskbar)

**Interfaces:**
- Produces: `hurufKolom(i: number): string` (0→`A`, 25→`Z`, 26→`AA`, 27→`AB`, 701→`ZZ`, 702→`AAA`); `daftarBerkas(pesan: PesanTampil[]): { lampiran: Lampiran; dari: string; pesan: string }[]` — lampiran dari pesan yang statusnya ≠ `baru` (sudah dibuka peserta), unik per `lampiran.id`, urut pertama terlihat (munculDetik naik). `TabelData` mendapat prop `gaya?: 'spreadsheet'`.

- [ ] **Step 1: Tes** `hurufKolom` (nilai di atas) dan `daftarBerkas` (email dibuka dengan lampiran A,B + chat dibuka dengan lampiran A + email baru dengan C → hasil `[A,B]`, `dari` = pengirim pertama).
- [ ] **Step 2: Jalankan** `npm test -w web` → FAIL.
- [ ] **Step 3: Implementasi.** Tabel: kepala huruf kolom abu, kolom nomor baris, garis sel 1 px, baris judul data tebal, tab nama berkas di bawah, gulir di dalam kotak. Grafik: bingkai penampil gambar (bilah judul nama berkas, latar abu gelap `#2b2f33`, grafik di kartu putih). "Perbesar" membuka `Jendela` tersendiri di atas Surat (tirai `.tirai` dipertahankan). Ikon lampiran SVG menggantikan 📎. `AplikasiFile`: `Jendela` "File" berisi daftar (ikon jenis, nama, "dari <nama>"); ketuk → jendela pratinjau yang sama dengan Perbesar; kosong: "Belum ada berkas. Lampiran dari surat yang sudah kamu buka akan muncul di sini.". Interaksi `tandai` (ketuk baris tabel) tetap berfungsi dengan gaya spreadsheet.
- [ ] **Step 4: Jalankan** `npm test`, `npm run typecheck`, `npm run build` → PASS.
- [ ] **Step 5: Commit** `feat: lampiran bergaya spreadsheet dan penampil gambar, aplikasi File`.

### Task 5: Layar masuk dan akhir

**Files:**
- Modify: `web/src/layar/Lobi.tsx`, `web/src/layar/Akhir.tsx`, `web/src/layar/Pesan.tsx` (LayarPesan di atas wallpaper), `web/src/desktop.css`

**Interfaces:**
- Consumes: Task 1 `Avatar`, Task 2 `Jendela`, `Ikon`.
- Produces (`desktop.ts`): `JAM_MULAI = 8 * 60`, `JAM_SELESAI = 17 * 60` (menit sejak tengah malam); `TANGGAL_KANTOR = 'Senin, 12 Oktober'`; `jamKantor(detikMain: number, durasiDetik: number): string` — jam kantor fiktif `HH.MM`: 08.00 saat detik 0, 17.00 saat detik = durasi, linear, dibatasi ke rentang itu, dibulatkan ke bawah per menit. Keputusan pemilik (4 Des 2026): jam fiktif hari kerja, bukan jam perangkat.

- [ ] **Step 1: Tes** `jamKantor`:

```ts
assert.equal(jamKantor(0, 1800), '08.00');
assert.equal(jamKantor(900, 1800), '12.30');
assert.equal(jamKantor(1800, 1800), '17.00');
assert.equal(jamKantor(2400, 1800), '17.00');
assert.equal(jamKantor(-5, 1800), '08.00');
assert.equal(jamKantor(1, 1800), '08.00'); // 1 detik = 18 detik kantor
assert.equal(jamKantor(10, 1800), '08.03');
```

- [ ] **Step 2: Jalankan** → FAIL.
- [ ] **Step 3: Implementasi.** Lobi: wallpaper; kiri atas jam `07.55` dan `TANGGAL_KANTOR` (jam kantor belum berjalan sebelum mulai); tengah-kiri kartu akun (avatar inisial besar peserta, nama, "Menunggu trainer memulai…" berkedip); kanan `Jendela` "Selamat datang di Sentosa Mart" berisi judul skenario, cerita, peran, "Rekan kerjamu" dengan foto. Transisi ke desktop: fade ≤300 ms. Akhir: surat penutup dalam `Jendela` Surat (foto pengirim) + tombol "Lihat laporan saya"; laporan dalam `Jendela` dokumen berjudul "Laporan Kinerja – <nama peserta>": latar abu `#e9ecef`, halaman putih lebar maks 820 px dengan bayangan; isi laporan sama dengan sekarang. `LayarPesan` (menyambung/tidak bisa bergabung) di atas wallpaper dengan kartu tengah.
- [ ] **Step 4: Jalankan** `npm test`, `npm run typecheck`, `npm run build` → PASS.
- [ ] **Step 5: Commit** `feat: layar masuk dan layar akhir bergaya desktop`.

### Task 6: Selaraskan GM/proyektor, uji e2e, dokumen

**Files:**
- Modify: `web/src/gaya.css` (`:root` variabel untuk GM), `web/src/proyektor/proyektor.css` (warna saja)
- Modify: `scripts/uji-tablet.mjs`
- Modify: `README.md`, `CLAUDE.md` (status + peta kode `web/src/desktop/`, `web/public/foto/`)

- [ ] **Step 1: Palet.** Ganti nilai warna GM/proyektor ke palet Global Constraints (aksen, latar gelap proyektor ke `#0f3b4c`→`#1d6b6a`); tanpa perubahan tata letak.
- [ ] **Step 2: E2E.** Sesuaikan `uji-tablet.mjs`: transkrip dicari setelah klik folder "Percakapan"; periksa `img.avatar-foto` termuat (`naturalWidth > 0`) di daftar pesan; tambah tangkapan `15-desktop-1024x768` (viewport 1024×768) dan `16-file` (aplikasi File terbuka), `17-lampiran-spreadsheet`. Pemeriksaan "modal tanpa tombol Tutup" tetap.
- [ ] **Step 3: Jalankan** `npm run build` lalu `node scripts/uji-tablet.mjs` → selesai tanpa galat; periksa semua tangkapan layar secara visual (layar masuk, desktop, chat, lampiran, File, akhir, laporan, GM, proyektor, 1024×768).
- [ ] **Step 4: Jalankan** `npm test`, `npm run typecheck` → PASS.
- [ ] **Step 5: Dokumen.** README: bagian tampilan + kredit foto; CLAUDE.md: status "Tampilan desktop kantor selesai", peta kode.
- [ ] **Step 6: Commit** `feat: selaraskan warna GM dan proyektor, perbarui uji e2e dan dokumen`.
- [ ] **Step 7:** Kirim tangkapan layar ke pemilik sebelum merge ke `main`.
