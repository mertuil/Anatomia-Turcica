// @ts-check
// Kemik işaretleri: hangi işaretin gösterileceği ve kartın listesi (site/js/isaret.js),
// sayfanın verisi (site/veri/isaretler.json) ve onu üreten tablo (veri-hatti/isaret-tablosu.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gosterilecekIsaretler, isaretAdayi, isaretAdi, isaretDizini, isaretGruplari, yayinIsaretleri } from '../site/js/isaret.js';
import { cocukDizini } from '../site/js/veri.js';
import { ISARET_DOSYASI, ISARET_TABLOSU, isaretVerisi } from '../veri-hatti/isaret-tablosu.mjs';
import { csvOku } from '../veri-hatti/ortak.mjs';
import { veriOku } from '../veri-hatti/dogrula.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * @typedef {import('../site/js/veri.js').Yapi} Yapi
 * @typedef {import('../site/js/isaret.js').Isaret} Isaret
 */

/**
 * Sınama için kayıt; grup olmayan kaydın modeli vardır.
 * @param {string} id @param {string} tur @param {string} sistem @param {string | null} ust
 * @param {'cift' | 'tek'} [taraf] @param {number | null} [ta2]
 * @returns {Yapi}
 */
function kayit(id, tur, sistem, ust, taraf = 'cift', ta2 = null) {
  /** @type {Yapi} */
  const y = { id, ta2, tur, sistem, ust, taraf, ad: { la: id }, adYayinda: true, trOnayli: false };
  if (tur !== 'grup') y.model = { dosya: 'iskelet', aglar: taraf === 'cift' ? [`${id}_sag`, `${id}_sol`] : [id] };
  return y;
}

/**
 * @param {string} id @param {number} ta2 @param {string} kemik
 * @param {{ degisken?: true, denetlendi?: boolean, tek?: boolean }} [secenek]
 * @returns {Isaret}
 */
function isaret(id, ta2, kemik, { degisken, denetlendi = true, tek = false } = {}) {
  const nokta = (/** @type {'sag' | 'sol' | 'tek'} */ taraf) => ({ taraf, konum: [0, 1, 0], normal: [0, 0, 1] });
  /** @type {Isaret} */
  const i = { id, ta2, kemik, ad: { la: `La ${id}`, en: `En ${id}` }, denetlendi, noktalar: tek ? [nokta('tek')] : [nokta('sag'), nokta('sol')] };
  if (degisken) i.degisken = true;
  return i;
}

// Küçük bir örnek: alt ekstremite kemiklerinin grubu, iki çift kemik, orta hatta bir kemik,
// bir kas; femurda değişken bir işaret ve adı denetlenmemiş bir işaret.
const ornekKayitlar = [
  kayit('ossa_membri_inferioris', 'grup', 'iskelet', null, 'cift'),
  kayit('tibia', 'kemik', 'iskelet', 'ossa_membri_inferioris', 'cift', 1400),
  kayit('femur', 'kemik', 'iskelet', 'ossa_membri_inferioris', 'cift', 1360),
  kayit('os_sacrum', 'kemik', 'iskelet', null, 'tek', 1100),
  kayit('quadriceps', 'kas', 'kas', null),
];
const ornekIsaretler = [
  isaret('tuberositas_tibiae', 1410, 'tibia'),
  isaret('trochanter_major', 1362, 'femur'),
  isaret('trochanter_tertius', 1367, 'femur', { degisken: true }),
  isaret('linea_aspera', 1370, 'femur', { denetlendi: false }),
  isaret('promontorium', 1105, 'os_sacrum', { tek: true }),
];
const dosya = { surum: 1, lisans: 'CC BY-SA 4.0', atif: '', isaretler: ornekIsaretler };
const kimlikten = new Map(ornekKayitlar.map((y) => [y.id, y]));
const cocuklar = cocukDizini(ornekKayitlar);
const yapi = (/** @type {string} */ id) => /** @type {Yapi} */ (kimlikten.get(id));
const kimlikler = (/** @type {{ isaret: Isaret }[]} */ liste) => liste.map((g) => g.isaret.id);

