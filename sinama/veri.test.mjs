// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  agTarafi, cocukDizini, dizinKur, esanlamlar, gorunurYapilar, kapsananAglar, kapsananYapilar, kartGorunur,
  ustZinciri, yapiAdi, yapiAglari, yayinVerisi,
} from '../site/js/veri.js';
import { ornekYapilar, yapi } from './ornekler.mjs';

/** @typedef {import('../site/js/veri.js').Yapi} Yapi */

const kaynak = [{ eser: 'Örnek kaynak', sayfa: '1' }];
/** @param {Yapi[]} liste @param {string} id */
const bul = (liste, id) => /** @type {Yapi} */ (liste.find((y) => y.id === id));

/**
 * Onay durumları karışık bir küme: onaylı grup, onaylı ve onaysız üyeler,
 * onaylı ve onaysız kart metni.
 * @returns {Yapi[]}
 */
function karisik() {
  const y = ornekYapilar();
  bul(y, 'costae').dogrulandi = true;
  bul(y, 'costa_1').dogrulandi = true;
  Object.assign(bul(y, 'costa_1'), { kart: { kisaca: { tr: 'Onaylı metin.' }, dogrulandi: true }, kaynak, not: 'iç not' });
  bul(y, 'costa_2').dogrulandi = true;
  Object.assign(bul(y, 'costa_2'), { kart: { kisaca: { tr: 'Taslak metin.' }, dogrulandi: false }, not: 'iç not' });
  Object.assign(bul(y, 'costa_3'), { kart: { kisaca: { tr: 'Taslak metin.' }, dogrulandi: true }, kaynak });
  bul(y, 'sternum').dogrulandi = true;
  return y;
}

test('yapiAdi: o dilde ad yoksa ya da boşsa Latince ad döner', () => {
  const y = yapi('x', { la: 'Patella', tr: '  ', en: 'Kneecap bone' });
  assert.equal(yapiAdi(y, 'la'), 'Patella');
  assert.equal(yapiAdi(y, 'tr'), 'Patella');
  assert.equal(yapiAdi(y, 'en'), 'Kneecap bone');
  assert.equal(yapiAdi(yapi('z', { la: 'Tibia' }), 'en'), 'Tibia');
});

test('esanlamlar: boşlar atılır, olmayan dil boş liste verir', () => {
  const y = yapi('x', { la: 'Patella' }, { esanlam: { en: [' Kneecap ', '', '  '] } });
  assert.deepEqual(esanlamlar(y, 'en'), ['Kneecap']);
  assert.deepEqual(esanlamlar(y, 'tr'), []);
  assert.deepEqual(esanlamlar(yapi('z', { la: 'Tibia' }), 'la'), []);
});

test('agTarafi ve yapiAglari: sağ, sol ve tek yapılar ayrılır', () => {
  assert.equal(agTarafi('femur_sag'), 'sag');
  assert.equal(agTarafi('femur_sol'), 'sol');
  assert.equal(agTarafi('sternum'), 'tek');
  const femur = bul(ornekYapilar(), 'femur');
  assert.deepEqual(yapiAglari(femur), ['femur_sag', 'femur_sol']);
  assert.deepEqual(yapiAglari(femur, 'sag'), ['femur_sag']);
  assert.deepEqual(yapiAglari(femur, 'sol'), ['femur_sol']);
  const sternum = bul(ornekYapilar(), 'sternum');
  assert.deepEqual(yapiAglari(sternum, 'tek'), ['sternum']);
  assert.deepEqual(yapiAglari(sternum, 'sag'), []);
  assert.deepEqual(yapiAglari(bul(ornekYapilar(), 'costae')), []);
});

test('gorunurYapilar: yayın görünümünde yalnız onaylı kayıtlar, taslakta hepsi', () => {
  const y = karisik();
  assert.deepEqual(gorunurYapilar(y, false).map((k) => k.id), ['costae', 'costa_1', 'costa_2', 'sternum']);
  assert.equal(gorunurYapilar(y, true).length, y.length);
  assert.notEqual(gorunurYapilar(y, true), y, 'kopya döner');
  assert.deepEqual(gorunurYapilar(ornekYapilar(), false), []);
});

test('gorunurYapilar: dogrulandi yalnız tam olarak true ise onay sayılır', () => {
  const y = [yapi('a', { la: 'A' }), yapi('b', { la: 'B' })];
  /** @type {any} */ (y[0]).dogrulandi = 'true';
  /** @type {any} */ (y[1]).dogrulandi = 1;
  assert.deepEqual(gorunurYapilar(y, false), []);
});

test('kartGorunur: onaylanmamış kart metni yayın görünümünde görünmez', () => {
  const y = karisik();
  assert.equal(kartGorunur(bul(y, 'costa_1'), false), true);
  assert.equal(kartGorunur(bul(y, 'costa_2'), false), false);
  assert.equal(kartGorunur(bul(y, 'costa_2'), true), true, 'taslak görünümünde görünür');
  assert.equal(kartGorunur(bul(y, 'sternum'), true), false, 'kartı olmayan kayıt');
  const bosKart = yapi('x', { la: 'X' }, { kart: { kisaca: { tr: '  ' }, dogrulandi: true } });
  assert.equal(kartGorunur(bosKart, true), false, 'metni boş kart');
  const yalnizEn = yapi('x', { la: 'X' }, { kart: { klinik: { en: 'Text.' }, dogrulandi: true } });
  assert.equal(kartGorunur(yalnizEn, false), true);
});

