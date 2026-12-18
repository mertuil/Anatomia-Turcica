// @ts-check
// Veri denetimi: veri dosyalarını şemalarına ve öbür dosyalara karşı sınar.
//
// Kullanım (depo kökünde):  npm run dogrula      ya da      node veri-hatti/dogrula.mjs
// Hata varsa çıkış kodu 1'dir. Her veri değişikliğinden sonra çalıştırılır.
//
// Denetlenenler:
//  1. site/veri/ altındaki dosyalar (yapilar, adlar, kartlar, yapisma, isaretler, quiz-yolu, levhalar) ve sema/ornek/
//     altındaki örnekleri şemalarına uyuyor mu
//  2. yapilar.json, yapı tablolarından üretilen çıktıyla aynı mı (elle düzenlenmemiş mi)
//  3. Kimlikler tekil mi; "ust" bağlantıları var mı, döngü yok mu; modeli olmayan
//     her kaydın (başlık ya da bölümleri ayrı modellenmiş yapı) altında modelli kayıt var mı
//  4. Ağ adları kurala uyuyor mu (femur_sag, femur_sol, sternum) ve tekil mi
//  5. TA2 kimliği olan kayıtların adı var mı; denetlenmiş kayıtların Latince ve
//     İngilizce adı terim tablosuyla (veri-hatti/terimler/ta2-fipat.csv) aynı mı
//  6. adlar.json ve kartlar.json kayıtları bir yapıya bağlı mı; kalıpla kurulmuş
//     adlar yalnız TA2'de tekil terimi olmayan yapılarda mı; kalıpları tanımlı mı; kartın
//     ortak metin kaydı üst zincirdeki, kartı olan bir grup mu (347. karar)
//  7. Model dosyalarındaki her ağın bir yapı kaydı, her yapı kaydının modelde
//     karşılığı var mı (hafif ve ayrıntılı dosyada ayrı ayrı)
//  8. Eşleme tablolarındaki her yapının kaydı var mı (yapışma tablosu 11., işaret tablosu
//     12. denetimde)
//  9. Sayfanın ayarları (site/js/ayar.js) dosyalarla uyuşuyor mu: model listesi,
//     model boyutları, ilk açılışta yüklenen modeller, quiz dışında tutulan yapılar
// 10. Boyut bütçesi: ilk açılışta inen toplam 5 MB'ı geçiyor mu (hata; sayfanın açılışta istediği dosyalar, acilis.mjs);
//     tek bir model dosyası 10 MB'ı geçiyor mu (uyarı; bkz. belgeler/YAYIN.md)
// 11. Kas yapışma alanları: yapisma.json eşleme tablosundan üretilmiş mi; alanların
//     bağlı olduğu kayıtlar ve kemikler var mı; dışarıda bırakılan alanın gerekçesi
//     yazılı mı; modeldeki alan ağları veriyle aynı mı; iki düzeyin model dosyası aynı mı
// 12. Kemik işaretleri: isaretler.json eşleme tablosundan üretilmiş mi; dışarıda bırakılan
//     etiketin gerekçesi yazılı mı; kimlikler tekil mi ve yapı kimlikleriyle çakışmıyor mu;
//     TA2 kimliği tekil mi ve bir yapıya ait değil mi; kemiği var mı ve modelli mi; noktaların
//     yanı kemiğin yanına uyuyor mu; normaller birim mi; denetlenmiş işaretin adları terim
//     tablosuyla aynı mı
// 13. Kas kartları: kas bilgisi taşıyan kart bir kas kaydında mı; andığı sinirler ve hareket
//     kodları kart dosyasının tablolarında var mı; sinir tablosunun bağlandığı kayıtlar sinir mi;
//     kart dosyası kas kartı eşleme tablosuyla (kas-kartlari.mjs) uyuşuyor mu
// 14. Quiz yolu: ünite ve bölüm kimlikleri tekil mi; her ünitenin sahnesi kurulabiliyor mu;
//     ünitedeki her yapının kaydı var mı, adı yayında mı, sorulabilir mi (grup, ağsız ya da
//     quiz dışı değil) ve sahnede çizilen bir ağı var mı
// 15. Atlas kartları: kimlikler tekil mi ve kaydı var mı; dosya eşleme tablosuyla
//     (atlas-kartlari.mjs) uyuşuyor mu; atlas kartı olan yapının kartlar.json'da metni var mı
//     (bir yapıya ikinci kart yazılmaz); onaylı kart kaynak taşıyor mu
// 16. Görüntüleme setleri: dosyalar var mı ve boyutları kayıtla uyuşuyor mu; tek dosya 25 MB'ı,
//     toplam 100 MB'ı geçiyor mu; etiket numaraları tekil mi, yapı kayıtları var mı, merkezler
//     hacmin içinde mi, voksel sayıları etiket hacmiyle uyuşuyor mu; kullanılmayan dosya var mı
// 17. Levhalar: bölüm ve levha kimlikleri tekil mi; her levhanın sahnesi kurulabiliyor mu;
//     levhaya yazılan her yapının kaydı var mı, adı yayında mı, sorulabilir mi, sahnede
//     çizilen bir ağı var mı ve levhada ayrı etiketlenebiliyor mu (kapsadığı başka bir aday
//     yüzünden düşmüyor mu); gizlenen ve kadraj dışı bırakılan her yapının kaydı var mı ve
//     sahnede çiziliyor mu
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { sahneMetniCoz } from '../site/js/adres.js';
import { AYAR, modelDosyaAdi } from '../site/js/ayar.js';
import { agKatmanlari, katmanlariKur } from '../site/js/katman.js';
import { bolgeTanimi, sahneKur } from '../site/js/sahneler.js';
import { KART_BOLUMLERI, kapsananAglar, yandaMi, yapilariBirlestir } from '../site/js/veri.js';
import { acilisDosyalari } from './acilis.mjs';
import { ATLAS_ESLEME } from './atlas-kartlari.mjs';
import { csvOku, glbJson } from './ortak.mjs';
import { semaDogrula } from './sema-dogrula.mjs';
import { etiketlenecekler } from '../site/js/levha.js';
import { ISARET_DOSYASI, ISARET_TABLOSU, isaretVerisi } from './isaret-tablosu.mjs';
import { KAS_KARTI_TABLOSU } from './kas-kartlari.mjs';
import { DUZELTME_TABLOSU, duzeltmeTablosu } from './terim-karsilastir.mjs';
import { YAPISMA_DOSYASI, YAPISMA_KAYIT_TURLERI, YAPISMA_TABLOSU, yapismaVerisi } from './yapisma-tablosu.mjs';
import { FIPAT_TABLOSU, YAPI_DOSYASI, ZANATOMY_TABLOSU, fipatTablosu, tablolariOku, yapilariUret, yayinIngilizcesi } from './yapilar-uret.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const oku = (/** @type {string} */ yol) => JSON.parse(readFileSync(path.join(kok, yol), 'utf8'));

/** Veri dosyaları: ad, sitedeki yol, şema ve örnek. */
export const VERI_DOSYALARI = /** @type {const} */ ([
  { ad: 'yapilar', yol: YAPI_DOSYASI, sema: 'sema/yapilar.schema.json', ornek: 'sema/ornek/yapilar.ornek.json' },
  { ad: 'adlar', yol: 'site/veri/adlar.json', sema: 'sema/adlar.schema.json', ornek: 'sema/ornek/adlar.ornek.json' },
  { ad: 'kartlar', yol: `site/veri/${AYAR.kartlar}`, sema: 'sema/kartlar.schema.json', ornek: 'sema/ornek/kartlar.ornek.json' },
  { ad: 'kartlarEn', yol: `site/veri/${AYAR.kartlarEn}`, sema: 'sema/kartlar-en.schema.json', ornek: 'sema/ornek/kartlar-en.ornek.json' },
  { ad: 'yapisma', yol: YAPISMA_DOSYASI, sema: 'sema/yapisma.schema.json', ornek: 'sema/ornek/yapisma.ornek.json' },
  { ad: 'isaretler', yol: ISARET_DOSYASI, sema: 'sema/isaretler.schema.json', ornek: 'sema/ornek/isaretler.ornek.json' },
  { ad: 'quizYolu', yol: `site/veri/${AYAR.quizYolu}`, sema: 'sema/quiz-yolu.schema.json', ornek: 'sema/ornek/quiz-yolu.ornek.json' },
  { ad: 'hareketler', yol: `site/veri/${AYAR.hareket.veri}`, sema: 'sema/hareketler.schema.json', ornek: 'sema/ornek/hareketler.ornek.json' },
  { ad: 'atlasKartlari', yol: `site/veri/${AYAR.atlasKartlari}`, sema: 'sema/atlas-kartlari.schema.json', ornek: 'sema/ornek/atlas-kartlari.ornek.json' },
  { ad: 'atlasKartlariEn', yol: `site/veri/${AYAR.atlasKartlariEn}`, sema: 'sema/atlas-kartlari-en.schema.json', ornek: 'sema/ornek/atlas-kartlari-en.ornek.json' },
  { ad: 'goruntuleme', yol: `site/veri/${AYAR.goruntu.veri}`, sema: 'sema/goruntuleme.schema.json', ornek: 'sema/ornek/goruntuleme.ornek.json' },
  { ad: 'levhalar', yol: `site/veri/${AYAR.levhalar}`, sema: 'sema/levhalar.schema.json', ornek: 'sema/ornek/levhalar.ornek.json' },
]);