test('kalıplı işaret: adı ad dosyasından gelir, kalıp onaylanmadıkça yalnız taslakta görünür, terimin tek noktasının yerini alır (334)', () => {
  const genel = isaret('incisurae_costales', 1136, 'corpus_sterni', { tek: true });
  const parca = (/** @type {number} */ no) => ({ ...isaret(`incisura_costalis_${no}`, 1136, 'corpus_sterni'), kalip: 'incisura-costalis' });
  const kdosya = { surum: 1, lisans: 'CC BY-SA 4.0', atif: '', isaretler: [genel, parca(2), parca(3)] };
  const ad = (/** @type {number} */ no) => ({ id: `incisura_costalis_${no}`, kalip: 'incisura-costalis', la: `Incisura costalis ${no}`, en: `Costal notch ${no}`, yakinTa2: 1136, dogrulandi: false });
  const adDosyasi = (/** @type {boolean} */ onay) => ({ kaliplar: [{ id: 'incisura-costalis', dogrulandi: onay }], adlar: [ad(2), ad(3)] });
  const sternum = (/** @type {any} */ d) => d.kemikten.get('corpus_sterni')?.map((/** @type {Isaret} */ i) => i.id);

  // Onaysız kalıp: yayında genel işaret kalır, kalıplılar girmez.
  assert.deepEqual(sternum(isaretDizini(kdosya, false, adDosyasi(false))), ['incisurae_costales']);
  // Ad dosyası yoksa (ya da ad yayın kopyasından çıkmışsa) kalıplı işaret taslakta da girmez.
  assert.deepEqual(sternum(isaretDizini(kdosya, true, null)), ['incisurae_costales']);
  // Taslakta ya da onaylı kalıpta: kalıplılar adlarıyla gelir, genel işaret çıkar.
  for (const d of [isaretDizini(kdosya, true, adDosyasi(false)), isaretDizini(kdosya, false, adDosyasi(true))]) {
    assert.deepEqual(sternum(d), ['incisura_costalis_2', 'incisura_costalis_3']);
    assert.equal(d.kimlikten.has('incisurae_costales'), false);
    assert.deepEqual(d.kimlikten.get('incisura_costalis_3')?.ad, { la: 'Incisura costalis 3', en: 'Costal notch 3' });
  }
  assert.equal(kdosya.isaretler[1].ad.la, 'La incisura_costalis_2', 'girdi değişmez');
});

test('adı denetlenmemiş işaret yalnız taslak görünümünde dizine girer', () => {
  assert.equal(isaretDizini(dosya, false).kimlikten.has('linea_aspera'), false);
  assert.equal(isaretDizini(dosya, true).kimlikten.has('linea_aspera'), true);
  assert.deepEqual(isaretDizini(dosya, false).kemikten.get('femur')?.map((i) => i.id), ['trochanter_major', 'trochanter_tertius']);

  // Yayın kopyası: denetlenmemiş işaret dosyadan çıkar; taslak görünümü de onu göstermez (276).
  const yayin = yayinIsaretleri(dosya);
  assert.equal(yayin.isaretler.some((i) => i.id === 'linea_aspera'), false);
  assert.deepEqual([...isaretDizini(yayin, true).kimlikten.keys()], [...isaretDizini(dosya, false).kimlikten.keys()]);
  assert.ok(dosya.isaretler.some((i) => i.id === 'linea_aspera'), 'süzgeç girdiyi değiştirmez');
});

test('işaret verisi iskeletin kayıtları, kıkırdaklar ve dişler için indirilir', () => {
  assert.equal(isaretAdayi({ sistem: 'iskelet', tur: 'kemik' }), true);
  assert.equal(isaretAdayi({ sistem: 'iskelet', tur: 'grup' }), true);
  assert.equal(isaretAdayi({ sistem: 'solunum', tur: 'kikirdak' }), true);
  assert.equal(isaretAdayi({ sistem: 'sindirim', tur: 'dis' }), true);
  assert.equal(isaretAdayi({ sistem: 'kas', tur: 'kas' }), false);
  assert.equal(isaretAdayi({ sistem: 'eklem', tur: 'bag' }), false);
});

