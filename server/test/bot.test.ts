// 28 bot memainkan skenario Ritel asli lewat /ws, dikendalikan konsol GM (WS) dengan proyektor terhubung:
// kapasitas penuh, skor akhir, papan skor, log aksi, tanpa bocor kunci (tablet maupun proyektor).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Interaksi, Jawaban, Lampiran, Skenario } from '@data-analytics/engine';
import { hasilTerbaik, keputusanUtama, totalPoin } from '../../engine/src/struktur.ts';
import { muatSkenarioDariFolder } from '../src/skenario.ts';
import { Klien, kioskUji, nyalakan, PIN } from './wsHelpers.ts';

const DIR = fileURLToPath(new URL('../../skenario', import.meta.url));
const KUNCI = ['"hasil"', '"barisBenar"', '"urutanBenar"', '"toleransi"', '"benar"'];

function jawaban(i: Interaksi, terbaik: boolean, s: Skenario): Jawaban {
  switch (i.jenis) {
    case 'pilih':
    case 'grafik': {
      const h = terbaik ? hasilTerbaik(i) : i.pilihan.map((p) => p.hasil).find((x) => totalPoin(x) === 0)!;
      return { pilihan: i.pilihan.find((p) => p.hasil === h)!.id };
    }
    case 'angka':
      return { angka: terbaik ? i.benar : 8 };
    case 'tandai': {
      if (terbaik) return { baris: [...i.barisBenar] };
      const n = (s.lampiran[i.lampiran] as Extract<Lampiran, { jenis: 'tabel' }>).baris.length;
      return { baris: [[...Array(n).keys()].find((b) => !i.barisBenar.includes(b))!] };
    }
    case 'urutkan':
      return { urutan: terbaik ? [...i.urutanBenar] : [...i.urutanBenar].reverse() };
  }
}

/** Pesan yang belum dijawab tidak boleh membawa kunci jawaban. */
function tanpaBocor(st: any) {
  for (const p of st.tampilan?.pesan ?? []) {
    if (p.status === 'dijawab') continue;
    const json = JSON.stringify(p);
    for (const k of KUNCI) assert.ok(!json.includes(k), `bocor ${k} di ${p.id}`);
  }
  if (st.status !== 'SELESAI') assert.equal(st.laporan, null);
  return true;
}

/** Proyektor tidak pernah menerima jawaban, kunci, isi pesan, atau laporan per peserta. */
const LARANG_PROYEKTOR = ['"jawaban"', '"keputusan"', '"terbaik"', '"hasil"', '"barisBenar"', '"pesan"', '"laporan"', '"isi"'];
function proyektorBersih(st: any) {
  const json = JSON.stringify(st);
  for (const k of LARANG_PROYEKTOR) assert.ok(!json.includes(k), `proyektor menerima ${k}`);
  return true;
}

test('28 bot memainkan ritel penuh lewat /ws, dikendalikan konsol GM, proyektor terhubung', { timeout: 60_000 }, async () => {
  const sk = muatSkenarioDariFolder(DIR, 'ritel');
  const keputusan = [...keputusanUtama(sk)].sort((a, b) => a.menit - b.menit);
  const s = await nyalakan({ dirSkenario: DIR });
  const gm = await Klien.buka(s.ws);
  gm.kirim({ type: 'halo', peran: 'gm', pin: PIN });
  await gm.state((st) => st.status === 'TANPA_SESI');
  const perintah = async (p: unknown) => {
    gm.kirim({ type: 'gm', pin: PIN, perintah: p });
    const h = await gm.tunggu((m) => m.type === 'hasilGm', 5000);
    assert.equal(h.ok, true, JSON.stringify(h.error));
  };
  const proyektor = await Klien.buka(s.ws);
  proyektor.kirim({ type: 'halo', peran: 'proyektor' });
  await proyektor.state((st) => proyektorBersih(st) && st.status === 'TANPA_SESI');

  await perintah({ op: 'sesi', skenario: 'ritel' });
  const sesiId = (await gm.state((st) => st.status === 'LOBI')).sesi.id;
  const bot = await Promise.all([...Array(28)].map((_, i) => Klien.tablet(s.ws, kioskUji(i + 1))));
  for (const b of bot) await b.state((st) => tanpaBocor(st) && st.status === 'LOBI' && st.pemain);
  await proyektor.state((st) => proyektorBersih(st) && st.status === 'LOBI' && st.jumlahPeserta === 28 && st.maksPeserta === 28, 5000);
  await gm.state((st) => st.peserta.length === 28 && st.peserta.every((p: any) => p.online), 5000);
  await perintah({ op: 'timer', timer: { op: 'mulai' } });

  let menit = 0;
  for (const p of keputusan) {
    if (p.menit > menit) {
      s.maju((p.menit - menit) * 60_000);
      menit = p.menit;
    }
    await Promise.all(
      bot.map(async (b, i) => {
        await b.state((st) => tanpaBocor(st) && st.status === 'MAIN' && st.tampilan.pesan.some((m: any) => m.id === p.id), 5000);
        b.kirim({ type: 'jawab', pesan: p.id, jawaban: jawaban(p.interaksi!, i % 2 === 0, sk) });
        const h = await b.tunggu((m) => m.type === 'hasil' && m.pesan === p.id, 5000);
        assert.equal(h.ok, true, `bot ${i + 1} ${p.id}: ${JSON.stringify(h.error)}`);
      }),
    );
  }

  // Papan 10 besar saat MAIN: peringkat atas dipegang bot yang selalu memilih jawaban terbaik (indeks genap),
  // termasuk bonus kecepatan (dijawab segera setelah pesan muncul).
  const papan = await proyektor.state((st) => proyektorBersih(st) && st.status === 'MAIN' && st.papan.length === 10 && st.papan[0].bonus === 1, 5000);
  const terbaik = new Set(bot.map((_, i) => kioskUji(i + 1)).filter((_, i) => i % 2 === 0).map((k) => k.nama_lengkap));
  for (const b of papan.papan) assert.ok(terbaik.has(b.nama), `${b.nama} di 10 besar`);
  assert.equal(papan.papan[0].peringkat, 1);
  assert.equal(papan.papan[0].bonus, 1);

  await perintah({ op: 'proyektor', mode: 'semua' });
  await proyektor.state((st) => proyektorBersih(st) && st.papan.length === 28, 5000);
  await perintah({ op: 'timer', timer: { op: 'akhiri' } });
  const akhir = await proyektor.state((st) => proyektorBersih(st) && st.status === 'SELESAI', 5000);
  assert.equal(akhir.akhir.tigaTeratas.length, 3);
  await Promise.all(
    bot.map(async (b, i) => {
      const st = await b.state((x) => tanpaBocor(x) && x.status === 'SELESAI', 5000);
      assert.equal(st.akhir.jenis, i % 2 === 0 ? 'hebat' : 'perluBelajar', `bot ${i + 1}`);
      assert.equal(st.laporan.keputusan.length, 10);
    }),
  );

  const log = readFileSync(s.store.logFile(sesiId), 'utf8')
    .trim()
    .split('\n')
    .map((l) => JSON.parse(l));
  assert.equal(log.filter((e) => e.type === 'daftar' && e.ok).length, 28);
  assert.equal(log.filter((e) => e.type === 'jawab' && e.ok).length, 280);

  for (const b of [...bot, gm, proyektor]) b.tutup();
  await s.tutup();
});
