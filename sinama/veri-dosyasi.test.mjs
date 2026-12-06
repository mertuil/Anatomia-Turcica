// @ts-check
// Depodaki gerçek dosyaların sınaması: yapı verisi, model dosyaları, sayfanın
// ayarları ve yayın kopyası. "npm run dogrula" ile aynı denetimleri çalıştırır;
// böylece "npm test" tek başına yeterlidir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AYAR } from '../site/js/ayar.js';
import { ara, aramaDizini } from '../site/js/arama.js';
import { dizinKur } from '../site/js/veri.js';
import { ILK_YUKLEME_SINIRI, dosyaListesi, ilkYukleme, tumDenetimler } from '../veri-hatti/dogrula.mjs';
import { semaDogrula } from '../veri-hatti/sema-dogrula.mjs';
import { yayinKopyasi } from '../veri-hatti/yayin-verisi.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const oku = (/** @type {string} */ yol) => JSON.parse(readFileSync(path.join(kok, yol), 'utf8'));
/** @type {import('../site/js/veri.js').Yapi[]} */
const yapilar = oku('site/veri/yapilar.json').yapilar;

test('yapı verisi, modeller ve ayarlar bütün denetimlerden geçiyor', () => {
  const { hatalar } = tumDenetimler();
  assert.deepEqual(hatalar, []);
});

test('ilk açılışta inen toplam veri 5 MB sınırının altında', () => {
  const { toplam, dosyalar } = ilkYukleme();
  assert.ok(toplam <= ILK_YUKLEME_SINIRI, `${toplam} bayt`);
  assert.ok(dosyalar.some((d) => d.ad === `modeller/iskelet-${AYAR.ilkDuzey}.glb`));
  assert.ok(!dosyalar.some((d) => d.ad.endsWith('-ayrintili.glb')), 'ayrıntılı model ilk açılışta inmez');
});

test('her yapı ayrı seçilebilir, sağ ve sol ayrı ağdır', () => {
  const d = dizinKur(yapilar, true);
  assert.equal(d.secilebilir.length, yapilar.filter((y) => y.model).length);
  for (const y of d.secilebilir) {
    const aglar = y.model?.aglar ?? [];
    if (y.taraf === 'cift') {
      assert.deepEqual([...aglar].sort(), [`${y.id}_sag`, `${y.id}_sol`], y.id);
      assert.equal(d.agdan.get(`${y.id}_sag`)?.taraf, 'sag');
      assert.equal(d.agdan.get(`${y.id}_sol`)?.taraf, 'sol');
    } else {
      assert.deepEqual(aglar, [y.id], y.id);
      assert.equal(d.agdan.get(y.id)?.taraf, 'tek');
    }
  }
});

test('her kaydın Latince adı var; modeli olan her yapının TA2 kimliği ya da "tekil terimi yok" açıklaması var', () => {
  for (const y of yapilar) {
    assert.ok(y.ad.la.trim(), `${y.id}: ad.la`);
    assert.ok(y.ad.en?.trim(), `${y.id}: ad.en`);
    if (y.ta2 == null) assert.match(y.not ?? '', /tekil terimi yoktur/, `${y.id}: TA2 kimliği yokken nedeni notta yazmalı`);
  }
});

test('her yapı üç dilde de kendi adıyla bulunur', () => {
  const dizin = aramaDizini(yapilar);
  for (const dil of /** @type {const} */ (['la', 'tr', 'en'])) {
    for (const y of yapilar) {
      const ad = y.ad[dil];
      if (!ad) continue;
      const sonuc = ara(dizin, ad, { dil, sinir: 5 });
      assert.ok(sonuc.some((s) => s.yapi.id === y.id), `${dil}: "${ad}" aranınca ${y.id} ilk beşte yok`);
    }
  }
});

test('quiz adayları: tıklanamayan yapılar dışarıda, geri kalan her yapı aday', () => {
  const d = dizinKur(yapilar, true);
  const adaylar = d.secilebilir.map((y) => y.id).filter((id) => !AYAR.quizDisi.includes(id));
  assert.equal(adaylar.length, d.secilebilir.length - AYAR.quizDisi.length);
  assert.ok(adaylar.length >= AYAR.quizSoruSayisi);
});

test('yayın kopyası: yalnız onaylı kayıtlar; öbür dosyalar site/ ile aynı', () => {
  const gecici = mkdtempSync(path.join(os.tmpdir(), 'anatomia-turcica-yayin-'));
  const hedef = path.join(gecici, 'yayin');
  try {
    const ozet = yayinKopyasi(hedef);
    const onayli = yapilar.filter((y) => y.dogrulandi === true);
    assert.equal(ozet.toplam, yapilar.length);
    assert.equal(ozet.yayinlanan, onayli.length);

    const yayin = JSON.parse(readFileSync(path.join(hedef, 'veri/yapilar.json'), 'utf8'));
    assert.deepEqual(semaDogrula(oku('sema/yapilar.schema.json'), yayin), []);
    assert.deepEqual(yayin.yapilar.map((/** @type {any} */ y) => y.id), onayli.map((y) => y.id));
    for (const y of yayin.yapilar) {
      assert.equal(y.dogrulandi, true);
      assert.equal('not' in y, false, `${y.id}: düzenleme notu yayına çıkmaz`);
      if (y.kart) assert.equal(y.kart.dogrulandi, true, `${y.id}: onaysız kart metni yayına çıkmaz`);
    }

    const site = path.join(kok, 'site');
    assert.deepEqual(dosyaListesi(hedef), dosyaListesi(site));
    for (const ad of dosyaListesi(site)) {
      if (ad === 'veri/yapilar.json') continue;
      assert.ok(readFileSync(path.join(hedef, ad)).equals(readFileSync(path.join(site, ad))), `${ad} değişmemeli`);
    }

    assert.throws(() => yayinKopyasi(hedef), /boş değil/, 'dolu klasörün üzerine yazılmaz');
    assert.throws(() => yayinKopyasi(site), /olamaz/);
    assert.throws(() => yayinKopyasi(kok), /olamaz/);
  } finally {
    rmSync(gecici, { recursive: true, force: true });
  }
});
