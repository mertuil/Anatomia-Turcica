// @ts-check
// Dersin bir aşamasının turu (KARARLAR.md, 317 ve 318): adımların planı, cevaplar, yanlışın
// sonra yeniden sorulması, doğruluk ve seri, ad yazma. Saf mantıktır (ekran ve depo yok);
// sinama/ders.test.mjs içinde sınanır. Ekran tarafı ders-arayuz.js içindedir.
//
// Adım türleri:
//   tanit  yapı tek tek tanıtılır (cevap yok; Keşfet'te tanıtma, Alıştır'da kısa tekrar)
//   goster adı verilir, yapı modelde gösterilir
//   tani   yapı modelde işaretlidir, dört addan doğrusu seçilir
//   yaz    yapı modelde işaretlidir, adı yazılır
// Aşamalar:
//   0 Keşfet:  her yapı tanıtılır; sonra her yapı için gösterme ya da tanıma sorusu
//   1 Alıştır: kısa tekrar; sonra her yapı için ad yazma ve gösterme
//   2 Ustalaş: her yapı için beklenmedik açıdan gösterme ve adı ezbere yazma
// Yanlış cevaplanan soru turun sonuna bir kez daha eklenir; yeniden sorulan soru doğruluk
// oranını değiştirmez ve puan getirmez.

/**
 * @typedef {'tanit' | 'goster' | 'tani' | 'yaz'} AdimTipi
 * @typedef {{
 *   tip: AdimTipi, yapiId: string, secenekler?: string[], aci?: boolean, ezber?: boolean,
 *   tekrar?: boolean, sonuc: null | 'dogru' | 'yanlis', puan?: number
 * }} Adim
 *   aci: gösterme sorusu beklenmedik bir açıdan; ezber: ad yazmada ilk harf ve harf yerleri yok;
 *   tekrar: yanlıştan sonra yeniden sorulan adım (orana ve puana girmez)
 * @typedef {{
 *   surum: 1, unite: string, ders: string, asama: number, adimlar: Adim[], sira: number,
 *   seri: number, enUzunSeri: number, basla: number
 * }} DersTuru
 */

import { PUAN } from './yol.js';

/** Tanıma sorusundaki seçenek sayısı. */
export const SECENEK_SAYISI = 4;
/** İlk denemede doğru cevaplanan sorunun puanı (yolun puan kuralı). */
export const DOGRU_PUANI = PUAN.dogru;

/**
 * Dizinin karıştırılmış kopyası (Fisher-Yates).
 * @template T
 * @param {T[]} dizi
 * @param {() => number} rastgele
 * @returns {T[]}
 */
