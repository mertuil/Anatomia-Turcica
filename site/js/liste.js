// @ts-check
// Sahnedeki yapıların listesi. Saf mantık; paneli liste-arayuz.js kurar.
// Listede o an sahnede bulunan seçilebilir yapılar durur: ağı yüklü ve katmanı açık
// (ya da aramadan tek tek eklenmiş). Kullanıcının gizlediği yapılar listede kalır ki
// yeniden gösterilebilsinler. Yapılar sisteme göre öbeklenir (katman panelindeki
// sırayla) ve seçili terim dilindeki adlarına göre sıralanır; addaki sayılar (Roma
// rakamları ve sıra sayısı sözcükleri dahil) sayı sırasıyla gelir.
import { sadelestir } from './arama.js';
import { TERIM_DILLERI, yapiAdi } from './veri.js';

/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./veri.js').TerimDili} TerimDili
 * @typedef {{ yapi: Yapi, ad: string, aglar: string[], gizli: boolean }} ListeSatiri
 *   aglar: yapının sahnedeki ağları; gizli: bu ağların hepsi gizlenmiş
 * @typedef {{ sistem: string, satirlar: ListeSatiri[] }} ListeObegi
 */

/**
 * Süzgeç yapıyı tutuyor mu: sorgunun her sözcüğü adın üç dilinden, kısa adından ya da
 * eş anlamlılarından birinde geçiyor.
 * @param {Yapi} yapi
 * @param {string[]} parcalar Sadeleştirilmiş sorgunun sözcükleri
 */
export function suzgecTutar(yapi, parcalar) {
  if (!parcalar.length) return true;
  const metinler = [...TERIM_DILLERI.map((d) => yapi.ad[d]), yapi.ad.kisa, ...TERIM_DILLERI.flatMap((d) => yapi.esanlam?.[d] ?? [])];
  const sade = metinler.map((m) => sadelestir(m ?? '')).filter(Boolean).join(' | ');
  return parcalar.every((p) => sade.includes(p));
}

/** Roma rakamlarının harf değerleri. I-XXXIX yeter: kaburgalar, omurlar, parmaklar, kafa sinirleri. */
const ROMA = /** @type {Record<string, number>} */ ({ I: 1, V: 5, X: 10 });

/**
 * Büyük harfle yazılmış Roma rakamının değeri (I-XXXIX); Roma rakamı değilse null.
 * @param {string} s
 * @returns {number | null}
 */
export function romaRakami(s) {
  if (!s || !/^X{0,3}(?:IX|IV|V?I{0,3})$/.test(s)) return null;
  let toplam = 0;
  for (let i = 0; i < s.length; i++) {
    const deger = ROMA[s[i]];
    toplam += deger < (ROMA[s[i + 1]] ?? 0) ? -deger : deger;
  }
  return toplam;
}

/** Sıra sayısı sözcükleri (Latince üç cinsiyetiyle, İngilizce, Türkçe), küçük harfle. */
const SIRA_SOZCUKLERI = (() => {
  /** @type {Map<string, number>} */
  const m = new Map();
  ['prim', 'secund', 'terti', 'quart', 'quint', 'sext', 'septim', 'octav', 'non', 'decim', 'undecim', 'duodecim'].forEach((kok, i) => {
    for (const ek of ['us', 'a', 'um']) m.set(kok + ek, i + 1);
  });
  ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'].forEach((s, i) => m.set(s, i + 1));
  ['birinci', 'ikinci', 'üçüncü', 'dördüncü', 'beşinci', 'altıncı', 'yedinci', 'sekizinci', 'dokuzuncu', 'onuncu', 'on birinci', 'on ikinci'].forEach((s, i) => m.set(s, i + 1));
  return m;
})();

/** Addaki sözcükler (arkasındaki nokta dahil: "3. kaburga"); Türkçenin iki sözcüklü sıra sayıları tek parça. */
const SOZCUK = /[Oo]n (?:birinci|ikinci)(?![\p{L}\p{N}])|[\p{L}\p{N}]+\.?/gu;