test('seçili kemiğin işaretleri TA2 sırasıyla; çift kemikte seçilen yanın noktaları', () => {
  const dizin = isaretDizini(dosya, false);
  const sag = gosterilecekIsaretler(dizin, yapi('femur'), 'sag', cocuklar);
  assert.deepEqual(kimlikler(sag), ['trochanter_major', 'trochanter_tertius']);
  assert.ok(sag.every((g) => g.noktalar.length === 1 && g.noktalar[0].taraf === 'sag'));
  const ikisi = gosterilecekIsaretler(dizin, yapi('femur'), null, cocuklar);
  assert.ok(ikisi.every((g) => g.noktalar.map((n) => n.taraf).join() === 'sag,sol'));
  const tek = gosterilecekIsaretler(dizin, yapi('os_sacrum'), null, cocuklar);
  assert.deepEqual(tek.map((g) => g.noktalar.map((n) => n.taraf).join()), ['tek']);
});

test('grup seçilince kapsadığı kemiklerin işaretleri gelir; kasın işareti olmaz', () => {
  const dizin = isaretDizini(dosya, true);
  const grup = gosterilecekIsaretler(dizin, yapi('ossa_membri_inferioris'), 'sol', cocuklar);
  assert.deepEqual(kimlikler(grup), ['trochanter_major', 'trochanter_tertius', 'linea_aspera', 'tuberositas_tibiae']);
  assert.ok(grup.every((g) => g.noktalar.every((n) => n.taraf === 'sol')));
  assert.deepEqual(gosterilecekIsaretler(dizin, yapi('quadriceps'), 'sag', cocuklar), []);
});

test('kartın listesi kemiğe göre gruplanır; değişken işaretler ayrı durur', () => {
  const dizin = isaretDizini(dosya, false);
  const gruplar = isaretGruplari(gosterilecekIsaretler(dizin, yapi('ossa_membri_inferioris'), 'sag', cocuklar), kimlikten);
  assert.deepEqual(gruplar.map((g) => g.kemik.id), ['femur', 'tibia'], 'kemikler TA2 sırasıyla');
  assert.deepEqual(gruplar[0].isaretler.map((i) => i.id), ['trochanter_major']);
  assert.deepEqual(gruplar[0].degiskenler.map((i) => i.id), ['trochanter_tertius']);
  // Kaydı görünmeyen kemiğin işaretleri listeye girmez.
  const gorunen = new Map([...kimlikten].filter(([id]) => id !== 'tibia'));
  assert.deepEqual(isaretGruplari(gosterilecekIsaretler(dizin, yapi('ossa_membri_inferioris'), 'sag', cocuklar), gorunen).map((g) => g.kemik.id), ['femur']);
});

test('işaretin adı terim diline göre; Türkçe seçiliyken Latince ad gösterilir', () => {
  const i = ornekIsaretler[0];
  assert.deepEqual(isaretAdi(i, 'la'), { ad: 'La tuberositas_tibiae', dil: 'la' });
  assert.deepEqual(isaretAdi(i, 'en'), { ad: 'En tuberositas_tibiae', dil: 'en' });
  assert.deepEqual(isaretAdi(i, 'tr'), { ad: 'La tuberositas_tibiae', dil: 'la' });
  assert.deepEqual(isaretAdi({ ...i, ad: { la: 'Crista', en: ' ' } }, 'en'), { ad: 'Crista', dil: 'la' });
  const ekli = { ...i, ad: { la: 'Processus transversus', en: 'Transverse process' }, adEk: { la: 'Processus costalis', en: 'Costal process' } };
  assert.deepEqual(isaretAdi(ekli, 'tr'), { ad: 'Processus transversus (Processus costalis)', dil: 'la' });
  assert.deepEqual(isaretAdi(ekli, 'en'), { ad: 'Transverse process (Costal process)', dil: 'en' });
});

