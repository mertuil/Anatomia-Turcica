// @ts-check
// Kas kartlarını sahibinin kas simülatöründeki onaylı kayıtlardan üretir
// (belgeler/KARARLAR.md, 158 ve 169; VERI-HATTI.md, "Kas kartları").
//
// Kullanım (depo kökünde):  node veri-hatti/kas-kartlari.mjs [--rapor]
//   --rapor   Dosya yazmaz, yalnız özeti ve uyarıları gösterir
//
// Girdi:
//   ham/kas-simulator/kaslar.js, sinirler.js, terimler.js
//        Sahibinin kas simülatörünün verisi (mertuil/mertocak.com, araclar/kaslar/veri/; o depo
//        yalnız okunur). Sürümü ve özetleri veri-hatti/KAYNAK-SURUM.md dosyasındadır. Korumalı
//        içeriktir; ham hâliyle depoya girmez.
//   veri-hatti/kurallar/kas-karti.json   Elle eşlemeler ve gerekçeler (aşağıda)
//   site/veri/yapilar.json               Kayıtlar
//   site/veri/kartlar.json               Var olan kartlar: kas bilgisi taşımayanlara dokunulmaz
// Çıktı:
//   veri-hatti/esleme/kas-karti-esleme.csv   Simülatörün her kası ve kasların andığı her sinir
//                                            için bir satır: bizdeki kayıt ve eşlemenin yolu
//   site/veri/kartlar.json                   Kas kartları, kas terimleri ve sinir tablosu
//
// Yalnız onaylı (dogrulandi: true) kayıtlar alınır. Her kasın origo, insersiyo, sinir, hareket,
// klinik ve kaynak bilgisi metni değiştirilmeden taşınır (158. karar); simülatörün oyun alanları
// (setler, bulmaca, kurallar, yanılgılar ve benzerleri) alınmaz. Değerlerdeki "not" alanı kartta
// "aciklama" adını alır, çünkü kart düzeyindeki "not" yayınlanmayan düzenleme notudur. Boş metin
// yazılmaz. Klinik not kartın "klinik" bölümüne Türkçe metin olarak geçer. Kartın hangi simülatör
// kaydından geldiği eşleme tablosunda yazar; karta düzenleme notu eklenmez. Hareket kayıtlarının
// eklem, hareket ve rol kodlarının adları ile kasların andığı sinirlerin adları da simülatörden
// gelir ve kart dosyasında ayrı tablolarda durur (kasTerimleri, sinirler).
//
// Kasın eşlemesi (yontem sütunu):
//   ayni-kimlik  Simülatördeki kimlik, bizdeki bir kas kaydının kimliğiyle aynı
//   ad           Latince ad, bizdeki bir kaydın Latince adıyla aynı sözcüklerden oluşur
//                ("musculus" ve "musculi" sayılmaz; sıra ve büyük harf önemsizdir)
//   esanlam      Latince ad, bizdeki bir kaydın TA2 eş anlamlısıyla aynı sözcüklerden oluşur
//   elle         Kural dosyasında yazılı
//   kaydi-yok    Bizde karşılığı olan kayıt yok; kart açılmaz
// Sinirin eşlemesi aynı yolla, simülatördeki tam Latince adla (tam) yapılır. Eşlenen sinir kartta
// bizdeki kaydın bağlantısı olur; eşlenemeyen simülatördeki adıyla yazılır.
//
// Kural dosyası:
//   kas     Simülatördeki kas kimliği -> bizdeki kimlik (kendiliğinden eşlenemeyenler)
//   sinir   Simülatördeki sinir kimliği -> bizdeki kimlik
//   not     Simülatördeki kimlik -> eşleme tablosuna yazılan gerekçe
//   enLatinceGizli  Simülatördeki kas kimliği -> ["origo:0", "insersiyo:1", ...]: parantezler
//           atıldıktan sonra da Türkçe sözcük taşıyan Latince yer adları. Simülatörde düzeltilene
//           kadar İngilizce arayüzde gösterilmez (kartta "enLatinceYok"; KARARLAR.md, 198 ve 209).
//           Kural yalnız konum taşır, yer adının metni simülatördedir.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { csvYaz, hamKlasoru } from './ortak.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const KAS_KARTI_TABLOSU = 'veri-hatti/esleme/kas-karti-esleme.csv';
export const KART_DOSYASI = 'site/veri/kartlar.json';
const KURAL_DOSYASI = 'veri-hatti/kurallar/kas-karti.json';
const YAPI_DOSYASI = 'site/veri/yapilar.json';
/** ham/ altında simülatör dosyalarının klasörü */
export const SIMULATOR_KLASORU = 'kas-simulator';
const SIMULATOR_DOSYALARI = ['kaslar.js', 'sinirler.js', 'terimler.js'];
const BASLIKLAR = ['tur', 'simulator_id', 'yapi_id', 'yontem', 'ta2', 'yapi_la', 'not'];
/** Kas adları karşılaştırılırken sayılmayan sözcükler */
const KAS_GENEL = new Set(['musculus', 'musculi']);
/** Bu betiğin yazdığı kart alanları */
const KART_ALANLARI = new Set(['id', 'kas', 'klinik', 'kanca', 'farklar', 'kaynak', 'dogrulandi']);
/** Kas kartı alabilen kayıt türleri */
const KAS_TURLERI = new Set(['kas', 'grup', 'kas-bolumu']);
const VARSAYILAN_HAKLAR = 'Tüm hakları saklıdır (LISANSLAR.md, 1. bölüm).';

