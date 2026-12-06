// @ts-check
// Şema doğrulayıcının (veri-hatti/sema-dogrula.mjs) ve yapı şemasının
// (sema/yapilar.schema.json) sınaması: geçerli kayıt geçer, kuralı bozan her
// kayıt yakalanır.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { semaDogrula } from '../veri-hatti/sema-dogrula.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const oku = (/** @type {string} */ yol) => JSON.parse(readFileSync(path.join(kok, yol), 'utf8'));
const sema = oku('sema/yapilar.schema.json');

/** Şemaya uyan en küçük çift yapı. */
const gecerliYapi = () => ({
  id: 'femur',
  tur: 'kemik',
  sistem: 'iskelet',
  taraf: 'cift',
  ad: { la: 'Os femoris' },
  model: { dosya: 'iskelet', aglar: ['femur_sag', 'femur_sol'] },
  dogrulandi: false,
});

/**
 * @param {(y: any) => void} degistir Geçerli kaydı bozan işlev
 * @returns {string[]}
 */
function hatalar(degistir) {
  const y = gecerliYapi();
  degistir(y);
  return semaDogrula(sema, { surum: 1, yapilar: [y] });
}

test('örnek dosya ve en küçük geçerli kayıt şemaya uyar', () => {
  assert.deepEqual(semaDogrula(sema, oku('sema/ornek/yapilar.ornek.json')), []);
  assert.deepEqual(hatalar(() => {}), []);
  assert.deepEqual(semaDogrula(sema, { surum: 1, yapilar: [] }), []);
});

test('dosyanın kökü: surum ve yapilar zorunlu, fazladan alan yok', () => {
  assert.equal(semaDogrula(sema, { yapilar: [] }).length, 1);
  assert.equal(semaDogrula(sema, { surum: 1 }).length, 1);
  assert.equal(semaDogrula(sema, { surum: 0, yapilar: [] }).length, 1);
  assert.equal(semaDogrula(sema, { surum: 1, yapilar: [], baska: 1 }).length, 1);
  assert.equal(semaDogrula(sema, []).length, 1);
});

test('zorunlu alanlar eksikse yakalanır', () => {
  for (const alan of ['id', 'tur', 'sistem', 'taraf', 'ad', 'dogrulandi']) {
    const h = hatalar((y) => delete y[alan]);
    assert.ok(h.some((s) => s.includes(`"${alan}"`)), `${alan}: ${h.join(' | ')}`);
  }
  assert.ok(hatalar((y) => delete y.ad.la).length > 0, 'Latince ad zorunlu');
  assert.ok(hatalar((y) => (y.ad.la = '')).length > 0, 'Latince ad boş olamaz');
});

test('kimlik küçük harf, rakam ve alt çizgidir', () => {
  for (const id of ['Femur', 'os femoris', 'os-femoris', 'femur_', '_femur', 'fémur', '']) {
    assert.ok(hatalar((y) => (y.id = id)).length > 0, `"${id}" kabul edilmemeli`);
  }
  for (const id of ['femur', 'os_femoris', 'costa_3', 'vertebra_c3']) {
    assert.deepEqual(hatalar((y) => { y.id = id; y.model.aglar = [`${id}_sag`, `${id}_sol`]; }), [], id);
  }
});

test('onay bayrakları yalnız true ya da false olabilir', () => {
  assert.ok(hatalar((y) => (y.dogrulandi = 'true')).length > 0);
  assert.ok(hatalar((y) => (y.dogrulandi = 1)).length > 0);
  assert.ok(hatalar((y) => (y.dogrulandi = null)).length > 0);
  assert.ok(hatalar((y) => (y.kart = { kisaca: { tr: 'x' } })).length > 0, 'kartta dogrulandi zorunlu');
  assert.ok(hatalar((y) => (y.kart = { dogrulandi: 'evet' })).length > 0);
});

test('tür, sistem ve taraf yalnız izin verilen değerlerden olur', () => {
  assert.ok(hatalar((y) => (y.tur = 'kemikcik')).length > 0);
  assert.ok(hatalar((y) => (y.sistem = 'iskelet-sistemi')).length > 0);
  assert.ok(hatalar((y) => (y.taraf = 'sag')).length > 0);
});

test('şemada olmayan alan kabul edilmez', () => {
  assert.ok(hatalar((y) => (y.aciklama = 'x')).length > 0);
  assert.ok(hatalar((y) => (y.ad.de = 'Oberschenkelknochen')).length > 0);
  assert.ok(hatalar((y) => (y.kart = { dogrulandi: false, ozet: { tr: 'x' } })).length > 0);
  assert.ok(hatalar((y) => (y.kart = { dogrulandi: false, kisaca: { tr: 'x', de: 'y' } })).length > 0);
});

test('TA2 kimliği pozitif tam sayı ya da null olur', () => {
  assert.deepEqual(hatalar((y) => (y.ta2 = 1360)), []);
  assert.deepEqual(hatalar((y) => (y.ta2 = null)), []);
  assert.ok(hatalar((y) => (y.ta2 = 0)).length > 0);
  assert.ok(hatalar((y) => (y.ta2 = '1360')).length > 0);
  assert.ok(hatalar((y) => (y.ta2 = 13.6)).length > 0);
});

test('çift yapıda sağ ve sol ağ birlikte bulunur', () => {
  assert.ok(hatalar((y) => (y.model.aglar = ['femur_sag'])).length > 0);
  assert.ok(hatalar((y) => (y.model.aglar = ['femur_sol'])).length > 0);
  assert.ok(hatalar((y) => (y.model.aglar = [])).length > 0);
  assert.ok(hatalar((y) => (y.model.aglar = ['femur_sag', 'femur_sag', 'femur_sol'])).length > 0, 'yinelenen ağ');
  assert.deepEqual(hatalar((y) => { y.taraf = 'tek'; y.model.aglar = ['femur']; }), []);
  assert.deepEqual(hatalar((y) => { y.tur = 'grup'; delete y.model; }), [], 'modelsiz kayıt (grup) geçerlidir');
});

test('onaylı kart en az bir kaynak taşır', () => {
  const kart = { kisaca: { tr: 'Metin.' }, dogrulandi: true };
  assert.ok(hatalar((y) => (y.kart = kart)).length > 0, 'kaynak alanı yok');
  assert.ok(hatalar((y) => { y.kart = kart; y.kaynak = []; }).length > 0, 'kaynak listesi boş');
  assert.ok(hatalar((y) => { y.kart = kart; y.kaynak = [{ sayfa: '12' }]; }).length > 0, 'eser adı yok');
  assert.deepEqual(hatalar((y) => { y.kart = kart; y.kaynak = [{ eser: 'Kaynak', sayfa: '12' }]; }), []);
  assert.deepEqual(hatalar((y) => (y.kart = { ...kart, dogrulandi: false })), [], 'taslak kart kaynaksız olabilir');
});

test('eş anlamlılar ve hedef kitle listeleri denetlenir', () => {
  assert.deepEqual(hatalar((y) => (y.esanlam = { la: ['Femur'], tr: [], en: ['Thigh bone'] })), []);
  assert.ok(hatalar((y) => (y.esanlam = { la: [''] })).length > 0, 'boş eş anlamlı');
  assert.ok(hatalar((y) => (y.esanlam = { la: 'Femur' })).length > 0);
  assert.ok(hatalar((y) => (y.kitle = ['tip', 'tip'])).length > 0, 'yinelenen kitle');
  assert.ok(hatalar((y) => (y.kitle = ['Tıp'])).length > 0);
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
});
