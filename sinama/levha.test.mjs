// @ts-check
// 2B levhaların saf mantığı (site/js/levha.js).
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import test from 'node:test';
import { adresCoz, adresKur } from '../site/js/adres.js';
import { tohumlu } from '../site/js/goruntu.js';
import {
  ARKA, EN_YAKIN, GRUP_SIRASI, INCE_TURLER, agKimlikleri, bolgeler, cizgileriKoyulastir, diskDamgala, doluHarita, doluKutu, etiketlenecekler, etiketYerlesimi,
  gorunenAlan, gorunurBolge, gorusSinirla, gorusYakinlastir, haritaKes, kenarYonleri, kimlikHaritasi, kimlikRengi, komsuSira, levhaSorulari, levhaTarafi,
  numaraYerlesimi, renkGoruntusu, siradakiGizli, sinirPikselleri, sinirUzakligi, solukBirlestir, turGrubu, yakinYapi,
} from '../site/js/levha.js';
import { LEVHA_METINLERI } from '../site/js/levha-dil.js';
import { AYAR, levhaResmiAdi } from '../site/js/ayar.js';
import { modelAtiflari } from '../site/js/kaynaklar.js';

/**
 * Satırları üstten alta verilen bir kimlik ızgarasından WebGL sırasında (alttan üste) RGBA üretir.
 * @param {number[][]} izgara
 */
function rgbaYap(izgara) {
  const boy = izgara.length;
  const en = izgara[0].length;
  const rgba = new Uint8Array(en * boy * 4);
  izgara.forEach((satir, y) => satir.forEach((k, x) => {
    const i = ((boy - 1 - y) * en + x) * 4;
    if (k === ARKA) return;
    const [r, g, b] = kimlikRengi(k);
    rgba.set([r, g, b, 255], i);
  }));
  return { rgba, en, boy };
}

/** @param {number} en @param {number} boy @param {(x: number, y: number) => number} f */
function izgaraYap(en, boy, f) {
  return Array.from({ length: boy }, (_, y) => Array.from({ length: en }, (_, x) => f(x, y)));
}

test('kimlik rengi ve kimlik haritası birbirini çözer, satırlar ters çevrilir', () => {
  const izgara = [[0, 1, 2], [300, 0, 65535]];
  const { rgba, en, boy } = rgbaYap(izgara);
  const harita = kimlikHaritasi(rgba, en, boy);
  assert.deepEqual([...harita], izgara.flat());
  assert.deepEqual(kimlikRengi(300), [44, 1, 0]);
});

test('saydam piksel rengi ne olursa olsun arka plandır', () => {
  const rgba = new Uint8Array([5, 0, 0, 0, 5, 0, 0, 255]);
  assert.deepEqual([...kimlikHaritasi(rgba, 2, 1)], [ARKA, 5]);
});

test('karenin çapası ortasında, derinliği sınıra uzaklığıdır', () => {
  const en = 9;
  const boy = 9;
  const izgara = izgaraYap(en, boy, (x, y) => (x >= 1 && x <= 7 && y >= 1 && y <= 7 ? 4 : ARKA));
  const harita = kimlikHaritasi(rgbaYap(izgara).rgba, en, boy);
  const b = bolgeler(harita, sinirUzakligi(harita, en, boy), en, boy).get(4);
  assert.ok(b);
  assert.equal(b.piksel, 49);
  assert.deepEqual(b.kutu, [1, 1, 7, 7]);
  assert.deepEqual(b.capa, [4, 4]);
  assert.equal(b.derinlik, 4);
});

test('komşu iki yapının ortak kenarı ikisinin de sınırıdır', () => {
  const en = 12;
  const boy = 5;
  const izgara = izgaraYap(en, boy, (x) => (x < 6 ? 1 : 2));
  const harita = kimlikHaritasi(rgbaYap(izgara).rgba, en, boy);
  const s = sinirPikselleri(harita, en, boy);
  assert.equal(s[2 * en + 5], 1);
  assert.equal(s[2 * en + 6], 1);
  assert.equal(s[2 * en + 3], 0);
  const b = bolgeler(harita, sinirUzakligi(harita, en, boy), en, boy);
  // Görüntünün kenarı da sınırdır: 5 piksel boyunda bir şeridin en derin yeri ortasıdır.
  assert.equal(b.get(1)?.capa[1], 2);
  assert.equal(b.get(2)?.capa[1], 2);
  assert.ok((b.get(1)?.capa[0] ?? 0) < 6);
  assert.ok((b.get(2)?.capa[0] ?? 0) >= 6);
});

