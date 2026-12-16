// @ts-check
// Baş-Boyun Anatomi Atlası kartlarının aktarımı ve sayfadaki kullanımı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { adBicimleri, atlasEslemesi, atlasKartlari, sade } from '../veri-hatti/atlas-kartlari.mjs';
import { atlasKartDizini, yayinAtlasKartlari } from '../site/js/veri.js';

const yapilar = [
  { id: 'mandibula', ad: { la: 'Mandibula' } },
  { id: 'masseter', ad: { la: 'Masseter' } },
  { id: 'venter_anterior_musculi_digastrici', ad: { la: 'Venter anterior musculi digastrici' } },
  { id: 'nervus_facialis', ad: { la: 'Nervus facialis' }, esanlam: { la: ['Nervus cranialis VII'] } },
  { id: 'dens_caninus_superior', ad: { la: 'Dens caninus' } },
];
const kural = {
  etiketler: { Konum: 'konum', Klinik: 'klinik' },
  elle: {},
  disarida: { sinus_frontalis: 'Kaydı yok' },
};
const kart = (/** @type {string} */ la, /** @type {[string, string][]} */ fields = [['Konum', 'Bir yer.']]) => ({ tr: 'Ad', la, en: 'Name', fields });

test('sade ve adBicimleri: harf, kesme ve Roma rakamı yok sayılır; TA2 kalıpları kurulur', () => {
  assert.equal(sade('Nervus  Facialis [VII]'), 'nervus facialis');
  assert.equal(sade('Musculus’s'), "musculus's");
  assert.ok(adBicimleri('Musculus masseter').includes('masseter'));
  assert.ok(adBicimleri('Nodi lymphoidei submandibulares').includes('nodi submandibulares'));
  assert.ok(adBicimleri('Musculus digastricus, venter anterior').includes('venter anterior musculi digastrici'));
});

test('atlasKartlari: atlas-data bölümünü okur, yoksa hata verir', () => {
  const html = '<script type="application/json" id="atlas-data">{"cards":{"x":{"la":"Mandibula"}}}</script>';
  assert.deepEqual(atlasKartlari(html), { x: { la: 'Mandibula' } });
  assert.throws(() => atlasKartlari('<html></html>'), /atlas-data/);
});

test('atlasEslemesi: ad, eş anlamlı, kalıp ve kimlikle eşler; dışarıdakiler tabloda kalır', () => {
  const s = atlasEslemesi({
    mandibula: kart('Mandibula'),
    masseter: kart('Musculus masseter'),
    dig: kart('Musculus digastricus, venter anterior'),
    vii: kart('Nervus cranialis VII'),
    ust_3: kart('Dens caninus superior'),
    sinus_frontalis: kart('Sinus frontalis'),
    yok: kart('Bilinmeyen yapı'),
  }, yapilar, kural);
  assert.deepEqual(s.hatalar, []);
  const yontem = Object.fromEntries(s.satirlar.map((r) => [r.atlas_kimlik, `${r.islem}:${r.yapi_id}:${r.yontem}`]));
  assert.equal(yontem.mandibula, 'al:mandibula:ad');
  assert.equal(yontem.masseter, 'al:masseter:kalip');
  assert.equal(yontem.dig, 'al:venter_anterior_musculi_digastrici:kalip');
  assert.equal(yontem.vii, 'al:nervus_facialis:esanlam');
  assert.equal(yontem.ust_3, 'al:dens_caninus_superior:kimlik');
  assert.equal(yontem.sinus_frontalis, 'disarida::');
  assert.match(s.satirlar.find((r) => r.atlas_kimlik === 'yok')?.not ?? '', /sahibine sorulacak/);
  assert.equal(s.kartlar.length, 5);
  for (const k of s.kartlar) assert.equal(k.dogrulandi, false, 'atlas kartları taslak başlar');
});

test('atlasEslemesi: etiket koda çevrilir; bilinmeyen etiket ve iki kartın bir kayda düşmesi hatadır', () => {
  const s = atlasEslemesi({ a: kart('Mandibula', [['Konum', ' Çenede. '], ['Klinik', '']]) }, yapilar, kural);
  assert.deepEqual(s.kartlar[0].bolumler, [{ tur: 'konum', tr: 'Çenede.' }]);
  assert.match(atlasEslemesi({ a: kart('Mandibula', [['Bilinmez', 'x']]) }, yapilar, kural).hatalar.join(), /Bilinmez/);
  assert.match(atlasEslemesi({ a: kart('Mandibula'), b: kart('Mandibula') }, yapilar, kural).hatalar.join(), /iki atlas kartı/);
  assert.match(atlasEslemesi({ a: kart('X') }, yapilar, { ...kural, elle: { a: { yapi: 'olmayan' } } }).hatalar.join(), /kaydı yok/);
});

test('atlasEslemesi: onay bayrağı, kaynak, ekler ve not yeniden üretimde korunur; onaylı metin varsayılan olarak korunur', () => {
  const onceki = {
    kartlar: [{
      id: 'mandibula',
      dogrulandi: true,
      kisaca: { tr: 'Denetlenmiş özet.' },
      bolumler: [{ tur: 'konum', tr: 'Denetlenmiş konum.' }],
      kaynak: [{ eser: 'Gray', sayfa: '1' }],
      ekler: [{ tur: 'klinik', tr: 'Ek.' }],
      not: 'n',
    }],
  };
  const kaynakKart = { tr: 'Ad', la: 'Mandibula', en: 'Name', kisaca: 'Ham özet.', fields: /** @type {[string, string][]} */ ([['Konum', 'Ham konum.']]) };
  const [k] = atlasEslemesi({ mandibula: kaynakKart }, yapilar, kural, onceki).kartlar;
  assert.equal(k.dogrulandi, true);
  assert.deepEqual(k.kisaca, onceki.kartlar[0].kisaca);
  assert.deepEqual(k.bolumler, onceki.kartlar[0].bolumler);
  assert.deepEqual(k.kaynak, onceki.kartlar[0].kaynak);
  assert.deepEqual(k.ekler, onceki.kartlar[0].ekler);
  assert.equal(k.not, 'n');

  const [yenilenen] = atlasEslemesi({ mandibula: kaynakKart }, yapilar, kural, onceki, { metniYenile: true }).kartlar;
  assert.equal(yenilenen.dogrulandi, true);
  assert.deepEqual(yenilenen.kisaca, { tr: 'Ham özet.' });
  assert.deepEqual(yenilenen.bolumler, [{ tur: 'konum', tr: 'Ham konum.' }]);
});

test('atlasKartDizini ve yayinAtlasKartlari: taslaklar yalnız taslak görünümünde; yayında not yok', () => {
  const dosya = /** @type {any} */ ({
    surum: 1, lisans: 'CC BY-SA 4.0', atif: 'a',
    kartlar: [
      { id: 'a', atlas: 'a', bolumler: [], dogrulandi: true, not: 'gizli' },
      { id: 'b', atlas: 'b', bolumler: [], dogrulandi: false },
    ],
  });
  assert.deepEqual([...atlasKartDizini(dosya, false).keys()], ['a']);
  assert.deepEqual([...atlasKartDizini(dosya, true).keys()], ['a', 'b']);
  const yayin = yayinAtlasKartlari(dosya);
  assert.deepEqual(yayin.kartlar.map((k) => k.id), ['a']);
  assert.equal('not' in yayin.kartlar[0], false);
  assert.equal(yayin.lisans, 'CC BY-SA 4.0');
});
