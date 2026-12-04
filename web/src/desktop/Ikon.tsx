// Ikon garis sederhana buatan sendiri (SVG inline, offline). Warna mengikuti currentColor.
export type NamaIkon = 'surat' | 'chat' | 'file' | 'bintang' | 'kepercayaan' | 'tutup' | 'lampiran' | 'tabel' | 'grafik' | 'gembok' | 'folder' | 'dokumen' | 'jam';

const JALUR: Record<NamaIkon, string> = {
  surat: 'M3 6.5h18v11H3z M3.5 7l8.5 6.5L20.5 7',
  chat: 'M4 5h16v10H9l-4 4v-4H4z M8 9.5h8 M8 12h5',
  file: 'M6 3h8l4 4v14H6z M14 3v4h4',
  bintang: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z',
  kepercayaan: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z M8.5 12l2.5 2.5 4.5-5',
  tutup: 'M6 6l12 12 M18 6L6 18',
  lampiran: 'M16.5 7.5l-7.8 7.8a2.5 2.5 0 0 0 3.5 3.5l8-8a4 4 0 0 0-5.7-5.7l-8 8a5.5 5.5 0 0 0 7.8 7.8l6.2-6.2',
  tabel: 'M4 4h16v16H4z M4 9.3h16 M4 14.6h16 M9.3 4v16',
  grafik: 'M4 20h16 M7 20v-6 M11 20V9 M15 20v-8 M19 20V5',
  gembok: 'M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  folder: 'M3 6h6l2 2h10v11H3z',
  dokumen: 'M6 3h8l4 4v14H6z M14 3v4h4 M9 12h6 M9 15.5h6',
  jam: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z M12 7.5V12l3 2',
};

export function Ikon({ nama, ukuran = 22, isi }: { nama: NamaIkon; ukuran?: number; isi?: boolean }) {
  return (
    <svg
      className={`ikon ikon-${nama}`}
      width={ukuran}
      height={ukuran}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill={isi ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={JALUR[nama]} />
    </svg>
  );
}
