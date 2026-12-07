// Sesi Data Analytics Simulation: inti Briktru Play! (Sesi, timer, registri tablet) + mesin skenario.
// Semua perubahan state lewat Sesi.act(); detik permainan dihitung saat aksi dicatat dan disimpan di args.

import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { RegistriTablet, Sesi, TimerPermainan, type OpTimer, type ParamKiosk, type Penerap, type SessionStore, type StatusTimer } from '@briktru-play/core/server';
import { GameError, KOMPETENSI, Permainan, type Kompetensi, type HasilJawab, type Jawaban, type JenisAkhir, type Laporan, type Skenario, type TampilanPemain, type Tokoh } from '@data-analytics/engine';
import { muatSkenarioDariFolder } from './skenario.ts';
import { keputusanUtama } from '@data-analytics/engine';

export const MAKS_PESERTA = 28;

export type StatusSesi = 'LOBI' | 'MAIN' | 'SELESAI';

export type ModeProyektor = 'sepuluh' | 'semua';

export interface MetaSesiGame {
  id: string;
  status: StatusSesi;
  skenario: string;
  createdAt: string;
  /** Tampilan papan skor proyektor (bukan state permainan; tidak lewat act). */
  modeProyektor?: ModeProyektor;
  /** Ekspor terakhir yang berhasil (bukan state permainan; tidak lewat act). Reset sesi SELESAI menunggu ini. */
  ekspor?: InfoEkspor;
}

export interface InfoEkspor {
  folder: string;
  /** Waktu ISO. */
  pada: string;
  jumlah: number;
}

export interface BarisPeserta {
  tablet: string;
  nama: string;
  grup: string | null;
  skor: number;
  /** Bonus kecepatan (papan skor saja). */
  bonus: number;
  persen: number;
  /** Keputusan utama yang sudah dijawab (pesan susulan tidak dihitung). */
  dijawab: number;
  detikTerakhir: number | null;
}

interface StateGame {
  skenario: Skenario;
  timer: TimerPermainan;
  registri: RegistriTablet;
  pemain: Map<string, Permainan>;
}

type ArgsDaftar = ParamKiosk & { tablet: string };
type ArgsBaca = { tablet: string; pesan: string; detik: number };
type ArgsJawab = ArgsBaca & { jawaban: Jawaban };

/**
 * Skenario disalin ke folder sesi (skenario.json) saat sesi dibuat. Putar ulang selalu memakai salinan itu,
 * sehingga mengubah file skenario (mis. git pull) tidak mengubah skor sesi yang sedang berjalan.
 */
function muatSalinan(store: SessionStore<MetaSesiGame>, dirSkenario: string, meta: MetaSesiGame): Skenario {
  const file = join(store.dir(meta.id), 'skenario.json');
  if (existsSync(file)) return JSON.parse(readFileSync(file, 'utf8')) as Skenario;
  const s = muatSkenarioDariFolder(dirSkenario, meta.skenario);
  writeFileSync(file, JSON.stringify(s));
  return s;
}

function penerap(store: SessionStore<MetaSesiGame>, dirSkenario: string): Penerap<MetaSesiGame, StateGame> {
  return {
    awal: (meta) => {
      const skenario = muatSalinan(store, dirSkenario, meta);
      return { skenario, timer: new TimerPermainan(skenario.durasiMenit * 60), registri: new RegistriTablet(MAKS_PESERTA), pemain: new Map() };
    },
    terapkan(s, type, args, t) {
      switch (type) {
        case 'daftar': {
          const a = args as ArgsDaftar;
          if (typeof a?.tablet !== 'string' || a.tablet.trim() === '')
            throw new GameError('TANPA_TABLET', 'Buka Data Analytics dari tombol Kiosk di tablet.');
          if (!s.pemain.has(a.tablet) && s.timer.status(t) === 'habis')
            throw new GameError('SESI_SELESAI', 'Permainan sudah selesai. Tunggu sesi berikutnya.');
          const r = s.registri.daftar(a, t);
          if (!r.ok) throw new GameError(r.kode, r.pesan);
          if (!s.pemain.has(a.tablet)) s.pemain.set(a.tablet, new Permainan(s.skenario, s.timer.detik(t)));
          return r;
        }
        case 'timer':
          // Saat waktu habis, laporan (berisi pilihan terbaik) sudah tampil di tablet; melanjutkan permainan membocorkan kunci.
          if ((args as OpTimer)?.op === 'tambah' && s.timer.status(t) === 'habis')
            throw new GameError('SUDAH_SELESAI', 'Waktu sudah habis dan laporan sudah tampil di tablet. Tambah menit sebelum waktu habis.');
          s.timer.terapkan(args as OpTimer, t);
          return null;
        case 'baca':
        case 'jawab': {
          const a = args as ArgsJawab;
          const st = s.timer.status(t);
          if (st === 'belum') throw new GameError('BELUM_MULAI', 'Permainan belum dimulai. Tunggu aba-aba trainer.');
          if (st === 'habis' && type === 'jawab') throw new GameError('WAKTU_HABIS', 'Waktu permainan sudah habis.');
          if (st === 'jeda' && type === 'jawab') throw new GameError('DIJEDA', 'Permainan sedang dijeda. Tunggu aba-aba trainer.');
          const p = s.pemain.get(a.tablet);
          if (!p) throw new GameError('TABLET_TIDAK_DIKENAL', 'Tablet ini belum terdaftar. Buka lagi dari tombol Kiosk.');
          if (type === 'baca') return p.baca(a.pesan, a.detik);
          return p.jawab(a.pesan, a.jawaban, a.detik);
        }
        default:
          throw new GameError('AKSI_TIDAK_DIKENAL', `Aksi "${type}" tidak dikenal.`);
      }
    },
  };
}

