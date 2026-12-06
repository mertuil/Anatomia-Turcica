// @ts-check
// Veri denetimi: yapı dosyasını şemaya ve öbür dosyalara karşı sınar.
//
// Kullanım (depo kökünde):  npm run dogrula      ya da      node veri-hatti/dogrula.mjs
// Hata varsa çıkış kodu 1'dir. Her veri değişikliğinden sonra çalıştırılır.
//
// Denetlenenler:
//  1. site/veri/yapilar.json ve sema/ornek/yapilar.ornek.json şemaya uyuyor mu
//  2. Kimlikler tekil mi; "ust" bağlantıları var mı, döngü yok mu
//  3. Ağ adları kurala uyuyor mu (femur_sag, femur_sol, sternum) ve tekil mi
//  4. TA2 kimliği olan kayıtların Latince ve İngilizce adı terim tablosuyla
//     (veri-hatti/terimler/ta2-fipat.csv) aynı mı
//  5. Onaylı kayıtlarda üç dilde ad var mı
//  6. Model dosyalarındaki her ağın bir yapı kaydı, her yapı kaydının modelde
//     karşılığı var mı (hafif ve ayrıntılı dosyada ayrı ayrı)
//  7. Eşleme tablosundaki her yapının kaydı var mı
//  8. Sayfanın ayarları (site/js/ayar.js) dosyalarla uyuşuyor mu: model listesi,
//     model boyutları, quiz dışında tutulan yapılar
//  9. Boyut bütçesi: ilk açılışta inen toplam 5 MB'ı geçiyor mu (hata);
//     tek bir model dosyası 10 MB'ı geçiyor mu (uyarı; bkz. belgeler/YAYIN.md)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { AYAR, modelDosyaAdi } from '../site/js/ayar.js';
import { csvOku, glbJson } from './ortak.mjs';
import { semaDogrula } from './sema-dogrula.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const oku = (/** @type {string} */ yol) => JSON.parse(readFileSync(path.join(kok, yol), 'utf8'));

export const MODEL_DUZEYLERI = [...AYAR.duzeyler];

/** İlk açılışta inen toplam veri sınırı (bayt): belgeler/ILK-DILIM.md kabul ölçütü. */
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
 * İlk açılışta inen dosyaların sıkıştırılmamış toplam boyutu. site/ altındaki
 * her dosya sayılır; yalnız ilk açılışta yüklenmeyen model düzeyleri (ayrıntılı
 * model) dışarıda kalır. Sunucu metin dosyalarını sıkıştırarak gönderdiği için
 * gerçekte inen veri bundan azdır; ölçü bilerek sıkı tutulmuştur.
 * @returns {{ toplam: number, dosyalar: { ad: string, bayt: number }[] }}
 */
export function ilkYukleme() {
  const sonradan = new Set();
  for (const ad of Object.keys(AYAR.modelBoyutu)) {
    for (const duzey of AYAR.duzeyler) {
      if (duzey !== AYAR.ilkDuzey) sonradan.add(`modeller/${modelDosyaAdi(ad, duzey)}`);
    }
  }
  const site = path.join(kok, 'site');
  const dosyalar = dosyaListesi(site)
    .filter((ad) => !sonradan.has(ad))
    .map((ad) => ({ ad, bayt: statSync(path.join(site, ad)).size }));
  return { toplam: dosyalar.reduce((t, d) => t + d.bayt, 0), dosyalar };
}

/**
 * Bir GLB'deki yapı ağlarının adlarını döndürür (ek bilgisinde yapı kimliği olan düğümler).
 * @param {string} yol
 * @returns {Map<string, { yapi: string, taraf: string }>}
 */
