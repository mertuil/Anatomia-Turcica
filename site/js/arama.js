// @ts-check
// Üç dilde ada göre arama. Saf mantık; sinama/arama.test.mjs içinde sınanır.
import { TERIM_DILLERI } from './veri.js';

/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./veri.js').TerimDili} TerimDili
 * @typedef {{ dil: TerimDili, metin: string, sade: string, asil: boolean }} Girdi
 * @typedef {{ yapi: Yapi, girdiler: Girdi[] }} DizinKaydi
 * @typedef {{ yapi: Yapi, puan: number, eslesen: string, dil: TerimDili, asil: boolean, sira: number }} Sonuc
 */

/**
 * Karşılaştırma için metni sadeleştirir: küçük harf, Türkçe harfler ve öbür
 * işaretli harfler işaretsiz, noktalama boşluk. "Şakak", "sakak" ve "ŞAKAK"
 * aynı sonucu verir.
 * @param {string} metin
 */
export function sadelestir(metin) {
  return metin
    .replace(/[İIı]/g, 'i')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Arama dizinini kurar.
 * @param {Yapi[]} yapilar
 * @returns {DizinKaydi[]}
 */
export function aramaDizini(yapilar) {
  return yapilar.map((yapi) => {
    /** @type {Girdi[]} */
    const girdiler = [];
    const ekle = (/** @type {TerimDili} */ dil, /** @type {string | undefined} */ metin, /** @type {boolean} */ asil) => {
      const m = (metin ?? '').trim();
      const sade = sadelestir(m);
      if (sade && !girdiler.some((g) => g.sade === sade && g.dil === dil)) girdiler.push({ dil, metin: m, sade, asil });
    };
    for (const dil of TERIM_DILLERI) ekle(dil, yapi.ad[dil], true);
    // Kısa ad (C3, T1) dilden bağımsızdır; Latince girdi olarak tutulur.
    ekle('la', yapi.ad.kisa, false);
    for (const dil of TERIM_DILLERI) for (const es of yapi.esanlam?.[dil] ?? []) ekle(dil, es, false);
    return { yapi, girdiler };
  });
}

/**
 * Puanlar. Tam eşleşme her zaman en öndedir. Öbür eşleşmelerde seçili dil,
 * eşleşmenin türünden ağır basar: Türkçe adlarda asıl sözcük sonda
 * durduğu için ("Üst köpek dişi") Türkçe arayan birine sözcük başı eşleşmesi,
 * başka dildeki bir ad başı eşleşmesinden ("Distal phalanx") önce gelmelidir.
 */
const PUAN = Object.freeze({ tam: 200, adBasi: 80, sozcukBasi: 60, icinde: 40, seciliDil: 25, asilAd: 3 });

/**
 * Bir girdinin sorguyla ne kadar örtüştüğünü puanlar. Örtüşmüyorsa 0.
 * @param {string} sade Girdinin sade hali
 * @param {string} sorgu Sade sorgu
 * @param {string[]} parcalar Sorgunun sözcükleri
 */
function puanla(sade, sorgu, parcalar) {
  if (sade === sorgu) return PUAN.tam;
  if (sade.startsWith(sorgu)) return PUAN.adBasi;
  const sozcukler = sade.split(' ');
  if (parcalar.every((p) => sozcukler.some((s) => s.startsWith(p)))) return PUAN.sozcukBasi;
  if (parcalar.every((p) => sade.includes(p))) return PUAN.icinde;
  return 0;
}

/**
 * Arar. Bütün dillerde arar; seçili dildeki (ya da dillerdeki) eşleşme öne geçer.
 * Türkçe arayüzde Latince ve Türkçe birlikte seçilidir (dil.js, aramaDilleri).
 * @param {DizinKaydi[]} dizin
 * @param {string} sorgu
 * @param {{ dil?: TerimDili | readonly TerimDili[], sinir?: number }} [secenek]
 * @returns {Sonuc[]}
 */
export function ara(dizin, sorgu, { dil = 'la', sinir = 8 } = {}) {
  const s = sadelestir(sorgu);
  if (!s) return [];
  const parcalar = s.split(' ');
  const secili = new Set(typeof dil === 'string' ? [dil] : dil);
  /** @type {Sonuc[]} */
  const sonuclar = [];
  dizin.forEach((kayit, sira) => {
    /** @type {Sonuc | null} */
    let enIyi = null;
    for (const g of kayit.girdiler) {
      const temel = puanla(g.sade, s, parcalar);
      if (!temel) continue;
      const puan = temel + (secili.has(g.dil) ? PUAN.seciliDil : 0) + (g.asil ? PUAN.asilAd : 0);
      if (!enIyi || puan > enIyi.puan) enIyi = { yapi: kayit.yapi, puan, eslesen: g.metin, dil: g.dil, asil: g.asil, sira };
    }
    if (enIyi) sonuclar.push(enIyi);
  });
  // Eşit puanda verideki sıra korunur: kayıtlar anatomik sırayla durur (Costa prima, secunda, III...).
  // Bu yüzden puana ad uzunluğu gibi sürekli bir ölçü katılmaz.
  sonuclar.sort((a, b) => b.puan - a.puan || a.sira - b.sira);
  return sonuclar.slice(0, sinir);
}
