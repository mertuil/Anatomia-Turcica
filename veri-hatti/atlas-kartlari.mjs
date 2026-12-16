// @ts-check
// Baş-Boyun Anatomi Atlası'nın yapı kartlarını bu platformun kayıtlarına bağlar ve ayrı bir veri
// dosyasına yazar (LISANSLAR.md, "Baş-Boyun Anatomi Atlası").
//
// Kullanım (depo kökünde):  node veri-hatti/atlas-kartlari.mjs [--rapor] [--kaynak <index.html>]
//   --rapor   Dosya yazmaz, yalnız özeti ve eşleşmeyen kartları gösterir
//   --kaynak  Atlasın index.html dosyası (varsayılan ham/bas-boyun-atlasi/index.html)
//
// Girdi:
//   ham/bas-boyun-atlasi/index.html        Atlasın deposundaki (mertuil/bas-boyun-anatomi-atlasi)
//                                          sayfa; kartlar "atlas-data" bölümündedir. Sürümü ve özeti
//                                          veri-hatti/KAYNAK-SURUM.md dosyasındadır
//   veri-hatti/kurallar/atlas-kartlari.json  Bölüm etiketleri, elle eşlemeler, dışarıda bırakılanlar
//   site/veri/yapilar.json                 Kayıtlar
//   site/veri/atlas-kartlari.json          Var olan çıktı: sahibinin onay bayrağı (dogrulandi),
//                                          kaynaklar ve ekler korunur
// Çıktı:
//   veri-hatti/esleme/atlas-kart-esleme.csv  Atlasın her kartı için bir satır
//   site/veri/atlas-kartlari.json          Eşleşen kartlar (CC BY-SA 4.0)
//
// Eşleme sırası (yontem sütunu): ad (kartın Latince adı kaydın Latince adıyla aynı), esanlam
// (kaydın Latince eş anlamlısıyla aynı), kalip ("Musculus X" -> "X", "Nodi lymphoidei X" ->
// "Nodi X", "Musculus X, venter Y" -> "Venter Y musculi X" gibi TA2 yazımları), kimlik (Latince
// adın küçük harfli, alt çizgili biçimi kaydın kimliğiyle aynı: dişler), elle (kural dosyası).
// Karşılaştırmada büyük-küçük harf, kesme işaretinin biçimi ve kafa çiftlerinin Roma rakamı
// ("[V]") yok sayılır. Bir kayda iki kart düşerse hata verir. Kartın metni değiştirilmez; bölüm
// etiketleri kural dosyasındaki kodlara çevrilir, sıraları korunur. Kartlar taslak başlar.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { csvYaz } from './ortak.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ATLAS_KAYNAGI = 'ham/bas-boyun-atlasi/index.html';
export const ATLAS_KURALI = 'veri-hatti/kurallar/atlas-kartlari.json';
export const ATLAS_ESLEME = 'veri-hatti/esleme/atlas-kart-esleme.csv';
export const ATLAS_DOSYASI = 'site/veri/atlas-kartlari.json';
export const ATLAS_LISANS = 'CC BY-SA 4.0';
export const ATLAS_ATIF = 'Baş-Boyun Anatomi Atlası, Mert Ocak, CC BY-SA 4.0, atlas.mertocak.com, doi:10.5281/zenodo.23773573';
const BASLIKLAR = ['atlas_kimlik', 'atlas_la', 'islem', 'yapi_id', 'yontem', 'not'];

