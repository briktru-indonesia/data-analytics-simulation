// Isian PIN konsol GM (sama dengan PIN admin Kiosk).
import { useState } from 'react';

export function Pin({ salah, onPin }: { salah: boolean; onPin: (pin: string) => void }) {
  const [pin, setPin] = useState('');
  return (
    <div className="layar-tengah">
      <form
        className="kartu kartu-tengah gm-pin"
        onSubmit={(e) => {
          e.preventDefault();
          if (pin) onPin(pin);
        }}
      >
        <div className="merek">Briktru Play!</div>
        <h1>Konsol GM</h1>
        <p className="redup">Masukkan PIN admin Kiosk.</p>
        <input type="password" inputMode="numeric" autoComplete="off" autoFocus value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} aria-label="PIN" />
        {salah && <p className="gm-galat">PIN salah. Coba lagi.</p>}
        <button type="submit" disabled={!pin}>
          Masuk
        </button>
      </form>
    </div>
  );
}
