// @ts-check
// Yapı dosyasını üretir: site/veri/yapilar.json
//
// Kullanım (depo kökünde):  npm run uret      ya da      node veri-hatti/yapilar-uret.mjs
//
// Girdi:
//   veri-hatti/yapilar/*.csv            Yapı tabloları (sistem başına bir dosya): kimlik, TA2 kimliği, tür,
//                                       sistem, bölge, üst başlık, taraf, model dosyası
//   veri-hatti/terimler/ta2-fipat.csv   FIPAT'ın TA2 belgesinden okunarak doğrulanmış terimler (ta2, la,
//                                       la_esanlam, en, en_us, en_esanlam, diger, bolum, sayfa)
//   veri-hatti/terimler/ta2-dizgi.csv   Belgedeki açık dizgi hataları ve yayına giren biçimleri
//   veri-hatti/terimler/ta2-zanatomy.csv  Z-Anatomy'nin TA2 tablosundan alınan, henüz doğrulanmamış terimler
//
// Kural (belgeler/KARARLAR.md, 36, 46 ve 47): TA2 kimliği olan yapının Latince ve İngilizce adı,
// kimlik FIPAT tablosundaysa oradan alınır ve kayıt "denetlendi" sayılır; değilse Z-Anatomy'nin
// tablosundan alınır ve denetlenmemiş kalır (yalnız taslak görünümünde görünür). TA2'de tekil
// terimi olmayan yapının (ta2 boş) adı bu dosyaya girmez; kalıpla kurulur ve kendi içerik
// dosyamızda (site/veri/adlar.json) durur.
//
// Çıktı Z-Anatomy'den türetilmiştir ve CC BY-SA 4.0 ile paylaşılır. Dosya elle düzenlenmez;
// "npm run dogrula" dosyanın bu betiğin çıktısıyla aynı olduğunu denetler.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { csvOku, listeAyir } from './ortak.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const YAPI_DOSYASI = 'site/veri/yapilar.json';
export const YAPI_TABLOLARI = 'veri-hatti/yapilar';
export const FIPAT_TABLOSU = 'veri-hatti/terimler/ta2-fipat.csv';
export const ZANATOMY_TABLOSU = 'veri-hatti/terimler/ta2-zanatomy.csv';
export const DIZGI_TABLOSU = 'veri-hatti/terimler/ta2-dizgi.csv';
const DIZGI_ALANLARI = ['la', 'la_esanlam', 'en', 'en_us', 'en_esanlam'];

/** Tabloların dosyadaki sırası; listede olmayanlar sona, abece sırasıyla eklenir. */
const SIRA = ['iskelet', 'eklem', 'kas', 'dolasim', 'lenf', 'sinir', 'solunum', 'sindirim', 'urogenital', 'endokrin', 'duyu', 'deri'];

export const LISANS = 'CC BY-SA 4.0';
export const ATIF = 'Yapı listesi, TA2 kimlikleri, Latince ve İngilizce adlar ve model eşlemesi Z-Anatomy\'den türetilmiştir: '
  + '"Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0" ve '
  + '"BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International". '
  + 'Adların yazımı FIPAT\'ın Terminologia Anatomica (2. baskı, 2019) belgesiyle karşılaştırılmıştır.';

/**
 * Model sütununda bu değer, yapının hiçbir modelde ağı olmadığını ve olmayacağını söyler: kayıt
 * kartı ve adı için açılır (belgeler/KARARLAR.md, 174 ve 178). Boş sütun ise yapının ağının
 * alt kayıtlarda olduğunu söyler.
 */
export const AGSIZ = 'yok';

/** TA2'nin son kimliği. Z-Anatomy'nin tablosundaki daha büyük kimlikler kendi eklediği satırlardır. */
export const TA2_SON_KIMLIK = 7112;

/**
 * Z-Anatomy tablosundaki adı sadeleştirir: Z-Anatomy'nin ada eklediği parantezi
 * ("Atlas (C1)") atar. Adın tamamı parantez içindeyse (TA2 değişken yapıları
 * böyle gösterir) yalnız parantezler kalkar.
 * @param {string} ad
 */
