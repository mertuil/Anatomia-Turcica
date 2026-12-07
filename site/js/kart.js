// @ts-check
// Yapı kartı. Bölümlerin sırası (KARARLAR 168; adlar için 159 ve 167):
//   1. Adlar: başlık adların dilinde (Türkçe arayüzde Latince, İngilizcede İngilizce);
//      Türkçe arayüzde onaylı Türkçe ad başlığın altında; öbür dillerdeki adlar altta.
//   2. Eylemler: odakla, izole et, gizle, karşılaştır.
//   3. Künye: TA2 kimliği, bölge, üst başlıklar, alt yapılar.
//   4. Veriden çıkan bölümler: kemik işaretleri, yapışma yerleri ya da tutunan kaslar.
//   5. Kart metni (yalnız onaylıysa) ve kaynakları.
// Kart metni onaylı değilse yalnız adlar, künye ve veriden çıkan bölümler görünür.
//
// Modeli olmayan kayıt iki türlüdür: başlık (tur: grup; "Ossa carpi") üyelerini,
// bölümleri ayrı modellenmiş yapı ("Musculus biceps brachii") bölümlerini kapsar.
import { el, simge } from './dom.js';
import { isaretAdi } from './isaret.js';
import { KART_BOLUMLERI, TERIM_DILLERI, adinDili, altAd, esanlamlar, kartGorunur, ustZinciri, yapiAdi } from './veri.js';

/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./veri.js').TerimDili} TerimDili
 * @typedef {import('./isaret.js').Isaret} Isaret
 * @typedef {import('./isaret.js').IsaretGrubu} IsaretGrubu
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 * @typedef {{
 *   yapi: Yapi, taraf: 'sag' | 'sol' | null, terimDili: TerimDili, arayuzDili: 'tr' | 'en', t: Ceviri,
 *   taslak: boolean, kimlikten: Map<string, Yapi>, altYapilar?: Yapi[], uyeSayisi: number, gizli: boolean, daraltilmis: boolean,
 *   hataAdresi: string | null, yapisma?: YapismaBolumu | null, isaret?: IsaretBolumu | null,
 *   olay: { kapat: () => void, odakla: () => void, izole: () => void, gizle: () => void,
 *           karsilastir: () => void, yapiSec: (yapi: Yapi) => void, daralt: () => void,
 *           isaretSec?: (id: string) => void }
 * }} KartGirdisi
 *   terimDili: adların dili; Türkçe arayüzde 'la', İngilizcede 'en' (dil.js, adDili)
 *   altYapilar: yapının doğrudan alt kayıtları, verideki (anatomik) sırayla
 *   hataAdresi: "Hata bildir" bağlantısının adresi (hata-bildir.js); null ise bağlantı yok
 *   yapisma: kas yapışma alanları bölümü; null ise bölüm yok
 *   isaret: kemik işaretleri bölümü; null ise bölüm yok
 */

/**
 * Kartın kas yapışma bölümü (yapisma.js, yapismaOzeti). Kas, kas bölümü ve bağ için
 * alanlarının durduğu kemikler; kemik için ona tutunan kaslar ve bağlar. İkisi de alan
 * türüne göre, sahnedeki rengin örneğiyle (renkler css/ana.css, js/yapisma-arayuz.js).
 * Veri ilk gerektiğinde indirildiği için önce "yükleniyor" durumu gelir.
 * @typedef {{ durum: 'yukleniyor' | 'hata', kemik: boolean }
 *   | { durum: 'hazir', kemik: boolean, gruplar: { tur: string, yapilar: Yapi[] }[] }} YapismaBolumu
 */

/**
 * Kartın kemik işaretleri bölümü (isaret.js, isaretGruplari): işaretlerin adları, birden
 * çok kemik varsa kemiğe göre gruplanmış; her bireyde bulunmayanlar (TA2'de parantezli)
 * ayrı. Ada basınca işaret modelde gösterilir, seçili ada yeniden basınca bırakılır.
 * Veri ilk gerektiğinde indirildiği için önce "yükleniyor" durumu gelir.
 * @typedef {{ durum: 'yukleniyor' | 'hata' }
 *   | { durum: 'hazir', gruplar: IsaretGrubu[], aktif: string | null }} IsaretBolumu
 */

