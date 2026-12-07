// @ts-check
// Görüntüleme ekranının saf mantığı (site/js/goruntu.js), adresleri ve metinleri.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { adresCoz, adresKur } from '../site/js/adres.js';
import {
  dilimAl, dilimBoya, dilimEtiketleri, duzlemOlcusu, griTablosu, huTablosu, merkezDilimi, quizSorulari, rgb, tohumlu, uygunDuzlemler, voksel, yapiEtiketleri,
} from '../site/js/goruntu.js';
import { GORUNTU_METINLERI } from '../site/js/goruntu-dil.js';

const kok = new URL('..', import.meta.url);
const dosya = JSON.parse(readFileSync(new URL('site/veri/goruntuleme.json', kok), 'utf8'));

test('HU kodlaması kırılma noktalarında doğru ve tekdüze artar', () => {
  const hu = huTablosu([[0, -1000], [80, -200], [230, 300], [255, 1800]]);
  assert.equal(hu[0], -1000);
  assert.equal(hu[80], -200);
  assert.equal(hu[230], 300);
  assert.equal(hu[255], 1800);
  assert.ok(Math.abs(hu[155] - 50) < 1e-3);
  for (let k = 1; k < 256; k++) assert.ok(hu[k] > hu[k - 1]);
});

test('pencere tablosu altını 0, üstünü 255 yapar', () => {
  const hu = huTablosu([[0, -1000], [255, 1550]]);
  const g = griTablosu(hu, { ad: 'x', merkez: 40, genislik: 400 });
  assert.equal(g[0], 0);
  assert.equal(g[255], 255);
  const orta = hu.findIndex((x) => x >= 40);
  assert.ok(Math.abs(g[orta] - 128) <= 2);
});

test('düzlemler ve voksel dizini birbiriyle tutarlı', () => {
  /** @type {[number, number, number]} */
  const boyut = [4, 3, 2];
  const hacim = Uint8Array.from({ length: 24 }, (_, i) => i);
  assert.deepEqual(duzlemOlcusu(boyut, 'aksiyel'), { en: 4, boy: 3, dilim: 2 });
  assert.deepEqual(duzlemOlcusu(boyut, 'koronal'), { en: 4, boy: 2, dilim: 3 });
  assert.deepEqual(duzlemOlcusu(boyut, 'sagital'), { en: 3, boy: 2, dilim: 4 });
  for (const d of /** @type {const} */ (['aksiyel', 'koronal', 'sagital'])) {
    const { en, boy, dilim } = duzlemOlcusu(boyut, d);
    for (let n = 0; n < dilim; n++) {
      const s = dilimAl(hacim, boyut, d, n);
      for (let v = 0; v < boy; v++) for (let u = 0; u < en; u++) assert.equal(s[v * en + u], hacim[voksel(boyut, d, n, u, v)]);
    }
  }
});

test('dilim boyama: seçili etiketin sınırı tam renkle çizilir, öbürleri soluk', () => {
  const en = 5;
  const boy = 5;
  const kod = new Uint8Array(25).fill(100);
  const etiket = new Uint8Array(25);
  for (let v = 1; v < 4; v++) for (let u = 1; u < 4; u++) etiket[v * 5 + u] = 1;
  etiket[0] = 2;
  const gri = Uint8Array.from({ length: 256 }, (_, i) => i);
  const renkler = Array(256).fill(null);
  renkler[1] = rgb('#ff0000');
  renkler[2] = rgb('#00ff00');
  const cikti = new Uint8ClampedArray(100);
  dilimBoya({ kod, etiket, en, boy, gri, renkler, saydamlik: 0.5, secili: 1 }, cikti);
  assert.deepEqual([...cikti.slice(6 * 4, 6 * 4 + 3)], [255, 0, 0]); // sınır pikseli
  assert.ok(cikti[12 * 4] > 100 && cikti[12 * 4] < 255); // iç piksel karışık
  assert.ok(cikti[1] < 120); // seçili olmayan etiket soluk (yeşil az)
  assert.equal(cikti[24 * 4 + 3], 255);
});

test('kalın kesitli sette yalnız çekim düzlemi uygun sayılır', () => {
  assert.deepEqual(uygunDuzlemler({ aralik: [1.5, 1.5, 1.5] }), ['aksiyel', 'koronal', 'sagital']);
  assert.deepEqual(uygunDuzlemler({ aralik: [4.4, 0.55, 0.55] }), ['sagital']);
});

test('dilimdeki etiketler çoktan aza sıralanır', () => {
  assert.deepEqual(dilimEtiketleri(Uint8Array.from([0, 3, 3, 1, 3, 1, 2])), [{ no: 3, piksel: 3 }, { no: 1, piksel: 2 }, { no: 2, piksel: 1 }]);
});

