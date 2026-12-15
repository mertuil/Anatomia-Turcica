// @ts-check
// Depodaki gerçek dosyaların sınaması: veri dosyaları, model dosyaları, sayfanın
// ayarları ve yayın kopyası. "npm run dogrula" ile aynı denetimleri çalıştırır;
// böylece "npm test" tek başına yeterlidir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AYAR, modelDosyaAdi } from '../site/js/ayar.js';
import { ara, aramaDizini } from '../site/js/arama.js';
import { isaretDizini } from '../site/js/isaret.js';
import { ALT_KATMANLAR, ALT_KATMAN_AYRIKSILARI, agKatmanlari, gerekenModeller, ilkDurum, katmanlariKur } from '../site/js/katman.js';
import { dizinKur, kapsananAglar, kartlariBagla, quizAdaylari, yapiAdi, yapilariBirlestir } from '../site/js/veri.js';
import { yapismaDizini } from '../site/js/yapisma.js';
import { durgunIceAktarmalar, iceAktarmaCoz } from '../veri-hatti/acilis.mjs';
import { ILK_YUKLEME_SINIRI, SONRADAN_INEN_KOD, SONRADAN_INEN_VERI, dosyaListesi, ilkYukleme, tumDenetimler, veriOku } from '../veri-hatti/dogrula.mjs';
import { semaDogrula } from '../veri-hatti/sema-dogrula.mjs';
import { SUZULEN_DOSYALAR, yayinKopyasi } from '../veri-hatti/yayin-verisi.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const oku = (/** @type {string} */ yol) => JSON.parse(readFileSync(path.join(kok, yol), 'utf8'));
const { temel, adDosyasi, kartDosyasi, yapilar } = veriOku();

test('veri dosyaları, modeller ve ayarlar bütün denetimlerden geçiyor', () => {
  const { hatalar } = tumDenetimler();
  assert.deepEqual(hatalar, []);
});

test('ilk açılışta inen toplam veri 5 MB sınırının altında; yalnız ilk modeller hafif düzeyde iner', () => {
  const { toplam, dosyalar, hatalar } = ilkYukleme();
  assert.deepEqual(hatalar, []);
  assert.ok(toplam <= ILK_YUKLEME_SINIRI, `${toplam} bayt`);
  const adlar = dosyalar.map((d) => d.ad);
  const modeller = adlar.filter((ad) => ad.startsWith('modeller/')).sort();
  assert.deepEqual(modeller, AYAR.ilkModeller.map((ad) => `modeller/${modelDosyaAdi(ad, AYAR.ilkDuzey)}`).sort());
  for (const ad of ['index.html', 'gorsel/simge.svg', 'css/ana.css', 'js/tema-ilk.js', 'js/ana.js', 'veri/yapilar.json', 'veri/adlar.json']) {
    assert.ok(adlar.includes(ad), ad);
  }
  assert.ok(adlar.some((ad) => ad.startsWith('kitaplik/three/')), 'three.js açılışta iner');
  // Yalnız kitaplığın kendi içinden içe aktarılan dosya (GLTFLoader'dan) da sayılır.
  assert.ok(adlar.includes('kitaplik/three/examples/jsm/utils/BufferGeometryUtils.js'));
  assert.equal(new Set(adlar).size, adlar.length, 'her dosya bir kez sayılır');
});

test('ilk açılış hesabında sonradan inen veri ve kod yok (245 ve 274)', () => {
  const adlar = new Set(ilkYukleme().dosyalar.map((d) => d.ad));
  for (const ad of [...SONRADAN_INEN_VERI, ...SONRADAN_INEN_KOD]) assert.equal(adlar.has(ad), false, ad);
  for (const ad of adlar) assert.equal(ad.startsWith(AYAR.goruntu.taban), false, ad);
});

test('ilk açılış hesabı: durağan içe aktarmalar ve içe aktarma haritası', () => {
  const kaynak = [
    "import { a } from './a.js';",
    "import * as b from 'three';",
    "export { c } from '../c.js';",
    "import './yan.js';",
    'import {',
    '  d,',
    "} from 'three/addons/d.js';",
    "const e = await import('./e.js');",
    "// import { f } from './f.js';",
    "/** @param {import('./g.js').G} g */",
    'export const h = 1;',
  ].join('\n');
  assert.deepEqual(durgunIceAktarmalar(kaynak).sort(), ['../c.js', './a.js', './yan.js', 'three', 'three/addons/d.js'].sort());
  // Küçültülmüş kitaplıkta bildirimler aynı satırdadır.
  const kucuk = 'import{a as b}from"three";import{c}from"../utils/c.js";const d=1;export{d};export{e}from"./e.js";import"./f.js";const g=()=>import("./h.js")';
  assert.deepEqual(durgunIceAktarmalar(kucuk).sort(), ['../utils/c.js', './e.js', './f.js', 'three'].sort());
  const harita = { three: './kitaplik/three/build/three.module.js', 'three/addons/': './kitaplik/three/examples/jsm/', 'three/addons/x/': './baska/' };
  assert.equal(iceAktarmaCoz('./b.js', 'js/a.js', harita), 'js/b.js');
  assert.equal(iceAktarmaCoz('../c.js', 'js/a.js', harita), 'c.js');
  assert.equal(iceAktarmaCoz('three', 'js/a.js', harita), 'kitaplik/three/build/three.module.js');
  assert.equal(iceAktarmaCoz('three/addons/d.js', 'js/a.js', harita), 'kitaplik/three/examples/jsm/d.js');
  assert.equal(iceAktarmaCoz('three/addons/x/y.js', 'js/a.js', harita), 'baska/y.js', 'en uzun önek');
  assert.equal(iceAktarmaCoz('yok', 'js/a.js', harita), null);
});