export function zAnatomyAdi(ad) {
  const t = ad.replace(/\s+/gu, ' ').trim();
  const tam = /^\(([^()]*)\)$/u.exec(t);
  if (tam) return tam[1].trim();
  return t.replace(/\s*\([^)]*\)\s*$/u, '').trim();
}

/**
 * Adın tamamı parantez içindeyse parantezleri atar. TA2 her bireyde bulunmayan
 * (değişken) yapıların terimini parantez içinde verir (Front Matter, User Guide).
 * @param {string} ad
 */
export function parantezsiz(ad) {
  const m = /^\(([^()]*)\)$/u.exec(ad.trim());
  return m ? m[1].trim() : ad;
}

/** TA2'nin yalnız bir cinsiyette bulunan yapının teriminden sonra bastığı işaretler */
const CINSIYET_ISARETI = { '♂': 'erkek', '♀': 'kadin' };

/**
 * Adın sonundaki ♂ ya da ♀ işaretini ayırır. İşaret terimin parçası değildir; TA2 yapının
 * yalnız erkekte ya da yalnız kadında bulunduğunu böyle gösterir.
 * @param {string} ad
 * @returns {{ ad: string, cinsiyet?: string }}
 */
export function cinsiyetiAyir(ad) {
  const m = /^(.*?)\s*([♂♀])$/u.exec(ad.trim());
  return m ? { ad: m[1], cinsiyet: CINSIYET_ISARETI[/** @type {'♂' | '♀'} */ (m[2])] } : { ad };
}

/**
 * Doğrulanmış terimler tablosunu yayına girecek biçimiyle okur:
 *   - ta2-dizgi.csv içindeki dizgi düzeltmeleri uygulanır (yayinda boşsa terim atılır);
 *   - değişken yapıların parantezi kaldırılır ve satır "degisken" olarak işaretlenir;
 *   - adın sonundaki ♂ ya da ♀ işareti atılır ve satıra "cinsiyet" (erkek, kadin) yazılır.
 * ta2-fipat.csv belgede basılanı tutar; fark bu işlevde oluşur.
 * @returns {{ tablo: Map<number, Record<string, string> & { degisken?: string, cinsiyet?: string }>, hatalar: string[] }}
 */
export function fipatTablosu() {
  /** @type {string[]} */
  const hatalar = [];
  /** @type {Map<number, Record<string, string>>} */
  const tablo = new Map(csvOku(readFileSync(path.join(kok, FIPAT_TABLOSU), 'utf8')).map((t) => [Number(t.ta2), { ...t }]));
  const dizgiYolu = path.join(kok, DIZGI_TABLOSU);
  for (const d of existsSync(dizgiYolu) ? csvOku(readFileSync(dizgiYolu, 'utf8')) : []) {
    const yer = `${DIZGI_TABLOSU}: ${d.ta2} ${d.alan}`;
    const t = tablo.get(Number(d.ta2));
    if (!t) hatalar.push(`${yer}: bu kimlik terim tablosunda yok`);
    else if (!DIZGI_ALANLARI.includes(d.alan)) hatalar.push(`${yer}: alan ${DIZGI_ALANLARI.join(', ')} sütunlarından biri olmalı`);
    else {
      const liste = listeAyir(t[d.alan]);
      const i = liste.indexOf(d.belgede);
      if (i < 0) hatalar.push(`${yer}: "${d.belgede}" terim tablosunda yok`);
      else if (d.yayinda) liste[i] = d.yayinda;
      else liste.splice(i, 1);
      t[d.alan] = liste.join('; ');
    }
  }
  for (const t of tablo.values()) {
    // Eponimlerde kesme işareti hep düzdür (209. karar): Part 5 kıvrık (’), Part 2 düz (') basar.
    for (const [alan, deger] of Object.entries(t)) if (typeof deger === 'string') t[alan] = deger.replaceAll('’', "'");
    const cinsiyet = cinsiyetiAyir(t.la).cinsiyet;
    if (cinsiyet) t.cinsiyet = cinsiyet;
    for (const alan of ['la', 'en', 'en_us']) t[alan] = cinsiyetiAyir(t[alan] ?? '').ad;
    for (const alan of ['la_esanlam', 'en_esanlam']) t[alan] = listeAyir(t[alan]).map((ad) => cinsiyetiAyir(ad).ad).join('; ');
    if (parantezsiz(t.la) !== t.la) t.degisken = 'evet';
    for (const alan of ['la', 'en', 'en_us']) t[alan] = parantezsiz(t[alan] ?? '');
    for (const alan of ['la_esanlam', 'en_esanlam']) t[alan] = listeAyir(t[alan]).map(parantezsiz).join('; ');
  }
  return { tablo, hatalar };
}

