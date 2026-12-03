// Deteksi IP Laptop Server untuk ditulis di file Kiosk.
// Susunan kelas Briktru: Laptop Server di port WAN router + ICS → 192.168.137.1 (tetap).

import os from 'node:os';

export type Interfaces = NodeJS.Dict<os.NetworkInterfaceInfo[]>;

export interface HostCandidate {
  adapter: string;
  address: string;
  /** 0 = paling cocok. */
  rank: number;
}

export const ICS_ADDRESS = '192.168.137.1';

/** Adaptor virtual (WSL, Hyper-V, VirtualBox, VMware, VPN) tidak terjangkau dari tablet. */
const VIRTUAL = /vEthernet|WSL|Hyper-V|VirtualBox|VMware|Loopback|Bluetooth|Tailscale|ZeroTier|Hamachi|TAP-|WireGuard|OpenVPN|Docker/i;

function rankOf(adapter: string, address: string): number {
  if (address === ICS_ADDRESS) return 0;
  if (address.startsWith('192.168.137.')) return 1;
  if (address.startsWith('169.254.')) return 9;
  if (VIRTUAL.test(adapter)) return 8;
  if (address.startsWith('192.168.0.')) return 2;
  return 3;
}

/** Semua alamat IPv4 non-internal, diurutkan dari yang paling cocok. */
export function hostCandidates(ifaces: Interfaces = os.networkInterfaces()): HostCandidate[] {
  const out: HostCandidate[] = [];
  for (const [adapter, list] of Object.entries(ifaces)) {
    for (const i of list ?? []) {
      const v4 = i.family === 'IPv4' || (i.family as unknown) === 4;
      if (!v4 || i.internal) continue;
      out.push({ adapter, address: i.address, rank: rankOf(adapter, i.address) });
    }
  }
  return out.sort((a, b) => a.rank - b.rank);
}

export function pickHostIp(ifaces: Interfaces = os.networkInterfaces()): HostCandidate | null {
  return hostCandidates(ifaces)[0] ?? null;
}