test('sonradan inen kart dosyası: kayıtlara bağlanan kartlar alan alan açılıştaki birleştirmeyle aynı', () => {
  for (const taslak of [false, true]) {
    const beklenen = dizinKur(yapilariBirlestir(temel, adDosyasi, kartDosyasi.kartlar), taslak);
    const dizin = dizinKur(yapilariBirlestir(temel, adDosyasi), taslak);
    const tablolar = kartlariBagla(dizin.gorunur, kartDosyasi, taslak);
    assert.equal(dizin.gorunur.length, beklenen.gorunur.length);
    for (let i = 0; i < dizin.gorunur.length; i++) assert.deepEqual(dizin.gorunur[i], beklenen.gorunur[i], dizin.gorunur[i].id);
    assert.deepEqual(tablolar, { kasTerimleri: kartDosyasi.kasTerimleri, sinirler: kartDosyasi.sinirler });
    const kartli = dizin.gorunur.filter((y) => y.kart);
    if (taslak) assert.equal(kartli.length, kartDosyasi.kartlar.length, 'taslak görünümünde her kart bağlanır');
    else assert.ok(kartli.every((y) => y.kart?.dogrulandi === true && !('not' in /** @type {object} */ (y.kart))), 'yayında yalnız onaylı kartlar, notsuz');
  }
});

test('her yapı ayrı seçilebilir, sağ ve sol ayrı ağdır', () => {
  const d = dizinKur(yapilar, true);
  assert.equal(d.secilebilir.length, yapilar.filter((y) => y.model).length);
  for (const y of d.secilebilir) {
    const aglar = y.model?.aglar ?? [];
    if (y.taraf === 'cift') {
      assert.deepEqual([...aglar].sort(), [`${y.id}_sag`, `${y.id}_sol`], y.id);
      assert.equal(d.agdan.get(`${y.id}_sag`)?.taraf, 'sag');
      assert.equal(d.agdan.get(`${y.id}_sol`)?.taraf, 'sol');
    } else {
      assert.deepEqual(aglar, [y.id], y.id);
      assert.equal(d.agdan.get(y.id)?.taraf, 'tek');
    }
  }
});

test('lisans sınırı dosya sınırıdır: yapı dosyasında Türkçe ad ya da kart metni yok, ad dosyasında TA2 terimi yok', () => {
  const yapiDosyasi = oku('site/veri/yapilar.json');
  assert.equal(yapiDosyasi.lisans, 'CC BY-SA 4.0');
  assert.match(yapiDosyasi.atif, /Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4\.0/);
  assert.match(yapiDosyasi.atif, /BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International/);
  for (const y of temel) {
    assert.deepEqual(Object.keys(y.ad ?? {}).filter((k) => k !== 'la' && k !== 'en'), [], `${y.id}: ad yalnız la ve en taşır`);
    assert.equal('kart' in y || 'not' in y || 'kitle' in y, false, y.id);
  }
  const ta2li = new Set(temel.filter((y) => y.ta2 != null).map((y) => y.id));
  for (const a of adDosyasi.adlar) {
    if (ta2li.has(a.id)) assert.equal('la' in a || 'en' in a || 'kalip' in a, false, `${a.id}: TA2 terimi yapı dosyasında durur`);
  }
});

test('her kaydın Latince ve İngilizce adı var; TA2 kimliği olmayan her yapının adı onaylı bir kalıpla kurulmuş', () => {
  // Adsız kayıtlar yalnız gri bağlam yüzeyleridir (KARARLAR.md, 209): kimlikleri baglam_ ile başlar,
  // ağları vardır ve birleştirilmiş kayıtlara girmez.
  const adli = new Set(yapilar.map((y) => y.id));
  const adsiz = temel.filter((y) => !adli.has(y.id));
  for (const y of adsiz) {
    assert.ok(y.id.startsWith('baglam_'), `${y.id}: adı yok`);
    assert.ok(y.model?.aglar.length, `${y.id}: bağlam kaydının ağı olmalı`);
  }
  assert.equal(yapilar.length + adsiz.length, temel.length);
  const kalipOnayi = new Map(adDosyasi.kaliplar.map((k) => [k.id, k.dogrulandi]));
  for (const y of yapilar) {
    assert.ok(y.ad.la.trim(), `${y.id}: ad.la`);
    assert.ok(y.ad.en?.trim(), `${y.id}: ad.en`);
    if (y.ta2 == null) {
      assert.ok(y.kalip, `${y.id}: TA2 kimliği yokken ad bir kalıpla kurulmuş olmalı`);
      assert.ok(y.yakinTa2, `${y.id}: en yakın TA2 terimi yazılı olmalı`);
      assert.equal(y.adYayinda, kalipOnayi.get(/** @type {string} */ (y.kalip)), y.id);
    }
  }
});

