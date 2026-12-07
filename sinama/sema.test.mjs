// @ts-check
// Şema doğrulayıcının (veri-hatti/sema-dogrula.mjs) ve üç veri şemasının
// (sema/yapilar, sema/adlar, sema/kartlar) sınaması: geçerli kayıt geçer,
// kuralı bozan her kayıt yakalanır. Örnek metinler yer tutucudur; şemalar ve
// sınamalar kod sayılır, kendi içeriğimiz buraya yazılmaz (KARARLAR.md, 57).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { semaDogrula } from '../veri-hatti/sema-dogrula.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const oku = (/** @type {string} */ yol) => JSON.parse(readFileSync(path.join(kok, yol), 'utf8'));
const yapiSemasi = oku('sema/yapilar.schema.json');
const adSemasi = oku('sema/adlar.schema.json');
const kartSemasi = oku('sema/kartlar.schema.json');

const yapiKoku = (/** @type {unknown[]} */ yapilar) => ({ surum: 2, lisans: 'CC BY-SA 4.0', atif: 'Atıf', yapilar });
const adKoku = (/** @type {unknown[]} */ adlar, /** @type {unknown[]} */ kaliplar = [{ id: 'costa', dogrulandi: false }]) => ({ surum: 1, haklar: 'Haklar', kaliplar, adlar });
const kartKoku = (/** @type {unknown[]} */ kartlar) => ({ surum: 1, haklar: 'Haklar', kartlar });

/** Şemaya uyan en küçük çift yapı. */
const gecerliYapi = () => ({
  id: 'femur',
  ta2: 1360,
  tur: 'kemik',
  sistem: 'iskelet',
  taraf: 'cift',
  ad: { la: 'Os femoris', en: 'Femur' },
  model: { dosya: 'iskelet', aglar: ['femur_sag', 'femur_sol'] },
  denetlendi: true,
});

/**
 * @param {(y: any) => void} degistir Geçerli kaydı bozan işlev
 * @returns {string[]}
 */
function hatalar(degistir) {
  const y = gecerliYapi();
  degistir(y);
  return semaDogrula(yapiSemasi, yapiKoku([y]));
}

/** @param {any} ad @returns {string[]} */
const adHatalari = (ad) => semaDogrula(adSemasi, adKoku([ad]));
/** @param {any} kart @returns {string[]} */
const kartHatalari = (kart) => semaDogrula(kartSemasi, kartKoku([kart]));

test('örnek dosyalar ve en küçük geçerli kayıtlar şemalarına uyar', () => {
  assert.deepEqual(semaDogrula(yapiSemasi, oku('sema/ornek/yapilar.ornek.json')), []);
  assert.deepEqual(semaDogrula(adSemasi, oku('sema/ornek/adlar.ornek.json')), []);
  assert.deepEqual(semaDogrula(kartSemasi, oku('sema/ornek/kartlar.ornek.json')), []);
  assert.deepEqual(semaDogrula(oku('sema/isaretler.schema.json'), oku('sema/ornek/isaretler.ornek.json')), []);
  assert.deepEqual(hatalar(() => {}), []);
  assert.deepEqual(semaDogrula(yapiSemasi, yapiKoku([])), []);
  assert.deepEqual(semaDogrula(adSemasi, adKoku([], [])), []);
  assert.deepEqual(semaDogrula(kartSemasi, kartKoku([])), []);
});

test('yapı dosyasının kökü: surum, lisans, atif ve yapilar zorunlu; lisans CC BY-SA 4.0', () => {
  for (const alan of ['surum', 'lisans', 'atif', 'yapilar']) {
    const kok2 = /** @type {Record<string, unknown>} */ (yapiKoku([]));
    delete kok2[alan];
    assert.equal(semaDogrula(yapiSemasi, kok2).length, 1, alan);
  }
  assert.equal(semaDogrula(yapiSemasi, { ...yapiKoku([]), surum: 1 }).length, 1, 'eski sürüm numarası');
  assert.equal(semaDogrula(yapiSemasi, { ...yapiKoku([]), lisans: 'CC BY 4.0' }).length, 1);
  assert.equal(semaDogrula(yapiSemasi, { ...yapiKoku([]), atif: '' }).length, 1);
  assert.equal(semaDogrula(yapiSemasi, { ...yapiKoku([]), baska: 1 }).length, 1);
  assert.equal(semaDogrula(yapiSemasi, []).length, 1);
});