/** İlk açılışta inmeyen veri dosyaları (site/ klasörüne göre): ilk gerektiğinde indirilir; ilk açılış listesinde olmadıkları sınanır. */
export const SONRADAN_INEN_VERI = [`veri/${AYAR.kartlar}`, `veri/${AYAR.kartlarEn}`, `veri/${AYAR.yapisma.veri}`, `veri/${AYAR.isaret.veri}`, `veri/${AYAR.quizYolu}`, `veri/${AYAR.hareket.veri}`, `veri/${AYAR.atlasKartlari}`, `veri/${AYAR.atlasKartlariEn}`, `veri/${AYAR.goruntu.veri}`, `veri/${AYAR.levhalar}`];

/** Görüntüleme dosyalarının sınırları (bayt): tek blok dosyası ve bütün görüntüler (6. faz; belgeler/YAYIN.md). */
export const GORUNTU_DOSYA_SINIRI = 25e6;
// Toplam sınır 322. kararla 700 MB: sahibi yayın kopyası 1 GB'a (GitHub Pages) yaklaşmadan sorulmasını istedi.
export const GORUNTU_TOPLAM_SINIRI = 700e6;

/**
 * İlk açılışta inmeyen kod dosyaları (site/ klasörüne göre): kesit ve hareket araçları, panelleri
 * ilk açılınca import() ile yüklenir (belgeler/KARARLAR.md, 201). Bu dosyaları ilk açılışta
 * inen bir modülün durağan olarak içe aktarmadığı sinama/site.test.mjs ile sınanır.
 */
export const SONRADAN_INEN_KOD = AYAR.sonradanInenKod.map((ad) => `js/${ad}`);

export const MODEL_DUZEYLERI = [...AYAR.duzeyler];

/** İlk açılışta inen toplam veri sınırı (bayt): belgeler/YAYIN.md. */
export const ILK_YUKLEME_SINIRI = 5_000_000;
/** Tek bir model dosyası için bütçe önerisi (bayt): belgeler/YAYIN.md. */
export const MODEL_DOSYASI_SINIRI = 10_000_000;

/**
 * Bir klasördeki bütün dosyalar (alt klasörlerle), klasöre göreli yollarıyla.
 * @param {string} klasor
 * @param {string} [onek]
 * @returns {string[]}
 */
export function dosyaListesi(klasor, onek = '') {
  /** @type {string[]} */
  const liste = [];
  for (const ad of readdirSync(klasor).sort()) {
    // İşletim sisteminin bıraktığı dosyalar depoya girmez (.gitignore), yayına da çıkmaz.
    if (ad === '.DS_Store' || ad === 'Thumbs.db') continue;
    const yol = path.join(klasor, ad);
    if (statSync(yol).isDirectory()) liste.push(...dosyaListesi(yol, `${onek}${ad}/`));
    else liste.push(`${onek}${ad}`);
  }
  return liste;
}

/**
 * Depodaki üç veri dosyasını okur ve sayfanın kullandığı biçimde birleştirir.
 * @returns {{ temel: import('../site/js/veri.js').TemelYapi[], adDosyasi: import('../site/js/veri.js').AdDosyasi,
 *             kartDosyasi: import('../site/js/veri.js').KartDosyasi, yapilar: import('../site/js/veri.js').Yapi[] }}
 */
export function veriOku() {
  const temel = oku(YAPI_DOSYASI).yapilar;
  const adDosyasi = oku('site/veri/adlar.json');
  const kartDosyasi = oku('site/veri/kartlar.json');
  return { temel, adDosyasi, kartDosyasi, yapilar: yapilariBirlestir(temel, adDosyasi, kartDosyasi.kartlar) };
}

/**
 * İlk açılışta inen dosyaların sıkıştırılmamış toplam boyutu: sayfanın açılışta istediği dosyalar
 * (index.html, simge, stil, betikler ve durağan içe aktarmaları, açılış verisi, ilk modeller;
 * acilis.mjs, 274. karar). Sunucu metin dosyalarını sıkıştırarak gönderdiği için gerçekte inen
 * veri bundan azdır.
 * @returns {{ toplam: number, dosyalar: { ad: string, bayt: number }[], hatalar: string[] }}
 */
export function ilkYukleme() {
  const site = path.join(kok, 'site');
  const { dosyalar, hatalar } = acilisDosyalari(site);
  const liste = dosyalar.map((ad) => ({ ad, bayt: statSync(path.join(site, ad)).size }));
  return { toplam: liste.reduce((t, d) => t + d.bayt, 0), dosyalar: liste, hatalar };
}

/**
 * Bir GLB'deki yapı ağlarının adlarını döndürür (ek bilgisinde yapı kimliği olan düğümler).
 * Ağın adı düğümün adıdır; Blender'ın kırptığı uzun adlarda tam ad ek bilgide ("ag") durur.
 * @param {string} yol
 * @returns {Map<string, { yapi: string, taraf: string }>}
 */
export function glbAglari(yol) {
  const g = glbJson(readFileSync(yol));
  const aglar = new Map();
  for (const d of g.nodes ?? []) {
    if (d.extras?.yapi) aglar.set(d.extras.ag ?? d.name, { yapi: d.extras.yapi, taraf: d.extras.taraf });
  }
  return aglar;
}

/**
 * Bir GLB'deki kas yapışma alanlarının ağ adları (ek bilgisinde "alan" olan düğümler).
 * @param {string} yol
 * @returns {Set<string>}
 */
export function glbAlanlari(yol) {
  const g = glbJson(readFileSync(yol));
  return new Set((g.nodes ?? []).filter((/** @type {any} */ d) => typeof d.extras?.alan === 'string').map((/** @type {any} */ d) => d.extras.alan));
}

/**
 * Bütün denetimleri çalıştırır.
 * @returns {{ hatalar: string[], uyarilar: string[], ozet: Record<string, unknown> }}
 */