/**
 * Terim tablosu satırının yayındaki İngilizce adı: ABD yazımı farklıysa onun ilk adı, değilse
 * Birleşik Krallık sütunu (209. karar). Yapı dosyası, işaret verisi ve denetim bunu ortak kullanır.
 * @param {Record<string, string>} f fipatTablosu().tablo satırı
 */
export function yayinIngilizcesi(f) {
  return listeAyir(f.en_us)[0] ?? f.en;
}

/**
 * Bir TA2 kimliğinin yayına girecek adlarını kurar. Terim FIPAT tablosundaysa adlar oradan gelir
 * ve kayıt denetlenmiş sayılır; değilse Z-Anatomy'nin tablosundan gelir (eklenen parantez atılır)
 * ve denetlenmemiş kalır (yalnız taslak görünümünde görünür). Yapı dosyası ve işaret verisi bu
 * işlevi ortak kullanır.
 * @param {number} ta2
 * @param {Map<number, Record<string, string>>} fipat fipatTablosu().tablo
 * @param {Map<number, Record<string, string>>} zanatomy ta2-zanatomy.csv satırları (kimlikten satıra)
 * @returns {{ ad: { la: string, en: string }, esanlam?: { la?: string[], en?: string[] }, degisken?: true,
 *             cinsiyet?: string, denetlendi: boolean } | null} İki tabloda da yoksa null
 */
export function ta2Adlari(ta2, fipat, zanatomy) {
  const f = fipat.get(ta2);
  if (f) {
    // İngilizce ad TA2'nin ABD yazımıdır (209. karar): en_us sütunu yalnız Birleşik Krallık
    // yazımından farklı olduğunda doludur; doluysa ilk adı öne çıkar, Birleşik Krallık yazımı
    // eş anlamlıların başına geçer ve aramada ve quiz cevaplarında kabul edilmeye devam eder.
    const abd = listeAyir(f.en_us);
    const enAd = yayinIngilizcesi(f);
    /** @type {{ ad: { la: string, en: string }, esanlam?: { la?: string[], en?: string[] }, degisken?: true, cinsiyet?: string, denetlendi: boolean }} */
    const sonuc = { ad: { la: f.la, en: enAd }, denetlendi: true };
    const la = listeAyir(f.la_esanlam);
    const en = [...new Set([f.en, ...abd, ...listeAyir(f.en_esanlam)])].filter((ad) => ad && ad !== enAd);
    if (la.length || en.length) sonuc.esanlam = { ...(la.length ? { la } : {}), ...(en.length ? { en } : {}) };
    if (f.degisken) sonuc.degisken = true;
    if (f.cinsiyet) sonuc.cinsiyet = f.cinsiyet;
    return sonuc;
  }
  const z = zanatomy.get(ta2);
  if (z) return { ad: { la: zAnatomyAdi(z.la), en: zAnatomyAdi(z.en) }, denetlendi: false };
  return null;
}

/** @returns {Map<number, Record<string, string>>} ta2-zanatomy.csv satırları, kimlikten satıra */
export function zAnatomyTerimleri() {
  const zYolu = path.join(kok, ZANATOMY_TABLOSU);
  return new Map(existsSync(zYolu) ? csvOku(readFileSync(zYolu, 'utf8')).map((t) => [Number(t.ta2), t]) : []);
}

