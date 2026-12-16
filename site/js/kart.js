// @ts-check
// Yapı kartı. Bölümlerin sırası (KARARLAR 168 ve 169; adlar için 159 ve 167):
//   1. Adlar: başlık adların dilinde (Türkçe arayüzde Latince, İngilizcede İngilizce);
//      Türkçe arayüzde onaylı Türkçe ad başlığın altında; öbür dillerdeki adlar altta.
//   2. Eylemler: odakla, izole et, gizle, karşılaştır.
//   3. Künye: TA2 kimliği, bölge, üst başlıklar, alt yapılar.
//   4. Kas kartında kasın bilgileri: origo, insersiyo, sinir, hareket (yalnız onaylıysa).
//   5. Veriden çıkan bölümler: kemik işaretleri, yapışma yerleri ya da tutunan kaslar.
//   6. Kart metni (yalnız onaylıysa) ve kaynakları.
// Kart onaylı değilse yalnız adlar, künye ve veriden çıkan bölümler görünür.
//
// Modeli olmayan kayıt iki türlüdür: başlık (tur: grup; "Ossa carpi") üyelerini,
// bölümleri ayrı modellenmiş yapı ("Musculus biceps brachii") bölümlerini kapsar.
import { el, simge } from './dom.js';
import { hataBagHedefi } from './hata-bildir.js';
import { isaretAdi } from './isaret.js';
import { KART_BOLUMLERI, TERIM_DILLERI, bolumAnahtari, adinDili, altAd, esanlamlar, kartGorunur, ortakKartYapisi, ustZinciri, yapiAdi } from './veri.js';


/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./veri.js').Kart} Kart
 * @typedef {import('./veri.js').TerimDili} TerimDili
 * @typedef {import('./veri.js').KasBilgisi} KasBilgisi
 * @typedef {import('./veri.js').KasYeri} KasYeri
 * @typedef {import('./veri.js').KartTablolari} KartTablolari
 * @typedef {import('./veri.js').KodTablosu} KodTablosu
 * @typedef {import('./veri.js').AtlasKarti} AtlasKarti
 * @typedef {import('./isaret.js').Isaret} Isaret
 * @typedef {import('./isaret.js').IsaretGrubu} IsaretGrubu
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 * @typedef {{
 *   yapi: Yapi, taraf: 'sag' | 'sol' | null, terimDili: TerimDili, arayuzDili: 'tr' | 'en', t: Ceviri,
 *   taslak: boolean, kimlikten: Map<string, Yapi>, altYapilar?: Yapi[], uyeSayisi: number, gizli: boolean, izoleli?: boolean, daraltilmis: boolean,
 *   hataAdresi: string | null, yapisma?: YapismaBolumu | null, isaret?: IsaretBolumu | null, bolge?: BolgeBolumu | null,
 *   tablolar?: KartTablolari, kartDurumu?: 'hazir' | 'iniyor' | 'hata', atlasKart?: AtlasKarti | null,
 *   goruntuSetleri?: { ad: string, baslik: string, adres: string }[],
 *   olay: { kapat: () => void, odakla: () => void, izole: () => void, gizle: () => void,
 *           karsilastir: () => void, yapiSec: (yapi: Yapi) => void, daralt: () => void,
 *           isaretSec?: (id: string) => void, bolge?: () => void, isaretAc?: (acik: boolean) => void, isaretGoster?: (goster: boolean) => void, yapismaAc?: (acik: boolean) => void }
 * }} KartGirdisi
 *   terimDili: adların dili; Türkçe arayüzde 'la', İngilizcede 'en' (dil.js, adDili)
 *   altYapilar: yapının doğrudan alt kayıtları, verideki (anatomik) sırayla
 *   hataAdresi: "Hata bildir" bağlantısının adresi (hata-bildir.js); null ise bağlantı yok
 *   yapisma: kas yapışma alanları bölümü; null ise bölüm yok
 *   isaret: kemik işaretleri bölümü; null ise bölüm yok
 *   tablolar: kart dosyasının kas terimleri ve sinir tablosu (kas kartları için)
 *   kartDurumu: kart dosyası ve atlas kartları ilk gerektiğinde iner (245 ve 274. kararlar); ikisi
 *     de inene kadar 'iniyor', biri inemezse 'hata'. İkisinde de kartın içeriği yerine kısa bir not
 *     çıkar. Verilmezse 'hazir'.
 *   atlasKart: Baş-Boyun Anatomi Atlası'ndan gelen kart (gösterilebilecekse; ana.js süzer)
 *   goruntuSetleri: yapının etiketli olduğu görüntüleme setleri ve her birinde yapıyı açan adres (6. faz)
 */

