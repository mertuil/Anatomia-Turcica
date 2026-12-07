// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALT_KATMANLAR, DERINLIK_SIRASI, OBUR_ALT, SISTEM_SIRASI, agKatmanlari, altAcik, altAyarla, altKatmanKimligi, gerekenModeller,
  altGorunur, ilkDurum, kapaliAglar, katmanlariKur, modelBoyutu, modelsizKapat, opaklikAyarla, ortenAltlar, sistemAyarla,
} from '../site/js/katman.js';
import { kisayolTusu } from '../site/js/katman-arayuz.js';

/** @typedef {import('../site/js/veri.js').TemelYapi} TemelYapi */

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Kısa yoldan yapı kaydı.
 * @param {string} id @param {string} sistem @param {string} tur
 * @param {{ dosya?: string | null, cift?: boolean }} [secenek] dosya: null ise kaydın modeli yoktur
 * @returns {TemelYapi}
 */
function kayit(id, sistem, tur, { dosya = sistem, cift = false } = {}) {
  /** @type {TemelYapi} */
  const y = { id, ta2: null, tur, sistem, taraf: cift ? 'cift' : 'tek', denetlendi: false };
  if (dosya !== null) y.model = { dosya, aglar: cift ? [`${id}_sag`, `${id}_sol`] : [id] };
  return y;
}

/** Küçük bir sahne: iskelet (üç alt katman), kaslar (üç alt katman, biri ayrı dosyada), bir de tanımsız sistem. */
function ornek() {
  return [
    kayit('musculi', 'kas', 'grup', { dosya: null }),
    kayit('deltoideus', 'kas', 'kas', { cift: true }),
    kayit('caput_longum', 'kas', 'kas-bolumu', { cift: true }),
    kayit('tendo_calcaneus', 'kas', 'tendon', { cift: true }),
    kayit('fascia_lata', 'kas', 'fasya', { cift: true }),
    kayit('tractus_iliotibialis', 'kas', 'fasya', { cift: true }),
    kayit('bursa_x', 'kas', 'bursa', { dosya: 'kas-ek' }),
    kayit('femur', 'iskelet', 'kemik', { cift: true }),
    kayit('sternum', 'iskelet', 'kemik'),
    kayit('cartilago_costalis_1', 'iskelet', 'kikirdak', { cift: true }),
    kayit('dens_caninus', 'iskelet', 'dis', { cift: true }),
    kayit('tuhaf', 'iskelet', 'organ'),
    kayit('yeni_sey', 'yenisistem', 'organ'),
  ];
}

test('sistem sıraları: panel sırası ve çizim sırası aynı sistemleri içerir; şemadaki sistemlerle aynıdır', () => {
  assert.deepEqual([...DERINLIK_SIRASI].sort(), [...SISTEM_SIRASI].sort());
  assert.equal(new Set(SISTEM_SIRASI).size, SISTEM_SIRASI.length);
  const sema = JSON.parse(readFileSync(path.join(kok, 'sema/yapilar.schema.json'), 'utf8'));
  const yapiSemasi = sema.$defs?.yapi ?? sema.properties.yapilar.items;
  assert.deepEqual([...yapiSemasi.properties.sistem.enum].sort(), [...SISTEM_SIRASI].sort());
  const turler = new Set(yapiSemasi.properties.tur.enum);
  for (const [sistem, altlar] of Object.entries(ALT_KATMANLAR)) {
    assert.ok(SISTEM_SIRASI.includes(sistem), sistem);
    for (const alt of altlar) {
      assert.ok(alt.turler?.length || alt.altinda?.length, `${sistem}/${alt.id}: koşulu yok`);
      for (const tur of alt.turler ?? []) assert.ok(turler.has(tur), `${sistem}/${alt.id}: "${tur}" şemada yok`);
    }
    // Yalnız türe bakan tanımlarda bir tür tek alt katmandadır ("altinda" koşullular önce denenir).
    const hepsi = altlar.filter((a) => !a.altinda).flatMap((a) => a.turler ?? []);
    assert.equal(new Set(hepsi).size, hepsi.length, `${sistem}: bir tür iki alt katmanda`);
  }
});