test('iskelet Latince ve İngilizce adlarıyla yayında: yayın görünümünde her iskelet yapısı seçilebilir', () => {
  const d = dizinKur(yapilar, false);
  const iskelet = temel.filter((y) => y.model?.dosya === 'iskelet');
  assert.ok(iskelet.length >= 147);
  for (const y of iskelet) {
    assert.ok(d.kimlikten.has(y.id), `${y.id} yayın görünümünde yok`);
    for (const ag of y.model?.aglar ?? []) assert.equal(d.agdan.get(ag)?.yapi.id, y.id, ag);
  }
  for (const id of ['manubrium_sterni', 'corpus_sterni', 'processus_xiphoideus']) {
    assert.deepEqual(d.kimlikten.get(id)?.model?.aglar, [id], 'sternumun üç bölümü ayrı seçilir');
    assert.equal(d.kimlikten.get(id)?.ust, 'sternum');
  }
  assert.equal(d.kimlikten.get('sternum')?.tur, 'grup');
});

test('Meninges altında üç zarın kraniyal ve spinal bölümleri ayrı kayıtlara bağlıdır', () => {
  const { kimlikten } = dizinKur(yapilar, true);
  assert.equal(kimlikten.get('leptomeninges')?.ust, 'meninges');
  for (const [zar, ust, bas, omurga] of /** @type {const} */ ([
    ['dura', 'meninges', 5371, 5382],
    ['arachnoidea', 'leptomeninges', 5391, 5403],
    ['pia', 'leptomeninges', 5406, 5410],
  ])) {
    assert.equal(kimlikten.get(zar)?.ust, ust);
    const kraniyal = kimlikten.get(`${zar}_cranialis`);
    const spinal = kimlikten.get(`${zar}_spinalis`);
    assert.deepEqual([kraniyal?.ust, kraniyal?.ta2, kraniyal?.bolge], [zar, bas, 'bas']);
    assert.deepEqual([spinal?.ust, spinal?.ta2, spinal?.altBolge], [zar, omurga, 'omurga']);
    assert.ok(kraniyal?.kart?.kisaca?.tr && spinal?.kart?.kisaca?.tr, zar);
  }
});

test('sahibinin onaylamadığı Türkçe ad yayın görünümünde görünmez; yerine Latince ad gösterilir', () => {
  const d = dizinKur(yapilar, false);
  const onayli = new Set(adDosyasi.adlar.filter((a) => a.dogrulandi === true).map((a) => a.id));
  for (const y of d.gorunur) {
    if (onayli.has(y.id)) continue;
    assert.equal(y.ad.tr, undefined, y.id);
    assert.equal(y.esanlam?.tr, undefined, y.id);
    assert.equal(yapiAdi(y, 'tr'), y.ad.la);
  }
});

test('her yapı görünen adıyla bulunur (yayın görünümünde Latince ve İngilizce, taslakta üç dilde)', () => {
  for (const taslak of [false, true]) {
    const gorunur = dizinKur(yapilar, taslak).gorunur;
    const dizin = aramaDizini(gorunur);
    for (const dil of /** @type {const} */ (['la', 'tr', 'en'])) {
      for (const y of gorunur) {
        const ad = y.ad[dil];
        if (!ad) continue;
        const sonuc = ara(dizin, ad, { dil, sinir: 5 });
        assert.ok(sonuc.some((s) => s.yapi.id === y.id), `${dil}: "${ad}" aranınca ${y.id} ilk beşte yok`);
      }
    }
  }
});

test('kaslar Latince ve İngilizce adlarıyla yayında; bölümleri ayrı modellenmiş kas bölümlerini kapsar', () => {
  const d = dizinKur(yapilar, false);
  const kaslar = temel.filter((y) => y.sistem === 'kas');
  assert.ok(kaslar.filter((y) => y.model).length >= 300);
  for (const y of kaslar) {
    assert.ok(d.kimlikten.has(y.id), `${y.id} yayın görünümünde yok`);
    assert.equal(y.model?.dosya ?? 'kas', 'kas', y.id);
    for (const ag of y.model?.aglar ?? []) assert.equal(d.agdan.get(ag)?.yapi.id, y.id, ag);
  }
  // Modeli olmayan, başlık da olmayan kayıt en az bir ağ kapsar (yoksa seçildiğinde sahnede bir şey göstermez).
  // Ağsız kayıtlar (agsiz) bunun dışındadır: kart ve ad için açılmışlardır (KARARLAR.md, 174 ve 178).
  for (const y of d.gorunur) {
    if (y.model || y.tur === 'grup' || y.agsiz) continue;
    assert.ok(kapsananAglar(y, d.cocuklar).length > 0, `${y.id}: kapsadığı ağ yok`);
  }
  const biceps = d.gorunur.find((y) => y.ad.la === 'Musculus biceps brachii');
  assert.ok(biceps && !biceps.model, 'iki başı ayrı modellenmiştir');
  assert.equal(kapsananAglar(/** @type {any} */ (biceps), d.cocuklar).length, 4, 'iki baş, sağ ve sol');
});