test('ad ve kart dosyalarının kökü: surum, haklar ve liste zorunlu', () => {
  assert.equal(semaDogrula(adSemasi, { surum: 1, haklar: 'Haklar', adlar: [] }).length, 1, 'kaliplar yok');
  assert.equal(semaDogrula(adSemasi, { surum: 1, kaliplar: [], adlar: [] }).length, 1, 'haklar yok');
  assert.equal(semaDogrula(adSemasi, { ...adKoku([]), lisans: 'CC BY-SA 4.0' }).length, 1, 'ad dosyası lisans alanı taşımaz');
  assert.equal(semaDogrula(kartSemasi, { surum: 1, kartlar: [] }).length, 1, 'haklar yok');
  assert.equal(semaDogrula(kartSemasi, { surum: 1, haklar: '', kartlar: [] }).length, 1);
});

test('yapı kaydında zorunlu alanlar eksikse yakalanır', () => {
  for (const alan of ['id', 'ta2', 'tur', 'sistem', 'taraf', 'denetlendi']) {
    const h = hatalar((y) => delete y[alan]);
    assert.ok(h.some((s) => s.includes(`"${alan}"`)), `${alan}: ${h.join(' | ')}`);
  }
  assert.ok(hatalar((y) => delete y.ad.la).length > 0, 'ad varsa Latince zorunlu');
  assert.ok(hatalar((y) => delete y.ad.en).length > 0, 'ad varsa İngilizce zorunlu');
  assert.ok(hatalar((y) => (y.ad.la = '')).length > 0, 'Latince ad boş olamaz');
});

test('kimlik küçük harf, rakam ve alt çizgidir', () => {
  for (const id of ['Femur', 'os femoris', 'os-femoris', 'femur_', '_femur', 'fémur', '']) {
    assert.ok(hatalar((y) => (y.id = id)).length > 0, `"${id}" kabul edilmemeli`);
    assert.ok(adHatalari({ id, dogrulandi: false }).length > 0, `ad dosyası: "${id}"`);
    assert.ok(kartHatalari({ id, dogrulandi: false }).length > 0, `kart dosyası: "${id}"`);
  }
  for (const id of ['femur', 'os_femoris', 'costa_3', 'vertebra_c3']) {
    assert.deepEqual(hatalar((y) => { y.id = id; y.model.aglar = [`${id}_sag`, `${id}_sol`]; }), [], id);
  }
});

test('denetim ve onay bayrakları yalnız true ya da false olabilir', () => {
  for (const deger of ['true', 1, null]) {
    assert.ok(hatalar((y) => (y.denetlendi = deger)).length > 0);
    assert.ok(adHatalari({ id: 'femur', dogrulandi: deger }).length > 0);
    assert.ok(kartHatalari({ id: 'femur', dogrulandi: deger }).length > 0);
    assert.ok(semaDogrula(adSemasi, adKoku([], [{ id: 'costa', dogrulandi: deger }])).length > 0);
  }
  assert.ok(adHatalari({ id: 'femur' }).length > 0, 'ad kaydında dogrulandi zorunlu');
  assert.ok(kartHatalari({ id: 'femur', kisaca: { tr: 'x' } }).length > 0, 'kartta dogrulandi zorunlu');
});

test('tür, sistem ve taraf yalnız izin verilen değerlerden olur', () => {
  assert.ok(hatalar((y) => (y.tur = 'kemikcik')).length > 0);
  assert.ok(hatalar((y) => (y.sistem = 'iskelet-sistemi')).length > 0);
  assert.ok(hatalar((y) => (y.taraf = 'sag')).length > 0);
});