/** @param {string} t */
export function sade(t) {
  return t.toLowerCase().replace(/[’`´]/gu, "'").replace(/\s*\[[ivxl]+\]/gu, '').replace(/\s+/gu, ' ').trim();
}

/**
 * Atlas kartının Latince adının TA2 yazımına yakın biçimleri.
 * @param {string} la
 * @returns {string[]}
 */
export function adBicimleri(la) {
  const v = sade(la);
  const out = [v, v.replace(/^musculus /u, ''), v.replace(/^nodi lymphoidei /u, 'nodi '), v.replace(/^nodus lymphoideus /u, 'nodus ')];
  const m = /^musculus (\w+), (pars|caput|venter) (\w+)$/u.exec(v);
  if (m) {
    // Kasın adının tamlayan hâli: -us -> -i (digastricus -> digastrici), öbürleri -is (masseter -> masseteris).
    const tamlayan = m[1].endsWith('us') ? `${m[1].slice(0, -2)}i` : `${m[1]}is`;
    out.push(`${m[2]} ${m[3]} ${tamlayan}`, `${m[2]} ${m[3]} musculi ${tamlayan}`);
  }
  return [...new Set(out)];
}

/**
 * Atlasın sayfasından kart verisini çıkarır.
 * @param {string} html
 * @returns {Record<string, { tr: string, la: string, en: string, aka?: string[], tr2?: string, kisaca?: string, fields: [string, string][] }>}
 */
export function atlasKartlari(html) {
  const m = /<script type="application\/json" id="atlas-data">([\s\S]*?)<\/script>/u.exec(html);
  if (!m) throw new Error('atlas-data bölümü bulunamadı');
  return JSON.parse(m[1]).cards;
}

/**
 * @param {ReturnType<typeof atlasKartlari>} kartlar
 * @param {any[]} yapilar
 * @param {any} kural
 * @param {any} [onceki] Var olan çıktı
 * @param {{ metniYenile?: boolean }} [secenek]
 */
export function atlasEslemesi(kartlar, yapilar, kural, onceki = null, secenek = {}) {
  /** @type {Map<string, { id: string, yontem: string }[]>} */
  const dizin = new Map();
  const ekle = (/** @type {string} */ ad, /** @type {string} */ id, /** @type {string} */ yontem) => {
    const k = sade(ad);
    const l = dizin.get(k) ?? [];
    if (!l.some((x) => x.id === id)) l.push({ id, yontem });
    dizin.set(k, l);
  };
  for (const y of yapilar) {
    if (y.ad?.la) ekle(y.ad.la, y.id, 'ad');
    for (const e of y.esanlam?.la ?? []) ekle(e, y.id, 'esanlam');
  }
  const kimlikler = new Set(yapilar.map((y) => y.id));
  const oncekiler = new Map((onceki?.kartlar ?? []).map((/** @type {any} */ k) => [k.id, k]));
  /** @type {string[]} */
  const hatalar = [];
  /** @type {Record<string, string>[]} */
  const satirlar = [];
  /** @type {any[]} */
  const cikti = [];
  const kullanilan = new Map();
  for (const [anahtar, k] of Object.entries(kartlar)) {
    /** @type {{ id: string, yontem: string } | null} */
    let bulunan = null;
    let not = '';
    const elle = kural.elle?.[anahtar];
    if (elle) {
      if (!kimlikler.has(elle.yapi)) hatalar.push(`${ATLAS_KURALI}: "${anahtar}" için "${elle.yapi}" kaydı yok`);
      bulunan = { id: elle.yapi, yontem: 'elle' };
      not = elle.not ?? '';
    } else if (!kural.disarida?.[anahtar]) {
      const bicimler = adBicimleri(k.la);
      for (const [i, b] of bicimler.entries()) {
        const l = dizin.get(b);
        if (l?.length === 1) {
          bulunan = { id: l[0].id, yontem: i === 0 ? l[0].yontem : 'kalip' };
          break;
        }
        if (l && l.length > 1) hatalar.push(`"${anahtar}" (${k.la}) birden çok kayda uyuyor: ${l.map((x) => x.id).join(', ')}`);
      }
      const kimlik = sade(k.la).replace(/ /gu, '_');
      if (!bulunan && kimlikler.has(kimlik)) bulunan = { id: kimlik, yontem: 'kimlik' };
    }
    if (!bulunan) {
      satirlar.push({ atlas_kimlik: anahtar, atlas_la: k.la, islem: 'disarida', yapi_id: '', yontem: '', not: kural.disarida?.[anahtar] ?? 'Eşleşen kayıt yok; sahibine sorulacak' });
      continue;
    }
    if (kullanilan.has(bulunan.id)) hatalar.push(`"${bulunan.id}" kaydına iki atlas kartı düşüyor: ${kullanilan.get(bulunan.id)} ve ${anahtar}`);
    kullanilan.set(bulunan.id, anahtar);
    satirlar.push({ atlas_kimlik: anahtar, atlas_la: k.la, islem: 'al', yapi_id: bulunan.id, yontem: bulunan.yontem, not });
    /** @type {any[]} */
    const bolumler = [];
    for (const [etiket, metin] of k.fields ?? []) {
      const tur = kural.etiketler?.[etiket];
      if (!tur) {
        hatalar.push(`"${anahtar}": "${etiket}" bölüm etiketinin kodu kural dosyasında yok`);
        continue;
      }
      if (String(metin).trim()) bolumler.push({ tur, tr: String(metin).trim() });
    }
    const eski = oncekiler.get(bulunan.id);
    const metniKoru = !secenek.metniYenile && eski?.dogrulandi === true && Array.isArray(eski.bolumler) && eski.bolumler.length > 0;
    /** @type {any} */
    const kart = {
      id: bulunan.id,
      atlas: anahtar,
      atlasAdi: { tr: k.tr, la: k.la, en: k.en, ...(k.aka?.length ? { esanlam: k.aka } : {}) },
      ...(metniKoru ? (eski.kisaca?.tr ? { kisaca: eski.kisaca } : {}) : (k.kisaca?.trim() ? { kisaca: { tr: k.kisaca.trim() } } : {})),
      bolumler: metniKoru ? eski.bolumler : bolumler,
      dogrulandi: eski?.dogrulandi === true,
    };
    if (eski?.ekler?.length) kart.ekler = eski.ekler;
    if (eski?.kaynak?.length) kart.kaynak = eski.kaynak;
    if (eski?.not) kart.not = eski.not;
    cikti.push(kart);
  }
  return { hatalar, satirlar, kartlar: cikti };
}

function calistir() {
  const arg = process.argv.slice(2);
  const rapor = arg.includes('--rapor');
  const metniYenile = arg.includes('--metni-yenile');
  const ki = arg.indexOf('--kaynak');
  const kaynak = ki >= 0 ? arg[ki + 1] : path.join(kok, ATLAS_KAYNAGI);
  if (!existsSync(kaynak)) {
    console.error(`${kaynak} yok. Atlasın deposundaki index.html bu yola konur (VERI-HATTI.md, "Atlas kartları").`);
    process.exit(1);
  }
  const tampon = readFileSync(kaynak);
  const kartlar = atlasKartlari(tampon.toString('utf8'));
  const yapilar = JSON.parse(readFileSync(path.join(kok, 'site/veri/yapilar.json'), 'utf8')).yapilar;
  const kural = JSON.parse(readFileSync(path.join(kok, ATLAS_KURALI), 'utf8'));
  const cikis = path.join(kok, ATLAS_DOSYASI);
  const onceki = existsSync(cikis) ? JSON.parse(readFileSync(cikis, 'utf8')) : null;
  const s = atlasEslemesi(kartlar, yapilar, kural, onceki, { metniYenile });
  const sayi = (/** @type {string} */ y) => s.satirlar.filter((x) => x.yontem === y).length;
  console.log(`Atlas kartı: ${Object.keys(kartlar).length}; eşleşen ${s.kartlar.length} (ad ${sayi('ad')}, eş anlamlı ${sayi('esanlam')}, kalıp ${sayi('kalip')}, kimlik ${sayi('kimlik')}, elle ${sayi('elle')}), dışarıda ${s.satirlar.length - s.kartlar.length}`);
  console.log(`Kaynak: ${path.relative(kok, kaynak)} sha256 ${createHash('sha256').update(tampon).digest('hex')}`);
  for (const h of s.hatalar) console.error(`HATA: ${h}`);
  if (arg.includes('--liste')) for (const r of s.satirlar.filter((x) => x.islem === 'disarida')) console.log(`  dışarıda: ${r.atlas_kimlik} (${r.atlas_la}): ${r.not}`);
  if (s.hatalar.length) process.exit(1);
  if (rapor) return;
  writeFileSync(path.join(kok, ATLAS_ESLEME), csvYaz(BASLIKLAR, s.satirlar));
  const dosya = { surum: 1, lisans: ATLAS_LISANS, atif: ATLAS_ATIF, kartlar: s.kartlar };
  writeFileSync(cikis, `${JSON.stringify(dosya, null, 1)}\n`);
  console.log(`${ATLAS_ESLEME} ve ${ATLAS_DOSYASI} yazıldı`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) calistir();
