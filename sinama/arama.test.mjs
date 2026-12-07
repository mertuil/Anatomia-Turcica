// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { ara, aramaDizini, sadelestir } from '../site/js/arama.js';
import { ornekYapilar, yapi } from './ornekler.mjs';

const dizin = aramaDizini(ornekYapilar());
/** @param {ReturnType<typeof ara>} sonuclar */
const kimlikler = (sonuclar) => sonuclar.map((s) => s.yapi.id);

test('sadelestir: Türkçe harfler, büyük harf ve noktalama fark yaratmaz', () => {
  assert.equal(sadelestir('Şakak'), 'sakak');
  assert.equal(sadelestir('ŞAKAK'), 'sakak');
  assert.equal(sadelestir('sakak'), 'sakak');
  assert.equal(sadelestir('IĞDIR'), 'igdir');
  assert.equal(sadelestir('İnce çıkıntı'), 'ince cikinti');
  assert.equal(sadelestir('  Os   femoris! '), 'os femoris');
  assert.equal(sadelestir('3. kaburga'), '3 kaburga');
  assert.equal(sadelestir('Köprücük (clavicula)'), 'koprucuk clavicula');
  assert.equal(sadelestir(' .,- '), '');
  // Eponimlerde düz ve kıvrık kesme işareti aynı sonucu verir (209. karar)
  assert.equal(sadelestir('Lissauer’s tract'), sadelestir("Lissauer's tract"));
  assert.equal(sadelestir("Santorini's muscle"), sadelestir('Santorini’s muscle'));
});

test('boş ya da yalnız noktalamadan oluşan sorgu sonuç vermez', () => {
  assert.deepEqual(ara(dizin, ''), []);
  assert.deepEqual(ara(dizin, '   '), []);
  assert.deepEqual(ara(dizin, '?!'), []);
});

test('üç dilde de bulur', () => {
  assert.deepEqual(kimlikler(ara(dizin, 'temporale')), ['os_temporale']);
  assert.deepEqual(kimlikler(ara(dizin, 'şakak')), ['os_temporale']);
  assert.deepEqual(kimlikler(ara(dizin, 'sakak')), ['os_temporale']);
  assert.deepEqual(kimlikler(ara(dizin, 'temporal bone')), ['os_temporale']);
});

test('eş anlamlıdan ve kısa addan bulur, eşleşen metni bildirir', () => {
  const [gogus] = ara(dizin, 'breastbone', { dil: 'tr' });
  assert.equal(gogus.yapi.id, 'sternum');
  assert.equal(gogus.eslesen, 'Breastbone');
  assert.equal(gogus.dil, 'en');
  assert.equal(gogus.asil, false);

  const [omur] = ara(dizin, 'c3');
  assert.equal(omur.yapi.id, 'vertebra_c3');
  assert.equal(omur.eslesen, 'C3');
  assert.equal(omur.asil, false);
});

test('aynı kayıt bir kez döner; seçili terim dilindeki ad öne geçer', () => {
  const la = ara(dizin, 'femur', { dil: 'la' });
  assert.deepEqual(kimlikler(la), ['femur']);
  assert.equal(la[0].dil, 'la');
  assert.equal(la[0].eslesen, 'Femur');

  const en = ara(dizin, 'femur', { dil: 'en' });
  assert.deepEqual(kimlikler(en), ['femur']);
  assert.equal(en[0].dil, 'en');
  assert.equal(en[0].asil, true);
});

test('eşit puanda verideki (anatomik) sıra korunur', () => {
  // Adların uzunluğu farklıdır (Costa prima, Costa secunda, Costa III); sıra yine de bozulmaz.
  assert.deepEqual(kimlikler(ara(dizin, 'costa', { dil: 'la' })), ['costae', 'costa_1', 'costa_2', 'costa_3']);
  assert.deepEqual(kimlikler(ara(dizin, 'kaburga', { dil: 'tr' })), ['costae', 'costa_1', 'costa_2', 'costa_3']);
  assert.deepEqual(kimlikler(ara(dizin, 'rib', { dil: 'en' })), ['costae', 'costa_1', 'costa_2', 'costa_3']);
});

