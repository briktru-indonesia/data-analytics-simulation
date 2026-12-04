// Melaporkan ke layar utama apakah ada jawaban yang sedang disusun (dipilih/diisi tetapi belum dikirim).
import { useEffect, useRef } from 'react';

export function useLaporDraf(ada: boolean, onDraf?: (ada: boolean) => void) {
  const ref = useRef(onDraf);
  ref.current = onDraf;
  useEffect(() => {
    ref.current?.(ada);
  }, [ada]);
  // Terkirim atau berpindah pesan: draf hilang.
  useEffect(() => () => ref.current?.(false), []);
}
