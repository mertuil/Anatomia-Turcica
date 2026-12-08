// @ts-check
// Kas yapışma alanları: hangi alanın gösterileceği ve kartın özeti (site/js/yapisma.js),
// sayfanın verisi (site/veri/yapisma.json) ve onu üreten tablo (veri-hatti/yapisma-tablosu.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cocukDizini, dizinKur } from '../site/js/veri.js';
import { ALAN_TURLERI, gosterilecekAlanlar, yapismaAdayi, yapismaDizini, yapismaOzeti, yayinYapismalari } from '../site/js/yapisma.js';
import { YAPISMA_DOSYASI, YAPISMA_TABLOSU, YAPISMA_TURLERI, adKimligi, yapismaVerisi } from '../veri-hatti/yapisma-tablosu.mjs';
import { veriOku } from '../veri-hatti/dogrula.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * @typedef {import('../site/js/veri.js').Yapi} Yapi
 * @typedef {import('../site/js/yapisma.js').YapismaAlani} YapismaAlani
 */

/**
 * Sınama için kayıt.
 * @param {string} id @param {string} tur @param {string} sistem @param {string | null} ust
 * @param {'cift' | 'tek'} [taraf]
 * @returns {Yapi}
 */
function kayit(id, tur, sistem, ust, taraf = 'cift') {
  return { id, tur, sistem, ust, taraf, ad: { la: id }, adYayinda: true, trOnayli: false };
}

/**
 * @param {string} ag @param {string[]} yapilar @param {YapismaAlani['tur']} tur @param {string} kemik
 * @returns {YapismaAlani[]} iki yanı
 */
function alan(ag, yapilar, tur, kemik) {
  return /** @type {const} */ (['sag', 'sol']).map((taraf) => ({ ag: `${ag}_${taraf}`, yapilar, tur, taraf, kemik }));
}

// Küçük bir örnek: iki başlı bir kas (başların origosu ayrı, insersiyosu ortak), onu kapsayan
// kas grubu, iki kemik, bir bağ ve türü doğrulanmamış bir alan.
const ornekKayitlar = [
  kayit('kol_kaslari', 'grup', 'kas', null, 'tek'),
  kayit('biceps', 'kas', 'kas', 'kol_kaslari'),
  kayit('caput_longum', 'kas-bolumu', 'kas', 'biceps'),
  kayit('caput_breve', 'kas-bolumu', 'kas', 'biceps'),
  kayit('subclavius', 'kas', 'kas', 'kol_kaslari'),
  kayit('scapula', 'kemik', 'iskelet', null),
  kayit('radius', 'kemik', 'iskelet', null),
  kayit('lig', 'bag', 'eklem', null),
];
const ornekAlanlar = [
  ...alan('caput_longum_o', ['caput_longum'], 'origo', 'scapula'),
  ...alan('caput_breve_o', ['caput_breve'], 'origo', 'scapula'),
  ...alan('biceps_e', ['biceps'], 'insersiyo', 'radius'),
  ...alan('lig_o', ['lig'], 'tutunma', 'radius'),
  ...alan('subclavius_o', ['subclavius'], 'belirsiz', 'scapula'),
];
const ornekDizin = yapismaDizini({ surum: 1, lisans: 'CC BY-SA 4.0', atif: '', alanlar: ornekAlanlar });
const ornekKimlikten = new Map(ornekKayitlar.map((y) => [y.id, y]));
const ornekCocuklar = cocukDizini(ornekKayitlar);
const ornekYapi = (/** @type {string} */ id) => /** @type {Yapi} */ (ornekKimlikten.get(id));
const adlar = (/** @type {YapismaAlani[]} */ liste) => liste.map((a) => a.ag).sort();

test('kasın başı: kendi alanları ve kasın ortak insersiyosu; kardeş başın alanları yok', () => {
  const a = gosterilecekAlanlar(ornekDizin, ornekYapi('caput_longum'), 'sag', ornekKimlikten, ornekCocuklar);
  assert.deepEqual(adlar(a), ['biceps_e_sag', 'caput_longum_o_sag']);
});