test('lisans sınırı şemada da durur: yapı kaydına Türkçe ad, kart ya da not yazılamaz', () => {
  assert.ok(hatalar((y) => (y.ad.tr = 'x')).length > 0, 'yapı dosyasında Türkçe ad');
  assert.ok(hatalar((y) => (y.esanlam = { tr: ['x'] })).length > 0, 'yapı dosyasında Türkçe eş anlamlı');
  assert.ok(hatalar((y) => (y.kart = { dogrulandi: false })).length > 0);
  assert.ok(hatalar((y) => (y.not = 'x')).length > 0);
  assert.ok(hatalar((y) => (y.kitle = ['tip'])).length > 0);
  assert.ok(hatalar((y) => (y.dogrulandi = false)).length > 0, 'sahibinin onay bayrağı yapı dosyasında durmaz');
  assert.ok(hatalar((y) => (y.ad.de = 'x')).length > 0);
});

test('TA2 kimliği pozitif tam sayı ya da null olur; null ise kayıt denetlenmiş sayılmaz', () => {
  assert.deepEqual(hatalar((y) => (y.ta2 = 1360)), []);
  assert.ok(hatalar((y) => (y.ta2 = 0)).length > 0);
  assert.ok(hatalar((y) => (y.ta2 = '1360')).length > 0);
  assert.ok(hatalar((y) => (y.ta2 = 13.6)).length > 0);
  assert.ok(hatalar((y) => (y.ta2 = null)).length > 0, 'TA2 kimliği yokken denetlendi true olamaz');
  assert.deepEqual(hatalar((y) => { y.ta2 = null; y.denetlendi = false; delete y.ad; }), [], 'adı kalıpla kurulan kayıt');
});

test('denetlenmiş kayıtta ad bulunur; denetlenmemiş kayıt yayın kopyasında adsız kalabilir', () => {
  assert.ok(hatalar((y) => delete y.ad).length > 0, 'denetlenmiş kayıt adsız olamaz');
  assert.deepEqual(hatalar((y) => { y.denetlendi = false; delete y.ad; }), []);
  assert.deepEqual(hatalar((y) => (y.denetlendi = false)), [], 'denetlenmemiş ad depoda durur');
});

test('çift yapıda sağ ve sol ağ birlikte bulunur', () => {
  assert.ok(hatalar((y) => (y.model.aglar = ['femur_sag'])).length > 0);
  assert.ok(hatalar((y) => (y.model.aglar = ['femur_sol'])).length > 0);
  assert.ok(hatalar((y) => (y.model.aglar = [])).length > 0);
  assert.ok(hatalar((y) => (y.model.aglar = ['femur_sag', 'femur_sag', 'femur_sol'])).length > 0, 'yinelenen ağ');
  assert.deepEqual(hatalar((y) => { y.taraf = 'tek'; y.model.aglar = ['femur']; }), []);
  assert.deepEqual(hatalar((y) => { y.tur = 'grup'; delete y.model; }), [], 'modelsiz kayıt (grup) geçerlidir');
  assert.ok(hatalar((y) => (y.model.dosya = 'Iskelet')).length > 0, 'model adı küçük harf ve kısa çizgi');
  assert.deepEqual(hatalar((y) => (y.model.dosya = 'beyin-kabugu')), []);
});

test('yapı dosyasındaki eş anlamlılar yalnız Latince ve İngilizce olur', () => {
  assert.deepEqual(hatalar((y) => (y.esanlam = { la: ['Femur'], en: ['Thigh bone'] })), []);
  assert.ok(hatalar((y) => (y.esanlam = { la: [''] })).length > 0, 'boş eş anlamlı');
  assert.ok(hatalar((y) => (y.esanlam = { la: [] })).length > 0, 'boş liste');
  assert.ok(hatalar((y) => (y.esanlam = { la: 'Femur' })).length > 0);
  assert.ok(hatalar((y) => (y.esanlam = { en: ['a', 'a'] })).length > 0, 'yinelenen eş anlamlı');
});