test('damarlar modelleriyle yayında; sağ ve sol adlı damarlar tek yapının iki yanıdır; kalp bölümlerini kapsar', () => {
  const d = dizinKur(yapilar, false);
  const damarlar = temel.filter((y) => y.sistem === 'dolasim');
  assert.ok(damarlar.filter((y) => y.tur === 'arter' && y.model).length >= 150);
  assert.ok(damarlar.filter((y) => y.tur === 'ven' && y.model).length >= 100);
  for (const y of damarlar) {
    assert.ok(d.kimlikten.has(y.id), `${y.id} yayın görünümünde yok`);
    assert.equal(y.model?.dosya ?? 'dolasim', 'dolasim', y.id);
    assert.notEqual(y.tur, 'diger', `${y.id}: türü belirlenmemiş`);
  }
  // Kaynakta "Right/Left common carotid artery" adlı iki nesne; TA2'de tek terim (4366), iki yanı ayrı ağ.
  const karotis = /** @type {any} */ (d.gorunur.find((y) => y.ta2 === 4366));
  assert.equal(karotis?.taraf, 'cift');
  const sol = kapsananAglar(karotis, d.cocuklar, 'sol');
  assert.ok(sol.length > 0 && sol.every((ag) => ag.endsWith('_sol')), sol.join(', '));
  // Cor: modeli yok, odacıklarını ve kapaklarını kapsar.
  const kalp = /** @type {any} */ (d.gorunur.find((y) => y.ta2 === 3932));
  assert.ok(kalp && !kalp.model && kalp.tur === 'organ');
  assert.ok(kapsananAglar(kalp, d.cocuklar).length >= 15);
  // TA2'nin yalnız erkekte bulunan yapı işareti (♂) addan atılır, kayıtta tutulur.
  const testis = temel.find((y) => y.ta2 === 4288);
  assert.equal(testis?.ad?.la, 'Arteria testicularis');
  assert.equal(testis?.cinsiyet, 'erkek');
});

test('lenf: düğümler ve lenfoid organlar modelleriyle yayında; timus tek, lobları sağ ve sol', () => {
  const d = dizinKur(yapilar, false);
  const lenf = temel.filter((y) => y.sistem === 'lenf');
  assert.ok(lenf.filter((y) => y.tur === 'lenf' && y.model).length >= 80);
  for (const y of lenf) {
    assert.ok(d.kimlikten.has(y.id), `${y.id} yayın görünümünde yok`);
    assert.equal(y.model?.dosya ?? 'lenf', 'lenf', y.id);
  }
  // Thymus orta hatta tek bir organdır; sağ ve sol lobu (Lobus thymi) ayrı ağdır.
  const timus = /** @type {any} */ (d.gorunur.find((y) => y.ta2 === 5152));
  assert.equal(timus?.taraf, 'tek');
  assert.equal(timus?.ust, 'organa_lymphoidea_primaria');
  assert.deepEqual(kapsananAglar(timus, d.cocuklar).sort(), ['lobus_thymi_sag', 'lobus_thymi_sol']);
});

test('sinir: beyin, omurilik ve sinirler modelleriyle yayında; özel malzemeli beyin parçaları ayrı dosyada', () => {
  const d = dizinKur(yapilar, false);
  const sinir = temel.filter((y) => y.sistem === 'sinir');
  assert.ok(sinir.filter((y) => y.tur === 'sinir' && y.model).length >= 100);
  assert.ok(sinir.filter((y) => y.model?.dosya === 'beyin').length >= 80);
  for (const y of sinir) {
    if (!y.id.startsWith('baglam_')) assert.ok(d.kimlikten.has(y.id), `${y.id} yayın görünümünde yok`);
    else assert.equal(d.kimlikten.has(y.id), false, `${y.id}: bağlam yüzeyi seçilemez`);
    assert.ok(['sinir', 'beyin'].includes(y.model?.dosya ?? 'sinir'), y.id);
    assert.notEqual(y.tur, 'diger', `${y.id}: türü belirlenmemiş`);
  }
  // Encephalon orta hatta tek bir organdır; modeli yoktur, iki model dosyasındaki parçalarını kapsar.
  const beyin = /** @type {any} */ (d.gorunur.find((y) => y.ta2 === 5415));
  assert.ok(beyin && !beyin.model && beyin.taraf === 'tek');
  const beyinAglari = kapsananAglar(beyin, d.cocuklar);
  assert.ok(beyinAglari.length >= 200);
  assert.deepEqual([...new Set(beyinAglari.map((ag) => d.agdan.get(ag)?.yapi.model?.dosya))].sort(), ['beyin', 'sinir']);
  // Gyrus cinguli: Destrieux atlasının dört bölgesi tek kayıtta, iki yanı ayrı ağ.
  const cinguli = /** @type {any} */ (d.gorunur.find((y) => y.ta2 === 5513));
  assert.equal(cinguli?.model?.dosya, 'beyin');
  assert.deepEqual(kapsananAglar(cinguli, d.cocuklar).map((ag) => ag.replace(/_(sag|sol)$/u, '')), [cinguli.id, cinguli.id]);
  // Sinir dallanan türdür: Plexus brachialis seçilince sinirleri, bir sinir seçilince yalnız kendisi gelir.
  const pleksus = /** @type {any} */ (d.gorunur.find((y) => y.ta2 === 6395));
  const medianus = /** @type {any} */ (d.gorunur.find((y) => y.ta2 === 6459));
  assert.ok(medianus?.model && kapsananAglar(pleksus, d.cocuklar, 'sag').includes(`${medianus.id}_sag`));
  assert.deepEqual(kapsananAglar(medianus, d.cocuklar, 'sag'), [`${medianus.id}_sag`]);
});

