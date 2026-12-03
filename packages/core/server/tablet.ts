// Registri tablet peserta. Kunci = nomor tablet dari Kiosk ({TABLET}), bukan IP.

import type { ParamKiosk } from './kiosk.ts';

export interface Tablet {
  tablet: string;
  nama: string;
  grup: string | null;
  terakhirTerlihat: number;
}

export type HasilDaftar = { ok: true; baru: boolean } | { ok: false; kode: 'PENUH'; pesan: string };

export class RegistriTablet {
  private peta = new Map<string, Tablet>();

  constructor(readonly maks: number) {}

  daftar(p: ParamKiosk & { tablet: string }, nowMs: number): HasilDaftar {
    const lama = this.peta.get(p.tablet);
    if (!lama && this.peta.size >= this.maks) {
      return { ok: false, kode: 'PENUH', pesan: `Kelas sudah penuh (${this.maks} peserta). Hubungi trainer.` };
    }
    this.peta.set(p.tablet, { tablet: p.tablet, nama: p.nama ?? `Tablet ${p.tablet}`, grup: p.grup, terakhirTerlihat: nowMs });
    return { ok: true, baru: !lama };
  }

  ambil(tablet: string): Tablet | undefined {
    return this.peta.get(tablet);
  }

  semua(): Tablet[] {
    return [...this.peta.values()];
  }
}
