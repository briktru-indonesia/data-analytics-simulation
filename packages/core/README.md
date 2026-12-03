# Inti bersama Briktru Play! (`@briktru-play/core`)

Modul server yang dipakai bersama oleh game Briktru Play! (Data Analytics Simulation, dan Team Trading setelah overhaul-nya). Inti tidak tahu aturan game apa pun.

| Modul | Isi |
|---|---|
| `server/network.ts` | Pemilihan IP adaptor (ICS `192.168.137.1` → `192.168.0.x` → lainnya) |
| `server/kiosk.ts` | Kontrak URL Kiosk, file tombol, pembacaan penanda (`{TABLET}`, nama, grup, mode) |
| `server/store.ts` | Folder sesi, `session.json`, `actions.jsonl` (fsync per baris, ekor rusak dibuang) |
| `server/sesi.ts` | `Sesi`: `create / act / restore`; game memasang `Penerap`-nya sendiri |
| `server/timer.ts` | Timer permainan (detik permainan, jeda, lanjut, tambah, akhiri) |
| `server/tablet.ts` | Registri tablet + batas peserta |

## Aturan

1. **Inti hanya diubah di repo `data-analytics-simulation`.** Repo lain menerima salinan.
2. Setiap perubahan inti: naikkan `VERSION` (dan `version` di `package.json`), pastikan `npm test` lulus.
3. Salin ke repo lain: `node scripts/sinkron-core.mjs <path-repo-tujuan>`. Skrip menulis `packages/core/SINKRON.json` (versi, commit asal, tanggal) di repo tujuan.
4. Inti tidak boleh mengimpor `engine/` atau `server/` game mana pun.