/**
 * @typedef {{ tur: string, simulator_id: string, yapi_id: string, yontem: string, ta2: string, yapi_la: string, not: string }} EslemeSatiri
 * @typedef {{ kas?: Record<string, string>, sinir?: Record<string, string>, not?: Record<string, string>,
 *             enLatinceGizli?: Record<string, string[]> }} Kurallar
 * @typedef {{ kaslar: any[], sinirler: any[], terimler: any }} SimulatorVerisi
 */

/**
 * Simülatörün veri dosyalarını okur. Dosyalar tarayıcı betiğidir ve verilerini window.KAS_VERI
 * altına yazar; burada ayrı bir bağlamda çalıştırılırlar ve Node'un modüllerine erişemezler.
 * @param {string} klasor
 * @returns {SimulatorVerisi}
 */
export function simulatorOku(klasor) {
  /** @type {any} */
  const window = {};
  for (const ad of SIMULATOR_DOSYALARI) {
    vm.runInNewContext(readFileSync(path.join(klasor, ad), 'utf8'), { window }, { filename: ad, timeout: 2000 });
  }
  // Başka bağlamda kurulan nesneler bu bağlamın nesnelerine çevrilir
  const v = JSON.parse(JSON.stringify(window.KAS_VERI ?? {}));
  return { kaslar: v.kaslar ?? [], sinirler: v.sinirler ?? [], terimler: v.terimler ?? {} };
}

/**
 * Adı, karşılaştırma için sıralı sözcük dizisine çevirir: küçük harf, aksansız, parantezsiz.
 * @param {unknown} ad
 * @param {Set<string>} [genel] Sayılmayan sözcükler
 */
export function sozcukler(ad, genel = new Set()) {
  return String(ad ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/gu, '')
    .replace(/[()]/gu, ' ')
    .split(/\s+/u)
    .filter((w) => w && !genel.has(w))
    .sort()
    .join(' ');
}

/**
 * Uygun kayıtların Latince adlarından ve eş anlamlılarından bir dizin kurar.
 * @param {any[]} yapilar
 * @param {(y: any) => boolean} uygun
 * @param {Set<string>} [genel]
 * @returns {Map<string, { id: string, yol: 'ad' | 'esanlam' }[]>}
 */