/**
 * Terimi, diline göre işaretlenmiş bir öğe olarak verir (Latince terimler
 * ayrı yazı biçimiyle gösterilir, ekran okuyucu da dili bilir).
 * @param {string} etiket
 * @param {string} metin
 * @param {TerimDili} dil
 * @param {string} [sinif]
 */
export function terimOgesi(etiket, metin, dil, sinif = '') {
  return el(etiket, { sinif: `terim ${sinif}`.trim(), lang: dil }, metin);
}

/**
 * @param {string} simgeAdi
 * @param {string} metin
 * @param {() => void} tikla
 */
function eylemDugmesi(simgeAdi, metin, tikla) {
  return el('button', { type: 'button', sinif: 'dugme', onclick: tikla }, simge(/** @type {any} */ (simgeAdi)), el('span', {}, metin));
}

/**
 * Bir yapıyı açan bağlantı (karttaki öbür yapılar: üst başlık, yapışma yerleri).
 * @param {Yapi} hedef
 * @param {KartGirdisi} g
 */
function yapiBagi(hedef, g) {
  return el('button', { type: 'button', sinif: 'bag terim', lang: adinDili(hedef, g.terimDili), onclick: () => g.olay.yapiSec(hedef) }, yapiAdi(hedef, g.terimDili));
}

/** Künyedeki alt yapılar satırında baştan gösterilen bağlantı sayısı; fazlası bir düğmeyle açılır. */
const ALT_SINIRI = 12;

/**
 * Künyenin alt yapılar satırı: TA2'de yapının altında duran kayıtlar. Etiket her türde
 * aynıdır, çünkü bir damarın ya da sinirin altında dallarıyla birlikte bölümleri de durur
 * (Plexus brachialis altında Pars supraclavicularis gibi).
 * @param {KartGirdisi} g
 * @returns {HTMLElement | null}
 */
function altYapilarSatiri(g) {
  const altlar = g.altYapilar ?? [];
  if (!altlar.length) return null;
  const { t } = g;
  const dd = el('dd', { sinif: 'altYapilar' });
  altlar.forEach((alt, i) => {
    const bag = yapiBagi(alt, g);
    if (i >= ALT_SINIRI) bag.hidden = true;
    dd.append(bag);
  });
  if (altlar.length > ALT_SINIRI) {
    const dugme = el('button', { type: 'button', sinif: 'bag tumuDugme' }, t('kart.altTumu', { n: altlar.length }));
    dugme.addEventListener('click', () => {
      for (const b of dd.querySelectorAll('button[hidden]')) /** @type {HTMLElement} */ (b).hidden = false;
      dugme.remove();
    });
    dd.append(dugme);
  }
  return el('div', {}, el('dt', {}, t('kart.alt')), dd);
}

/**
 * @param {KartGirdisi} g
 * @returns {HTMLElement | null}
 */
function yapismaBolumu(g) {
  const y = g.yapisma;
  if (!y || (y.durum === 'hazir' && !y.gruplar.length)) return null;
  const { t } = g;
  const bolum = el('section', { sinif: 'kartBolum kartYapisma' }, el('h3', {}, t(y.kemik ? 'yapisma.kemikBaslik' : 'yapisma.baslik')));
  if (y.durum !== 'hazir') {
    bolum.append(el('p', { sinif: 'soluk kucuk' }, t(`yapisma.${y.durum}`)));
    return bolum;
  }
  const liste = el('dl', { sinif: 'yapismaListe' });
  for (const grup of y.gruplar) {
    const dd = el('dd', {});
    for (const hedef of grup.yapilar) dd.append(yapiBagi(hedef, g));
    liste.append(el('div', {}, el('dt', {}, el('span', { sinif: `renk ${grup.tur}`, 'aria-hidden': 'true' }), t(`yapisma.${grup.tur}`)), dd));
  }
  bolum.append(liste);
  if (y.gruplar.some((grup) => grup.tur === 'belirsiz')) bolum.append(el('p', { sinif: 'soluk kucuk' }, t('yapisma.belirsizNot')));
  return bolum;
}

