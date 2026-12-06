// @ts-check
// Ad onay tablosu: bütün adları, sahibinin gözden geçirmesi için tek bir
// Markdown tablosuna döker.
//
// Kullanım (depo kökünde):  npm run ad-tablosu   ya da   node veri-hatti/ad-tablosu.mjs
// Girdi: site/veri/yapilar.json (Latince ve İngilizce TA2 terimleri),
//        site/veri/adlar.json (Türkçe adlar, kalıplar, kalıpla kurulmuş adlar),
//        veri-hatti/terimler/ta2-fipat.csv (en yakın TA2 teriminin adı için)
// Çıktı: belgeler/AD-ONAY-TABLOSU.md (her çalıştırmada baştan yazılır).
//
// Tablo yalnız okumak içindir. Düzeltmeler veri dosyalarında yapılır; onay
// bayraklarını yalnız sahibi çevirir (onay listesi verirse onun adına
// çevrilir). Bu betik hiçbir kaydı değiştirmez.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ceviriOlustur } from '../site/js/dil.js';
import { veriOku } from './dogrula.mjs';
import { csvOku } from './ortak.mjs';
import { FIPAT_TABLOSU } from './yapilar-uret.mjs';

/** @typedef {import('../site/js/veri.js').Yapi} Yapi */

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HEDEF = 'belgeler/AD-ONAY-TABLOSU.md';
const t = ceviriOlustur('tr');

const { temel, adDosyasi, yapilar } = veriOku();
const adKaydi = new Map(adDosyasi.adlar.map((a) => [a.id, a]));
const fipat = new Map(csvOku(readFileSync(path.join(kok, FIPAT_TABLOSU), 'utf8')).map((s) => [Number(s.ta2), s]));

/** Tablo hücresi: dikey çizgi tabloyu bozmasın. @param {unknown} v */
const hucre = (v) => String(v ?? '').replace(/\|/g, '\\|').trim();
/** @param {string[] | undefined} liste */
const virgullu = (liste) => (liste ?? []).filter(Boolean).join('; ');

/**
 * Kaydın durumu: adların nereden geldiği ve hangi aşamada olduğu.
 * @param {Yapi} y
 */
function durum(y) {
  const parcalar = [];
  const a = adKaydi.get(y.id);
  if (y.ta2 == null) {
    const yakin = y.yakinTa2 ? fipat.get(y.yakinTa2) : undefined;
    parcalar.push(`kalıp: ${y.kalip}${y.yakinTa2 ? ` (en yakın terim: TA2 ${y.yakinTa2}${yakin ? ` ${yakin.la}` : ''})` : ''}`);
    if (!y.adYayinda) parcalar.push('kalıp onay bekliyor');
  } else {
    if (!y.adYayinda) parcalar.push('Latince ve İngilizce ad FIPAT belgesiyle denetlenmedi');
    const ek = [...(a?.esanlam?.la ?? []), ...(a?.esanlam?.en ?? [])];
    if (ek.length) parcalar.push(`TA2 satırında olmayan eş anlamlı: ${ek.join('; ')}`);
  }
  if (y.trOnayli) parcalar.push('Türkçe onaylı');
  return parcalar.join('; ');
}

/** @param {Yapi} y */
function esanlam(y) {
  const parcalar = [];
  if (y.ad.kisa) parcalar.push(y.ad.kisa);
  for (const dil of /** @type {const} */ (['la', 'en', 'tr'])) {
    const liste = virgullu(y.esanlam?.[dil]);
    if (liste) parcalar.push(`${dil.toUpperCase()}: ${liste}`);
  }
  return parcalar.join(' · ');
}

/** @type {string[]} */
const satirlar = [];
const yaz = (/** @type {string} */ s = '') => satirlar.push(s);

const gruplar = yapilar.filter((y) => y.tur === 'grup');
const kurulmus = yapilar.filter((y) => y.ta2 == null);
const denetlenmis = yapilar.filter((y) => y.ta2 != null && y.adYayinda);
const denetlenmemis = yapilar.filter((y) => y.ta2 != null && !y.adYayinda);
const trOnayli = yapilar.filter((y) => y.trOnayli);
const trTaslak = yapilar.filter((y) => y.ad.tr && !y.trOnayli);
const trsiz = yapilar.filter((y) => !y.ad.tr);
const adsiz = temel.filter((k) => !yapilar.some((y) => y.id === k.id));