/** Urut nomor tablet secara angka ("2" sebelum "10"); selain angka urut teks. */
export const urutTablet = (a: string, b: string) => a.localeCompare(b, 'id', { numeric: true });

export class SesiGame {
  private constructor(private readonly sesi: Sesi<MetaSesiGame, StateGame>) {}

  static buat(store: SessionStore<MetaSesiGame>, dirSkenario: string, skenario: string, nowMs = Date.now()): SesiGame {
    const meta: MetaSesiGame = { id: randomBytes(4).toString('hex'), status: 'LOBI', skenario, createdAt: new Date(nowMs).toISOString() };
    // Muat dulu supaya skenario rusak/tidak ada tidak meninggalkan folder sesi kosong.
    muatSkenarioDariFolder(dirSkenario, skenario);
    return new SesiGame(Sesi.create(store, meta, penerap(store, dirSkenario), nowMs));
  }

  static pulihkan(store: SessionStore<MetaSesiGame>, dirSkenario: string, id: string) {
    const { sesi, laporan } = Sesi.restore(store, id, penerap(store, dirSkenario));
    return { sesi: new SesiGame(sesi), laporan };
  }

  get id() {
    return this.sesi.id;
  }

  private get state() {
    return this.sesi.state;
  }

  daftar(p: ArgsDaftar, nowMs = Date.now()) {
    return this.sesi.act('daftar', p, 'tablet', nowMs);
  }

  timer(op: OpTimer, by: string, nowMs = Date.now()) {
    this.sesi.act('timer', op, by, nowMs);
    const status = this.status(nowMs);
    if (status !== this.sesi.meta.status) {
      this.sesi.meta = { ...this.sesi.meta, status };
      this.sesi.simpanMeta();
    }
  }

  baca(tablet: string, pesan: string, nowMs = Date.now()) {
    this.sesi.act('baca', { tablet, pesan, detik: this.state.timer.detik(nowMs) }, 'tablet', nowMs);
  }

  jawab(tablet: string, pesan: string, jawaban: Jawaban, nowMs = Date.now()): HasilJawab {
    return this.sesi.act('jawab', { tablet, pesan, jawaban, detik: this.state.timer.detik(nowMs) }, 'tablet', nowMs) as HasilJawab;
  }

  private pemain(tablet: string): Permainan {
    const p = this.state.pemain.get(tablet);
    if (!p) throw new GameError('TABLET_TIDAK_DIKENAL', 'Tablet ini belum terdaftar. Buka lagi dari tombol Kiosk.');
    return p;
  }

  tampilan(tablet: string, nowMs = Date.now()): TampilanPemain {
    return this.pemain(tablet).tampilan(this.state.timer.detik(nowMs));
  }

  laporan(tablet: string, nowMs = Date.now()): Laporan {
    return this.pemain(tablet).laporan(this.state.timer.detik(nowMs));
  }

  /** Layar pembuka skenario (teks Bahasa Indonesia). */
  pembuka() {
    const s = this.state.skenario;
    return { judul: s.judul.id, industri: s.industri.id, cerita: s.pembuka.cerita.id, peran: s.pembuka.peran.id, tokoh: s.tokoh };
  }