test('adres: görüntüleme ekranı, set, yapı, taraf ve quiz', () => {
  assert.deepEqual(adresCoz('#/goruntu'), { kip: 'goruntu', set: null, yapi: null, quiz: false });
  assert.deepEqual(adresCoz('#/goruntu/bt-karin-pelvis/ren/sol'), { kip: 'goruntu', set: 'bt-karin-pelvis', yapi: { id: 'ren', taraf: 'sol' }, quiz: false });
  assert.deepEqual(adresCoz('#/goruntu/bt-karin-pelvis/quiz'), { kip: 'goruntu', set: 'bt-karin-pelvis', yapi: null, quiz: true });
  assert.deepEqual(adresCoz('#/goruntu/-/hepar'), { kip: 'goruntu', set: '-', yapi: { id: 'hepar', taraf: null }, quiz: false });
  for (const h of ['#/goruntu', '#/goruntu/bt-karin-pelvis', '#/goruntu/bt-karin-pelvis/ren/sag', '#/goruntu/bt-karin-pelvis/quiz']) {
    assert.equal(adresKur(adresCoz(h)), h);
  }
});

test('görüntüleme metinlerinin iki dilde aynı anahtarları var ve kodda kullanılan her anahtar tanımlı', () => {
  assert.deepEqual(Object.keys(GORUNTU_METINLERI.tr).sort(), Object.keys(GORUNTU_METINLERI.en).sort());
  const kod = readFileSync(new URL('site/js/goruntu-arayuz.js', kok), 'utf8');
  const kullanilan = new Set([...kod.matchAll(/\bm\('([a-zA-Z]+)'/g)].map((x) => x[1]));
  for (const k of kullanilan) assert.ok(k in GORUNTU_METINLERI.tr, `tanımsız anahtar: ${k}`);
  for (const p of ['yumusak', 'akciger', 'kemik', 'karaciger', 'aksiyel', 'koronal', 'sagital', 'gezin', 'quiz', 'sag', 'sol']) assert.ok(p in GORUNTU_METINLERI.tr, p);
});

test('veri: her setin etiket hacmi ve etiketleri tutarlı; quiz on soru kurabilir', () => {
  for (const set of dosya.setler) {
    const etiket = gunzipSync(readFileSync(new URL(`site/goruntuleme/${set.dosyalar.etiket.dosya}`, kok)));
    const [nx, ny, nz] = set.boyut;
    assert.equal(etiket.length, nx * ny * nz);
    const sayim = new Uint32Array(256);
    for (const x of etiket) sayim[x]++;
    for (const e of set.etiketler) {
      assert.equal(sayim[e.no], e.voksel, `${set.ad} ${e.sinif}`);
      const [x, y, z] = e.merkez;
      assert.ok(x < nx && y < ny && z < nz);
      assert.equal(merkezDilimi(e, 'aksiyel'), z);
    }
    const sorular = quizSorulari(set, { sayi: 10, rastgele: tohumlu(7), etiketDilimi: (d, n) => dilimAl(etiket, set.boyut, d, n) });
    const yapiSayisi = new Set(set.etiketler.map((/** @type {any} */ e) => e.yapi)).size;
    assert.equal(sorular.length, Math.min(10, yapiSayisi), set.ad);
    for (const s of sorular) assert.ok(uygunDuzlemler(set).includes(s.duzlem));
    for (const s of sorular) {
      assert.equal(s.secenekler.length, 4);
      assert.ok(s.secenekler.includes(s.etiket));
      assert.equal(new Set(s.secenekler.map((/** @type {any} */ e) => e.yapi)).size, 4, 'aynı yapı iki seçenekte olmaz');
    }
  }
});

test('karın BT setinde organların yönü: karaciğer hastanın sağında (ekranda solda), mesane altta', () => {
  const set = dosya.setler.find((/** @type {any} */ s) => s.ad === 'bt-karin-pelvis');
  const e = (/** @type {string} */ sinif) => set.etiketler.find((/** @type {any} */ x) => x.sinif === sinif);
  assert.ok(e('liver').merkez[0] < e('spleen').merkez[0]);
  assert.ok(e('liver').merkez[2] < e('urinary_bladder').merkez[2]);
  assert.ok(e('aorta').merkez[1] < e('vertebrae_L3').merkez[1], 'aorta omurun önünde');
  assert.equal(e('kidney_left').taraf, 'sol');
  assert.ok(e('kidney_left').merkez[0] > e('kidney_right').merkez[0]);
  assert.equal(yapiEtiketleri(dosya, 'ren', 'sol')[0].etiket.sinif, 'kidney_left');
  assert.equal(yapiEtiketleri(dosya, 'vena_splenica')[0].etiket.sinif, 'portal_vein_and_splenic_vein');
});
