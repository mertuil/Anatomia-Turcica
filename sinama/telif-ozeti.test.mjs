// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  KORUMALI_DOSYALAR,
  besliOzetler,
  supheliKarsilastir,
  telifDosyalariYaz,
  telifPaketiKur,
  telifRaporuMetni,
} from '../araclar/telif-ozeti.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const paket = telifPaketiKur(kok);

test('telifPaketiKur: tüm korumalı dosyalar, 1487 kart ve 368 Türkçe ad için parmak izi üretir', () => {
  assert.equal(paket.dosyalar.length, KORUMALI_DOSYALAR.length);
  for (const d of paket.dosyalar) {
    assert.match(d.sha256, /^[0-9a-f]{64}$/);
    assert.ok(d.bayt > 0);
  }
  assert.match(paket.paketSha256, /^[0-9a-f]{64}$/);
  assert.equal(Object.keys(paket.kartParmakIzi).length, 1487);
  assert.equal(Object.keys(paket.adParmakIzi).length, 368);
  assert.ok(Object.keys(paket.besliDizini).length > 50000);
});

test('supheliKarsilastir: kopyalanmış kart metnini yakalar, alakasız metinde sıfır eşleşme döner', () => {
  const kartlar = JSON.parse(readFileSync(path.join(kok, 'site/veri/kartlar.json'), 'utf8')).kartlar;
  const femur = kartlar.find((/** @type {any} */ k) => k.id === 'femur');
  assert.ok(femur?.kisaca?.tr && femur?.konum?.tr);

  const kopyaMetin = `${femur.kisaca.tr} ${femur.konum.tr}`;
  const yakalanan = supheliKarsilastir(kopyaMetin, paket);
  assert.ok(yakalanan.oranYuzde > 80, `Kopya metin oranı yüksek olmalı: %${yakalanan.oranYuzde}`);
  assert.equal(yakalanan.etkilenenKartlar[0]?.id, 'femur');

  const temizMetin = 'Bugün hava oldukça serin ve bahçedeki kırmızı çiçekler henüz yeni açmaya başladı.';
  const temiz = supheliKarsilastir(temizMetin, paket);
  assert.equal(temiz.eslesenBesli, 0);
  assert.equal(temiz.oranYuzde, 0);
  assert.equal(temiz.etkilenenKartlar.length, 0);
});

test('besliOzetler ve telifDosyalariYaz: zaman damgası özetini ve parmak izi dosyasını üretir', () => {
  assert.equal(besliOzetler('yalnızca dört sözcük var').length, 0);
  assert.equal(besliOzetler('Burada tam beş sözcük bulunuyor').length, 1);

  const gecici = mkdtempSync(path.join(os.tmpdir(), 'at-telif-'));
  try {
    const { ozetYolu, parmakIziYolu } = telifDosyalariYaz(gecici, kok);
    assert.ok(existsSync(ozetYolu));
    assert.ok(existsSync(parmakIziYolu));
    const rapor = telifRaporuMetni(paket);
    assert.ok(rapor.includes(paket.paketSha256));
    assert.ok(rapor.includes('site/veri/kartlar.json'));
  } finally {
    rmSync(gecici, { recursive: true, force: true });
  }
});
