import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { NetworkInterfaceInfo } from 'node:os';
import { hostCandidates, pickHostIp, type Interfaces } from '../server/network.ts';

const v4 = (address: string, internal = false) => ({ address, family: 'IPv4', internal, netmask: '255.255.255.0', mac: '00:00:00:00:00:00', cidr: null }) as NetworkInterfaceInfo;
const v6 = (address: string) => ({ address, family: 'IPv6', internal: false, netmask: 'ffff::', mac: '00:00:00:00:00:00', cidr: null, scopeid: 0 }) as NetworkInterfaceInfo;

test('IP: adaptor Ethernet ICS (192.168.137.1) dipilih walau ada Wi-Fi', () => {
  const ifaces: Interfaces = {
    'Loopback Pseudo-Interface 1': [v4('127.0.0.1', true)],
    'Wi-Fi': [v4('192.168.0.23'), v6('fe80::1')],
    Ethernet: [v6('fe80::2'), v4('192.168.137.1')],
  };
  assert.equal(pickHostIp(ifaces)?.address, '192.168.137.1');
  assert.equal(pickHostIp(ifaces)?.adapter, 'Ethernet');
  assert.deepEqual(hostCandidates(ifaces).map((c) => c.address), ['192.168.137.1', '192.168.0.23']);
});

test('IP: tanpa ICS → cadangan 192.168.0.x, lalu IPv4 lain; link-local paling akhir', () => {
  assert.equal(pickHostIp({ Ethernet: [v4('169.254.10.2')], 'Wi-Fi': [v4('10.0.0.5')], LAN: [v4('192.168.0.40')] })?.address, '192.168.0.40');
  assert.equal(pickHostIp({ Ethernet: [v4('169.254.10.2')], 'Wi-Fi': [v4('10.0.0.5')] })?.address, '10.0.0.5');
  assert.equal(pickHostIp({ Loopback: [v4('127.0.0.1', true)] }), null);
});

test('IP: adaptor virtual (WSL/Hyper-V/VPN) kalah dari Wi-Fi asli, tapi ICS tetap menang', () => {
  const ifaces: Interfaces = { 'vEthernet (WSL (Hyper-V firewall))': [v4('172.20.80.1')], 'Wi-Fi': [v4('10.58.135.1')] };
  assert.equal(pickHostIp(ifaces)?.address, '10.58.135.1');
  assert.equal(pickHostIp({ ...ifaces, Ethernet: [v4('192.168.137.1')] })?.address, '192.168.137.1');
  assert.equal(pickHostIp({ 'VirtualBox Host-Only Network': [v4('192.168.0.56')], LAN: [v4('192.168.1.9')] })?.address, '192.168.1.9');
});
