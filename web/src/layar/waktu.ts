// Waktu relatif pesan ("baru saja", "3 mnt lalu").
export function waktuRelatif(munculDetik: number, sekarangDetik: number): string {
  const m = Math.floor((sekarangDetik - munculDetik) / 60);
  return m < 1 ? 'baru saja' : `${m} mnt lalu`;
}