/** @returns {string[]} Yapı tablolarının adları (uzantısız), dosyadaki sırayla */
export function tabloAdlari() {
  const klasor = path.join(kok, YAPI_TABLOLARI);
  const adlar = readdirSync(klasor).filter((d) => d.endsWith('.csv')).map((d) => d.slice(0, -4));
  const sira = (/** @type {string} */ ad) => (SIRA.includes(ad) ? SIRA.indexOf(ad) : SIRA.length);
  return adlar.sort((a, b) => sira(a) - sira(b) || a.localeCompare(b));
}

/**
 * Yapı tablolarını okur.
 * @returns {{ tablo: string, satir: Record<string, string> }[]}
 */
export function tablolariOku() {
  return tabloAdlari().flatMap((tablo) => csvOku(readFileSync(path.join(kok, YAPI_TABLOLARI, `${tablo}.csv`), 'utf8'))
    .map((satir) => ({ tablo, satir })));
}

/**
 * Yapı dosyasının içeriğini kurar.
 * @returns {{ dosya: { surum: number, lisans: string, atif: string, yapilar: any[] }, metin: string, hatalar: string[] }}
 */
export function yapilariUret() {
  /** @type {string[]} */
  const hatalar = [];
  const { tablo: fipat, hatalar: fipatHatalari } = fipatTablosu();
  hatalar.push(...fipatHatalari);
  const zanatomy = zAnatomyTerimleri();

  /** @type {any[]} */
  const yapilar = [];
  for (const { tablo, satir: s } of tablolariOku()) {
    const yer = `${tablo}.csv: ${s.id}`;
    const ta2 = s.ta2 === '' ? null : Number(s.ta2);
    if (ta2 !== null && !(Number.isInteger(ta2) && ta2 > 0)) hatalar.push(`${yer}: TA2 kimliği "${s.ta2}" sayı değil`);
    /** @type {Record<string, unknown>} */
    const y = { id: s.id, ta2, tur: s.tur, sistem: s.sistem };
    if (s.bolge) y.bolge = s.bolge;
    if (s.alt_bolge) y.altBolge = s.alt_bolge;
    y.ust = s.ust || null;
    y.taraf = s.taraf;

    let denetlendi = false;
    if (ta2 !== null) {
      const adlar = ta2Adlari(ta2, fipat, zanatomy);
      if (adlar) {
        const { denetlendi: d, ...kalan } = adlar;
        Object.assign(y, kalan);
        denetlendi = d;
      } else {
        hatalar.push(`${yer}: TA2 ${ta2} ne FIPAT tablosunda ne Z-Anatomy tablosunda var`);
      }
    }
    if (s.model === AGSIZ) {
      y.agsiz = true;
    } else if (s.model) {
      y.model = { dosya: s.model, aglar: s.taraf === 'cift' ? [`${s.id}_sag`, `${s.id}_sol`] : [s.id] };
    }
    y.denetlendi = denetlendi;
    yapilar.push(y);
  }

  const dosya = { surum: 2, lisans: LISANS, atif: ATIF, yapilar };
  const satirlar = yapilar.map((y) => `    ${JSON.stringify(y)}`).join(',\n');
  const metin = `{\n  "surum": ${dosya.surum},\n  "lisans": ${JSON.stringify(LISANS)},\n  "atif": ${JSON.stringify(ATIF)},\n  "yapilar": [\n${satirlar}\n  ]\n}\n`;
  return { dosya, metin, hatalar };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { dosya, metin, hatalar } = yapilariUret();
  for (const h of hatalar) console.error(`HATA: ${h}`);
  if (hatalar.length) process.exit(1);
  writeFileSync(path.join(kok, YAPI_DOSYASI), metin);
  const denetli = dosya.yapilar.filter((y) => y.denetlendi).length;
  const adsiz = dosya.yapilar.filter((y) => y.ta2 === null).length;
  console.log(`${YAPI_DOSYASI}: ${dosya.yapilar.length} kayıt; FIPAT'la denetlenmiş ${denetli}, denetlenmemiş ${dosya.yapilar.length - denetli - adsiz}, TA2'de tekil terimi olmayan ${adsiz}`);
}
