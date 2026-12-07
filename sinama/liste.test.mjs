// @ts-check
// Sahnedeki yapılar listesi: hangi yapılar listede, nasıl öbeklenir ve sıralanır, süzgeç.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SISTEM_SIRASI } from '../site/js/katman.js';
import { romaRakami, sahneListesi, siraAnahtari, suzgecTutar } from '../site/js/liste.js';
import { ornekYapilar, yapi } from './ornekler.mjs';

const kemikler = ornekYapilar().filter((y) => y.model);
const kas = yapi('m_deltoideus', { la: 'Musculus deltoideus', tr: 'Deltoid kas', en: 'Deltoid' }, { tur: 'kas', sistem: 'kas', model: { dosya: 'kas', aglar: ['m_deltoideus_sag', 'm_deltoideus_sol'] } });
const yapilar = [...kemikler, kas];
/** Ağın katmanı: örnek kayıtlarda ağ adının yapının kimliğiyle başlaması yeter. */
const sistemi = (/** @type {string} */ ag) => (ag.startsWith('m_') ? 'kas' : 'iskelet');

/**
 * @param {{ sahnede?: (ag: string) => boolean, gizli?: (ag: string) => boolean, dil?: 'la' | 'tr' | 'en', suzgec?: string }} [g]
 */
const liste = (g = {}) => sahneListesi({ yapilar, sahnede: g.sahnede ?? (() => true), gizli: g.gizli ?? (() => false), sistemi, sistemSirasi: SISTEM_SIRASI, dil: g.dil ?? 'la', suzgec: g.suzgec });

test('yalnız ağı sahnede olan yapılar listelenir; öbekler katman panelindeki sırayladır', () => {
  const hepsi = liste();
  assert.deepEqual(hepsi.map((o) => o.sistem), ['iskelet', 'kas']);
  assert.equal(hepsi[0].satirlar.length, kemikler.length);
  const kassiz = liste({ sahnede: (ag) => !ag.startsWith('m_') });
  assert.deepEqual(kassiz.map((o) => o.sistem), ['iskelet']);
  // Yalnız sol femur sahnedeyse yapı listededir ve ağı yalnız o taraftır.
  const tekTaraf = liste({ sahnede: (ag) => ag === 'femur_sol' });
  assert.deepEqual(tekTaraf.flatMap((o) => o.satirlar.map((s) => [s.yapi.id, s.aglar])), [['femur', ['femur_sol']]]);
});

test('seçili terim dilindeki ada göre sıralanır; Türkçe adı olmayan Latince adıyla durur', () => {
  const la = liste({ dil: 'la' })[0].satirlar.map((s) => s.ad);
  assert.deepEqual(la.slice(0, 4), ['Costa prima', 'Costa secunda', 'Costa III', 'Dens caninus superior']);
  assert.equal(la.at(-1), 'Vertebra cervicalis III');
  const en = liste({ dil: 'en' })[0].satirlar.map((s) => s.ad);
  assert.deepEqual(en.slice(0, 2), ['Third cervical vertebra', 'Distal phalanx of thumb'], 'sıra sayısı sözcüğü adın sonuna alınır: cervical vertebra 3');
  assert.deepEqual(en.slice(3, 6), ['First rib', 'Second rib', 'Third rib']);
  const tr = liste({ dil: 'tr' })[0].satirlar.map((s) => s.ad);
  assert.deepEqual(tr.slice(0, 3), ['3. boyun omuru', 'El başparmağının distal falanksı', 'Göğüs kemiği']);
  assert.deepEqual(tr.slice(3, 6), ['1. kaburga', '2. kaburga', '3. kaburga']);
  assert.ok(tr.indexOf('Şakak kemiği') > tr.indexOf('Göğüs kemiği'));
  const ozel = (/** @type {import('../site/js/veri.js').Yapi[]} */ ys, /** @type {'la' | 'tr'} */ dil) =>
    sahneListesi({ yapilar: ys, sahnede: () => true, gizli: () => false, sistemi, sistemSirasi: SISTEM_SIRASI, dil })[0].satirlar.map((s) => s.ad);
  assert.deepEqual(ozel([yapi('k10', { la: 'Costa X', tr: '10. kaburga' }), yapi('k2', { la: 'Costa II', tr: '2. kaburga' })], 'tr'), ['2. kaburga', '10. kaburga'], 'sayılar sayı olarak sıralanır');
  assert.deepEqual(ozel([yapi('os_x', { la: 'Os x' })], 'tr'), ['Os x']);
});

test('Roma rakamları: yalnız büyük harfle, I-XXXIX', () => {
  for (const [s, n] of /** @type {const} */ ([['I', 1], ['IV', 4], ['V', 5], ['IX', 9], ['XII', 12], ['XIV', 14], ['XXXIX', 39]])) assert.equal(romaRakami(s), n, s);
  for (const s of ['', 'IIII', 'VX', 'IIX', 'C', 'L', 'iv', 'Os', 'XL']) assert.equal(romaRakami(s), null, s);
});