test('yayınlanan işaret verisi tablodan üretilmiştir ve her işaretin kemiği veriyi indirten bir kayıttır', () => {
  const tablo = readFileSync(path.join(kok, ISARET_TABLOSU), 'utf8');
  const uretilen = isaretVerisi(tablo);
  assert.deepEqual(uretilen.hatalar, []);
  assert.equal(readFileSync(path.join(kok, ISARET_DOSYASI), 'utf8'), uretilen.metin);
  const { yapilar } = veriOku();
  const kayitlar = new Map(yapilar.map((y) => [y.id, y]));
  for (const i of uretilen.isaretler) {
    const k = kayitlar.get(i.kemik);
    assert.ok(k, `${i.id}: kemiği ${i.kemik} yok`);
    assert.ok(isaretAdayi(k), `${i.id}: kemiği ${i.kemik} (${k.sistem}, ${k.tur}) seçilince veri inmez`);
  }
});

test('eşleme tablosu: alınan noktalar eşik içinde, sol nokta yalnız çift kemikte, dışarıda kalanın gerekçesi var', () => {
  const satirlar = csvOku(readFileSync(path.join(kok, ISARET_TABLOSU), 'utf8'));
  const esik = JSON.parse(readFileSync(path.join(kok, 'veri-hatti/kurallar/isaret.json'), 'utf8')).esikMm;
  const { yapilar } = veriOku();
  const kayitlar = new Map(yapilar.map((y) => [y.id, y]));
  for (const s of satirlar) {
    if (s.islem === 'disarida') {
      assert.ok(s.not.trim(), `${s.z_anatomy_adi}: gerekçe yok`);
      continue;
    }
    assert.ok(['al', 'aynala'].includes(s.islem), `${s.z_anatomy_adi}: işlem ${s.islem}`);
    if (s.islem === 'al') {
      assert.ok(['uc', 'etiket'].includes(s.yontem), `${s.z_anatomy_adi}: yöntem ${s.yontem}`);
      assert.ok(Number(s.uzaklik_mm) <= esik, `${s.z_anatomy_adi}: ${s.uzaklik_mm} mm`);
      assert.equal(s.taraf, kayitlar.get(s.kemik)?.taraf === 'cift' ? 'sag' : 'tek', s.z_anatomy_adi);
    } else {
      assert.equal(s.taraf, 'sol', s.z_anatomy_adi);
      assert.equal(kayitlar.get(s.kemik)?.taraf, 'cift', s.z_anatomy_adi);
    }
  }
});

test('kemik bölgeleri (332): kemiğe göre dizilir, yayında yalnız denetlenmiş adlar kalır, kurallar modelde var olan yapılara bakar', () => {
  /** @type {import('../site/js/isaret.js').IsaretDosyasi} */
  const dosya = JSON.parse(readFileSync(path.join(kok, ISARET_DOSYASI), 'utf8'));
  const kimlik = new Set(veriOku().yapilar.map((y) => y.id));
  for (const b of dosya.bolgeler ?? []) {
    assert.ok(kimlik.has(b.kemik), `${b.kemik} yapı değil`);
    for (const y of b.komsu?.yapilar ?? []) assert.ok(kimlik.has(y), `${b.kemik}: komşu ${y} yapı değil`);
    assert.ok(b.komsu || b.tohumlar, `${b.kemik}/${b.ta2}: ne komşu ne tohum var`);
  }
  const sternum = isaretDizini(dosya, false).bolgeler.get('corpus_sterni') ?? [];
  assert.deepEqual(sternum.map((b) => b.ta2), [1136, 1717, 1716]);
  const sahte = { ...dosya, bolgeler: [...(dosya.bolgeler ?? []), { ...sternum[0], ta2: 9, denetlendi: false }] };
  assert.equal(yayinIsaretleri(sahte).bolgeler?.some((b) => b.ta2 === 9), false);
  assert.equal(isaretDizini(sahte, false).bolgeler.get('corpus_sterni')?.some((b) => b.ta2 === 9), false);
  assert.equal(isaretDizini(sahte, true).bolgeler.get('corpus_sterni')?.some((b) => b.ta2 === 9), true);
});
