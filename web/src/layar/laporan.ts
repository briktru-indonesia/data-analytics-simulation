// Fungsi bantu laporan di tablet (murni, teruji).
import { KOMPETENSI, NAMA_KOMPETENSI } from '../../../engine/src/types.ts';
import { angkaId } from '../grafik/skala.ts';
import type { InteraksiTampil, Jawaban, Kompetensi, Laporan } from '../tipe.ts';

export function baris4Kompetensi(l: Laporan): { kode: Kompetensi; nama: string; persen: number; poin: number; maks: number }[] {
  return KOMPETENSI.map((kode) => {
    const n = l.kompetensi[kode];
    return { kode, nama: NAMA_KOMPETENSI[kode], persen: Math.round(n.persen), poin: n.poin, maks: n.maks };
  });
}

const HURUF = 'ABCDEFGH';

export function teksJawaban(j: Jawaban | undefined, i?: InteraksiTampil): string {
  if (!j) return 'Tidak dijawab';
  if ('angka' in j) return angkaId(j.angka);
  if ('baris' in j) return `${j.baris.length} baris ditandai`;
  if ('pilihan' in j) {
    if (i && (i.jenis === 'pilih' || i.jenis === 'grafik')) {
      const n = i.pilihan.findIndex((p) => p.id === j.pilihan);
      if (n >= 0) return `Pilihan ${HURUF[n]}: ${i.pilihan[n].teks.id}`;
    }
    return `Pilihan ${j.pilihan}`;
  }
  const nama = (id: string) => (i?.jenis === 'urutkan' ? (i.item.find((x) => x.id === id)?.teks.id ?? id) : id);
  return `Urutan: ${j.urutan.map(nama).join(' → ')}`;
}
