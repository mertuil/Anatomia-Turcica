// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { calismaKopyalari, etkinAjan, etkinYaz, kayitEkle, ozet, sablon, zaman } from '../araclar/devir.mjs';

test('şablonda etkin ajan yoktur ve bütün başlıklar vardır', () => {
  const s = sablon();
  assert.equal(etkinAjan(s), 'yok');
  for (const b of ['## Şu an', '## Sıradaki iş', '## Yarım kalanlar', '## Sahibine sorulacaklar', '## Kayıt']) {
    assert.ok(s.includes(b), b);
  }
});

test('etkin ajan yazılır, okunur ve boşaltılır', () => {
  const s = etkinYaz(sablon(), 'codex · 2026-12-14 22:00 · dal codex/x · klasör ana klasör');
  assert.equal(etkinAjan(s), 'codex');
  const bos = etkinYaz(s, 'yok');
  assert.equal(etkinAjan(bos), 'yok');
  assert.equal((bos.match(/Etkin ajan/g) ?? []).length, 1);
});

test('satırı silinmiş defterde etkin ajan "Şu an" başlığının altına eklenir', () => {
  const y = etkinYaz(sablon().replace('- Etkin ajan: yok\n', ''), 'claude');
  assert.equal(etkinAjan(y), 'claude');
  const yer = y.indexOf('- Etkin ajan: claude');
  assert.ok(yer > y.indexOf('## Şu an') && yer < y.indexOf('## Sıradaki iş'));
});

test('değerdeki $ işaretleri olduğu gibi yazılır', () => {
  assert.ok(etkinYaz(sablon(), 'codex $& $1').includes('- Etkin ajan: codex $& $1'));
});

test('kayıt en üste, aralarında boş satır olmadan eklenir', () => {
  let s = kayitEkle(sablon(), 'birinci');
  s = kayitEkle(s, 'ikinci\nsatır');
  assert.match(s, /## Kayıt \(en yeni üstte\)\n\n- ikinci satır\n- birinci\n$/);
});

test('"Kayıt" başlığı yoksa sona açılır', () => {
  assert.match(kayitEkle('# Defter\n', 'tek'), /## Kayıt \(en yeni üstte\)\n\n- tek\n$/);
});

test('özet eski kayıtları keser', () => {
  let s = sablon();
  for (let i = 1; i <= 10; i++) s = kayitEkle(s, `k${i}`);
  const o = ozet(s, 3);
  assert.ok(o.includes('- k10') && o.includes('- k8'));
  assert.ok(!o.includes('- k7'));
  assert.ok(o.includes('7 eski kayıt daha var'));
  assert.ok(o.includes('## Sıradaki iş'));
});

test('çalışma kopyası listesi ayrıştırılır', () => {
  const cikti = 'worktree /a\nHEAD 1\nbranch refs/heads/claude/x\n\nworktree /a/.claude/worktrees/y\nHEAD 2\ndetached\n';
  assert.deepEqual(calismaKopyalari(cikti), [
    { yol: '/a', dal: 'claude/x' },
    { yol: '/a/.claude/worktrees/y', dal: '(ayrık HEAD)' },
  ]);
});

test('zaman dakikaya kadar yerel saattir', () => {
  assert.equal(zaman(new Date(2026, 11, 14, 9, 5)), '2026-12-14 09:05');
});
