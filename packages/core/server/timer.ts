// Timer permainan di server. Satuan "detik permainan": berhenti saat jeda, tidak melebihi durasi.
// Semua operasi menerima jam (ms) dari luar, supaya putar ulang log menghasilkan waktu yang sama.

export type OpTimer = { op: 'mulai' } | { op: 'jeda' } | { op: 'lanjut' } | { op: 'tambah'; detik: number } | { op: 'akhiri' };
export type StatusTimer = 'belum' | 'jalan' | 'jeda' | 'habis';

export class TimerError extends Error {
  constructor(public kode: string, pesan: string) {
    super(pesan);
  }
}

export class TimerPermainan {
  private durasi: number;
  /** Detik permainan yang terkumpul sebelum segmen berjalan saat ini. */
  private terkumpul = 0;
  /** Awal segmen berjalan (ms), null bila tidak berjalan. */
  private sejak: number | null = null;
  private mulai = false;
  private diakhiri = false;
  /** Waktu habis dengan sendirinya (bukan lewat "akhiri"); +menit melanjutkan permainan. */
  private habisSendiri = false;

  constructor(durasiDetik: number) {
    this.durasi = durasiDetik;
  }

  /** Bila waktu sudah habis dengan sendirinya, bekukan di titik habis supaya +menit melanjutkan dari sana. */
  private bekukanBilaHabis(nowMs: number) {
    if (this.sejak !== null && !this.diakhiri && this.detik(nowMs) >= this.durasi) {
      this.terkumpul = this.durasi;
      this.sejak = null;
      this.habisSendiri = true;
    }
  }

  terapkan(op: OpTimer, nowMs: number): void {
    const tidakSah = () => new TimerError('TIMER_TIDAK_SAH', 'Perintah timer tidak sah.');
    if (!op || typeof op !== 'object') throw tidakSah();
    if (op.op === 'tambah' && !(typeof op.detik === 'number' && Number.isFinite(op.detik) && op.detik > 0)) throw tidakSah();
    if (!['mulai', 'jeda', 'lanjut', 'tambah', 'akhiri'].includes(op.op)) throw tidakSah();
    this.bekukanBilaHabis(nowMs);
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
        this.durasi += Math.floor(op.detik);
        if (this.habisSendiri) {
          this.habisSendiri = false;
          this.sejak = nowMs;
        }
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