function adDizini(yapilar, uygun, genel) {
  /** @type {Map<string, { id: string, yol: 'ad' | 'esanlam' }[]>} */
  const dizin = new Map();
  const ekle = (/** @type {string} */ ad, /** @type {string} */ id, /** @type {'ad' | 'esanlam'} */ yol) => {
    const anahtar = sozcukler(ad, genel);
    if (!anahtar) return;
    const liste = dizin.get(anahtar) ?? [];
    if (!liste.some((x) => x.id === id)) liste.push({ id, yol });
    dizin.set(anahtar, liste);
  };
  for (const y of yapilar) {
    if (!uygun(y)) continue;
    if (y.ad?.la) ekle(y.ad.la, y.id, 'ad');
    for (const es of y.esanlam?.la ?? []) ekle(es, y.id, 'esanlam');
  }
  return dizin;
}

/** @param {unknown} s */
const dolu = (s) => typeof s === 'string' && s.trim() !== '';

/**
 * Bir kod tablosundan (eklemler, hareketler, roller) yalnız kullanılan kodları kaynaktaki sırayla alır.
 * @param {Record<string, any>} tablo
 * @param {Set<string>} kodlar
 * @param {string} ad
 * @param {string[]} hatalar
 */
function kodTablosu(tablo, kodlar, ad, hatalar) {
  /** @type {Record<string, { tr?: string, en?: string }>} */
  const sonuc = {};
  for (const [kod, etiket] of Object.entries(tablo ?? {})) {
    if (!kodlar.has(kod)) continue;
    /** @type {{ tr?: string, en?: string }} */
    const iki = {};
    if (dolu(etiket?.tr)) iki.tr = etiket.tr;
    if (dolu(etiket?.en)) iki.en = etiket.en;
    sonuc[kod] = iki;
  }
  for (const kod of kodlar) if (!(kod in sonuc)) hatalar.push(`terimler.js: ${ad} tablosunda "${kod}" kodunun adı yok`);
  return sonuc;
}

/**
 * Kartları, tabloları ve eşleme tablosunu üretir.
 * @param {SimulatorVerisi} sim
 * @param {any[]} yapilar yapilar.json kayıtları
 * @param {Kurallar} kurallar
 * @param {any} mevcut Var olan kart dosyası (kartlar.json)
 */