test('iç organlar ve duyu organları: yapılar modelleriyle yayında; ticari olmayan lisanslı parçalar ayrı dosyada', () => {
  const d = dizinKur(yapilar, false);
  const dosyalar = {
    solunum: ['solunum'], sindirim: ['sindirim', 'sindirim-bp3d'], urogenital: ['urogenital', 'bobrek-nc', 'genital-hra'], endokrin: ['endokrin'],
    duyu: ['duyu', 'duyu-bp3d', 'kulak-iemap'],
  };
  for (const [sistem, izinli] of Object.entries(dosyalar)) {
    const kayitlar = temel.filter((y) => y.sistem === sistem);
    assert.ok(kayitlar.filter((y) => y.model).length >= 7, sistem);
    for (const y of kayitlar) {
      assert.ok(d.kimlikten.has(y.id), `${y.id} yayın görünümünde yok`);
      if (y.model) assert.ok(izinli.includes(y.model.dosya), `${y.id}: ${y.model.dosya}`);
      assert.notEqual(y.tur, 'diger', `${y.id}: türü belirlenmemiş`);
    }
  }
  // Ticari olmayan lisanslı parçalar (54. karar): böbrek ve pelvis renalis. İç kulak artık
  // IE-Map'ten gelir (CC BY 4.0; 175. karar).
  const dosyasi = (/** @type {number} */ ta2) => temel.find((y) => y.ta2 === ta2)?.model?.dosya;
  assert.deepEqual([3358, 3384].map(dosyasi), ['bobrek-nc', 'bobrek-nc']);
  assert.deepEqual([6942, 6964, 6999, 7010].map(dosyasi), ['kulak-iemap', 'kulak-iemap', 'kulak-iemap', 'kulak-iemap']);
  assert.deepEqual(temel.filter((y) => y.model?.dosya.endsWith('-nc')).map((y) => y.ta2).sort(), [3358, 3384]);
  // Z-Anatomy'de olmayan yapılar başka açık kaynaklardan (172-174. kararlar).
  assert.deepEqual([2959, 3500, 3470, 3486, 6766].map(dosyasi), ['sindirim-bp3d', 'genital-hra', 'genital-hra', 'genital-hra', 'duyu-bp3d']);
  // Z-Anatomy'nin "Sigmoid colon" ağı rektumdur (180. karar); Colon sigmoideum ağsız kayıttır.
  assert.equal(dosyasi(2998), 'sindirim');
  assert.equal(temel.find((y) => y.ta2 === 2987)?.agsiz, true);
  assert.equal(temel.find((y) => y.ta2 === 3468)?.cinsiyet, 'kadin');
  // Bronşlar dallanan hava yollarıdır: ana bronş seçilince yalnız kendisi gelir, başlık bütün ağacı kapsar.
  const anaBrons = /** @type {any} */ (d.gorunur.find((y) => y.ta2 === 3252));
  assert.equal(anaBrons?.tur, 'hava-yolu');
  assert.deepEqual(kapsananAglar(anaBrons, d.cocuklar), [anaBrons.id]);
  const bronslar = /** @type {any} */ (d.gorunur.find((y) => y.ta2 === 3226));
  assert.ok(kapsananAglar(bronslar, d.cocuklar).length >= 25);
  // Gırtlak orta hatta tek bir organdır; kaynakta iskelet ve eklem koleksiyonlarında duran
  // kıkırdakları ve bağları onun altındadır.
  const larynx = /** @type {any} */ (d.gorunur.find((y) => y.ta2 === 3184));
  assert.equal(larynx?.taraf, 'tek');
  const girtlakAglari = kapsananAglar(larynx, d.cocuklar);
  assert.ok(girtlakAglari.includes('cartilago_thyreoidea') && girtlakAglari.includes('ligamentum_cricothyreoideum_medianum'));
  // Kaynakta yerinden başka bir başlığın altında duran parçalar TA2'deki yerinde.
  const ust = (/** @type {number} */ ta2) => temel.find((y) => y.ta2 === ta2)?.ust;
  assert.equal(ust(2976), 'intestinum_crassum');
  assert.equal(ust(2781), 'palatum_molle');
  assert.equal(ust(3384), 'ren');
  assert.equal(ust(3322), 'systema_respiratorium');
  // Kaynakta yalnız erkek genital organları vardır; başlığı TA2'deki ♂ işaretini taşır.
  assert.equal(temel.find((y) => y.ta2 === 3574)?.cinsiyet, 'erkek');
  // Göz küresinin ön ve arka segmenti kaynakta bölge hacmidir; ağları alınmaz, kayıtları
  // modelsizdir ve alt yapılarını kapsar.
  for (const [ta2, alt] of /** @type {const} */ ([[6790, 'camera_anterior_bulbi_oculi_sag'], [6806, 'corpus_vitreum_sag']])) {
    const segment = /** @type {any} */ (d.gorunur.find((y) => y.ta2 === ta2));
    assert.equal(segment?.model, undefined, `${ta2}: kendi ağı yok`);
    assert.ok(kapsananAglar(segment, d.cocuklar).includes(alt), `${ta2}: ${alt} ağını kapsar`);
  }
});

