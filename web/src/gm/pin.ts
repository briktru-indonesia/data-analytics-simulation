// PIN konsol GM disimpan di localStorage tablet trainer supaya tidak diketik ulang setelah memuat ulang.
export const KUNCI_PIN = 'da-gm-pin';

export function pinTersimpan(simpan: Pick<Storage, 'getItem'>): string | null {
  return simpan.getItem(KUNCI_PIN) || null;
}

export function simpanPin(simpan: Pick<Storage, 'setItem' | 'removeItem'>, pin: string | null): void {
  if (pin) simpan.setItem(KUNCI_PIN, pin);
  else simpan.removeItem(KUNCI_PIN);
}
