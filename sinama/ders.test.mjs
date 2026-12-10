// @ts-check
// Dersin aşama turu (site/js/ders.js).
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DOGRU_PUANI, SECENEK_SAYISI, cevapla, dersBitti, dersOzeti, dersPlani, dersTuru, gecerliAdim, geri, harfDene, ileri,
  sadeHarf, secenekler, siradakiHarf, sureYaz, yazimHucreleri,
} from '../site/js/ders.js';
import { tohumluRastgele } from '../site/js/yol.js';

const YAPILAR = ['a', 'b', 'c', 'd', 'e', 'f'];
const HAVUZ = [...YAPILAR, 'g', 'h', 'i'];

/** @param {import('../site/js/ders.js').Adim[]} adimlar */
const tipler = (adimlar) => adimlar.map((a) => a.tip);

test('dersPlani: Keşfet önce her yapıyı sırayla tanıtır, sonra her yapıyı bir kez sorar (gösterme ve tanıma)', () => {
  const p = dersPlani(YAPILAR, 0, { rastgele: tohumluRastgele('k'), havuz: HAVUZ });
  assert.deepEqual(p.slice(0, 6).map((a) => [a.tip, a.yapiId]), YAPILAR.map((y) => ['tanit', y]));
  const sorular = p.slice(6);
  assert.deepEqual(sorular.map((a) => a.yapiId).sort(), YAPILAR);
  assert.deepEqual(tipler(sorular), ['goster', 'tani', 'goster', 'tani', 'goster', 'tani']);
  for (const a of sorular.filter((x) => x.tip === 'tani')) {
    assert.equal(a.secenekler?.length, SECENEK_SAYISI);
    assert.ok(a.secenekler?.includes(a.yapiId));
    assert.equal(new Set(a.secenekler).size, SECENEK_SAYISI);
  }
});

test('dersPlani: Alıştır kısa tekrar, sonra her yapı için yazma ve gösterme; Ustalaş tanıtmasız, açı ve ezber', () => {
  const a = dersPlani(YAPILAR, 1, { rastgele: Math.random });
  assert.equal(a.filter((x) => x.tip === 'tanit').length, 6);
  assert.equal(a.filter((x) => x.tip === 'yaz').length, 6);
  assert.equal(a.filter((x) => x.tip === 'goster').length, 6);
  const sorular = a.slice(6);
  for (let i = 1; i < sorular.length; i++) assert.notEqual(sorular[i].yapiId, sorular[i - 1].yapiId, 'aynı yapı art arda');
  const u = dersPlani(YAPILAR, 2, { rastgele: tohumluRastgele('u') });
  assert.equal(u.length, 12);
  assert.ok(u.every((x) => (x.tip === 'goster' && x.aci) || (x.tip === 'yaz' && x.ezber)));
});

test('secenekler: tek yapılık havuzda yalnız doğrusu kalır', () => {
  assert.deepEqual(secenekler('a', ['a'], Math.random), ['a']);
});

test('tur: tanıtmada ileri ve geri; soru cevaplanmadan geçilmez; yanlış soru sona bir kez eklenir', () => {
  const adimlar = [
    { tip: 'tanit', yapiId: 'a', sonuc: null }, { tip: 'tanit', yapiId: 'b', sonuc: null },
    { tip: 'goster', yapiId: 'a', sonuc: null }, { tip: 'goster', yapiId: 'b', sonuc: null },
  ];
  let t = dersTuru({ unite: 'u', ders: 'u/1', asama: 0, adimlar: /** @type {any} */ (adimlar), basla: 0 });
  assert.equal(geri(t).sira, 0);
  t = ileri(t);
  assert.equal(geri(t).sira, 0);
  t = ileri(t);
  assert.equal(gecerliAdim(t)?.tip, 'goster');
  assert.equal(geri(t).sira, 2, 'sorudan tanıtmaya dönülmez');
  assert.equal(ileri(t).sira, 2, 'cevapsız soru geçilmez');
  t = ileri(cevapla(t, true));
  assert.equal(t.seri, 1);
  t = cevapla(t, false);
  assert.equal(cevapla(t, true), t, 'aynı soru ikinci kez cevaplanamaz');
  assert.equal(t.adimlar.length, 5);
  assert.equal(t.seri, 0);
  t = ileri(t);
  assert.equal(gecerliAdim(t)?.tekrar, true);
  t = ileri(cevapla(t, false));
  assert.equal(t.adimlar.length, 5, 'yeniden sorulan bir daha eklenmez');
  assert.ok(dersBitti(t));
  const o = dersOzeti(t);
  assert.deepEqual([o.soru, o.dogru, o.dogruluk, o.puan, o.yanlislar], [2, 1, 0.5, DOGRU_PUANI, ['b']]);
});

test('tur: yeniden sorulan doğru cevap puan ve oran getirmez, seriyi sürdürür', () => {
  let t = dersTuru({ unite: 'u', ders: 'u/1', asama: 0, adimlar: [{ tip: 'goster', yapiId: 'a', sonuc: null }], basla: 0 });
  t = ileri(cevapla(t, false));
  t = ileri(cevapla(t, true));
  const o = dersOzeti(t);
  assert.deepEqual([o.dogru, o.puan, t.seri, t.enUzunSeri], [0, 0, 1, 1]);
});

test('harfDene: harf ve eş anlamlı izlenir; yanlış harf geri çevrilir; boşluk yok sayılır', () => {
  const adlar = ['Os femoris', 'Femur'];
  let d = { yazilan: '', hedef: 0 };
  assert.equal(harfDene(adlar, d, ' '), null);
  const y = harfDene(adlar, d, 'x');
  assert.equal(y?.kabul, false);
  let r = harfDene(adlar, d, 'f');
  assert.deepEqual(r, { kabul: true, yazilan: 'f', hedef: 1, bitti: false });
  d = { yazilan: 'femu', hedef: 1 };
  r = harfDene(adlar, d, 'R');
  assert.equal(r?.bitti, true);
  d = { yazilan: '', hedef: 0 };
  for (const c of 'OS FEMORİS') { const s = harfDene(adlar, d, c); if (s) d = s; }
  assert.equal(harfDene(adlar, { yazilan: 'osfemori', hedef: 0 }, 's')?.bitti, true);
  assert.equal(sadeHarf('Ş'), 's');
  assert.equal(siradakiHarf('Os femoris', 'os'), 'f');
});

test('yazimHucreleri: ilk harf soluk, yazılanlar görünür, ayırıcılar kalır; ezberde ilk harf yok', () => {
  const h = yazimHucreleri('Os femoris', 'o');
  assert.deepEqual(h.slice(0, 4).map((x) => x.durum), ['yazildi', 'bos', 'ayirici', 'bos']);
  assert.equal(yazimHucreleri('Os femoris', '')[0].durum, 'ilk');
  assert.equal(yazimHucreleri('Os femoris', '', { ezber: true })[0].durum, 'bos');
  assert.equal(sureYaz(224000), '3:44');
});