test('altKatmanKimligi: "altinda" koşulu kaydın üst zincirine bakar ve türden önce denenir', () => {
  const kayitlar = new Map([
    ['oculus', { ust: null }], ['bulbus_oculi', { ust: 'oculus' }], ['auris', { ust: null }],
    ['systema_respiratorium', { ust: null }], ['pleura', { ust: 'systema_respiratorium' }],
  ]);
  assert.equal(altKatmanKimligi({ id: 'lens', sistem: 'duyu', tur: 'organ-bolumu', ust: 'bulbus_oculi' }, kayitlar), 'duyu/goz');
  assert.equal(altKatmanKimligi({ id: 'auris', sistem: 'duyu', tur: 'organ' }, kayitlar), 'duyu/kulak');
  assert.equal(altKatmanKimligi({ id: 'x', sistem: 'duyu', tur: 'organ', ust: 'yok' }, kayitlar), `duyu/${OBUR_ALT}`);
  // Plevra bir zardır; gırtlağın zarları kıkırdaklarla birlikteyken plevra kendi alt katmanındadır.
  assert.equal(altKatmanKimligi({ id: 'pleura', sistem: 'solunum', tur: 'zar', ust: 'systema_respiratorium' }, kayitlar), 'solunum/plevra');
  assert.equal(altKatmanKimligi({ id: 'membrana_quadrangularis', sistem: 'solunum', tur: 'zar', ust: 'x' }, kayitlar), 'solunum/kikirdak');
  // Üst zinciri döngülü olsa da biter.
  const dongu = new Map([['a', { ust: 'b' }], ['b', { ust: 'a' }]]);
  assert.equal(altKatmanKimligi({ id: 'a', sistem: 'duyu', tur: 'organ', ust: 'b' }, dongu), `duyu/${OBUR_ALT}`);
  // İki koşulu birlikte taşıyan tanım, yalnız "altinda" koşullu tanımdan önce denenir:
  // karaciğerin segmentleri kendi alt katmanındadır, karaciğerin kendisi bezlerle birliktedir.
  const karaciger = new Map([['systema_digestorium', { ust: null }], ['hepar', { ust: 'systema_digestorium' }]]);
  assert.equal(altKatmanKimligi({ id: 'segmentum_posterius_hepatis', sistem: 'sindirim', tur: 'organ-bolumu', ust: 'hepar' }, karaciger), 'sindirim/segment');
  assert.equal(altKatmanKimligi({ id: 'hepar', sistem: 'sindirim', tur: 'organ', ust: 'systema_digestorium' }, karaciger), 'sindirim/bez');
});

test('kapaliAglar: "yerine" alt katmanı açıkken bütün ağ çizilmez, kapalıyken bölümleri çizilmez', () => {
  /** @type {TemelYapi[]} */
  const temel = [
    kayit('systema_digestorium', 'sindirim', 'grup', { dosya: null }),
    { ...kayit('hepar', 'sindirim', 'organ'), ust: 'systema_digestorium' },
    { ...kayit('segmentum_1', 'sindirim', 'organ-bolumu'), ust: 'hepar' },
    { ...kayit('segmentum_2', 'sindirim', 'organ-bolumu'), ust: 'hepar' },
    { ...kayit('gaster', 'sindirim', 'organ'), ust: 'systema_digestorium' },
  ];
  const katmanlar = katmanlariKur(temel);
  const segment = katmanlar[0].altlar.find((a) => a.id === 'sindirim/segment');
  assert.deepEqual(segment?.aglar, ['segmentum_1', 'segmentum_2']);
  assert.deepEqual(segment?.yerine, ['hepar']);
  assert.equal(segment?.varsayilan, false);
  // Sistem açılınca segmentler kapalı gelir; karaciğer bütün olarak çizilir.
  const durum = sistemAyarla(ilkDurum(katmanlar, []), 'sindirim', true, katmanlar);
  assert.deepEqual([...kapaliAglar(katmanlar, durum)].sort(), ['segmentum_1', 'segmentum_2']);
  // Segmentler açılınca bütün ağın yerini alır; tek tek eklenen bütün ağ yine çizilir.
  const segmentli = altAyarla(katmanlar, durum, 'sindirim/segment', true);
  assert.deepEqual([...kapaliAglar(katmanlar, segmentli)], ['hepar']);
  assert.equal(kapaliAglar(katmanlar, segmentli, new Set(['hepar'])).size, 0);
  // Sistem kapalıyken hepsi kapalıdır.
  assert.equal(kapaliAglar(katmanlar, sistemAyarla(segmentli, 'sindirim', false)).size, 4);
});

