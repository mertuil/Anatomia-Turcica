// @ts-check
// Türkiye sınavlarına dönük 5 şıklı (A–E) çoktan seçmeli soru üretimi ve sınav
// turu mantığı (KARARLAR.md, 507): yalnız onaylı veriden (kas kartları, kemik
// işaretleri, eklem hareket açıklıkları) deterministik sorular türetir; metin ya da
// bilgi uydurmaz. DOM'a dokunmaz; sinama/sinav.test.mjs içinde sınanır.

import { isaretAdi } from './isaret.js';
import { klinikOzetle, yapiAdi } from './veri.js';

/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./veri.js').Kart} Kart
 * @typedef {import('./veri.js').KartTablolari} KartTablolari
 * @typedef {import('./isaret.js').IsaretDizini} IsaretDizini
 * @typedef {import('./isaret.js').Isaret} Isaret
 * @typedef {'tr' | 'en'} ArayuzDili
 * @typedef {'tumu' | 'ust-ekstremite' | 'alt-ekstremite' | 'bas-govde'} SinavBolgesi
 * @typedef {'karma' | 'sinir' | 'hareket' | 'yapisma' | 'isaret'} SinavKonusu
 * @typedef {'calisma' | 'deneme'} SinavBicimi
 * @typedef {'sinir' | 'hareket' | 'yapisma' | 'isaret'} SoruKonusu
 * @typedef {'ust-ekstremite' | 'alt-ekstremite' | 'bas-govde'} SoruBolgesi
 * @typedef {{
 *   id: string,
 *   konu: SoruKonusu,
 *   bolge: SoruBolgesi,
 *   olumsuz: boolean,
 *   kok: string,
 *   vurgu: string,
 *   secenekler: string[],
 *   dogruIndeks: number,
 *   yapiId: string,
 *   aciklama: string,
 *   kanca?: string,
 *   klinik?: string,
 *   kaynak?: string,
 * }} SinavSorusu
 * @typedef {{ eklemler: { id: string, dogrulandi?: boolean, hareketler: { hareket: string, aci: number, aralik?: string, not?: { tr?: string, en?: string }, kaynak?: { eser: string, sayfa?: string } }[] }[] }} HareketDosyasi
 * @typedef {{ surum: 1, bicim: SinavBicimi, bolge: SinavBolgesi, konu: SinavKonusu, dil: ArayuzDili, sorular: SinavSorusu[], secimler: (number | null)[], sira: number, bitti: boolean, basla: number }} SinavTuru
 */

export const SINAV_HARFLERI = Object.freeze(['A', 'B', 'C', 'D', 'E']);
export const SINAV_SECENEK_SAYISI = 5;
export const SINAV_DOGRU_PUANI = 10;
export const SINAV_BOLGELERI = Object.freeze(/** @type {const} */ (['tumu', 'ust-ekstremite', 'alt-ekstremite', 'bas-govde']));
export const SINAV_KONULARI = Object.freeze(/** @type {const} */ (['karma', 'sinir', 'hareket', 'yapisma', 'isaret']));
export const SINAV_BICIMLERI = Object.freeze(/** @type {const} */ (['calisma', 'deneme']));
export const SINAV_SAYILARI = Object.freeze([10, 20]);

const HAREKET_BOLGESI = Object.freeze(/** @type {Record<string, SoruBolgesi>} */ ({
  omuz: 'ust-ekstremite',
  dirsek: 'ust-ekstremite',
  'on-kol': 'ust-ekstremite',
  'el-bilegi': 'ust-ekstremite',
  kalca: 'alt-ekstremite',
  diz: 'alt-ekstremite',
  'ayak-bilegi': 'alt-ekstremite',
}));

const HAREKET_YAPISI = Object.freeze(/** @type {Record<string, string>} */ ({
  omuz: 'articulatio_glenohumeralis',
  dirsek: 'articulatio_cubiti',
  'on-kol': 'articulatio_radioulnaris_distalis',
  'el-bilegi': 'articulatio_radiocarpea',
  kalca: 'articulatio_coxae',
  diz: 'articulatio_genus',
  'ayak-bilegi': 'articulatio_talocruralis',
}));

const ACI_HAVUZU = Object.freeze([10, 15, 20, 30, 35, 40, 45, 60, 75, 85, 90, 110, 120, 135, 150, 165, 180]);

const SINIR_UST = Object.freeze(/** @type {Record<string, string>} */ ({
  n_interosseus_antebrachii_anterior: 'n_medianus',
  n_medianus_r_recurrens: 'n_medianus',
  n_ulnaris_r_profundus: 'n_ulnaris',
  n_ulnaris_r_superficialis: 'n_ulnaris',
  n_radialis_r_profundus: 'n_radialis',
  n_interosseus_antebrachii_posterior: 'n_radialis_r_profundus',
  n_obturatorius_r_anterior: 'n_obturatorius',
  n_obturatorius_r_posterior: 'n_obturatorius',
  n_tibialis: 'n_ischiadicus_pars_tibialis',
  n_fibularis_profundus: 'n_ischiadicus_pars_fibularis',
  n_fibularis_superficialis: 'n_ischiadicus_pars_fibularis',
  n_plantaris_medialis: 'n_tibialis',
  n_plantaris_lateralis: 'n_tibialis',
  n_plantaris_lateralis_r_profundus: 'n_plantaris_lateralis',
  n_plantaris_lateralis_r_superficialis: 'n_plantaris_lateralis',
}));

const SINIR_ALTLARI = (() => {
  /** @type {Map<string, string[]>} */
  const m = new Map();
  for (const [alt, ust] of Object.entries(SINIR_UST)) {
    const l = m.get(ust);
    if (l) l.push(alt);
    else m.set(ust, [alt]);
  }
  return m;
})();

const EKLEM_AILESI = Object.freeze(/** @type {Record<string, string>} */ ({
  omuz: 'omuz-kusagi',
  skapula: 'omuz-kusagi',
  klavikula: 'omuz-kusagi',
  dirsek: 'dirsek-onkol',
  'on-kol': 'dirsek-onkol',
  'el-bilegi': 'el-bilegi-el',
  el: 'el-bilegi-el',
  'parmak-kmk': 'el-bilegi-el',
  'parmak-mkp': 'el-bilegi-el',
  'parmak-pip': 'el-bilegi-el',
  'parmak-dip': 'el-bilegi-el',
  'basparmak-kmk': 'el-bilegi-el',
  'basparmak-mkp': 'el-bilegi-el',
  'basparmak-ip': 'el-bilegi-el',
  kalca: 'kalca-pelvis',
  pelvis: 'kalca-pelvis',
  diz: 'diz',
  'ayak-bilegi': 'ayak-bilegi-ayak',
  ayak: 'ayak-bilegi-ayak',
  'ayak-parmak-mtp': 'ayak-bilegi-ayak',
  'ayak-parmak-pip': 'ayak-bilegi-ayak',
  'ayak-parmak-ip': 'ayak-bilegi-ayak',
  'halluks-mtp': 'ayak-bilegi-ayak',
  'halluks-ip': 'ayak-bilegi-ayak',
}));

