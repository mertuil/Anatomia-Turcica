// @ts-check
// Sayfa içi adresler: çözme ve kurma birbirinin tersidir; bozuk adres gezintiye düşer.
// Karşılaştırmanın iki rengi stil dosyasında ve sahnedeki malzemelerde aynıdır.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { adresCoz, adresKur } from '../site/js/adres.js';

test('adresler çözülür', () => {
  assert.deepEqual(adresCoz(''), { kip: 'gezinti', yapi: null });
  assert.deepEqual(adresCoz('#/'), { kip: 'gezinti', yapi: null });
  assert.deepEqual(adresCoz('#/quiz'), { kip: 'quiz' });
  assert.deepEqual(adresCoz('#/kaynaklar'), { kip: 'kaynaklar' });
  assert.deepEqual(adresCoz('#/yapi/femur/sag'), { kip: 'gezinti', yapi: { id: 'femur', taraf: 'sag' } });
  assert.deepEqual(adresCoz('#/yapi/sternum'), { kip: 'gezinti', yapi: { id: 'sternum', taraf: null } });
  assert.deepEqual(adresCoz('#/yapi/femur/orta'), { kip: 'gezinti', yapi: { id: 'femur', taraf: null } });
  assert.deepEqual(adresCoz('#/karsilastir/femur.sag/tibia.sol'), { kip: 'karsilastir', a: { id: 'femur', taraf: 'sag' }, b: { id: 'tibia', taraf: 'sol' } });
  assert.deepEqual(adresCoz('#/karsilastir/sternum/femur'), { kip: 'karsilastir', a: { id: 'sternum', taraf: null }, b: { id: 'femur', taraf: null } });
  assert.deepEqual(adresCoz('#/karsilastir/femur.sag'), { kip: 'karsilastir', a: { id: 'femur', taraf: 'sag' }, b: null });
});

test('tanınmayan ya da bozuk adres gezintidir', () => {
  assert.deepEqual(adresCoz('#/bilinmeyen/x'), { kip: 'gezinti', yapi: null });
  assert.deepEqual(adresCoz('#/yapi'), { kip: 'gezinti', yapi: null });
  assert.deepEqual(adresCoz('#/karsilastir'), { kip: 'gezinti', yapi: null });
  assert.deepEqual(adresCoz('#/yapi/%E0%A4%A'), { kip: 'gezinti', yapi: null }, 'çözülemeyen kodlama');
});

test('kurulan adres çözülünce aynı durum çıkar', () => {
  /** @type {import('../site/js/adres.js').AdresDurumu[]} */
  const durumlar = [
    { kip: 'gezinti', yapi: null },
    { kip: 'gezinti', yapi: { id: 'femur', taraf: 'sol' } },
    { kip: 'gezinti', yapi: { id: 'musculus_biceps_brachii', taraf: null } },
    { kip: 'karsilastir', a: { id: 'femur', taraf: 'sag' }, b: { id: 'patella', taraf: 'sag' } },
    { kip: 'karsilastir', a: { id: 'cor', taraf: null }, b: null },
    { kip: 'quiz' },
    { kip: 'kaynaklar' },
    { kip: 'sahne', sahne: { tur: 'sistem', sistem: 'kas' } },
    { kip: 'sahne', sahne: { tur: 'bolge', bolge: 'kol', cesit: 'kemik-kas', taraf: 'sag' } },
    { kip: 'sahne', sahne: { tur: 'bolge', bolge: 'on-kol', cesit: 'damar-sinir', taraf: null } },
  ];
  for (const d of durumlar) assert.deepEqual(adresCoz(adresKur(d)), d);
  assert.equal(adresKur({ kip: 'gezinti', yapi: { id: 'femur', taraf: 'sag' } }), '#/yapi/femur/sag');
  assert.equal(adresKur({ kip: 'karsilastir', a: { id: 'femur', taraf: 'sag' }, b: { id: 'tibia', taraf: null } }), '#/karsilastir/femur.sag/tibia');
  assert.equal(adresKur({ kip: 'sahne', sahne: { tur: 'sistem', sistem: 'dolasim' } }), '#/sahne/sistem/dolasim');
  assert.equal(adresKur({ kip: 'sahne', sahne: { tur: 'bolge', bolge: 'kol', cesit: 'kemik-kas', taraf: 'sag' } }), '#/sahne/bolge/kol/kemik-kas/sag');
  assert.equal(adresKur({ kip: 'sahne', sahne: { tur: 'bolge', bolge: 'bas', cesit: 'dis', taraf: null } }), '#/sahne/bolge/bas/dis');
});

test('sahne adresleri: eksik ya da bozuk parçalı adres gezintidir; tanınmayan taraf iki taraftır', () => {
  const gezinti = { kip: 'gezinti', yapi: null };
  assert.deepEqual(adresCoz('#/sahne'), gezinti);
  assert.deepEqual(adresCoz('#/sahne/sistem'), gezinti);
  assert.deepEqual(adresCoz('#/sahne/bolge/kol'), gezinti, 'çeşidi yazılmamış');
  assert.deepEqual(adresCoz('#/sahne/baska/kas'), gezinti);
  assert.deepEqual(adresCoz('#/sahne/sistem/Kas'), gezinti, 'büyük harf');
  assert.deepEqual(adresCoz('#/sahne/sistem/k%20as'), gezinti, 'boşluk');
  assert.deepEqual(adresCoz('#/sahne/bolge/kol/kemik-kas/orta'), { kip: 'sahne', sahne: { tur: 'bolge', bolge: 'kol', cesit: 'kemik-kas', taraf: null } });
  // Sahnenin var olup olmadığına adres bakmaz; bilinmeyen sahneyi ana modül gezintiye çevirir.
  assert.deepEqual(adresCoz('#/sahne/sistem/yok'), { kip: 'sahne', sahne: { tur: 'sistem', sistem: 'yok' } });
});

test('karşılaştırma renkleri stil dosyasında ve sahnede aynıdır', () => {
  const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
  const css = readFileSync(path.join(site, 'css/ana.css'), 'utf8');
  const gorunum = readFileSync(path.join(site, 'js/gorunum.js'), 'utf8');
  const cssRengi = (/** @type {string} */ ad) => css.match(new RegExp(`${ad}:\\s*#([0-9a-f]{6});`))?.[1];
  const malzemeRengi = (/** @type {string} */ ad) => gorunum.match(new RegExp(`\\b${ad}: new THREE\\.MeshStandardMaterial\\(\\{[^}]*color: 0x([0-9a-f]{6})`))?.[1];
  assert.ok(cssRengi('--renk-a'));
  assert.equal(cssRengi('--renk-a'), malzemeRengi('secili'));
  assert.equal(cssRengi('--renk-b'), malzemeRengi('ikinci'));
});
