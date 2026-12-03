// Penyimpanan sesi di disk: <root>/<id>/session.json + actions.jsonl, plus penunjuk sesi aktif.
// Tanpa database (tanpa dependensi native): state game = meta + putar ulang log aksi.

import { closeSync, existsSync, fsyncSync, ftruncateSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, writeSync } from 'node:fs';
import { join } from 'node:path';

/** Satu baris actions.jsonl. `n` berurutan mulai 1; aksi yang ditolak tetap dicatat (ok: false). */
export interface EntriLog {
  n: number;
  t: number;
  by: string;
  type: string;
  args: unknown;
  ok: boolean;
  err?: string;
}

export class StoreError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}

/** Menulis file secara atomik: tulis ke .tmp, fsync, lalu ganti nama. */
export function writeJsonAtomic(file: string, data: unknown) {
  const tmp = `${file}.tmp`;
  const fd = openSync(tmp, 'w');
  try {
    writeSync(fd, JSON.stringify(data, null, 2));
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
  renameSync(tmp, file);
}

export interface HasilBacaLog {
  entries: EntriLog[];
  /** Jumlah byte valid di awal file. */
  validBytes: number;
  /** Jumlah baris rusak di ekor yang dibuang (0 atau 1). */
  dibuang: number;
}

/** Membaca actions.jsonl. Hanya baris TERAKHIR yang boleh rusak; kerusakan di tengah = error. */
export function readActionLog(file: string): HasilBacaLog {
  if (!existsSync(file)) return { entries: [], validBytes: 0, dibuang: 0 };
  const buf = readFileSync(file);
  const entries: EntriLog[] = [];
  let pos = 0;
  let dibuang = 0;
  while (pos < buf.length) {
    const nl = buf.indexOf(0x0a, pos);
    const end = nl === -1 ? buf.length : nl;
    const line = buf.subarray(pos, end).toString('utf8').trim();
    const terakhir = nl === -1 || nl === buf.length - 1;
    if (line) {
      let e: EntriLog | null = null;
      try {
        e = JSON.parse(line) as EntriLog;
      } catch {
        e = null;
      }
      // Baris tanpa newline di akhir file = penulisan terpotong, walau JSON-nya kebetulan utuh.
      if (!e || nl === -1) {
        if (!terakhir) throw new StoreError('LOG_RUSAK', `Log aksi rusak di tengah file (byte ${pos}). Hubungi tim teknis.`);
        dibuang = 1;
        break;
      }
      const harap = entries.length + 1;
      if (e.n !== harap) throw new StoreError('LOG_URUTAN', `Nomor aksi tidak berurutan: diharapkan ${harap}, tertulis ${e.n}.`);
      entries.push(e);
    }
    pos = end + 1;
  }
  return { entries, validBytes: dibuang ? pos : buf.length, dibuang };
}

/** Log aksi yang terbuka untuk ditambah. Setiap baris langsung di-fsync ke disk. */
export class ActionLog {
  private fd: number | null;
  private pos: number;

  constructor(readonly file: string, validBytes: number) {
    this.fd = openSync(file, existsSync(file) ? 'r+' : 'w+');
    // Buang ekor yang rusak agar baris berikutnya tidak menyambung ke potongan lama.
    ftruncateSync(this.fd, validBytes);
    this.pos = validBytes;
  }

  append(entry: EntriLog) {
    if (this.fd === null) throw new StoreError('LOG_TERTUTUP', 'Log aksi sudah ditutup.');
    const line = Buffer.from(JSON.stringify(entry) + '\n', 'utf8');
    writeSync(this.fd, line, 0, line.length, this.pos);
    fsyncSync(this.fd);
    this.pos += line.length;
  }

  close() {
    if (this.fd !== null) closeSync(this.fd);
    this.fd = null;
  }
}

/** Folder sesi. Meta generik: setiap game menyimpan field-nya sendiri. */
export class SessionStore<M extends { id: string }> {
  constructor(readonly root: string) {
    mkdirSync(root, { recursive: true });
  }

  dir(id: string) {
    if (!/^[A-Za-z0-9_-]+$/.test(id)) throw new StoreError('ID_SESI', 'ID sesi tidak valid.');
    return join(this.root, id);
  }

  logFile(id: string) {
    return join(this.dir(id), 'actions.jsonl');
  }

  exists(id: string) {
    return existsSync(join(this.dir(id), 'session.json'));
  }

  create(meta: M) {
    if (this.exists(meta.id)) throw new StoreError('SESI_ADA', `Sesi ${meta.id} sudah ada.`);
    mkdirSync(this.dir(meta.id), { recursive: true });
    this.saveMeta(meta);
  }

  saveMeta(meta: M) {
    writeJsonAtomic(join(this.dir(meta.id), 'session.json'), meta);
  }

  loadMeta(id: string): M {
    const file = join(this.dir(id), 'session.json');
    if (!existsSync(file)) throw new StoreError('SESI_TIDAK_ADA', `Sesi ${id} tidak ditemukan.`);
    return JSON.parse(readFileSync(file, 'utf8')) as M;
  }

  remove(id: string) {
    rmSync(this.dir(id), { recursive: true, force: true });
    if (this.activeId() === id) this.setActive(null);
  }

  activeId(): string | null {
    const file = join(this.root, 'aktif.json');
    if (!existsSync(file)) return null;
    const id = (JSON.parse(readFileSync(file, 'utf8')) as { id: string | null }).id;
    return id && this.exists(id) ? id : null;
  }

  setActive(id: string | null) {
    writeJsonAtomic(join(this.root, 'aktif.json'), { id });
  }
}
