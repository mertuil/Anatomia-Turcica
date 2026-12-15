// @ts-check
// Kemik işaretlerinin eşleme tablosunu ve sayfanın işaret verisini üretir
// (VERI-HATTI.md, "Kemik işaretleri"; belgeler/KARARLAR.md, 163-166).
//
// Kullanım (depo kökünde):  node veri-hatti/isaret-tablosu.mjs [--rapor | --veri]
//   --rapor   Dosya yazmaz, yalnız özeti ve uyarıları gösterir
//   --veri    Tabloya dokunmaz; sayfanın verisini tablodan yeniden üretir (ham/ gerekmez).
//             FIPAT okuması terim tablosuna işlendikten sonra adları yenilemek için.
//
// Girdi:
//   ham/z-anatomy/envanter/isaretler.json  Etiketlerin ve çizgilerinin konumları (isaret-aktar.py;
//                                          depoya girmez)
//   ham/z-anatomy/indirilen/TA2.csv        Z-Anatomy'nin TA2 tablosu: etiketin adından TA2 kimliğine
//   veri-hatti/kurallar/isaret.json        Kurallar (aşağıda)
//   veri-hatti/esleme/*-esleme.csv         Etiketin üst nesnesinin (kemiğin) kaydı
//   site/veri/yapilar.json                 Kayıtlar: kendi kaydı olan yapının etiketi işaret sayılmaz
// Çıktı:
//   veri-hatti/esleme/isaret-esleme.csv    Her etiket için bir satır; çift kemikte sol yan için bir
//                                          "aynala" satırı daha
//   site/veri/isaretler.json               Sayfanın verisi; yalnız bu tablodan ve terim tablolarından
//                                          üretilir (isaretVerisi), dogrula.mjs aynı olduğunu denetler
//
// Kaynakta iskeletin etiketleri metin nesneleridir; adları TA2 tablosundaki İngilizce terimdir.
// Sağdaki ya da tek yapının etiketinin adı ".t", soldakinin ".s", grup başlığınınki ".g" ile biter;
// üst nesnesi kemiktir.
// Her etiketin altında iki köşeli bir çizgi vardır: bir ucu etiketin yanında, öbür ucu işaret
// ettiği yerde. Betik:
//   - adı TA2 kimliğine bağlar (adın tamamı parantez içindeyse yapı her bireyde bulunmaz);
//   - kendi kaydı olan yapının (kemiğin kendisi gibi) etiketini işaret saymaz;
//   - noktayı seçer: çizginin işaret eden ucu kemiğin yüzeyine esikMm'den yakınsa o uca en yakın
//     yüzey noktası ("uc"); değilse ve etiketin kendisi yüzeye o kadar yakınsa etiket ucuna en
//     yakın yüzey noktası ("etiket"); ikisi de uzaksa etiket dışarıda kalır (konum belirsiz);
//   - sol etiketleri (".s") kullanmaz: kaynakta konumları başlangıç noktasındadır. Çift kemikte sol
//     nokta, sağdaki noktanın orta düzleme göre aynasına sol kemiğin yüzeyinde en yakın noktadır;
//   - konumu ve yüzey normalini glTF düzeninde (modellerle aynı düzen) tabloya yazar.
//
// Kural dosyası:
//   esikMm     Noktanın kemik yüzeyine en çok uzaklığı (milimetre)
//   disarida   Etiket adı (".t" ile) -> gerekçe: etiket alınmaz
//   adDuzeltme Etiket adı (".t" ile) -> { ad, not }: kaynakta adı yanlış konmuş etiket; TA2 kimliği
//              "ad"daki İngilizce terimden aranır, gerekçe ("not") tablonun satırlarına yazılır
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { csvOku, csvYaz, hamKlasoru, kimlikUret } from './ortak.mjs';
import { TA2_SON_KIMLIK, fipatTablosu, ta2Adlari, zAnatomyAdi, zAnatomyTerimleri } from './yapilar-uret.mjs';
import { zAnatomyTablosu, zAnatomyYolu } from './zanatomy-terimler.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ISARET_TABLOSU = 'veri-hatti/esleme/isaret-esleme.csv';
export const ISARET_DOSYASI = 'site/veri/isaretler.json';
const KURAL_DOSYASI = 'veri-hatti/kurallar/isaret.json';
/**
 * Elle konan işaretler ve bölgeler (KARARLAR.md, 332). Z-Anatomy'de etiketi olmayan ya da yeri
 * yanlış olan işaretlerin noktaları burada, modelimizin yüzeyinde elle seçilmiş olarak durur;
 * kemiklerin renklendirilen bölgeleri de buradadır.
 */
