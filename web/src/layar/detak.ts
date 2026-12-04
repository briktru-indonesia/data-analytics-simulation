// Hook: render ulang setiap detik (untuk timer dan lama percakapan).
import { useEffect, useState } from 'react';

export function useDetak(ms = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