test('bütün kas: başlarının alanları da; taraf verilmezse iki yan', () => {
  const a = gosterilecekAlanlar(ornekDizin, ornekYapi('biceps'), null, ornekKimlikten, ornekCocuklar);
  assert.equal(a.length, 6);
  assert.deepEqual(new Set(a.map((x) => x.taraf)), new Set(['sag', 'sol']));
});

test('kas grubu: üyelerinin alanları; grup üstündeki kayıtlara çıkılmaz', () => {
  const a = gosterilecekAlanlar(ornekDizin, ornekYapi('kol_kaslari'), 'sol', ornekKimlikten, ornekCocuklar);
  // Grup tek taraflı kayıttır; taraf süzgeci yalnız çift kayıtta uygulanır.
  assert.equal(a.length, 8);
});

test('kemik: üzerindeki bütün alanlar, seçili yanda', () => {
  const a = gosterilecekAlanlar(ornekDizin, ornekYapi('radius'), 'sol', ornekKimlikten, ornekCocuklar);
  assert.deepEqual(adlar(a), ['biceps_e_sol', 'lig_o_sol']);
});

test('kart özeti: kasta kemikler, kemikte tutunan yapılar; türler sabit sırada', () => {
  const kas = yapismaOzeti(gosterilecekAlanlar(ornekDizin, ornekYapi('biceps'), null, ornekKimlikten, ornekCocuklar), ornekYapi('biceps'), ornekKimlikten, ornekCocuklar);
  assert.equal(kas.kemik, false);
  assert.deepEqual(kas.gruplar.map((g) => [g.tur, g.yapilar.map((y) => y.id)]), [['origo', ['scapula']], ['insersiyo', ['radius']]]);

  const scapula = ornekYapi('scapula');
  const kemik = yapismaOzeti(gosterilecekAlanlar(ornekDizin, scapula, null, ornekKimlikten, ornekCocuklar), scapula, ornekKimlikten, ornekCocuklar);
  assert.equal(kemik.kemik, true);
  assert.deepEqual(kemik.gruplar.map((g) => [g.tur, g.yapilar.map((y) => y.id)]), [['origo', ['caput_longum', 'caput_breve']], ['belirsiz', ['subclavius']]]);

  const radius = ornekYapi('radius');
  const ozet = yapismaOzeti(gosterilecekAlanlar(ornekDizin, radius, null, ornekKimlikten, ornekCocuklar), radius, ornekKimlikten, ornekCocuklar);
  assert.deepEqual(ozet.gruplar.map((g) => g.tur), ['insersiyo', 'tutunma']);
});

test('kart özeti: adı yayınlanmamış (görünmeyen) kayıt listeye girmez', () => {
  const gorunen = new Map(ornekKimlikten);
  gorunen.delete('lig');
  const radius = ornekYapi('radius');
  const ozet = yapismaOzeti(gosterilecekAlanlar(ornekDizin, radius, null, gorunen, ornekCocuklar), radius, gorunen, ornekCocuklar);
  assert.deepEqual(ozet.gruplar.map((g) => g.tur), ['insersiyo']);
});

test('yapışma verisi indirilecek adaylar: kas sistemi, iskelet, bağlar ve kıkırdaklar', () => {
  assert.ok(yapismaAdayi({ sistem: 'kas', tur: 'kas' }));
  assert.ok(yapismaAdayi({ sistem: 'kas', tur: 'grup' }));
  assert.ok(yapismaAdayi({ sistem: 'iskelet', tur: 'kemik' }));
  assert.ok(yapismaAdayi({ sistem: 'eklem', tur: 'bag' }));
  assert.ok(yapismaAdayi({ sistem: 'solunum', tur: 'kikirdak' }));
  assert.ok(!yapismaAdayi({ sistem: 'dolasim', tur: 'arter' }));
  assert.ok(!yapismaAdayi({ sistem: 'sindirim', tur: 'organ' }));
});