export const ISARET_ELLE = 'veri-hatti/kurallar/isaret-elle.json';
const ESLEME_KLASORU = 'veri-hatti/esleme';
const BASLIKLAR = ['z_anatomy_adi', 'islem', 'isaret_id', 'ta2', 'kemik', 'taraf', 'yontem', 'uzaklik_mm', 'konum', 'normal', 'not'];
/** Noktaların taraf sırası */
const TARAF_SIRASI = ['sag', 'sol', 'tek'];

const ATIF = 'Kemik işaretleri Z-Anatomy\'nin iskelet etiketlerinden türetilmiştir; bir bölümü modelin yüzeyine elle konmuştur: '
  + '"Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0" ve '
  + '"BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International". '
  + 'Etiketlerin TA2 kimlikleri, seçilen noktalar ve gerekçeler: veri-hatti/esleme/isaret-esleme.csv; elle konanlar ve bölgeler: veri-hatti/kurallar/isaret-elle.json.';

/**
 * @typedef {[number[], number[], number] | null} YuzeyNoktasi Yüzey noktası, normal, uzaklık (metre)
 * @typedef {{ ad: string, uclar: number[][], yuzey?: YuzeyNoktasi[], solYuzey?: YuzeyNoktasi[] }} Cizgi
 * @typedef {{ ad: string, kemik: string | null, solKemik?: string, cizgiler: Cizgi[] }} Etiket
 * @typedef {{ etiketler: Etiket[] }} Envanter
 */

/** @param {number[]} v @param {number} basamak */
function sayilar(v, basamak) {
  return v.map((x) => (Object.is(Number(x.toFixed(basamak)), -0) ? 0 : Number(x.toFixed(basamak)))).join(' ');
}

/**
 * Elle konan işaretler ve bölgeler (ISARET_ELLE). Dosya yoksa boştur.
 * @returns {{ noktalar?: { id: string, ta2: number, kemik: string, taraf: string, konum: number[], normal: number[], tasi?: boolean, kalip?: string, adEk?: { la: string, en: string }, not: string }[],
 *   bolgeler?: { kemik: string, grup?: string, ta2: number, renk: string, komsu?: { yapilar: string[], mm: number }, tohumlar?: { konum: number[], yaricap: number, dis?: boolean }[], not?: string }[] }}
 */
export function elleOku() {
  const yol = path.join(kok, ISARET_ELLE);
  return existsSync(yol) ? JSON.parse(readFileSync(yol, 'utf8')) : {};
}

/**
 * Sayfanın işaret verisini eşleme tablosundan üretir. Adlar terim tablolarından gelir (FIPAT
 * tablosunda olan denetlenmiş sayılır). İşaretler TA2 kimliği sırasıyla dizilir; bir kemiğin
 * işaretleri bu yüzden anatomik sıradadır.
 * @param {string} tabloMetni isaret-esleme.csv içeriği
 * @returns {{ metin: string, isaretler: any[], hatalar: string[] }}
 */
