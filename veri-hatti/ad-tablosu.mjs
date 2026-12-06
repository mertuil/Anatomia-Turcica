// @ts-check
// Ad onay tablosu: site/veri/yapilar.json içindeki bütün adları, sahibinin
// gözden geçirmesi için tek bir Markdown tablosuna döker.
//
// Kullanım (depo kökünde):  node veri-hatti/ad-tablosu.mjs
// Çıktı: belgeler/AD-ONAY-TABLOSU.md (her çalıştırmada baştan yazılır).
//
// Tablo yalnız okumak içindir. Düzeltmeler yapı dosyasında yapılır; onay
// bayrağını (dogrulandi) yalnız sahibi çevirir. Bu betik hiçbir kaydı değiştirmez.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ceviriOlustur } from '../site/js/dil.js';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HEDEF = 'belgeler/AD-ONAY-TABLOSU.md';
const t = ceviriOlustur('tr');

/** @type {import('../site/js/veri.js').Yapi[]} */
const yapilar = JSON.parse(readFileSync(path.join(kok, 'site/veri/yapilar.json'), 'utf8')).yapilar;

/** Tablo hücresi: dikey çizgi tabloyu bozmasın. @param {unknown} v */
const hucre = (v) => String(v ?? '').replace(/\|/g, '\\|').trim();
/** @param {string[] | undefined} liste */
const virgullu = (liste) => (liste ?? []).filter(Boolean).join('; ');

/**
 * Kaydın durumu: adların nereden geldiği.
 * @param {import('../site/js/veri.js').Yapi} y
 */
function durum(y) {
  const parcalar = [];
  if (y.ta2 == null) {
    const m = (y.not ?? '').match(/en yakın TA2 terimi (\d+) ([^(]+?) \(/);
    parcalar.push(m ? `kurulmuş ad (TA2 ${m[1]} ${m[2]})` : 'kurulmuş ad');
  }
  const ek = (y.not ?? '').match(/yerleşik kullanım olarak arama için eklendi: ([^.]+)\./);
  if (ek) parcalar.push(`TA2 dışı eş anlamlı: ${ek[1]}`);
  if (y.dogrulandi === true) parcalar.push('onaylı');
  return parcalar.join('; ');
}

/** @param {import('../site/js/veri.js').Yapi} y */
function esanlam(y) {
  const parcalar = [];
  if (y.ad.kisa) parcalar.push(y.ad.kisa);
  for (const dil of /** @type {const} */ (['la', 'en', 'tr'])) {
    const liste = virgullu(y.esanlam?.[dil]);
    if (liste) parcalar.push(`${dil.toUpperCase()}: ${liste}`);
  }
  return parcalar.join(' · ');
}

const satirlar = [];
const yaz = (/** @type {string} */ s = '') => satirlar.push(s);

const kurulmus = yapilar.filter((y) => y.ta2 == null);
const onayli = yapilar.filter((y) => y.dogrulandi === true);
const gruplar = yapilar.filter((y) => y.tur === 'grup');

yaz('# Ad onay tablosu');
yaz();
yaz('Bu dosya `node veri-hatti/ad-tablosu.mjs` ile `site/veri/yapilar.json` dosyasından üretilir; elle düzenlenmez. Düzeltmeler yapı dosyasında yapılır, tablo yeniden üretilir.');
yaz();
yaz(`**Durum:** ${yapilar.length} kayıt (${yapilar.length - gruplar.length} yapı, ${gruplar.length} grup başlığı). Onaylı: ${onayli.length}. TA2'de tekil terimi olmadığı için adı kurulmuş yapı: ${kurulmus.length}.`);
yaz();
yaz('## Neye bakılacak');
yaz();
yaz('1. **Türkçe ad.** Bütün Türkçe adlar taslaktır. Yanlış ya da tercih edilmeyen ad düzeltilir.');
yaz('2. **Kurulmuş Latince ve İngilizce adlar.** "Durum" sütununda "kurulmuş ad" yazan yapıların TA2\'de tekil terimi yoktur; adları parantezdeki TA2 terimine sıra ya da konum eklenerek kurulmuştur. Bu adlar da onay bekler.');
yaz('3. **Eş anlamlılar.** Aramada kabul edilen öbür adlar. "TA2 dışı eş anlamlı" yazanlar TA2\'nin o satırında yoktur; yerleşik kullanım olarak eklenmiştir.');
yaz('4. **Kısa ad.** Omurlarda C1, T1, L1 gibi kısa adlar eş anlamlılar sütununun başında yazar.');
yaz();
yaz('Öbür Latince ve İngilizce adlar FIPAT\'ın TA2 belgesinden (Part 2, Chapter 2: Bones) okunarak geçirilmiştir; kimlik ve sayfa her kaydın `kaynak` alanındadır.');
yaz();
yaz('Onay için kimlikleri (ikinci sütun) ya da bölüm adını söylemek yeterlidir: "Kafatası bölümü onaylı, `os_zygomaticum` Türkçesi şöyle olsun" gibi.');

// Bölümler en üst başlığa göre açılır (Cranium, Columna vertebralis ...); kayıtlar
// dosyadaki anatomik sırayla kalır.
const kimlikten = new Map(yapilar.map((y) => [y.id, y]));
/** @param {import('../site/js/veri.js').Yapi} y */
function enUst(y) {
  const gorulen = new Set();
  let k = y;
  while (k.ust && kimlikten.has(k.ust) && !gorulen.has(k.id)) {
    gorulen.add(k.id);
    k = /** @type {import('../site/js/veri.js').Yapi} */ (kimlikten.get(k.ust));
  }
  return k;
}

let bolum = '';
let sira = 0;
for (const y of yapilar) {
  const ust = enUst(y);
  if (ust.id !== bolum) {
    bolum = ust.id;
    yaz();
    yaz(`## ${ust.ad.tr ? `${ust.ad.tr} (${ust.ad.la})` : ust.ad.la}`);
    yaz();
    yaz('| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe (taslak) | Eş anlamlılar | Durum |');
    yaz('|---|---|---|---|---|---|---|---|---|');
  }
  sira++;
  const tur = `${t(`tur.${y.tur}`)}${y.tur !== 'grup' && y.taraf === 'cift' ? ', çift' : ''}`;
  yaz(`| ${[
    sira,
    `\`${y.id}\``,
    tur,
    y.ta2 ?? '',
    hucre(y.ad.la),
    hucre(y.ad.en),
    hucre(y.ad.tr),
    hucre(esanlam(y)),
    hucre(durum(y)),
  ].join(' | ')} |`);
}
yaz();

writeFileSync(path.join(kok, HEDEF), `${satirlar.join('\n')}`);
console.log(`${HEDEF}: ${yapilar.length} kayıt, ${onayli.length} onaylı, ${kurulmus.length} kurulmuş ad`);