test('L biçimli bölgenin çapası kalın kolundadır', () => {
  const en = 30;
  const boy = 30;
  // Kalın dikey kol (x 2-13) ve ince yatay kol (y 25-27).
  const izgara = izgaraYap(en, boy, (x, y) => ((x >= 2 && x <= 13 && y >= 2 && y <= 27) || (y >= 25 && y <= 27 && x <= 27) ? 7 : ARKA));
  const harita = kimlikHaritasi(rgbaYap(izgara).rgba, en, boy);
  const b = bolgeler(harita, sinirUzakligi(harita, en, boy), en, boy).get(7);
  assert.ok(b);
  assert.ok(b.capa[0] >= 6 && b.capa[0] <= 9, `çapa ${b.capa}`);
  assert.ok(b.derinlik >= 5);
});

test('işaret diskleri yalnız zemine basılır; çakışan piksel en yakın noktanın olur', () => {
  const en = 20;
  const boy = 10;
  const harita = new Uint16Array(en * boy).fill(5);
  for (let y = 0; y < boy; y++) harita[y * en + 19] = ARKA;
  harita[4 * en + 1] = 7;
  const zemin = new Set([5]);
  diskDamgala(harita, en, boy, [
    { kimlik: 1, x: 3.5, y: 4.5, zemin },
    { kimlik: 2, x: 8.5, y: 4.5, zemin },
    { kimlik: 3, x: 17.5, y: 4.5, zemin },
  ], 3);
  const at = (/** @type {number} */ x, /** @type {number} */ y) => harita[y * en + x];
  assert.equal(at(3, 4), 1);
  assert.equal(at(8, 4), 2);
  assert.equal(at(5, 4), 1, '1. noktaya 2, 2. noktaya 3 piksel');
  assert.equal(at(6, 4), 2, '1. noktaya 3, 2. noktaya 2 piksel');
  assert.equal(at(1, 4), 7, 'başka yapının pikseli zemin değil');
  assert.equal(at(19, 4), ARKA, 'arka plana disk basılmaz');
  assert.equal(at(13, 4), 5, 'yarıçapın dışı');
  assert.equal(at(3, 0), 5, 'yarıçapın dışı (yukarı)');
  assert.equal(at(3, 2), 1, 'yarıçapın içi (yukarı)');
});

test('görünür bölge eşiği piksel ve derinliğe bakar', () => {
  const b = { kimlik: 1, piksel: 500, kutu: /** @type {[number, number, number, number]} */ ([0, 0, 1, 1]), capa: /** @type {[number, number]} */ ([0, 0]), derinlik: 3 };
  assert.equal(gorunurBolge(b, { enAzPiksel: 400, enAzDerinlik: 2 }), true);
  assert.equal(gorunurBolge(b, { enAzPiksel: 600, enAzDerinlik: 2 }), false);
  assert.equal(gorunurBolge(b, { enAzPiksel: 400, enAzDerinlik: 4 }), false);
});

test('etiketler yanlara ayrılır, sıralanır ve en az aralık kadar ayrık durur', () => {
  /** @type {{ kimlik: number, capa: [number, number] }[]} */
  const ogeler = [
    { kimlik: 1, capa: [10, 50] }, { kimlik: 2, capa: [20, 52] }, { kimlik: 3, capa: [30, 200] },
    { kimlik: 4, capa: [80, 40] }, { kimlik: 5, capa: [90, 41] },
  ];
  const y = etiketYerlesimi(ogeler, { orta: 50, ust: 10, alt: 290, aralik: 20 });
  assert.equal(y.get(1)?.yan, 'sol');
  assert.equal(y.get(4)?.yan, 'sag');
  const sol = [1, 2, 3].map((k) => y.get(k)?.y ?? NaN);
  assert.ok(sol[1] - sol[0] >= 20 && sol[2] - sol[1] >= 20, `sol ${sol}`);
  assert.equal(sol[2], 200);
  const sag = [4, 5].map((k) => y.get(k)?.y ?? NaN);
  assert.ok(sag[1] - sag[0] >= 20);
});

test('alta taşan etiketler yukarı itilir, sığmayan yan öbür yana taşar', () => {
  /** @type {{ kimlik: number, capa: [number, number] }[]} */
  const ogeler = Array.from({ length: 6 }, (_, i) => ({ kimlik: i + 1, capa: /** @type {[number, number]} */ ([10 + i, 95]) }));
  const y = etiketYerlesimi(ogeler, { orta: 50, ust: 0, alt: 100, aralik: 30 });
  // Her yana 4 satır sığar (0, 30, 60, 90 → 100'e dek): 6 etiket 4 sol, 2 sağ olur.
  const yanlar = ogeler.map((e) => y.get(e.kimlik)?.yan);
  assert.equal(yanlar.filter((v) => v === 'sol').length, 4);
  assert.equal(yanlar.filter((v) => v === 'sag').length, 2);
  for (const v of y.values()) assert.ok(v.y >= 0 && v.y <= 100, `y ${v.y}`);
  const sol = [...y.values()].filter((v) => v.yan === 'sol').map((v) => v.y).sort((a, b) => a - b);
  for (let i = 1; i < sol.length; i++) assert.ok(sol[i] - sol[i - 1] >= 30 - 1e-9);
});

