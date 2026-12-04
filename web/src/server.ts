// Koneksi WebSocket ke server: kirim `halo` saat tersambung, terima `state`, sambung ulang otomatis.
import { kirimBila } from './kirim.ts';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { HasilJawab, Jawaban, StateTablet } from './tipe.ts';

export type Galat = { kode: string; pesan: string };
export type HasilTerakhir = { pesan: string; ok: boolean; hasil?: HasilJawab; error?: Galat; n: number };
export type Keluar = { type: 'baca'; pesan: string } | { type: 'jawab'; pesan: string; jawaban: Jawaban };

export function useServer(kiosk: Record<string, string>) {
  const [state, setState] = useState<StateTablet | null>(null);
  const [diterimaMs, setDiterima] = useState(0);
  const [tersambung, setTersambung] = useState(false);
  const [galat, setGalat] = useState<Galat | null>(null);
  const [hasilTerakhir, setHasil] = useState<HasilTerakhir | null>(null);
  const ws = useRef<WebSocket | null>(null);
  const kunci = JSON.stringify(kiosk);

  useEffect(() => {
    let mati = false;
    let jeda = 1000;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let n = 0;
    const sapa = () => ws.current?.readyState === WebSocket.OPEN && ws.current.send(JSON.stringify({ type: 'halo', peran: 'tablet', kiosk }));
    const sambung = () => {
      const s = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
      ws.current = s;
      s.onopen = () => {
        jeda = 1000;
        setTersambung(true);
        sapa();
      };
      s.onmessage = (ev) => {
        const m = JSON.parse(String(ev.data));
        if (m.type === 'state') {
          setState(m.state);
          setDiterima(Date.now());
          setGalat(null);
        } else if (m.type === 'hasil') setHasil({ pesan: m.pesan, ok: m.ok, hasil: m.hasil, error: m.error, n: ++n });
        else if (m.type === 'error') setGalat(m.error);
      };
      s.onclose = () => {
        setTersambung(false);
        if (mati) return;
        timer = setTimeout(sambung, jeda);
        jeda = Math.min(jeda * 2, 10_000);
      };
    };
    // Kembali dari layar mati: minta state terbaru seketika.
    const terlihat = () => {
      if (document.visibilityState !== 'visible') return;
      if (ws.current?.readyState === WebSocket.OPEN) sapa();
      else if (ws.current?.readyState === WebSocket.CLOSED) {
        clearTimeout(timer);
        sambung();
      }
    };
    sambung();
    document.addEventListener('visibilitychange', terlihat);
    return () => {
      mati = true;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', terlihat);
      ws.current?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci]);

  /** true bila terkirim; false bila koneksi sedang terputus. */
  const kirim = useCallback((m: Keluar): boolean => kirimBila(ws.current, m), []);

  return { state, diterimaMs, tersambung, galat, kirim, hasilTerakhir };
}