test('alan türleri: sayfa ile veri hattı aynı türleri tanır', () => {
  assert.deepEqual([...ALAN_TURLERI].sort(), [...YAPISMA_TURLERI].sort());
});

test('adKimligi: kaynaktaki kas adını ağ adına çevirir', () => {
  assert.equal(adKimligi('Biceps brachii muscle'), 'biceps_brachii_muscle');
  assert.equal(adKimligi('(Opponens digiti minimi muscle of foot)'), 'opponens_digiti_minimi_muscle_of_foot');
  assert.equal(adKimligi('Short head of biceps femoris'), 'short_head_of_biceps_femoris');
});

test('yapismaVerisi: dışarıda bırakılan satır veriye girmez; alanlar ağ adına göre sıralı; ortak kirişin kasları listedir', () => {
  const tablo = [
    'z_anatomy_adi,islem,ag,yapi_id,tur,taraf,kemik_id,z_anatomy_kemik,not',
    'B.er,al,b_e_sag,biceps,insersiyo,sag,radius,Radius.r,',
    'A.ol,al,a_o_sol,x;y,origo,sol,humerus,Humerus.l,ortak kiriş',
    'A.ol,aynala,a_o_sag,x;y,origo,sag,humerus,Humerus.r,ayna',
    'C.or,disarida,c_o_sag,c,origo,sag,femur,Femur.r,gerekçe',
  ].join('\n');
  const veri = JSON.parse(yapismaVerisi(`${tablo}\n`));
  assert.equal(veri.lisans, 'CC BY-SA 4.0');
  assert.deepEqual(veri.alanlar.map((/** @type {YapismaAlani} */ a) => a.ag), ['a_o_sag', 'a_o_sol', 'b_e_sag']);
  assert.deepEqual(veri.alanlar[0].yapilar, ['x', 'y']);
});

// --- Depodaki veri -----------------------------------------------------------------------

const { yapilar } = veriOku();
const dizin = dizinKur(yapilar, false);
const veri = JSON.parse(readFileSync(path.join(kok, YAPISMA_DOSYASI), 'utf8'));
const yd = yapismaDizini(veri);
/**
 * Yayın görünümünde bir kaydın kart özeti: tür -> kayıt kimlikleri.
 * @param {string} id @param {'sag' | 'sol' | null} [taraf]
 */
function ozet(id, taraf = null) {
  const y = dizin.kimlikten.get(id);
  assert.ok(y, `${id} kaydı yayında yok`);
  const a = gosterilecekAlanlar(yd, y, taraf, dizin.kimlikten, dizin.cocuklar);
  if (taraf) assert.ok(a.every((x) => x.taraf === taraf), `${id}: başka yanın alanı`);
  const o = yapismaOzeti(a, y, dizin.kimlikten, dizin.cocuklar);
  return Object.fromEntries(o.gruplar.map((g) => [g.tur, g.yapilar.map((x) => x.id)]));
}

test('üst üye kasları origo ve insersiyo alanlarını gösterir', () => {
  assert.deepEqual(ozet('biceps_brachii', 'sag'), { origo: ['scapula'], insersiyo: ['radius'] });
  assert.deepEqual(ozet('caput_longum_musculi_bicipitis_brachii', 'sol'), { origo: ['scapula'], insersiyo: ['radius'] });
  assert.deepEqual(ozet('deltoideus'), { origo: ['clavicula', 'scapula'], insersiyo: ['humerus'] });
  assert.deepEqual(ozet('brachialis'), { origo: ['humerus'], insersiyo: ['ulna'] });
});

test('alt üye kasları origo ve insersiyo alanlarını gösterir', () => {
  // Ligamentum patellae TA2'de m. quadriceps femoris'in altındadır; alanları kasın kartında da görünür.
  assert.deepEqual(ozet('quadriceps_femoris'), { origo: ['os_coxae', 'femur'], insersiyo: ['patella'], tutunma: ['tibia', 'patella'] });
  assert.deepEqual(ozet('articularis_genus'), { origo: ['femur'] });
  // M. psoas minor iliopsoas'ın altındadır ama trochanter minor'deki ortak insersiyoya katılmaz.
  assert.deepEqual(ozet('psoas_minor'), {});
  assert.deepEqual(ozet('gastrocnemius', 'sag'), { origo: ['femur'], insersiyo: ['calcaneus'] });
  assert.deepEqual(ozet('tibialis_anterior'), { origo: ['tibia'], insersiyo: ['os_metatarsi_1', 'os_cuneiforme_mediale'] });
});