test('dizinKur: yayın görünümünde onaysız yapı seçilemez, aranamaz', () => {
  const y = karisik();
  const d = dizinKur(y, false);
  assert.equal(d.toplam, y.length);
  assert.equal(d.onayli, 4);
  assert.deepEqual([...d.kimlikten.keys()], ['costae', 'costa_1', 'costa_2', 'sternum']);
  assert.deepEqual(d.secilebilir.map((k) => k.id), ['costa_1', 'costa_2', 'sternum'], 'grup kaydının ağı yoktur');
  assert.deepEqual([...d.agdan.keys()], ['costa_1_sag', 'costa_1_sol', 'costa_2_sag', 'costa_2_sol', 'sternum']);
  assert.equal(d.agdan.get('costa_1_sol')?.taraf, 'sol');
  assert.equal(d.agdan.get('costa_1_sol')?.yapi.id, 'costa_1');
  assert.equal(d.agdan.get('sternum')?.taraf, 'tek');
  assert.equal(d.agdan.has('costa_3_sag'), false);
  assert.equal(d.agdan.has('femur_sag'), false);
});

test('dizinKur: taslak görünümünde bütün kayıtlar dizindedir', () => {
  const y = ornekYapilar();
  const d = dizinKur(y, true);
  assert.equal(d.gorunur.length, y.length);
  assert.equal(d.onayli, 0);
  assert.equal(d.agdan.size, y.filter((k) => k.model).reduce((t, k) => t + (k.model?.aglar.length ?? 0), 0));
});

test('grup kaydı üyelerini kapsar: kapsananYapilar ve kapsananAglar', () => {
  const y = ornekYapilar();
  const cocuklar = cocukDizini(y);
  const costae = bul(y, 'costae');
  assert.deepEqual(kapsananYapilar(costae, cocuklar).map((k) => k.id).sort(), ['costa_1', 'costa_2', 'costa_3']);
  assert.deepEqual(kapsananAglar(costae, cocuklar).sort(), ['costa_1_sag', 'costa_1_sol', 'costa_2_sag', 'costa_2_sol', 'costa_3_sag', 'costa_3_sol']);
  assert.deepEqual(kapsananAglar(costae, cocuklar, 'sol').sort(), ['costa_1_sol', 'costa_2_sol', 'costa_3_sol']);
  const femur = bul(y, 'femur');
  assert.deepEqual(kapsananYapilar(femur, cocuklar).map((k) => k.id), ['femur']);
  assert.deepEqual(kapsananAglar(femur, cocuklar, 'sag'), ['femur_sag']);
});

test('iç içe gruplar ve döngü: kapsananYapilar sonlanır, yapıyı bir kez sayar', () => {
  const y = [
    yapi('ust', { la: 'Ust' }, { tur: 'grup', taraf: 'tek', ust: 'alt' }),
    yapi('orta', { la: 'Orta' }, { tur: 'grup', taraf: 'tek', ust: 'ust' }),
    yapi('alt', { la: 'Alt' }, { taraf: 'tek', ust: 'orta' }),
  ];
  const cocuklar = cocukDizini(y);
  assert.deepEqual(kapsananYapilar(y[0], cocuklar).map((k) => k.id), ['alt']);
  assert.deepEqual(kapsananAglar(y[1], cocuklar), ['alt']);
});

test('ustZinciri: en yakından en uzağa; görünmeyen başlıkta ve döngüde durur', () => {
  const y = [
    yapi('kok', { la: 'Kok' }, { tur: 'grup', taraf: 'tek', ust: null }),
    yapi('dal', { la: 'Dal' }, { tur: 'grup', taraf: 'tek', ust: 'kok' }),
    yapi('yaprak', { la: 'Yaprak' }, { ust: 'dal' }),
  ];
  const hepsi = new Map(y.map((k) => [k.id, k]));
  assert.deepEqual(ustZinciri(y[2], hepsi).map((k) => k.id), ['dal', 'kok']);
  assert.deepEqual(ustZinciri(y[0], hepsi), []);
  const dalsiz = new Map([y[0], y[2]].map((k) => [k.id, k]));
  assert.deepEqual(ustZinciri(y[2], dalsiz), [], 'aradaki başlık görünmüyorsa zincir kopar');
  y[0].ust = 'yaprak';
  assert.deepEqual(ustZinciri(y[2], hepsi).map((k) => k.id), ['dal', 'kok']);
});

test('yayinVerisi: yalnız onaylı kayıtlar; onaysız kart metni ve düzenleme notu çıkar', () => {
  const y = karisik();
  const once = JSON.stringify(y);
  const yayin = yayinVerisi(y);
  assert.deepEqual(yayin.map((k) => k.id), ['costae', 'costa_1', 'costa_2', 'sternum']);
  assert.ok(yayin.every((k) => k.dogrulandi === true));
  assert.ok(yayin.every((k) => !('not' in k)));
  assert.deepEqual(bul(yayin, 'costa_1').kart, { kisaca: { tr: 'Onaylı metin.' }, dogrulandi: true });
  assert.equal('kart' in bul(yayin, 'costa_2'), false);
  assert.equal(JSON.stringify(yayin).includes('Taslak metin'), false);
  assert.equal(JSON.stringify(yayin).includes('iç not'), false);
  assert.equal(JSON.stringify(y), once, 'girdi değişmez');
  assert.deepEqual(yayinVerisi(ornekYapilar()), []);
});

test('yayinVerisi: onaysız üst başlığa verilen bağ kesilir', () => {
  const y = ornekYapilar();
  bul(y, 'costa_1').dogrulandi = true;
  const [kayit] = yayinVerisi(y);
  assert.equal(kayit.id, 'costa_1');
  assert.equal(kayit.ust, null);
  assert.equal(bul(y, 'costa_1').ust, 'costae');
});