  pemainAda(tablet: string): boolean {
    return this.state.pemain.has(tablet);
  }

  namaPemain(tablet: string): string {
    return this.state.registri.ambil(tablet)?.nama ?? `Tablet ${tablet}`;
  }

  statusTimer(nowMs = Date.now()): StatusTimer {
    return this.state.timer.status(nowMs);
  }

  get durasiDetik(): number {
    return this.state.skenario.durasiMenit * 60;
  }

  /** Email penutup sesuai akhir cerita peserta. */
  akhirCerita(tablet: string, nowMs = Date.now()): { jenis: JenisAkhir; dari: Tokoh; judul: string; isi: string } {
    const jenis = this.laporan(tablet, nowMs).akhir;
    const a = this.state.skenario.akhir[jenis];
    const dari = this.state.skenario.tokoh.find((t) => t.id === a.dari) ?? { id: a.dari, nama: a.dari, jabatan: { id: '' } };
    return { jenis, dari, judul: a.judul.id, isi: a.isi.id };
  }

  status(nowMs = Date.now()): StatusSesi {
    const s = this.state.timer.status(nowMs);
    return s === 'belum' ? 'LOBI' : s === 'habis' ? 'SELESAI' : 'MAIN';
  }

  ringkasan(nowMs = Date.now()) {
    return {
      sesi: this.id,
      status: this.status(nowMs),
      skenario: this.sesi.meta.skenario,
      peserta: this.state.registri.semua().length,
      sisaDetik: this.state.timer.sisa(nowMs),
    };
  }

  get skenarioId(): string {
    return this.sesi.meta.skenario;
  }

  get ekspor(): InfoEkspor | null {
    return this.sesi.meta.ekspor ?? null;
  }

  tandaiEkspor(info: InfoEkspor) {
    this.sesi.meta = { ...this.sesi.meta, ekspor: info };
    this.sesi.simpanMeta();
  }

  /** Salinan skenario sesi (lengkap dengan kunci; hanya untuk ekspor di server). */
  get skenarioLengkap(): Skenario {
    return this.state.skenario;
  }

  get modeProyektor(): ModeProyektor {
    return this.sesi.meta.modeProyektor ?? 'sepuluh';
  }

  setModeProyektor(mode: ModeProyektor) {
    if (mode !== 'sepuluh' && mode !== 'semua') throw new GameError('MODE_TIDAK_SAH', 'Mode proyektor tidak dikenal.');
    this.sesi.meta = { ...this.sesi.meta, modeProyektor: mode };
    this.sesi.simpanMeta();
  }

  private utamaCache?: Set<string>;
  private get idKeputusanUtama(): Set<string> {
    return (this.utamaCache ??= new Set(keputusanUtama(this.state.skenario).map((p) => p.id)));
  }

  /** Jumlah keputusan utama skenario (penyebut "dijawab n/10" di konsol GM). */
  get jumlahKeputusan(): number {
    return this.idKeputusanUtama.size;
  }

  /** Satu baris per peserta terdaftar, urut nomor tablet. */
  barisPeserta(nowMs = Date.now()): BarisPeserta[] {
    const d = this.state.timer.detik(nowMs);
    const utama = this.idKeputusanUtama;
    return this.state.registri
      .semua()
      .filter((t) => this.state.pemain.has(t.tablet))
      .map((t) => {
        const p = this.state.pemain.get(t.tablet)!;
        const tp = p.tampilan(d);
        return {
          tablet: t.tablet,
          nama: t.nama,
          grup: t.grup,
          skor: tp.skor,
          bonus: tp.bonus,
          persen: p.laporan(d).persen,
          dijawab: p.jumlahDijawab(utama),
          detikTerakhir: p.detikJawabTerakhir(),
        };
      })
      .sort((a, b) => urutTablet(a.tablet, b.tablet));
  }

  /** Rata-rata persen tiap kompetensi seluruh peserta (dibulatkan); 0 bila belum ada peserta. */
  rataKompetensi(nowMs = Date.now()): Record<Kompetensi, number> {
    const d = this.state.timer.detik(nowMs);
    const lap = [...this.state.pemain.values()].map((p) => p.laporan(d));
    return Object.fromEntries(KOMPETENSI.map((k) => [k, lap.length ? Math.round(lap.reduce((a, l) => a + l.kompetensi[k].persen, 0) / lap.length) : 0])) as Record<Kompetensi, number>;
  }

  close() {
    this.sesi.close();
  }
}
