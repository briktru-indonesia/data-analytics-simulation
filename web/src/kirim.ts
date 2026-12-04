// Mengirim pesan hanya bila soket terbuka; hasilnya memberi tahu pemanggil apakah benar terkirim.
type SoketMin = { readyState: number; send(data: string): void };
const TERBUKA = 1; // WebSocket.OPEN

export function kirimBila(soket: SoketMin | null | undefined, m: unknown): boolean {
  if (!soket || soket.readyState !== TERBUKA) return false;
  soket.send(JSON.stringify(m));
  return true;
}
