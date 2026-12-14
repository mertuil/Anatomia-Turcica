// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adinDili, agTarafi, bolumAnahtari, altAd, cocukDizini, dizinKur, esanlamlar, gorunurYapilar, kapsananAglar, kapsananYapilar, kartGorunur, kartlariBagla, ortakKartYapisi,
  quizAdaylari, ustZinciri, yandaMi, yapiAdi, yapiAglari, yapilariBirlestir, yayinAdlari, yayinGorunumu, yayinKartlari, yayinYapilari,
} from '../site/js/veri.js';
import { ornekYapilar, yapi } from './ornekler.mjs';

/**
 * @typedef {import('../site/js/veri.js').Yapi} Yapi
 * @typedef {import('../site/js/veri.js').TemelYapi} TemelYapi
 * @typedef {import('../site/js/veri.js').AdDosyasi} AdDosyasi
 * @typedef {import('../site/js/veri.js').KartKaydi} KartKaydi
 */

const kaynak = [{ eser: 'Örnek kaynak', sayfa: '1' }];
/** @template {{ id: string }} T @param {T[]} liste @param {string} id */
const bul = (liste, id) => /** @type {T} */ (liste.find((y) => y.id === id));

/**
 * Üç dosyanın küçük bir örneği: denetlenmiş ve denetlenmemiş TA2 terimleri,
 * onaylı ve onaysız kalıpla kurulmuş adlar, adı hiç olmayan bir yapı.
 * @returns {{ temel: TemelYapi[], adDosyasi: AdDosyasi, kartlar: KartKaydi[] }}
 */
function dosyalar() {
  /** @type {TemelYapi[]} */
  const temel = [
    { id: 'costae', ta2: 1105, tur: 'grup', sistem: 'iskelet', ust: null, taraf: 'tek', ad: { la: 'Costae', en: 'Ribs' }, denetlendi: true },
    { id: 'costa_1', ta2: 1107, tur: 'kemik', sistem: 'iskelet', ust: 'costae', taraf: 'cift', ad: { la: 'Costa prima', en: 'First rib' }, esanlam: { la: ['Costa I'], en: ['Rib 1'] }, model: { dosya: 'iskelet', aglar: ['costa_1_sag', 'costa_1_sol'] }, denetlendi: true },
    { id: 'costa_3', ta2: null, tur: 'kemik', sistem: 'iskelet', ust: 'costae', taraf: 'cift', model: { dosya: 'iskelet', aglar: ['costa_3_sag', 'costa_3_sol'] }, denetlendi: false },
    { id: 'vertebra_c3', ta2: null, tur: 'kemik', sistem: 'iskelet', ust: null, taraf: 'tek', model: { dosya: 'iskelet', aglar: ['vertebra_c3'] }, denetlendi: false },
    { id: 'femur', ta2: 1360, tur: 'kemik', sistem: 'iskelet', bolge: 'alt-ekstremite', altBolge: 'uyluk', ust: null, taraf: 'cift', ad: { la: 'Os femoris', en: 'Femur' }, esanlam: { en: ['Thigh bone'] }, model: { dosya: 'iskelet', aglar: ['femur_sag', 'femur_sol'] }, denetlendi: true },
    { id: 'biceps_brachii', ta2: 2464, tur: 'kas', sistem: 'kas', ust: null, taraf: 'cift', ad: { la: 'Musculus biceps brachi', en: 'Biceps brachii' }, model: { dosya: 'kas', aglar: ['biceps_brachii_sag', 'biceps_brachii_sol'] }, denetlendi: false },
    { id: 'adsiz', ta2: null, tur: 'diger', sistem: 'kas', ust: null, taraf: 'tek', model: { dosya: 'kas', aglar: ['adsiz'] }, denetlendi: false },
  ];
  /** @type {AdDosyasi} */
  const adDosyasi = {
    surum: 1,
    haklar: 'Örnek',
    kaliplar: [
      { id: 'costa', ad: 'Kaburgalar', ornek: 'Costa III', aciklama: 'Örnek.', dogrulandi: true },
      { id: 'vertebra-cervicalis', ad: 'Boyun omurları', ornek: 'Vertebra cervicalis III', aciklama: 'Örnek.', dogrulandi: false },
    ],
    adlar: [
      { id: 'costae', tr: 'Kaburgalar', dogrulandi: true },
      { id: 'costa_1', tr: '1. kaburga', dogrulandi: false, esanlam: { tr: ['Birinci kaburga'] }, not: 'iç not' },
      { id: 'costa_3', kalip: 'costa', la: 'Costa III', en: 'Third rib', yakinTa2: 1118, tr: '3. kaburga', dogrulandi: true, esanlam: { en: ['Rib 3'], tr: ['Üçüncü kaburga'] } },
      { id: 'vertebra_c3', kalip: 'vertebra-cervicalis', la: 'Vertebra cervicalis III', en: 'Third cervical vertebra', kisa: 'C3', yakinTa2: 1032, tr: '3. boyun omuru', dogrulandi: false, esanlam: { la: ['Vertebra C3'] } },
      { id: 'femur', tr: 'Uyluk kemiği', dogrulandi: true, esanlam: { la: ['Femur'], tr: ['Femur kemiği'] }, kitle: ['tip', 'fzt'] },
      { id: 'biceps_brachii', tr: 'Pazı kası', dogrulandi: true },
    ],
  };
  /** @type {KartKaydi[]} */
  const kartlar = [
    { id: 'femur', kisaca: { tr: 'Onaylı metin.' }, kaynak, dogrulandi: true, not: 'kart notu' },
    { id: 'costa_1', kisaca: { tr: 'Taslak metin.' }, dogrulandi: false },
  ];
  return { temel, adDosyasi, kartlar };
}

