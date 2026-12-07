// Uji ujung-ke-ujung tablet (Playwright; tidak ikut npm test).
// Menyalakan server di dalam proses dengan jam palsu. Kelas dijalankan dari konsol GM (/gm) dengan proyektor (/proyektor)
// terbuka; Ritel dimainkan lewat UI di 2 tablet
// (tablet 1 jawaban terbaik, tablet 2 jawaban terburuk; chat dijawab lewat kartu "Balas Sekarang"), lalu menyimpan tangkapan layar di uji-tablet/.
// Pakai: npm run build, lalu node scripts/uji-tablet.mjs

import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { register } from 'tsx/esm/api';

// Playwright tidak menjadi dependensi proyek; dipakai bila terpasang (CJS agar NODE_PATH global ikut).
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  console.error('[!] Playwright belum terpasang. Pasang dulu: npm i -g playwright && npx playwright install chromium');
  process.exit(1);
}

register();
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const WEB = join(ROOT, 'web', 'dist');
const OUT = join(ROOT, 'uji-tablet');
if (!existsSync(join(WEB, 'index.html'))) {
  console.error('[!] web/dist belum ada. Jalankan dulu: npm run build');
  process.exit(1);
}

const { buildApp } = await import('../server/src/app.ts');
const { SessionStore } = await import('@briktru-play/core/server');
const { muatSkenarioDariFolder } = await import('../server/src/skenario.ts');
const { hasilTerbaik, keputusanUtama, totalPoin } = await import('../engine/src/struktur.ts');

const PIN = '9999';
let now = Date.UTC(2026, 11, 4, 2, 0, 0);
const dataDir = mkdtempSync(join(tmpdir(), 'uji-tablet-'));
const app = buildApp({ store: new SessionStore(dataDir), dirSkenario: join(ROOT, 'skenario'), webDir: WEB, gmPin: PIN, jam: () => now, siaranMs: 150, dirEkspor: join(dataDir, 'Briktru Ekspor') });
await app.listen({ port: 0, host: '127.0.0.1' });
const BASE = `http://127.0.0.1:${app.server.address().port}`;

const sk = muatSkenarioDariFolder(join(ROOT, 'skenario'), 'ritel');
const tokoh = new Map(sk.tokoh.map((t) => [t.id, t.nama]));
const keputusan = [...keputusanUtama(sk)].sort((a, b) => a.menit - b.menit);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
const galat = [];
const ctxProyektor = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const halaman = async (query, c = ctx) => {
  const p = await c.newPage();
  p.on('pageerror', (e) => galat.push(`${query}: ${e.message}`));
  await p.goto(`${BASE}/${query}`);
  return p;
};
const foto = (p, nama) => p.screenshot({ path: join(OUT, `${nama}.png`) });
const sudahFoto = new Set();
const fotoSekali = async (p, nama) => {
  if (sudahFoto.has(nama)) return;
  sudahFoto.add(nama);
  await foto(p, nama);
};

let gagal = false;
const periksa = (ok, pesan) => {
  if (!ok) gagal = true;
  console.log(`${ok ? 'OK   ' : 'GAGAL'} ${pesan}`);
};