export function kasKartlariUret(sim, yapilar, kurallar, mevcut) {
  /** @type {string[]} */
  const hatalar = [];
  /** @type {string[]} */
  const uyarilar = [];
  /** @type {EslemeSatiri[]} */
  const satirlar = [];
  const kayit = new Map(yapilar.map((y) => [y.id, y]));
  const sira = new Map(yapilar.map((y, i) => [y.id, i]));
  const kasKaydi = (/** @type {any} */ y) => !!y && y.sistem === 'kas' && KAS_TURLERI.has(y.tur);
  const kasDizini = adDizini(yapilar, kasKaydi, KAS_GENEL);
  const sinirDizini = adDizini(yapilar, (y) => y.sistem === 'sinir');
  const kullanilanKural = new Set();

  /**
   * @param {string} tur
   * @param {string} simId
   * @param {Record<string, string> | undefined} elleTablo
   * @param {string} ad Karşılaştırılan Latince ad
   * @param {Map<string, { id: string, yol: 'ad' | 'esanlam' }[]>} dizin
   * @param {(y: any) => boolean} uygun
   * @param {Set<string>} [genel]
   * @returns {{ id: string, yontem: string }}
   */
  const esle = (tur, simId, elleTablo, ad, dizin, uygun, genel) => {
    if (elleTablo && Object.hasOwn(elleTablo, simId)) {
      kullanilanKural.add(`${tur}:${simId}`);
      const hedef = elleTablo[simId];
      if (!uygun(kayit.get(hedef))) hatalar.push(`${KURAL_DOSYASI}: ${tur}["${simId}"] -> "${hedef}" uygun bir kayıt değil`);
      return { id: hedef, yontem: 'elle' };
    }
    if (tur === 'kas' && uygun(kayit.get(simId))) return { id: simId, yontem: 'ayni-kimlik' };
    const aday = dizin.get(sozcukler(ad, genel)) ?? [];
    if (aday.length === 1) return { id: aday[0].id, yontem: aday[0].yol };
    if (aday.length > 1) hatalar.push(`${simId}: birden çok kayıtla eşleşiyor (${aday.map((a) => a.id).join(', ')}); kural dosyasına yazılmalı`);
    return { id: '', yontem: 'kaydi-yok' };
  };

  /**
   * @param {string} tur
   * @param {string} simId
   * @param {{ id: string, yontem: string }} e
   */
  const satirEkle = (tur, simId, e) => {
    const y = e.id ? kayit.get(e.id) : null;
    const not = kurallar.not?.[simId] ?? '';
    if (not) kullanilanKural.add(`not:${simId}`);
    satirlar.push({ tur, simulator_id: simId, yapi_id: e.id, yontem: e.yontem, ta2: y?.ta2 == null ? '' : String(y.ta2), yapi_la: y?.ad?.la ?? '', not });
  };

  // Kaslar
  const onayli = sim.kaslar.filter((k) => k.dogrulandi === true);
  for (const k of sim.kaslar) if (k.dogrulandi !== true) uyarilar.push(`${k.id}: simülatörde onaylı değil; alınmadı`);
  /** @type {Map<string, any>} */
  const kartlar = new Map();
  /** @type {Set<string>} */
  const anilanSinirler = new Set();
  const kodlar = { eklemler: new Set(), hareketler: new Set(), roller: new Set() };
  for (const k of onayli) {
    const e = esle('kas', k.id, kurallar.kas, k.ad?.la, kasDizini, kasKaydi, KAS_GENEL);
    satirEkle('kas', k.id, e);
    if (!e.id) continue;
    const hedef = kayit.get(e.id);
    // Eşleme tuttuğu hâlde Latince adlar ayrışıyorsa gözden geçirilmeli
    const adlar = [hedef?.ad?.la, ...(hedef?.esanlam?.la ?? [])].map((a) => sozcukler(a, KAS_GENEL));
    if (e.yontem === 'ayni-kimlik' && !adlar.includes(sozcukler(k.ad?.la, KAS_GENEL))) {
      uyarilar.push(`${k.id}: kimlik aynı, Latince adlar farklı ("${k.ad?.la}" / "${hedef?.ad?.la}")`);
    }
    if (kartlar.has(e.id)) {
      hatalar.push(`${e.id}: simülatörde iki kas aynı kayda düşüyor (${kartlar.get(e.id).simulatorId}, ${k.id})`);
      continue;
    }
    for (const alan of ['origo', 'insersiyo', 'sinir', 'hareket']) {
      if (!Array.isArray(k[alan]) || !k[alan].length) hatalar.push(`${k.id}: ${alan} boş`);
    }
    if (!Array.isArray(k.kaynak) || !k.kaynak.length) hatalar.push(`${k.id}: kaynak yok`);

    const gizli = new Set(kurallar.enLatinceGizli?.[k.id] ?? []);
    if (kurallar.enLatinceGizli?.[k.id]) kullanilanKural.add(`enLatinceGizli:${k.id}`);
    // Kuraldaki konumların hepsi kullanılmalı (yer sayısı değişirse kural gözden geçirilir).
    const yer = (/** @type {string} */ alan) => (/** @type {any} */ y, /** @type {number} */ i) => {
      /** @type {Record<string, string | boolean>} */
      const o = { la: y.la };
      if (dolu(y.en)) o.en = y.en;
      if (dolu(y.kemik)) o.kemik = y.kemik;
      if (dolu(y.not)) o.aciklama = y.not;
      if (gizli.has(`${alan}:${i}`)) {
        o.enLatinceYok = true;
        gizli.delete(`${alan}:${i}`);
      }
      if (!dolu(y.la)) hatalar.push(`${k.id}: Latince yazımı boş bir yapışma yeri var`);
      return o;
    };
    const kas = {
      origo: (k.origo ?? []).map(yer('origo')),
      insersiyo: (k.insersiyo ?? []).map(yer('insersiyo')),
      sinir: (k.sinir ?? []).map((/** @type {any} */ s) => {
        anilanSinirler.add(s.id);
        /** @type {Record<string, string>} */
        const o = { id: s.id };
        if (dolu(s.kok)) o.kok = s.kok;
        if (dolu(s.not)) o.aciklama = s.not;
        return o;
      }),
      hareket: (k.hareket ?? []).map((/** @type {any} */ h) => {
        kodlar.eklemler.add(h.eklem);
        kodlar.hareketler.add(h.hareket);
        kodlar.roller.add(h.rol);
        /** @type {Record<string, string>} */
        const o = { eklem: h.eklem, hareket: h.hareket, rol: h.rol };
        if (dolu(h.not)) o.aciklama = h.not;
        return o;
      }),
    };
    /** @type {Record<string, unknown>} */
    const kart = { id: e.id, kas };
    for (const konum of gizli) hatalar.push(`${k.id}: kural dosyasındaki enLatinceGizli konumu "${konum}" kasın yerlerinde yok`);
    if (dolu(k.klinik)) kart.klinik = { tr: k.klinik };
    // Hafıza kancası ve kaynak farkı notları (46 c, 209. karar): yalnız Türkçe, İngilizce arayüzde görünmez.
    if (dolu(k.kanca)) kart.kanca = { tr: k.kanca };
    if (dolu(k.farklar)) kart.farklar = { tr: k.farklar };
    kart.kaynak = (k.kaynak ?? []).map((/** @type {any} */ x) => (dolu(x.sayfa) ? { eser: x.eser, sayfa: x.sayfa } : { eser: x.eser }));
    kart.dogrulandi = true;
    kartlar.set(e.id, Object.assign(kart, { simulatorId: k.id }));
  }

  // Sinirler: yalnız kasların andıkları, kaynaktaki sırayla
  /** @type {Record<string, { tam: string, en?: string, yapi?: string }>} */
  const sinirler = {};
  const simSinirleri = new Map(sim.sinirler.map((s) => [s.id, s]));
  for (const id of anilanSinirler) if (!simSinirleri.has(id)) hatalar.push(`sinirler.js: "${id}" yok (bir kas anıyor)`);
  for (const s of sim.sinirler) {
    if (!anilanSinirler.has(s.id)) continue;
    if (s.dogrulandi !== true) uyarilar.push(`sinirler.js: ${s.id} onaylı değil`);
    const e = esle('sinir', s.id, kurallar.sinir, s.tam, sinirDizini, (y) => !!y && y.sistem === 'sinir');
    satirEkle('sinir', s.id, e);
    /** @type {{ tam: string, en?: string, yapi?: string }} */
    const o = { tam: s.tam };
    if (dolu(s.en)) o.en = s.en;
    if (e.id) o.yapi = e.id;
    if (!dolu(s.tam)) hatalar.push(`sinirler.js: ${s.id} tam adı boş`);
    sinirler[s.id] = o;
  }

  const kasTerimleri = {
    roller: kodTablosu(sim.terimler.roller, kodlar.roller, 'roller', hatalar),
    eklemler: kodTablosu(sim.terimler.eklemler, kodlar.eklemler, 'eklemler', hatalar),
    hareketler: kodTablosu(sim.terimler.hareketler, kodlar.hareketler, 'hareketler', hatalar),
  };

  // Var olan kartlarla birleştirme: kas bilgisi taşımayan kartlar olduğu gibi kalır. Bir kasın
  // kaydında elle yazılmış bir kart varsa betik onu ezmez, durur.
  /** @type {any[]} */
  const sonuc = [];
  for (const k of mevcut?.kartlar ?? []) {
    const yeni = kartlar.get(k.id);
    if (yeni) {
      const fazla = Object.keys(k).filter((a) => !KART_ALANLARI.has(a));
      if (!k.kas || fazla.length) hatalar.push(`${KART_DOSYASI}: "${k.id}" kartı elle yazılmış alanlar taşıyor (${fazla.join(', ') || 'kas bilgisi yok'}); betik bu kartı ezmez`);
      continue;
    }
    if (k.kas) {
      uyarilar.push(`${k.id}: kas kartı simülatörde artık karşılığı olmadığı için çıkarıldı`);
      continue;
    }
    sonuc.push(k);
  }
  for (const k of kartlar.values()) {
    const { simulatorId: _s, ...kart } = k;
    sonuc.push(kart);
  }
  sonuc.sort((a, b) => (sira.get(a.id) ?? Infinity) - (sira.get(b.id) ?? Infinity));

  for (const anahtar of [...Object.keys(kurallar.kas ?? {}).map((s) => `kas:${s}`), ...Object.keys(kurallar.sinir ?? {}).map((s) => `sinir:${s}`), ...Object.keys(kurallar.not ?? {}).map((s) => `not:${s}`), ...Object.keys(kurallar.enLatinceGizli ?? {}).map((s) => `enLatinceGizli:${s}`)]) {
    if (!kullanilanKural.has(anahtar)) uyarilar.push(`Kural kullanılmadı: ${anahtar}`);
  }

  const dosya = { surum: 2, haklar: mevcut?.haklar ?? VARSAYILAN_HAKLAR, kasTerimleri, sinirler, kartlar: sonuc };
  return { dosya, metin: kartDosyasiMetni(dosya), tablo: csvYaz(BASLIKLAR, satirlar), satirlar, hatalar, uyarilar };
}