yaz('# Ad onay tablosu');
yaz();
yaz('Bu dosya `npm run ad-tablosu` ile `site/veri/yapilar.json` ve `site/veri/adlar.json` dosyalarından üretilir; elle düzenlenmez. Düzeltmeler veri dosyalarında yapılır, tablo yeniden üretilir.');
yaz();
yaz(`**Durum:** ${yapilar.length} kayıt (${yapilar.length - gruplar.length} yapı, ${gruplar.length} grup başlığı).`);
yaz();
yaz(`- Latince ve İngilizce ad: ${denetlenmis.length} kayıt FIPAT'ın TA2 belgesiyle denetlendi, ${denetlenmemis.length} kayıt denetlenmedi, ${kurulmus.length} kayıt kalıpla kuruldu.`);
yaz(`- Türkçe ad: ${trOnayli.length} onaylı, ${trTaslak.length} taslak${trsiz.length ? `, ${trsiz.length} kayıtta henüz yok` : ''}.`);
if (adsiz.length) yaz(`- Adı olmayan kayıt: ${adsiz.length} (${adsiz.map((k) => `\`${k.id}\``).join(', ')}).`);
yaz();
yaz('## Neye bakılacak');
yaz();
yaz('1. **Türkçe ad.** "Durum" sütununda "Türkçe onaylı" yazmayan bütün Türkçe adlar taslaktır ve yayına çıkmaz. Yanlış ya da tercih edilmeyen ad düzeltilir.');
yaz('2. **Kalıpla kurulmuş adlar.** "Durum" sütununda "kalıp" yazan yapıların TA2\'de tekil terimi yoktur; adları, yanındaki TA2 terimine sıra ya da konum eklenerek kurulmuştur. Kalıplar aşağıdaki tablodadır; onaylı bir kalıpla kurulan Latince ve İngilizce adlar yayındadır.');
yaz('3. **Kalıpların İngilizce adları.** Kalıpla kurulan İngilizce ad, aynı sıranın yalın karşılığıdır (Third rib, Fourth lumbar vertebra). Latince kalıpla birlikte yayına girer; gözden geçirmeniz için bu tabloda durur (KARARLAR.md, 53).');
yaz('4. **Eş anlamlılar.** Aramada kabul edilen öbür adlar. "TA2 satırında olmayan eş anlamlı" yazanlar TA2\'nin o satırında yoktur; yerleşik kullanım olarak eklenmiştir (KARARLAR.md, 38).');
yaz('5. **Kısa ad.** Omurlarda C1, T1, L1 gibi kısa adlar eş anlamlılar sütununun başında yazar.');
yaz();
yaz('Kalıpla kurulmamış Latince ve İngilizce adlar Z-Anatomy\'nin TA2 tablosundan alınır ve FIPAT\'ın TA2 belgesindeki satırla karşılaştırılır; yazımda FIPAT esastır. Bu adlar onay beklemez (KARARLAR.md, 36, 37 ve 46). Okunan satırlar ve sayfaları `veri-hatti/terimler/ta2-fipat.csv` dosyasındadır.');
yaz();
yaz('Onay için kimlikleri (ikinci sütun) ya da bölüm adını söylemek yeterlidir: "Kafatası bölümü onaylı, `os_zygomaticum` Türkçesi şöyle olsun" gibi.');
yaz();
yaz('## Kalıplar');
yaz();
yaz('| Kalıp | Başlık | Örnek | Nasıl kuruldu | Ad sayısı | Durum |');
yaz('|---|---|---|---|---|---|');
for (const k of adDosyasi.kaliplar) {
  const sayi = adDosyasi.adlar.filter((a) => a.kalip === k.id).length;
  yaz(`| ${[`\`${k.id}\``, hucre(k.ad), hucre(k.ornek), hucre(k.aciklama), sayi, k.dogrulandi === true ? 'onaylı' : 'onay bekliyor'].join(' | ')} |`);
}

// Bölümler en üst başlığa göre açılır (Cranium, Columna vertebralis ...); kayıtlar
// dosyadaki anatomik sırayla kalır.
const kimlikten = new Map(yapilar.map((y) => [y.id, y]));
/** @param {Yapi} y */
function enUst(y) {
  const gorulen = new Set();
  let k = y;
  while (k.ust && kimlikten.has(k.ust) && !gorulen.has(k.id)) {
    gorulen.add(k.id);
    k = /** @type {Yapi} */ (kimlikten.get(k.ust));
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
    yaz('| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |');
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
console.log(`${HEDEF}: ${yapilar.length} kayıt; Türkçe onaylı ${trOnayli.length}, taslak ${trTaslak.length}; kalıpla kurulmuş ${kurulmus.length}; denetlenmemiş ${denetlenmemis.length}`);