test('kalıpla kurulmuş ad: kalıp, Latince ve İngilizce ad birlikte bulunur', () => {
  const kurulmus = { id: 'costa_3', kalip: 'costa', la: 'Costa III', en: 'Third rib', yakinTa2: 1118, dogrulandi: false };
  assert.deepEqual(adHatalari(kurulmus), []);
  for (const alan of ['kalip', 'la', 'en']) {
    const eksik = /** @type {Record<string, unknown>} */ ({ ...kurulmus });
    delete eksik[alan];
    assert.ok(adHatalari(eksik).length > 0, `${alan} eksik`);
  }
  assert.ok(adHatalari({ ...kurulmus, kalip: 'Costa' }).length > 0, 'kalıp kimliği küçük harf ve kısa çizgi');
  assert.ok(adHatalari({ ...kurulmus, yakinTa2: 0 }).length > 0);
  assert.ok(adHatalari({ ...kurulmus, la: '' }).length > 0);
});

test('Türkçe ad: onaylı kayıtta ad boş olamaz; eş anlamlılar ve hedef kitle denetlenir', () => {
  assert.deepEqual(adHatalari({ id: 'femur', tr: 'Örnek ad', dogrulandi: false }), []);
  assert.deepEqual(adHatalari({ id: 'femur', tr: 'Örnek ad', dogrulandi: true }), []);
  assert.ok(adHatalari({ id: 'femur', dogrulandi: true }).length > 0, 'onaylı kayıtta Türkçe ad yok');
  assert.ok(adHatalari({ id: 'femur', tr: '', dogrulandi: false }).length > 0);
  assert.deepEqual(adHatalari({ id: 'femur', dogrulandi: false, esanlam: { la: ['Femur'], tr: ['Örnek'], en: ['Thigh bone'] } }), []);
  assert.ok(adHatalari({ id: 'femur', dogrulandi: false, esanlam: { tr: [] } }).length > 0, 'boş liste');
  assert.ok(adHatalari({ id: 'femur', dogrulandi: false, esanlam: { de: ['x'] } }).length > 0);
  assert.deepEqual(adHatalari({ id: 'femur', dogrulandi: false, kitle: ['tip', 'fzt'] }), []);
  assert.ok(adHatalari({ id: 'femur', dogrulandi: false, kitle: ['tip', 'tip'] }).length > 0, 'yinelenen kitle');
  assert.ok(adHatalari({ id: 'femur', dogrulandi: false, kitle: ['Tıp'] }).length > 0);
  assert.ok(adHatalari({ id: 'femur', dogrulandi: false, ta2: 1360 }).length > 0, 'TA2 kimliği ad dosyasında durmaz');
});

test('kalıp tanımı: kimlik ve onay zorunlu; başlık, örnek ve açıklama yayın kopyasında bulunmayabilir', () => {
  const kalip = { id: 'costa', ad: 'Örnek başlık', ornek: 'Costa III', aciklama: 'Örnek açıklama', dogrulandi: true };
  assert.deepEqual(semaDogrula(adSemasi, adKoku([], [kalip])), []);
  assert.deepEqual(semaDogrula(adSemasi, adKoku([], [{ id: 'costa', dogrulandi: true }])), []);
  assert.ok(semaDogrula(adSemasi, adKoku([], [{ id: 'costa' }])).length > 0);
  assert.ok(semaDogrula(adSemasi, adKoku([], [{ ...kalip, id: 'costa_3' }])).length > 0, 'kalıp kimliğinde alt çizgi olmaz');
  assert.ok(semaDogrula(adSemasi, adKoku([], [{ ...kalip, baska: 1 }])).length > 0);
});

test('kart: bölümler iki dillidir, şemada olmayan bölüm kabul edilmez', () => {
  assert.deepEqual(kartHatalari({ id: 'femur', kisaca: { tr: 'Örnek metin.', en: 'Sample text.' }, dogrulandi: false }), []);
  assert.ok(kartHatalari({ id: 'femur', ozet: { tr: 'x' }, dogrulandi: false }).length > 0);
  assert.ok(kartHatalari({ id: 'femur', kisaca: { tr: 'x', de: 'y' }, dogrulandi: false }).length > 0);
  assert.ok(kartHatalari({ id: 'femur', kisaca: 'x', dogrulandi: false }).length > 0);
});

