// @ts-check
// Görüntüleme ekranının saf mantığı (site/js/goruntu.js), adresleri ve metinleri.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { adresCoz, adresKur } from '../site/js/adres.js';
import {
  blokSirasi, blokYerlestir, bloklar, dilimAl, dilimBoya, dilimEtiketleri, duzlemOlcusu, enGenisDilim, etiketBoya, goruntuAgirligi, griTablosu, huTablosu, merkezDilimi, quizSorulari, rgb, sorulabilir, tohumlu, tumdenGecis, uygunDuzlemler, voksel, yapiEtiketleri,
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
  assert.deepEqual(adresCoz('#/goruntu/mr-karin/voksel'), { kip: 'goruntu', set: 'mr-karin', yapi: null, quiz: false, voksel: true });
  for (const h of ['#/goruntu', '#/goruntu/bt-karin-pelvis', '#/goruntu/bt-karin-pelvis/ren/sag', '#/goruntu/bt-karin-pelvis/quiz', '#/goruntu/bt-karin-pelvis/voksel']) {
    assert.equal(adresKur(adresCoz(h)), h);
  }
});

test('görüntüleme metinlerinin iki dilde aynı anahtarları var ve kodda kullanılan her anahtar tanımlı', () => {
  assert.deepEqual(Object.keys(GORUNTU_METINLERI.tr).sort(), Object.keys(GORUNTU_METINLERI.en).sort());
  const kod = ['goruntu-arayuz.js', 'goruntu-voksel.js'].map((d) => readFileSync(new URL(`site/js/${d}`, kok), 'utf8')).join('\n');
  const kullanilan = new Set([...kod.matchAll(/\bm\('([a-zA-Z]+)'/g)].map((x) => x[1]));
  for (const k of kullanilan) assert.ok(k in GORUNTU_METINLERI.tr, `tanımsız anahtar: ${k}`);
  for (const p of ['yumusak', 'akciger', 'kemik', 'aksiyel', 'koronal', 'sagital', 'gezin', 'quiz', 'sag', 'sol']) assert.ok(p in GORUNTU_METINLERI.tr, p);
});

test('veri: her setin etiket hacmi ve etiketleri tutarlı; quiz on soru kurabilir', () => {
  for (const set of dosya.setler) {
    const [nx, ny, nz] = set.boyut;
    const kod = new Uint8Array(nx * ny * nz);
    const etiket = new Uint8Array(nx * ny * nz);
    for (const b of bloklar(set)) blokYerlestir(gunzipSync(readFileSync(new URL(`site/goruntuleme/${b.dosya}`, kok))), set, b, kod, etiket);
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
    const yapiSayisi = new Set(set.etiketler.filter((/** @type {any} */ e) => sorulabilir(e)).map((/** @type {any} */ e) => e.yapi)).size;
    assert.equal(sorular.length, Math.min(10, yapiSayisi), set.ad);
    for (const s of sorular) assert.ok((set.quizDuzlemleri ?? uygunDuzlemler(set)).includes(s.duzlem), `${set.ad}: ${s.duzlem}`);
    for (const s of sorular) {
      assert.ok(sorulabilir(s.etiket), `${set.ad}: ${s.etiket.sinif} sorulmamalı`);
      assert.ok(s.secenekler.every((/** @type {any} */ e) => !e.sorulmaz), `${set.ad}: tek tek omur ya da kaburga seçenek olmamalı`);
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

test('quiz: yaklaşık ve sorulmaz etiketler soru olmaz; sorulmaz etiketler seçenek de olmaz', () => {
  /** @type {[number, number, number]} */
  const boyut = [20, 20, 6];
  const etiket = new Uint8Array(20 * 20 * 6);
  const yapilar = ['hepar', 'splen', 'ren', 'aorta', 'medulla_spinalis', 'vertebra_l1', 'costa_7', 'gaster'];
  const etiketler = yapilar.map((yapi, i) => {
    const no = i + 1;
    for (let z = 0; z < 6; z++) for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) if (Math.floor(x / 5) + 4 * Math.floor(y / 10) === i) etiket[z * 400 + y * 20 + x] = no;
    return {
      no, sinif: yapi, yapi, kategori: 'organ', renk: '#888888', merkez: [(i % 4) * 5 + 2, Math.floor(i / 4) * 10 + 5, 3], kutu: [0, 0, 0, 1, 1, 1], voksel: 300,
      ...(yapi === 'medulla_spinalis' ? { yaklasik: true, ekYapilar: ['cauda_equina'] } : {}),
      ...(yapi === 'vertebra_l1' || yapi === 'costa_7' ? { sorulmaz: true } : {}),
    };
  });
  const set = /** @type {any} */ ({ aralik: [1, 1, 1], boyut, etiketler });
  for (let tohum = 1; tohum <= 20; tohum++) {
    const sorular = quizSorulari(set, { sayi: 10, rastgele: tohumlu(tohum), enAzPiksel: 10, etiketDilimi: (d, n) => dilimAl(etiket, boyut, d, n) });
    assert.deepEqual(sorular.map((s) => s.etiket.yapi).sort(), ['aorta', 'gaster', 'hepar', 'ren', 'splen']);
    for (const s of sorular) for (const o of s.secenekler) assert.ok(!['vertebra_l1', 'costa_7'].includes(o.yapi));
  }
});

test('veri: omurilik etiketi yaklaşık ve Cauda equina\'yı da kapsar; tek tek omur ve kaburgalar sorulmaz; kaynak iki dilli', () => {
  const tumSetler = [
    ...dosya.setler,
    ...(dosya.ekSetler ?? []).map((/** @type {string} */ d) => JSON.parse(readFileSync(new URL(`site/goruntuleme/${d}`, kok), 'utf8')).set),
  ];
  for (const set of tumSetler) {
    const omurilik = set.etiketler.find((/** @type {any} */ e) => e.sinif === 'spinal_cord');
    // TotalSegmentator veri setlerinden gelen her sette omurilik vardır (yüz iskeleti KIBT'sinde yoktur).
    if (set.kaynak.ad.en.startsWith('TotalSegmentator')) assert.ok(omurilik, `${set.ad}: spinal_cord etiketi yok`);
    if (omurilik) {
      assert.equal(omurilik.yapi, 'medulla_spinalis');
      assert.deepEqual(omurilik.ekYapilar, ['cauda_equina']);
      assert.equal(omurilik.yaklasik, true);
    }
    for (const e of set.etiketler) {
      // BoneHub: parmak başına bir phalanx etiketi, Visible Human S1 / altıncı bel omuru, diskler ve OAIZIB-CM alt kıkırdakları sorulmaz
      const tek = /^(rib_(left|right)_\d+|vertebrae_(C[3-7]|T\d+|L[1-6]|S1)|phalanges_(hand|foot)_[1-5]_(left|right)|intervertebral_disc_[CTL]\d+_[CTL]\d+|(femoral|(lateral|medial)_tibial)_cartilage_(left|right))$/.test(e.sinif);
      // bütün omurga MR'ında omur ve disk düzeyleri sorulur (329. karar)
      assert.equal(e.sorulmaz === true, tek && set.ad !== 'mr-omurga', `${set.ad}: ${e.sinif}`);
    }
    for (const alan of ['ad', 'yazar', 'degisiklik']) {
      assert.ok(set.kaynak[alan].tr && set.kaynak[alan].en, `${set.ad}: kaynak.${alan}`);
      assert.doesNotMatch(set.kaynak[alan].en, /[ğışçöüĞİŞÇÖÜ]| ve ark\.|sürüm|inceleme/, `${set.ad}: kaynak.${alan}.en Türkçe kalmış`);
    }
  }
});

test('blok sırası ilk bloktan başlar, iki yana yayılır ve her bloğu bir kez verir', () => {
  assert.deepEqual(blokSirasi(5, 2), [2, 3, 1, 4, 0]);
  assert.deepEqual(blokSirasi(4, 0), [0, 1, 2, 3]);
  assert.deepEqual(blokSirasi(4, 3), [3, 2, 1, 0]);
  assert.deepEqual(blokSirasi(1, 0), [0]);
});

test('bloklar hacmi kesit sırasıyla örter; son blok kısa olabilir', () => {
  const set = { boyut: /** @type {[number, number, number]} */ ([2, 2, 5]), dosyalar: { blok: 2, bloklar: [{ dosya: 'a', bayt: 1 }, { dosya: 'b', bayt: 1 }, { dosya: 'c', bayt: 1 }] } };
  const b = bloklar(set);
  assert.deepEqual(b.map((x) => [x.z0, x.z1]), [[0, 2], [2, 4], [4, 5]]);
  const kod = new Uint8Array(20);
  const etiket = new Uint8Array(20);
  blokYerlestir(Uint8Array.from([1, 1, 1, 1, 9, 9, 9, 9]), set, b[2], kod, etiket);
  assert.deepEqual([...kod.subarray(16)], [1, 1, 1, 1]);
  assert.deepEqual([...etiket.subarray(16)], [9, 9, 9, 9]);
  assert.equal(kod[15], 0);
  assert.throws(() => blokYerlestir(new Uint8Array(3), set, b[0], kod, etiket));
});

test('renkler kapalıyken seçili yapı sarıya boyanır, üzerine gelinenin sınırı beyaz çizilir', () => {
  const en = 5;
  const boy = 5;
  const kod = new Uint8Array(25).fill(100);
  const etiket = new Uint8Array(25);
  for (const i of [6, 7, 8, 11, 12, 13, 16, 17, 18]) etiket[i] = 1;
  etiket[0] = 2;
  const gri = new Uint8Array(256).map((_, i) => i);
  const renkler = [null, /** @type {[number, number, number]} */ ([255, 0, 0]), /** @type {[number, number, number]} */ ([0, 255, 0])];
  const cikti = new Uint8ClampedArray(100);
  dilimBoya({ kod, etiket, en, boy, gri, renkler, saydamlik: 0, secili: 1, uzerinde: 2 }, cikti);
  assert.deepEqual([...cikti.slice(6 * 4, 6 * 4 + 3)], [255, 210, 63]); // seçilinin sınırı sarı
  assert.ok(cikti[12 * 4 + 2] < 100 && cikti[12 * 4] > 100); // iç piksel sarıya çalar
  assert.deepEqual([...cikti.slice(0, 3)], [255, 255, 255]); // üzerine gelinenin sınırı beyaz
  assert.deepEqual([...cikti.slice(24 * 4, 24 * 4 + 3)], [100, 100, 100]); // etiketsiz piksel gri
});

test('en geniş dilim yapının en çok piksel kapladığı kesittir', () => {
  // 3x3x3 hacim: etiket 1 z=0'da 1, z=1'de 4, z=2'de 2 piksel
  const h = new Uint8Array(27);
  h[0] = 1;
  for (const i of [9, 10, 12, 13]) h[i] = 1;
  for (const i of [18, 19]) h[i] = 1;
  const e = /** @type {any} */ ({ no: 1, merkez: [0, 0, 2], kutu: [0, 0, 0, 2, 2, 2] });
  assert.equal(enGenisDilim(h, [3, 3, 3], 'aksiyel', e), 1);
  assert.equal(enGenisDilim(h, [3, 3, 3], 'sagital', e), 0);
});

test('gerçek kesit füzyon ağırlığı, geçişi ve saydam etiket katmanı tutarlıdır', () => {
  assert.equal(goruntuAgirligi('perde', 0), 0);
  assert.equal(goruntuAgirligi('perde', 65), 0.65);
  assert.equal(goruntuAgirligi('harman', 20), 0.8);
  assert.equal(tumdenGecis('perde', 20), 100);
  assert.equal(tumdenGecis('perde', 80), 0);
  assert.equal(tumdenGecis('harman', 20), 100);
  assert.equal(tumdenGecis('harman', 80), 0);

  const cikti = new Uint8ClampedArray(36);
  const etiket = Uint8Array.from([0, 0, 0, 0, 1, 0, 0, 0, 0]);
  const renkler = [null, /** @type {[number, number, number]} */ ([200, 100, 50])];
  etiketBoya({ etiket, en: 3, boy: 3, renkler, saydamlik: 0.4, secili: 1, cizgiler: true }, cikti);
  assert.equal(cikti[3], 0); // etiketsiz piksel tamamen saydam
  assert.deepEqual([...cikti.slice(4 * 4, 4 * 4 + 4)], [200, 100, 50, 255]); // tek piksellik etiketin sınırı tam opak

  for (const set of dosya.setler) {
    if (!set.foto) continue;
    assert.deepEqual(uygunDuzlemler(set), ['aksiyel', 'koronal', 'sagital']);
    for (const resim of [set.foto, ...(set.ekGoruntuler ?? [])]) {
      const kokResim = new URL(`site/goruntuleme/${resim.klasor}`, kok);
      if (!existsSync(kokResim)) continue;
      let toplamBayt = 0;
      for (const [d, kl] of /** @type {const} */ ([['aksiyel', 'a'], ['koronal', 'k'], ['sagital', 's']])) {
        const dir = new URL(`site/goruntuleme/${resim.klasor}/${kl}`, kok);
        const dosyalar = readdirSync(dir).filter((f) => f.endsWith(`.${resim.bicim}`));
        assert.equal(dosyalar.length, duzlemOlcusu(set.boyut, d).dilim, `${set.ad} ${resim.klasor}/${kl} dilim sayısı`);
        for (const f of dosyalar) toplamBayt += statSync(new URL(`${kl}/${f}`, `${kokResim}/`)).size;
      }
      assert.equal(toplamBayt, resim.bayt, `${set.ad} ${resim.klasor}.bayt`);
    }
  }
});
