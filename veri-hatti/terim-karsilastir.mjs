// @ts-check
// Düzeltme tablosunu üretir: Z-Anatomy'nin TA2 tablosundan alınan adlar ile
// FIPAT'ın TA2 belgesinden okunan adlar arasındaki farklar.
//
// Kullanım (depo kökünde):  npm run terim      ya da      node veri-hatti/terim-karsilastir.mjs
// Girdi:  veri-hatti/terimler/ta2-zanatomy.csv  Z-Anatomy tablosundaki yazım (zanatomy-terimler.mjs üretir)
//         veri-hatti/terimler/ta2-fipat.csv     FIPAT belgesinden okunan terimler
// Çıktı:  veri-hatti/terimler/ta2-duzeltme.csv  ta2, alan (la | en), zanatomy, fipat, fark
//
// Kural (belgeler/KARARLAR.md, 46): iki kaynak ayrıştığında FIPAT'taki yazım
// geçerlidir; fark bu tabloda tutulur. "fark" sütunu:
//   parantez   Z-Anatomy ada parantez eklemiş ("Atlas (C1)")
//   harf       yalnız büyük-küçük harf, boşluk ya da kısa çizgi farkı
//   esanlamli  Z-Anatomy, FIPAT satırındaki eş anlamlıyı (ya da ABD İngilizcesini) yazmış
//   yazim      yazım ya da terim farkı
// FIPAT adının sonundaki ♂ ya da ♀ işareti karşılaştırmadan önce atılır: terimin
// parçası değildir, yayında da adda durmaz (yapilar-uret.mjs, cinsiyetiAyir).
// Tablo elle düzenlenmez; "npm run dogrula" güncel olduğunu denetler.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { csvOku, csvYaz, listeAyir } from './ortak.mjs';
import { FIPAT_TABLOSU, ZANATOMY_TABLOSU, cinsiyetiAyir, zAnatomyAdi } from './yapilar-uret.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DUZELTME_TABLOSU = 'veri-hatti/terimler/ta2-duzeltme.csv';
const BASLIKLAR = ['ta2', 'alan', 'zanatomy', 'fipat', 'fark'];

const sade = (/** @type {string} */ s) => s.toLocaleLowerCase('en').replace(/[\s-]+/gu, ' ').trim();

/**
 * @param {string} z Z-Anatomy'deki ad
 * @param {string} f FIPAT'taki ad
 * @param {string[]} digerleri FIPAT satırındaki eş anlamlılar
 * @returns {string | null} Fark türü; adlar aynıysa null
 */
export function farkTuru(z, f, digerleri) {
  if (z === f) return null;
  const parantezsiz = zAnatomyAdi(z);
  if (parantezsiz === f) return 'parantez';
  if (sade(parantezsiz) === sade(f)) return 'harf';
  if (digerleri.some((d) => sade(d) === sade(parantezsiz))) return 'esanlamli';
  return 'yazim';
}

/**
 * @returns {{ satirlar: Record<string, string | number>[], metin: string, ortak: number, denetlenmemis: number[] }}
 */
export function duzeltmeTablosu() {
  const oku = (/** @type {string} */ yol) => (existsSync(path.join(kok, yol)) ? csvOku(readFileSync(path.join(kok, yol), 'utf8')) : []);
  const isaretsiz = (/** @type {string} */ ad) => cinsiyetiAyir(ad).ad;
  const fipat = new Map(oku(FIPAT_TABLOSU).map((t) => [Number(t.ta2), t]));
  /** @type {Record<string, string | number>[]} */
  const satirlar = [];
  /** @type {number[]} */
  const denetlenmemis = [];
  let ortak = 0;
  for (const z of oku(ZANATOMY_TABLOSU).sort((a, b) => Number(a.ta2) - Number(b.ta2))) {
    const ta2 = Number(z.ta2);
    const f = fipat.get(ta2);
    if (!f) {
      denetlenmemis.push(ta2);
      continue;
    }
    ortak++;
    const fLa = isaretsiz(f.la);
    const fEn = isaretsiz(f.en);
    const la = farkTuru(z.la, fLa, listeAyir(f.la_esanlam).map(isaretsiz));
    if (la) satirlar.push({ ta2, alan: 'la', zanatomy: z.la, fipat: fLa, fark: la });
    const en = farkTuru(z.en, fEn, [...listeAyir(f.en_us), ...listeAyir(f.en_esanlam)].map(isaretsiz));
    if (en) satirlar.push({ ta2, alan: 'en', zanatomy: z.en, fipat: fEn, fark: en });
  }
  return { satirlar, metin: csvYaz(BASLIKLAR, satirlar), ortak, denetlenmemis };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { satirlar, metin, ortak, denetlenmemis } = duzeltmeTablosu();
  writeFileSync(path.join(kok, DUZELTME_TABLOSU), metin);
  /** @type {Record<string, number>} */
  const sayim = {};
  for (const s of satirlar) sayim[`${s.alan} ${s.fark}`] = (sayim[`${s.alan} ${s.fark}`] ?? 0) + 1;
  console.log(`${DUZELTME_TABLOSU}: iki tabloda ortak ${ortak} terim, ${satirlar.length} fark`);
  for (const [tur, sayi] of Object.entries(sayim).sort()) console.log(`  ${tur}: ${sayi}`);
  if (denetlenmemis.length) console.log(`FIPAT belgesiyle henüz karşılaştırılmamış terim: ${denetlenmemis.length}`);
}
