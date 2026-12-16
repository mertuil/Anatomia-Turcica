// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isaretDizini } from '../site/js/isaret.js';
import { METINLER } from '../site/js/dil.js';
import {
  SINAV_BICIMLERI,
  SINAV_BOLGELERI,
  SINAV_KONULARI,
  SINAV_SECENEK_SAYISI,
  gecerliSinavSorusu,
  sinavAdaylari,
  sinavBaslat,
  sinavBitir,
  sinavGit,
  sinavHavuzuKur,
  sinavIleri,
  sinavOzeti,
  sinavSec,
  tohumlu,
} from '../site/js/sinav.js';
import { dizinKur, kartlariBagla, klinikOzetle, yapilariBirlestir } from '../site/js/veri.js';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const oku = (/** @type {string} */ goreli) => JSON.parse(readFileSync(path.join(kok, goreli), 'utf8'));

const temel = oku('site/veri/yapilar.json').yapilar;
const adDosyasi = oku('site/veri/adlar.json');
const kartDosyasi = oku('site/veri/kartlar.json');
const isaretDosyasi = oku('site/veri/isaretler.json');
const hareketDosyasi = oku('site/veri/hareketler.json');

const dizin = dizinKur(yapilariBirlestir(temel, adDosyasi, []), false);
const tablolar = kartlariBagla(dizin.gorunur, kartDosyasi, false);
const idz = isaretDizini(isaretDosyasi, false, adDosyasi);

/** @param {string} s */
const norm = (s) => s.replace(/[İIı]/g, 'i').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();

test('sinav: Türkçe ve İngilizce dil anahtarları (bölge, konu, biçim) eksiksiz tanımlı', () => {
  for (const dil of /** @type {const} */ (['tr', 'en'])) {
    for (const b of SINAV_BOLGELERI) assert.ok(METINLER[dil][`sinav.bolge.${b}`], `${dil} sinav.bolge.${b}`);
    for (const k of SINAV_KONULARI) assert.ok(METINLER[dil][`sinav.konu.${k}`], `${dil} sinav.konu.${k}`);
    for (const bi of SINAV_BICIMLERI) {
      assert.ok(METINLER[dil][`sinav.bicim.${bi}`], `${dil} sinav.bicim.${bi}`);
      assert.ok(METINLER[dil][`sinav.bicimNot.${bi}`], `${dil} sinav.bicimNot.${bi}`);
    }
  }
});

test('sinavHavuzuKur: iki dilde de dört konu ve üç bölgeden olumlu/olumsuz 5 şıklı temiz sorular üretir', () => {
  for (const dil of /** @type {const} */ (['tr', 'en'])) {
    const havuz = sinavHavuzuKur({
      yapilar: dizin.gorunur,
      tablolar,
      isaretDizini: idz,
      hareketDosyasi,
      dil,
      taslak: false,
      rastgele: tohumlu(2026),
    });
    assert.ok(havuz.length > 400, `${dil}: beklenen zengin soru havuzu (${havuz.length})`);

    for (const konu of /** @type {const} */ (['sinir', 'hareket', 'yapisma', 'isaret'])) {
      assert.ok(havuz.some((s) => s.konu === konu), `${dil}: konu ${konu} boş`);
    }
    for (const bolge of /** @type {const} */ (['ust-ekstremite', 'alt-ekstremite', 'bas-govde'])) {
      assert.ok(sinavAdaylari(havuz, bolge, 'karma').length > 50, `${dil}: bölge ${bolge} yetersiz`);
    }
    assert.ok(havuz.some((s) => !s.olumsuz), `${dil}: olumlu soru olmalı`);
    assert.ok(havuz.some((s) => s.olumsuz && s.vurgu && s.kok.includes(s.vurgu)), `${dil}: olumsuz soru ve kök vurgusu olmalı`);

    for (const s of havuz) {
      assert.equal(s.secenekler.length, SINAV_SECENEK_SAYISI, `${s.id}: 5 seçenek olmalı`);
      assert.ok(s.dogruIndeks >= 0 && s.dogruIndeks < SINAV_SECENEK_SAYISI, `${s.id}: geçersiz doğru indeks`);
      const sadeSiklar = s.secenekler.map(norm);
      assert.ok(sadeSiklar.every(Boolean), `${s.id}: boş seçenek var`);
      assert.equal(new Set(sadeSiklar).size, SINAV_SECENEK_SAYISI, `${s.id}: seçenekler yineleniyor`);
      assert.ok(s.aciklama.trim().length > 10, `${s.id}: açıklama boş`);
      assert.ok(dizin.kimlikten.has(s.yapiId), `${s.id}: yapiId "${s.yapiId}" yayındaki dizinde yok`);
    }
  }
});