/**
 * @param {KartGirdisi} g
 * @returns {HTMLElement | null}
 */
function isaretBolumu(g) {
  const b = g.isaret;
  if (!b || (b.durum === 'hazir' && !b.gruplar.length)) return null;
  const { t } = g;
  const bolum = el('section', { sinif: 'kartBolum kartIsaret' }, el('h3', {}, el('span', { sinif: 'renk isaret', 'aria-hidden': 'true' }), t('isaret.baslik')));
  if (b.durum !== 'hazir') {
    bolum.append(el('p', { sinif: 'soluk kucuk' }, t(b.durum === 'hata' ? 'isaret.hata' : 'isaret.yukleniyor')));
    return bolum;
  }
  const liste = (/** @type {Isaret[]} */ isaretler) => {
    const ul = el('ul', { sinif: 'isaretListe' });
    for (const i of isaretler) {
      const { ad, dil } = isaretAdi(i, g.terimDili);
      const dugme = el('button', { type: 'button', sinif: 'bag terim', lang: dil, 'data-isaret': i.id, 'aria-pressed': String(i.id === b.aktif), onclick: () => g.olay.isaretSec?.(i.id) }, ad);
      // Taslak görünümünde: adı FIPAT belgesiyle henüz denetlenmemiş işaret
      if (!i.denetlendi) {
        dugme.classList.add('taslakAd');
        dugme.title = t('kart.adTaslak');
      }
      const li = el('li', {}, dugme);
      if (i.cinsiyet) li.append(' ', el('span', { sinif: 'soluk kucuk' }, t(i.cinsiyet === 'kadin' ? 'kart.kadin' : 'kart.erkek')));
      ul.append(li);
    }
    return ul;
  };
  for (const grup of b.gruplar) {
    const kap = el('div', { sinif: 'isaretGrubu' });
    if (b.gruplar.length > 1) kap.append(el('h4', {}, yapiBagi(grup.kemik, g)));
    if (grup.isaretler.length) kap.append(liste(grup.isaretler));
    if (grup.degiskenler.length) {
      kap.append(el('p', { sinif: 'isaretAlt' }, el('span', { sinif: 'renk isaret halka', 'aria-hidden': 'true' }), t('kart.degisken')), liste(grup.degiskenler));
    }
    bolum.append(kap);
  }
  bolum.append(el('p', { sinif: 'soluk kucuk' }, t('isaret.ipucu')));
  return bolum;
}

/**
 * Kartı kurar.
 * @param {KartGirdisi} g
 * @returns {HTMLElement}
 */