export function isaretVerisi(tabloMetni) {
  const { tablo: fipat, hatalar } = fipatTablosu();
  const zanatomy = zAnatomyTerimleri();
  /** @type {Map<string, any>} */
  const isaretler = new Map();
  for (const s of csvOku(tabloMetni)) {
    if (s.islem === 'disarida') continue;
    let i = isaretler.get(s.isaret_id);
    if (!i) {
      const ta2 = Number(s.ta2);
      const adlar = ta2Adlari(ta2, fipat, zanatomy);
      if (!adlar) {
        hatalar.push(`${ISARET_TABLOSU}: ${s.z_anatomy_adi}: TA2 ${s.ta2} ne FIPAT tablosunda ne Z-Anatomy tablosunda var`);
        continue;
      }
      const { denetlendi, ...kalan } = adlar;
      i = { id: s.isaret_id, ta2, kemik: s.kemik, ...kalan, denetlendi, noktalar: [] };
      isaretler.set(s.isaret_id, i);
    }
    i.noktalar.push({ taraf: s.taraf, konum: s.konum.split(' ').map(Number), normal: s.normal.split(' ').map(Number) });
  }
  const elle = elleOku();
  for (const n of elle.noktalar ?? []) {
    let i = isaretler.get(n.id);
    if (n.tasi) {
      if (!i) {
        hatalar.push(`${ISARET_ELLE}: ${n.id}: taşınacak işaret tabloda yok`);
        continue;
      }
      const eski = i.noktalar.findIndex((/** @type {any} */ x) => x.taraf === n.taraf);
      if (eski < 0) hatalar.push(`${ISARET_ELLE}: ${n.id}: ${n.taraf} noktası yok`);
      else i.noktalar[eski] = { taraf: n.taraf, konum: n.konum, normal: n.normal };
      continue;
    }
    if (!i) {
      const adlar = ta2Adlari(n.ta2, fipat, zanatomy);
      if (!adlar) {
        hatalar.push(`${ISARET_ELLE}: ${n.id}: TA2 ${n.ta2} ne FIPAT tablosunda ne Z-Anatomy tablosunda var`);
        continue;
      }
      const { denetlendi, ...kalan } = adlar;
      // Kalıplı işaret (334): TA2 teriminin bir parçasıdır (tek tek kostal çentikler gibi). Burada
      // yalnız kalıbın kimliği yazılır; kalıpla kurulan ad korumalı ad dosyasındadır (adlar.json).
      i = { id: n.id, ta2: n.ta2, kemik: n.kemik, ...(n.kalip ? { kalip: n.kalip } : {}), ...kalan, denetlendi, noktalar: [] };
      isaretler.set(n.id, i);
    } else if (i.ta2 !== n.ta2 || i.kemik !== n.kemik || (i.kalip ?? null) !== (n.kalip ?? null)) {
      hatalar.push(`${ISARET_ELLE}: ${n.id}: tablodaki işaretle TA2, kemik ya da kalıp uyuşmuyor`);
      continue;
    }
    // Bu kemikte kullanılan öbür ad parantezde (örnek: bel omurunda Processus transversus (Processus costalis)).
    if (n.adEk) i.adEk = n.adEk;
    if (i.noktalar.some((/** @type {any} */ x) => x.taraf === n.taraf)) hatalar.push(`${ISARET_ELLE}: ${n.id}: ${n.taraf} noktası iki kez var`);
    i.noktalar.push({ taraf: n.taraf, konum: n.konum, normal: n.normal });
  }
  const liste = [...isaretler.values()].sort((a, b) => a.ta2 - b.ta2);
  for (const i of liste) i.noktalar.sort((/** @type {any} */ a, /** @type {any} */ b) => TARAF_SIRASI.indexOf(a.taraf) - TARAF_SIRASI.indexOf(b.taraf));
  const satirlar = liste.map((i) => `    ${JSON.stringify(i)}`).join(',\n');
  /** @type {any[]} */
  const bolgeler = [];
  for (const b of elle.bolgeler ?? []) {
    const adlar = ta2Adlari(b.ta2, fipat, zanatomy);
    if (!adlar) {
      hatalar.push(`${ISARET_ELLE}: bölge ${b.kemik}/${b.ta2}: TA2 terimi yok`);
      continue;
    }
    const { denetlendi, ad } = adlar;
    bolgeler.push({ kemik: b.kemik, ...(b.grup ? { grup: b.grup } : {}), ta2: b.ta2, ad, denetlendi, renk: b.renk, ...(b.komsu ? { komsu: b.komsu } : {}), ...(b.tohumlar ? { tohumlar: b.tohumlar } : {}) });
  }
  const bolgeSatirlari = bolgeler.map((b) => `    ${JSON.stringify(b)}`).join(',\n');
  const metin = `{\n  "surum": 1,\n  "lisans": "CC BY-SA 4.0",\n  "atif": ${JSON.stringify(ATIF)},\n  "isaretler": [\n${satirlar}\n  ],\n  "bolgeler": [${bolgeler.length ? `\n${bolgeSatirlari}\n  ` : ''}]\n}\n`;
  return { metin, isaretler: liste, hatalar };
}

/**
 * Tabloyu kurar.
 * @param {Envanter} envanter
 * @returns {{ satirlar: Record<string, string>[], hatalar: string[], uyarilar: string[] }}
 */