test('onaylı kart en az bir kaynak taşır', () => {
  const kart = { id: 'femur', kisaca: { tr: 'Örnek metin.' }, dogrulandi: true };
  assert.ok(kartHatalari(kart).length > 0, 'kaynak alanı yok');
  assert.ok(kartHatalari({ ...kart, kaynak: [] }).length > 0, 'kaynak listesi boş');
  assert.ok(kartHatalari({ ...kart, kaynak: [{ sayfa: '12' }] }).length > 0, 'eser adı yok');
  assert.deepEqual(kartHatalari({ ...kart, kaynak: [{ eser: 'Kaynak', sayfa: '12' }] }), []);
  assert.deepEqual(kartHatalari({ ...kart, dogrulandi: false }), [], 'taslak kart kaynaksız olabilir');
});

/** Şemaya uyan en küçük kas bilgisi; metinler yer tutucudur. */
const gecerliKas = () => ({
  origo: [{ la: 'Örnek yer', en: 'Sample site', kemik: 'Örnek kemik', aciklama: 'Örnek not' }],
  insersiyo: [{ la: 'Örnek yer' }],
  sinir: [{ id: 'n_ornek', kok: 'C5', aciklama: 'Örnek not' }],
  hareket: [{ eklem: 'dirsek', hareket: 'fleksiyon', rol: 'ana', aciklama: 'Örnek not' }],
});

test('kas kartı: dört alan zorunlu, değerler şemadaki alanlarla sınırlı', () => {
  const kart = { id: 'biceps_brachii', kas: gecerliKas(), kaynak: [{ eser: 'Kaynak', sayfa: '1' }], dogrulandi: true };
  assert.deepEqual(kartHatalari(kart), []);
  assert.deepEqual(kartHatalari({ ...kart, klinik: { tr: 'Örnek metin.' } }), [], 'klinik bölümü kas kartında da durur');
  for (const alan of ['origo', 'insersiyo', 'sinir', 'hareket']) {
    const kas = /** @type {any} */ (gecerliKas());
    delete kas[alan];
    assert.ok(kartHatalari({ ...kart, kas }).length > 0, `${alan} yok`);
    assert.ok(kartHatalari({ ...kart, kas: { ...gecerliKas(), [alan]: [] } }).length > 0, `${alan} boş`);
  }
  assert.ok(kartHatalari({ ...kart, kas: { ...gecerliKas(), origo: [{ en: 'Sample' }] } }).length > 0, 'Latince yazım zorunlu');
  assert.ok(kartHatalari({ ...kart, kas: { ...gecerliKas(), origo: [{ la: 'x', not: 'y' }] } }).length > 0, 'değerde "not" değil "aciklama"');
  assert.ok(kartHatalari({ ...kart, kas: { ...gecerliKas(), origo: [{ la: 'x', aciklama: '' }] } }).length > 0, 'boş açıklama yazılmaz');
  assert.ok(kartHatalari({ ...kart, kas: { ...gecerliKas(), sinir: [{ kok: 'C5' }] } }).length > 0, 'sinirin kimliği zorunlu');
  assert.ok(kartHatalari({ ...kart, kas: { ...gecerliKas(), hareket: [{ eklem: 'dirsek', hareket: 'fleksiyon' }] } }).length > 0, 'rol zorunlu');
  assert.ok(kartHatalari({ ...kart, kas: { ...gecerliKas(), hareket: [{ eklem: 'Dirsek', hareket: 'fleksiyon', rol: 'ana' }] } }).length > 0, 'kod küçük harf ve tireli');
  assert.ok(kartHatalari({ ...kart, kas: { ...gecerliKas(), baska: [] } }).length > 0);
});