test('katmanlar: her ağ tek bir alt katmandadır; ilk açılışta yalnız ilk modeller gerekir', () => {
  const katmanlar = katmanlariKur(temel);
  assert.deepEqual(katmanlar.map((k) => k.sistem), ['iskelet', 'eklem', 'kas', 'dolasim', 'lenf', 'sinir', 'solunum', 'sindirim', 'urogenital', 'endokrin', 'duyu']);
  // İç organlar ve duyu organları: alt katmanlar tür ya da kaynak ağaçtaki bölümle (göz, kulak) ayrılır.
  const altlari = (/** @type {string} */ s) => katmanlar.find((k) => k.sistem === s)?.altlar.map((a) => a.id);
  assert.deepEqual(altlari('solunum'), ['solunum/organ', 'solunum/kikirdak', 'solunum/plevra']);
  assert.deepEqual(altlari('sindirim'), ['sindirim/kanal', 'sindirim/bez', 'sindirim/segment', 'sindirim/periton']);
  // Karaciğer segmentleri ayrı alt katmandadır; açılınca karaciğerin bütün ağının yerini alır.
  const segmentler = katmanlar.find((k) => k.sistem === 'sindirim')?.altlar.find((a) => a.id === 'sindirim/segment');
  assert.equal(segmentler?.aglar.length, 8);
  assert.deepEqual(segmentler?.yerine, ['hepar']);
  assert.ok(katmanlar.find((k) => k.sistem === 'sindirim')?.altlar.find((a) => a.id === 'sindirim/bez')?.aglar.includes('hepar'));
  assert.deepEqual(altlari('urogenital'), ['urogenital/idrar', 'urogenital/genital', 'urogenital/kadin']);
  // Kadın iç genital organları başka bir bedenden gelir: kapalı başlar, açılınca erkek organlarının yerini alır (173. karar).
  const kadin = katmanlar.find((k) => k.sistem === 'urogenital')?.altlar.find((a) => a.id === 'urogenital/kadin');
  assert.equal(kadin?.varsayilan, false);
  assert.deepEqual([...(kadin?.modeller ?? [])], ['genital-hra']);
  assert.ok(kadin?.yerine.includes('prostata') && kadin.yerine.includes('testis_sag'));
  assert.deepEqual(altlari('endokrin'), ['endokrin/diger']);
  assert.deepEqual(altlari('duyu'), ['duyu/goz', 'duyu/kulak', 'duyu/zar-labirent']);
  const idrar = katmanlar.find((k) => k.sistem === 'urogenital')?.altlar.find((a) => a.id === 'urogenital/idrar');
  assert.deepEqual([...(idrar?.modeller ?? [])].sort(), ['bobrek-nc', 'urogenital']);
  const kulak = katmanlar.find((k) => k.sistem === 'duyu')?.altlar.find((a) => a.id === 'duyu/kulak');
  assert.deepEqual([...(kulak?.modeller ?? [])].sort(), ['duyu', 'kulak-iemap']);
  // "altinda" ve "yerine" koşullarındaki kimlikler veride var; "yerine" yapılarının ağı var.
  for (const [sistem, altlar] of Object.entries(ALT_KATMANLAR)) {
    for (const k of altlar.flatMap((a) => a.altinda ?? [])) assert.ok(temel.some((y) => y.id === k && y.sistem === sistem), `${sistem}: ${k} kaydı yok`);
    for (const k of altlar.flatMap((a) => a.yerine ?? [])) assert.ok(temel.some((y) => y.id === k && y.sistem === sistem && y.model), `${sistem}: ${k} kaydı ya da ağı yok`);
  }
  // Sinir: beyin ve omurilik (iki model dosyası), sinirler, zarlar. Zarlar beyni örter, kapalı gelir.
  const sinir = katmanlar.find((k) => k.sistem === 'sinir');
  assert.deepEqual(sinir?.altlar.map((a) => a.id), ['sinir/merkez', 'sinir/sinir', 'sinir/zar']);
  assert.deepEqual([...(sinir?.altlar.find((a) => a.id === 'sinir/merkez')?.modeller ?? [])].sort(), ['beyin', 'sinir']);
  // Lenf: lenfoid organlar (timus, dalak, tonsilla palatina) ve lenf düğümleri.
  const lenf = katmanlar.find((k) => k.sistem === 'lenf');
  assert.deepEqual(lenf?.altlar.map((a) => a.id), ['lenf/organ', 'lenf/dugum']);
  // Dolaşım: kalp (odacıklar, kapaklar), arterler, venler; pulmoner damarlar da arter ve ven alt katmanındadır.
  const dolasim = katmanlar.find((k) => k.sistem === 'dolasim');
  assert.deepEqual(dolasim?.altlar.map((a) => a.id), ['dolasim/kalp', 'dolasim/arter', 'dolasim/ven']);
  // Eklemler: kapsüller, bağlar ile zarlar, kıkırdaklar; tanımda sayılmayan türler (nucleus pulposus,
  // yağ yastığı) "diğer" alt katmanına düşer.
  const eklem = katmanlar.find((k) => k.sistem === 'eklem');
  assert.deepEqual(eklem?.altlar.map((a) => a.id), ['eklem/eklem', 'eklem/bag', 'eklem/kikirdak', 'eklem/diger']);
  const bagAglari = new Set(eklem?.altlar.find((a) => a.id === 'eklem/bag')?.aglar);
  for (const y of temel.filter((t) => t.sistem === 'eklem' && t.tur === 'zar' && t.model)) {
    for (const ag of y.model?.aglar ?? []) assert.ok(bagAglari.has(ag), `${y.id}: zar bağlarla birlikte gösterilir`);
  }
  const aglar = katmanlar.flatMap((k) => k.altlar.flatMap((a) => a.aglar));
  assert.equal(new Set(aglar).size, aglar.length, 'bir ağ iki alt katmanda olamaz');
  assert.equal(aglar.length, temel.reduce((t, y) => t + (y.model?.aglar.length ?? 0), 0));
  assert.equal(agKatmanlari(katmanlar).size, aglar.length);
  for (const k of katmanlar) {
    for (const m of k.modeller) assert.ok(m in AYAR.modelBoyutu, `${m}: boyutu ayarlarda yok`);
  }
  const ilk = ilkDurum(katmanlar, AYAR.ilkModeller);
  assert.deepEqual([...ilk.acik], ['iskelet']);
  assert.deepEqual(gerekenModeller(katmanlar, ilk).sort(), [...AYAR.ilkModeller].sort());
  // Fasyalar kasları örter, bursalar altlarında kalır: kas katmanı açıldığında ikisi kapalı gelir.
  // Beyin ve omurilik zarları, plevra, periton ve karaciğer segmentleri de kendi sistemleri
  // açıldığında kapalı gelir.
  assert.deepEqual([...ilk.altKapali].sort(), ['duyu/zar-labirent', 'kas/bursa', 'kas/fasya', 'sindirim/periton', 'sindirim/segment', 'sinir/zar', 'solunum/plevra', 'urogenital/kadin']);
  for (const [id, alt] of Object.entries(ALT_KATMAN_AYRIKSILARI)) {
    const y = temel.find((k) => k.id === id);
    assert.ok(y?.model, `${id}: ayrıksı listesindeki yapı veride yok ya da modeli yok`);
    assert.ok(katmanlar.some((k) => k.altlar.some((a) => a.id === alt)), `${id}: ${alt} diye bir alt katman yok`);
  }
});