test('kapaliAglar: kapalı alt katmanın yapısı tek başına eklenince de "yerine" kuralı işler', () => {
  /** @type {TemelYapi[]} */
  const temel = [
    kayit('systemata_genitalia', 'urogenital', 'grup', { dosya: null }),
    { ...kayit('systema_genitale_masculinum', 'urogenital', 'grup', { dosya: null }), ust: 'systemata_genitalia' },
    { ...kayit('systema_genitale_femininum', 'urogenital', 'grup', { dosya: null }), ust: 'systemata_genitalia' },
    { ...kayit('prostata', 'urogenital', 'organ'), ust: 'systema_genitale_masculinum' },
    { ...kayit('ductus_deferens', 'urogenital', 'organ', { cift: true }), ust: 'systema_genitale_masculinum' },
    { ...kayit('uterus', 'urogenital', 'organ', { dosya: 'genital-hra' }), ust: 'systema_genitale_femininum' },
  ];
  const katmanlar = katmanlariKur(temel);
  const altlar = katmanlar[0].altlar;
  const erkek = altlar.find((a) => a.id === 'urogenital/genital');
  const kadin = altlar.find((a) => a.id === 'urogenital/kadin');
  assert.ok(erkek && kadin);
  assert.deepEqual(kadin.yerine.sort(), ['ductus_deferens_sag', 'ductus_deferens_sol', 'prostata']);
  const durum = sistemAyarla(ilkDurum(katmanlar, []), 'urogenital', true, katmanlar);
  // Kadın alt katmanı kapalı; uterus aramadan tek başına eklenince erkek organları çizilmez.
  assert.deepEqual([...kapaliAglar(katmanlar, durum)], ['uterus']);
  const ekli = kapaliAglar(katmanlar, durum, new Set(['uterus']));
  assert.deepEqual([...ekli].sort(), ['ductus_deferens_sag', 'ductus_deferens_sol', 'prostata']);
  // Panel kutusu gerçek durumu gösterir: erkek alt katmanı açık ama çizilmiyor.
  assert.equal(altAcik(erkek, durum), true);
  assert.equal(altGorunur(erkek, durum, ekli), false);
  assert.equal(altGorunur(erkek, durum, kapaliAglar(katmanlar, durum)), true);
  const kadinli = altAyarla(katmanlar, durum, 'urogenital/kadin', true);
  assert.equal(altGorunur(erkek, kadinli, kapaliAglar(katmanlar, kadinli)), false);
  assert.equal(altGorunur(kadin, kadinli, kapaliAglar(katmanlar, kadinli)), true);
  // Prostat istenince yerine geçen alt katman bulunur (ana.js onu kapatır).
  assert.deepEqual(ortenAltlar(katmanlar, ['prostata']).map((a) => a.id), ['urogenital/kadin']);
  assert.deepEqual(ortenAltlar(katmanlar, ['uterus']), []);
});

