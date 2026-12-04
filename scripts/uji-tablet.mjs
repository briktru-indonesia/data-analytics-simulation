// Uji ujung-ke-ujung tablet (Playwright; tidak ikut npm test).
// Menyalakan server di dalam proses dengan jam palsu, memainkan Ritel lewat UI di 2 tablet
// (tablet 1 jawaban terbaik, tablet 2 jawaban terburuk), lalu menyimpan tangkapan layar di uji-tablet/.
// Pakai: npm run build, lalu node scripts/uji-tablet.mjs

import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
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
const app = buildApp({ store: new SessionStore(dataDir), dirSkenario: join(ROOT, 'skenario'), webDir: WEB, gmPin: PIN, jam: () => now, siaranMs: 150 });
await app.listen({ port: 0, host: '127.0.0.1' });
const BASE = `http://127.0.0.1:${app.server.address().port}`;
const gm = async (path, body = {}) => {
  const r = await fetch(BASE + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-pin': PIN }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status} ${await r.text()}`);
  return r.json();
};

const sk = muatSkenarioDariFolder(join(ROOT, 'skenario'), 'ritel');
const tokoh = new Map(sk.tokoh.map((t) => [t.id, t.nama]));
const keputusan = [...keputusanUtama(sk)].sort((a, b) => a.menit - b.menit);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
const galat = [];
const halaman = async (query) => {
  const p = await ctx.newPage();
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

  await gm('/api/gm/sesi', { skenario: 'ritel' });
  const t1 = await halaman('?tablet=1&nama_lengkap=Uji%20Satu');
  const t2 = await halaman('?tablet=2&nama_lengkap=Uji%20Dua');
  await t1.locator('.lobi').waitFor();
  await t2.locator('.lobi').waitFor();
  await foto(t1, '01-lobi');
  await gm('/api/gm/timer', { op: 'mulai' });

  /** Membuka pesan p: lewat kartu chat baru bila muncul, atau dari daftar di tab yang sesuai. */
  async function buka(page, p, rekam) {
    const nama = tokoh.get(p.dari) ?? p.dari;
    const batas = Date.now() + 15000;
    while (Date.now() < batas) {
      const kartu = page.locator('.kartu-chat');
      if (await kartu.isVisible()) {
        const judul = await kartu.locator('.kartu-chat-judul').innerText();
        if (p.kanal === 'chat' && judul.includes(nama)) {
          if (rekam) await fotoSekali(page, '03-chat-baru');
          await kartu.getByRole('button', { name: 'Balas Sekarang' }).click();
          await page.locator('.jendela-chat').waitFor();
          return;
        }
        await kartu.getByRole('button', { name: 'Nanti' }).click();
        continue;
      }
      await klik(page, page.locator('.tab button', { hasText: p.kanal === 'chat' ? 'Percakapan' : 'Kotak Masuk' }));
      const item = page.locator('.daftar-pesan li', { hasText: p.judul.id }).first();
      if (await item.isVisible()) {
        if (rekam && p.kanal === 'email') await fotoSekali(page, '02-kotak-masuk');
        await klik(page, item);
        await page.locator('.buka-judul, .jendela-chat').first().waitFor();
        return;
      }
      await page.waitForTimeout(200);
    }
    throw new Error(`Pesan ${p.id} tidak muncul di tablet.`);
  }

  /** Chat yang datang saat sedang menjawab ditunda dulu ("Nanti"), seperti peserta sungguhan. */
  async function klik(page, loc) {
    const kartu = page.locator('.kartu-chat');
    for (let coba = 0; ; coba++) {
      if (await kartu.isVisible()) await kartu.getByRole('button', { name: 'Nanti' }).click();
      try {
        return await loc.click({ timeout: 2000 });
      } catch (e) {
        if (coba >= 5) throw e;
      }
    }
  }

  async function jawab(page, p, terbaik, rekam) {
    await buka(page, p, rekam);
    const i = p.interaksi;
    const area = page.locator('.kolom-baca');
    await area.locator('.interaksi').waitFor();
    const nama = `04-${p.id}-${i.jenis}`;
    if (i.jenis === 'pilih' || i.jenis === 'grafik') {
      const h = terbaik ? hasilTerbaik(i) : i.pilihan.map((x) => x.hasil).find((x) => totalPoin(x) === 0);
      await klik(page, area.locator('button.pilihan').nth(i.pilihan.findIndex((x) => x.hasil === h)));
      if (rekam) await fotoSekali(page, nama);
      await klik(page, area.locator('.konfirmasi').getByRole('button', { name: 'Kirim' }));
    } else if (i.jenis === 'angka') {
      await klik(page, area.locator('input[inputmode=decimal]'));
      await area.locator('input[inputmode=decimal]').fill(terbaik ? String(i.benar).replace('.', ',') : '8');
      if (rekam) await fotoSekali(page, nama);
      await klik(page, area.getByRole('button', { name: 'Kirim' }));
    } else if (i.jenis === 'tandai') {
      const baris = terbaik ? i.barisBenar : [sk.lampiran[i.lampiran].baris.findIndex((_, n) => !i.barisBenar.includes(n))];
      for (const b of baris) await klik(page, area.locator('tr.bisa-ketuk').nth(b));
      if (rekam) await fotoSekali(page, nama);
      await klik(page, area.locator('.konfirmasi').getByRole('button', { name: 'Kirim' }));
    } else if (i.jenis === 'urutkan') {
      const target = terbaik ? [...i.urutanBenar] : [...i.urutanBenar].reverse();
      const teks = new Map(i.item.map((x) => [x.teks.id, x.id]));
      for (let pos = 0; pos < target.length; pos++) {
        const sekarang = (await area.locator('.urut-teks').allInnerTexts()).map((t) => teks.get(t));
        for (let j = sekarang.indexOf(target[pos]); j > pos; j--) await klik(page, area.locator('.urutkan li').nth(j).getByRole('button', { name: 'Naik' }));
      }
      if (rekam) await fotoSekali(page, nama);
      await klik(page, area.getByRole('button', { name: 'Kirim urutan ini' }));
    }
    await area.locator('.gelembung.saya').waitFor({ timeout: 5000 });
    if (rekam) await fotoSekali(page, `05-${p.id}-balasan`);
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
  await fotoSekali(t1, '06-header-akhir-main');

  now += 2 * 60_000;
  await gm('/api/gm/timer', { op: 'akhiri' });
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