test('tam eşleşme her zaman en öndedir', () => {
  const ek = [...ornekYapilar(), yapi('sternumlu', { la: 'Sternum longum', tr: 'Sternum uzun', en: 'Sternum long' })];
  const d = aramaDizini([ek[ek.length - 1], ...ek.slice(0, -1)]);
  for (const dil of /** @type {const} */ (['la', 'tr', 'en'])) {
    assert.equal(ara(d, 'sternum', { dil })[0].yapi.id, 'sternum');
  }
});

test('seçili terim dili, eşleşme türünden ağır basar', () => {
  // "dis": Türkçe arayan dişi, İngilizce arayan "Distal phalanx" adını bekler.
  assert.equal(ara(dizin, 'dis', { dil: 'tr' })[0].yapi.id, 'dens_caninus_superior');
  assert.equal(ara(dizin, 'dis', { dil: 'en' })[0].yapi.id, 'phalanx_distalis_pollicis');
  // Seçili dilde karşılığı olmayan sorgu yine de öbür dillerden bulunur.
  assert.deepEqual(kimlikler(ara(dizin, 'thigh', { dil: 'tr' })), ['femur']);
});

test('birden çok seçili dil: Türkçe arayüzde Latince ve Türkçe eşleşme birlikte öne geçer', () => {
  const d = aramaDizini([
    yapi('x', { la: 'Phalanx ultima', en: 'Distal phalanx' }),
    yapi('y', { la: 'Dens caninus', tr: 'Köpek dişi', en: 'Canine tooth' }),
  ]);
  // Türkçe sözcük başı eşleşmesi (dişi), İngilizce ad başı eşleşmesinden (Distal) önce gelir.
  assert.deepEqual(kimlikler(ara(d, 'dis', { dil: ['la', 'tr'] })), ['y', 'x']);
  assert.deepEqual(kimlikler(ara(d, 'dis', { dil: 'la' })), ['x', 'y']);
  assert.deepEqual(kimlikler(ara(d, 'dis', { dil: ['en'] })), ['x', 'y']);
});

test('ad başı eşleşmesi, sözcük başı ve sözcük içi eşleşmeden önce gelir', () => {
  const d = aramaDizini([
    yapi('a', { la: 'Arcus costalis' }),
    yapi('b', { la: 'Intercostale' }),
    yapi('c', { la: 'Costa' }),
    yapi('d', { la: 'Costae' }),
  ]);
  assert.deepEqual(kimlikler(ara(d, 'cost')), ['c', 'd', 'a', 'b']);
  assert.deepEqual(kimlikler(ara(d, 'costa')), ['c', 'd', 'a', 'b']);
});

test('çok sözcüklü sorguda bütün sözcükler aranır, sıra önemli değildir', () => {
  assert.deepEqual(kimlikler(ara(dizin, 'kemiği şakak', { dil: 'tr' })), ['os_temporale']);
  assert.deepEqual(kimlikler(ara(dizin, 'cervical third', { dil: 'en' })), ['vertebra_c3']);
  assert.deepEqual(kimlikler(ara(dizin, 'şakak kaburga', { dil: 'tr' })), []);
});

test('sinir sonuç sayısını keser', () => {
  assert.equal(ara(dizin, 'costa', { sinir: 2 }).length, 2);
  assert.equal(ara(dizin, 'o', { sinir: 50 }).length > 2, true);
});

test('aramaDizini aynı dilde yinelenen adı bir kez tutar, boş adı atlar', () => {
  const [kayit] = aramaDizini([
    yapi('x', { la: 'Patella', tr: '', en: 'Patella' }, { esanlam: { la: ['patella', ' '], en: ['Kneecap'] } }),
  ]);
  assert.deepEqual(
    kayit.girdiler.map((g) => `${g.dil}:${g.metin}`),
    ['la:Patella', 'en:Patella', 'en:Kneecap'],
  );
});