test('birkaç satıra inen etiketin komşularıyla arasında fazladan pay kalır', () => {
  /** @type {{ kimlik: number, capa: [number, number], ek?: number }[]} */
  const ogeler = [{ kimlik: 1, capa: [10, 50] }, { kimlik: 2, capa: [10, 52], ek: 15 }, { kimlik: 3, capa: [10, 54] }];
  const y = etiketYerlesimi(ogeler, { orta: 50, ust: 0, alt: 300, aralik: 17 });
  const [a, b, c] = [1, 2, 3].map((k) => y.get(k)?.y ?? NaN);
  assert.equal(a, 50);
  assert.equal(b - a, 17 + 7.5);
  assert.equal(c - b, 17 + 7.5);
});

test('birkaç satıra inen etiket yerden sayılır ve sınırdan içeride durur', () => {
  // Altı tek satırlık etiket bir yana sığar (0, 20, ..., 100); biri iki satır olunca (ek 20) beşi sığar.
  const ogeler = Array.from({ length: 6 }, (_, i) => ({ kimlik: i + 1, capa: /** @type {[number, number]} */ ([10 + i, 0]), ek: i === 0 ? 20 : 0 }));
  const tek = etiketYerlesimi(ogeler.map((e) => ({ ...e, ek: 0 })), { orta: 50, ust: 0, alt: 100, aralik: 20 });
  assert.equal([...tek.values()].filter((v) => v.yan === 'sol').length, 6);
  const y = etiketYerlesimi(ogeler, { orta: 50, ust: 0, alt: 100, aralik: 20 });
  assert.equal([...y.values()].filter((v) => v.yan === 'sol').length, 5);
  assert.equal(y.get(6)?.yan, 'sag');
  assert.equal(y.get(1)?.y, 10);
  assert.equal((y.get(2)?.y ?? NaN) - (y.get(1)?.y ?? NaN), 30);
  for (const v of y.values()) assert.ok(v.y >= 0 && v.y <= 100, `y ${v.y}`);
});

test('levha soruları yinelenmez, seçenekleri doğru yapıyı içerir', () => {
  const kimlikler = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const sorular = levhaSorulari(kimlikler, { sayi: 10, rastgele: tohumlu(3) });
  assert.equal(sorular.length, 10);
  assert.equal(new Set(sorular.map((s) => s.dogru)).size, 10);
  for (const s of sorular) {
    assert.equal(s.secenekler.length, 4);
    assert.equal(new Set(s.secenekler).size, 4);
    assert.ok(s.secenekler.includes(s.dogru));
  }
  assert.deepEqual(levhaSorulari(kimlikler, { rastgele: tohumlu(3) }), sorular);
});

test('az yapılı levhada soru ve seçenek sayısı yapı sayısıyla sınırlıdır', () => {
  const sorular = levhaSorulari([4, 9], { sayi: 10, rastgele: tohumlu(1) });
  assert.equal(sorular.length, 2);
  for (const s of sorular) assert.deepEqual([...s.secenekler].sort((a, b) => a - b), [4, 9]);
});