export function karistir(dizi, rastgele) {
  const d = [...dizi];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(rastgele() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

/**
 * Tanıma sorusunun seçenekleri: doğru yapı ve havuzdan (ünitenin yapıları) rastgele üç başkası,
 * karışık sırada. Çakışma süzgeci verilmişse kapsayan ya da kapsanan yapılar elenir.
 * @param {string} yapiId
 * @param {string[]} havuz
 * @param {() => number} rastgele
 * @param {(a: string, b: string) => boolean} [cakisir]
 */
export function secenekler(yapiId, havuz, rastgele, cakisir) {
  const temiz = karistir([...new Set(havuz)].filter((id) => id !== yapiId), rastgele);
  const ayrik = cakisir ? temiz.filter((id) => !cakisir(yapiId, id)) : temiz;
  const obur = ayrik.length >= SECENEK_SAYISI - 1 ? ayrik : [...ayrik, ...temiz.filter((id) => !ayrik.includes(id))];
  return karistir([yapiId, ...obur.slice(0, SECENEK_SAYISI - 1)], rastgele);
}

/**
 * Bir aşamanın adımları.
 * @param {string[]} yapilar Dersin bu sahnede sorulabilen yapıları, dersteki sırayla
 * @param {number} asama 0 Keşfet, 1 Alıştır, 2 Ustalaş
 * @param {{ rastgele?: () => number, havuz?: string[], cakisir?: (a: string, b: string) => boolean }} [secenek]
 *   havuz: tanıma seçeneklerinin alınacağı yapılar (ünitenin sahnede sorulabilen yapıları)
 * @returns {Adim[]}
 */
export function dersPlani(yapilar, asama, { rastgele = Math.random, havuz = yapilar, cakisir } = {}) {
  const tanit = yapilar.map((yapiId) => /** @type {Adim} */ ({ tip: 'tanit', yapiId, sonuc: null }));
  const sirali = karistir(yapilar, rastgele);
  if (asama === 0) {
    // Gösterme ve tanıma soruları sırayla dağıtılır.
    const sorular = sirali.map((yapiId, i) => /** @type {Adim} */ (i % 2 === 0
      ? { tip: 'goster', yapiId, sonuc: null }
      : { tip: 'tani', yapiId, secenekler: secenekler(yapiId, havuz, rastgele, cakisir), sonuc: null }));
    return [...tanit, ...sorular];
  }
  if (asama === 1) {
    const yaz = yapilar.map((yapiId) => /** @type {Adim} */ ({ tip: 'yaz', yapiId, sonuc: null }));
    const goster = yapilar.map((yapiId) => /** @type {Adim} */ ({ tip: 'goster', yapiId, sonuc: null }));
    return [...tanit, ...ardArda(yaz, goster, rastgele)];
  }
  const goster = yapilar.map((yapiId) => /** @type {Adim} */ ({ tip: 'goster', yapiId, aci: true, sonuc: null }));
  const yaz = yapilar.map((yapiId) => /** @type {Adim} */ ({ tip: 'yaz', yapiId, ezber: true, sonuc: null }));
  return ardArda(goster, yaz, rastgele);
}

/**
 * İki diziyi karıştırıp birer birer sırayla birleştirir. Aynı yapı art arda gelmesin diye
 * karıştırma, böyle bir sıra çıkana dek (en çok 200 kez) yinelenir; çıkmazsa son sıra kalır
 * (tek yapılık derste kaçınılmazdır).
 * @param {Adim[]} a
 * @param {Adim[]} b
 * @param {() => number} rastgele
 * @returns {Adim[]}
 */
function ardArda(a, b, rastgele) {
  /** @type {Adim[]} */
  let sonuc = [];
  for (let deneme = 0; deneme < 200; deneme++) {
    const x = karistir(a, rastgele);
    const y = karistir(b, rastgele);
    sonuc = [];
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      if (x[i]) sonuc.push(x[i]);
      if (y[i]) sonuc.push(y[i]);
    }
    if (sonuc.every((s, i) => i === 0 || s.yapiId !== sonuc[i - 1].yapiId)) break;
  }
  return sonuc;
}

/**
 * Yeni tur.
 * @param {{ unite: string, ders: string, asama: number, adimlar: Adim[], basla: number }} g
 * @returns {DersTuru}
 */
export function dersTuru({ unite, ders, asama, adimlar, basla }) {
  return { surum: 1, unite, ders, asama, adimlar, sira: 0, seri: 0, enUzunSeri: 0, basla };
}

/** @param {DersTuru} tur */
export const gecerliAdim = (tur) => tur.adimlar[tur.sira] ?? null;

/** @param {DersTuru} tur */
export const dersBitti = (tur) => tur.sira >= tur.adimlar.length;

/**
 * Tanıtma adımları arasında geri gider (yalnız tanıtma bloğunun içinde).
 * @param {DersTuru} tur
 * @returns {DersTuru}
 */
export function geri(tur) {
  const onceki = tur.adimlar[tur.sira - 1];
  return onceki?.tip === 'tanit' && gecerliAdim(tur)?.tip === 'tanit' ? { ...tur, sira: tur.sira - 1 } : tur;
}

/**
 * Sıradaki adıma geçer. Soru adımı cevaplanmadan geçilmez.
 * @param {DersTuru} tur
 * @returns {DersTuru}
 */
export function ileri(tur) {
  const adim = gecerliAdim(tur);
  if (!adim || (adim.tip !== 'tanit' && adim.sonuc === null)) return tur;
  return { ...tur, sira: tur.sira + 1 };
}

/**
 * Soru adımını cevaplar. Yanlışsa (yeniden sorulan bir adım değilse) adım turun sonuna bir kez
 * daha eklenir. İlk denemede doğru cevap puan getirir. Aynı adım ikinci kez cevaplanamaz.
 * @param {DersTuru} tur
 * @param {boolean} dogru
 * @param {{ rastgele?: () => number, havuz?: string[] }} [secenek] Yeniden sorulan tanıma
 *   sorusunun seçenekleri yeniden karıştırılır
 * @returns {DersTuru}
 */
export function cevapla(tur, dogru, { rastgele = Math.random, havuz } = {}) {
  const adim = gecerliAdim(tur);
  if (!adim || adim.tip === 'tanit' || adim.sonuc !== null) return tur;
  const puan = dogru && !adim.tekrar ? DOGRU_PUANI : 0;
  const adimlar = tur.adimlar.map((a, i) => (i === tur.sira ? { ...a, sonuc: /** @type {'dogru' | 'yanlis'} */ (dogru ? 'dogru' : 'yanlis'), puan } : a));
  if (!dogru && !adim.tekrar) {
    /** @type {Adim} */
    const yeniden = { ...adim, sonuc: null, tekrar: true };
    delete yeniden.puan;
    if (adim.secenekler) yeniden.secenekler = havuz ? secenekler(adim.yapiId, havuz, rastgele) : karistir(adim.secenekler, rastgele);
    adimlar.push(yeniden);
  }
  const seri = dogru ? tur.seri + 1 : 0;
  return { ...tur, adimlar, seri, enUzunSeri: Math.max(tur.enUzunSeri, seri) };
}

/**
 * Turun durumu: ilk denemedeki sorulara göre doğruluk, sayaç ve puan.
 * @param {DersTuru} tur
 */
export function dersOzeti(tur) {
  const ilk = tur.adimlar.filter((a) => a.tip !== 'tanit' && !a.tekrar);
  const cevaplanan = ilk.filter((a) => a.sonuc !== null);
  const dogru = cevaplanan.filter((a) => a.sonuc === 'dogru').length;
  const yanlislar = [...new Set(cevaplanan.filter((a) => a.sonuc === 'yanlis').map((a) => a.yapiId))];
  return {
    soru: ilk.length,
    cevaplanan: cevaplanan.length,
    dogru,
    /** Şimdiye dek cevaplananlarda doğru oranı (0-1); cevap yoksa 1 */
    dogruluk: cevaplanan.length ? dogru / cevaplanan.length : 1,
    puan: tur.adimlar.reduce((t, a) => t + (a.puan ?? 0), 0),
    yanlislar,
    /** Göstergedeki sayaç: kaçıncı adım, toplam adım (yeniden sorulanlar eklendikçe büyür) */
    adim: Math.min(tur.sira + 1, tur.adimlar.length),
    adimToplam: tur.adimlar.length,
  };
}

// ---------------------------------------------------------------------------
// Ad yazma
// ---------------------------------------------------------------------------

/**
 * Bir karakterin karşılaştırma biçimi: küçük harf, işaretsiz; harf ya da rakam değilse boş.
 * @param {string} c
 */
export function sadeHarf(c) {
  const s = c.replace(/[İIı]/g, 'i').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  return /^[a-z0-9]$/.test(s) ? s : '';
}

/**
 * Adın yalnız harf ve rakamları, sade biçimde: "Os femoris" → "osfemoris".
 * @param {string} ad
 */
export const harfleri = (ad) => [...ad].map(sadeHarf).join('');

/**
 * Yazılan harfe karşılık: kabul edilen adlardan biri yazılanla ve bu harfle sürüyorsa harf
 * kabul edilir. Önce o an izlenen ad denenir, sonra öbürleri (eş anlamlılar).
 * @param {string[]} adlar Kabul edilen adlar; ilki gösterilen addır
 * @param {{ yazilan: string, hedef: number }} durum yazilan: sade harfler; hedef: izlenen adın sırası
 * @param {string} harf Basılan karakter
 * @returns {{ kabul: boolean, yazilan: string, hedef: number, bitti: boolean } | null}
 *   null: karakter harf ya da rakam değil (boşluk, tire): yok sayılır
 */
export function harfDene(adlar, durum, harf) {
  const c = sadeHarf(harf);
  if (!c) return null;
  const yeni = durum.yazilan + c;
  const sira = [durum.hedef, ...adlar.map((_, i) => i).filter((i) => i !== durum.hedef)];
  const hedef = sira.find((i) => adlar[i] !== undefined && harfleri(adlar[i]).startsWith(yeni));
  if (hedef === undefined) return { kabul: false, yazilan: durum.yazilan, hedef: durum.hedef, bitti: false };
  return { kabul: true, yazilan: yeni, hedef, bitti: harfleri(adlar[hedef]) === yeni };
}

/**
 * Sıradaki doğru harf (ipucu); ad bittiyse boş.
 * @param {string} ad
 * @param {string} yazilan
 */
export function siradakiHarf(ad, yazilan) {
  return harfleri(ad)[yazilan.length] ?? '';
}

/**
 * Yazma alanının hücreleri: adın her karakteri için ne gösterileceği. Harf ve rakamlar
 * yazıldıkça adın kendi yazımıyla görünür; yazılmamışlar boş yer (ilk harf ezber dışında soluk
 * görünür); boşluk ve tireler olduğu gibi kalır.
 * @param {string} ad
 * @param {string} yazilan Sade harfler
 * @param {{ ezber?: boolean }} [secenek]
 * @returns {{ karakter: string, durum: 'yazildi' | 'bos' | 'ilk' | 'ayirici' }[]}
 */
export function yazimHucreleri(ad, yazilan, { ezber = false } = {}) {
  let n = 0;
  return [...ad].map((karakter) => {
    if (!sadeHarf(karakter)) return { karakter, durum: /** @type {const} */ ('ayirici') };
    const i = n++;
    if (i < yazilan.length) return { karakter, durum: /** @type {const} */ ('yazildi') };
    if (i === 0 && !ezber) return { karakter, durum: /** @type {const} */ ('ilk') };
    return { karakter, durum: /** @type {const} */ ('bos') };
  });
}

/**
 * Süre biçimi: 3:44.
 * @param {number} ms
 */
export function sureYaz(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