try {
  // Halaman tanpa parameter Kiosk.
  const kosong = await halaman('');
  await kosong.getByText('Buka Data Analytics dari tombol Kiosk di tablet.').waitFor({ timeout: 5000 }).catch(() => {});
  periksa(await kosong.getByText('Buka Data Analytics dari tombol Kiosk di tablet.').isVisible(), 'halaman tanpa parameter menampilkan petunjuk Kiosk');
  await foto(kosong, '00-tanpa-parameter');
  await kosong.close();

  // Konsol GM (tablet trainer / laptop) dengan logo dari hash Kiosk, dan proyektor di laptop presentasi.
  const logo = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40"><rect width="120" height="40" fill="#1f5f8b"/><text x="60" y="26" font-size="16" fill="#fff" text-anchor="middle" font-family="sans-serif">Briktru</text></svg>').toString('base64');
  const konsol = await halaman(`gm#logo_briktru=${encodeURIComponent(logo)}`);
  const proyektor = await halaman('proyektor', ctxProyektor);
  await konsol.locator('input[aria-label=PIN]').fill(PIN);
  await konsol.getByRole('button', { name: 'Masuk' }).click();
  await konsol.locator('button.pilihan', { hasText: 'Sentosa Mart' }).click();
  await konsol.getByRole('button', { name: 'Siapkan sesi' }).click();
  await konsol.locator('.gm-label', { hasText: 'Sesi disiapkan' }).waitFor();

  const t1 = await halaman('?tablet=1&nama_lengkap=Uji%20Satu');
  const t2 = await halaman('?tablet=2&nama_lengkap=Uji%20Dua');
  await t1.locator('.layar-masuk').waitFor();
  await t2.locator('.layar-masuk').waitFor();
  await foto(t1, '01-lobi');
  await konsol.locator('.gm-tabel tbody tr').nth(1).waitFor();
  await foto(konsol, '10-gm-persiapan');
  const hitung = await proyektor.locator('.pr-hitung').innerText().catch(() => '');
  await proyektor.locator('.pr-hitung', { hasText: '2/28' }).waitFor({ timeout: 5000 }).catch(() => {});
  periksa((await proyektor.locator('.pr-hitung').innerText().catch(() => hitung)) === '2/28', 'proyektor menampilkan 2/28 saat lobi');
  await proyektor.locator('.pr-logo img').first().waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
  await foto(proyektor, '12-proyektor-lobi');
  await konsol.getByRole('button', { name: 'Mulai permainan' }).click();
  await konsol.locator('.gm-timer').waitFor();

  const dijawab = new Map(); // page → Set id pesan
  const sudah = (page) => dijawab.get(page) ?? dijawab.set(page, new Set()).get(page);

  /**
   * Kartu "Percakapan Baru" hanya punya "Balas Sekarang": chat dijawab saat itu juga di jendela modal,
   * seperti peserta sungguhan. Mengembalikan true bila ada kartu yang ditangani.
   */
  async function tanganiKartu(page, terbaik, rekam) {
    const kartu = page.locator('.kartu-chat');
    if (!(await kartu.isVisible())) return false;
    if (rekam) await fotoSekali(page, '03-chat-baru');
    await kartu.getByRole('button', { name: 'Balas Sekarang' }).click();
    const modal = page.locator('.chat-modal');
    await modal.waitFor();
    const teks = await modal.locator('.utas .gelembung.tokoh').first().innerText();
    const p = sk.pesan.find((x) => x.kanal === 'chat' && x.interaksi && teks.includes(x.isi.id.slice(0, 40)));
    if (!p) throw new Error(`Chat tidak dikenali: ${teks.slice(0, 80)}`);
    if (rekam) await fotoSekali(page, '03b-chat-modal');
    periksa((await page.locator('.chat-modal').getByRole('button', { name: 'Tutup' }).count()) === 0, `chat ${p.id} modal tanpa tombol Tutup sebelum dijawab`);
    await isi(page, modal, p, terbaik, rekam);
    await modal.locator('.gelembung.saya').waitFor({ timeout: 5000 });
    if (rekam) await fotoSekali(page, `05-${p.id}-balasan`);
    await modal.getByRole('button', { name: 'Tutup' }).click();
    await modal.waitFor({ state: 'detached' });
    sudah(page).add(p.id);
    return true;
  }

  /** Klik; bila kartu chat muncul dan menghalangi, chat dijawab dulu lalu klik diulang. */
  async function klik(page, loc, terbaik) {
    for (let coba = 0; ; coba++) {
      await tanganiKartu(page, terbaik, false);
      try {
        return await loc.click({ timeout: 2000 });
      } catch (e) {
        if (coba >= 5) throw e;
      }
    }
  }

  async function isi(page, area, p, terbaik, rekam) {
    const i = p.interaksi;
    await area.locator('.interaksi').waitFor();
    const nama = `04-${p.id}-${i.jenis}`;
    const k = (loc) => klik(page, loc, terbaik);
    if (i.jenis === 'pilih' || i.jenis === 'grafik') {
      const h = terbaik ? hasilTerbaik(i) : i.pilihan.map((x) => x.hasil).find((x) => totalPoin(x) === 0);
      await k(area.locator('button.pilihan').nth(i.pilihan.findIndex((x) => x.hasil === h)));
      if (rekam) await fotoSekali(page, nama);
      await k(area.locator('.konfirmasi').getByRole('button', { name: 'Kirim' }));
    } else if (i.jenis === 'angka') {
      await k(area.locator('input[inputmode=decimal]'));
      await area.locator('input[inputmode=decimal]').fill(terbaik ? String(i.benar).replace('.', ',') : '8');
      if (rekam) await fotoSekali(page, nama);
      await k(area.getByRole('button', { name: 'Kirim' }));
    } else if (i.jenis === 'tandai') {
      const baris = terbaik ? i.barisBenar : [sk.lampiran[i.lampiran].baris.findIndex((_, n) => !i.barisBenar.includes(n))];
      for (const b of baris) await k(area.locator('tr.bisa-ketuk').nth(b));
      if (rekam) await fotoSekali(page, nama);
      await k(area.locator('.konfirmasi').getByRole('button', { name: 'Kirim' }));
    } else if (i.jenis === 'urutkan') {
      const target = terbaik ? [...i.urutanBenar] : [...i.urutanBenar].reverse();
      const teks = new Map(i.item.map((x) => [x.teks.id, x.id]));
      for (let pos = 0; pos < target.length; pos++) {
        const sekarang = (await area.locator('.urut-teks').allInnerTexts()).map((t) => teks.get(t));
        for (let j = sekarang.indexOf(target[pos]); j > pos; j--) await k(area.locator('.urutkan li').nth(j).getByRole('button', { name: 'Naik' }));
      }
      if (rekam) await fotoSekali(page, nama);
      await k(area.getByRole('button', { name: 'Kirim urutan ini' }));
    }
  }

  async function jawab(page, p, terbaik, rekam) {
    const batas = Date.now() + 15000;
    if (p.kanal === 'chat') {
      // Chat hanya bisa dibuka lewat kartu.
      while (!sudah(page).has(p.id)) {
        if (Date.now() > batas) throw new Error(`Kartu chat ${p.id} tidak muncul di tablet.`);
        if (!(await tanganiKartu(page, terbaik, rekam))) await page.waitForTimeout(200);
      }
      return;
    }
    for (;;) {
      if (Date.now() > batas) throw new Error(`Pesan ${p.id} tidak muncul di tablet.`);
      await tanganiKartu(page, terbaik, false);
      const item = page.locator('.daftar-pesan li', { hasText: p.judul.id }).first();
      if (await item.isVisible()) {
        if (rekam) await fotoSekali(page, '02-kotak-masuk');
        await klik(page, item, terbaik);
        break;
      }
      await page.waitForTimeout(200);
    }
    const area = page.locator('.kolom-baca');
    await area.locator('.buka-judul').waitFor();
    await isi(page, area, p, terbaik, rekam);
    await area.locator('.gelembung.saya').waitFor({ timeout: 5000 });
    if (rekam) await fotoSekali(page, `05-${p.id}-balasan`);
    sudah(page).add(p.id);
  }

  let menit = 0;
  for (const p of keputusan) {
    if (p.menit > menit) {
      now += (p.menit - menit) * 60_000;
      menit = p.menit;
    }
    await jawab(t1, p, true, true);
    await jawab(t2, p, false, false);
    console.log(`     ${p.id} (menit ${p.menit}, ${p.interaksi.jenis}) dijawab di kedua tablet`);
  }
  // Transkrip percakapan di folder Percakapan jendela Surat.
  await t1.locator('.kolom-folder button', { hasText: 'Percakapan' }).click();
  const transkrip = t1.locator('.daftar-pesan li', { hasText: 'Percakapan dengan' }).first();
  periksa(await transkrip.isVisible(), 'percakapan yang selesai tampil di folder Percakapan sebagai transkrip');
  await transkrip.click();
  await t1.locator('.kolom-baca .jendela-chat').waitFor();
  await foto(t1, '05c-transkrip-di-percakapan');
  // Aplikasi File: lampiran yang sudah diterima, buka satu sebagai lembar kerja.
  await t1.locator('.taskbar .tb-app', { hasText: 'File' }).click();
  await t1.locator('.jendela-file .daftar-berkas li').first().waitFor();
  periksa((await t1.locator('.jendela-file .daftar-berkas li').count()) >= 2, 'aplikasi File menampilkan lampiran yang sudah diterima');
  await foto(t1, '16-file');
  await t1.locator('.jendela-file .daftar-berkas li', { hasText: '.xlsx' }).first().click();
  await t1.locator('.jendela-berkas .spreadsheet').waitFor();
  periksa((await t1.locator('.jendela-berkas .ss-huruf th').nth(1).innerText()) === 'A', 'lembar kerja berkepala huruf kolom');
  // Gulir lembar kerja yang panjang: baris huruf kolom dan judul kolom tetap terlihat di jendela.
  const kepalaTetap = await t1.evaluate(() => {
    const isi = document.querySelector('.jendela-berkas .jendela-isi');
    const gulir = document.querySelector('.jendela-berkas .tabel-gulir');
    for (const el of [isi, gulir]) if (el) el.scrollTop = 400;
    const atas = isi.getBoundingClientRect().top;
    const huruf = document.querySelector('.jendela-berkas .ss-huruf th').getBoundingClientRect();
    const kepala = document.querySelector('.jendela-berkas .ss-kepala th').getBoundingClientRect();
    return gulir.scrollTop > 0 && huruf.top >= atas - 1 && kepala.top >= huruf.bottom - 1;
  });
  periksa(kepalaTetap, 'judul lembar kerja tetap terlihat saat tabel digulir di jendela berkas');
  await foto(t1, '17-lampiran-spreadsheet');
  await t1.locator('.jendela-berkas').getByRole('button', { name: 'Tutup' }).click();
  await t1.locator('.jendela-file').getByRole('button', { name: 'Tutup' }).click();
  await t1.locator('.jendela-file').waitFor({ state: 'detached' });
  // Foto tokoh termuat (bukan cadangan inisial) dan desktop tetap utuh di layar 1024×768.
  const fotoOk = await t1.locator('.daftar-pesan img.avatar-foto').evaluateAll((els) => els.length > 0 && els.every((e) => e.complete && e.naturalWidth > 0));
  periksa(fotoOk, 'foto tokoh termuat di daftar pesan');
  await t1.locator('.kolom-folder button', { hasText: 'Kotak Masuk' }).click();
  const ukuranAsli = t1.viewportSize();
  await t1.setViewportSize({ width: 1024, height: 768 });
  await t1.waitForTimeout(300);
  const muat = await t1.evaluate(() => {
    const tb = document.querySelector('.taskbar')?.getBoundingClientRect();
    const j = document.querySelector('.jendela-surat')?.getBoundingClientRect();
    return !!tb && !!j && tb.bottom <= innerHeight + 1 && j.right <= innerWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1;
  });
  periksa(muat, 'desktop (taskbar + jendela Surat) muat di 1024×768 tanpa gulir samping');
  await foto(t1, '15-desktop-1024x768');
  await t1.setViewportSize(ukuranAsli);
  await fotoSekali(t1, '06-header-akhir-main');

  now += 2 * 60_000;
  await konsol.waitForTimeout(400);
  await foto(konsol, '11-gm-kendali');
  await proyektor.locator('.pr-papan li').nth(1).waitFor();
  await foto(proyektor, '13-proyektor-papan');
  periksa((await proyektor.locator('.pr-papan li').first().innerText()).includes('Uji Satu'), 'peringkat 1 di proyektor = tablet dengan jawaban terbaik');
  await konsol.getByRole('button', { name: 'Akhiri' }).click();
  await konsol.getByRole('button', { name: 'Ya, akhiri' }).click();
  await proyektor.locator('.pr-podium').waitFor({ timeout: 5000 });
  await proyektor.waitForTimeout(300);
  await foto(proyektor, '14-proyektor-selesai');
  for (const [page, nama, harap] of [
    [t1, 't1', /hebat/i],
    [t2, 't2', /perlu belajar/i],
  ]) {
    await page.locator('.akhir-email').waitFor({ timeout: 5000 });
    await foto(page, `07-${nama}-email-penutup`);
    await page.getByRole('button', { name: 'Lihat laporan saya' }).click();
    const akhir = await page.locator('.laporan-akhir').innerText();
    periksa(harap.test(akhir), `tablet ${nama.slice(1)} berakhir "${akhir}"`);
    await foto(page, `08-${nama}-laporan`);
    await page.locator('.laporan-bahas').scrollIntoViewIfNeeded();
    await foto(page, `09-${nama}-pembahasan`);
  }
  // ---- ekspor hasil lalu reset (M5)
  const tombolReset = konsol.getByRole('button', { name: 'Reset sesi' });
  periksa(await tombolReset.isDisabled(), 'Reset sesi terkunci sebelum ekspor');
  await konsol.getByRole('button', { name: 'Ekspor hasil' }).click();
  await konsol.locator('.gm-ekspor .gm-ok').waitFor({ timeout: 15000 });
  const folder = (await konsol.locator('.gm-folder').innerText()).trim();
  const isiEkspor = existsSync(folder) ? readdirSync(folder) : [];
  periksa(isiEkspor.filter((f) => f.endsWith('.pdf')).length === 2 && isiEkspor.includes('Rekap kelas.xlsx') && isiEkspor.includes('arsip.json'), `folder ekspor berisi 2 PDF + rekap + arsip (${isiEkspor.join(', ')})`);
  periksa(!(await tombolReset.isDisabled()), 'Reset sesi aktif setelah ekspor');
  await foto(konsol, '12-gm-ekspor');
  await konsol.setViewportSize({ width: 1024, height: 768 });
  await foto(konsol, '12b-gm-ekspor-1024x768');
  periksa(galat.length === 0, `tanpa galat JavaScript di halaman${galat.length ? ': ' + galat.join(' | ') : ''}`);
} catch (e) {
  gagal = true;
  console.error('[!]', e);
} finally {
  await browser.close();
  await app.close();
  rmSync(dataDir, { recursive: true, force: true });
}
console.log(`Tangkapan layar: ${OUT}`);
process.exit(gagal ? 1 : 0);