export function glbAglari(yol) {
  const g = glbJson(readFileSync(yol));
  const aglar = new Map();
  for (const d of g.nodes ?? []) {
    if (d.extras?.yapi) aglar.set(d.name, { yapi: d.extras.yapi, taraf: d.extras.taraf });
  }
  return aglar;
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

  const sema = oku('sema/yapilar.schema.json');
  for (const h of semaDogrula(sema, oku('sema/ornek/yapilar.ornek.json'))) hatalar.push(`örnek dosya: ${h}`);

  const dosya = oku('site/veri/yapilar.json');
  const semaHatalari = semaDogrula(sema, dosya);
  for (const h of semaHatalari) hatalar.push(`yapilar.json: ${h}`);
  /** @type {any[]} */
  const yapilar = Array.isArray(dosya.yapilar) ? dosya.yapilar : [];

  // Kimlikler ve üst bağlantıları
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

  // Ağ adları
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

  // TA2 terim tablosu
  const terimYolu = path.join(kok, 'veri-hatti/terimler/ta2-fipat.csv');
  const terimler = new Map(csvOku(readFileSync(terimYolu, 'utf8')).map((t) => [Number(t.ta2), t]));
  const ta2Sahibi = new Map();
  for (const y of yapilar) {
    if (y.ta2 == null) continue;
    if (ta2Sahibi.has(y.ta2)) hatalar.push(`${y.id}: TA2 ${y.ta2} başka bir kayıtta da var (${ta2Sahibi.get(y.ta2)})`);
    ta2Sahibi.set(y.ta2, y.id);
    const t = terimler.get(y.ta2);
    if (!t) {
      hatalar.push(`${y.id}: TA2 ${y.ta2} terim tablosunda yok; önce FIPAT belgesinden tabloya eklenmeli`);
      continue;
    }
    if (y.ad.la !== t.la) hatalar.push(`${y.id}: ad.la "${y.ad.la}", TA2 ${y.ta2} terimi "${t.la}"`);
    if (y.ad.en !== undefined && y.ad.en !== t.en) uyarilar.push(`${y.id}: ad.en "${y.ad.en}", TA2 ${y.ta2} İngilizcesi "${t.en}"`);
  }

  // Onaylı kayıtlar
  for (const y of yapilar) {
    if (y.dogrulandi !== true) continue;
    for (const dil of ['la', 'tr', 'en']) {
      if (!String(y.ad?.[dil] ?? '').trim()) hatalar.push(`${y.id}: onaylı kayıtta ad.${dil} boş`);
    }
  }

  // Model dosyaları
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
      }
    }
  }

  // Eşleme tablosu
  const eslemeYolu = path.join(kok, 'veri-hatti/esleme/iskelet-esleme.csv');
  if (existsSync(eslemeYolu)) {
    for (const s of csvOku(readFileSync(eslemeYolu, 'utf8'))) {
      if (s.islem === 'disarida') continue;
      const y = kayit.get(s.yapi_id);
      if (!y) hatalar.push(`eşleme tablosu: "${s.z_anatomy_adi}" için "${s.yapi_id}" kaydı yok`);
      else if (!y.model) hatalar.push(`eşleme tablosu: "${s.yapi_id}" kaydında model yok`);
    }
  }

  // Sayfanın ayarları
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
  if (!MODEL_DUZEYLERI.includes(AYAR.ilkDuzey)) hatalar.push(`site/js/ayar.js: ilkDuzey "${AYAR.ilkDuzey}" düzeyler arasında yok`);
  for (const id of AYAR.quizDisi) {
    if (!kayit.get(id)?.model) hatalar.push(`site/js/ayar.js: quizDisi içindeki "${id}" için modelli kayıt yok`);
  }

  // Boyut bütçesi
  const ilk = ilkYukleme();
  if (ilk.toplam > ILK_YUKLEME_SINIRI) {
    hatalar.push(`İlk açılışta inen toplam ${ilk.toplam} bayt; sınır ${ILK_YUKLEME_SINIRI} bayt (5 MB)`);
  }
  for (const [dosyaYolu, bayt] of Object.entries(modelBoyutlari)) {
    if (bayt > MODEL_DOSYASI_SINIRI) uyarilar.push(`${dosyaYolu} ${bayt} bayt; bütçe önerisi ${MODEL_DOSYASI_SINIRI} bayt (10 MB)`);
  }

  const modelli = yapilar.filter((y) => y.model);
  return {
    hatalar,
    uyarilar,
    ozet: {
      kayit: yapilar.length,
      yapi: modelli.length,
      grup: yapilar.length - modelli.length,
      ag: agSahibi.size,
      onayli: yapilar.filter((y) => y.dogrulandi === true).length,
      onayliKart: yapilar.filter((y) => y.kart?.dogrulandi === true).length,
      tekilTa2Yok: modelli.filter((y) => y.ta2 == null).map((y) => y.id),
      modelBoyutlari,
      ilkYukleme: ilk.toplam,
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { hatalar, uyarilar, ozet } = tumDenetimler();
  const tekilYok = /** @type {string[]} */ (ozet.tekilTa2Yok);
  console.log(`Kayıt: ${ozet.kayit} (${ozet.yapi} yapı, ${ozet.grup} grup), ağ: ${ozet.ag}`);
  console.log(`Onaylı kayıt: ${ozet.onayli}; onaylı kart: ${ozet.onayliKart}`);
  console.log(`TA2'de tekil terimi olmayan yapı: ${tekilYok.length}${process.argv.includes('--liste') ? `\n  ${tekilYok.join(', ')}` : ' (liste için --liste)'}`);
  for (const [dosya, bayt] of Object.entries(/** @type {Record<string, number>} */ (ozet.modelBoyutlari))) {
    console.log(`${dosya}: ${(bayt / 1e6).toFixed(2)} MB`);
  }
  console.log(`İlk açılışta inen toplam (sıkıştırılmamış): ${(Number(ozet.ilkYukleme) / 1e6).toFixed(2)} MB; sınır ${(ILK_YUKLEME_SINIRI / 1e6).toFixed(0)} MB`);
  for (const u of uyarilar) console.log(`uyarı: ${u}`);
  for (const h of hatalar) console.error(`HATA: ${h}`);
  console.log(hatalar.length ? `\n${hatalar.length} hata.` : '\nVeri geçerli.');
  process.exit(hatalar.length ? 1 : 0);
}
