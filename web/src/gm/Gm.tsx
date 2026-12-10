// Konsol GM (tablet trainer atau laptop): PIN → persiapan → kendali.
import { useEffect, useMemo, useRef, useState } from 'react';
import { paramHash } from '../format.ts';
import { LayarPesan } from '../layar/Pesan.tsx';
import { useServer } from '../server.ts';
import type { PerintahGm, StateGm } from '../tipe.ts';
import { Kendali } from './Kendali.tsx';
import { Persiapan } from './Persiapan.tsx';
import { Pin } from './Pin.tsx';
import { pinTersimpan, simpanPin } from './pin.ts';

export function Gm() {
  const [pin, setPin] = useState<string | null>(() => pinTersimpan(localStorage));
  const [pinSalah, setPinSalah] = useState(false);
  const halo = useMemo(() => (pin ? { type: 'halo' as const, peran: 'gm' as const, pin } : null), [pin]);
  const srv = useServer<StateGm>(halo);
  const { state, tersambung, galat, hasilGm } = srv;
  const [menunggu, setMenunggu] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const tolakPin = () => {
    simpanPin(localStorage, null);
    setPin(null);
    setPinSalah(true);
    setMenunggu(false);
  };

  useEffect(() => {
    if (galat?.kode === 'PIN') tolakPin();
  }, [galat]);

  // PIN benar (server mengirim state): simpan, lalu kirim logo dari hash URL Kiosk sekali.
  const logoTerkirim = useRef(false);
  useEffect(() => {
    if (!state || !pin) return;
    simpanPin(localStorage, pin);
    if (logoTerkirim.current) return;
    logoTerkirim.current = true;
    const h = paramHash(location.hash);
    if (!h.logo_klien && !h.logo_briktru) return;
    fetch('/api/logo', { method: 'POST', headers: { 'content-type': 'application/json', 'x-pin': pin }, body: JSON.stringify({ klien: h.logo_klien, briktru: h.logo_briktru }) }).catch(() => {});
  }, [state, pin]);

  useEffect(() => {
    if (!hasilGm) return;
    setMenunggu(false);
    if (hasilGm.ok || !hasilGm.error) return;
    if (hasilGm.error.kode === 'PIN') tolakPin();
    else setToast(hasilGm.error.pesan);
  }, [hasilGm]);

  // Koneksi putus saat menunggu: balasan tidak akan datang.
  useEffect(() => {
    if (!tersambung) setMenunggu(false);
  }, [tersambung]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const perintah = (p: PerintahGm) => {
    if (!pin || menunggu) return;
    if (!srv.kirim({ type: 'gm', pin, perintah: p })) return setToast('Koneksi terputus. Coba lagi setelah tersambung.');
    setMenunggu(true);
  };

  if (!pin) return <Pin salah={pinSalah} onPin={(p) => (setPinSalah(false), setPin(p))} />;
  if (!state) return <LayarPesan judul="Konsol GM" teks={galat && galat.kode !== 'PIN' ? galat.pesan : 'Menyambungkan ke server…'} />;

  const main = state.status === 'MAIN' || state.status === 'SELESAI';
  return (
    <div className="gm">
      <header className="kepala">
        <strong>Konsol GM · Briktru Play!: Data Analytics</strong>
        <span className={tersambung ? '' : 'kedip'}>{tersambung ? '● Tersambung' : '○ Terputus, menyambung ulang…'}</span>
      </header>
      {main ? (
        <Kendali state={state} diterimaMs={srv.diterimaMs} perintah={perintah} sibuk={menunggu} jumlahKeputusan={state.sesi?.jumlahKeputusan ?? null} />
      ) : (
        <Persiapan state={state} perintah={perintah} sibuk={menunggu} />
      )}
      {toast && (
        <div className="toast" role="alert" onClick={() => setToast(null)}>
          {toast}
        </div>
      )}
    </div>
  );
}