test('kart dosyasının tabloları: kas terimleri ve sinirler', () => {
  const kasTerimleri = {
    roller: { ana: { tr: 'Örnek', en: 'Sample' } },
    eklemler: { dirsek: { tr: 'Örnek' } },
    hareketler: { 'plantar-fleksiyon': { tr: 'Örnek', en: 'Sample' } },
  };
  const sinirler = { n_ornek: { tam: 'Örnek ad', en: 'Sample name', yapi: 'nervus_medianus' }, rr_ornek: { tam: 'Örnek ad' } };
  const kok = (/** @type {any} */ ek) => semaDogrula(kartSemasi, { ...kartKoku([]), ...ek });
  assert.deepEqual(kok({ kasTerimleri, sinirler }), []);
  assert.ok(kok({ kasTerimleri: { roller: {}, eklemler: {} } }).length > 0, 'üç tablo zorunlu');
  assert.ok(kok({ kasTerimleri: { ...kasTerimleri, roller: { ana: { en: 'Sample' } } } }).length > 0, 'Türkçe adı zorunlu');
  assert.ok(kok({ kasTerimleri: { ...kasTerimleri, roller: { Ana: { tr: 'Örnek' } } } }).length > 0, 'kod kalıba uymuyor');
  assert.ok(kok({ sinirler: { n_ornek: { en: 'Sample' } } }).length > 0, 'tam ad zorunlu');
  assert.ok(kok({ sinirler: { 'n-ornek': { tam: 'Örnek' } } }).length > 0, 'sinir kimliği kalıba uymuyor');
  assert.ok(kok({ sinirler: { n_ornek: { tam: 'Örnek', yapi: 'Nervus' } } }).length > 0, 'bağlı kaydın kimliği kalıba uymuyor');
  assert.ok(kok({ sinirler: { n_ornek: { tam: 'Örnek', la: 'n. ornek' } } }).length > 0, 'şemada olmayan alan');
});

test('doğrulayıcı, tanımadığı şema kuralını sessizce geçmez', () => {
  assert.throws(() => semaDogrula({ type: 'string', maxLength: 3 }, 'abc'), /maxLength/);
  assert.throws(() => semaDogrula({ $ref: 'baska.json#/x' }, 1), /\$ref/);
  assert.throws(() => semaDogrula({ $ref: '#/$defs/yok' }, 1), /bulunamadı/);
});

test('doğrulayıcının temel kuralları', () => {
  assert.deepEqual(semaDogrula({ type: ['integer', 'null'] }, null), []);
  assert.deepEqual(semaDogrula({ type: 'number' }, 3), []);
  assert.equal(semaDogrula({ type: 'integer' }, 3.5).length, 1);
  assert.equal(semaDogrula({ const: 'a' }, 'b').length, 1);
  assert.equal(semaDogrula({ oneOf: [{ type: 'string' }, { minLength: 2 }] }, 'abc').length, 1, 'ikisi de sağlanırsa hata');
  assert.deepEqual(semaDogrula({ oneOf: [{ type: 'string' }, { type: 'null' }] }, null), []);
  assert.deepEqual(semaDogrula({ if: { type: 'string' }, then: { minLength: 2 }, else: { minimum: 5 } }, 'ab'), []);
  assert.equal(semaDogrula({ if: { type: 'string' }, then: { minLength: 2 }, else: { minimum: 5 } }, 'a').length, 1);
  assert.equal(semaDogrula({ if: { type: 'string' }, then: { minLength: 2 }, else: { minimum: 5 } }, 3).length, 1);
  assert.equal(semaDogrula({ type: 'array', contains: { const: 1 } }, [2, 3]).length, 1);
  assert.deepEqual(semaDogrula({ type: 'array', minItems: 1, maxItems: 2 }, [1, 2]), []);
  assert.equal(semaDogrula({ type: 'array', maxItems: 2 }, [1, 2, 3]).length, 1);
});

test('doğrulayıcı: sözlük biçimli nesneler (additionalProperties şeması, propertyNames)', () => {
  const sema = { type: 'object', properties: { sabit: { type: 'integer' } }, additionalProperties: { type: 'string' }, propertyNames: { pattern: '^[a-z]+$' } };
  assert.deepEqual(semaDogrula(sema, { sabit: 1, a: 'x', b: 'y' }), []);
  assert.equal(semaDogrula(sema, { sabit: 1, a: 2 }).length, 1, 'ek alan şemaya uymuyor');
  assert.equal(semaDogrula(sema, { sabit: 'x' }).length, 1, 'tanımlı alan kendi şemasıyla denetlenir');
  assert.equal(semaDogrula(sema, { B: 'x' }).length, 1, 'alan adı kalıba uymuyor');
});