export function kartOlustur(g) {
  const { yapi, t, terimDili } = g;
  const grup = yapi.tur === 'grup';

  // Üst satır: tür, üye ya da bölüm sayısı, taraf, taslak
  const ustSatir = el('p', { sinif: 'kartUst' }, el('span', {}, t(`tur.${yapi.tur}`)));
  if (!yapi.model) ustSatir.append(el('span', {}, t(grup ? 'grup.uye' : 'grup.bolum', { n: g.uyeSayisi })));
  if (!grup && yapi.taraf === 'cift') {
    ustSatir.append(el('span', { sinif: 'rozet' }, g.taraf ? t(`taraf.${g.taraf}`) : t('taraf.ikisi')));
  }
  if (yapi.degisken) ustSatir.append(el('span', { sinif: 'rozet rozetSoluk' }, t('kart.degisken')));
  if (yapi.cinsiyet) ustSatir.append(el('span', { sinif: 'rozet rozetSoluk' }, t(yapi.cinsiyet === 'kadin' ? 'kart.kadin' : 'kart.erkek')));
  // Taslak görünümünde: adı henüz yayınlanamayan (denetlenmemiş ya da kalıbı onaylanmamış) yapı
  // ve Türkçe adı onaylanmamış yapı işaretlenir. Yayın görünümünde bu kayıtlar zaten süzülmüştür.
  if (!yapi.adYayinda) ustSatir.append(el('span', { sinif: 'rozet rozetTaslak' }, t('kart.adTaslak')));
  else if (yapi.ad.tr && !yapi.trOnayli) ustSatir.append(el('span', { sinif: 'rozet rozetTaslak' }, t('kart.trTaslak')));

  // Adlar (159. karar): başlık adların dilinde, eş anlamlıları altında. Türkçe arayüzde
  // başlık Latincedir; Türkçe ad varsa (yayında yalnız onaylısı) başlığın altında çıkar.
  const baslikDili = adinDili(yapi, terimDili);
  const baslik = terimOgesi('h2', yapiAdi(yapi, terimDili), baslikDili, 'kartAd');
  if (yapi.ad.kisa) baslik.append(' ', el('span', { sinif: 'kisaAd', lang: 'la' }, yapi.ad.kisa));
  const adlar = el('div', { sinif: 'kartAdlar' }, ustSatir, baslik);
  const es = esanlamlar(yapi, baslikDili);
  if (es.length) adlar.append(terimOgesi('p', es.join(' · '), baslikDili, 'kartEs'));
  const trAd = altAd(yapi, terimDili);
  if (trAd) {
    const satir = terimOgesi('p', trAd, 'tr', 'kartTr');
    // Taslak görünümünde onaysız Türkçe ad ayrı renkte durur (üst satırda rozeti de var).
    if (!yapi.trOnayli) satir.classList.add('taslakAd');
    const esTr = esanlamlar(yapi, 'tr');
    if (esTr.length) satir.append(' ', el('span', { sinif: 'es' }, `(${esTr.join(', ')})`));
    adlar.append(satir);
  }

  // Öbür dillerdeki adlar: başlığın dili ve başlık altındaki Türkçe ad yinelenmez. Türkçe ad
  // yalnız varsa yazılır (kalıpla ad kurulmaz, 160. karar); Latince ya da İngilizce ad yoksa "—".
  const digerleri = el('dl', { sinif: 'kartDiller' });
  for (const dil of TERIM_DILLERI) {
    if (dil === baslikDili) continue;
    const ad = (yapi.ad[dil] ?? '').trim();
    if (dil === 'tr' && (trAd || !ad)) continue;
    const deger = el('dd', {}, ad ? terimOgesi('span', ad, dil) : el('span', { sinif: 'soluk' }, '—'));
    const esDil = esanlamlar(yapi, dil);
    if (esDil.length) deger.append(' ', terimOgesi('span', `(${esDil.join(', ')})`, dil, 'es'));
    digerleri.append(el('div', {}, el('dt', { title: t(`dil.${dil}`) }, dil.toUpperCase()), deger));
  }
  adlar.append(digerleri);

  const bas = el(
    'div',
    { sinif: 'kartBas' },
    el('button', { type: 'button', sinif: 'tutamak', 'aria-label': t('kart.daralt'), 'aria-expanded': String(!g.daraltilmis), onclick: g.olay.daralt }, el('span', {})),
    adlar,
    el('button', { type: 'button', sinif: 'simgeDugme kartKapat', 'aria-label': t('kapat'), title: t('kapat'), onclick: g.olay.kapat }, simge('kapat')),
  );

  const eylemler = el(
    'div',
    { sinif: 'kartEylem' },
    eylemDugmesi('odak', t('arac.odakla'), g.olay.odakla),
    eylemDugmesi('izole', t('arac.izole'), g.olay.izole),
    eylemDugmesi(g.gizli ? 'goster' : 'gizle', g.gizli ? t('arac.goster') : t('arac.gizle'), g.olay.gizle),
    eylemDugmesi('karsilastir', t('arac.karsilastir'), g.olay.karsilastir),
  );

  // Künye
  const kunye = el('dl', { sinif: 'kunye' });
  const satir = (/** @type {string} */ ad, /** @type {(Node | string)[]} */ ...deger) => kunye.append(el('div', {}, el('dt', {}, ad), el('dd', {}, ...deger)));
  if (yapi.ta2 !== null && yapi.ta2 !== undefined) satir(t('kart.ta2'), String(yapi.ta2));
  else if (!grup) {
    const yok = yapi.yakinTa2 ? `${t('kart.ta2Yok')} (${t('kart.yakinTa2', { n: yapi.yakinTa2 })})` : t('kart.ta2Yok');
    satir(t('kart.ta2'), el('span', { sinif: 'soluk' }, yok));
  }
  if (yapi.bolge) {
    const bolge = [t(`bolge.${yapi.bolge}`)];
    if (yapi.altBolge) bolge.push(t(`bolge.${yapi.altBolge}`));
    satir(t('kart.bolge'), bolge.join(' · '));
  }
  const zincir = ustZinciri(yapi, g.kimlikten);
  if (zincir.length) {
    const dd = el('dd', { sinif: 'ustZincir' });
    for (const ust of zincir) dd.append(yapiBagi(ust, g));
    kunye.append(el('div', {}, el('dt', {}, t('kart.ust')), dd));
  }
  const altSatir = altYapilarSatiri(g);
  if (altSatir) kunye.append(altSatir);

  const govde = el('div', { sinif: 'kartGovde' }, kunye);
  const isaret = isaretBolumu(g);
  if (isaret) govde.append(isaret);
  const yapisma = yapismaBolumu(g);
  if (yapisma) govde.append(yapisma);

  // Kart metni: yalnız onaylıysa (ya da taslak görünümünde)
  if (kartGorunur(yapi, g.taslak) && yapi.kart) {
    if (!yapi.kart.dogrulandi) govde.append(el('p', { sinif: 'rozet rozetTaslak tekSatir' }, t('kart.taslak')));
    for (const bolum of KART_BOLUMLERI) {
      const iki = yapi.kart[bolum];
      const metin = (iki?.[g.arayuzDili] ?? iki?.tr ?? iki?.en ?? '').trim();
      if (!metin) continue;
      govde.append(el('section', { sinif: 'kartBolum' }, el('h3', {}, t(`bolum.${bolum}`)), ...metin.split(/\n{2,}/).map((p) => el('p', {}, p))));
    }
  } else if (!grup) {
    govde.append(el('p', { sinif: 'soluk kucuk' }, t('kart.metinYok')));
  }

  const kaynaklar = kartGorunur(yapi, g.taslak) ? yapi.kart?.kaynak ?? [] : [];
  if (kaynaklar.length) {
    const liste = el('ul', {});
    for (const k of kaynaklar) liste.append(el('li', {}, k.sayfa ? `${k.eser}, ${t('kart.sayfa')} ${k.sayfa}` : k.eser));
    govde.append(el('section', { sinif: 'kartKaynak' }, el('h3', {}, t('kart.kaynak')), liste));
  }

  if (g.taslak && yapi.not) {
    govde.append(el('section', { sinif: 'kartNot' }, el('h3', {}, t('kart.not')), el('p', {}, yapi.not)));
  }

  // Dış sayfa yeni sekmede, başvuran bilgisi gönderilmeden açılır.
  if (g.hataAdresi) {
    govde.append(el('p', { sinif: 'kartHata' }, el('a', { href: g.hataAdresi, target: '_blank', rel: 'noopener noreferrer', title: t('hata.ipucu') }, simge('hata'), el('span', {}, t('hata.bildir')))));
  }

  return el('div', { sinif: g.daraltilmis ? 'kart daraltilmis' : 'kart' }, bas, eylemler, govde);
}
