// Urutan lapisan desktop (z-index): chat wajib harus di atas lampiran yang diperbesar,
// layar jeda di atas keduanya, notifikasi chat paling atas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/desktop.css', import.meta.url), 'utf8');
function z(selektor: string): number {
  const esc = selektor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = [...css.matchAll(new RegExp(`(?:^|\\n)${esc}\\s*\\{[^}]*?z-index:\\s*(\\d+)`, 'g'))];
  assert.ok(m.length, `z-index untuk ${selektor} tidak ditemukan`);
  return Number(m[m.length - 1][1]);
}

test('chat modal di atas lampiran diperbesar; jeda di atas chat; lapisan notifikasi di atas semua', () => {
  const tirai = z('.desktop .tirai');
  const chat = z('.desktop .chat-modal');
  const jeda = z('.desktop .pita-jeda');
  const notif = z('.lapisan-notifikasi');
  assert.ok(chat > tirai, `chat-modal (${chat}) harus di atas tirai lampiran (${tirai})`);
  assert.ok(jeda > chat, `pita-jeda (${jeda}) harus di atas chat-modal (${chat})`);
  assert.ok(notif > jeda, `lapisan-notifikasi (${notif}) harus di atas pita-jeda (${jeda})`);
});