/**
 * Kart dosyasının metni: tablolarda ve kart listesinde her kayıt bir satırda.
 * @param {{ surum: number, haklar: string, kasTerimleri?: Record<string, unknown>, sinirler?: Record<string, unknown>, kartlar: unknown[] }} dosya
 */
export function kartDosyasiMetni(dosya) {
  const nesne = (/** @type {Record<string, unknown>} */ o) => {
    const girdiler = Object.entries(o);
    return girdiler.length ? `{\n${girdiler.map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n  }` : '{}';
  };
  const parcalar = [`  "surum": ${dosya.surum}`, `  "haklar": ${JSON.stringify(dosya.haklar)}`];
  if (dosya.kasTerimleri) parcalar.push(`  "kasTerimleri": ${nesne(dosya.kasTerimleri)}`);
  if (dosya.sinirler) parcalar.push(`  "sinirler": ${nesne(dosya.sinirler)}`);
  const kartlar = dosya.kartlar.map((k) => `    ${JSON.stringify(k)}`).join(',\n');
  parcalar.push(dosya.kartlar.length ? `  "kartlar": [\n${kartlar}\n  ]` : '  "kartlar": []');
  return `{\n${parcalar.join(',\n')}\n}\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ham = hamKlasoru();
  const klasor = ham ? path.join(ham, SIMULATOR_KLASORU) : null;
  if (!klasor || !SIMULATOR_DOSYALARI.every((d) => existsSync(path.join(klasor, d)))) {
    console.error(`Simülatör dosyaları bulunamadı (ham/${SIMULATOR_KLASORU}/: ${SIMULATOR_DOSYALARI.join(', ')}). Nasıl indirildikleri VERI-HATTI.md'de.`);
    process.exit(2);
  }
  const oku = (/** @type {string} */ yol) => JSON.parse(readFileSync(path.join(kok, yol), 'utf8'));
  const { dosya, metin, tablo, satirlar, hatalar, uyarilar } = kasKartlariUret(simulatorOku(klasor), oku(YAPI_DOSYASI).yapilar, oku(KURAL_DOSYASI), oku(KART_DOSYASI));
  for (const u of uyarilar) console.log(`UYARI: ${u}`);
  for (const h of hatalar) console.error(`HATA: ${h}`);
  if (hatalar.length) process.exit(1);
  const say = (/** @type {string} */ tur) => {
    const t = satirlar.filter((s) => s.tur === tur);
    const yollar = [...new Set(t.map((s) => s.yontem))].map((y) => `${y} ${t.filter((s) => s.yontem === y).length}`).join(', ');
    return `${t.length} (${yollar})`;
  };
  console.log(`Kaslar: ${say('kas')}; sinirler: ${say('sinir')}`);
  console.log(`${KART_DOSYASI}: ${dosya.kartlar.length} kart (kas bilgili ${dosya.kartlar.filter((k) => k.kas).length}); ${Buffer.byteLength(metin)} bayt`);
  if (process.argv.includes('--rapor')) process.exit(0);
  writeFileSync(path.join(kok, KAS_KARTI_TABLOSU), tablo);
  writeFileSync(path.join(kok, KART_DOSYASI), metin);
}