test('altKatmanKimligi: tür alt katmanı belirler; tanımsız tür "diğer"e düşer; ayrıksılar kaslarla birliktedir', () => {
  assert.equal(altKatmanKimligi({ id: 'femur', sistem: 'iskelet', tur: 'kemik' }), 'iskelet/kemik');
  assert.equal(altKatmanKimligi({ id: 'manubrium', sistem: 'iskelet', tur: 'kemik-bolumu' }), 'iskelet/kemik');
  assert.equal(altKatmanKimligi({ id: 'x', sistem: 'kas', tur: 'tendon-kilifi' }), 'kas/bursa');
  assert.equal(altKatmanKimligi({ id: 'fascia_lata', sistem: 'kas', tur: 'fasya' }), 'kas/fasya');
  assert.equal(altKatmanKimligi({ id: 'tractus_iliotibialis', sistem: 'kas', tur: 'fasya' }), 'kas/kas');
  assert.equal(altKatmanKimligi({ id: 'x', sistem: 'iskelet', tur: 'organ' }), `iskelet/${OBUR_ALT}`);
  assert.equal(altKatmanKimligi({ id: 'x', sistem: 'yenisistem', tur: 'organ' }), `yenisistem/${OBUR_ALT}`);
});

test('katmanlariKur: sistemler panel sırasıyla, alt katmanlar tanım sırasıyla; modeli olmayan kayıt girmez', () => {
  const katmanlar = katmanlariKur(ornek());
  assert.deepEqual(katmanlar.map((k) => k.sistem), ['iskelet', 'kas', 'yenisistem']);
  const [iskelet, kas, yeni] = katmanlar;
  assert.deepEqual(iskelet.altlar.map((a) => a.id), ['iskelet/kemik', 'iskelet/kikirdak', 'iskelet/dis', 'iskelet/diger']);
  assert.deepEqual(kas.altlar.map((a) => a.id), ['kas/kas', 'kas/fasya', 'kas/bursa']);
  assert.deepEqual(yeni.altlar.map((a) => a.id), ['yenisistem/diger']);
  assert.deepEqual(iskelet.altlar[0].aglar, ['femur_sag', 'femur_sol', 'sternum']);
  assert.equal(iskelet.altlar[0].yapiSayisi, 2);
  assert.equal(iskelet.yapiSayisi, 5);
  assert.equal(kas.yapiSayisi, 6, 'başlık kaydı (modeli yok) sayılmaz');
  assert.deepEqual(kas.altlar[0].aglar.sort(), ['caput_longum_sag', 'caput_longum_sol', 'deltoideus_sag', 'deltoideus_sol', 'tendo_calcaneus_sag', 'tendo_calcaneus_sol', 'tractus_iliotibialis_sag', 'tractus_iliotibialis_sol']);
  assert.deepEqual(kas.modeller, ['kas', 'kas-ek']);
  assert.deepEqual(kas.altlar.map((a) => a.varsayilan), [true, false, false]);
  assert.deepEqual(katmanlariKur([]), []);
});

test('agKatmanlari: ağ adından sistem ve alt katman', () => {
  const dizin = agKatmanlari(katmanlariKur(ornek()));
  assert.deepEqual(dizin.get('femur_sol'), { sistem: 'iskelet', alt: 'iskelet/kemik' });
  assert.deepEqual(dizin.get('bursa_x'), { sistem: 'kas', alt: 'kas/bursa' });
  assert.equal(dizin.get('musculi'), undefined);
  assert.equal(dizin.size, 20);
});

test('ilkDurum: modeli ilk açılışta yüklenen sistemler açık; varsayılanı kapalı alt katmanlar kapalı', () => {
  const katmanlar = katmanlariKur(ornek());
  const durum = ilkDurum(katmanlar, ['iskelet']);
  assert.deepEqual([...durum.acik], ['iskelet']);
  assert.deepEqual([...durum.altKapali].sort(), ['kas/bursa', 'kas/fasya']);
  assert.equal(durum.opaklik.size, 0);
  assert.deepEqual(gerekenModeller(katmanlar, durum), ['iskelet']);
  // Kasın varsayılan alt katmanı yalnız "kas" dosyasını ister; "kas-ek" (bursalar) ilk açılışta gerekmez.
  assert.deepEqual([...ilkDurum(katmanlar, ['iskelet', 'kas']).acik], ['iskelet', 'kas']);
  assert.deepEqual([...ilkDurum(katmanlar, []).acik], []);
});