/**
 * Kartın kas yapışma bölümü (yapisma.js, yapismaOzeti). Kas, kas bölümü ve bağ için
 * alanlarının durduğu kemikler; kemik için ona tutunan kaslar ve bağlar. İkisi de alan
 * türüne göre, sahnedeki rengin örneğiyle (renkler css/ana.css, js/yapisma-arayuz.js).
 * Veri ilk gerektiğinde indirildiği için önce "yükleniyor" durumu gelir.
 * @typedef {{ durum: 'yukleniyor' | 'hata', kemik: boolean }
 *   | { durum: 'hazir', kemik: boolean, acik?: boolean, gruplar: { tur: string, yapilar: Yapi[] }[] }} YapismaBolumu
 */

/**
 * Kartın bölge bölümü (332; EasyAnat'taki "Landmarks in colour"): kemiğin renklendirilebilen
 * bölgeleri. renkli: bölgeler şu an boyalı; o zaman renk listesi görünür.
 * @typedef {{ renkli: boolean, kemikler: { kemik: string, bolgeler: import('./bolge.js').Bolge[] }[] }} BolgeBolumu
 */

/**
 * Kartın kemik işaretleri bölümü (isaret.js, isaretGruplari): işaretlerin adları, birden
 * çok kemik varsa kemiğe göre gruplanmış; her bireyde bulunmayanlar (TA2'de parantezli)
 * ayrı. Ada basınca işaret modelde gösterilir, seçili ada yeniden basınca bırakılır.
 * Veri ilk gerektiğinde indirildiği için önce "yükleniyor" durumu gelir.
 * @typedef {{ durum: 'yukleniyor' | 'hata' }
 *   | { durum: 'hazir', gruplar: IsaretGrubu[], aktif: string | null, acik: boolean, goster: boolean }} IsaretBolumu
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

/** Karttaki "Görüntülemede" bölümü açık mı (kart yeniden çizilirken korunur). */
let goruntuAcik = false;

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

/**
 * Meninges kartında dıştan içe doğru üç çift bağlantı. Künye ve üst zinciri
 * TA2'deki Leptomeninges grubunu korur. Yalnız görünür kayıtları kullanır.
 * @param {KartGirdisi} g
 */