function birlesik() {
  const d = dosyalar();
  return yapilariBirlestir(d.temel, d.adDosyasi, d.kartlar);
}

test('yapiAdi: o dilde ad yoksa ya da boşsa Latince ad döner', () => {
  const y = yapi('x', { la: 'Patella', tr: '  ', en: 'Kneecap bone' });
  assert.equal(yapiAdi(y, 'la'), 'Patella');
  assert.equal(yapiAdi(y, 'tr'), 'Patella');
  assert.equal(yapiAdi(y, 'en'), 'Kneecap bone');
  assert.equal(yapiAdi(yapi('z', { la: 'Tibia' }), 'en'), 'Tibia');
});

test('adinDili: adın gerçekten gösterildiği dil; o dilde ad yoksa Latince', () => {
  const y = yapi('x', { la: 'Patella', tr: '  ', en: 'Kneecap bone' });
  assert.equal(adinDili(y, 'la'), 'la');
  assert.equal(adinDili(y, 'tr'), 'la');
  assert.equal(adinDili(y, 'en'), 'en');
  assert.equal(adinDili(yapi('z', { la: 'Tibia' }), 'en'), 'la');
});

test('altAd: Türkçe arayüzde (adlar Latince) Türkçe ad başlığın altında; İngilizcede yok (159. karar)', () => {
  const y = yapi('x', { la: 'Femur', tr: ' Uyluk kemiği ', en: 'Femur' });
  assert.equal(altAd(y, 'la'), 'Uyluk kemiği');
  assert.equal(altAd(y, 'en'), '');
  assert.equal(altAd(yapi('z', { la: 'Tibia', en: 'Tibia' }), 'la'), '', 'Türkçe adı olmayan yapıda yalnız Latince ad');
  assert.equal(altAd(yapi('b', { la: 'Tibia', tr: '   ' }), 'la'), '');
  // Yayın görünümünde onaysız Türkçe ad çıkarıldığı için alt ad da görünmez.
  const onaysiz = yayinGorunumu({ ...y, trOnayli: false });
  assert.equal(altAd(onaysiz, 'la'), '');
  assert.equal(altAd(yayinGorunumu({ ...y, trOnayli: true }), 'la'), 'Uyluk kemiği');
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

test('yandaMi: taraf verilince öbür yanın ağı düşer, tek yapının ağı kalır', () => {
  assert.equal(yandaMi('femur_sag', 'sag'), true);
  assert.equal(yandaMi('femur_sol', 'sag'), false);
  assert.equal(yandaMi('femur_sol', 'sol'), true);
  assert.equal(yandaMi('sternum', 'sag'), true);
  assert.equal(yandaMi('femur_sol'), true);
  assert.equal(yandaMi('femur_sol', null), true);
});

test('yapilariBirlestir: TA2 terimi yapı dosyasından, Türkçe ad ve yerleşik eş anlamlılar ad dosyasından gelir', () => {
  const y = birlesik();
  const femur = bul(y, 'femur');
  assert.deepEqual(femur.ad, { la: 'Os femoris', tr: 'Uyluk kemiği', en: 'Femur' });
  assert.deepEqual(femur.esanlam, { la: ['Femur'], tr: ['Femur kemiği'], en: ['Thigh bone'] });
  assert.equal(femur.adYayinda, true);
  assert.equal(femur.trOnayli, true);
  assert.equal(femur.ta2, 1360);
  assert.equal(femur.bolge, 'alt-ekstremite');
  assert.equal(femur.altBolge, 'uyluk');
  assert.deepEqual(femur.kitle, ['tip', 'fzt']);
  assert.deepEqual(femur.model, { dosya: 'iskelet', aglar: ['femur_sag', 'femur_sol'] });
  assert.deepEqual(femur.kart, { kisaca: { tr: 'Onaylı metin.' }, kaynak, dogrulandi: true, not: 'kart notu' });
  assert.equal(bul(y, 'costa_1').trOnayli, false);
  assert.equal(bul(y, 'costa_1').not, 'iç not');
  assert.deepEqual(bul(y, 'costa_1').esanlam, { la: ['Costa I'], tr: ['Birinci kaburga'], en: ['Rib 1'] });
});

test('yapilariBirlestir: kalıpla kurulmuş ad kalıbın onayına bağlıdır', () => {
  const y = birlesik();
  const costa3 = bul(y, 'costa_3');
  assert.deepEqual(costa3.ad, { la: 'Costa III', tr: '3. kaburga', en: 'Third rib' });
  assert.equal(costa3.kalip, 'costa');
  assert.equal(costa3.yakinTa2, 1118);
  assert.equal(costa3.adYayinda, true, 'kalıbı onaylı');
  const c3 = bul(y, 'vertebra_c3');
  assert.deepEqual(c3.ad, { la: 'Vertebra cervicalis III', kisa: 'C3', tr: '3. boyun omuru', en: 'Third cervical vertebra' });
  assert.equal(c3.adYayinda, false, 'kalıbı onaylanmamış');
});

test('yapilariBirlestir: denetlenmemiş TA2 adı yayında sayılmaz; adı olmayan yapı listeye girmez', () => {
  const y = birlesik();
  assert.equal(bul(y, 'biceps_brachii').adYayinda, false);
  assert.equal(bul(y, 'biceps_brachii').trOnayli, true, 'Türkçe adın onayı ayrı durumdur');
  assert.equal(y.some((k) => k.id === 'adsiz'), false);
  assert.equal(y.length, 6);
});

test('yapilariBirlestir: ad ve kart dosyası olmadan da çalışır; girdiyi değiştirmez', () => {
  const d = dosyalar();
  const once = JSON.stringify(d);
  const y = yapilariBirlestir(d.temel);
  assert.deepEqual(y.map((k) => k.id), ['costae', 'costa_1', 'femur', 'biceps_brachii'], 'kurulmuş adlar ad dosyasındadır');
  assert.deepEqual(bul(y, 'femur').ad, { la: 'Os femoris', en: 'Femur' });
  assert.equal(bul(y, 'femur').trOnayli, false);
  yapilariBirlestir(d.temel, d.adDosyasi, d.kartlar)[1].model?.aglar.push('x');
  assert.equal(JSON.stringify(d), once);
});

test('yapilariBirlestir: onay bayrakları yalnız tam olarak true ise onay sayılır', () => {
  const d = dosyalar();
  /** @type {any} */ (bul(d.temel, 'femur')).denetlendi = 'true';
  /** @type {any} */ (bul(d.adDosyasi.adlar, 'femur')).dogrulandi = 1;
  /** @type {any} */ (d.adDosyasi.kaliplar[0]).dogrulandi = 'evet';
  const y = yapilariBirlestir(d.temel, d.adDosyasi, d.kartlar);
  assert.equal(bul(y, 'femur').adYayinda, false);
  assert.equal(bul(y, 'femur').trOnayli, false);
  assert.equal(bul(y, 'costa_3').adYayinda, false);
});

test('gorunurYapilar: yayın görünümünde yalnız adı yayınlanabilen yapılar, taslakta hepsi', () => {
  const y = birlesik();
  assert.deepEqual(gorunurYapilar(y, false).map((k) => k.id), ['costae', 'costa_1', 'costa_3', 'femur']);
  assert.equal(gorunurYapilar(y, true).length, y.length);
  assert.notEqual(gorunurYapilar(y, true), y, 'kopya döner');
  assert.deepEqual(gorunurYapilar(ornekYapilar(), false), []);
});

test('yayın görünümü: onaylanmamış Türkçe ad, onaylanmamış kart ve notlar çıkar; Türkçe yerine Latince ad görünür', () => {
  const y = birlesik();
  const once = JSON.stringify(y);
  const g = gorunurYapilar(y, false);
  const costa1 = bul(g, 'costa_1');
  assert.equal(costa1.ad.tr, undefined);
  assert.equal(yapiAdi(costa1, 'tr'), 'Costa prima', '48. karar: Türkçe adı onaylanmamış yapıda Latince ad');
  assert.deepEqual(costa1.esanlam, { la: ['Costa I'], en: ['Rib 1'] });
  assert.equal('kart' in costa1, false);
  assert.equal('not' in costa1, false);
  const femur = bul(g, 'femur');
  assert.equal(yapiAdi(femur, 'tr'), 'Uyluk kemiği');
  assert.deepEqual(femur.esanlam?.tr, ['Femur kemiği']);
  assert.deepEqual(femur.kart, { kisaca: { tr: 'Onaylı metin.' }, kaynak, dogrulandi: true }, 'kart notu çıkar');
  assert.equal(JSON.stringify(g).includes('Taslak metin'), false);
  assert.equal(JSON.stringify(g).includes('iç not'), false);
  assert.equal(JSON.stringify(y), once, 'girdi değişmez');
  assert.deepEqual(yayinGorunumu(bul(y, 'femur')), femur);
});

test('kartGorunur: onaylanmamış kart metni yayın görünümünde görünmez', () => {
  const y = birlesik();
  assert.equal(kartGorunur(bul(y, 'femur'), false), true);
  assert.equal(kartGorunur(bul(y, 'costa_1'), false), false);
  assert.equal(kartGorunur(bul(y, 'costa_1'), true), true, 'taslak görünümünde görünür');
  assert.equal(kartGorunur(bul(y, 'costae'), true), false, 'kartı olmayan kayıt');
  const bosKart = yapi('x', { la: 'X' }, { kart: { kisaca: { tr: '  ' }, dogrulandi: true } });
  assert.equal(kartGorunur(bosKart, true), false, 'metni boş kart');
  const yalnizEn = yapi('x', { la: 'X' }, { kart: { klinik: { en: 'Text.' }, dogrulandi: true } });
  assert.equal(kartGorunur(yalnizEn, false), true);
});

test('ortakKartYapisi: ortak metin grubun kartından gelir; onaysız grup kartı yayında gösterilmez', () => {
  const grup = yapi('vertebrae_thoracicae', { la: 'Vertebrae thoracicae' }, { tur: 'grup', taraf: 'tek', kart: { kisaca: { tr: 'Ortak metin.' }, dogrulandi: false } });
  const kemik = yapi('vertebra_t5', { la: 'Vertebra thoracica V' }, { taraf: 'tek', ust: 'vertebrae_thoracicae', kart: { kisaca: { tr: 'Özgü metin.' }, ortak: 'vertebrae_thoracicae', dogrulandi: true } });
  const yalin = yapi('vertebra_t1', { la: 'Vertebra thoracica I' }, { taraf: 'tek', ust: 'vertebrae_thoracicae', kart: { kisaca: { tr: 'Tam kart.' }, dogrulandi: true } });
  const kimlikten = new Map([grup, kemik, yalin].map((y) => [y.id, y]));
  assert.equal(ortakKartYapisi(kemik, kimlikten, true), grup, 'taslak görünümünde onaysız grup kartı da gelir');
  assert.equal(ortakKartYapisi(kemik, kimlikten, false), null, 'yayında onaysız grup kartı gösterilmez');
  assert.equal(ortakKartYapisi(yalin, kimlikten, true), null, 'ortak metne bağlı olmayan kart');
  /** @type {any} */ (grup.kart).dogrulandi = true;
  assert.equal(ortakKartYapisi(kemik, kimlikten, false), grup);
  /** @type {any} */ (grup.kart).ortak = 'columna_vertebralis';
  assert.equal(ortakKartYapisi(kemik, kimlikten, true), null, 'ortak metin tek basamaklıdır');
  const kayip = yapi('vertebra_t6', { la: 'Vertebra thoracica VI' }, { taraf: 'tek', kart: { kisaca: { tr: 'Özgü.' }, ortak: 'yok_boyle', dogrulandi: true } });
  assert.equal(ortakKartYapisi(kayip, kimlikten, true), null, 'kaydı olmayan grup');
});

test('kartGorunur: metni olmayan kas kartı kas bilgisiyle görünür; onay kuralı aynıdır', () => {
  const kas = { origo: [{ la: 'Örnek yer' }], insersiyo: [{ la: 'Örnek yer' }], sinir: [{ id: 'n_ornek' }], hareket: [{ eklem: 'dirsek', hareket: 'fleksiyon', rol: 'ana' }] };
  const onayli = yapi('x', { la: 'X' }, { kart: { kas, kaynak, dogrulandi: true } });
  assert.equal(kartGorunur(onayli, false), true);
  const onaysiz = yapi('x', { la: 'X' }, { kart: { kas, dogrulandi: false } });
  assert.equal(kartGorunur(onaysiz, false), false, 'onaysız kas kartı yayın görünümünde görünmez');
  assert.equal(kartGorunur(onaysiz, true), true, 'taslak görünümünde görünür');
});

test('dizinKur: yayın görünümünde adı yayınlanamayan yapı seçilemez, aranamaz', () => {
  const y = birlesik();
  const d = dizinKur(y, false);
  assert.equal(d.toplam, y.length);
  assert.equal(d.adYayinda, 4);
  assert.equal(d.trOnayli, 4);
  assert.deepEqual([...d.kimlikten.keys()], ['costae', 'costa_1', 'costa_3', 'femur']);
  assert.deepEqual(d.secilebilir.map((k) => k.id), ['costa_1', 'costa_3', 'femur'], 'grup kaydının ağı yoktur');
  assert.deepEqual([...d.agdan.keys()], ['costa_1_sag', 'costa_1_sol', 'costa_3_sag', 'costa_3_sol', 'femur_sag', 'femur_sol']);
  assert.equal(d.agdan.get('costa_1_sol')?.taraf, 'sol');
  assert.equal(d.agdan.get('costa_1_sol')?.yapi.id, 'costa_1');
  assert.equal(d.agdan.has('vertebra_c3'), false);
  assert.equal(d.agdan.has('biceps_brachii_sag'), false);
});

test('dizinKur: taslak görünümünde bütün kayıtlar dizindedir', () => {
  const y = ornekYapilar();
  const d = dizinKur(y, true);
  assert.equal(d.gorunur.length, y.length);
  assert.equal(d.adYayinda, 0);
  assert.equal(d.agdan.size, y.filter((k) => k.model).reduce((t, k) => t + (k.model?.aglar.length ?? 0), 0));
  assert.equal(dizinKur(birlesik(), true).agdan.get('vertebra_c3')?.taraf, 'tek');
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

test('damarlarda alt kayıt daldır: modeli olan damar yalnız kendini, grup bütün üyelerini kapsar', () => {
  const damar = (/** @type {string} */ id, /** @type {Record<string, unknown>} */ ek = {}) =>
    yapi(id, { la: id }, { tur: 'arter', sistem: 'dolasim', taraf: 'tek', ...ek });
  const y = [
    yapi('arteriae', { la: 'Arteriae' }, { tur: 'grup', sistem: 'dolasim', taraf: 'tek' }),
    damar('aorta', { ust: 'arteriae', model: undefined }), // bölümleri ayrı modellenmiş
    damar('arcus', { ust: 'aorta' }),
    damar('pars_descendens', { ust: 'aorta' }),
    damar('carotis_communis', { ust: 'arcus' }),
    damar('carotis_interna', { ust: 'carotis_communis' }),
    yapi('cor', { la: 'Cor' }, { tur: 'organ', sistem: 'dolasim', taraf: 'tek', model: undefined }),
    yapi('ventriculus', { la: 'Ventriculus' }, { tur: 'organ-bolumu', sistem: 'dolasim', taraf: 'tek', ust: 'cor' }),
    yapi('papillaris', { la: 'Papillaris' }, { tur: 'organ-bolumu', sistem: 'dolasim', taraf: 'tek', ust: 'ventriculus' }),
  ];
  const cocuklar = cocukDizini(y);
  const kapsanan = (/** @type {string} */ id) => kapsananYapilar(bul(y, id), cocuklar).map((k) => k.id).sort();
  assert.deepEqual(kapsanan('carotis_communis'), ['carotis_communis']);
  assert.deepEqual(kapsanan('aorta'), ['arcus', 'pars_descendens']);
  assert.deepEqual(kapsanan('arteriae'), ['arcus', 'carotis_communis', 'carotis_interna', 'pars_descendens']);
  // Kalpte alt kayıt parçadır: karıncık papiller kasını kapsar.
  assert.deepEqual(kapsanan('ventriculus'), ['papillaris', 'ventriculus']);
  assert.deepEqual(kapsanan('cor'), ['papillaris', 'ventriculus']);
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

test('yapilariBirlestir: her bireyde bulunmayan yapı işareti (degisken) kayda taşınır', () => {
  const { temel } = dosyalar();
  bul(temel, 'femur').degisken = true;
  const b = yapilariBirlestir(temel);
  assert.equal(bul(b, 'femur').degisken, true);
  assert.equal('degisken' in bul(b, 'costa_1'), false);
  assert.equal(yayinGorunumu(bul(b, 'femur')).degisken, true, 'yayın görünümünde de kalır');
});

test('yapilariBirlestir: yalnız bir cinsiyette bulunan yapı işareti (cinsiyet) kayda taşınır', () => {
  const { temel } = dosyalar();
  bul(temel, 'femur').cinsiyet = 'erkek';
  const b = yapilariBirlestir(temel);
  assert.equal(bul(b, 'femur').cinsiyet, 'erkek');
  assert.equal('cinsiyet' in bul(b, 'costa_1'), false);
  assert.equal(yayinGorunumu(bul(b, 'femur')).cinsiyet, 'erkek', 'yayın görünümünde de kalır');
});

test('quizAdaylari: yalnız sahnede tıklanabilen yapılar; başlık sorulmaz, bölümlü yapı bölümüyle aday olur', () => {
  const yapilar = [
    yapi('musculi', { la: 'Musculi' }, { tur: 'grup', taraf: 'tek', ust: null, sistem: 'kas' }),
    // Modeli olmayan, bölümleri ayrı modellenmiş kas
    { ...yapi('biceps', { la: 'Musculus biceps brachii' }, { tur: 'kas', sistem: 'kas', ust: 'musculi' }), model: undefined },
    yapi('caput_longum', { la: 'Caput longum' }, { tur: 'kas-bolumu', sistem: 'kas', ust: 'biceps' }),
    yapi('caput_breve', { la: 'Caput breve' }, { tur: 'kas-bolumu', sistem: 'kas', ust: 'biceps' }),
    yapi('deltoideus', { la: 'Musculus deltoideus' }, { tur: 'kas', sistem: 'kas', ust: 'musculi' }),
    yapi('humerus', { la: 'Humerus' }),
    yapi('stapes', { la: 'Stapes' }),
  ];
  for (const y of yapilar) if (y.model === undefined) delete y.model;
  const cocuklar = cocukDizini(yapilar);
  const kimlikler = (/** @type {string[]} */ aglar, /** @type {string[]} */ disarida = []) =>
    quizAdaylari(yapilar, cocuklar, new Set(aglar), new Set(disarida)).map((y) => y.id);

  assert.deepEqual(kimlikler([]), [], 'tıklanabilen ağ yoksa aday yok');
  assert.deepEqual(kimlikler(['humerus_sol']), ['humerus'], 'çift yapıda tek taraf yeter');
  assert.deepEqual(kimlikler(['caput_longum_sag']), ['biceps', 'caput_longum'], 'baş tıklanabiliyorsa kasın bütünü de sorulabilir');
  assert.deepEqual(kimlikler(['deltoideus_sag', 'caput_breve_sol', 'humerus_sag']), ['biceps', 'caput_breve', 'deltoideus', 'humerus'], 'başlık (grup) sorulmaz');
  assert.deepEqual(kimlikler(['stapes_sag', 'humerus_sag'], ['stapes']), ['humerus'], 'quiz dışı yapı sorulmaz');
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

test('yayinYapilari: denetlenmemiş ad yayınlanan dosyadan çıkar, kayıt ve model eşlemesi kalır', () => {
  const { temel } = dosyalar();
  const once = JSON.stringify(temel);
  const yayin = yayinYapilari(temel);
  assert.equal(yayin.length, temel.length);
  const kas = bul(yayin, 'biceps_brachii');
  assert.equal('ad' in kas, false);
  assert.equal('esanlam' in kas, false);
  assert.deepEqual(kas.model, { dosya: 'kas', aglar: ['biceps_brachii_sag', 'biceps_brachii_sol'] });
  assert.deepEqual(bul(yayin, 'femur'), bul(temel, 'femur'));
  assert.equal(JSON.stringify(yayin).includes('brachi"'), false);
  assert.equal(JSON.stringify(temel), once, 'girdi değişmez');
});

test('yayinAdlari: onaylanmamış Türkçe ad, onaylanmamış kalıp ve notlar çıkar; bayraklar çevrilmez', () => {
  const { adDosyasi } = dosyalar();
  const once = JSON.stringify(adDosyasi);
  const yayin = yayinAdlari(adDosyasi);
  assert.deepEqual(yayin.kaliplar.map((k) => k.id), ['costa']);
  assert.deepEqual(yayin.adlar.map((a) => a.id), ['costae', 'costa_3', 'femur', 'biceps_brachii']);
  assert.deepEqual(bul(yayin.adlar, 'costae'), { id: 'costae', dogrulandi: true, tr: 'Kaburgalar' });
  assert.deepEqual(bul(yayin.adlar, 'costa_3'), {
    id: 'costa_3', dogrulandi: true, kalip: 'costa', la: 'Costa III', en: 'Third rib', yakinTa2: 1118, tr: '3. kaburga',
    esanlam: { tr: ['Üçüncü kaburga'], en: ['Rib 3'] },
  });
  assert.deepEqual(bul(yayin.adlar, 'femur'), {
    id: 'femur', dogrulandi: true, tr: 'Uyluk kemiği', esanlam: { la: ['Femur'], tr: ['Femur kemiği'] }, kitle: ['tip', 'fzt'],
  });
  const metin = JSON.stringify(yayin);
  for (const taslak of ['1. kaburga', 'Birinci kaburga', 'iç not', 'Vertebra cervicalis III', '3. boyun omuru', 'C3']) {
    assert.equal(metin.includes(taslak), false, `"${taslak}" yayına çıkmamalı`);
  }
  assert.equal(JSON.stringify(adDosyasi), once, 'girdi değişmez');
});

test('yayinAdlari: TA2 terimi olan yapıdaki yerleşik eş anlamlı ve kısa ad, Türkçe ad onaysızken de yayınlanır', () => {
  /** @type {AdDosyasi} */
  const dosya = {
    surum: 1, haklar: 'Örnek', kaliplar: [],
    adlar: [
      { id: 'atlas', kisa: 'C1', tr: 'Atlas', dogrulandi: false, esanlam: { tr: ['1. boyun omuru'] } },
      { id: 'patella', tr: 'Diz kapağı kemiği', dogrulandi: false, esanlam: { en: ['Kneecap'] } },
      { id: 'tibia', tr: 'Kaval kemiği', dogrulandi: false },
    ],
  };
  const yayin = yayinAdlari(dosya);
  assert.deepEqual(yayin.adlar, [
    { id: 'atlas', dogrulandi: false, kisa: 'C1' },
    { id: 'patella', dogrulandi: false, esanlam: { en: ['Kneecap'] } },
  ]);
});

test('yayinKartlari: yalnız onaylı kartlar, düzenleme notu olmadan', () => {
  const { kartlar } = dosyalar();
  const yayin = yayinKartlari({ surum: 1, haklar: 'Örnek', kartlar });
  assert.deepEqual(yayin.kartlar, [{ id: 'femur', kisaca: { tr: 'Onaylı metin.' }, kaynak, dogrulandi: true }]);
  assert.equal(kartlar.length, 2, 'girdi değişmez');
  assert.equal('kasTerimleri' in yayin || 'sinirler' in yayin, false, 'tablo yoksa eklenmez');
});

test('kartlariBagla: sonradan inen kartlar açılışta birleştirilmiş gibi bağlanır (245. karar)', () => {
  const d = dosyalar();
  const kasTerimleri = { roller: {}, eklemler: {}, hareketler: {} };
  for (const taslak of [false, true]) {
    const beklenen = dizinKur(yapilariBirlestir(d.temel, d.adDosyasi, d.kartlar), taslak);
    const dizin = dizinKur(yapilariBirlestir(d.temel, d.adDosyasi), taslak);
    assert.equal(dizin.gorunur.some((y) => y.kart), false, 'kartlar açılışta yok');
    const tablolar = kartlariBagla(dizin.gorunur, { surum: 2, haklar: 'Örnek', kasTerimleri, kartlar: d.kartlar }, taslak);
    assert.deepEqual(dizin.gorunur, beklenen.gorunur, taslak ? 'taslak görünümü' : 'yayın görünümü');
    assert.deepEqual(tablolar, { kasTerimleri, sinirler: undefined });
  }
  assert.throws(() => kartlariBagla([], /** @type {any} */ ({ surum: 2 }), false), /Kart dosyası/);
});

test('yayinKartlari: kas terimleri ve sinir tablosu olduğu gibi kalır', () => {
  const kasTerimleri = { roller: { ana: { tr: 'Örnek', en: 'Sample' } }, eklemler: {}, hareketler: {} };
  const sinirler = { n_ornek: { tam: 'Örnek ad', yapi: 'nervus_ornek' } };
  const yayin = yayinKartlari({ surum: 2, haklar: 'Örnek', kasTerimleri, sinirler, kartlar: [] });
  assert.deepEqual(yayin, { surum: 2, haklar: 'Örnek', kasTerimleri, sinirler, kartlar: [] });
});

test('cinsiyet işareti başlıktan altındaki kayıtlara geçer (209. karar)', () => {
  /** @type {TemelYapi[]} */
  const temel = [
    { id: 'systema_genitale_masculinum', ta2: 3574, tur: 'grup', sistem: 'urogenital', ust: null, taraf: 'tek', ad: { la: 'Systema genitale masculinum', en: 'Male genital system' }, cinsiyet: 'erkek', denetlendi: true },
    { id: 'organa_genitalia_masculina_interna', ta2: 3575, tur: 'grup', sistem: 'urogenital', ust: 'systema_genitale_masculinum', taraf: 'tek', ad: { la: 'Organa genitalia masculina interna', en: 'Male internal genitalia' }, denetlendi: true },
    { id: 'testis', ta2: 3576, tur: 'organ', sistem: 'urogenital', ust: 'organa_genitalia_masculina_interna', taraf: 'cift', ad: { la: 'Testis', en: 'Testis' }, denetlendi: true },
    { id: 'vesica_urinaria', ta2: 3434, tur: 'organ', sistem: 'urogenital', ust: null, taraf: 'tek', ad: { la: 'Vesica urinaria', en: 'Urinary bladder' }, denetlendi: true },
  ];
  const yapilar = yapilariBirlestir(temel);
  assert.equal(bul(yapilar, 'testis').cinsiyet, 'erkek');
  assert.equal(bul(yapilar, 'organa_genitalia_masculina_interna').cinsiyet, 'erkek');
  assert.equal(bul(yapilar, 'vesica_urinaria').cinsiyet, undefined);
  // Girdi değişmez
  assert.equal(temel[2].cinsiyet, undefined);
});

test('bolumAnahtari: seyir bölümü arter ve sinirde "sonlanması" başlığını alır', () => {
  assert.equal(bolumAnahtari('seyirAcildigi', 'arter'), 'bolum.seyirSonlanma');
  assert.equal(bolumAnahtari('seyirAcildigi', 'sinir'), 'bolum.seyirSonlanma');
  assert.equal(bolumAnahtari('seyirAcildigi', 'ven'), 'bolum.seyirAcildigi');
  assert.equal(bolumAnahtari('klinik', 'arter'), 'bolum.klinik');
});