test('sıralama anahtarı: addaki sayılar sona, sayı olarak', () => {
  const ornekler = [
    ['Costa prima', 'en', 'Costa 1'],
    ['Costa XII', 'en', 'Costa 12'],
    ['Os quintum metatarsi', 'en', 'Os metatarsi 5'],
    ['Phalanx media digiti II manus', 'en', 'Phalanx media digiti manus 2'],
    ['First rib', 'en', 'rib 1'],
    ['Middle phalanx of second toe', 'en', 'Middle phalanx of toe 2'],
    ['10. kaburga', 'tr', 'kaburga 10'],
    ['On ikinci kaburga', 'tr', 'kaburga 12'],
    ['Üçüncü kaburga', 'tr', 'kaburga 3'],
    ['Nervus trochlearis [IV]', 'en', 'Nervus trochlearis 4'],
    // Harfle bitişik rakam ve Roma rakamına benzeyen sözcükler değişmez.
    ['Discus intervertebralis C2-C3', 'en', 'Discus intervertebralis C2-C3'],
    ['Os temporale', 'en', 'Os temporale'],
    ['Vertebra prominens', 'en', 'Vertebra prominens'],
  ];
  for (const [ad, yerel, beklenen] of ornekler) assert.equal(siraAnahtari(ad, yerel), beklenen, ad);
});

test('kaburgalar, omurlar ve tarak kemikleri sayı sırasıyla ve türlerine göre yan yana durur', () => {
  const kaburga = (/** @type {number} */ n, /** @type {string} */ la, /** @type {string} */ en) =>
    yapi(`costa_${n}`, { la, en, tr: `${n}. kaburga` }, { model: { dosya: 'iskelet', aglar: [`costa_${n}_sag`] } });
  const ys = [
    kaburga(9, 'Costa IX', 'Ninth rib'),
    kaburga(12, 'Costa XII', 'Twelfth rib'),
    kaburga(1, 'Costa prima', 'First rib'),
    kaburga(5, 'Costa V', 'Fifth rib'),
    kaburga(2, 'Costa secunda', 'Second rib'),
    yapi('vertebra_t1', { la: 'Vertebra thoracica prima', en: 'First thoracic vertebra', tr: '1. göğüs omuru' }, { taraf: 'tek', model: { dosya: 'iskelet', aglar: ['vertebra_t1'] } }),
    yapi('os_metacarpi_1', { la: 'Os primum metacarpi', en: 'First metacarpal bone' }, { model: { dosya: 'iskelet', aglar: ['os_metacarpi_1_sag'] } }),
  ];
  const sirala = (/** @type {'la' | 'en' | 'tr'} */ dil) =>
    sahneListesi({ yapilar: ys, sahnede: () => true, gizli: () => false, sistemi, sistemSirasi: SISTEM_SIRASI, dil })[0].satirlar.map((s) => s.ad);
  assert.deepEqual(sirala('la'), ['Costa prima', 'Costa secunda', 'Costa V', 'Costa IX', 'Costa XII', 'Os primum metacarpi', 'Vertebra thoracica prima']);
  assert.deepEqual(sirala('en'), ['First metacarpal bone', 'First rib', 'Second rib', 'Fifth rib', 'Ninth rib', 'Twelfth rib', 'First thoracic vertebra']);
  assert.deepEqual(sirala('tr'), ['1. göğüs omuru', '1. kaburga', '2. kaburga', '5. kaburga', '9. kaburga', '12. kaburga', 'Os primum metacarpi']);
});

test('gizli: yapının sahnedeki bütün ağları gizlenmişse', () => {
  const birTaraf = liste({ gizli: (ag) => ag === 'femur_sag' });
  const femur = birTaraf[0].satirlar.find((s) => s.yapi.id === 'femur');
  assert.equal(femur?.gizli, false);
  const ikisi = liste({ gizli: (ag) => ag.startsWith('femur_') });
  assert.equal(ikisi[0].satirlar.find((s) => s.yapi.id === 'femur')?.gizli, true);
});

test('süzgeç üç dilde, kısa adda ve eş anlamlılarda; Türkçe harfler ve büyük harf fark etmez', () => {
  const kimlikler = (/** @type {string} */ s) => liste({ suzgec: s }).flatMap((o) => o.satirlar.map((x) => x.yapi.id));
  assert.deepEqual(kimlikler('sakak'), ['os_temporale']);
  assert.deepEqual(kimlikler('ŞAKAK'), ['os_temporale']);
  assert.deepEqual(kimlikler('thigh'), ['femur']);
  assert.deepEqual(kimlikler('c3'), ['vertebra_c3']);
  assert.deepEqual(kimlikler('deltoid'), ['m_deltoideus']);
  assert.deepEqual(kimlikler('kaburga 2'), ['costa_2'], 'sözcüklerin hepsi geçmeli');
  assert.deepEqual(kimlikler('olmayan'), []);
  assert.equal(liste({ suzgec: '   ' }).length, 2, 'boş süzgeç hepsini gösterir');
  assert.equal(suzgecTutar(kas, []), true);
});