test('ortak kirişin alanı ona bağlı her kasta görünür', () => {
  for (const id of ['flexor_radialis_carpi', 'palmaris_longus']) assert.ok(ozet(id).origo?.includes('humerus'), id);
  for (const id of ['extensor_digitorum', 'extensor_digiti_minimi']) assert.ok(ozet(id).origo?.includes('humerus'), id);
});

test('kemik kartı: tutunan kaslar türlerine göre', () => {
  const humerus = ozet('humerus');
  assert.ok(humerus.insersiyo.includes('deltoideus'));
  assert.ok(humerus.origo.includes('brachialis'));
  assert.ok(ozet('calcaneus').tutunma?.includes('ligamentum_plantare_longum'));
});

test('üst ve alt üye kaslarının çoğunun alanı var', () => {
  for (const bolge of ['ust-ekstremite', 'alt-ekstremite']) {
    const kaslar = dizin.gorunur.filter((y) => y.sistem === 'kas' && y.bolge === bolge && (y.tur === 'kas' || y.tur === 'kas-bolumu'));
    const alanli = kaslar.filter((y) => gosterilecekAlanlar(yd, y, null, dizin.kimlikten, dizin.cocuklar).length > 0);
    assert.ok(kaslar.length > 40, bolge);
    assert.ok(alanli.length / kaslar.length >= 0.9, `${bolge}: ${alanli.length} / ${kaslar.length}`);
  }
});

test('her alan iki yandadır (kaynakta tek yanı olan alan aynalanır)', () => {
  const satirlar = readFileSync(path.join(kok, YAPISMA_TABLOSU), 'utf8').trim().split('\n');
  assert.ok(satirlar.length > 700);
  const yanlar = new Map();
  for (const a of veri.alanlar) {
    const temel = a.ag.replace(/_(sag|sol)$/, '');
    yanlar.set(temel, [...(yanlar.get(temel) ?? []), a.taraf].sort());
  }
  for (const [temel, y] of yanlar) assert.deepEqual(y, ['sag', 'sol'], temel);
});

test('yeri kuşkulu alan yalnız taslak görünümünde dizine girer (209. karar)', () => {
  /** @type {import('../site/js/yapisma.js').YapismaDosyasi} */
  const dosya = {
    surum: 1, lisans: 'CC BY-SA 4.0', atif: '',
    alanlar: [
      { ag: 'a_o_sag', yapilar: ['frontalis'], tur: 'origo', taraf: 'sag', kemik: 'os_frontale', taslak: true },
      { ag: 'b_e_sag', yapilar: ['frontalis'], tur: 'insersiyo', taraf: 'sag', kemik: 'os_nasale' },
    ],
  };
  assert.deepEqual(yapismaDizini(dosya).alanlar.map((a) => a.ag), ['b_e_sag']);
  assert.equal(yapismaDizini(dosya).kemikten.has('os_frontale'), false);
  assert.deepEqual(yapismaDizini(dosya, true).alanlar.map((a) => a.ag), ['a_o_sag', 'b_e_sag']);

  // Yayın kopyası: yeri kuşkulu alan dosyadan çıkar; taslak görünümü de onu göstermez (276).
  const yayin = yayinYapismalari(dosya);
  assert.deepEqual(yayin.alanlar.map((a) => a.ag), ['b_e_sag']);
  assert.deepEqual(yapismaDizini(yayin, true).alanlar, yapismaDizini(dosya, false).alanlar);
  assert.equal(yayin.atif, dosya.atif);
  assert.equal(dosya.alanlar.length, 2, 'süzgeç girdiyi değiştirmez');
});
