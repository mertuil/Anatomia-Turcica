// @ts-check
// Sayfanın açılışta istediği dosyalar (site/ klasörüne göre) ve boyutları: ilk açılış hesabı
// (dogrula.mjs, 10. denetim; belgeler/KARARLAR.md, 274).
//
// Liste sayfanın kendi kaynaklarından kurulur:
//   - index.html ve içindeki <link href> ile <script src> adresleri (simge, stil, betikler);
//   - stil dosyalarındaki url() adresleri (data: adresleri dışında);
//   - modül betiklerinden durağan içe aktarmalarla (import ... from, export ... from, import '...')
//     ulaşılan dosyalar; çıplak adresler index.html'deki içe aktarma haritasıyla çözülür.
//     import() ile sonradan yüklenen modüller sayılmaz;
//   - açılış verisi (AYAR.acilisVerisi) ve ilk modeller (AYAR.ilkModeller, AYAR.ilkDuzey düzeyinde).
// Sayfanın kodu açılışta bunların dışında bir dosya indirmez (fetch yalnız veri.js ve model.js'te;
// sinama/site.test.mjs). Liste, tarayıcının açılışta indirdiği dosyalarla yerelde karşılaştırıldı
// (performance.getEntriesByType('resource'); 274).
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { AYAR, modelDosyaAdi } from '../site/js/ayar.js';

/**
 * index.html'deki içe aktarma haritası.
 * @param {string} html
 * @returns {Record<string, string>}
 */
export function iceAktarmaHaritasi(html) {
  const m = html.match(/<script type="importmap">([\s\S]*?)<\/script>/);
  return m ? JSON.parse(m[1]).imports ?? {} : {};
}

/**
 * Bir modülün durağan içe aktarma adresleri: import ... from, export ... from ve import '...'
 * bildirimleri. Bildirim satır başında ya da ";" veya "}" ardından gelir (küçültülmüş three.js'te
 * bütün bildirimler aynı satırdadır). import() ile yapılan yüklemeler ve yorumlardaki tür
 * başvuruları sayılmaz.
 * @param {string} kaynak
 * @returns {string[]}
 */
export function durgunIceAktarmalar(kaynak) {
  return [
    ...[...kaynak.matchAll(/(?:^|[;}])\s*(?:import|export)\b[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]/gm)].map((m) => m[1]),
    ...[...kaynak.matchAll(/(?:^|[;}])\s*import\s*['"]([^'"]+)['"]/gm)].map((m) => m[1]),
  ];
}

/**
 * İçe aktarma adresini site/ içindeki dosyaya çözer; çözülemiyorsa null. Haritadaki hedefler
 * sayfaya (index.html) göredir; birden çok önek uyarsa en uzunu geçerlidir.
 * @param {string} adres
 * @param {string} dosya İçe aktaran dosya (site/ klasörüne göre)
 * @param {Record<string, string>} harita
 * @returns {string | null}
 */
export function iceAktarmaCoz(adres, dosya, harita) {
  if (adres.startsWith('./') || adres.startsWith('../')) return path.posix.normalize(path.posix.join(path.posix.dirname(dosya), adres));
  if (Object.hasOwn(harita, adres)) return path.posix.normalize(harita[adres]);
  const onek = Object.keys(harita)
    .filter((k) => k.endsWith('/') && adres.startsWith(k))
    .sort((x, y) => y.length - x.length)[0];
  return onek === undefined ? null : path.posix.normalize(harita[onek] + adres.slice(onek.length));
}

/**
 * Sayfanın açılışta istediği dosyalar, istenme sırasına yakın bir sırayla.
 * @param {string} site site/ klasörünün yolu
 * @returns {{ dosyalar: string[], hatalar: string[] }}
 */
export function acilisDosyalari(site) {
  /** @type {string[]} */
  const hatalar = [];
  /** @type {Set<string>} */
  const liste = new Set();
  /** @param {string} goreli @param {string} neden */
  const ekle = (goreli, neden) => {
    const ad = path.posix.normalize(goreli.split(/[?#]/)[0]);
    if (/^([a-z][a-z0-9+.-]*:|\/)/i.test(ad)) {
      hatalar.push(`${neden}: göreli olmayan adres (${goreli})`);
      return false;
    }
    if (!existsSync(path.join(site, ad)) || !statSync(path.join(site, ad)).isFile()) {
      hatalar.push(`${neden}: dosya yok (${ad})`);
      return false;
    }
    const yeni = !liste.has(ad);
    liste.add(ad);
    return yeni;
  };

  ekle('index.html', 'sayfa');
  const html = readFileSync(path.join(site, 'index.html'), 'utf8');
  const harita = iceAktarmaHaritasi(html);
  /** @type {string[]} */
  const moduller = [];
  /** @type {string[]} */
  const stiller = [];
  for (const [etiket] of html.matchAll(/<(?:link|script)\b[^>]*>/gi)) {
    const adres = /\b(?:href|src)\s*=\s*"([^"]*)"/i.exec(etiket)?.[1];
    if (!adres) continue;
    if (!ekle(adres, 'index.html')) continue;
    const ad = path.posix.normalize(adres.split(/[?#]/)[0]);
    if (/^<script\b/i.test(etiket) && /\btype\s*=\s*"module"/i.test(etiket)) moduller.push(ad);
    if (/^<link\b/i.test(etiket) && /\brel\s*=\s*"stylesheet"/i.test(etiket)) stiller.push(ad);
  }

  // Stil dosyalarındaki adresler (yazı tipi, görsel).
  for (const stil of stiller) {
    const css = readFileSync(path.join(site, stil), 'utf8');
    for (const m of css.matchAll(/url\(\s*['"]?([^'")]+)/gi)) {
      if (m[1].startsWith('data:')) continue;
      ekle(path.posix.join(path.posix.dirname(stil), m[1]), stil);
    }
  }

  // Modüllerin durağan içe aktarmaları.
  const yigin = [...moduller];
  while (yigin.length) {
    const dosya = /** @type {string} */ (yigin.pop());
    for (const adres of durgunIceAktarmalar(readFileSync(path.join(site, dosya), 'utf8'))) {
      const hedef = iceAktarmaCoz(adres, dosya, harita);
      if (!hedef) {
        hatalar.push(`${dosya}: çözülemeyen içe aktarma "${adres}"`);
        continue;
      }
      if (ekle(hedef, dosya)) yigin.push(hedef);
    }
  }

  // Açılış verisi ve ilk modeller.
  for (const ad of Object.values(AYAR.acilisVerisi)) ekle(path.posix.join(AYAR.veriTabani, ad), 'açılış verisi');
  for (const ad of AYAR.ilkModeller) ekle(path.posix.join(AYAR.modelTabani, modelDosyaAdi(ad, AYAR.ilkDuzey)), 'ilk modeller');

  return { dosyalar: [...liste], hatalar };
}