export function tabloUret(envanter) {
  /** @type {string[]} */
  const hatalar = [];
  /** @type {string[]} */
  const uyarilar = [];
  /** @type {{ esikMm: number, disarida?: Record<string, string>, adDuzeltme?: Record<string, { ad: string, not: string }> }} */
  const kurallar = JSON.parse(readFileSync(path.join(kok, KURAL_DOSYASI), 'utf8'));
  const esik = kurallar.esikMm / 1000;
  const zYolu = zAnatomyYolu();
  if (!zYolu || !existsSync(zYolu)) throw new Error('Z-Anatomy\'nin TA2 tablosu bulunamadı (ham/z-anatomy/indirilen/TA2.csv)');
  const zTablo = zAnatomyTablosu(readFileSync(zYolu, 'utf8'));
  const { tablo: fipat } = fipatTablosu();

  // İngilizce addan TA2 kimliğine (sistem-tablosu.mjs ile aynı kural: yıldızlı ve TA2'nin son
  // kimliğinden büyük satırlar Z-Anatomy'nin eklediği satırlardır, alınmaz).
  /** @type {Map<string, number[]>} */
  const ingilizceden = new Map();
  for (const [kimlik, z] of zTablo) {
    if (!/^\d+$/u.test(kimlik) || Number(kimlik) > TA2_SON_KIMLIK || !z.en) continue;
    const anahtar = zAnatomyAdi(z.en).toLocaleLowerCase('en');
    const l = ingilizceden.get(anahtar);
    if (l) l.push(Number(kimlik));
    else ingilizceden.set(anahtar, [Number(kimlik)]);
  }

  /** @type {any[]} */
  const yapilar = JSON.parse(readFileSync(path.join(kok, 'site/veri/yapilar.json'), 'utf8')).yapilar;
  /** @type {Map<number, string>} */
  const yapiTa2 = new Map(yapilar.filter((y) => y.ta2 !== null).map((y) => [y.ta2, y.id]));
  const yapiKimligi = new Set(yapilar.map((y) => y.id));
  /** @type {Map<string, any>} */
  const kayit = new Map(yapilar.map((y) => [y.id, y]));

  // Nesne adı (yan soneki olmadan) -> kayıt: bütün eşleme tabloları.
  /** @type {Map<string, string>} */
  const nesneKaydi = new Map();
  for (const tablo of readdirSync(path.join(kok, ESLEME_KLASORU)).filter((d) => d.endsWith('-esleme.csv')).sort()) {
    if (`${ESLEME_KLASORU}/${tablo}` === ISARET_TABLOSU || tablo === 'yapisma-esleme.csv') continue;
    for (const s of csvOku(readFileSync(path.join(kok, ESLEME_KLASORU, tablo), 'utf8'))) {
      if (s.islem !== 'al' && s.islem !== 'birlestir') continue;
      if (!nesneKaydi.has(s.z_anatomy_adi)) nesneKaydi.set(s.z_anatomy_adi, s.yapi_id);
    }
  }

  /** @type {Record<string, string>[]} */
  const satirlar = [];
  const kullanilanKural = new Set();
  /** @type {Map<string, string>} */
  const kimlikler = new Map();

  for (const e of envanter.etiketler) {
    /** @param {string} islem @param {Record<string, string>} alanlar */
    const satir = (islem, alanlar) => ({ z_anatomy_adi: e.ad, islem, isaret_id: '', ta2: '', kemik: '', taraf: '', yontem: '', uzaklik_mm: '', konum: '', normal: '', not: '', ...alanlar });
    const m = /^(.*)\.([tsg])$/u.exec(e.ad);
    if (!m) {
      hatalar.push(`${e.ad}: adı ".t", ".s" ya da ".g" ile bitmiyor`);
      continue;
    }
    const [, taban, ek] = m;
    if (ek === 'g') {
      satirlar.push(satir('disarida', { not: 'Üst başlığın etiketi; kemik işareti değil' }));
      continue;
    }
    if (ek === 's') {
      satirlar.push(satir('disarida', { not: 'Sol etiket: kaynakta konumu başlangıç noktasındadır; sol nokta sağdaki etiketin aynasıdır' }));
      continue;
    }
    const duzeltme = kurallar.adDuzeltme?.[e.ad];
    if (duzeltme) {
      kullanilanKural.add(`adDuzeltme:${e.ad}`);
      if (kurallar.disarida?.[e.ad]) hatalar.push(`${e.ad}: hem disarida hem adDuzeltme kuralında`);
    }
    const adaylar = ingilizceden.get(zAnatomyAdi(duzeltme ? duzeltme.ad : taban).toLocaleLowerCase('en')) ?? [];
    if (adaylar.length !== 1) {
      const neden = adaylar.length ? `adı TA2 tablosunda birden çok terime uyuyor (${adaylar.join(', ')})` : 'adı TA2 tablosunda yok';
      satirlar.push(satir('disarida', { not: `Etiketin ${neden}` }));
      uyarilar.push(`${e.ad}: ${neden}`);
      continue;
    }
    const ta2 = adaylar[0];
    const temel = { ta2: String(ta2) };
    if (kurallar.disarida?.[e.ad]) {
      kullanilanKural.add(e.ad);
      satirlar.push(satir('disarida', { ...temel, not: kurallar.disarida[e.ad] }));
      continue;
    }
    const kendiKaydi = yapiTa2.get(ta2);
    if (kendiKaydi) {
      satirlar.push(satir('disarida', { ...temel, not: `Yapının kendi etiketi (${kendiKaydi}); yapı zaten seçilebilir` }));
      continue;
    }
    const km = /^(.*)\.([lr])$/u.exec(e.kemik ?? '');
    const kemikTaban = km ? km[1] : (e.kemik ?? '');
    const kemikId = nesneKaydi.get(kemikTaban);
    if (!kemikId || !kayit.has(kemikId)) {
      satirlar.push(satir('disarida', { ...temel, not: `Üst nesnenin (${e.kemik}) kaydı yok` }));
      uyarilar.push(`${e.ad}: üst nesnenin (${e.kemik}) kaydı yok`);
      continue;
    }
    const cift = kayit.get(kemikId).taraf === 'cift';
    if (cift && km?.[2] !== 'r') {
      hatalar.push(`${e.ad}: çift kemiğin (${kemikId}) sağdaki nesnesine bağlı değil (${e.kemik})`);
      continue;
    }

    // Nokta: önce çizginin işaret eden ucu, olmazsa etiketin ucu (çizgi başına; en iyisi seçilir).
    /** @type {{ yontem: string, indis: number, cizgi: Cizgi, uzaklik: number } | null} */
    let secim = null;
    for (const cz of e.cizgiler) {
      const [etiketUcu, isaretUcu] = cz.yuzey ?? [];
      /** @type {[string, number, YuzeyNoktasi | undefined][]} */
      const adaylar2 = [['uc', 1, isaretUcu], ['etiket', 0, etiketUcu]];
      for (const [yontem, indis, y] of adaylar2) {
        if (!y || y[2] > esik) continue;
        const aday = { yontem, indis, cizgi: cz, uzaklik: y[2] };
        if (!secim || (secim.yontem !== 'uc' && yontem === 'uc') || (secim.yontem === yontem && aday.uzaklik < secim.uzaklik)) secim = aday;
        break;
      }
    }
    if (!secim) {
      const uzak = e.cizgiler.length
        ? e.cizgiler.map((cz) => `çizginin ucu ${((cz.yuzey?.[1]?.[2] ?? NaN) * 1000).toFixed(1)} mm, etiket ${((cz.yuzey?.[0]?.[2] ?? NaN) * 1000).toFixed(1)} mm`).join('; ')
        : 'işaret çizgisi yok';
      satirlar.push(satir('disarida', { ...temel, not: `Konum belirsiz: ${uzak} uzakta (sınır ${kurallar.esikMm} mm)` }));
      continue;
    }

    const f = fipat.get(ta2);
    const z = zTablo.get(String(ta2));
    const la = f ? f.la : zAnatomyAdi(z?.la ?? '');
    const isaretId = kimlikUret(la);
    if (!isaretId) {
      hatalar.push(`${e.ad}: Latince addan kimlik üretilemedi`);
      continue;
    }
    if (yapiKimligi.has(isaretId)) hatalar.push(`${e.ad}: işaret kimliği (${isaretId}) bir yapının kimliğiyle aynı`);
    const onceki = kimlikler.get(isaretId);
    if (onceki) hatalar.push(`${e.ad}: işaret kimliği (${isaretId}) ${onceki} etiketiyle çakışıyor`);
    kimlikler.set(isaretId, e.ad);

    const y = /** @type {[number[], number[], number]} */ ((secim.cizgi.yuzey ?? [])[secim.indis]);
    const ortak = { isaret_id: isaretId, ta2: String(ta2), kemik: kemikId, yontem: secim.yontem };
    satirlar.push(satir('al', { ...ortak, taraf: cift ? 'sag' : 'tek', uzaklik_mm: (y[2] * 1000).toFixed(1), konum: sayilar(y[0], 4), normal: sayilar(y[1], 3), not: duzeltme?.not ?? '' }));
    if (cift) {
      const s = (secim.cizgi.solYuzey ?? [])[secim.indis];
      if (!s) {
        hatalar.push(`${e.ad}: sol kemiğin yüzeyi ölçülmemiş (${e.solKemik ?? 'sol nesne yok'})`);
        continue;
      }
      if (s[2] > esik) uyarilar.push(`${e.ad}: sağdaki noktanın aynası sol kemiğin yüzeyine ${(s[2] * 1000).toFixed(1)} mm uzak`);
      satirlar.push(satir('aynala', { ...ortak, taraf: 'sol', uzaklik_mm: (s[2] * 1000).toFixed(1), konum: sayilar(s[0], 4), normal: sayilar(s[1], 3), not: `Sağdaki noktanın orta düzleme göre aynası${duzeltme ? `. ${duzeltme.not}` : ''}` }));
    }
  }
  for (const ad of Object.keys(kurallar.disarida ?? {})) if (!kullanilanKural.has(ad)) uyarilar.push(`Kural kullanılmadı: disarida["${ad}"]`);
  for (const ad of Object.keys(kurallar.adDuzeltme ?? {})) if (!kullanilanKural.has(`adDuzeltme:${ad}`)) uyarilar.push(`Kural kullanılmadı: adDuzeltme["${ad}"]`);
  return { satirlar, hatalar, uyarilar };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const yalnizVeri = process.argv.includes('--veri');
  let tabloMetni;
  if (yalnizVeri) {
    tabloMetni = readFileSync(path.join(kok, ISARET_TABLOSU), 'utf8');
  } else {
    const ham = hamKlasoru();
    const envanterYolu = ham ? path.join(ham, 'z-anatomy/envanter/isaretler.json') : null;
    if (!envanterYolu || !existsSync(envanterYolu)) {
      console.error('Etiket envanteri bulunamadı (ham/z-anatomy/envanter/isaretler.json). Önce isaret-aktar.py çalıştırılır (VERI-HATTI.md).');
      process.exit(2);
    }
    const { satirlar, hatalar, uyarilar } = tabloUret(JSON.parse(readFileSync(envanterYolu, 'utf8')));
    for (const u of uyarilar) console.log(`UYARI: ${u}`);
    for (const h of hatalar) console.error(`HATA: ${h}`);
    if (hatalar.length) process.exit(1);
    const sayi = (/** @type {string} */ islem) => satirlar.filter((s) => s.islem === islem).length;
    const yontem = (/** @type {string} */ y) => satirlar.filter((s) => s.islem === 'al' && s.yontem === y).length;
    const belirsiz = satirlar.filter((s) => s.not.startsWith('Konum belirsiz')).length;
    console.log(`${ISARET_TABLOSU}: ${satirlar.length} satır; al ${sayi('al')} (çizginin ucu ${yontem('uc')}, etiket ${yontem('etiket')}), aynala ${sayi('aynala')}, disarida ${sayi('disarida')} (konumu belirsiz ${belirsiz})`);
    tabloMetni = csvYaz(BASLIKLAR, satirlar);
    if (process.argv.includes('--rapor')) process.exit(0);
    writeFileSync(path.join(kok, ISARET_TABLOSU), tabloMetni);
  }
  const { metin, isaretler, hatalar } = isaretVerisi(tabloMetni);
  for (const h of hatalar) console.error(`HATA: ${h}`);
  if (hatalar.length) process.exit(1);
  writeFileSync(path.join(kok, ISARET_DOSYASI), metin);
  const denetli = isaretler.filter((i) => i.denetlendi).length;
  console.log(`${ISARET_DOSYASI}: ${isaretler.length} işaret (FIPAT'la denetlenmiş ${denetli}); ${Buffer.byteLength(metin)} bayt`);
}