test('levha ekranının metinleri iki dilde aynı anahtarlarla ve boş olmadan durur', () => {
  const tr = Object.keys(LEVHA_METINLERI.tr).sort();
  assert.deepEqual(Object.keys(LEVHA_METINLERI.en).sort(), tr);
  for (const dil of /** @type {const} */ (['tr', 'en'])) for (const k of tr) assert.ok(LEVHA_METINLERI[dil][k].trim(), `${dil}.${k}`);
  // Yer tutucular iki dilde aynı olmalı.
  for (const k of tr) {
    const yer = (/** @type {string} */ s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    assert.deepEqual(yer(LEVHA_METINLERI.en[k]), yer(LEVHA_METINLERI.tr[k]), k);
  }
});

/** @param {string} kimlik @param {string} tur @param {string[]} aglar */
const aday = (kimlik, tur, aglar) => ({ kimlik, tur, aglar });

test('bölümleri ayrı modellenmiş kasta kasın kendisi, kas topluluğunda kasları etiketlenir', () => {
  const adaylar = [
    aday('deltoideus', 'kas', ['d1', 'd2', 'd3']),
    aday('pars_clavicularis', 'kas-bolumu', ['d1']),
    aday('pars_acromialis', 'kas-bolumu', ['d2']),
    aday('quadriceps_femoris', 'kas', ['r', 'vl', 'vm']),
    aday('rectus_femoris', 'kas', ['r']),
    aday('vastus_lateralis', 'kas', ['vl']),
    aday('vastus_medialis', 'kas', ['vm']),
    aday('triceps_surae', 'kas', ['g1', 'g2', 's', 't']),
    aday('gastrocnemius', 'kas', ['g1', 'g2']),
    aday('caput_laterale', 'kas-bolumu', ['g1']),
    aday('soleus', 'kas', ['s']),
    aday('tendo_calcaneus', 'tendon', ['t']),
    aday('femur', 'kemik', ['f']),
    aday('gorunmeyen', 'kemik', []),
  ];
  assert.deepEqual(etiketlenecekler(adaylar).map((a) => a.kimlik), [
    'deltoideus', 'rectus_femoris', 'vastus_lateralis', 'vastus_medialis', 'gastrocnemius', 'soleus', 'tendo_calcaneus', 'femur',
  ]);
});

test('bölüm olmayan bir adayı kapsayan yapı, kapsanmayan kendi ağı da varsa etiketlenir', () => {
  const adaylar = [
    aday('obliquus_externus_abdominis', 'kas', ['oe1', 'oe2', 'li']),
    aday('ligamentum_inguinale', 'fasya', ['li']),
    aday('levator_ani', 'kas', ['ic', 'pc', 'at']),
    aday('iliococcygeus', 'kas', ['ic']),
    aday('pubococcygeus', 'kas', ['pc']),
    aday('arcus_tendineus_levatoris_ani', 'tendon', ['at']),
  ];
  assert.deepEqual(etiketlenecekler(adaylar).map((a) => a.kimlik), [
    'obliquus_externus_abdominis', 'ligamentum_inguinale', 'iliococcygeus', 'pubococcygeus', 'arcus_tendineus_levatoris_ani',
  ]);
});

test('ağları aynı iki adaydan bölüm olmayan, ikisi de aynı türdense önceki kalır', () => {
  assert.deepEqual(etiketlenecekler([aday('bolum', 'kas-bolumu', ['a']), aday('kas', 'kas', ['a'])]).map((a) => a.kimlik), ['kas']);
  assert.deepEqual(etiketlenecekler([aday('ilk', 'kemik', ['a', 'b']), aday('ikinci', 'kemik', ['b', 'a'])]).map((a) => a.kimlik), ['ilk']);
});

test('ağları aynı iki adaydan ağların sahibi kalır', () => {
  // Kendi ağı olmayan üst kayıt (pars infraclavicularis) tek modellenmiş parçasıyla (fasciculus
  // posterior) aynı ağları kapsar: ağların sahibi etiketlenir, önce gelse de üst kayıt etiketlenmez.
  const ust = aday('pars_infraclavicularis', 'sinir', ['fp']);
  const sahip = { ...aday('fasciculus_posterior', 'sinir', ['fp']), kendi: true };
  assert.deepEqual(etiketlenecekler([ust, sahip]).map((a) => a.kimlik), ['fasciculus_posterior']);
  assert.deepEqual(etiketlenecekler([sahip, ust]).map((a) => a.kimlik), ['fasciculus_posterior']);
  // İkisi de sahipse ya da ikisi de değilse önce gelen kalır; bölüm kuralı önce gelir.
  assert.deepEqual(etiketlenecekler([{ ...ust, kendi: true }, sahip]).map((a) => a.kimlik), ['pars_infraclavicularis']);
  assert.deepEqual(etiketlenecekler([{ ...aday('kas', 'kas', ['a']) }, { ...aday('bolum', 'kas-bolumu', ['a']), kendi: true }]).map((a) => a.kimlik), ['kas']);
});

test('levha bölümü soruyor, kapsayanı sormuyorsa kapsayan yerini bölümlerine bırakır', () => {
  // Kalp levhası: odacıklar kalbin bölümüdür, papiller kas karıncığın bölümüdür.
  const adaylar = [
    aday('cor', 'organ', ['ad', 'vd', 'p', 'as']),
    aday('atrium_dextrum', 'organ-bolumu', ['ad']),
    aday('ventriculus_dexter', 'organ-bolumu', ['vd', 'p']),
    aday('papillaris', 'organ-bolumu', ['p']),
    aday('atrium_sinistrum', 'organ-bolumu', ['as']),
  ];
  // Liste verilmezse ya da kalbin kendisi de soruluyorsa bölüm kuralı istisnasız işler.
  assert.deepEqual(etiketlenecekler(adaylar).map((a) => a.kimlik), ['cor']);
  assert.deepEqual(etiketlenecekler(adaylar, new Set(['cor', 'atrium_dextrum'])).map((a) => a.kimlik), ['cor']);
  // Odacıklar soruluyor: kalp etiketlenmez. Sorulmayan odacık da etiketlenir (dokununca tanınır);
  // papiller kas karıncığın bölümü olarak elenir.
  assert.deepEqual(etiketlenecekler(adaylar, new Set(['atrium_dextrum', 'ventriculus_dexter'])).map((a) => a.kimlik), [
    'atrium_dextrum', 'ventriculus_dexter', 'atrium_sinistrum',
  ]);
  // Ağları aynı bölüm ve bütün: bölüm soruluyor, bütün sorulmuyorsa bölüm kalır.
  assert.deepEqual(etiketlenecekler([aday('bolum', 'kas-bolumu', ['a']), aday('kas', 'kas', ['a'])], new Set(['bolum'])).map((a) => a.kimlik), ['bolum']);
});

test('ağ kimlikleri: etiketli yapının ağları onun kimliğini, öbürleri sonraki kimlikleri alır', () => {
  const k = agKimlikleri(['a', 'b', 'c', 'x', 'y'], [{ aglar: ['a', 'b'] }, { aglar: ['c'] }, { aglar: ['b'] }]);
  assert.deepEqual([...k], [['a', 1], ['b', 3], ['c', 2], ['x', 4], ['y', 5]]);
});

test('dolu kutu payla genişler, görüntüden taşmaz; boş haritada null', () => {
  const en = 10;
  const boy = 6;
  const harita = new Uint16Array(en * boy);
  harita[2 * en + 3] = 5;
  harita[4 * en + 8] = 5;
  assert.deepEqual(doluKutu(harita, en, boy, 2), [1, 0, 9, 5]);
  assert.equal(doluKutu(new Uint16Array(4), 2, 2, 1), null);
  const kesik = haritaKes(harita, en, [3, 2, 8, 4]);
  assert.equal(kesik.length, 6 * 3);
  assert.equal(kesik[0], 5);
  assert.equal(kesik[2 * 6 + 5], 5);
});

test('soluk bağlam yalnız levhanın boş ve yarı dolu piksellerinde, örtücülük oranıyla görünür', () => {
  // Pikseller: dolu, boş, yarı dolu (alfa 51), bağlamın olmadığı boş piksel.
  const renk = new Uint8Array([10, 20, 30, 255, 0, 0, 0, 0, 40, 0, 0, 51, 0, 0, 0, 0]);
  const soluk = new Uint8Array([200, 200, 200, 255, 200, 200, 200, 255, 100, 100, 100, 255, 0, 0, 0, 0]);
  const sonuc = solukBirlestir(renk, soluk, 0.5);
  assert.equal(sonuc, renk);
  assert.deepEqual([...renk.slice(0, 4)], [10, 20, 30, 255]);
  assert.deepEqual([...renk.slice(4, 8)], [100, 100, 100, 128]);
  assert.deepEqual([...renk.slice(8, 12)], [80, 40, 40, 153]);
  assert.deepEqual([...renk.slice(12, 16)], [0, 0, 0, 0]);
});

test('dolu harita: alfası olan pikseller, satırlar üstten alta', () => {
  // Alt satır (WebGL'de ilk): [boş, az saydam]; üst satır: [dolu, boş].
  const rgba = new Uint8Array([0, 0, 0, 0, 5, 5, 5, 10, 9, 9, 9, 255, 0, 0, 0, 0]);
  assert.deepEqual([...doluHarita(rgba, 2, 2)], [1, ARKA, ARKA, 1]);
});

test('ince yapı türleri: arter, ven ve sinir', () => {
  assert.ok(INCE_TURLER.has('arter') && INCE_TURLER.has('ven') && INCE_TURLER.has('sinir'));
  assert.ok(!INCE_TURLER.has('kas') && !INCE_TURLER.has('kemik'));
});

test('yakın yapı: yarıçap içinde koşula uyan en yakın yapı, yoksa null', () => {
  const en = 7;
  const boy = 7;
  const harita = new Uint16Array(en * boy);
  for (let y = 0; y < boy; y++) harita[y * en + 5] = 2; // dikey çizgi, x = 5
  harita[3 * en + 0] = 3; // tek piksel, (0, 3)
  assert.equal(yakinYapi(harita, en, boy, 3, 3, 3, () => true), 2);
  assert.equal(yakinYapi(harita, en, boy, 3, 3, 3, (k) => k === 3), 3);
  assert.equal(yakinYapi(harita, en, boy, 3, 3, 1, () => true), null);
  assert.equal(yakinYapi(harita, en, boy, 5, 1, 2, () => true), 2);
  // Kenardaki nokta: görüntünün dışına taşan pikseller atlanır.
  assert.equal(yakinYapi(harita, en, boy, 0, 0, 3, () => true), 3);
  assert.equal(yakinYapi(harita, en, boy, 0, 0, 3, () => false), null);
});

test('renk görüntüsü satırları çevirir, kenardaki alfa çarpımını geri alır ve keser', () => {
  // 2x2: alt satır (WebGL'de ilk) [kırmızı yarı saydam, boş], üst satır [boş, mavi]
  const rgba = new Uint8Array([100, 0, 0, 128, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 200, 255]);
  const g = renkGoruntusu(rgba, 2, 2, [0, 0, 1, 1]);
  assert.deepEqual([...g.slice(0, 8)], [0, 0, 0, 0, 0, 0, 200, 255]);
  assert.deepEqual([...g.slice(8, 12)], [199, 0, 0, 128]);
  const kesik = renkGoruntusu(rgba, 2, 2, [1, 0, 1, 0]);
  assert.deepEqual([...kesik], [0, 0, 200, 255]);
  const s = new Uint8Array([0, 1]);
  const h = new Uint8ClampedArray([10, 10, 10, 255, 100, 50, 20, 255]);
  cizgileriKoyulastir(h, s, 0.5);
  assert.deepEqual([...h], [10, 10, 10, 255, 50, 25, 10, 255]);
});

test('adres: levha ekranı, levha ve kip', () => {
  assert.deepEqual(adresCoz('#/levha'), { kip: 'levha', levha: null, levhaKipi: 'kesfet' });
  assert.deepEqual(adresCoz('#/levha/el-kemikleri-on'), { kip: 'levha', levha: 'el-kemikleri-on', levhaKipi: 'kesfet' });
  assert.deepEqual(adresCoz('#/levha/el-kemikleri-on/adlandir'), { kip: 'levha', levha: 'el-kemikleri-on', levhaKipi: 'adlandir' });
  assert.deepEqual(adresCoz('#/levha/el-kemikleri-on/baska'), { kip: 'levha', levha: 'el-kemikleri-on', levhaKipi: 'kesfet' });
  assert.deepEqual(adresCoz('#/levha/Kotu_ad'), { kip: 'levha', levha: null, levhaKipi: 'kesfet' });
  assert.deepEqual(adresCoz('#/levha/el-kemikleri-on/gizli'), { kip: 'levha', levha: 'el-kemikleri-on', levhaKipi: 'gizli' });
  for (const h of ['#/levha', '#/levha/el-kemikleri-on', '#/levha/el-kemikleri-on/gizli', '#/levha/el-kemikleri-on/bul', '#/levha/el-kemikleri-on/adlandir']) {
    assert.equal(adresKur(adresCoz(h)), h);
  }
});

test('levha ekranında kullanılan her metin anahtarı tanımlı, tanımlı her anahtar kullanılıyor', () => {
  const kod = readFileSync(new URL('../site/js/levha-arayuz.js', import.meta.url), 'utf8');
  const kullanilan = new Set([...kod.matchAll(/\bm\('([a-zA-Z]+)'/g)].map((x) => x[1]));
  // Kip adları m(k) ile alınır.
  for (const k of ['kesfet', 'gizli', 'bul', 'adlandir']) kullanilan.add(k);
  // Tür başlıkları ve katalogdaki sistemler m(`grup.${k}`), taraf m(`taraf.${t}`), kenarların yönleri m(`yon.${y}`) ile alınır.
  for (const k of GRUP_SIRASI) kullanilan.add(`grup.${k}`);
  for (const t of ['sag', 'sol']) kullanilan.add(`taraf.${t}`);
  for (const y of ['ust', 'alt', 'on', 'arka', 'sag', 'sol', 'lateral', 'medial']) kullanilan.add(`yon.${y}`);
  // Levhanın türüne göre metinler mt('anahtar') ile alınır: anahtarın kendisi ve iki türdeki biçimi.
  for (const [, a] of kod.matchAll(/\bmt\('([a-zA-Z]+)'/g)) for (const ek of ['', '.isaret', '.yapisma']) kullanilan.add(a + ek);
  // Kaynak satırı levhanın türüyle, alanın adı ve renk açıklaması alanın türüyle alınır.
  for (const t of ['isaret', 'yapisma']) kullanilan.add(`kaynak.${t}`);
  for (const t of ['origo', 'insersiyo']) {
    kullanilan.add(t);
    kullanilan.add(`lejant.${t}`);
  }
  assert.deepEqual([...kullanilan].sort(), Object.keys(LEVHA_METINLERI.tr).sort());
});

test('levhanın atıfları: çizime giren modellerin kaynakları, sabit sırayla ve birer kez', () => {
  const z = modelAtiflari(['iskelet', 'kas']);
  assert.equal(z.length, 2);
  assert.match(z[0], /^Z-Anatomy/);
  assert.match(z[1], /^BodyParts3D/);
  // Ek kaynaklar: BodyParts3D'den gelen dosya Z-Anatomy atfı istemez.
  assert.deepEqual(modelAtiflari(['sindirim-bp3d']), [z[1]]);
  assert.deepEqual(modelAtiflari(['kas', 'sindirim-bp3d', 'iskelet']), z);
  assert.equal(modelAtiflari(['kulak-iemap']).length, 2);
  assert.equal(modelAtiflari(['genital-hra']).length, 1);
  // Beyin ve sinir modellerinin Z-Anatomy'nin istediği ek atıfları.
  assert.equal(modelAtiflari(['beyin']).length, 4);
  assert.equal(modelAtiflari(['sinir']).length, 3);
  assert.deepEqual(modelAtiflari([]), []);
  // Her model dosyasının en az bir atfı var.
  for (const ad of Object.keys(AYAR.modelBoyutu)) assert.ok(modelAtiflari([ad]).length > 0, ad);
});

test('numaralar: çakışan kutular ayrılır, levhada kalır; çakışmayan yerinden oynamaz', () => {
  const capalar = /** @type {[number, number][]} */ ([[50, 50], [55, 52], [50, 50], [52, 58], [74, 62], [200, 200], [3, 3]]);
  const o = { gen: 26, yuk: 20, en: 300, boy: 250 };
  const yer = numaraYerlesimi(capalar, o);
  for (let i = 0; i < yer.length; i++) {
    assert.ok(yer[i][0] >= 13 && yer[i][0] <= 287 && yer[i][1] >= 10 && yer[i][1] <= 240, `levhada: ${yer[i]}`);
    for (let j = i + 1; j < yer.length; j++) {
      const ayrik = Math.abs(yer[i][0] - yer[j][0]) >= 25.9 || Math.abs(yer[i][1] - yer[j][1]) >= 19.9;
      assert.ok(ayrik, `${i}-${j}: ${yer[i]} ${yer[j]}`);
    }
  }
  assert.deepEqual(yer[5], [200, 200]);
  assert.deepEqual(numaraYerlesimi(capalar, o), yer, 'her çizimde aynı');
});

test('levhanın tarafı: levhada yazılı taraf, yoksa sahnenin adresinin sonu', () => {
  assert.equal(levhaTarafi({ sahne: 'bolge/ust-ekstremite/kemik/sag' }), 'sag');
  assert.equal(levhaTarafi({ sahne: 'bolge/alt-ekstremite/damar-sinir/sol' }), 'sol');
  assert.equal(levhaTarafi({ sahne: 'bolge/boyun/damar-sinir', taraf: 'sag' }), 'sag');
  assert.equal(levhaTarafi({ sahne: 'bolge/govde/kemik' }), null);
});

test('kenar yönleri: önden ve arkadan bakışta sağ kolun lateral yanı', () => {
  assert.deepEqual(kenarYonleri('on', 'sag'), { ust: 'ust', alt: 'alt', sol: 'lateral', sag: 'medial' });
  assert.deepEqual(kenarYonleri('arka', 'sag'), { ust: 'ust', alt: 'alt', sol: 'medial', sag: 'lateral' });
  assert.deepEqual(kenarYonleri('on', 'sol'), { ust: 'ust', alt: 'alt', sol: 'medial', sag: 'lateral' });
  // İki yanı çizilen levhada hastanın sağı ve solu: önden bakışta sağ levhanın solundadır.
  assert.deepEqual(kenarYonleri('on', null), { ust: 'ust', alt: 'alt', sol: 'sag', sag: 'sol' });
  assert.deepEqual(kenarYonleri('arka', null), { ust: 'ust', alt: 'alt', sol: 'sol', sag: 'sag' });
});

test('kenar yönleri: yandan, üstten ve alttan bakış', () => {
  // Sağdan bakışta ön levhanın sağında; soldan (sağ os coxae'nin iç yüzü) ön solda.
  assert.deepEqual(kenarYonleri('sag', 'sag'), { ust: 'ust', alt: 'alt', sol: 'arka', sag: 'on' });
  assert.deepEqual(kenarYonleri('sol', 'sag'), { ust: 'ust', alt: 'alt', sol: 'on', sag: 'arka' });
  // Ayak sırtı üstten: parmaklar yukarıda, sağ ayağın lateral yanı sağda; tabandan bakışta solda.
  assert.deepEqual(kenarYonleri('ust', 'sag'), { ust: 'on', alt: 'arka', sol: 'medial', sag: 'lateral' });
  assert.deepEqual(kenarYonleri('alt', 'sag'), { ust: 'on', alt: 'arka', sol: 'lateral', sag: 'medial' });
  // Beyin arterleri alttan: hastanın solu levhanın sağında.
  assert.deepEqual(kenarYonleri('alt', null), { ust: 'on', alt: 'arka', sol: 'sag', sag: 'sol' });
});

test('görüş: yakınlık sınırlanır, görünen alan çizimin içinde kalır', () => {
  assert.deepEqual(gorusSinirla({ z: 1, x: 10, y: 900 }, 200, 100), { z: 1, x: 100, y: 50 });
  assert.deepEqual(gorusSinirla({ z: 9, x: 0, y: 0 }, 200, 100), { z: EN_YAKIN, x: 25, y: 12.5 });
  assert.deepEqual(gorusSinirla({ z: 0.2, x: NaN, y: 1 }, 200, 100), { z: 1, x: 100, y: 50 });
  assert.deepEqual(gorunenAlan({ z: 2, x: 100, y: 50 }, 200, 100), { x: 50, y: 25, en: 100, boy: 50 });
});

test('görüş: yakınlaşırken verilen nokta ekranda yerinde kalır', () => {
  const g = gorusYakinlastir({ z: 1, x: 100, y: 50 }, 2, [50, 25], 200, 100);
  assert.equal(g.z, 2);
  const a = gorunenAlan(g, 200, 100);
  // Nokta önce alanın çeyreğindeydi, yine öyle.
  assert.equal((50 - a.x) / a.en, 0.25);
  assert.equal((25 - a.y) / a.boy, 0.25);
  // Uzaklaşınca bütün çizime döner; sınırda yakınlık değişmez.
  assert.deepEqual(gorusYakinlastir(g, 0.1, [0, 0], 200, 100), { z: 1, x: 100, y: 50 });
  assert.equal(gorusYakinlastir({ z: EN_YAKIN, x: 100, y: 50 }, 3, [100, 50], 200, 100).z, EN_YAKIN);
});

test('gezinme: uçlarda öbür uca döner, seçili yoksa ilk ya da son', () => {
  assert.equal(komsuSira(4, 1, 1), 2);
  assert.equal(komsuSira(4, 3, 1), 0);
  assert.equal(komsuSira(4, 0, -1), 3);
  assert.equal(komsuSira(4, -1, 1), 0);
  assert.equal(komsuSira(4, -1, -1), 3);
  assert.equal(komsuSira(0, -1, 1), -1);
});

test('gizli adlar: ok sıradaki açılmamış yapıya gider, hepsi açılınca null', () => {
  const sira = [5, 6, 7, 8];
  assert.equal(siradakiGizli(sira, new Set(), null), 5);
  assert.equal(siradakiGizli(sira, new Set([5, 6]), 5), 7);
  assert.equal(siradakiGizli(sira, new Set([8]), 7), 5);
  assert.equal(siradakiGizli(sira, new Set([5]), 6, -1), 8);
  assert.equal(siradakiGizli(sira, new Set(), null, -1), 8);
  assert.equal(siradakiGizli(sira, new Set(sira), 6), null);
  assert.equal(siradakiGizli([], new Set(), null), null);
});

test('tür başlıkları: kasın bölümü, tendon ve fasya kaslarda; bilinmeyen tür diğer', () => {
  assert.equal(turGrubu('kas-bolumu'), 'kas');
  assert.equal(turGrubu('fasya'), 'kas');
  assert.equal(turGrubu('kemik-bolumu'), 'kemik');
  assert.equal(turGrubu('organ-bolumu'), 'organ');
  assert.equal(turGrubu('arter'), 'arter');
  assert.equal(turGrubu('bursa'), 'diger');
  for (const t of ['kemik', 'kas', 'arter', 'ven', 'sinir', 'organ', 'bursa']) assert.ok(GRUP_SIRASI.includes(turGrubu(t)));
});

test('her çizimin küçük resmi var, fazlası yok; resimler WebP ve küçük (339)', () => {
  /** @type {{ bolumler: { levhalar: { id: string }[] }[] }} */
  const dosya = JSON.parse(readFileSync(new URL('../site/veri/levhalar.json', import.meta.url), 'utf8'));
  const klasor = new URL('../site/modeller/levha/', import.meta.url);
  const beklenen = dosya.bolumler.flatMap((b) => b.levhalar.map((l) => levhaResmiAdi(l.id).replace(/^levha\//, ''))).sort();
  const var_ = readdirSync(klasor).filter((ad) => ad !== '.DS_Store').sort();
  assert.deepEqual(var_, beklenen, 'resimler çizim listesiyle aynı olmalı: node veri-hatti/levha-resimleri.mjs');
  for (const ad of var_) {
    const yol = new URL(ad, klasor);
    const bas = readFileSync(yol).subarray(0, 12);
    assert.equal(bas.toString('latin1', 0, 4), 'RIFF', `${ad}: WebP değil`);
    assert.equal(bas.toString('latin1', 8, 12), 'WEBP', `${ad}: WebP değil`);
    assert.ok(statSync(yol).size <= 20_000, `${ad}: küçük resim 20 KB'ı geçmemeli`);
  }
});
