// Kerangka sesi Briktru Play!: setiap perubahan state lewat act(), dicatat ke actions.jsonl
// (berhasil MAUPUN ditolak), sehingga state bisa dipulihkan dengan memutar ulang log.
// Game memasang Penerap-nya sendiri; inti tidak tahu aturan game apa pun.

import { ActionLog, readActionLog, type EntriLog, type SessionStore } from './store.ts';

export interface Penerap<M, S> {
  /** State awal dari meta sesi. */
  awal(meta: M): S;
  /** Menerapkan satu aksi pada waktu t (ms). Boleh melempar error berkode (properti kode/code). */
  terapkan(state: S, type: string, args: unknown, t: number): unknown;
}

export interface LaporanPulih {
  aksi: number;
  ditolak: number;
  dibuang: number;
  /** Aksi yang hasil putar ulangnya (ok/kode error) berbeda dari yang tercatat. Harus 0. */
  selisih: number;
}

/** Kode error untuk log: GameError (kode), StoreError (code), lainnya 'ERROR'. */
export const kodeError = (e: unknown): string => {
  const x = e as { kode?: unknown; code?: unknown };
  return typeof x?.kode === 'string' ? x.kode : typeof x?.code === 'string' ? x.code : 'ERROR';
};

export class Sesi<M extends { id: string; status: string }, S> {
  private log: ActionLog;
  private n: number;

  private constructor(
    private readonly store: SessionStore<M>,
    public meta: M,
    private readonly penerap: Penerap<M, S>,
    public readonly state: S,
    log: ActionLog,
    n: number,
  ) {
    this.log = log;
    this.n = n;
  }

  get id() {
    return this.meta.id;
  }

  /** Membuat sesi baru dan menjadikannya sesi aktif. */
  static create<M extends { id: string; status: string }, S>(store: SessionStore<M>, meta: M, penerap: Penerap<M, S>, _nowMs = Date.now()): Sesi<M, S> {
    store.create(meta);
    store.setActive(meta.id);
    return new Sesi(store, meta, penerap, penerap.awal(meta), new ActionLog(store.logFile(meta.id), 0), 0);
  }

  /** Memuat sesi dari disk dan memutar ulang log aksinya. */
  static restore<M extends { id: string; status: string }, S>(store: SessionStore<M>, id: string, penerap: Penerap<M, S>): { sesi: Sesi<M, S>; laporan: LaporanPulih } {
    const meta = store.loadMeta(id);
    const state = penerap.awal(meta);
    const file = store.logFile(id);
    const baca = readActionLog(file);
    const laporan: LaporanPulih = { aksi: baca.entries.length, ditolak: 0, dibuang: baca.dibuang, selisih: 0 };
    for (const e of baca.entries) {
      let err: string | undefined;
      try {
        penerap.terapkan(state, e.type, e.args, e.t);
      } catch (x) {
        err = kodeError(x);
      }
      if (!e.ok) laporan.ditolak++;
      if ((e.ok ? undefined : e.err) !== err) laporan.selisih++;
    }
    return { sesi: new Sesi(store, meta, penerap, state, new ActionLog(file, baca.validBytes), baca.entries.length), laporan };
  }

  /** Menjalankan satu aksi dan mencatatnya. Error dilempar ulang setelah dicatat. */
  act(type: string, args: unknown, by: string, nowMs = Date.now()): unknown {
    const a = args === undefined ? null : (JSON.parse(JSON.stringify(args)) as unknown);
    const entri: EntriLog = { n: this.n + 1, t: nowMs, by, type, args: a, ok: true };
    let hasil: unknown;
    let error: unknown;
    try {
      hasil = this.penerap.terapkan(this.state, type, a, nowMs);
    } catch (e) {
      error = e;
      entri.ok = false;
      entri.err = kodeError(e);
    }
    this.log.append(entri);
    this.n++;
    if (!entri.ok) throw error;
    return hasil;
  }

  get jumlahAksi() {
    return this.n;
  }

  simpanMeta() {
    this.store.saveMeta(this.meta);
  }

  close() {
    this.log.close();
  }
}
