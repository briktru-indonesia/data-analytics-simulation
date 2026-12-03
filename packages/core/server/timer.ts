// Timer permainan di server. Satuan "detik permainan": berhenti saat jeda, tidak melebihi durasi.
// Semua operasi menerima jam (ms) dari luar, supaya putar ulang log menghasilkan waktu yang sama.

export type OpTimer = { op: 'mulai' } | { op: 'jeda' } | { op: 'lanjut' } | { op: 'tambah'; detik: number } | { op: 'akhiri' };
export type StatusTimer = 'belum' | 'jalan' | 'jeda' | 'habis';

export class TimerPermainan {
  private durasi: number;
  /** Detik permainan yang terkumpul sebelum segmen berjalan saat ini. */
  private terkumpul = 0;
  /** Awal segmen berjalan (ms), null bila tidak berjalan. */
  private sejak: number | null = null;
  private mulai = false;
  private diakhiri = false;

  constructor(durasiDetik: number) {
    this.durasi = durasiDetik;
  }

  terapkan(op: OpTimer, nowMs: number): void {
    switch (op.op) {
      case 'mulai':
        if (!this.mulai) {
          this.mulai = true;
          this.sejak = nowMs;
        }
        return;
      case 'jeda':
        if (this.sejak !== null && this.status(nowMs) === 'jalan') {
          this.terkumpul = this.detik(nowMs);
          this.sejak = null;
        }
        return;
      case 'lanjut':
        if (this.mulai && this.sejak === null && !this.diakhiri) this.sejak = nowMs;
        return;
      case 'tambah':
        this.durasi += Math.max(0, Math.floor(op.detik));
        return;
      case 'akhiri':
        if (!this.mulai) this.mulai = true;
        this.terkumpul = this.detik(nowMs);
        this.sejak = null;
        this.diakhiri = true;
        return;
    }
  }

  detik(nowMs: number): number {
    const berjalan = this.sejak === null ? 0 : Math.max(0, Math.floor((nowMs - this.sejak) / 1000));
    return Math.min(this.durasi, this.terkumpul + berjalan);
  }

  sisa(nowMs: number): number {
    return this.diakhiri ? 0 : this.durasi - this.detik(nowMs);
  }

  status(nowMs: number): StatusTimer {
    if (!this.mulai) return 'belum';
    if (this.diakhiri || this.detik(nowMs) >= this.durasi) return 'habis';
    return this.sejak === null ? 'jeda' : 'jalan';
  }
}