test('kapaliAglar: kapalı sistemin ve kapalı alt katmanın ağları çizilmez; tek tek eklenen çizilir', () => {
  const katmanlar = katmanlariKur(ornek());
  const durum = ilkDurum(katmanlar, ['iskelet']);
  const kapali = kapaliAglar(katmanlar, durum);
  assert.equal(kapali.has('femur_sag'), false);
  assert.equal(kapali.has('deltoideus_sag'), true);
  assert.equal(kapali.has('yeni_sey'), true);
  assert.equal(kapali.size, 12, 'kasın 11 ağı ve tanımsız sistemin ağı');
  const ekli = new Set(['deltoideus_sag']);
  const ekliyle = kapaliAglar(katmanlar, durum, ekli);
  assert.equal(ekliyle.has('deltoideus_sag'), false);
  assert.equal(ekliyle.has('deltoideus_sol'), true);
  // Kas açılınca kaslar çizilir; fasya ve bursa kapalı kalır.
  const kasli = sistemAyarla(durum, 'kas', true, katmanlar);
  const k2 = kapaliAglar(katmanlar, kasli);
  assert.deepEqual([...k2].sort(), ['bursa_x', 'fascia_lata_sag', 'fascia_lata_sol', 'yeni_sey']);
  assert.deepEqual(gerekenModeller(katmanlar, kasli).sort(), ['iskelet', 'kas']);
});

test('sistemAyarla: açar, kapatır, girdiyi değiştirmez; bütün alt katmanları kapalı sistem açılırken varsayılanlar geri gelir', () => {
  const katmanlar = katmanlariKur(ornek());
  const durum = ilkDurum(katmanlar, ['iskelet']);
  const acik = sistemAyarla(durum, 'kas', true, katmanlar);
  assert.deepEqual([...acik.acik].sort(), ['iskelet', 'kas']);
  assert.deepEqual([...durum.acik], ['iskelet'], 'girdi değişmedi');
  assert.deepEqual([...sistemAyarla(acik, 'iskelet', false).acik], ['kas']);
  assert.equal(acik.altKapali, durum.altKapali, 'alt katman seçimi aynen kalır');

  // Kullanıcı kasın bütün alt katmanlarını kapatıp sistemi kapattı; yeniden açınca boş sahne kalmaz.
  let hepsiKapali = altAyarla(katmanlar, acik, 'kas/kas', false);
  hepsiKapali = sistemAyarla(hepsiKapali, 'kas', false);
  const yeniden = sistemAyarla(hepsiKapali, 'kas', true, katmanlar);
  assert.deepEqual([...yeniden.altKapali].sort(), ['kas/bursa', 'kas/fasya']);
  // Katmanlar verilmezse alt katmanlara dokunulmaz.
  assert.equal(sistemAyarla(hepsiKapali, 'kas', true).altKapali.has('kas/kas'), true);
});

test('altAyarla: alt katmanı açar ve kapatır; kapalı sistemde açılan alt katman tek başına gelir', () => {
  const katmanlar = katmanlariKur(ornek());
  const durum = ilkDurum(katmanlar, ['iskelet']);
  const dissiz = altAyarla(katmanlar, durum, 'iskelet/dis', false);
  assert.equal(dissiz.altKapali.has('iskelet/dis'), true);
  assert.equal(kapaliAglar(katmanlar, dissiz).has('dens_caninus_sag'), true);
  assert.equal(altAcik(katmanlar[0].altlar[2], dissiz), false);
  assert.equal(altAyarla(katmanlar, dissiz, 'iskelet/dis', true).altKapali.has('iskelet/dis'), false);

  // Kas sistemi kapalıyken yalnız fasyalar istenir: sistem açılır, öbür alt katmanları kapalı kalır.
  const fasya = altAyarla(katmanlar, durum, 'kas/fasya', true);
  assert.equal(fasya.acik.has('kas'), true);
  assert.deepEqual([...fasya.altKapali].sort(), ['kas/bursa', 'kas/kas']);
  assert.deepEqual([...durum.altKapali].sort(), ['kas/bursa', 'kas/fasya'], 'girdi değişmedi');
  // Bursalar ayrı dosyadadır: açılınca o dosya da gerekir.
  const bursa = altAyarla(katmanlar, sistemAyarla(durum, 'kas', true, katmanlar), 'kas/bursa', true);
  assert.deepEqual(gerekenModeller(katmanlar, bursa).sort(), ['iskelet', 'kas', 'kas-ek']);
});