function meninksTablosu(g) {
  const satirlar = el('tbody');
  for (const zar of ['dura', 'arachnoidea', 'pia']) {
    const kraniyal = g.kimlikten.get(`${zar}_cranialis`);
    const spinal = g.kimlikten.get(`${zar}_spinalis`);
    if (!kraniyal || !spinal) return null;
    satirlar.append(el('tr', {}, el('td', {}, yapiBagi(kraniyal, g)), el('td', {}, yapiBagi(spinal, g))));
  }
  return el('table', { sinif: 'meninksTablosu' },
    el('thead', {}, el('tr', {},
      el('th', { scope: 'col' }, g.t('kart.kraniyal')),
      el('th', { scope: 'col' }, g.t('kart.spinal')),
    )), satirlar);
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
  const belirsiz = y.gruplar.some((grup) => grup.tur === 'belirsiz') ? el('p', { sinif: 'soluk kucuk' }, t('yapisma.belirsizNot')) : null;
  if (!y.kemik) {
    bolum.append(liste);
    if (belirsiz) bolum.append(belirsiz);
    return bolum;
  }
  // Kemikte bölüm kapalı gelir; açılınca alanlar modelde boyanır (306).
  const sayi = y.gruplar.reduce((n, grup) => n + grup.yapilar.length, 0);
  const ayrinti = /** @type {HTMLDetailsElement} */ (el(
    'details',
    { sinif: 'isaretAyrinti' },
    el('summary', {}, el('h3', {}, t('yapisma.kemikBaslik'), el('span', { sinif: 'isaretSayi' }, String(sayi)))),
    liste,
    belirsiz,
    el('p', { sinif: 'soluk kucuk' }, t('yapisma.kemikIpucu')),
  ));
  ayrinti.open = Boolean(y.acik);
  ayrinti.addEventListener('toggle', () => g.olay.yapismaAc?.(ayrinti.open));
  return el('section', { sinif: 'kartBolum kartYapisma' }, ayrinti);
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
  const sayi = b.gruplar.reduce((n, grup) => n + grup.isaretler.length + grup.degiskenler.length, 0);
  const ayrinti = /** @type {HTMLDetailsElement} */ (el(
    'details',
    { sinif: 'isaretAyrinti' },
    el('summary', {}, el('h3', {}, el('span', { sinif: 'renk isaret', 'aria-hidden': 'true' }), t('isaret.baslik'), el('span', { sinif: 'isaretSayi' }, String(sayi)))),
  ));
  // Liste kapalı gelir; bir işaret seçiliyken açıktır. İşaretler ve adları modelde
  // kapalı başlar; düğme gösterir ve yeniden gizler (331).
  ayrinti.open = b.acik || Boolean(b.aktif);
  ayrinti.addEventListener('toggle', () => g.olay.isaretAc?.(ayrinti.open));
  const goster = el(
    'button',
    { type: 'button', sinif: 'kucukDugme isaretGoster', 'aria-pressed': String(!b.goster), onclick: () => g.olay.isaretGoster?.(!b.goster) },
    t(b.goster ? 'isaret.gizle' : 'isaret.goster'),
  );
  const hazirBolum = el('section', { sinif: 'kartBolum kartIsaret' }, goster, ayrinti);
  for (const grup of b.gruplar) {
    const kap = el('div', { sinif: 'isaretGrubu' });
    if (b.gruplar.length > 1) kap.append(el('h4', {}, yapiBagi(grup.kemik, g)));
    if (grup.isaretler.length) kap.append(liste(grup.isaretler));
    if (grup.degiskenler.length) {
      kap.append(el('p', { sinif: 'isaretAlt' }, el('span', { sinif: 'renk isaret halka', 'aria-hidden': 'true' }), t('kart.degisken')), liste(grup.degiskenler));
    }
    ayrinti.append(kap);
  }
  ayrinti.append(el('p', { sinif: 'soluk kucuk' }, t('isaret.ipucu')));
  return hazirBolum;
}

/**
 * Bölgeleri renklendir düğmesi ve renkliyken renk listesi (332).
 * @param {KartGirdisi} g
 */
function bolgeBolumu(g) {
  const b = g.bolge;
  if (!b) return null;
  const { t } = g;
  const noktalar = el('span', { sinif: 'bolgeNoktalar', 'aria-hidden': 'true' }, el('i', {}), el('i', {}), el('i', {}));
  const dugme = el('button', { type: 'button', sinif: b.renkli ? 'bolgeDugme basili' : 'bolgeDugme', 'aria-pressed': String(b.renkli), onclick: () => g.olay.bolge?.() }, noktalar, el('span', {}, t(b.renkli ? 'bolgeRenk.kaldir' : 'bolgeRenk.ac')));
  const bolum = el('section', { sinif: 'kartBolum kartBolge' }, dugme);
  if (!b.renkli) return bolum;
  const kutu = el('div', { sinif: 'bolgeListe' });
  for (const k of b.kemikler) {
    if (b.kemikler.length > 1) {
      const kemik = g.kimlikten.get(k.kemik);
      if (kemik) kutu.append(el('h4', {}, yapiBagi(kemik, g)));
    }
    /** @type {string | undefined} */
    let grup;
    let ul = el('ul', {});
    for (const bolge of k.bolgeler) {
      if ((bolge.grup ?? '') !== (grup ?? '')) {
        if (ul.childNodes.length) kutu.append(ul);
        ul = el('ul', {});
        grup = bolge.grup;
        if (grup) kutu.append(el('h5', {}, t(`bolgeGrup.${grup}`)));
      }
      const ad = g.terimDili === 'en' ? bolge.ad.en || bolge.ad.la : bolge.ad.la;
      const li = el('li', {}, el('span', { sinif: 'bolgeRenk', style: `background:${bolge.renk}`, 'aria-hidden': 'true' }), terimOgesi('span', ad, g.terimDili === 'en' && bolge.ad.en ? 'en' : 'la'));
      if (!bolge.denetlendi) li.classList.add('taslakAd');
      ul.append(li);
    }
    if (ul.childNodes.length) kutu.append(ul);
  }
  bolum.append(kutu);
  return bolum;
}