test('sinavHavuzuKur: kas-sinir çeldiricileri o kasın sinirleriyle çakışmaz ve tekil kemik işareti korunur', () => {
  const havuz = sinavHavuzuKur({
    yapilar: dizin.gorunur,
    tablolar,
    isaretDizini: idz,
    hareketDosyasi,
    dil: 'tr',
    taslak: false,
    rastgele: tohumlu(99),
  });

  const sinirTablosu = tablolar?.sinirler ?? {};
  for (const s of havuz.filter((x) => x.id.startsWith('sinir-motor:'))) {
    const kas = dizin.kimlikten.get(s.yapiId)?.kart?.kas;
    assert.ok(kas);
    const kendiSinirAdlari = new Set(kas.sinir.map((n) => norm(sinirTablosu[n.id]?.tam ?? '')));
    s.secenekler.forEach((sec, idx) => {
      if (idx !== s.dogruIndeks) {
        assert.equal(kendiSinirAdlari.has(norm(sec)), false, `${s.id}: çeldirici "${sec}" kasın kendi siniri`);
      }
    });
  }

  // Aynı normalize işaret adı tekil soruda yalnız bir kemikte geçer
  /** @type {Map<string, Set<string>>} */
  const isaretKemikleri = new Map();
  for (const [kemikId, liste] of idz.kemikten) {
    for (const i of liste) {
      if (i.degisken || i.kalip) continue;
      const k = norm(i.ad.la);
      if (!isaretKemikleri.has(k)) isaretKemikleri.set(k, new Set());
      isaretKemikleri.get(k)?.add(kemikId);
    }
  }
  for (const s of havuz.filter((x) => x.id.startsWith('isaret-kemik:'))) {
    const eslesme = s.kok.match(/^"([^"]+)"/);
    assert.ok(eslesme);
    const kemikler = isaretKemikleri.get(norm(eslesme[1]));
    assert.equal(kemikler?.size, 1, `${s.id}: "${eslesme[1]}" birden çok kemikte geçmemeli`);
  }
});

test('sinavBaslat, sinavSec ve sinavOzeti: çalışma ve deneme kiplerinin durum geçişleri ile net hesabı', () => {
  const havuz = sinavHavuzuKur({
    yapilar: dizin.gorunur,
    tablolar,
    isaretDizini: idz,
    hareketDosyasi,
    dil: 'tr',
    rastgele: tohumlu(17),
  });

  // 1. Çalışma kipi: tek cevap kilidi, cevaplamadan ilerlememe, son soruda bitiş
  let calisma = sinavBaslat(havuz, { bicim: 'calisma', konu: 'karma', sayi: 10, rastgele: tohumlu(1) });
  assert.equal(calisma.sorular.length, 10);
  assert.equal(sinavIleri(calisma).sira, 0, 'cevaplanmadan sonraki soruya geçmemeli');

  const s0 = /** @type {NonNullable<ReturnType<typeof gecerliSinavSorusu>>} */ (gecerliSinavSorusu(calisma));
  const ilk = sinavSec(calisma, s0.dogruIndeks);
  assert.equal(ilk.ilkCevap, true);
  assert.equal(ilk.dogru, true);
  calisma = ilk.tur;
  assert.equal(sinavSec(calisma, (s0.dogruIndeks + 1) % 5).ilkCevap, false, 'çalışma kipinde cevap değiştirilemez');

  calisma = sinavIleri(calisma);
  assert.equal(calisma.sira, 1);

  // Kalan 9 sorudan 4 yanlış, 5 doğru yap
  for (let i = 1; i < 10; i++) {
    const soru = /** @type {NonNullable<ReturnType<typeof gecerliSinavSorusu>>} */ (gecerliSinavSorusu(calisma));
    const secilen = i <= 4 ? (soru.dogruIndeks + 1) % 5 : soru.dogruIndeks;
    calisma = sinavSec(calisma, secilen).tur;
    calisma = sinavIleri(calisma);
  }
  assert.equal(calisma.bitti, true);
  const cOzet = sinavOzeti(calisma);
  assert.equal(cOzet.dogru, 6);
  assert.equal(cOzet.yanlis, 4);
  assert.equal(cOzet.bos, 0);
  assert.equal(cOzet.net, 5);
  assert.equal(cOzet.puan, 60);

  // 2. Deneme kipi: ileri/geri gezinme, aynı şıkka tekrar basarak boş bırakma
  let deneme = sinavBaslat(havuz, { bicim: 'deneme', bolge: 'ust-ekstremite', sayi: 10, rastgele: tohumlu(2) });
  assert.ok(deneme.sorular.every((s) => s.bolge === 'ust-ekstremite'));
  deneme = sinavSec(deneme, deneme.sorular[0].dogruIndeks).tur;
  deneme = sinavSec(deneme, deneme.sorular[0].dogruIndeks).tur;
  assert.equal(deneme.secimler[0], null, 'deneme kipinde aynı şıkka yeniden basılınca boş kalmalı');

  deneme = sinavGit(deneme, 3);
  assert.equal(deneme.sira, 3);
  deneme = sinavSec(deneme, deneme.sorular[3].dogruIndeks).tur;
  deneme = sinavGit(deneme, 5);
  deneme = sinavSec(deneme, (deneme.sorular[5].dogruIndeks + 1) % 5).tur;
  deneme = sinavBitir(deneme);

  const dOzet = sinavOzeti(deneme);
  assert.equal(dOzet.dogru, 1);
  assert.equal(dOzet.yanlis, 1);
  assert.equal(dOzet.bos, 8);
  assert.equal(dOzet.net, 0.75);
  assert.equal(dOzet.puan, 10);
});