test('quiz adayları: sahnedeki her ağ tıklanabiliyorsa başlıklar ve quiz dışı yapılar dışında her yapı aday', () => {
  const d = dizinKur(yapilar, false);
  const hepsi = new Set(d.agdan.keys());
  const disarida = new Set(AYAR.quizDisi);
  for (const id of disarida) assert.ok(d.kimlikten.get(id)?.model, `${id}: quiz dışı listesindeki yapı modelde yok`);
  const adaylar = quizAdaylari(d.gorunur, d.cocuklar, hepsi, disarida);
  // Ağsız kayıtlar sahnede gösterilemediği için aday olmaz.
  assert.equal(adaylar.length, d.gorunur.filter((y) => y.tur !== 'grup' && !y.agsiz).length - disarida.size);
  // Yalnız iskelet açıkken (ilk açılış) kaslar sorulmaz.
  const iskeletAglari = new Set(d.secilebilir.filter((y) => y.model?.dosya === 'iskelet').flatMap((y) => y.model?.aglar ?? []));
  const iskeletAdaylari = quizAdaylari(d.gorunur, d.cocuklar, iskeletAglari, disarida);
  assert.ok(iskeletAdaylari.length >= AYAR.quizSoruSayisi);
  assert.ok(iskeletAdaylari.every((y) => y.sistem === 'iskelet'));
});