/**
 * Kas kartının dört bölümü (KARARLAR 158 ve 169): origo, insersiyo, sinir ve hareket. Bilgiler
 * sahibinin kas simülatöründen gelir ve simülatördeki gibi gösterilir: her değerin ana metni,
 * ardından " · " ile ikincil bilgisi (sinirde kök, harekette rol, sonra açıklama). Türkçe
 * arayüzde yerlerin Latince yazımı, İngilizcede İngilizcesi ve ikincil bilgide Latince
 * karşılığı görünür. Açıklamalar yalnız
 * Türkçedir; 27. karar gereği İngilizce arayüzde de Türkçe görünür. Bizde kaydı olan sinir o
 * kaydın bağlantısıdır; kaydı olmayan simülatördeki adıyla yazılır.
 * @param {KartGirdisi} g
 * @param {KasBilgisi} kas
 * @returns {HTMLElement[]}
 */
function kasBolumleri(g, kas) {
  const { t } = g;
  const en = g.arayuzDili === 'en';
  const terimler = g.tablolar?.kasTerimleri;
  const sinirler = g.tablolar?.sinirler ?? {};
  /** Kodun arayüz dilindeki adı; yoksa Türkçesi, o da yoksa kodun kendisi */
  const ad = (/** @type {KodTablosu | undefined} */ tablo, /** @type {string} */ kod) => {
    const iki = tablo?.[kod];
    return (iki?.[g.arayuzDili] ?? iki?.tr ?? '').trim() || kod;
  };
  /**
   * @param {(Node | string)[]} ana
   * @param {(Node | string | undefined)[]} ikincil
   * @param {string | undefined} aciklama
   */
  const deger = (ana, ikincil, aciklama) => {
    const li = el('li', {}, ...ana);
    const parcalar = ikincil.filter((p) => (typeof p === 'string' ? !!p.trim() : !!p));
    if (parcalar.length || (aciklama && !en)) {
      const ek = el('span', { sinif: 'ek' });
      for (const p of parcalar) ek.append(' · ', /** @type {Node | string} */ (p));
      // Açıklamalar yalnız Türkçedir; İngilizce arayüzde gösterilmez (46 a, 177. karar).
      if (aciklama && !en) ek.append(' · ', aciklama);
      li.append(ek);
    }
    return li;
  };
  // İngilizce arayüzde yerin adı İngilizcedir; Latince karşılığı, simülatördeki gibi parantez
  // içindeki Türkçe ayrıntılar olmadan ve "ve" yerine "et" ile ikincil bilgide durur (169. karar).
  // Parantez dışında da Türkçe sözcük taşıyan Latince adlar düzeltilene kadar gösterilmez (209).
  const latince = (/** @type {string} */ la) => la.replace(/\([^)]*\)/g, ' ').replace(/ ve /g, ' et ').replace(/\s+/g, ' ').trim();
  const yer = (/** @type {KasYeri} */ y) =>
    en && y.en ? deger([y.en], y.enLatinceYok ? [] : [el('span', { lang: 'la' }, latince(y.la))], y.aciklama) : deger([y.la], [], y.aciklama);
  const sinir = (/** @type {import('./veri.js').KasSiniri} */ s) => {
    const kayit = sinirler[s.id];
    const hedef = kayit?.yapi ? g.kimlikten.get(kayit.yapi) : undefined;
    /** @type {Node | string} */
    let adi;
    if (hedef) adi = yapiBagi(hedef, g);
    else if (en && kayit?.en) adi = kayit.en;
    else adi = terimOgesi('span', kayit?.tam ?? s.id, 'la');
    return deger([adi], [s.kok], s.aciklama);
  };
  const hareket = (/** @type {import('./veri.js').KasHareketi} */ h) =>
    deger([`${ad(terimler?.eklemler, h.eklem)} · ${ad(terimler?.hareketler, h.hareket)}`], [ad(terimler?.roller, h.rol)], h.aciklama);
  const bolum = (/** @type {string} */ baslik, /** @type {HTMLElement[]} */ ogeler) =>
    el('section', { sinif: 'kartBolum kasBolum' }, el('h3', {}, baslik), el('ul', { sinif: 'kasDegerler' }, ...ogeler));
  return [
    bolum(t('kas.origo'), kas.origo.map(yer)),
    bolum(t('kas.insersiyo'), kas.insersiyo.map(yer)),
    bolum(t('kas.sinir'), kas.sinir.map(sinir)),
    bolum(t('kas.hareket'), kas.hareket.map(hareket)),
  ];
}