test('opaklikAyarla: 0,1 ile 1 arasına sıkıştırır; 1 ve geçersiz değer kaydı siler', () => {
  const bos = ilkDurum([], []);
  const yari = opaklikAyarla(bos, 'kas', 0.5);
  assert.equal(yari.opaklik.get('kas'), 0.5);
  assert.equal(bos.opaklik.size, 0, 'girdi değişmedi');
  assert.equal(opaklikAyarla(yari, 'kas', 0).opaklik.get('kas'), 0.1);
  assert.equal(opaklikAyarla(yari, 'kas', -3).opaklik.get('kas'), 0.1);
  assert.equal(opaklikAyarla(yari, 'kas', 1).opaklik.has('kas'), false);
  assert.equal(opaklikAyarla(yari, 'kas', 7).opaklik.has('kas'), false);
  assert.equal(opaklikAyarla(yari, 'kas', Number.NaN).opaklik.has('kas'), false);
  assert.equal(opaklikAyarla(yari, 'iskelet', 0.3).opaklik.get('kas'), 0.5, 'öbür sistem aynen kalır');
});

test('modelsizKapat: dosyası gelmeyen alt katman kapanır; açık alt katmanı kalmayan sistem kapanır', () => {
  const katmanlar = katmanlariKur(ornek());
  let durum = sistemAyarla(ilkDurum(katmanlar, ['iskelet']), 'kas', true, katmanlar);
  durum = altAyarla(katmanlar, durum, 'kas/bursa', true);

  // Yalnız bursaların dosyası gelmedi: bursalar kapanır, kaslar açık kalır.
  const bursasiz = modelsizKapat(katmanlar, durum, new Set(['kas-ek']));
  assert.equal(bursasiz.acik.has('kas'), true);
  assert.equal(bursasiz.altKapali.has('kas/bursa'), true);
  assert.equal(bursasiz.altKapali.has('kas/kas'), false);

  // Kas dosyası gelmedi: açık alt katmanların hepsi onu ister (bursa ayrı dosyada, ama o da gelmedi sayılmaz).
  const kassiz = modelsizKapat(katmanlar, durum, new Set(['kas', 'kas-ek']));
  assert.equal(kassiz.acik.has('kas'), false);
  assert.deepEqual([...kassiz.altKapali].sort(), [...durum.altKapali].sort(), 'alt katman seçimi kalır: yeniden denenince aynı sahne');
  assert.equal(kassiz.acik.has('iskelet'), true);
  assert.deepEqual(gerekenModeller(katmanlar, kassiz), ['iskelet']);

  assert.deepEqual(modelsizKapat(katmanlar, durum, new Set()), durum);
  assert.equal(durum.acik.has('kas'), true, 'girdi değişmedi');
});

test('modelBoyutu: dosyaların o düzeydeki toplam boyutu; bilinmeyen dosya sıfır sayılır', () => {
  const boyutlar = { iskelet: { hafif: 100, ayrintili: 300 }, kas: { hafif: 1000, ayrintili: 4000 } };
  assert.equal(modelBoyutu(['iskelet', 'kas'], boyutlar, 'hafif'), 1100);
  assert.equal(modelBoyutu(['kas'], boyutlar, 'ayrintili'), 4000);
  assert.equal(modelBoyutu([], boyutlar, 'hafif'), 0);
  assert.equal(modelBoyutu(['yok'], boyutlar, 'hafif'), 0);
});

test('kisayolTusu: ilk dokuz sistem 1-9, onuncusu 0, sonrakilerin kısayolu yok', () => {
  assert.equal(kisayolTusu(0), '1');
  assert.equal(kisayolTusu(8), '9');
  assert.equal(kisayolTusu(9), '0');
  assert.equal(kisayolTusu(10), '');
});