test('yayın kopyası: taslaklar çıkar; öbür dosyalar site/ ile aynı', () => {
  const gecici = mkdtempSync(path.join(os.tmpdir(), 'anatomia-turcica-yayin-'));
  const hedef = path.join(gecici, 'yayin');
  try {
    const ozet = yayinKopyasi(hedef);
    assert.equal(ozet.kayit, temel.length);

    const yayin = Object.fromEntries(['yapilar', 'adlar', 'kartlar'].map((ad) => [ad, JSON.parse(readFileSync(path.join(hedef, `veri/${ad}.json`), 'utf8'))]));
    for (const ad of ['yapilar', 'adlar', 'kartlar']) {
      assert.deepEqual(semaDogrula(oku(`sema/${ad}.schema.json`), yayin[ad]), [], ad);
    }
    assert.deepEqual(yayin.yapilar.yapilar.map((/** @type {any} */ y) => y.id), temel.map((y) => y.id));
    for (const y of yayin.yapilar.yapilar) {
      if (!y.denetlendi) assert.equal('ad' in y, false, `${y.id}: denetlenmemiş ad yayına çıkmaz`);
    }
    for (const a of yayin.adlar.adlar) {
      assert.equal('not' in a, false, `${a.id}: düzenleme notu yayına çıkmaz`);
      if (a.tr !== undefined || a.esanlam?.tr) assert.equal(a.dogrulandi, true, `${a.id}: onaysız Türkçe ad yayına çıkmaz`);
    }
    for (const k of yayin.adlar.kaliplar) assert.equal(k.dogrulandi, true);
    for (const k of yayin.kartlar.kartlar) assert.equal(k.dogrulandi, true, `${k.id}: onaysız kart metni yayına çıkmaz`);

    // Yayın kopyasından kurulan sayfa, depodaki verinin yayın görünümüyle aynı yapıları gösterir.
    const yayinDizini = dizinKur(yapilariBirlestir(yayin.yapilar.yapilar, yayin.adlar, yayin.kartlar.kartlar), false);
    const depoDizini = dizinKur(yapilar, false);
    assert.deepEqual(yayinDizini.gorunur, depoDizini.gorunur);

    // Taslaklar dosyada yok: onaylanmamış her Türkçe ad yayın kopyasında aranır.
    const yayinMetni = SUZULEN_DOSYALAR.map((d) => readFileSync(path.join(hedef, d), 'utf8')).join('\n');
    for (const a of adDosyasi.adlar) {
      if (a.dogrulandi === true || !a.tr) continue;
      // Latince ya da İngilizce adla aynı yazılan Türkçe adlar (Atlas gibi) zaten yayındadır.
      const y = yapilar.find((k) => k.id === a.id);
      if (y && (y.ad.la === a.tr || y.ad.en === a.tr)) continue;
      assert.equal(yayinMetni.includes(JSON.stringify(a.tr)), false, `${a.id}: taslak Türkçe ad "${a.tr}" yayın kopyasında`);
    }
    for (const k of kartDosyasi.kartlar) {
      if (k.dogrulandi !== true) assert.equal(yayin.kartlar.kartlar.some((/** @type {any} */ y) => y.id === k.id), false);
    }

    const site = path.join(kok, 'site');
    assert.deepEqual(dosyaListesi(hedef), dosyaListesi(site));
    for (const ad of dosyaListesi(site)) {
      if (SUZULEN_DOSYALAR.includes(ad)) continue;
      assert.ok(readFileSync(path.join(hedef, ad)).equals(readFileSync(path.join(site, ad))), `${ad} değişmemeli`);
    }

    // Hareket açıklıkları, yapışma alanları ve kemik işaretleri (276): yayın kopyasında taslak
    // görünümü de depodaki verinin yayın görünümüyle aynı içeriği gösterir.
    const yeni = (/** @type {string} */ ad) => JSON.parse(readFileSync(path.join(hedef, 'veri', ad), 'utf8'));
    const depo = (/** @type {string} */ ad) => oku(`site/veri/${ad}`);
    const hareket = yeni(AYAR.hareket.veri);
    const yapisma = yeni(AYAR.yapisma.veri);
    const isaret = yeni(AYAR.isaret.veri);
    for (const [ad, icerik, sema] of /** @type {const} */ ([[AYAR.hareket.veri, hareket, 'hareketler'], [AYAR.yapisma.veri, yapisma, 'yapisma'], [AYAR.isaret.veri, isaret, 'isaretler']])) {
      assert.deepEqual(semaDogrula(oku(`sema/${sema}.schema.json`), icerik), [], ad);
    }
    assert.ok(hareket.eklemler.every((/** @type {any} */ e) => e.dogrulandi === true), 'onaysız eklem yayına çıkmaz');
    assert.deepEqual(hareket.eklemler, depo(AYAR.hareket.veri).eklemler.filter((/** @type {any} */ e) => e.dogrulandi === true));
    assert.equal(yapisma.alanlar.some((/** @type {any} */ a) => a.taslak), false, 'yeri kuşkulu alan yayına çıkmaz');
    assert.deepEqual(yapismaDizini(yapisma, true).alanlar, yapismaDizini(depo(AYAR.yapisma.veri), false).alanlar);
    assert.ok(isaret.isaretler.every((/** @type {any} */ i) => i.denetlendi === true), 'denetlenmemiş işaret yayına çıkmaz');
    assert.deepEqual([...isaretDizini(isaret, true).kimlikten.keys()], [...isaretDizini(depo(AYAR.isaret.veri), false).kimlikten.keys()]);
    assert.equal(ozet.eklem, hareket.eklemler.length);
    assert.equal(ozet.yapismaAlani, yapisma.alanlar.length);
    assert.equal(ozet.isaret, isaret.isaretler.length);

    assert.throws(() => yayinKopyasi(hedef), /boş değil/, 'dolu klasörün üzerine yazılmaz');
    assert.throws(() => yayinKopyasi(site), /olamaz/);
    assert.throws(() => yayinKopyasi(kok), /olamaz/);
  } finally {
    rmSync(gecici, { recursive: true, force: true });
  }
});