test('sinavHavuzuKur ve sinavBaslat: hiyerarşi, seri kemik, kendini ele veren kök ve yinelemesiz yapiId güvenceleri', () => {
  const trHavuz = sinavHavuzuKur({
    yapilar: dizin.gorunur,
    tablolar,
    isaretDizini: idz,
    hareketDosyasi,
    dil: 'tr',
    rastgele: tohumlu(55),
  });
  const enHavuz = sinavHavuzuKur({
    yapilar: dizin.gorunur,
    tablolar,
    isaretDizini: idz,
    hareketDosyasi,
    dil: 'en',
    rastgele: tohumlu(55),
  });

  // 1C kök soruları kraniyal sinir veya eksik kök içeren kasları sormaz
  assert.equal(trHavuz.some((s) => s.id === 'sinir-kok:musculus_trapezius'), false);

  // 4A/4B kemik dışı türler, seri omur/kaburga/falanks genel oluşumları ve kendini ele veren kökler elenir
  const yasakKemik = new Set(['dens_molaris_primus_inferior', 'cartilago_arytenoidea', 'vertebra_l3', 'costa_6']);
  for (const s of [...trHavuz, ...enHavuz].filter((x) => x.konu === 'isaret')) {
    assert.equal(yasakKemik.has(s.yapiId), false, `${s.id}: seri/kemik-dışı kayıt (${s.yapiId}) sorulmamalı`);
    if (s.id.startsWith('isaret-kemik:')) {
      assert.equal(/caput femoris|femoral head/i.test(s.kok), false, `${s.id}: kendini ele veren kök elenmeli`);
    }
  }

  // İngilizce sayfa etiketi "p.", Türkçe "s." kullanılır
  assert.equal(enHavuz.some((s) => s.kaynak?.includes(', s. ')), false);

  // Aynı sınav turunda aynı yapiId birden çok kez sorulmaz
  const tur = sinavBaslat(trHavuz, { bicim: 'deneme', sayi: 20, rastgele: tohumlu(77) });
  const yapilar = tur.sorular.map((s) => s.yapiId);
  assert.equal(new Set(yapilar).size, yapilar.length, 'bir turda aynı yapı birden çok sorulmamalı');

  // Kısaltma noktaları (M., N., A.) cümle ortasında bölünmez
  const ozet = klinikOzetle('M. biceps brachii ve N. musculocutaneus etkilenir. İkinci cümle budur. Üçüncü cümle alınmaz.');
  assert.equal(ozet, 'M. biceps brachii ve N. musculocutaneus etkilenir. İkinci cümle budur.');

  // N. interosseus antebrachii posterior ile N. radialis r. profundus aynı hiyerarşidedir (çeldirici olarak eşleşmez)
  const radSorular = trHavuz.filter((s) => s.id === 'sinir-motor:extensor_indicis');
  assert.equal(radSorular.length, 1);
  assert.equal(radSorular[0].secenekler.some((x) => /radialis.*profund/i.test(x)), false);
});