/**
 * Listenin sıralama anahtarı. Addaki sayılar (rakamlar, Roma rakamları, sıra sayısı
 * sözcükleri) adın sonuna sayı olarak alınır. Böylece aynı türden yapılar yan yana ve sayı
 * sırasıyla durur: Costa prima, Costa secunda, Costa III ... Costa XII; First rib ...
 * Twelfth rib; 1. kaburga ... 12. kaburga.
 * @param {string} ad
 * @param {string} yerel Küçük harfe çevirmenin dili (tr ya da en)
 */
export function siraAnahtari(ad, yerel) {
  /** @type {number[]} */
  const sayilar = [];
  const govde = ad.replace(SOZCUK, (s) => {
    const sozcuk = s.endsWith('.') ? s.slice(0, -1) : s;
    const sayi = /^\d+$/.test(sozcuk) ? Number(sozcuk) : (romaRakami(sozcuk) ?? SIRA_SOZCUKLERI.get(sozcuk.toLocaleLowerCase(yerel)) ?? null);
    if (sayi === null) return s;
    sayilar.push(sayi);
    return '';
  });
  // Sayı çıkınca boş kalan ayraçlar da gider: "Nervus trochlearis [IV]".
  const sade = govde.replace(/\[\s*\]|\(\s*\)/g, '').replace(/\s+/g, ' ').trim();
  return sayilar.length ? `${sade} ${sayilar.join(' ')}` : sade;
}

/**
 * Sahnedeki yapıları sisteme göre öbekler.
 * @param {{
 *   yapilar: Yapi[], sahnede: (ag: string) => boolean, gizli: (ag: string) => boolean,
 *   sistemi: (ag: string) => string | undefined, sistemSirasi: readonly string[],
 *   dil: TerimDili, suzgec?: string
 * }} g
 *   yapilar: seçilebilir yapılar; sahnede: ağ yüklü ve katmanı açık mı; sistemi: ağın katmanı
 * @returns {ListeObegi[]}
 */
export function sahneListesi(g) {
  const parcalar = sadelestir(g.suzgec ?? '').split(' ').filter(Boolean);
  /** @type {Map<string, ListeSatiri[]>} */
  const obekler = new Map();
  for (const yapi of g.yapilar) {
    const aglar = (yapi.model?.aglar ?? []).filter(g.sahnede);
    if (!aglar.length || !suzgecTutar(yapi, parcalar)) continue;
    const sistem = g.sistemi(aglar[0]) ?? yapi.sistem;
    const satir = { yapi, ad: yapiAdi(yapi, g.dil), aglar, gizli: aglar.every(g.gizli) };
    const liste = obekler.get(sistem);
    if (liste) liste.push(satir);
    else obekler.set(sistem, [satir]);
  }
  const yerel = g.dil === 'tr' ? 'tr' : 'en';
  const sira = (/** @type {string} */ s) => {
    const i = g.sistemSirasi.indexOf(s);
    return i < 0 ? g.sistemSirasi.length : i;
  };
  /** @type {Map<ListeSatiri, string>} */
  const anahtarlar = new Map();
  const anahtar = (/** @type {ListeSatiri} */ s) => {
    let a = anahtarlar.get(s);
    if (a === undefined) anahtarlar.set(s, (a = siraAnahtari(s.ad, yerel)));
    return a;
  };
  const karsilastir = (/** @type {ListeSatiri} */ a, /** @type {ListeSatiri} */ b) =>
    anahtar(a).localeCompare(anahtar(b), yerel, { sensitivity: 'base', numeric: true }) || a.ad.localeCompare(b.ad, yerel) || a.yapi.id.localeCompare(b.yapi.id);
  return [...obekler]
    .sort(([a], [b]) => sira(a) - sira(b) || a.localeCompare(b))
    .map(([sistem, satirlar]) => ({ sistem, satirlar: satirlar.sort(karsilastir) }));
}