export function tumDenetimler() {
  /** @type {string[]} */
  const hatalar = [];
  /** @type {string[]} */
  const uyarilar = [];

  // 1. Şemalar
  /** @type {Record<string, any>} */
  const dosya = {};
  for (const v of VERI_DOSYALARI) {
    const sema = oku(v.sema);
    for (const h of semaDogrula(sema, oku(v.ornek))) hatalar.push(`${v.ornek}: ${h}`);
    dosya[v.ad] = oku(v.yol);
    for (const h of semaDogrula(sema, dosya[v.ad])) hatalar.push(`${v.yol}: ${h}`);
  }
  /** @type {any[]} */
  const yapilar = Array.isArray(dosya.yapilar.yapilar) ? dosya.yapilar.yapilar : [];
  /** @type {any[]} */
  const adlar = Array.isArray(dosya.adlar.adlar) ? dosya.adlar.adlar : [];
  /** @type {any[]} */
  const kaliplar = Array.isArray(dosya.adlar.kaliplar) ? dosya.adlar.kaliplar : [];
  /** @type {any[]} */
  const kartlar = Array.isArray(dosya.kartlar.kartlar) ? dosya.kartlar.kartlar : [];

  // 2. Yapı dosyası tablolardan üretilmiş olmalı
  const uretilen = yapilariUret();
  for (const h of uretilen.hatalar) hatalar.push(`yapı tabloları: ${h}`);
  if (uretilen.metin !== readFileSync(path.join(kok, YAPI_DOSYASI), 'utf8')) {
    hatalar.push(`${YAPI_DOSYASI} yapı tablolarıyla aynı değil; "npm run uret" ile yeniden üretilmeli (dosya elle düzenlenmez)`);
  }
  // Düzeltme tablosu (Z-Anatomy ile FIPAT arasındaki farklar) günceldir ve
  // Z-Anatomy'den alınan terim tablosu yapı tablolarındaki kimlikleri karşılar.
  const duzeltmeYolu = path.join(kok, DUZELTME_TABLOSU);
  if (!existsSync(duzeltmeYolu) || duzeltmeTablosu().metin !== readFileSync(duzeltmeYolu, 'utf8')) {
    hatalar.push(`${DUZELTME_TABLOSU} güncel değil; "npm run terim" ile yeniden üretilmeli`);
  }
  {
    const zYolu = path.join(kok, ZANATOMY_TABLOSU);
    const zKimlik = new Set(existsSync(zYolu) ? csvOku(readFileSync(zYolu, 'utf8')).map((t) => t.ta2) : []);
    const fKimlik = new Set(csvOku(readFileSync(path.join(kok, FIPAT_TABLOSU), 'utf8')).map((t) => t.ta2));
    for (const { tablo, satir } of tablolariOku()) {
      if (satir.ta2 && !zKimlik.has(satir.ta2) && !fKimlik.has(satir.ta2)) {
        hatalar.push(`${tablo}.csv: ${satir.id}: TA2 ${satir.ta2} terim tablolarında yok ("node veri-hatti/zanatomy-terimler.mjs" çalıştırılmalı)`);
      }
    }
  }

  // 3. Kimlikler ve üst bağlantıları
  const kayit = new Map();
  for (const y of yapilar) {
    if (kayit.has(y.id)) hatalar.push(`${y.id}: kimlik yineleniyor`);
    kayit.set(y.id, y);
  }
  for (const y of yapilar) {
    if (y.ust != null && !kayit.has(y.ust)) hatalar.push(`${y.id}: üst yapı "${y.ust}" yok`);
    const gorulen = new Set([y.id]);
    for (let u = y.ust; u != null && kayit.has(u); u = kayit.get(u).ust) {
      if (gorulen.has(u)) {
        hatalar.push(`${y.id}: "ust" bağlantılarında döngü var`);
        break;
      }
      gorulen.add(u);
    }
    if (y.tur === 'grup' && y.model) hatalar.push(`${y.id}: grup kaydında model olmaz`);
  }
  {
    // Modeli olmayan kayıt (başlık ya da bölümleri ayrı modellenmiş yapı) boş kalmamalı; ağsız
    // olarak işaretlenen kayıtlar (agsiz) bunun dışındadır.
    const modelliAlt = new Set();
    for (const y of yapilar) {
      if (!y.model) continue;
      for (let u = y.ust, n = 0; u != null && kayit.has(u) && n < 100; u = kayit.get(u).ust, n++) modelliAlt.add(u);
    }
    for (const y of yapilar) {
      if (y.agsiz) {
        if (y.model) hatalar.push(`${y.id}: ağsız kayıtta model olmaz`);
        continue;
      }
      if (!y.model && !modelliAlt.has(y.id)) hatalar.push(`${y.id}: modeli yok ve altında modelli kayıt yok`);
    }
  }

  // 4. Ağ adları
  const agSahibi = new Map();
  for (const y of yapilar) {
    if (!y.model) continue;
    const beklenen = y.taraf === 'cift' ? [`${y.id}_sag`, `${y.id}_sol`] : [y.id];
    if (JSON.stringify([...y.model.aglar].sort()) !== JSON.stringify([...beklenen].sort())) {
      hatalar.push(`${y.id}: ağ adları ${beklenen.join(', ')} olmalı (bulunan: ${y.model.aglar.join(', ')})`);
    }
    for (const ag of y.model.aglar) {
      if (agSahibi.has(ag)) hatalar.push(`${ag}: iki kayıtta geçiyor (${agSahibi.get(ag)}, ${y.id})`);
      agSahibi.set(ag, y.id);
    }
  }

  // 5. TA2 kimlikleri ve terim tablosu
  // Terim tablosu yayına giren biçimiyle okunur (dizgi düzeltmeleri, değişken yapıların parantezi).
  const terimler = fipatTablosu().tablo;
  const ta2Sahibi = new Map();
  for (const y of yapilar) {
    if (y.ta2 == null) {
      if (y.ad) hatalar.push(`${y.id}: TA2 kimliği olmayan kayıtta ad bu dosyada durmaz (kalıpla kurulur, adlar.json)`);
      continue;
    }
    if (ta2Sahibi.has(y.ta2)) hatalar.push(`${y.id}: TA2 ${y.ta2} başka bir kayıtta da var (${ta2Sahibi.get(y.ta2)})`);
    ta2Sahibi.set(y.ta2, y.id);
    if (!y.ad) hatalar.push(`${y.id}: TA2 kimliği olan kayıtta ad yok`);
    const t = terimler.get(y.ta2);
    if (y.denetlendi === true) {
      if (!t) hatalar.push(`${y.id}: denetlendi işaretli ama TA2 ${y.ta2} terim tablosunda yok`);
      else {
        if (y.ad?.la !== t.la) hatalar.push(`${y.id}: ad.la "${y.ad?.la}", TA2 ${y.ta2} terimi "${t.la}"`);
        if (y.ad?.en !== yayinIngilizcesi(t)) hatalar.push(`${y.id}: ad.en "${y.ad?.en}", TA2 ${y.ta2} İngilizcesi "${yayinIngilizcesi(t)}"`);
        if ((y.degisken === true) !== Boolean(t.degisken)) hatalar.push(`${y.id}: "degisken" alanı terim tablosuyla uyuşmuyor`);
        if ((y.cinsiyet ?? '') !== (t.cinsiyet ?? '')) hatalar.push(`${y.id}: "cinsiyet" alanı terim tablosuyla uyuşmuyor`);
      }
    } else if (t) {
      hatalar.push(`${y.id}: TA2 ${y.ta2} terim tablosunda var ama kayıt denetlenmemiş görünüyor`);
    }
  }

  // 6. Ad ve kart dosyaları
  const kalipKimlikleri = new Set();
  for (const k of kaliplar) {
    if (kalipKimlikleri.has(k.id)) hatalar.push(`adlar.json: "${k.id}" kalıbı yineleniyor`);
    kalipKimlikleri.add(k.id);
    for (const alan of ['ad', 'ornek', 'aciklama']) {
      if (typeof k[alan] !== 'string' || !k[alan].trim()) hatalar.push(`adlar.json: "${k.id}" kalıbında "${alan}" boş (onay tablosu için gerekli)`);
    }
  }
  const adSahibi = new Map();
  const kullanilanKalip = new Set();
  /** @type {Map<string, any>} kalıplı kemik işaretleri (334) */
  const isaretKalibi = new Map((Array.isArray(dosya.isaretler?.isaretler) ? dosya.isaretler.isaretler : []).filter((/** @type {any} */ i) => i.kalip).map((/** @type {any} */ i) => [i.id, i]));
  for (const a of adlar) {
    if (adSahibi.has(a.id)) hatalar.push(`adlar.json: "${a.id}" kaydı yineleniyor`);
    adSahibi.set(a.id, a);
    const y = kayit.get(a.id);
    const kalipliIsaret = isaretKalibi.get(a.id);
    if (!y && kalipliIsaret) {
      // Kalıplı kemik işaretinin adı (334): kalıbı işaretinkiyle aynı, Türkçe adı yok.
      kullanilanKalip.add(a.kalip);
      if (a.kalip !== kalipliIsaret.kalip) hatalar.push(`adlar.json: ${a.id}: kalıbı işaretin kalıbıyla ("${kalipliIsaret.kalip}") aynı olmalı`);
      else if (!kalipKimlikleri.has(a.kalip)) hatalar.push(`adlar.json: ${a.id}: "${a.kalip}" kalıbı tanımlı değil`);
      if (a.tr || a.esanlam || a.kisa) hatalar.push(`adlar.json: ${a.id}: işaret adında Türkçe ad, kısa ad ya da eş anlamlı durmaz`);
      if (a.yakinTa2 !== kalipliIsaret.ta2) hatalar.push(`adlar.json: ${a.id}: yakinTa2 işaretin TA2 kimliği (${kalipliIsaret.ta2}) olmalı`);
      continue;
    }
    if (!y) {
      hatalar.push(`adlar.json: "${a.id}" için yapı kaydı yok`);
      continue;
    }
    if (a.kalip) {
      kullanilanKalip.add(a.kalip);
      if (!kalipKimlikleri.has(a.kalip)) hatalar.push(`adlar.json: ${a.id}: "${a.kalip}" kalıbı tanımlı değil`);
      if (y.ta2 != null) hatalar.push(`adlar.json: ${a.id}: TA2 terimi olan yapıya kalıpla ad kurulmaz`);
    }
  }
  for (const k of kalipKimlikleri) {
    if (!kullanilanKalip.has(k)) uyarilar.push(`adlar.json: "${k}" kalıbını kullanan kayıt yok`);
  }
  /** @type {string[]} */
  const adsiz = [];
  for (const y of yapilar) {
    if (y.ta2 == null && !adSahibi.get(y.id)?.kalip) adsiz.push(y.id);
  }
  for (const id of adsiz) {
    if (kayit.get(id).tur === 'grup') hatalar.push(`${id}: grup kaydının adı yok`);
  }
  const kartSahibi = new Set();
  for (const k of kartlar) {
    if (kartSahibi.has(k.id)) hatalar.push(`kartlar.json: "${k.id}" kaydı yineleniyor`);
    kartSahibi.add(k.id);
    if (!kayit.has(k.id)) hatalar.push(`kartlar.json: "${k.id}" için yapı kaydı yok`);
  }
  // Ortak metin (347. karar): kart, üst zincirindeki bir grup kaydının kartına bağlanır; o kart
  // kendisi ortak metne bağlı olmaz.
  const kartlarDizini = new Map(kartlar.map((k) => [k.id, k]));
  for (const k of kartlar) {
    if (k.ortak === undefined) continue;
    const ad = `kartlar.json: "${k.id}"`;
    const hedef = kartlarDizini.get(k.ortak);
    if (!hedef) hatalar.push(`${ad}: ortak metin kaydı "${k.ortak}" için kart yok`);
    else if (hedef.ortak !== undefined) hatalar.push(`${ad}: ortak metin kaydı "${k.ortak}" kendisi de ortak metne bağlı`);
    if (kayit.get(k.ortak)?.tur !== 'grup') hatalar.push(`${ad}: ortak metin kaydı "${k.ortak}" grup kaydı değil`);
    const gorulen = new Set([k.id]);
    let u = kayit.get(k.id)?.ust;
    while (u != null && u !== k.ortak && !gorulen.has(u)) {
      gorulen.add(u);
      u = kayit.get(u)?.ust;
    }
    if (u !== k.ortak) hatalar.push(`${ad}: ortak metin kaydı "${k.ortak}" yapının üst zincirinde değil`);
  }

  // 7. Model dosyaları
  const dosyaAdlari = new Set(yapilar.filter((y) => y.model).map((y) => y.model.dosya));
  /** @type {Record<string, number>} */
  const modelBoyutlari = {};
  for (const ad of dosyaAdlari) {
    for (const duzey of MODEL_DUZEYLERI) {
      const goreli = `site/modeller/${modelDosyaAdi(ad, duzey)}`;
      const yol = path.join(kok, goreli);
      if (!existsSync(yol)) {
        hatalar.push(`${goreli} yok`);
        continue;
      }
      modelBoyutlari[goreli] = readFileSync(yol).length;
      const aglar = glbAglari(yol);
      for (const y of yapilar) {
        if (y.model?.dosya !== ad) continue;
        for (const ag of y.model.aglar) {
          const a = aglar.get(ag);
          if (!a) hatalar.push(`${goreli}: "${ag}" ağı yok (${y.id})`);
          else if (a.yapi !== y.id) hatalar.push(`${goreli}: "${ag}" ağının ek bilgisindeki yapı "${a.yapi}", beklenen "${y.id}"`);
        }
      }
      for (const ag of aglar.keys()) {
        if (!agSahibi.has(ag)) hatalar.push(`${goreli}: "${ag}" ağının yapı kaydı yok`);
        else if (kayit.get(agSahibi.get(ag)).model.dosya !== ad) hatalar.push(`${goreli}: "${ag}" ağı kayıtta başka modele bağlı`);
      }
    }
  }

  // 8. Eşleme tabloları
  const eslemeKlasoru = path.join(kok, 'veri-hatti/esleme');
  for (const tablo of readdirSync(eslemeKlasoru).filter((d) => d.endsWith('.csv')).sort()) {
    // Alan, işaret, kas kartı ve atlas kartı tabloları model tablosu değildir (11., 12., 13. ve 15. denetim).
    if ([YAPISMA_TABLOSU, ISARET_TABLOSU, KAS_KARTI_TABLOSU, ATLAS_ESLEME].includes(`veri-hatti/esleme/${tablo}`)) continue;
    for (const s of csvOku(readFileSync(path.join(eslemeKlasoru, tablo), 'utf8'))) {
      if (s.islem === 'disarida') continue;
      const y = kayit.get(s.yapi_id);
      if (!y) hatalar.push(`${tablo}: "${s.z_anatomy_adi}" için "${s.yapi_id}" kaydı yok`);
      else if (!y.model) hatalar.push(`${tablo}: "${s.yapi_id}" kaydında model yok`);
      else if (`${y.model.dosya}-esleme.csv` !== tablo) hatalar.push(`${tablo}: "${s.yapi_id}" kayıtta "${y.model.dosya}" modeline bağlı`);
    }
  }

  // 9. Sayfanın ayarları
  const ayarModelleri = Object.keys(AYAR.modelBoyutu);
  for (const ad of dosyaAdlari) {
    if (!ayarModelleri.includes(ad)) hatalar.push(`site/js/ayar.js: modelBoyutu içinde "${ad}" yok; sayfa bu modeli yüklemez`);
  }
  for (const ad of ayarModelleri) {
    if (!dosyaAdlari.has(ad)) hatalar.push(`site/js/ayar.js: modelBoyutu içindeki "${ad}" modelini kullanan kayıt yok`);
    for (const duzey of MODEL_DUZEYLERI) {
      const goreli = `site/modeller/${modelDosyaAdi(ad, duzey)}`;
      const yazili = /** @type {Record<string, Record<string, number>>} */ (AYAR.modelBoyutu)[ad]?.[duzey];
      const gercek = modelBoyutlari[goreli];
      if (gercek !== undefined && yazili !== gercek) {
        hatalar.push(`site/js/ayar.js: modelBoyutu.${ad}.${duzey} ${yazili} yazıyor, ${goreli} ${gercek} bayt`);
      }
    }
  }
  for (const ad of AYAR.ilkModeller) {
    if (!ayarModelleri.includes(ad)) hatalar.push(`site/js/ayar.js: ilkModeller içindeki "${ad}" modelBoyutu içinde yok`);
  }
  if (!AYAR.ilkModeller.length) hatalar.push('site/js/ayar.js: ilkModeller boş; ilk açılışta en az bir model yüklenmeli');
  if (!MODEL_DUZEYLERI.includes(AYAR.ilkDuzey)) hatalar.push(`site/js/ayar.js: ilkDuzey "${AYAR.ilkDuzey}" düzeyler arasında yok`);
  for (const id of AYAR.quizDisi) {
    if (!kayit.get(id)?.model) hatalar.push(`site/js/ayar.js: quizDisi içindeki "${id}" için modelli kayıt yok`);
  }

  // 11. Kas yapışma alanları
  const yapismaTablosu = readFileSync(path.join(kok, YAPISMA_TABLOSU), 'utf8');
  if (readFileSync(path.join(kok, YAPISMA_DOSYASI), 'utf8') !== yapismaVerisi(yapismaTablosu)) {
    hatalar.push(`${YAPISMA_DOSYASI}: tablodan üretilen çıktıyla aynı değil; elle düzenlenmez, node veri-hatti/yapisma-tablosu.mjs ile üretilir`);
  }
  for (const s of csvOku(yapismaTablosu)) {
    if (s.islem === 'disarida' && !s.not?.trim()) hatalar.push(`${YAPISMA_TABLOSU}: "${s.z_anatomy_adi}" dışarıda bırakılmış ama gerekçesi yazılmamış`);
  }
  /** @type {any[]} */
  const alanlar = Array.isArray(dosya.yapisma.alanlar) ? dosya.yapisma.alanlar : [];
  /** @type {Set<string>} */
  const alanAdlari = new Set();
  for (const a of alanlar) {
    if (alanAdlari.has(a.ag)) hatalar.push(`${YAPISMA_DOSYASI}: "${a.ag}" alanı birden çok kez geçiyor`);
    alanAdlari.add(a.ag);
    for (const id of a.yapilar ?? []) {
      const y = kayit.get(id);
      if (!y) hatalar.push(`${YAPISMA_DOSYASI}: "${a.ag}" alanının bağlı olduğu "${id}" kaydı yok`);
      else if (!YAPISMA_KAYIT_TURLERI.includes(y.tur)) hatalar.push(`${YAPISMA_DOSYASI}: "${a.ag}" alanı "${id}" kaydına bağlı; türü ${y.tur}, beklenen ${YAPISMA_KAYIT_TURLERI.join(', ')}`);
    }
    const k = kayit.get(a.kemik);
    if (!k) hatalar.push(`${YAPISMA_DOSYASI}: "${a.ag}" alanının kemiği "${a.kemik}" kaydı yok`);
    else if (!k.model) hatalar.push(`${YAPISMA_DOSYASI}: "${a.ag}" alanının kemiği "${a.kemik}" modelsiz kayıt`);
  }
  if (`veri/${AYAR.yapisma.veri}` !== path.posix.relative('site', YAPISMA_DOSYASI)) {
    hatalar.push(`site/js/ayar.js: yapisma.veri "${AYAR.yapisma.veri}" yazıyor, veri dosyası ${YAPISMA_DOSYASI}`);
  }
  /** @type {Buffer[]} */
  const yapismaModelleri = [];
  for (const duzey of MODEL_DUZEYLERI) {
    const goreli = `site/modeller/${modelDosyaAdi(AYAR.yapisma.model, duzey)}`;
    const yol = path.join(kok, goreli);
    if (!existsSync(yol)) {
      hatalar.push(`${goreli} yok`);
      continue;
    }
    const icerik = readFileSync(yol);
    yapismaModelleri.push(icerik);
    modelBoyutlari[goreli] = icerik.length;
    const glbdeki = glbAlanlari(yol);
    for (const ag of alanAdlari) if (!glbdeki.has(ag)) hatalar.push(`${goreli}: "${ag}" alan ağı yok`);
    for (const ag of glbdeki) if (!alanAdlari.has(ag)) hatalar.push(`${goreli}: "${ag}" alanı ${YAPISMA_DOSYASI} içinde yok`);
  }
  if (yapismaModelleri.length > 1 && !yapismaModelleri.every((b) => b.equals(yapismaModelleri[0]))) {
    hatalar.push(`${AYAR.yapisma.model} modelinin düzeyleri aynı dosya değil; sayfa düzey değişince alanları yeniden indirmez (site/js/yapisma-arayuz.js)`);
  }

  // 12. Kemik işaretleri
  const isaretTablosu = readFileSync(path.join(kok, ISARET_TABLOSU), 'utf8');
  const isaretUretilen = isaretVerisi(isaretTablosu);
  for (const h of isaretUretilen.hatalar) hatalar.push(`işaret tablosu: ${h}`);
  if (readFileSync(path.join(kok, ISARET_DOSYASI), 'utf8') !== isaretUretilen.metin) {
    hatalar.push(`${ISARET_DOSYASI}: tablodan üretilen çıktıyla aynı değil; elle düzenlenmez, node veri-hatti/isaret-tablosu.mjs ile üretilir`);
  }
  for (const s of csvOku(isaretTablosu)) {
    if (s.islem === 'disarida' && !s.not?.trim()) hatalar.push(`${ISARET_TABLOSU}: "${s.z_anatomy_adi}" dışarıda bırakılmış ama gerekçesi yazılmamış`);
  }
  /** @type {any[]} */
  const isaretler = Array.isArray(dosya.isaretler.isaretler) ? dosya.isaretler.isaretler : [];
  /** @type {Map<number, string>} */
  const isaretTa2 = new Map();
  /** @type {Set<string>} */
  const isaretKimlikleri = new Set();
  for (const i of isaretler) {
    const ad = `${ISARET_DOSYASI}: "${i.id}"`;
    if (isaretKimlikleri.has(i.id)) hatalar.push(`${ad} kimliği yineleniyor`);
    isaretKimlikleri.add(i.id);
    if (kayit.has(i.id)) hatalar.push(`${ad} kimliği bir yapının kimliğiyle aynı`);
    if (i.kalip) {
      // Kalıplı işaret TA2 teriminin parçasıdır; terim başka işarette de bulunur (334).
      const a = adSahibi.get(i.id);
      if (!a || a.kalip !== i.kalip || !a.la || !a.en) hatalar.push(`${ad}: kalıplı işaretin adı adlar.json içinde yok (kimlik ${i.id}, kalıp ${i.kalip})`);
    } else {
      if (isaretTa2.has(i.ta2)) hatalar.push(`${ad}: TA2 ${i.ta2} başka bir işarette de var (${isaretTa2.get(i.ta2)})`);
      isaretTa2.set(i.ta2, i.id);
    }
    if (ta2Sahibi.has(i.ta2)) hatalar.push(`${ad}: TA2 ${i.ta2} bir yapının kaydında (${ta2Sahibi.get(i.ta2)}); yapı zaten seçilebilir, işaret olmaz`);
    const k = kayit.get(i.kemik);
    if (!k) hatalar.push(`${ad}: kemiği "${i.kemik}" kaydı yok`);
    else if (!k.model) hatalar.push(`${ad}: kemiği "${i.kemik}" modelsiz kayıt`);
    else {
      // Orta hattaki kemikte iki yanlı işaret sag ve sol noktalarla durur (334).
      const yanlar = k.taraf === 'cift' ? ['sag', 'sol'] : ['tek', 'sag', 'sol'];
      const noktaYanlari = (i.noktalar ?? []).map((/** @type {any} */ n) => n.taraf);
      if (noktaYanlari.some((/** @type {string} */ y) => !yanlar.includes(y))) hatalar.push(`${ad}: noktaların yanı (${noktaYanlari.join(', ')}) kemiğe uymuyor (${k.taraf})`);
      if (new Set(noktaYanlari).size !== noktaYanlari.length) hatalar.push(`${ad}: aynı yanda birden çok nokta`);
      if (k.taraf !== 'cift' && noktaYanlari.includes('tek') && noktaYanlari.length > 1) hatalar.push(`${ad}: orta hattaki kemikte tek nokta ile yanlı noktalar karışmaz`);
    }
    for (const n of i.noktalar ?? []) {
      const boy = Math.hypot(...(n.normal ?? []));
      if (!(Math.abs(boy - 1) < 0.01)) hatalar.push(`${ad}: ${n.taraf} noktasının normali birim değil (${boy})`);
    }
    const t = terimler.get(i.ta2);
    if (i.denetlendi === true) {
      if (!t) hatalar.push(`${ad}: denetlendi işaretli ama TA2 ${i.ta2} terim tablosunda yok`);
      else {
        if (i.ad?.la !== t.la) hatalar.push(`${ad}: ad.la "${i.ad?.la}", TA2 ${i.ta2} terimi "${t.la}"`);
        if (i.ad?.en !== yayinIngilizcesi(t)) hatalar.push(`${ad}: ad.en "${i.ad?.en}", TA2 ${i.ta2} İngilizcesi "${yayinIngilizcesi(t)}"`);
        if ((i.degisken === true) !== Boolean(t.degisken)) hatalar.push(`${ad}: "degisken" alanı terim tablosuyla uyuşmuyor`);
        if ((i.cinsiyet ?? '') !== (t.cinsiyet ?? '')) hatalar.push(`${ad}: "cinsiyet" alanı terim tablosuyla uyuşmuyor`);
      }
    } else if (t) {
      hatalar.push(`${ad}: TA2 ${i.ta2} terim tablosunda var ama işaret denetlenmemiş görünüyor`);
    }
  }
  if (`veri/${AYAR.isaret.veri}` !== path.posix.relative('site', ISARET_DOSYASI)) {
    hatalar.push(`site/js/ayar.js: isaret.veri "${AYAR.isaret.veri}" yazıyor, veri dosyası ${ISARET_DOSYASI}`);
  }

  // 13. Kas kartları
  const kasTerimleri = dosya.kartlar.kasTerimleri ?? {};
  /** @type {Record<string, any>} */
  const kartSinirleri = dosya.kartlar.sinirler ?? {};
  const kasKartlari = kartlar.filter((k) => k.kas);
  /** @type {Set<string>} */
  const anilanSinir = new Set();
  /** @type {Record<string, Set<string>>} */
  const kullanilanKod = { eklemler: new Set(), hareketler: new Set(), roller: new Set() };
  for (const k of kasKartlari) {
    const ad = `kartlar.json: "${k.id}"`;
    const y = kayit.get(k.id);
    if (y && y.sistem !== 'kas') hatalar.push(`${ad} kas bilgisi taşıyor ama kaydı ${y.sistem} sisteminde`);
    for (const s of k.kas.sinir ?? []) {
      anilanSinir.add(s.id);
      if (!(s.id in kartSinirleri)) hatalar.push(`${ad}: "${s.id}" siniri sinir tablosunda yok`);
    }
    for (const h of k.kas.hareket ?? []) {
      for (const [alan, tablo] of /** @type {const} */ ([['eklem', 'eklemler'], ['hareket', 'hareketler'], ['rol', 'roller']])) {
        kullanilanKod[tablo].add(h[alan]);
        if (!kasTerimleri[tablo]?.[h[alan]]) hatalar.push(`${ad}: "${h[alan]}" kodunun adı kasTerimleri.${tablo} tablosunda yok`);
      }
    }
  }
  for (const [id, s] of Object.entries(kartSinirleri)) {
    if (!anilanSinir.has(id)) uyarilar.push(`kartlar.json: sinir tablosundaki "${id}" hiçbir kartta anılmıyor`);
    if (s.yapi) {
      const y = kayit.get(s.yapi);
      if (!y) hatalar.push(`kartlar.json: "${id}" sinirinin bağlandığı "${s.yapi}" kaydı yok`);
      else if (y.sistem !== 'sinir') hatalar.push(`kartlar.json: "${id}" siniri ${y.sistem} sistemindeki "${s.yapi}" kaydına bağlı`);
    }
  }
  for (const [tablo, kodlar] of Object.entries(kullanilanKod)) {
    for (const kod of Object.keys(kasTerimleri[tablo] ?? {})) if (!kodlar.has(kod)) uyarilar.push(`kartlar.json: kasTerimleri.${tablo} içindeki "${kod}" kullanılmıyor`);
  }
  const kasKartiSatirlari = existsSync(path.join(kok, KAS_KARTI_TABLOSU)) ? csvOku(readFileSync(path.join(kok, KAS_KARTI_TABLOSU), 'utf8')) : [];
  const tablodakiKaslar = new Set(kasKartiSatirlari.filter((s) => s.tur === 'kas' && s.yapi_id).map((s) => s.yapi_id));
  for (const s of kasKartiSatirlari) {
    if (s.yapi_id && !kayit.has(s.yapi_id)) hatalar.push(`${KAS_KARTI_TABLOSU}: "${s.simulator_id}" için "${s.yapi_id}" kaydı yok`);
    if (s.tur === 'sinir' && (kartSinirleri[s.simulator_id]?.yapi ?? '') !== s.yapi_id) {
      hatalar.push(`${KAS_KARTI_TABLOSU}: "${s.simulator_id}" sinirinin kaydı kart dosyasındakiyle aynı değil`);
    }
    if (!s.yapi_id && !['kaydi-yok'].includes(s.yontem)) hatalar.push(`${KAS_KARTI_TABLOSU}: "${s.simulator_id}" eşlenmemiş ama yöntemi "${s.yontem}"`);
  }
  for (const k of kasKartlari) if (!tablodakiKaslar.has(k.id)) hatalar.push(`kartlar.json: "${k.id}" kas kartı ${KAS_KARTI_TABLOSU} tablosunda yok`);
  for (const id of tablodakiKaslar) if (!kasKartlari.some((k) => k.id === id)) hatalar.push(`${KAS_KARTI_TABLOSU}: "${id}" eşlenmiş ama kas kartı yok`);

  // 14. Quiz yolu
  {
    const katmanlar = katmanlariKur(yapilar);
    const sahneVerisi = { temel: yapilar, katmanlar, agKatmani: agKatmanlari(katmanlar) };
    /** @type {Map<string, any[]>} */
    const cocuk = new Map();
    for (const y of yapilar) if (y.ust) cocuk.set(y.ust, [...(cocuk.get(y.ust) ?? []), y]);
    /** Yapının ve altındaki kayıtların ağları. @param {any} y @returns {string[]} */
    const aglari = (y) => [...(y.model?.aglar ?? []), ...(cocuk.get(y.id) ?? []).flatMap(aglari)];
    const quizDisi = new Set(AYAR.quizDisi);
    const bolumKimlik = new Set();
    const uniteKimlik = new Set();
    for (const b of dosya.quizYolu.bolumler ?? []) {
      if (bolumKimlik.has(b.id)) hatalar.push(`quiz-yolu.json: "${b.id}" bölümü yineleniyor`);
      bolumKimlik.add(b.id);
      for (const u of b.uniteler ?? []) {
        const ad = `quiz-yolu.json: "${u.id}" ünitesi`;
        if (uniteKimlik.has(u.id)) hatalar.push(`${ad} yineleniyor`);
        uniteKimlik.add(u.id);
        const kimlik = sahneMetniCoz(String(u.sahne));
        const kurulum = kimlik ? sahneKur(sahneVerisi, kimlik) : null;
        if (!kurulum) {
          hatalar.push(`${ad}: "${u.sahne}" sahnesi kurulamıyor`);
          continue;
        }
        const cizilir = (/** @type {string} */ ag) => {
          const k = sahneVerisi.agKatmani.get(ag);
          return !!k && kurulum.durum.acik.has(k.sistem) && !kurulum.durum.altKapali.has(k.alt) && (!kurulum.suzgec || kurulum.suzgec.has(ag));
        };
        for (const id of u.yapilar ?? []) {
          const y = kayit.get(id);
          if (!y) hatalar.push(`${ad}: "${id}" kaydı yok`);
          else if (!y.ad) hatalar.push(`${ad}: "${id}" kaydının adı yayında değil (sorulamaz)`);
          else if (y.tur === 'grup' || y.agsiz || quizDisi.has(id)) hatalar.push(`${ad}: "${id}" quizde sorulmaz (grup, ağsız ya da quiz dışı)`);
          else if (!aglari(y).some(cizilir)) hatalar.push(`${ad}: "${id}" bu sahnede çizilmiyor`);
        }
      }
    }

    // 17. Levhalar (sahne yardımcıları quiz yoluyla ortaktır). Etiketlenebilirlik sayfadaki gibi
    // kurulur (ana.js, levhaSahnesi): yayındaki adlı kayıtlar, levhada çizilen ağlar ve
    // etiketlenecekler() seçkisi. Bir kaydın ağları da sayfadaki gibi bulunur (kapsananAglar):
    // arter, ven ve sinirin dalları ayrı yapıdır, gövdenin ağlarına katılmaz.
    const yayinda = yapilariBirlestir(yapilar, dosya.adlar, kartlar).filter((y) => y.adYayinda === true);
    /** Kaydın levhadaki ağları (sayfadaki gibi). @param {any} y @returns {string[]} */
    const kapsanan = (y) => kapsananAglar(y, cocuk);
    const altKatmanlar = new Set(sahneVerisi.katmanlar.flatMap((k) => k.altlar.map((a) => a.id)));
    const levhaBolumu = new Set();
    const levhaKimlik = new Set();
    for (const b of dosya.levhalar?.bolumler ?? []) {
      if (levhaBolumu.has(b.id)) hatalar.push(`levhalar.json: "${b.id}" bölümü yineleniyor`);
      levhaBolumu.add(b.id);
      for (const l of b.levhalar ?? []) {
        const ad = `levhalar.json: "${l.id}" levhası`;
        if (levhaKimlik.has(l.id)) hatalar.push(`${ad} yineleniyor`);
        levhaKimlik.add(l.id);
        const kimlik = sahneMetniCoz(String(l.sahne));
        const kurulum = kimlik ? sahneKur(sahneVerisi, kimlik) : null;
        if (!kurulum) {
          hatalar.push(`${ad}: "${l.sahne}" sahnesi kurulamıyor`);
          continue;
        }
        // Levhanın yanı (taraf) taraf seçilemeyen bölge içindir; öbürlerinde taraf sahnenin adresinde yazılır.
        if (l.taraf && kimlik?.tur === 'bolge' && bolgeTanimi(kimlik.bolge)?.tarafli) hatalar.push(`${ad}: taraf, taraf seçilebilen bölgede sahnenin adresinde yazılır`);
        // Başka bölgeden eklenen yapılar (ekle) sahnenin bölge süzgecini aşar (ana.js, levhaSahnesi).
        /** @type {Set<string>} */
        const ekleAglar = new Set();
        for (const id of l.ekle ?? []) {
          const y = kayit.get(id);
          if (!y) hatalar.push(`${ad}: eklenen "${id}" kaydı yok`);
          else if (!kurulum.suzgec || kapsanan(y).some((a) => kurulum.suzgec?.has(a))) hatalar.push(`${ad}: eklenen "${id}" bu sahnede zaten var`);
          else for (const a of kapsanan(y)) ekleAglar.add(a);
        }
        const cizilir = (/** @type {string} */ ag) => {
          const k = sahneVerisi.agKatmani.get(ag);
          return !!k && kurulum.durum.acik.has(k.sistem) && !kurulum.durum.altKapali.has(k.alt) && (!kurulum.suzgec || kurulum.suzgec.has(ag) || ekleAglar.has(ag))
            && yandaMi(ag, l.taraf ?? null);
        };
        /** Saydam sistemin ağı: levhada soluk bağlamdır, dokunulmaz. @param {string} ag */
        const soluk = (ag) => kurulum.durum.opaklik.has(/** @type {any} */ (sahneVerisi.agKatmani.get(ag)).sistem);
        const katmanSuzgeci = l.katmanlar ? new Set(l.katmanlar) : null;
        for (const k of l.katmanlar ?? []) {
          if (!altKatmanlar.has(k)) hatalar.push(`${ad}: "${k}" alt katmanı yok`);
          else if (![...(kurulum.suzgec ?? sahneVerisi.agKatmani.keys())].some((ag) => cizilir(ag) && !soluk(ag) && sahneVerisi.agKatmani.get(ag)?.alt === k)) {
            hatalar.push(`${ad}: "${k}" alt katmanından bu sahnede çizilen yapı yok`);
          }
        }
        /** Ağ levhanın alt katman süzgecinden geçiyor mu. @param {string} ag */
        const katmanda = (ag) => !katmanSuzgeci || katmanSuzgeci.has(/** @type {any} */ (sahneVerisi.agKatmani.get(ag)).alt);
        /** @type {Set<string>} */
        const gizliAglar = new Set();
        for (const id of l.gizli ?? []) {
          const y = kayit.get(id);
          if (!y) hatalar.push(`${ad}: gizlenen "${id}" kaydı yok`);
          else if (!kapsanan(y).some(cizilir)) hatalar.push(`${ad}: gizlenen "${id}" bu sahnede zaten çizilmiyor`);
          else for (const a of kapsanan(y)) gizliAglar.add(a);
        }
        for (const id of l.kadrajDisi ?? []) {
          const y = kayit.get(id);
          if (!y) hatalar.push(`${ad}: kadraj dışı "${id}" kaydı yok`);
          else if (!kapsanan(y).some((a) => cizilir(a) && !gizliAglar.has(a) && (soluk(a) || katmanda(a)))) hatalar.push(`${ad}: kadraj dışı "${id}" bu levhada çizilmiyor`);
        }
        // Yalnız çizilenler sahnenin dokunulan yapılarını sınırlar; soluk bağlam yine çizilir.
        /** @type {Set<string> | null} */
        const yalnizAglar = l.yalniz ? new Set() : null;
        for (const id of l.yalniz ?? []) {
          const y = kayit.get(id);
          if (!y) hatalar.push(`${ad}: yalnız çizilen "${id}" kaydı yok`);
          else if (!kapsanan(y).some((a) => cizilir(a) && !gizliAglar.has(a) && !soluk(a) && katmanda(a))) hatalar.push(`${ad}: yalnız çizilen "${id}" bu levhada çizilmiyor`);
          else for (const a of kapsanan(y)) yalnizAglar?.add(a);
        }
        // İşaret ve yapışma levhası: çizilen kemiklerin sorulacak öğesi olmalı (sayfadaki seçkiyle aynı).
        const altKimlikler = (/** @type {string} */ id) => {
          const sonuc = new Set([id]);
          const yigin = [id];
          while (yigin.length) for (const c of cocuk.get(/** @type {string} */ (yigin.pop())) ?? []) if (!sonuc.has(c.id)) { sonuc.add(c.id); yigin.push(c.id); }
          return sonuc;
        };
        const levhaKemikleri = new Set((l.yalniz ?? []).flatMap((/** @type {string} */ id) => [...altKimlikler(id)]));
        if (l.tur === 'isaret') {
          const n = isaretler.filter((i) => i.denetlendi === true && !i.degisken && levhaKemikleri.has(i.kemik)).length;
          if (n < 4) hatalar.push(`${ad}: çizilen kemiklerde sorulacak kadar işaret yok (${n})`);
        }
        if (l.tur === 'yapisma') {
          const n = alanlar.filter((a) => !a.taslak && (a.tur === 'origo' || a.tur === 'insersiyo') && levhaKemikleri.has(a.kemik)).length;
          if (n < 4) hatalar.push(`${ad}: çizilen kemiklerde sorulacak kadar yapışma alanı yok (${n})`);
        }
        const cizilen = (/** @type {string} */ ag) => cizilir(ag) && !gizliAglar.has(ag) && !soluk(ag) && katmanda(ag)
          && (!yalnizAglar || yalnizAglar.has(ag));
        for (const id of l.ekle ?? []) {
          const y = kayit.get(id);
          if (y && kapsanan(y).some((a) => ekleAglar.has(a)) && !kapsanan(y).some((a) => cizilen(a) || (cizilir(a) && !gizliAglar.has(a) && soluk(a)))) {
            hatalar.push(`${ad}: eklenen "${id}" levhada çizilmiyor (sistemi kapalı, öbür yanda ya da yalnız listesinde yok)`);
          }
        }
        const adaylar = yayinda.filter((y) => y.tur !== 'grup' && !quizDisi.has(y.id))
          .map((y) => ({ kimlik: y.id, tur: y.tur, aglar: kapsanan(y).filter(cizilen), kendi: (y.model?.aglar ?? []).some(cizilen) }))
          .filter((a) => a.aglar.length > 0);
        const etiketlenebilir = new Set(etiketlenecekler(adaylar, l.yapilar ? new Set(l.yapilar) : null).map((a) => a.kimlik));
        for (const id of l.yapilar ?? []) {
          const y = kayit.get(id);
          if (!y) hatalar.push(`${ad}: "${id}" kaydı yok`);
          else if (!y.ad) hatalar.push(`${ad}: "${id}" kaydının adı yayında değil (sorulamaz)`);
          else if (y.tur === 'grup' || y.agsiz || quizDisi.has(id)) hatalar.push(`${ad}: "${id}" sorulmaz (grup, ağsız ya da quiz dışı)`);
          else if (!kapsanan(y).some(cizilir)) hatalar.push(`${ad}: "${id}" bu sahnede çizilmiyor`);
          else if (!kapsanan(y).some(cizilen)) hatalar.push(`${ad}: "${id}" levhada çizilmiyor (gizlenen, soluk ya da süzülen yapılarda)`);
          else if (!etiketlenebilir.has(id)) hatalar.push(`${ad}: "${id}" levhada ayrı etiketlenmez (kapsadığı yapılar etiketlenir)`);
        }
      }
    }
  }

  // 15. Atlas kartları
  {
    const atlas = Array.isArray(dosya.atlasKartlari?.kartlar) ? dosya.atlasKartlari.kartlar : [];
    const ad = `site/veri/${AYAR.atlasKartlari}`;
    const esleme = existsSync(path.join(kok, ATLAS_ESLEME))
      ? csvOku(readFileSync(path.join(kok, ATLAS_ESLEME), 'utf8')).filter((s) => s.islem === 'al')
      : [];
    const eslemeden = new Map(esleme.map((s) => [s.yapi_id, s.atlas_kimlik]));
    const gorulen = new Set();
    // Kas simülatöründen gelen hafıza kancası ve kaynak farkı notları kas kartının parçasıdır;
    // kas kartı atlas kartıyla birlikte gösterilir (223. karar), bu yüzden ikinci metin sayılmaz.
    const KAS_KARTI_BOLUMLERI = new Set(['kanca', 'farklar']);
    const metinli = new Map(kartlar.map((k) => [k.id, KART_BOLUMLERI.some((b) => !KAS_KARTI_BOLUMLERI.has(b) && (k[b]?.tr ?? k[b]?.en ?? '').trim())]));
    for (const k of atlas) {
      if (gorulen.has(k.id)) hatalar.push(`${ad}: "${k.id}" kaydı yineleniyor`);
      gorulen.add(k.id);
      if (!kayit.has(k.id)) hatalar.push(`${ad}: "${k.id}" için yapı kaydı yok`);
      if (eslemeden.get(k.id) !== k.atlas) hatalar.push(`${ad}: "${k.id}" eşleme tablosunda "${k.atlas}" kartına bağlı değil; dosya node veri-hatti/atlas-kartlari.mjs ile üretilir`);
      if (metinli.get(k.id)) hatalar.push(`${ad}: "${k.id}" yapısının atlas kartı var; kartlar.json'da ikinci bir kart metni yazılmaz`);
      if (k.dogrulandi === true && !k.kaynak?.length) hatalar.push(`${ad}: "${k.id}" onaylı ama kaynak yazılmamış`);
    }
    for (const s of esleme) if (!gorulen.has(s.yapi_id)) hatalar.push(`${ATLAS_ESLEME}: "${s.atlas_kimlik}" kartı (${s.yapi_id}) atlas kart dosyasında yok`);
  }

  // 15b. İngilizce kart ekleri
  {
    const enAd = `site/veri/${AYAR.kartlarEn}`;
    /** @type {Record<string, Record<string, string>>} */
    const kartlarEnMap = dosya.kartlarEn?.kartlar ?? {};
    const metinliIdler = new Set();
    for (const k of kartlar) {
      const gerekenBolumler = KART_BOLUMLERI.filter((b) => (k[b]?.tr ?? '').trim());
      if (!gerekenBolumler.length) continue;
      metinliIdler.add(k.id);
      const enKart = kartlarEnMap[k.id];
      if (!enKart) {
        hatalar.push(`${enAd}: "${k.id}" kartı için İngilizce çeviri yok`);
        continue;
      }
      for (const b of gerekenBolumler) {
        if (!String(enKart[b] ?? '').trim()) hatalar.push(`${enAd}: "${k.id}.${b}" boş veya eksik`);
      }
      for (const b of Object.keys(enKart)) {
        if (!gerekenBolumler.includes(/** @type {any} */ (b))) hatalar.push(`${enAd}: "${k.id}.${b}" Türkçe kartta yok`);
      }
    }
    for (const id of Object.keys(kartlarEnMap)) {
      if (!metinliIdler.has(id)) hatalar.push(`${enAd}: "${id}" için metinli Türkçe kart yok`);
    }

    const atlasEnAd = `site/veri/${AYAR.atlasKartlariEn}`;
    const atlas = Array.isArray(dosya.atlasKartlari?.kartlar) ? dosya.atlasKartlari.kartlar : [];
    /** @type {Record<string, { kisaca?: string, bolumler?: string[], ekler?: string[] }>} */
    const atlasEnMap = dosya.atlasKartlariEn?.kartlar ?? {};
    const atlasIdler = new Set();
    for (const a of atlas) {
      atlasIdler.add(a.id);
      const enAtlas = atlasEnMap[a.id];
      if (!enAtlas) {
        hatalar.push(`${atlasEnAd}: "${a.id}" atlas kartı için İngilizce çeviri yok`);
        continue;
      }
      if (Boolean(a.kisaca?.tr?.trim()) !== Boolean(enAtlas.kisaca?.trim())) {
        hatalar.push(`${atlasEnAd}: "${a.id}" kisaca alanı Türkçe kartla eşleşmiyor`);
      }
      if ((enAtlas.bolumler?.length ?? -1) !== (a.bolumler?.length ?? 0)) {
        hatalar.push(`${atlasEnAd}: "${a.id}" bolumler uzunluğu Türkçe kartla eşleşmiyor`);
      } else if (enAtlas.bolumler?.some((m) => !String(m ?? '').trim())) {
        hatalar.push(`${atlasEnAd}: "${a.id}" bolumler içinde boş madde var`);
      }
      if ((enAtlas.ekler?.length ?? 0) !== (a.ekler?.length ?? 0)) {
        hatalar.push(`${atlasEnAd}: "${a.id}" ekler uzunluğu Türkçe kartla eşleşmiyor`);
      } else if (enAtlas.ekler?.some((m) => !String(m ?? '').trim())) {
        hatalar.push(`${atlasEnAd}: "${a.id}" ekler içinde boş madde var`);
      }
    }
    for (const id of Object.keys(atlasEnMap)) {
      if (!atlasIdler.has(id)) hatalar.push(`${atlasEnAd}: "${id}" için atlas kartı yok`);
    }
  }

  // 16. Görüntüleme setleri (6. faz)
  /** @type {{ set: number, etiket: number, bayt: number }} */
  let goruntuOzeti = { set: 0, etiket: 0, bayt: 0 };
  {
    const ad = `site/veri/${AYAR.goruntu.veri}`;
    const setler = Array.isArray(dosya.goruntuleme?.setler) ? [...dosya.goruntuleme.setler] : [];
    const taban = path.join(kok, 'site', AYAR.goruntu.taban);
    let toplam = 0;
    const kullanilan = new Set();
    // Kaydı kendi klasöründe duran setler (ticari olmayan lisanslılar; LISANSLAR.md)
    const goruntuSemasi = oku('sema/goruntuleme.schema.json');
    const ekSemasi = { ...goruntuSemasi, ...goruntuSemasi.$defs.ekSet };
    for (const ek of dosya.goruntuleme?.ekSetler ?? []) {
      const yol = path.join(taban, ek);
      kullanilan.add(ek);
      if (!existsSync(yol)) {
        hatalar.push(`${ad}: ek set dosyası yok: ${ek}`);
        continue;
      }
      const ekDosya = JSON.parse(readFileSync(yol, 'utf8'));
      for (const h of semaDogrula(ekSemasi, ekDosya)) hatalar.push(`site/${AYAR.goruntu.taban}${ek}: ${h}`);
      if (ekDosya.set) {
        if (`${ekDosya.set.ad}/set.json` !== ek) hatalar.push(`site/${AYAR.goruntu.taban}${ek}: set adı klasörle aynı değil`);
        setler.push(ekDosya.set);
      }
    }
    for (const s of setler) {
      const [nx, ny, nz] = s.boyut ?? [];
      const blok = s.dosyalar?.blok ?? 0;
      const bloklar = s.dosyalar?.bloklar ?? [];
      if (blok && bloklar.length !== Math.ceil(nz / blok)) hatalar.push(`${ad}: ${s.ad} ${bloklar.length} blok, ${nz} kesitten beklenen ${Math.ceil(nz / blok)}`);
      bloklar.forEach((/** @type {{ dosya: string, bayt: number }} */ d, /** @type {number} */ i) => {
        const yol = path.join(taban, d.dosya);
        kullanilan.add(d.dosya);
        if (!existsSync(yol)) {
          hatalar.push(`${ad}: ${s.ad} blok dosyası yok: ${d.dosya}`);
          return;
        }
        const bayt = statSync(yol).size;
        toplam += bayt;
        if (bayt !== d.bayt) hatalar.push(`${ad}: ${s.ad} ${d.dosya} boyutu ${d.bayt}, dosya ${bayt} bayt; dosya veri-hatti/goruntu-hazirla.py ile üretilir`);
        if (bayt > GORUNTU_DOSYA_SINIRI) hatalar.push(`${d.dosya}: ${bayt} bayt; tek dosya sınırı ${GORUNTU_DOSYA_SINIRI}`);
        const n = gunzipSync(readFileSync(yol)).length;
        const kesit = Math.min(nz, (i + 1) * blok) - i * blok;
        if (n !== 2 * kesit * nx * ny) hatalar.push(`${d.dosya}: ${n} bayt, ${kesit} kesitten beklenen ${2 * kesit * nx * ny}`);
      });
      // Gerçek kesit setinin fotoğrafları ve ek füzyon görüntüleri: her düzlemde hacmin dilim sayısı kadar, toplam boyu kayıttaki gibi
      for (const resim of [s.foto, ...(s.ekGoruntuler ?? [])].filter(Boolean)) {
        let resimBayt = 0;
        for (const [harf, dilim] of /** @type {[string, number][]} */ ([['a', nz], ['k', ny], ['s', nx]])) {
          for (let n = 0; n < dilim; n++) {
            const f = `${resim.klasor}/${harf}/${String(n).padStart(4, '0')}.${resim.bicim}`;
            kullanilan.add(f);
            const yol = path.join(taban, f);
            if (!existsSync(yol)) {
              hatalar.push(`${ad}: ${s.ad} görüntü yok: ${f}`);
              continue;
            }
            const bayt = statSync(yol).size;
            resimBayt += bayt;
            if (bayt > GORUNTU_DOSYA_SINIRI) hatalar.push(`${f}: ${bayt} bayt; tek dosya sınırı ${GORUNTU_DOSYA_SINIRI}`);
          }
        }
        toplam += resimBayt;
        if (resimBayt !== resim.bayt) hatalar.push(`${ad}: ${s.ad} ${resim.klasor} boyu ${resim.bayt}, dosyalar ${resimBayt} bayt`);
      }
      const nolar = new Set();
      for (const e of s.etiketler ?? []) {
        if (nolar.has(e.no)) hatalar.push(`${ad}: ${s.ad} etiket ${e.no} yineleniyor`);
        nolar.add(e.no);
        for (const y of [e.yapi, ...(e.ekYapilar ?? []), ...(e.yer ? [e.yer] : [])]) if (!kayit.has(y)) hatalar.push(`${ad}: ${s.ad} "${e.sinif}" için yapı kaydı yok: ${y}`);
        const [x, yy, z] = e.merkez ?? [];
        if (!(x < nx && yy < ny && z < nz)) hatalar.push(`${ad}: ${s.ad} "${e.sinif}" merkezi hacmin dışında`);
      }
    }
    if (toplam > GORUNTU_TOPLAM_SINIRI) hatalar.push(`Görüntüleme dosyaları toplam ${toplam} bayt; sınır ${GORUNTU_TOPLAM_SINIRI}`);
    if (existsSync(taban)) {
      for (const f of dosyaListesi(taban)) if (!kullanilan.has(f)) hatalar.push(`site/${AYAR.goruntu.taban}${f}: hiçbir sette kullanılmıyor`);
    }
    goruntuOzeti = { set: setler.length, etiket: setler.reduce((/** @type {number} */ t, /** @type {any} */ s) => t + (s.etiketler?.length ?? 0), 0), bayt: toplam };
  }

  // 10. Boyut bütçesi
  const ilk = ilkYukleme();
  for (const h of ilk.hatalar) hatalar.push(`İlk açılış hesabı: ${h}`);
  if (ilk.toplam > ILK_YUKLEME_SINIRI) {
    hatalar.push(`İlk açılışta inen toplam ${ilk.toplam} bayt; sınır ${ILK_YUKLEME_SINIRI} bayt (5 MB)`);
  }
  for (const [dosyaYolu, bayt] of Object.entries(modelBoyutlari)) {
    if (bayt > MODEL_DOSYASI_SINIRI) uyarilar.push(`${dosyaYolu} ${bayt} bayt; bütçe önerisi ${MODEL_DOSYASI_SINIRI} bayt (10 MB)`);
  }

  const birlesik = yapilariBirlestir(yapilar, dosya.adlar, kartlar);
  const modelli = yapilar.filter((y) => y.model);
  return {
    hatalar,
    uyarilar,
    ozet: {
      goruntu: goruntuOzeti,
      kayit: yapilar.length,
      yapi: modelli.length,
      grup: yapilar.length - modelli.length,
      ag: agSahibi.size,
      denetlenmis: yapilar.filter((y) => y.denetlendi === true).length,
      denetlenmemis: yapilar.filter((y) => y.ta2 != null && y.denetlendi !== true).length,
      kurulmus: yapilar.filter((y) => y.ta2 == null && adSahibi.get(y.id)?.kalip).length,
      adsiz,
      adYayinda: birlesik.filter((y) => y.adYayinda).length,
      trAd: adlar.filter((a) => a.tr).length,
      trOnayli: adlar.filter((a) => a.dogrulandi === true).length,
      kalip: kaliplar.length,
      kalipOnayli: kaliplar.filter((k) => k.dogrulandi === true).length,
      kart: kartlar.length,
      kartOnayli: kartlar.filter((k) => k.dogrulandi === true).length,
      kasKarti: kasKartlari.length,
      kasKartiSiniri: Object.keys(kartSinirleri).length,
      kasKartiSinirBagli: Object.values(kartSinirleri).filter((s) => s.yapi).length,
      modelBoyutlari,
      ilkYukleme: ilk.toplam,
      yapismaAlani: alanlar.length,
      yapismaTuru: Object.fromEntries(['origo', 'insersiyo', 'tutunma', 'belirsiz'].map((tur) => [tur, alanlar.filter((a) => a.tur === tur).length])),
      isaret: isaretler.length,
      isaretDenetlenmis: isaretler.filter((i) => i.denetlendi === true).length,
      isaretNoktasi: isaretler.reduce((n, i) => n + (i.noktalar?.length ?? 0), 0),
      isaretKemigi: new Set(isaretler.map((i) => i.kemik)).size,
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { hatalar, uyarilar, ozet } = tumDenetimler();
  const adsiz = /** @type {string[]} */ (ozet.adsiz);
  console.log(`Kayıt: ${ozet.kayit} (${ozet.yapi} yapı, ${ozet.grup} grup), ağ: ${ozet.ag}`);
  console.log(`Latince ve İngilizce ad: FIPAT'la denetlenmiş ${ozet.denetlenmis}, denetlenmemiş ${ozet.denetlenmemis}, kalıpla kurulmuş ${ozet.kurulmus} (kalıp: ${ozet.kalipOnayli} / ${ozet.kalip} onaylı); adı yayında ${ozet.adYayinda}`);
  console.log(`Türkçe ad: ${ozet.trAd} taslak ya da onaylı, ${ozet.trOnayli} onaylı; kart: ${ozet.kart}, onaylı ${ozet.kartOnayli}`);
  if (adsiz.length) console.log(`Adı olmayan yapı (bağlam olarak çizilir): ${adsiz.length}${process.argv.includes('--liste') ? `\n  ${adsiz.join(', ')}` : ' (liste için --liste)'}`);
  for (const [dosya, bayt] of Object.entries(/** @type {Record<string, number>} */ (ozet.modelBoyutlari))) {
    console.log(`${dosya}: ${(bayt / 1e6).toFixed(2)} MB`);
  }
  console.log(`Kas yapışma alanı: ${ozet.yapismaAlani} (${Object.entries(/** @type {Record<string, number>} */ (ozet.yapismaTuru)).map(([tur, n]) => `${tur} ${n}`).join(', ')})`);
  console.log(`Kemik işareti: ${ozet.isaret} (FIPAT'la denetlenmiş ${ozet.isaretDenetlenmis}), ${ozet.isaretKemigi} kemikte ${ozet.isaretNoktasi} nokta`);
  console.log(`Kas kartı: ${ozet.kasKarti}; andıkları sinir ${ozet.kasKartiSiniri} (bizdeki kayda bağlı ${ozet.kasKartiSinirBagli})`);
  const go = /** @type {{ set: number, etiket: number, bayt: number }} */ (ozet.goruntu);
  console.log(`Görüntüleme: ${go.set} set, ${go.etiket} etiket, hacim dosyaları ${(go.bayt / 1e6).toFixed(2)} MB (isteğe bağlı iner)`);
  console.log(`İlk açılışta inen toplam (sıkıştırılmamış): ${(Number(ozet.ilkYukleme) / 1e6).toFixed(2)} MB; sınır ${(ILK_YUKLEME_SINIRI / 1e6).toFixed(0)} MB`);
  for (const u of uyarilar) console.log(`uyarı: ${u}`);
  for (const h of hatalar) console.error(`HATA: ${h}`);
  console.log(hatalar.length ? `\n${hatalar.length} hata.` : '\nVeri geçerli.');
  process.exit(hatalar.length ? 1 : 0);
}