const EXEMPLAR_SERI_KEMIK = new Set([
  'vertebra_c5', 'vertebra_c6', 'vertebra_t1', 'vertebra_t6', 'vertebra_t11', 'vertebra_l3',
  'costa_1', 'costa_2', 'costa_6',
  'os_metacarpi_3', 'os_metatarsi_1', 'os_metatarsi_2', 'os_metatarsi_5',
  'phalanx_proximalis_manus_3', 'phalanx_distalis_manus_3',
  'phalanx_proximalis_pedis_3', 'phalanx_distalis_pedis_3',
]);

const ALLOWED_SERI_ISARET = new Set([
  'tuberculum_caroticum',
  'tuberculum_musculi_scaleni_anterioris',
  'sulcus_arteriae_subclaviae',
  'sulcus_venae_subclaviae',
  'tuberositas_musculi_serrati_anterioris',
  'processus_styloideus_ossis_tertii_metacarpi',
  'tuberositas_ossis_primi_metatarsi',
  'tuberositas_ossis_quinti_metatarsi',
]);

/**
 * Diziyi yinelemesiz karıştırır (Fisher–Yates).
 * @template T
 * @param {readonly T[]} dizi
 * @param {() => number} rastgele
 * @returns {T[]}
 */
export function karistir(dizi, rastgele) {
  const a = [...dizi];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rastgele() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Tohumlu sözde rastgele sayı üreteci (mulberry32).
 * @param {number} tohum
 * @returns {() => number}
 */
export function tohumlu(tohum) {
  let t = tohum >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** @param {string} metin */
function sade(metin) {
  return metin
    .replace(/[İIı]/g, 'i')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** @param {string} metin */
function basBuyuk(metin) {
  const t = metin.trim();
  return t ? t[0].toUpperCase() + t.slice(1) : '';
}

/** @param {string | undefined} bolge @returns {SoruBolgesi} */
export function bolgeGrubu(bolge) {
  if (bolge === 'ust-ekstremite') return 'ust-ekstremite';
  if (bolge === 'alt-ekstremite') return 'alt-ekstremite';
  return 'bas-govde';
}

/** @param {Yapi} yapi @param {ArayuzDili} dil */
function adAl(yapi, dil) {
  return yapiAdi(yapi, dil === 'en' ? 'en' : 'la');
}

/** @param {Yapi} yapi @param {ArayuzDili} dil */
function aciklamaAdi(yapi, dil) {
  const ana = adAl(yapi, dil);
  if (dil === 'tr' && yapi.trOnayli && yapi.ad.tr && sade(yapi.ad.tr) !== sade(ana)) {
    return `${ana} (${yapi.ad.tr})`;
  }
  return ana;
}

/** @param {Kart | undefined} kart @param {ArayuzDili} dil @returns {{ kanca?: string, klinik?: string, kaynak?: string }} */
function kartEkleri(kart, dil) {
  if (!kart || kart.dogrulandi !== true) return {};
  const kanca = dil === 'tr' ? kart.kanca?.tr?.trim() : undefined;
  const hamKlinik = (dil === 'en' ? kart.klinik?.en : kart.klinik?.tr)?.trim();
  const klinik = klinikOzetle(hamKlinik);
  const sayfaEtiketi = dil === 'en' ? 'p.' : 's.';
  const kaynak = (kart.kaynak ?? [])
    .map((k) => (k.sayfa ? `${k.eser}, ${sayfaEtiketi} ${k.sayfa}` : k.eser))
    .join(' · ') || undefined;
  return { ...(kanca ? { kanca } : {}), ...(klinik ? { klinik } : {}), ...(kaynak ? { kaynak } : {}) };
}

/** @param {{ eser: string, sayfa?: string } | undefined} k @param {ArayuzDili} dil */
function tekKaynak(k, dil) {
  if (!k) return undefined;
  const sayfaEtiketi = dil === 'en' ? 'p.' : 's.';
  return k.sayfa ? `${k.eser}, ${sayfaEtiketi} ${k.sayfa}` : k.eser;
}

/** @param {string | undefined} aciklama */
function duyusalSinirMi(aciklama) {
  return Boolean(aciklama && /^propriyoseptif/i.test(aciklama.trim()));
}

/** @param {{ aciklama?: string } | undefined} s */
function degiskenSinirMi(s) {
  return Boolean(s?.aciklama && /değişken|bazen|seyrek|ek dal|bildirilmiştir|bu siniri de sayar|dual|variable|sometimes/i.test(s.aciklama));
}

/**
 * Bir sinir kimliğinin gövde–dal hiyerarşisindeki ilişkili tüm kimliklerini döndürür.
 * @param {string} sinirId
 * @returns {Set<string>}
 */
function iliskiliSinirIdleri(sinirId) {
  const sonuc = new Set([sinirId]);
  let cur = sinirId;
  while (SINIR_UST[cur] && !sonuc.has(SINIR_UST[cur])) {
    cur = SINIR_UST[cur];
    sonuc.add(cur);
  }
  const kuyruk = [sinirId];
  while (kuyruk.length) {
    const u = /** @type {string} */ (kuyruk.pop());
    for (const alt of SINIR_ALTLARI.get(u) ?? []) {
      if (!sonuc.has(alt)) {
        sonuc.add(alt);
        kuyruk.push(alt);
      }
    }
  }
  return sonuc;
}

/** @param {string} eklem */
function eklemAilesi(eklem) {
  return EKLEM_AILESI[eklem] ?? eklem;
}

/** @param {string} metin */
function tutunmaTabani(metin) {
  return sade(metin.replace(/\([^)]*\)/g, '').replace(/[,:;].*$/, ''));
}

/**
 * Kemik işaretinin adı, ait olduğu kemiğin adını veya ayırt edici kökünü içeriyorsa
 * "hangi kemik üzerindedir?" kökünü kendi cevabını ele verdiği için eler.
 * @param {string} isaretMetni
 * @param {string} kemikAdi
 * @param {string} kemikId
 */
function kendiniEleVerenIsaret(isaretMetni, kemikAdi, kemikId) {
  const temizIsaret = sade(isaretMetni);
  const temizKemik = sade(kemikAdi.replace(/\([^)]*\)/g, ''));
  if (!temizIsaret || !temizKemik) return false;
  const genel = new Set([
    'os', 'ossa', 'bone', 'bones', 'vertebra', 'costa', 'rib', 'phalanx',
    'proximalis', 'proximal', 'distalis', 'distal', 'media', 'middle',
    'manus', 'hand', 'pedis', 'foot', 'cervicalis', 'cervical', 'thoracica', 'thoracic', 'lumbalis', 'lumbar',
    'primus', 'first', 'secundus', 'second', 'tertius', 'third', 'quartus', 'fourth', 'quintus', 'fifth',
    'right', 'left', 'sag', 'sol', 'girdle', 'arch',
  ]);
  /** @type {Record<string, string[]>} */
  const duzensizKokler = {
    femur: ['femor'],
    talus: ['talar', 'tali'],
    ilium: ['iliac', 'ilii'],
    ischium: ['ischi'],
    pubis: ['pubic', 'pubis'],
    os_metatarsi_1: ['primi metatarsi', 'first metatarsal'],
    os_metatarsi_5: ['quinti metatarsi', 'fifth metatarsal'],
    os_metacarpi_3: ['tertii metacarpi', 'third metacarpal'],
    os_coxae: ['coxae', 'hip bone'],
    os_sacrum: ['sacr'],
    os_coccygis: ['coccyg'],
  };
  for (const r of duzensizKokler[kemikId] ?? []) {
    if (temizIsaret.includes(r)) return true;
  }
  const sozcukler = temizKemik.split(/[\s-]+/).filter((w) => w.length >= 4 && !genel.has(w));
  for (const w of sozcukler) {
    const kok = w.slice(0, Math.max(4, w.length - 2));
    if (temizIsaret.includes(w) || temizIsaret.includes(kok)) return true;
  }
  return false;
}

/**
 * 2C eklem hareket açıklığı sorularında koşul gerektiren ölçümleri klinik olarak açık sorar.
 * @param {string} eklemId
 * @param {string} hareketId
 * @param {string} eklemAd
 * @param {string} hareketAd
 * @param {ArayuzDili} dil
 */
function romSoruKoku(eklemId, hareketId, eklemAd, hareketAd, dil) {
  const anahtar = `${eklemId}:${hareketId}`;
  if (dil === 'en') {
    if (anahtar === 'omuz:fleksiyon' || anahtar === 'omuz:abduksiyon') {
      return `Isolated to the glenohumeral joint (excluding scapulothoracic motion), approximately how many degrees is the range of ${hareketAd}?`;
    }
    if (anahtar === 'dirsek:fleksiyon') {
      return `Measured from full extension at the ${eklemAd}, approximately how many degrees is the total range of ${hareketAd}–extension?`;
    }
    if (anahtar === 'on-kol:pronasyon') {
      return `Between full supination and full pronation at the forearm, approximately how many degrees is the total pronation–supination arc?`;
    }
    if (anahtar === 'kalca:dis-rotasyon') {
      return `With the hip in extension, approximately how many degrees is the range of ${hareketAd} at the ${eklemAd}?`;
    }
    if (anahtar === 'diz:fleksiyon') {
      return `With the hip in extension, approximately how many degrees is the active range of ${hareketAd} at the ${eklemAd}?`;
    }
    if (anahtar === 'ayak-bilegi:dorsifleksiyon') {
      return `With the knee extended (taut calcaneal tendon), approximately how many degrees is the range of ${hareketAd} at the ${eklemAd}?`;
    }
    return `In the neutral anatomical frame, approximately how many degrees is the range of ${hareketAd} at the ${eklemAd}?`;
  }
  if (anahtar === 'omuz:fleksiyon' || anahtar === 'omuz:abduksiyon') {
    return `Skapulotorasik katkı hariç yalnızca glenohumeral eklemde ${hareketAd} hareketinin yaklaşık açıklığı kaç derecedir?`;
  }
  if (anahtar === 'dirsek:fleksiyon') {
    return `Tam ekstansiyondan ölçülerek ${eklemAd} düzeyinde toplam ${hareketAd}–ekstansiyon yayı yaklaşık kaç derecedir?`;
  }
  if (anahtar === 'on-kol:pronasyon') {
    return `Tam supinasyondan ölçülerek ön kolda toplam pronasyon–supinasyon yayı yaklaşık kaç derecedir?`;
  }
  if (anahtar === 'kalca:dis-rotasyon') {
    return `Kalça ekstansiyondayken ${eklemAd} düzeyinde ${hareketAd} hareketinin yaklaşık açıklığı kaç derecedir?`;
  }
  if (anahtar === 'diz:fleksiyon') {
    return `Kalça ekstansiyondayken ${eklemAd} düzeyinde aktif ${hareketAd} hareketinin yaklaşık açıklığı kaç derecedir?`;
  }
  if (anahtar === 'ayak-bilegi:dorsifleksiyon') {
    return `Diz düzken (kalkaneal tendon gerginken) ${eklemAd} düzeyinde ${hareketAd} hareketinin yaklaşık açıklığı kaç derecedir?`;
  }
  return `Normal anatomik değerlendirmede ${eklemAd} düzeyinde ${hareketAd} hareketinin yaklaşık açıklığı kaç derecedir?`;
}

/**
 * Verilen doğru şık ve 4 çeldiriciyi karıştırarak 5 şıklı dizi kurar.
 * @param {string} dogru
 * @param {string[]} celdiriciler
 * @param {() => number} rastgele
 * @returns {{ secenekler: string[], dogruIndeks: number } | null}
 */
function besSikKur(dogru, celdiriciler, rastgele) {
  const gorulen = new Set([sade(dogru)]);
  /** @type {string[]} */
  const temiz = [];
  for (const c of celdiriciler) {
    const k = sade(c);
    if (!k || gorulen.has(k)) continue;
    gorulen.add(k);
    temiz.push(c.trim());
    if (temiz.length === SINAV_SECENEK_SAYISI - 1) break;
  }
  if (temiz.length < SINAV_SECENEK_SAYISI - 1) return null;
  const karisik = karistir([dogru.trim(), ...temiz], rastgele);
  const dogruIndeks = karisik.findIndex((x) => sade(x) === sade(dogru));
  if (dogruIndeks < 0) return null;
  return { secenekler: karisik, dogruIndeks };
}

/**
 * Onaylı platform verisinden TUS / DUS / komite biçiminde 5 şıklı soru havuzu kurar.
 * @param {{
 *   yapilar: Yapi[],
 *   tablolar: KartTablolari | null,
 *   isaretDizini: IsaretDizini | null,
 *   hareketDosyasi: HareketDosyasi | null,
 *   dil: ArayuzDili,
 *   taslak?: boolean,
 *   rastgele?: () => number,
 * }} girdi
 * @returns {SinavSorusu[]}
 */
export function sinavHavuzuKur({ yapilar, tablolar, isaretDizini, hareketDosyasi, dil, taslak = false, rastgele = Math.random }) {
  /** @type {SinavSorusu[]} */
  const sorular = [];
  const kimlikten = new Map(yapilar.map((y) => [y.id, y]));
  const sinirTablosu = tablolar?.sinirler ?? {};
  const terimler = tablolar?.kasTerimleri;
  const dilKodu = dil === 'en' ? 'en' : 'tr';

  /** @param {string} id */
  const sinirAdi = (id) => {
    const s = sinirTablosu[id];
    if (!s) return id;
    return basBuyuk(dil === 'en' ? (s.en ?? s.tam) : s.tam);
  };

  // Uygun kaslar: adı yayında (taslakta hepsi), kas bilgisi var ve kartı onaylı (taslakta hepsi)
  const kasKayitlari = yapilar.filter((y) => y.kart?.kas && (taslak || (y.adYayinda && y.kart.dogrulandi === true)));

  // ---------------------------------------------------------------------------
  // 1. SİNİR SORULARI (1A olumlu motor sinir, 1B olumsuz kas, 1C kök düzeyi)
  // ---------------------------------------------------------------------------
  const motorSinirHavuzu = new Map(); // bolge -> Set<sinirId>
  const tumMotorSinirler = new Set();
  const sinirKasHaritasi = new Map(); // sinirId -> Map<bolge, Yapi[]>
  const kokHavuzu = new Map(); // bolge -> Set<string>
  const tumKokler = new Set();

  for (const y of kasKayitlari) {
    const kas = y.kart?.kas;
    if (!kas) continue;
    const bolge = bolgeGrubu(y.bolge);
    const motorlar = kas.sinir.filter((s) => !duyusalSinirMi(s.aciklama));
    const tekSabitMotor = new Set(motorlar.map((m) => m.id)).size === 1;
    for (const s of motorlar) {
      if (!sinirTablosu[s.id]) continue;
      if (!motorSinirHavuzu.has(bolge)) motorSinirHavuzu.set(bolge, new Set());
      motorSinirHavuzu.get(bolge).add(s.id);
      tumMotorSinirler.add(s.id);
      if (!sinirKasHaritasi.has(s.id)) sinirKasHaritasi.set(s.id, new Map());
      if (tekSabitMotor && !degiskenSinirMi(s)) {
        const bm = sinirKasHaritasi.get(s.id);
        if (!bm.has(bolge)) bm.set(bolge, []);
        bm.get(bolge).push(y);
      }
    }
    const kokHazir = motorlar.length > 0 && motorlar.every((s) => {
      const k = (s.kok ?? '').trim();
      return Boolean(k) && !k.startsWith('CN');
    });
    const kokler = kokHazir ? [...new Set(motorlar.map((s) => (s.kok ?? '').trim()))] : [];
    if (kokler.length === 1) {
      if (!kokHavuzu.has(bolge)) kokHavuzu.set(bolge, new Set());
      kokHavuzu.get(bolge).add(kokler[0]);
      tumKokler.add(kokler[0]);
    }
  }

  for (const y of kasKayitlari) {
    const kas = y.kart?.kas;
    if (!kas) continue;
    const bolge = bolgeGrubu(y.bolge);
    const tumMotorlar = kas.sinir.filter((s) => !duyusalSinirMi(s.aciklama));
    const tabloTam = tumMotorlar.length > 0 && tumMotorlar.every((s) => Boolean(sinirTablosu[s.id]));
    const motorlar = tabloTam ? tumMotorlar : [];
    const tumSinirIdleri = new Set();
    for (const s of kas.sinir) {
      for (const rel of iliskiliSinirIdleri(s.id)) tumSinirIdleri.add(rel);
    }
    const benzersizMotor = [...new Set(motorlar.map((s) => s.id))];
    const degiskenMotor = motorlar.some((s) => degiskenSinirMi(s));
    const ek = kartEkleri(y.kart, dil);
    const kasAdi = adAl(y, dil);

    // 1A: Tek ve sabit motor sinirli kas → siniri sor
    if (benzersizMotor.length === 1 && !degiskenMotor) {
      const dogruId = benzersizMotor[0];
      const dogruMetin = sinirAdi(dogruId);
      const bolgeAday = karistir([...(motorSinirHavuzu.get(bolge) ?? [])], rastgele);
      const digerAday = karistir([...tumMotorSinirler], rastgele);
      const celdiriciMetinler = [...bolgeAday, ...digerAday]
        .filter((sid) => !tumSinirIdleri.has(sid))
        .map((sid) => sinirAdi(sid));
      const sik = besSikKur(dogruMetin, celdiriciMetinler, rastgele);
      if (sik) {
        const kokNot = motorlar[0].kok ? ` (${motorlar[0].kok})` : '';
        sorular.push({
          id: `sinir-motor:${y.id}`,
          konu: 'sinir',
          bolge,
          olumsuz: false,
          kok: dil === 'en'
            ? `Which nerve provides the motor innervation of ${kasAdi}?`
            : `Aşağıdaki sinirlerden hangisi ${kasAdi} için motor innervasyonu sağlar?`,
          vurgu: '',
          ...sik,
          yapiId: y.id,
          aciklama: dil === 'en'
            ? `${aciklamaAdi(y, dil)} is innervated by ${dogruMetin}${kokNot}.`
            : `${aciklamaAdi(y, dil)}, ${dogruMetin}${kokNot} tarafından innerve edilir.`,
          ...ek,
        });
      }
    }

    // 1C: Tüm motor girişleri geçerli spinal köklü ve tek kök aralığına oturan kas → kök düzeyini sor
    const kokHazir = motorlar.length > 0 && motorlar.every((s) => {
      const k = (s.kok ?? '').trim();
      return Boolean(k) && !k.startsWith('CN');
    });
    const kokler = kokHazir ? [...new Set(motorlar.map((s) => (s.kok ?? '').trim()))] : [];
    if (kokler.length === 1) {
      const dogruKok = kokler[0];
      const adayKokler = [
        ...karistir([...(kokHavuzu.get(bolge) ?? [])], rastgele),
        ...karistir([...tumKokler], rastgele),
      ].filter((k) => sade(k) !== sade(dogruKok));
      const sik = besSikKur(dogruKok, adayKokler, rastgele);
      if (sik) {
        sorular.push({
          id: `sinir-kok:${y.id}`,
          konu: 'sinir',
          bolge,
          olumsuz: false,
          kok: dil === 'en'
            ? `What are the predominant spinal root levels supplying ${kasAdi}?`
            : `${kasAdi} için motor innervasyonun başlıca spinal segment (kök) düzeyi aşağıdakilerden hangisidir?`,
          vurgu: '',
          ...sik,
          yapiId: y.id,
          aciklama: dil === 'en'
            ? `Spinal segments for ${aciklamaAdi(y, dil)}: ${dogruKok} (via ${benzersizMotor.map(sinirAdi).join(', ')}).`
            : `${aciklamaAdi(y, dil)} innervasyon düzeyi: ${dogruKok} (${benzersizMotor.map(sinirAdi).join(', ')}).`,
          ...ek,
        });
      }
    }
  }

  // 1B: Olumsuz sinir sorusu ("Aşağıdaki kaslardan hangisi <Sinir> tarafından uyarılmaz?")
  for (const [sinirId, bolgeHaritasi] of sinirKasHaritasi) {
    const sinirAilesi = iliskiliSinirIdleri(sinirId);
    for (const [bolge, liste] of bolgeHaritasi) {
      if (liste.length < 4) continue;
      const uyaranlar = karistir(liste, rastgele).slice(0, 4);
      const uyarmayanAday = karistir(
        kasKayitlari.filter((k) => bolgeGrubu(k.bolge) === bolge && !k.kart?.kas?.sinir.some((s) => sinirAilesi.has(s.id))),
        rastgele,
      )[0];
      if (!uyarmayanAday) continue;
      const dogruMetin = adAl(uyarmayanAday, dil);
      const sik = besSikKur(dogruMetin, uyaranlar.map((u) => adAl(u, dil)), rastgele);
      if (!sik) continue;
      const sinirMetni = sinirAdi(sinirId);
      const adayMotor = (uyarmayanAday.kart?.kas?.sinir ?? []).filter((s) => !duyusalSinirMi(s.aciklama)).map((s) => sinirAdi(s.id));
      sorular.push({
        id: `sinir-degil:${sinirId}:${bolge}`,
        konu: 'sinir',
        bolge,
        olumsuz: true,
        kok: dil === 'en'
          ? `Which of the following muscles is NOT innervated by ${sinirMetni}?`
          : `Aşağıdaki kaslardan hangisi ${sinirMetni} tarafından uyarılmaz?`,
        vurgu: dil === 'en' ? 'NOT' : 'uyarılmaz',
        ...sik,
        yapiId: uyarmayanAday.id,
        aciklama: dil === 'en'
          ? `${aciklamaAdi(uyarmayanAday, dil)} is innervated by ${adayMotor.join(', ')}; the remaining muscles receive motor fibres from ${sinirMetni}.`
          : `${aciklamaAdi(uyarmayanAday, dil)}, ${adayMotor.join(', ')} tarafından uyarılır; öbür dört kas ${sinirMetni} innervasyonludur.`,
        ...kartEkleri(uyarmayanAday.kart, dil),
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 2. HAREKET SORULARI (2A agonist, 2B katılmayan kas, 2C eklem açıklığı)
  // ---------------------------------------------------------------------------
  if (terimler) {
    const hareketGruplari = new Map(); // `${bolge}|${eklem}|${hareket}` -> { bolge, eklem, hareket, ana: Yapi[], katilan: Yapi[] }
    for (const y of kasKayitlari) {
      const kas = y.kart?.kas;
      if (!kas) continue;
      const bolge = bolgeGrubu(y.bolge);
      for (const h of kas.hareket) {
        const anahtar = `${bolge}|${h.eklem}|${h.hareket}`;
        if (!hareketGruplari.has(anahtar)) {
          hareketGruplari.set(anahtar, { bolge, eklem: h.eklem, hareket: h.hareket, ana: [], katilan: [] });
        }
        const g = hareketGruplari.get(anahtar);
        if (h.rol === 'ana' && !g.ana.includes(y)) g.ana.push(y);
        if (['ana', 'yardimci', 'baslatici'].includes(h.rol) && !g.katilan.includes(y)) g.katilan.push(y);
      }
    }

    for (const g of hareketGruplari.values()) {
      const eklemAd = terimler.eklemler[g.eklem]?.[dilKodu] ?? g.eklem;
      const hareketAd = terimler.hareketler[g.hareket]?.[dilKodu] ?? g.hareket;
      const aile = eklemAilesi(g.eklem);
      const katilmayanlar = kasKayitlari.filter((k) => {
        if (bolgeGrubu(k.bolge) !== g.bolge) return false;
        return !k.kart?.kas?.hareket.some(
          (h) => (h.eklem === g.eklem || eklemAilesi(h.eklem) === aile) && h.hareket === g.hareket,
        );
      });
      if (katilmayanlar.length < 4) continue;

      // 2A: Ana hareket ettirici (olumlu)
      if (g.ana.length > 0) {
        const hedef = karistir(g.ana, rastgele)[0];
        const celdiriciler = karistir(katilmayanlar, rastgele).slice(0, 6).map((k) => adAl(k, dil));
        const sik = besSikKur(adAl(hedef, dil), celdiriciler, rastgele);
        if (sik) {
          sorular.push({
            id: `hareket-agonist:${g.bolge}:${g.eklem}:${g.hareket}`,
            konu: 'hareket',
            bolge: g.bolge,
            olumsuz: false,
            kok: dil === 'en'
              ? `Which muscle acts as a prime mover (agonist) of ${hareketAd} at the ${eklemAd}?`
              : `${basBuyuk(eklemAd)} düzeyinde ${hareketAd} hareketinin ana hareket ettiricisi (agonisti) olan kaslar arasında aşağıdakilerden hangisi yer alır?`,
            vurgu: '',
            ...sik,
            yapiId: hedef.id,
            aciklama: dil === 'en'
              ? `${aciklamaAdi(hedef, dil)} is a prime mover of ${hareketAd} at the ${eklemAd}.`
              : `${aciklamaAdi(hedef, dil)}, ${eklemAd} düzeyinde ${hareketAd} hareketinin ana hareket ettiricisidir; öbür dört seçenek bu harekete katılmaz.`,
            ...kartEkleri(hedef.kart, dil),
          });
        }
      }

      // 2B: Harekete katılmayan kas (olumsuz)
      if (g.katilan.length >= 4) {
        const katilanDortlu = karistir(g.katilan, rastgele).slice(0, 4);
        const disarida = karistir(katilmayanlar, rastgele)[0];
        const sik = besSikKur(adAl(disarida, dil), katilanDortlu.map((k) => adAl(k, dil)), rastgele);
        if (sik) {
          sorular.push({
            id: `hareket-degil:${g.bolge}:${g.eklem}:${g.hareket}`,
            konu: 'hareket',
            bolge: g.bolge,
            olumsuz: true,
            kok: dil === 'en'
              ? `Which of the following muscles does NOT participate in ${hareketAd} at the ${eklemAd}?`
              : `Aşağıdaki kaslardan hangisi ${eklemAd} düzeyinde ${hareketAd} hareketine katılmaz?`,
            vurgu: dil === 'en' ? 'NOT' : 'katılmaz',
            ...sik,
            yapiId: disarida.id,
            aciklama: dil === 'en'
              ? `${aciklamaAdi(disarida, dil)} has no role in ${hareketAd} at the ${eklemAd}; the other four muscles contribute to this movement.`
              : `${aciklamaAdi(disarida, dil)}, ${eklemAd} düzeyinde ${hareketAd} hareketinde görev almaz; öbür dört kas bu harekete katılır.`,
            ...kartEkleri(disarida.kart, dil),
          });
        }
      }
    }

    // 2C: Normal eklem hareket açıklıkları (hareketler.json)
    for (const e of hareketDosyasi?.eklemler ?? []) {
      if (!taslak && e.dogrulandi !== true) continue;
      const bolge = HAREKET_BOLGESI[e.id] ?? 'ust-ekstremite';
      const yapiId = HAREKET_YAPISI[e.id] ?? e.id;
      const eklemAd = terimler.eklemler[e.id]?.[dilKodu] ?? e.id;
      for (const h of e.hareketler) {
        const hareketAd = terimler.hareketler[h.hareket]?.[dilKodu] ?? h.hareket;
        const dogruMetin = `${h.aci}°`;
        const haricAcilar = new Set(
          e.id === 'on-kol' && h.hareket === 'pronasyon' ? [85, 90]
            : e.id === 'omuz' && (h.hareket === 'fleksiyon' || h.hareket === 'abduksiyon') ? [180]
              : e.id === 'diz' && h.hareket === 'fleksiyon' ? [135, 150, 165]
                : e.id === 'ayak-bilegi' && h.hareket === 'dorsifleksiyon' ? [30] : [],
        );
        const adayAcilar = karistir(
          ACI_HAVUZU.filter((a) => Math.abs(a - h.aci) >= 15 && !haricAcilar.has(a)),
          rastgele,
        ).map((a) => `${a}°`);
        const sik = besSikKur(dogruMetin, adayAcilar, rastgele);
        if (!sik) continue;
        const aciklamaNot = (dil === 'en' ? h.not?.en : h.not?.tr) ?? '';
        sorular.push({
          id: `hareket-aci:${e.id}:${h.hareket}`,
          konu: 'hareket',
          bolge,
          olumsuz: false,
          kok: romSoruKoku(e.id, h.hareket, eklemAd, hareketAd, dil),
          vurgu: '',
          ...sik,
          yapiId,
          aciklama: aciklamaNot
            ? `${dogruMetin} — ${aciklamaNot}`
            : (dil === 'en' ? `Approximate range: ${dogruMetin}.` : `Yaklaşık açıklık: ${dogruMetin}.`),
          kaynak: tekKaynak(h.kaynak, dil),
        });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. YAPIŞMA SORULARI (3A insersiyo, 3B origo)
  // ---------------------------------------------------------------------------
  /** @param {import('./veri.js').KasYeri} yer */
  const yerMetni = (yer) => {
    if (dil === 'en') return yer.en?.trim() || null;
    return yer.la?.trim() || null;
  };

  /** @param {Yapi} y @returns {{ tam: Set<string>, tabanlar: string[] }} */
  const tumTutunmalar = (y) => {
    const tam = new Set();
    /** @type {string[]} */
    const tabanlar = [];
    const kas = y.kart?.kas;
    if (!kas) return { tam, tabanlar };
    for (const item of [...kas.origo, ...kas.insersiyo]) {
      const m = yerMetni(item);
      if (!m) continue;
      tam.add(sade(m));
      const t = tutunmaTabani(m);
      if (t) tabanlar.push(t);
    }
    return { tam, tabanlar };
  };

  /** @type {{ origo: Map<SoruBolgesi, string[]>, insersiyo: Map<SoruBolgesi, string[]>, tumOrigo: string[], tumInsersiyo: string[] }} */
  const yapismaHavuzu = {
    origo: new Map(), // bolge -> string[]
    insersiyo: new Map(),
    tumOrigo: [],
    tumInsersiyo: [],
  };
  for (const y of kasKayitlari) {
    const kas = y.kart?.kas;
    if (!kas) continue;
    const bolge = bolgeGrubu(y.bolge);
    for (const tur of /** @type {const} */ (['origo', 'insersiyo'])) {
      const listName = tur === 'origo' ? 'tumOrigo' : 'tumInsersiyo';
      const harita = yapismaHavuzu[tur];
      if (!harita.has(bolge)) harita.set(bolge, []);
      for (const yer of kas[tur]) {
        const m = yerMetni(yer);
        if (!m || m.length > 90) continue;
        harita.get(bolge)?.push(m);
        yapismaHavuzu[listName].push(m);
      }
    }
  }

  for (const y of kasKayitlari) {
    const kas = y.kart?.kas;
    if (!kas) continue;
    const bolge = bolgeGrubu(y.bolge);
      const haric = tumTutunmalar(y);
    const ek = kartEkleri(y.kart, dil);
    const kasAdi = adAl(y, dil);

    for (const tur of /** @type {const} */ (['insersiyo', 'origo'])) {
      const gecerliler = kas[tur].map(yerMetni).filter((m) => Boolean(m) && /** @type {string} */ (m).length <= 90);
      if (!gecerliler.length) continue;
      const dogruYer = basBuyuk(/** @type {string} */ (karistir(gecerliler, rastgele)[0]));
      const digerListe = tur === 'origo' ? yapismaHavuzu.tumOrigo : yapismaHavuzu.tumInsersiyo;
      const adaylar = [
        ...karistir(yapismaHavuzu[tur].get(bolge) ?? [], rastgele),
        ...karistir(digerListe, rastgele),
      ]
        .filter((m) => {
          if (haric.tam.has(sade(m))) return false;
          const t = tutunmaTabani(m);
          if (!t) return true;
          return !haric.tabanlar.some((ht) => ht === t || (ht.length >= 6 && t.length >= 6 && (t.includes(ht) || ht.includes(t))));
        })
        .map((m) => basBuyuk(m));
      const sik = besSikKur(dogruYer, adaylar, rastgele);
      if (!sik) continue;
      const tamListe = kas[tur].map(yerMetni).filter(Boolean).join('; ');
      sorular.push({
        id: `yapisma-${tur}:${y.id}`,
        konu: 'yapisma',
        bolge,
        olumsuz: false,
        kok: dil === 'en'
          ? `Which of the following is an ${tur === 'origo' ? 'origin' : 'insertion'} of ${kasAdi}?`
          : `${kasAdi} için ${tur === 'origo' ? 'origo (başlangıç yeri)' : 'insersiyo (sonlanma yeri)'} olarak aşağıdakilerden hangisi doğrudur?`,
        vurgu: '',
        ...sik,
        yapiId: y.id,
        aciklama: dil === 'en'
          ? `${aciklamaAdi(y, dil)} — ${tur === 'origo' ? 'Origin' : 'Insertion'}: ${tamListe}.`
          : `${aciklamaAdi(y, dil)} · ${tur === 'origo' ? 'Origo' : 'İnsersiyo'}: ${tamListe}.`,
        ...ek,
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 4. KEMİK İŞARETİ SORULARI (4A tekil oluşum → kemik, 4B olumsuz kemik)
  // ---------------------------------------------------------------------------
  if (isaretDizini) {
    /** @type {Map<string, Set<string>>} */
    const isaretKemikleri = new Map();
    /** @type {Map<string, { yapi: Yapi, bolge: SoruBolgesi, isaretler: Isaret[] }>} */
    const kemikIsaretleri = new Map();

    for (const [kemikId, liste] of isaretDizini.kemikten) {
      const kemik = kimlikten.get(kemikId);
      if (!kemik || (!taslak && !kemik.adYayinda)) continue;
      if (kemik.tur !== 'kemik' && kemik.tur !== 'kemik-bolumu') continue;
      const bolge = bolgeGrubu(kemik.bolge);
      const secili = liste.filter((i) => !i.degisken && !i.kalip && (taslak || i.denetlendi === true));
      if (!secili.length) continue;
      kemikIsaretleri.set(kemikId, { yapi: kemik, bolge, isaretler: secili });
      for (const i of secili) {
        const ad = isaretAdi(i, dil).ad;
        const anahtar = sade(ad);
        if (!isaretKemikleri.has(anahtar)) isaretKemikleri.set(anahtar, new Set());
        isaretKemikleri.get(anahtar)?.add(kemikId);
      }
    }

    /** @type {Map<SoruBolgesi, Yapi[]>} */
    const kemikBolgeHaritasi = new Map();
    for (const { yapi, bolge } of kemikIsaretleri.values()) {
      const l = kemikBolgeHaritasi.get(bolge);
      if (l) l.push(yapi);
      else kemikBolgeHaritasi.set(bolge, [yapi]);
    }

    for (const [kemikId, { yapi, bolge, isaretler }] of kemikIsaretleri) {
      const ek = kartEkleri(yapi.kart, dil);
      const kemikAdi = adAl(yapi, dil);
      const seriKemik = EXEMPLAR_SERI_KEMIK.has(kemikId);

      // 4A: Yalnız bu kemikte geçen, kendini ele vermeyen tekil oluşumları topla, kemik başına en fazla 2 soru ekle
      const tekiller = karistir(
        isaretler.filter((i) => {
          if (seriKemik && !ALLOWED_SERI_ISARET.has(i.id)) return false;
          const ad = isaretAdi(i, dil).ad;
          if (kendiniEleVerenIsaret(ad, kemikAdi, kemikId)) return false;
          return isaretKemikleri.get(sade(ad))?.size === 1;
        }),
        rastgele,
      );
      const digerKemikler = [
        ...karistir((kemikBolgeHaritasi.get(bolge) ?? []).filter((k) => k.id !== kemikId), rastgele),
        ...karistir([...kemikIsaretleri.values()].map((v) => v.yapi).filter((k) => k.id !== kemikId), rastgele),
      ];
      let tekilSayisi = 0;
      for (const i of tekiller) {
        if (tekilSayisi >= 2) break;
        const sik = besSikKur(kemikAdi, digerKemikler.map((k) => adAl(k, dil)), rastgele);
        if (!sik) continue;
        const isaretMetni = isaretAdi(i, dil).ad;
        sorular.push({
          id: `isaret-kemik:${kemikId}:${i.id}`,
          konu: 'isaret',
          bolge,
          olumsuz: false,
          kok: dil === 'en'
            ? `On which bone is the landmark "${isaretMetni}" located?`
            : `"${isaretMetni}" anatomik oluşumu aşağıdaki kemiklerden hangisinin üzerinde yer alır?`,
          vurgu: '',
          ...sik,
          yapiId: kemikId,
          aciklama: dil === 'en'
            ? `${isaretMetni} is an anatomical landmark on ${aciklamaAdi(yapi, dil)}.`
            : `${isaretMetni}, ${aciklamaAdi(yapi, dil)} üzerinde bulunan kemik oluşumudur.`,
          ...ek,
        });
        tekilSayisi++;
      }

      // 4B: Olumsuz ("Aşağıdaki anatomik oluşumlardan hangisi <Kemik> üzerinde yer almaz?")
      if (!seriKemik && isaretler.length >= 4) {
        const kendiAdSet = new Set(isaretler.map((i) => sade(isaretAdi(i, dil).ad)));
        const komsuIsaret = karistir(
          [...kemikIsaretleri.values()]
            .filter((v) => v.yapi.id !== kemikId && v.bolge === bolge)
            .flatMap((v) => v.isaretler
              .filter((i) => !EXEMPLAR_SERI_KEMIK.has(v.yapi.id) || ALLOWED_SERI_ISARET.has(i.id))
              .map((i) => ({ kemik: v.yapi, i }))),
          rastgele,
        ).find(({ i }) => !kendiAdSet.has(sade(isaretAdi(i, dil).ad)));
        if (komsuIsaret) {
          const dogruIsaret = isaretAdi(komsuIsaret.i, dil).ad;
          const kendiDort = karistir(isaretler, rastgele).slice(0, 4).map((i) => isaretAdi(i, dil).ad);
          const sik = besSikKur(dogruIsaret, kendiDort, rastgele);
          if (sik) {
            sorular.push({
              id: `isaret-degil:${kemikId}`,
              konu: 'isaret',
              bolge,
              olumsuz: true,
              kok: dil === 'en'
                ? `Which of the following anatomical landmarks does NOT belong to the ${kemikAdi}?`
                : `Aşağıdaki anatomik oluşumlardan hangisi ${kemikAdi} üzerinde yer almaz?`,
              vurgu: dil === 'en' ? 'NOT' : 'yer almaz',
              ...sik,
              yapiId: komsuIsaret.kemik.id,
              aciklama: dil === 'en'
                ? `${dogruIsaret} is located on ${aciklamaAdi(komsuIsaret.kemik, dil)}; the other four landmarks belong to ${aciklamaAdi(yapi, dil)}.`
                : `${dogruIsaret}, ${aciklamaAdi(komsuIsaret.kemik, dil)} üzerindedir; öbür dört oluşum ${aciklamaAdi(yapi, dil)} kemik işaretleridir.`,
              ...kartEkleri(komsuIsaret.kemik.kart, dil),
            });
          }
        }
      }
    }
  }

  return sorular;
}

/**
 * Bölge ve konu süzgecinden geçen aday soruları döndürür.
 * @param {readonly SinavSorusu[]} havuz
 * @param {SinavBolgesi} bolge
 * @param {SinavKonusu} konu
 * @returns {SinavSorusu[]}
 */
export function sinavAdaylari(havuz, bolge, konu) {
  return havuz.filter((s) => (bolge === 'tumu' || s.bolge === bolge) && (konu === 'karma' || s.konu === konu));
}

/**
 * Yeni sınav turu başlatır. Karma konuda konulardan dengeli dağılım gözetilir ve
 * aynı yapı ardışık ya da yinelemeli gelmez.
 * @param {readonly SinavSorusu[]} havuz
 * @param {{ bolge?: SinavBolgesi, konu?: SinavKonusu, bicim?: SinavBicimi, sayi?: number, dil?: ArayuzDili, rastgele?: () => number, basla?: number }} [secenek]
 * @returns {SinavTuru}
 */
export function sinavBaslat(
  havuz,
  { bolge = 'tumu', konu = 'karma', bicim = 'calisma', sayi = 10, dil = 'tr', rastgele = Math.random, basla = Date.now() } = {},
) {
  const adaylar = karistir(sinavAdaylari(havuz, bolge, konu), rastgele);
  /** @type {SinavSorusu[]} */
  const secilen = [];
  const gorulenId = new Set();
  const gorulenYapi = new Set();

  if (konu === 'karma') {
    const konuGruplari = /** @type {SoruKonusu[]} */ (['sinir', 'hareket', 'yapisma', 'isaret'])
      .map((k) => adaylar.filter((s) => s.konu === k));
    let turSayaci = 0;
    while (secilen.length < sayi && konuGruplari.some((g) => g.length > 0)) {
      const g = konuGruplari[turSayaci % konuGruplari.length];
      turSayaci++;
      const idx = g.findIndex((x) => !gorulenId.has(x.id) && !gorulenYapi.has(x.yapiId));
      if (idx < 0) {
        g.length = 0;
        continue;
      }
      const [s] = g.splice(idx, 1);
      gorulenId.add(s.id);
      gorulenYapi.add(s.yapiId);
      secilen.push(s);
    }
  } else {
    for (const s of adaylar) {
      if (secilen.length >= sayi) break;
      if (gorulenId.has(s.id) || gorulenYapi.has(s.yapiId)) continue;
      gorulenId.add(s.id);
      gorulenYapi.add(s.yapiId);
      secilen.push(s);
    }
  }

  if (secilen.length < sayi) {
    for (const s of adaylar) {
      if (secilen.length >= sayi) break;
      if (gorulenId.has(s.id)) continue;
      gorulenId.add(s.id);
      secilen.push(s);
    }
  }

  const sirali = karistir(secilen, rastgele);
  for (let i = 1; i < sirali.length; i++) {
    if (sirali[i].yapiId === sirali[i - 1].yapiId) {
      const altIdx = sirali.findIndex((s, j) => j > i && s.yapiId !== sirali[i - 1].yapiId);
      if (altIdx > i) [sirali[i], sirali[altIdx]] = [sirali[altIdx], sirali[i]];
    }
  }
  const karisik = sirali.map((s) => {
    const indeksler = karistir(s.secenekler.map((_, i) => i), rastgele);
    return {
      ...s,
      secenekler: indeksler.map((i) => s.secenekler[i]),
      dogruIndeks: indeksler.indexOf(s.dogruIndeks),
    };
  });
  return {
    surum: 1,
    bicim,
    bolge,
    konu,
    dil,
    sorular: karisik,
    secimler: karisik.map(() => null),
    sira: 0,
    bitti: false,
    basla,
  };
}

/** @param {SinavTuru} tur */
export function gecerliSinavSorusu(tur) {
  return tur.sorular[tur.sira] ?? null;
}

/**
 * Geçerli soruda şık işaretler. Çalışma kipinde bir kez seçilen soru kilitlenir;
 * deneme kipinde cevap değiştirilebilir, aynı şıkka tekrar basılırsa boş bırakılır.
 * @param {SinavTuru} tur
 * @param {number} indeks 0..4
 * @returns {{ tur: SinavTuru, ilkCevap: boolean, dogru: boolean | null }}
 */
export function sinavSec(tur, indeks) {
  const soru = gecerliSinavSorusu(tur);
  if (!soru || tur.bitti || indeks < 0 || indeks >= soru.secenekler.length) {
    return { tur, ilkCevap: false, dogru: null };
  }
  const onceki = tur.secimler[tur.sira];
  if (tur.bicim === 'calisma') {
    if (onceki !== null) return { tur, ilkCevap: false, dogru: null };
    const secimler = tur.secimler.map((v, i) => (i === tur.sira ? indeks : v));
    return { tur: { ...tur, secimler }, ilkCevap: true, dogru: indeks === soru.dogruIndeks };
  }
  const yeniDeger = onceki === indeks ? null : indeks;
  const secimler = tur.secimler.map((v, i) => (i === tur.sira ? yeniDeger : v));
  return { tur: { ...tur, secimler }, ilkCevap: false, dogru: null };
}

/**
 * İstenen soru sırasına gider (deneme kipinde serbest geçiş).
 * @param {SinavTuru} tur
 * @param {number} sira
 * @returns {SinavTuru}
 */
export function sinavGit(tur, sira) {
  if (!tur.sorular.length || sira < 0 || sira >= tur.sorular.length) return tur;
  return { ...tur, sira };
}

/**
 * Sonraki soruya geçer; çalışma kipinde cevaplanmadan geçilmez, son soruda bitirir.
 * @param {SinavTuru} tur
 * @returns {SinavTuru}
 */
export function sinavIleri(tur) {
  if (tur.bitti || !tur.sorular.length) return tur;
  if (tur.bicim === 'calisma' && tur.secimler[tur.sira] === null) return tur;
  if (tur.sira + 1 >= tur.sorular.length) return sinavBitir(tur);
  return { ...tur, sira: tur.sira + 1 };
}

/** @param {SinavTuru} tur @returns {SinavTuru} */
export function sinavBitir(tur) {
  return { ...tur, bitti: true };
}

/**
 * Bitmiş (veya anlık) sınavın doğruluk, TUS/ÖSYM neti, puan ve konu dökümünü verir.
 * @param {SinavTuru} tur
 */
export function sinavOzeti(tur) {
  let dogru = 0;
  let yanlis = 0;
  let bos = 0;
  /** @type {Record<SoruKonusu, { dogru: number, toplam: number }>} */
  const konular = {
    sinir: { dogru: 0, toplam: 0 },
    hareket: { dogru: 0, toplam: 0 },
    yapisma: { dogru: 0, toplam: 0 },
    isaret: { dogru: 0, toplam: 0 },
  };
  /** @type {string[]} */
  const yanlisYapilar = [];

  tur.sorular.forEach((s, i) => {
    const secim = tur.secimler[i];
    konular[s.konu].toplam++;
    if (secim === null) {
      bos++;
    } else if (secim === s.dogruIndeks) {
      dogru++;
      konular[s.konu].dogru++;
    } else {
      yanlis++;
      yanlisYapilar.push(s.yapiId);
    }
  });

  const toplam = tur.sorular.length;
  const net = dogru - yanlis / 4;
  return {
    toplam,
    dogru,
    yanlis,
    bos,
    net,
    puan: dogru * SINAV_DOGRU_PUANI,
    dogruluk: toplam ? dogru / toplam : 0,
    konular,
    yanlisYapilar: [...new Set(yanlisYapilar)],
  };
}