/**
 * Baş-Boyun Anatomi Atlası'ndan gelen kartın bölümleri (220. karar): özet, atlastaki sırayla
 * bölümler, bu platformda eklenenler ve atıf. Kart onaylı değilse (taslak görünümü) taslak
 * rozeti üstte durur. İngilizce arayüzde yalnız Türkçesi olan metin gösterilmez (177. karar).
 * @param {KartGirdisi} g
 * @param {AtlasKarti} atlas
 * @returns {HTMLElement[]}
 */
function atlasBolumleri(g, atlas) {
  const { t } = g;
  /** @type {HTMLElement[]} */
  const ogeler = [];
  let yaziVar = false;
  if (!atlas.dogrulandi) ogeler.push(el('p', { sinif: 'rozet rozetTaslak tekSatir' }, t('kart.taslak')));
  const bolumler = [...(atlas.kisaca ? [{ tur: 'kisaca', ...atlas.kisaca }] : []), ...atlas.bolumler, ...(atlas.ekler ?? [])];
  for (const b of bolumler) {
    const kendi = (/** @type {Record<string, any>} */ (b)[g.arayuzDili] ?? '').trim();
    const metin = kendi || (g.arayuzDili === 'en' ? '' : (b.tr ?? '').trim());
    if (!metin) continue;
    yaziVar = true;
    const dil = kendi ? null : 'tr';
    ogeler.push(el('section', { sinif: 'kartBolum' }, el('h3', {}, t(bolumAnahtari(b.tur, g.yapi.tur))), ...metin.split(/\n{2,}/).map((/** @type {string} */ p) => el('p', dil ? { lang: dil } : {}, p))));
  }
  if ((yaziVar || g.taslak) && atlas.kaynak?.length) {
    const liste = el('ul', {});
    for (const k of atlas.kaynak) liste.append(el('li', {}, k.sayfa ? `${k.eser}, ${t('kart.sayfa')} ${k.sayfa}` : k.eser));
    // Kitap sayfaları kartın dayandığı kaynak değil, cümlelerin karşılaştırıldığı yerlerdir: atlas
    // kartlarının çoğunda cümlelerin yarısından azı o sayfalarda bulundu (238. karar).
    ogeler.push(el('section', { sinif: 'kartKaynak' }, el('h3', {}, t('kart.karsilastirilan')), liste));
  }
  if (yaziVar || g.taslak) ogeler.push(el('p', { sinif: 'soluk kucuk kartAtif' }, t('kart.atlasAtif')));
  if (g.taslak && atlas.not) ogeler.push(el('section', { sinif: 'kartNot' }, el('h3', {}, t('kart.not')), el('p', {}, atlas.not)));
  return ogeler;
}

/**
 * Kart metninin bölümleri, KART_BOLUMLERI sırasıyla. Arayüz dilinde metin yoksa Türkçesi
 * (27. karar); başka dildeki metin dil işaretini taşır. İngilizce arayüzde yalnız Türkçesi
 * olan metin gösterilmez (177. karar).
 * @param {KartGirdisi} g
 * @param {Kart} kart
 * @param {string} tur bölüm başlıklarının seçildiği yapı türü
 * @param {'h3' | 'h4'} [baslik]
 * @returns {HTMLElement[]}
 */
function metinBolumleri(g, kart, tur, baslik = 'h3') {
  /** @type {HTMLElement[]} */
  const ogeler = [];
  for (const bolum of KART_BOLUMLERI) {
    const iki = kart[bolum];
    const kendi = (iki?.[g.arayuzDili] ?? '').trim();
    const metin = kendi || (g.arayuzDili === 'en' ? '' : (iki?.tr ?? iki?.en ?? '').trim());
    if (!metin) continue;
    const dil = kendi ? null : (iki?.tr ?? '').trim() ? 'tr' : 'en';
    ogeler.push(el('section', { sinif: 'kartBolum' }, el(baslik, {}, g.t(bolumAnahtari(bolum, tur))), ...metin.split(/\n{2,}/).map((/** @type {string} */ p) => el('p', dil ? { lang: dil } : {}, p))));
  }
  return ogeler;
}

/**
 * Kartın dayandığı kaynakların listesi.
 * @param {KartGirdisi} g
 * @param {import('./veri.js').Kaynak[]} kaynaklar
 * @param {'h3' | 'h4'} [baslik]
 * @returns {HTMLElement}
 */
