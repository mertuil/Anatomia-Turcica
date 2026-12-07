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
import { ALT_KATMAN_AYRIKSILARI, agKatmanlari, gerekenModeller, ilkDurum, katmanlariKur } from '../site/js/katman.js';
import { dizinKur, kapsananAglar, quizAdaylari, yapiAdi, yapilariBirlestir } from '../site/js/veri.js';
import { ILK_YUKLEME_SINIRI, dosyaListesi, ilkYukleme, tumDenetimler, veriOku } from '../veri-hatti/dogrula.mjs';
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
  const { toplam, dosyalar } = ilkYukleme();
  assert.ok(toplam <= ILK_YUKLEME_SINIRI, `${toplam} bayt`);
  const modeller = dosyalar.map((d) => d.ad).filter((ad) => ad.startsWith('modeller/')).sort();
  assert.deepEqual(modeller, AYAR.ilkModeller.map((ad) => `modeller/${modelDosyaAdi(ad, AYAR.ilkDuzey)}`).sort());
  assert.ok(dosyalar.some((d) => d.ad === 'veri/yapilar.json'));
  assert.ok(dosyalar.some((d) => d.ad === 'veri/adlar.json'));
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
  assert.match(yapiDosyasi.atif, /BodyParts3D - The Database Center for Life Science/);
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
  assert.equal(yapilar.length, temel.length, 'adı olmayan kayıt yok');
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
  for (const y of d.gorunur) {
    if (y.model || y.tur === 'grup') continue;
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
    assert.ok(d.kimlikten.has(y.id), `${y.id} yayın görünümünde yok`);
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

test('katmanlar: her ağ tek bir alt katmandadır; ilk açılışta yalnız ilk modeller gerekir', () => {
  const katmanlar = katmanlariKur(temel);
  assert.deepEqual(katmanlar.map((k) => k.sistem), ['iskelet', 'eklem', 'kas', 'dolasim', 'lenf', 'sinir']);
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
  // Beyin ve omurilik zarları da sinir katmanı açıldığında kapalı gelir.
  assert.deepEqual([...ilk.altKapali].sort(), ['kas/bursa', 'kas/fasya', 'sinir/zar']);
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
  assert.equal(adaylar.length, d.gorunur.filter((y) => y.tur !== 'grup').length - disarida.size);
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

    assert.throws(() => yayinKopyasi(hedef), /boş değil/, 'dolu klasörün üzerine yazılmaz');
    assert.throws(() => yayinKopyasi(site), /olamaz/);
    assert.throws(() => yayinKopyasi(kok), /olamaz/);
  } finally {
    rmSync(gecici, { recursive: true, force: true });
  }
});
