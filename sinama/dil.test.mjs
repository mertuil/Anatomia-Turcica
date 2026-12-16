// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARAYUZ_DILLERI, METINLER, adDili, aramaDilleri, arayuzDiliOku, boyutYaz, ceviriOlustur, dilAdresi } from '../site/js/dil.js';
import { ALT_KATMANLAR, OBUR_ALT, SISTEM_SIRASI, katmanlariKur } from '../site/js/katman.js';
import { KART_BOLUMLERI, TERIM_DILLERI } from '../site/js/veri.js';
import { ALAN_TURLERI } from '../site/js/yapisma.js';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const jsKlasoru = path.join(kok, 'site/js');

/** @param {string} metin */
const yerTutucular = (metin) => [...metin.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test('Türkçe ve İngilizce arayüzde aynı anahtarlar var, hiçbir metin boş değil', () => {
  assert.deepEqual(Object.keys(METINLER.en).sort(), Object.keys(METINLER.tr).sort());
  for (const dil of /** @type {const} */ (['tr', 'en'])) {
    for (const [anahtar, metin] of Object.entries(METINLER[dil])) {
      assert.ok(metin.trim() !== '', `${dil}: "${anahtar}" boş`);
    }
  }
});

test('yer tutucular ({ad}, {n}) iki dilde aynıdır', () => {
  for (const [anahtar, metin] of Object.entries(METINLER.tr)) {
    assert.deepEqual(yerTutucular(METINLER.en[anahtar]), yerTutucular(metin), `"${anahtar}"`);
  }
});

test('kodda geçen her arayüz anahtarı tanımlı, tanımlı her anahtar kullanılıyor', () => {
  const kullanilan = new Set();
  for (const dosya of readdirSync(jsKlasoru)) {
    if (dosya === 'dil.js' || !dosya.endsWith('.js')) continue;
    const kaynak = readFileSync(path.join(jsKlasoru, dosya), 'utf8');
    // t('anahtar' ...) çağrıları ve t(kosul ? 'bir' : 'iki') biçimi
    for (const m of kaynak.matchAll(/\bt\(([^)]*)/g)) {
      for (const a of m[1].matchAll(/'([a-zA-Z][\w.-]*)'/g)) kullanilan.add(a[1]);
    }
  }
  const tanimli = new Set(Object.keys(METINLER.tr));
  // Adı çalışma anında kurulan anahtarlar: t(`tur.${yapi.tur}`) gibi
  const kurulan = /^((tur|bolge|bolgeGrup|taraf|dil|bolum|sistem|altKatman|sahneCesidi|yapisma)|quiz\.(asama|asamaMetni)|ders\.(tip|yon)|sinav\.(bolge|konu|bicim|bicimNot))\./;
  // t(...) çağrısının içinde anahtar olmayan dizgiler de geçebilir; yalnız noktalı adlar anahtar sayılır.
  const eksik = [...kullanilan].filter((k) => k.includes('.') && !tanimli.has(k));
  assert.deepEqual(eksik, [], 'kodda kullanılan ama dil.js içinde olmayan anahtarlar');
  const fazla = [...tanimli].filter((k) => !kullanilan.has(k) && !kurulan.test(k));
  assert.deepEqual(fazla, [], 'dil.js içinde olup kodda kullanılmayan anahtarlar');
});

test('çalışma anında kurulan anahtarların karşılığı var: terim dilleri, kart bölümleri, taraflar', () => {
  const tanimli = new Set(Object.keys(METINLER.tr));
  for (const dil of TERIM_DILLERI) assert.ok(tanimli.has(`dil.${dil}`), `dil.${dil}`);
  for (const bolum of KART_BOLUMLERI) assert.ok(tanimli.has(`bolum.${bolum}`), `bolum.${bolum}`);
  for (const taraf of ['sag', 'sol', 'ikisi']) assert.ok(tanimli.has(`taraf.${taraf}`), `taraf.${taraf}`);
  for (const ad of [...ALAN_TURLERI, 'yukleniyor', 'hata']) assert.ok(tanimli.has(`yapisma.${ad}`), `yapisma.${ad}`);
  for (const i of [0, 1, 2]) for (const on of ['quiz.asama', 'quiz.asamaMetni']) assert.ok(tanimli.has(`${on}.${i}`), `${on}.${i}`);
});

test('veride geçen her tür, bölge ve alt bölgenin arayüz adı var', () => {
  const { yapilar } = JSON.parse(readFileSync(path.join(kok, 'site/veri/yapilar.json'), 'utf8'));
  const tanimli = new Set(Object.keys(METINLER.tr));
  const gereken = new Set();
  for (const y of yapilar) {
    gereken.add(`tur.${y.tur}`);
    if (y.bolge) gereken.add(`bolge.${y.bolge}`);
    if (y.altBolge) gereken.add(`bolge.${y.altBolge}`);
  }
  assert.deepEqual([...gereken].filter((k) => !tanimli.has(k)), []);
});

test('her sistemin ve alt katmanın arayüz adı var', () => {
  const tanimli = new Set(Object.keys(METINLER.tr));
  for (const sistem of SISTEM_SIRASI) assert.ok(tanimli.has(`sistem.${sistem}`), `sistem.${sistem}`);
  for (const [sistem, altlar] of Object.entries(ALT_KATMANLAR)) {
    for (const alt of altlar) assert.ok(tanimli.has(`altKatman.${sistem}/${alt.id}`), `altKatman.${sistem}/${alt.id}`);
  }
  assert.ok(tanimli.has(`altKatman.${OBUR_ALT}`));
  // Verideki katmanlar: tanımda sayılmayan türler "diğer" alt katmanına düşer; onun adı ortaktır.
  const { yapilar } = JSON.parse(readFileSync(path.join(kok, 'site/veri/yapilar.json'), 'utf8'));
  for (const katman of katmanlariKur(yapilar)) {
    assert.ok(tanimli.has(`sistem.${katman.sistem}`), `sistem.${katman.sistem}`);
    for (const alt of katman.altlar) assert.ok(alt.alt === OBUR_ALT || tanimli.has(`altKatman.${alt.id}`), `altKatman.${alt.id}`);
  }
});

test('arayuzDiliOku: adresteki ?dil= önce gelir, yoksa saklanan seçim, yoksa Türkçe', () => {
  assert.equal(arayuzDiliOku(''), 'tr');
  assert.equal(arayuzDiliOku('?dil=en'), 'en');
  assert.equal(arayuzDiliOku('?taslak=1&dil=en'), 'en');
  assert.equal(arayuzDiliOku('?dil=tr'), 'tr');
  assert.equal(arayuzDiliOku('?dil=de'), 'tr');
  assert.equal(arayuzDiliOku('?dil=EN'), 'tr');
  assert.equal(arayuzDiliOku('?taslak=1'), 'tr');
  // Saklanan seçim
  assert.equal(arayuzDiliOku('', 'en'), 'en');
  assert.equal(arayuzDiliOku('', 'tr'), 'tr');
  assert.equal(arayuzDiliOku('?taslak=1', 'en'), 'en');
  assert.equal(arayuzDiliOku('?dil=tr', 'en'), 'tr', 'paylaşılan bağlantıdaki dil saklanandan önce gelir');
  assert.equal(arayuzDiliOku('?dil=en', 'tr'), 'en');
  assert.equal(arayuzDiliOku('?dil=de', 'en'), 'en', 'tanınmayan ?dil= yok sayılır');
  assert.equal(arayuzDiliOku('', 'la'), 'tr', 'eski terim dili değeri Türkçe sayılır');
  assert.equal(arayuzDiliOku('', null), 'tr');
  assert.equal(arayuzDiliOku('', { dil: 'en' }), 'tr');
});

test('dil seçimi: adların dili ve aramada öne geçen diller arayüz dilini izler (159. karar)', () => {
  assert.deepEqual([...ARAYUZ_DILLERI], ['tr', 'en']);
  assert.equal(adDili('tr'), 'la');
  assert.equal(adDili('en'), 'en');
  assert.deepEqual(aramaDilleri('tr'), ['la', 'tr']);
  assert.deepEqual(aramaDilleri('en'), ['en']);
  // Düğmelerin adı kendi dilindedir.
  assert.equal(METINLER.tr['dil.tr'], 'Türkçe');
  assert.equal(METINLER.en['dil.en'], 'English');
});

test('dilAdresi: İngilizce için ?dil=en yazılır, Türkçe için kaldırılır; öbür parametreler ve # kalır', () => {
  const yer = (/** @type {string} */ search, /** @type {string} */ hash = '') => ({ pathname: '/site/', search, hash });
  assert.equal(dilAdresi('en', yer('')), '/site/?dil=en');
  assert.equal(dilAdresi('en', yer('', '#/yapi/femur/sag')), '/site/?dil=en#/yapi/femur/sag');
  assert.equal(dilAdresi('en', yer('?taslak=1', '#/quiz')), '/site/?taslak=1&dil=en#/quiz');
  assert.equal(dilAdresi('en', yer('?dil=en')), '/site/?dil=en');
  assert.equal(dilAdresi('tr', yer('?dil=en')), '/site/');
  assert.equal(dilAdresi('tr', yer('?taslak=1&dil=en', '#/yapi/femur')), '/site/?taslak=1#/yapi/femur');
  assert.equal(dilAdresi('tr', yer('', '#/kaynaklar')), '/site/#/kaynaklar');
});

test('ceviriOlustur: değişkenleri yerine koyar, bilinmeyen anahtarı olduğu gibi döndürür', () => {
  const tr = ceviriOlustur('tr');
  const en = ceviriOlustur('en');
  assert.equal(tr('kapat'), 'Kapat');
  assert.equal(en('kapat'), METINLER.en.kapat);
  assert.equal(tr('grup.uye', { n: 12 }), '12 yapı');
  assert.equal(en('grup.uye', { n: 12 }), '12 structures');
  assert.equal(tr('grup.uye'), '{n} yapı', 'verilmeyen değişken görünür kalır');
  assert.equal(tr('boyle.bir.anahtar.yok'), 'boyle.bir.anahtar.yok');
  assert.equal(ceviriOlustur(/** @type {any} */ ('de'))('kapat'), 'Kapat', 'bilinmeyen dilde Türkçe');
});

test('boyutYaz: megabayt, dile göre ondalık ayırıcı', () => {
  assert.equal(boyutYaz(1847544, 'tr'), '1,8 MB');
  assert.equal(boyutYaz(1847544, 'en'), '1.8 MB');
  assert.equal(boyutYaz(1039144, 'tr'), '1,0 MB');
  assert.equal(boyutYaz(25 * 1024 * 1024, 'tr'), '25 MB');
  assert.equal(boyutYaz(25 * 1024 * 1024, 'en'), '25 MB');
});