function kaynakBolumu(g, kaynaklar, baslik = 'h3') {
  const liste = el('ul', {});
  for (const k of kaynaklar) liste.append(el('li', {}, k.sayfa ? `${k.eser}, ${g.t('kart.sayfa')} ${k.sayfa}` : k.eser));
  return el('section', { sinif: 'kartKaynak' }, el(baslik, {}, g.t('kart.kaynak')), liste);
}

/**
 * Ortak özellikler (347. karar): tipik omur, costa ve phalanx kartı yalnız kemiğe özgü
 * cümleleri taşır; türün ortak metni üst gruptaki kartta durur ve kemiğin kendi metninden ve
 * kaynaklarından sonra, grubun bağlantısı ve kaynaklarıyla birlikte burada gösterilir. Grubun
 * kartı onaylı değilse (yalnız taslak görünümünde görünür) taslak rozeti taşır.
 * @param {KartGirdisi} g
 * @param {Yapi} grup
 * @returns {HTMLElement | null}
 */
function ortakBolumu(g, grup) {
  const { t } = g;
  const kart = /** @type {Kart} */ (grup.kart);
  const bolumler = metinBolumleri(g, kart, grup.tur, 'h4');
  if (!bolumler.length && !(g.taslak && !kart.dogrulandi)) return null;
  const kutu = el('section', { sinif: 'kartOrtak' }, el('h3', {}, t('kart.ortak')), el('p', { sinif: 'kartOrtakKayit' }, `${t('kart.ortakKayit')} `, yapiBagi(grup, g)));
  if (!kart.dogrulandi) kutu.append(el('p', { sinif: 'rozet rozetTaslak tekSatir' }, t('kart.taslak')));
  kutu.append(...bolumler);
  if (bolumler.length && kart.kaynak?.length) kutu.append(kaynakBolumu(g, kart.kaynak, 'h4'));
  return kutu;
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
  if (!yapi.model && !yapi.agsiz) ustSatir.append(el('span', {}, t(grup ? 'grup.uye' : 'grup.bolum', { n: g.uyeSayisi })));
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
  if (es.length) {
    // Eş anlamlılar etiketli tek satırda (TA2'deki öbür adlar); aramada da bulunur.
    const esSatir = el('p', { sinif: 'kartEs' }, el('span', { sinif: 'kartEsEtiket' }, `${t('kart.esanlam')}: `), terimOgesi('span', es.join(' · '), baslikDili));
    adlar.append(esSatir);
  }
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

  // Ağsız kaydın sahnede gösterilecek bir şeyi yoktur; araç düğmeleri çıkmaz.
  const eylemler = yapi.agsiz ? el('div', { hidden: true }) : el(
    'div',
    { sinif: 'kartEylem' },
    eylemDugmesi('odak', t('arac.odakla'), g.olay.odakla),
    // izoleyken aynı düğme izole etmeden önceki sahneyi geri getirir
    g.izoleli ? eylemDugmesi('goster', t('arac.tumu'), g.olay.izole) : eylemDugmesi('izole', t('arac.izole'), g.olay.izole),
    eylemDugmesi(g.gizli ? 'goster' : 'gizle', g.gizli ? t('arac.goster') : t('arac.gizle'), g.olay.gizle),
    eylemDugmesi('karsilastir', t('arac.karsilastir'), g.olay.karsilastir),
  );
  // Karttan kesit görüntüsüne geçiş (6. faz): yapı bir görüntüleme setinde etiketliyse.
  const setler = g.goruntuSetleri ?? [];
  if (setler.length) {
    if (yapi.agsiz) {
      eylemler.hidden = false;
      eylemler.className = 'kartEylem';
    }
    eylemler.append(el('a', { href: setler[0].adres, sinif: 'dugme', title: t('kart.goruntu'), 'aria-label': t('kart.goruntu') }, simge('goruntu'), el('span', {}, t('kart.goruntu'))));
  }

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
  // Modelle ilgili notlar: ağı olmayan yapı ve başka bir bedenden alınan organlar (173 ve 178. kararlar).
  if (yapi.agsiz) govde.append(el('p', { sinif: 'kartModelNot' }, t('kart.agsiz')));
  if (yapi.model?.dosya === 'genital-hra') govde.append(el('p', { sinif: 'kartModelNot' }, t('kart.baskaBeden')));
  // Kartın içeriği (kasın bilgileri ve kart metni): yalnız onaylıysa (ya da taslak görünümünde).
  // Taslak rozeti içeriğin ilk bölümünün üstünde durur.
  const kartDurumu = g.kartDurumu ?? 'hazir';
  if (kartDurumu !== 'hazir') {
    govde.append(el('p', { sinif: 'soluk kucuk kartIniyor', role: 'status' }, t(kartDurumu === 'iniyor' ? 'kart.iniyor' : 'kart.inemedi')));
  }
  const kart = kartDurumu === 'hazir' && kartGorunur(yapi, g.taslak) ? yapi.kart ?? null : null;
  let rozet = !!kart && !kart.dogrulandi;
  const taslakRozeti = () => {
    if (rozet) govde.append(el('p', { sinif: 'rozet rozetTaslak tekSatir' }, t('kart.taslak')));
    rozet = false;
  };
  if (kart?.kas) {
    taslakRozeti();
    govde.append(...kasBolumleri(g, kart.kas));
  }
  const bolgeB = bolgeBolumu(g);
  if (bolgeB) govde.append(bolgeB);
  const isaret = isaretBolumu(g);
  if (isaret) govde.append(isaret);
  // Görüntülemede: yapının geçtiği bütün setler, her biri yapıyı o sette açar (330).
  if (setler.length > 1) {
    const ayrinti = /** @type {HTMLDetailsElement} */ (el(
      'details',
      { sinif: 'isaretAyrinti' },
      el('summary', {}, el('h3', {}, t('kart.goruntulemede'), el('span', { sinif: 'isaretSayi' }, String(setler.length)))),
      el('ul', { sinif: 'isaretListe' }, ...setler.map((s) => el('li', {}, el('a', { href: s.adres, sinif: 'bag' }, s.baslik)))),
    ));
    // Kapalı gelir; kart yeniden çizilince açıklığı korunur.
    ayrinti.open = goruntuAcik;
    ayrinti.addEventListener('toggle', () => { goruntuAcik = ayrinti.open; });
    govde.append(el('section', { sinif: 'kartBolum kartGoruntu' }, ayrinti));
  }
  const yapisma = yapismaBolumu(g);
  if (yapisma) govde.append(yapisma);

  const metinOgeleri = kart ? metinBolumleri(g, kart, yapi.tur) : [];
  if (kart) {
    taslakRozeti();
    if (yapi.id === 'meninges') {
      const tablo = meninksTablosu(g);
      if (tablo) govde.append(tablo);
    }
    govde.append(...metinOgeleri);
  }
  const atlas = g.atlasKart ?? null;
  const atlasOgeleri = atlas ? atlasBolumleri(g, atlas) : [];
  if (atlasOgeleri.length) govde.append(...atlasOgeleri);
  const ortak = kart ? ortakKartYapisi(yapi, g.kimlikten, g.taslak) : null;
  const ortakOge = ortak ? ortakBolumu(g, ortak) : null;
  if (kartDurumu === 'hazir' && !kart?.kas && !(yapi.id === 'meninges' && kart) && !metinOgeleri.length && !atlasOgeleri.length && !ortakOge) {
    govde.append(el('p', { sinif: 'soluk kucuk' }, t('kart.metinYok')));
  }

  const kaynaklar = kart?.kaynak ?? [];
  if (kaynaklar.length && (metinOgeleri.length > 0 || Boolean(kart?.kas) || (yapi.id === 'meninges' && kart))) govde.append(kaynakBolumu(g, kaynaklar));
  // Türün ortak metni kemiğin kendi metninden ve kaynaklarından sonra gelir (347. karar).
  if (ortakOge) govde.append(ortakOge);

  if (g.taslak && yapi.not) {
    govde.append(el('section', { sinif: 'kartNot' }, el('h3', {}, t('kart.not')), el('p', {}, yapi.not)));
  }

  // Dış sayfa yeni sekmede, başvuran bilgisi gönderilmeden açılır.
  if (g.hataAdresi) {
    govde.append(el('p', { sinif: 'kartHata' }, el('a', { href: g.hataAdresi, ...hataBagHedefi(g.hataAdresi), title: t('hata.ipucu') }, simge('hata'), el('span', {}, t('hata.bildir')))));
  }

  return el('div', { sinif: g.daraltilmis ? 'kart daraltilmis' : 'kart' }, bas, eylemler, govde);
}
