// Router sederhana: satu bundel untuk tablet peserta (/), konsol GM (/gm), dan proyektor (/proyektor).
import { Gm } from './gm/Gm.tsx';
import { Proyektor } from './proyektor/Proyektor.tsx';
import { Tablet } from './Tablet.tsx';

export function Halaman() {
  const jalur = location.pathname.replace(/\/+$/, '');
  if (jalur === '/gm') return <Gm />;
  if (jalur === '/proyektor') return <Proyektor />;
  return <Tablet />;
}
