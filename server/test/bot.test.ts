// 28 bot memainkan skenario Ritel asli lewat /ws: kapasitas penuh, skor akhir, log aksi, tanpa bocor kunci.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Interaksi, Jawaban, Lampiran, Skenario } from '@data-analytics/engine';
import { hasilTerbaik, keputusanUtama, totalPoin } from '../../engine/src/struktur.ts';
import { muatSkenarioDariFolder } from '../src/skenario.ts';
import { Klien, kioskUji, nyalakan } from './wsHelpers.ts';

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

test('28 bot memainkan ritel penuh lewat /ws', { timeout: 60_000 }, async () => {
  const sk = muatSkenarioDariFolder(DIR, 'ritel');
  const keputusan = [...keputusanUtama(sk)].sort((a, b) => a.menit - b.menit);
  const s = await nyalakan({ dirSkenario: DIR });
  const buat = await s.gm('/api/gm/sesi', { skenario: 'ritel' });
  assert.equal(buat.status, 200);
  const bot = await Promise.all([...Array(28)].map((_, i) => Klien.tablet(s.ws, kioskUji(i + 1))));
  for (const b of bot) await b.state((st) => tanpaBocor(st) && st.status === 'LOBI' && st.pemain);
  assert.equal((await s.gm('/api/gm/timer', { op: 'mulai' })).status, 200);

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

  assert.equal((await s.gm('/api/gm/timer', { op: 'akhiri' })).status, 200);
  await Promise.all(
    bot.map(async (b, i) => {
      const st = await b.state((x) => tanpaBocor(x) && x.status === 'SELESAI', 5000);
      assert.equal(st.akhir.jenis, i % 2 === 0 ? 'hebat' : 'perluBelajar', `bot ${i + 1}`);
      assert.equal(st.laporan.keputusan.length, 10);
    }),
  );

  const log = readFileSync(s.store.logFile(buat.body.sesi), 'utf8')
    .trim()
    .split('\n')
    .map((l) => JSON.parse(l));
  assert.equal(log.filter((e) => e.type === 'daftar' && e.ok).length, 28);
  assert.equal(log.filter((e) => e.type === 'jawab' && e.ok).length, 280);

  for (const b of bot) b.tutup();
  await s.tutup();
});
