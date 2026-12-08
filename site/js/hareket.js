// @ts-check
// Eklem hareketleri (5. faz; belgeler/KARARLAR.md, 201-205). Eklemlerin dönme merkezi, hareket
// ekseni ve hareket eden kemikleri; hareketlere katılan kaslar (kas kartlarının hareket alanından,
// 5. fazda sahibinin kararı: yeni liste yazılmaz) ve hareket açıklıkları (veri/hareketler.json).
// Saf mantıktır, ekran yoktur; sinama/hareket.test.mjs ile sınanır. Sahne işi hareket-arayuz.js
// içindedir. Bu dosya ilk açılışta inmez: hareket paneli ilk açılınca yüklenir.
//
// Eksenler kemik işaretlerinden (veri/isaretler.json) ve kemiklerin kendi biçiminden hesaplanır;
// burada yalnız tarif durur (hangi işaretler, hangi kemik). Tarifler sağ yan için yazılır; sol yanda
// sabit yönlerin X bileşeni yansır (modelde +X hastanın solu, +Y yukarı, +Z önüdür).

/**
 * @typedef {[number, number, number]} V3
 * @typedef {{ tur: 'isaret', id: string }
 *   | { tur: 'kure', kemik: string, isaret: string, yaricap: number }
 *   | { tur: 'kutu', kemik: string }
 *   | { tur: 'orta', noktalar: Nokta[] }} Nokta
 *   isaret: kemik işaretinin noktası (kemik yüzeyinde). kure: kemiğin, işaretin çevresindeki
 *   (yaricap metre) köşelerine uydurulan kürenin merkezi (eklem başının merkezi). kutu: kemiğin
 *   (ya da kemik başlığının) sınır kutusunun merkezi. orta: noktaların ortası.
 * @typedef {{ tur: 'dogru', a: Nokta, b: Nokta } | { tur: 'sabit', yon: V3 } | { tur: 'dik', a: EksenTarifi, b: EksenTarifi }} EksenTarifi
 *   dogru: a'dan b'ye; sabit: dünya yönü (sağ yan için); dik: a ile b'nin vektörel çarpımı.
 * @typedef {{ id: string, arti: string, eksi?: string, eksen: EksenTarifi,
 *   yon: { nokta: Nokta, dogru: V3 }, bakis: V3 }} HareketEkseni
 *   arti: açı artınca yapılan hareket, eksi: açı eksiye inince (kas kartlarındaki hareket kimlikleri).
 *   yon: artı yönde dönülünce nokta önce dogru yönüne gider (sağ yan için); dönüşün işareti buna
 *   göre seçilir, eksenin hangi uca baktığı önemli olmaz. bakis: kameranın hedeften kendine yönü.
 * @typedef {{ id: string, kemikler: string[], yarim?: Readonly<Record<string, number>>, merkez: Nokta,
 *   eksenler: HareketEkseni[] }} EklemTarifi
 *   id: kas kartlarındaki eklem kimliği. kemikler: hareket eden kemikler ya da kemik başlıkları
 *   (alt kayıtlarıyla). yarim: eklemle birlikte açının bir kesri kadar dönen kemikler (diz
 *   fleksiyonunda patella; görsel bir yaklaşıktır, ölçü değildir).
 * @typedef {{ hareket: string, aci: number, aralik?: string, not?: { tr: string, en: string }, kaynak: { eser: string, sayfa: string } }} Aciklik
 * @typedef {{ id: string, dogrulandi: boolean, hareketler: Aciklik[] }} EklemAcikligi
 * @typedef {{ surum: number, haklar: string, eklemler: EklemAcikligi[] }} HareketDosyasi
 * @typedef {{ yapi: string, rol: string, aciklama?: string }} KatilanKas
 */

/** @param {string} id @returns {Nokta} */
const isaret = (id) => ({ tur: 'isaret', id });
/** @param {Nokta[]} noktalar @returns {Nokta} */
const orta = (...noktalar) => ({ tur: 'orta', noktalar });
/** @param {string} kemik @returns {Nokta} */
const kutu = (kemik) => ({ tur: 'kutu', kemik });
/** @param {string} kemik @param {string} id @param {number} yaricap @returns {Nokta} */
const kure = (kemik, id, yaricap) => ({ tur: 'kure', kemik, isaret: id, yaricap });
/** @param {Nokta} a @param {Nokta} b @returns {EksenTarifi} */
const dogru = (a, b) => ({ tur: 'dogru', a, b });
/** @param {V3} yon @returns {EksenTarifi} */
const sabit = (yon) => ({ tur: 'sabit', yon });

/** Yandan (sağ yanın dışından), önden ve önden-yukarıdan bakış. */
const YANDAN = /** @type {V3} */ ([-1, 0, 0]);
const ONDEN = /** @type {V3} */ ([0, 0, 1]);

/**
 * Hareket sahnesindeki eklemler, paneldeki sırasıyla.
 * @type {readonly EklemTarifi[]}
 */
export const EKLEMLER = Object.freeze([
  {
    // Glenohumeral eklem: humerus başının merkezi çevresinde, gövdenin eksenlerinde döner.
    id: 'omuz',
    kemikler: ['humerus', 'radius', 'ulna', 'ossa_manus'],
    merkez: kure('humerus', 'caput_humeri', 0.03),
    eksenler: [
      { id: 'fleksiyon', arti: 'fleksiyon', eksi: 'ekstansiyon', eksen: sabit([1, 0, 0]), yon: { nokta: isaret('epicondylus_lateralis_humeri'), dogru: [0, 0, 1] }, bakis: YANDAN },
      { id: 'abduksiyon', arti: 'abduksiyon', eksi: 'adduksiyon', eksen: sabit([0, 0, 1]), yon: { nokta: isaret('epicondylus_lateralis_humeri'), dogru: [-1, 0, 0] }, bakis: ONDEN },
    ],
  },
  {
    // Fleksiyon ekseni capitulum ile trochlea'nın ortasından geçer; yönü iki epikondili birleştiren doğrudur.
    id: 'dirsek',
    kemikler: ['radius', 'ulna', 'ossa_manus'],
    merkez: orta(isaret('capitulum_humeri'), isaret('incisura_trochlearis')),
    eksenler: [
      {
        id: 'fleksiyon', arti: 'fleksiyon', eksi: 'ekstansiyon',
        eksen: dogru(isaret('epicondylus_medialis_humeri'), isaret('epicondylus_lateralis_humeri')),
        yon: { nokta: isaret('processus_styloideus_radii'), dogru: [0, 0, 1] }, bakis: YANDAN,
      },
    ],
  },
  {
    // Radioulnar eklemler: radius, başının merkezinden ulna başının merkezine uzanan eksen
    // çevresinde döner; el radiusla birlikte gelir. Anatomik duruş tam supinasyondur.
    id: 'on-kol',
    kemikler: ['radius', 'ossa_manus'],
    merkez: kure('radius', 'caput_radii', 0.012),
    eksenler: [
      {
        id: 'pronasyon', arti: 'pronasyon', eksi: 'supinasyon',
        eksen: dogru(kure('radius', 'caput_radii', 0.012), kure('ulna', 'caput_ulnae', 0.01)),
        yon: { nokta: isaret('processus_styloideus_radii'), dogru: [0, 0, 1] }, bakis: [0, 0.25, 1],
      },
    ],
  },
  {
    // Radiokarpal ve interkarpal eklemler birlikte; merkez os capitatum'dur. Fleksiyon ekseni iki
    // stiloid çıkıntıyı birleştiren doğruya koşuttur; abduksiyon ekseni ona ve ön kola diktir.
    id: 'el-bilegi',
    kemikler: ['ossa_manus'],
    merkez: kutu('os_capitatum'),
    eksenler: [
      {
        id: 'fleksiyon', arti: 'fleksiyon', eksi: 'ekstansiyon',
        eksen: dogru(isaret('processus_styloideus_ulnae'), isaret('processus_styloideus_radii')),
        yon: { nokta: kutu('ossa_metacarpi'), dogru: [0, 0, 1] }, bakis: YANDAN,
      },
      {
        id: 'abduksiyon', arti: 'abduksiyon', eksi: 'adduksiyon',
        eksen: {
          tur: 'dik',
          a: dogru(orta(isaret('epicondylus_medialis_humeri'), isaret('epicondylus_lateralis_humeri')), orta(isaret('processus_styloideus_radii'), isaret('processus_styloideus_ulnae'))),
          b: dogru(isaret('processus_styloideus_ulnae'), isaret('processus_styloideus_radii')),
        },
        yon: { nokta: kutu('ossa_metacarpi'), dogru: [-1, 0, 0] }, bakis: ONDEN,
      },
    ],
  },
  {
    // Kalça: femur başının merkezi çevresinde, gövdenin üç ekseninde döner.
    id: 'kalca',
    kemikler: ['femur', 'patella', 'tibia', 'fibula', 'ossa_pedis'],
    merkez: kure('femur', 'caput_ossis_femoris', 0.03),
    eksenler: [
      { id: 'fleksiyon', arti: 'fleksiyon', eksi: 'ekstansiyon', eksen: sabit([1, 0, 0]), yon: { nokta: isaret('epicondylus_lateralis_ossis_femoris'), dogru: [0, 0, 1] }, bakis: YANDAN },
      { id: 'abduksiyon', arti: 'abduksiyon', eksi: 'adduksiyon', eksen: sabit([0, 0, 1]), yon: { nokta: isaret('epicondylus_lateralis_ossis_femoris'), dogru: [-1, 0, 0] }, bakis: ONDEN },
      { id: 'rotasyon', arti: 'ic-rotasyon', eksi: 'dis-rotasyon', eksen: sabit([0, 1, 0]), yon: { nokta: kutu('patella'), dogru: [1, 0, 0] }, bakis: [0, 0.3, 1] },
    ],
  },
  {
    // Diz: fleksiyon ekseni femurun iki epikondilinden geçer (transepikondiler eksen).
    id: 'diz',
    kemikler: ['tibia', 'fibula', 'ossa_pedis'],
    yarim: Object.freeze({ patella: 0.5 }),
    merkez: orta(isaret('epicondylus_medialis_ossis_femoris'), isaret('epicondylus_lateralis_ossis_femoris')),
    eksenler: [
      {
        id: 'fleksiyon', arti: 'fleksiyon', eksi: 'ekstansiyon',
        eksen: dogru(isaret('epicondylus_medialis_ossis_femoris'), isaret('epicondylus_lateralis_ossis_femoris')),
        yon: { nokta: isaret('malleolus_lateralis'), dogru: [0, 0, -1] }, bakis: YANDAN,
      },
    ],
  },
  {
    // Talokrural eklem: eksen iki malleolün ucundan geçer.
    id: 'ayak-bilegi',
    kemikler: ['ossa_pedis'],
    merkez: orta(isaret('malleolus_medialis'), isaret('malleolus_lateralis')),
    eksenler: [
      {
        id: 'dorsifleksiyon', arti: 'dorsifleksiyon', eksi: 'plantar-fleksiyon',
        eksen: dogru(isaret('malleolus_medialis'), isaret('malleolus_lateralis')),
        yon: { nokta: kutu('ossa_metatarsi'), dogru: [0, 1, 0] }, bakis: YANDAN,
      },
    ],
  },
]);

/** Kas rollerinin listedeki sırası (kas kartlarındaki rol kimlikleri). */
export const ROL_SIRASI = Object.freeze(['ana', 'baslatici', 'yardimci', 'stabilizator']);

/** @param {string} id */
export function eklemTarifi(id) {
  return EKLEMLER.find((e) => e.id === id) ?? null;
}

/**
 * Tarifte geçen kemik işaretleri ve kemikler (veri denetimi için).
 * @param {EklemTarifi} eklem
 * @returns {{ isaretler: Set<string>, kemikler: Set<string> }}
 */
export function tarifGerekleri(eklem) {
  const isaretler = new Set();
  const kemikler = new Set([...eklem.kemikler, ...Object.keys(eklem.yarim ?? {})]);
  /** @param {Nokta} n */
  const nokta = (n) => {
    if (n.tur === 'isaret') isaretler.add(n.id);
    else if (n.tur === 'kure') {
      isaretler.add(n.isaret);
      kemikler.add(n.kemik);
    } else if (n.tur === 'kutu') kemikler.add(n.kemik);
    else for (const m of n.noktalar) nokta(m);
  };
  /** @param {EksenTarifi} e */
  const eksen = (e) => {
    if (e.tur === 'dogru') {
      nokta(e.a);
      nokta(e.b);
    } else if (e.tur === 'dik') {
      eksen(e.a);
      eksen(e.b);
    }
  };
  nokta(eklem.merkez);
  for (const h of eklem.eksenler) {
    eksen(h.eksen);
    nokta(h.yon.nokta);
  }
  return { isaretler, kemikler };
}

// ---------------------------------------------------------------------------
// Vektörler
// ---------------------------------------------------------------------------

/** @param {V3} a @param {V3} b @returns {V3} */
export const fark = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** @param {V3} a @param {V3} b @returns {V3} */
export const toplam = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** @param {V3} a @param {number} k @returns {V3} */
export const olcekle = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
/** @param {V3} a @param {V3} b */
export const ic = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** @param {V3} a @param {V3} b @returns {V3} */
export const dis = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** @param {V3} a @returns {V3} */
export function birim(a) {
  const u = Math.hypot(a[0], a[1], a[2]);
  return u > 0 ? [a[0] / u, a[1] / u, a[2] / u] : [0, 0, 0];
}
/** @param {V3[]} noktalar @returns {V3} */
export function ortalama(noktalar) {
  const t = noktalar.reduce((s, n) => toplam(s, n), /** @type {V3} */ ([0, 0, 0]));
  return olcekle(t, 1 / Math.max(1, noktalar.length));
}

/**
 * Sağ yan için yazılmış yönü verilen yana çevirir: sol yanda X yansır.
 * @param {V3} v @param {'sag' | 'sol'} taraf @returns {V3}
 */
export function yanaCevir(v, taraf) {
  return taraf === 'sol' ? [-v[0], v[1], v[2]] : [v[0], v[1], v[2]];
}

/**
 * Noktalara en küçük kareler yöntemiyle küre uydurur (cebirsel uydurma:
 * x² + y² + z² + Dx + Ey + Fz + G = 0). Dört noktadan azsa ya da noktalar bir düzlemdeyse null.
 * @param {V3[]} noktalar
 * @returns {{ merkez: V3, yaricap: number } | null}
 */
export function kureUydur(noktalar) {
  if (noktalar.length < 4) return null;
  // Sayısal kararlılık için noktalar ortalamaya göre alınır.
  const o = ortalama(noktalar);
  /** @type {number[][]} */
  const A = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  const b = [0, 0, 0, 0];
  for (const p of noktalar) {
    const [x, y, z] = fark(p, o);
    const satir = [x, y, z, 1];
    const sag = -(x * x + y * y + z * z);
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) A[i][j] += satir[i] * satir[j];
      b[i] += satir[i] * sag;
    }
  }
  const c = cozum(A, b);
  if (!c) return null;
  const merkez = /** @type {V3} */ ([-c[0] / 2, -c[1] / 2, -c[2] / 2]);
  const r2 = ic(merkez, merkez) - c[3];
  if (!(r2 > 0)) return null;
  return { merkez: toplam(merkez, o), yaricap: Math.sqrt(r2) };
}

/**
 * Doğrusal denklem takımını Gauss yöntemiyle çözer; tekilse null.
 * @param {number[][]} A @param {number[]} b
 * @returns {number[] | null}
 */
function cozum(A, b) {
  const n = b.length;
  const m = A.map((s, i) => [...s, b[i]]);
  for (let k = 0; k < n; k++) {
    let enIyi = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(m[i][k]) > Math.abs(m[enIyi][k])) enIyi = i;
    if (Math.abs(m[enIyi][k]) < 1e-18) return null;
    [m[k], m[enIyi]] = [m[enIyi], m[k]];
    for (let i = k + 1; i < n; i++) {
      const f = m[i][k] / m[k][k];
      for (let j = k; j <= n; j++) m[i][j] -= f * m[k][j];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = m[i][n];
    for (let j = i + 1; j < n; j++) s -= m[i][j] * x[j];
    x[i] = s / m[i][i];
  }
  return x;
}

/**
 * Nokta, eksen çevresinde artı yönde (sağ el kuralı) dönerken ilk hangi yöne gider; istenen yön
 * buysa 1, tersiyse -1. Nokta eksenin üstündeyse 1.
 * @param {V3} eksen Birim yön
 * @param {V3} merkez Eksenin geçtiği nokta
 * @param {V3} nokta
 * @param {V3} istenen
 */
export function donusIsareti(eksen, merkez, nokta, istenen) {
  const hiz = dis(eksen, fark(nokta, merkez));
  return ic(hiz, istenen) < 0 ? -1 : 1;
}

/**
 * Noktayı, merkezden geçen eksen çevresinde açı kadar döndürür (Rodrigues).
 * @param {V3} nokta @param {V3} merkez @param {V3} eksen Birim yön @param {number} radyan
 * @returns {V3}
 */
export function dondur(nokta, merkez, eksen, radyan) {
  const v = fark(nokta, merkez);
  const c = Math.cos(radyan);
  const s = Math.sin(radyan);
  const kxv = dis(eksen, v);
  const kv = ic(eksen, v);
  return toplam(merkez, toplam(toplam(olcekle(v, c), olcekle(kxv, s)), olcekle(eksen, kv * (1 - c))));
}

// ---------------------------------------------------------------------------
// Veri: açıklıklar ve katılan kaslar
// ---------------------------------------------------------------------------

/**
 * Eklemin gösterilecek açıklıkları: hareket -> açıklık. Sahibinin onaylamadığı eklemin değerleri
 * yalnız taslak görünümünde gelir; yayın görünümünde boş döner (eklem sahnede sunulmaz).
 * @param {HareketDosyasi | null} dosya
 * @param {string} eklem
 * @param {boolean} taslak
 * @returns {Map<string, Aciklik>}
 */
export function acikliklar(dosya, eklem, taslak) {
  const e = dosya?.eklemler.find((x) => x.id === eklem);
  if (!e || (!e.dogrulandi && !taslak)) return new Map();
  return new Map(e.hareketler.map((h) => [h.hareket, h]));
}

/**
 * Yayına çıkacak hareket dosyası: yalnız sahibinin onayladığı eklemler kalır (veri-hatti/yayin-verisi.mjs;
 * 276. karar). Onaysız eklemin açıklıkları yayın kopyasında taslak görünümünde de görünmez.
 * @param {HareketDosyasi} dosya
 * @returns {HareketDosyasi}
 */
export function yayinHareketleri(dosya) {
  return { ...dosya, eklemler: dosya.eklemler.filter((e) => e.dogrulandi === true) };
}

/**
 * Eklemin onaylı mı olduğu (taslak işareti için).
 * @param {HareketDosyasi | null} dosya @param {string} eklem
 */
export function eklemOnayli(dosya, eklem) {
  return dosya?.eklemler.find((x) => x.id === eklem)?.dogrulandi === true;
}

/**
 * Sürgünün uçları (derece): artı hareketin açıklığı ve varsa eksi hareketinki. Açıklığı
 * olmayan yön kapalıdır (0).
 * @param {HareketEkseni} eksen
 * @param {ReadonlyMap<string, Aciklik>} aciklik
 * @returns {{ en: number, enCok: number }}
 */
export function surguSiniri(eksen, aciklik) {
  const arti = aciklik.get(eksen.arti)?.aci ?? 0;
  const eksi = eksen.eksi ? aciklik.get(eksen.eksi)?.aci ?? 0 : 0;
  return { en: -eksi, enCok: arti };
}

/**
 * Sahnede sunulan eklemler ve eksenleri: açıklığı olan (yayın görünümünde onaylı) eksenler.
 * @param {HareketDosyasi | null} dosya
 * @param {boolean} taslak
 * @returns {{ eklem: EklemTarifi, eksenler: HareketEkseni[] }[]}
 */
export function sunulanEklemler(dosya, taslak) {
  return EKLEMLER.map((eklem) => {
    const a = acikliklar(dosya, eklem.id, taslak);
    const eksenler = eklem.eksenler.filter((h) => {
      const s = surguSiniri(h, a);
      return s.enCok > 0 || s.en < 0;
    });
    return { eklem, eksenler };
  }).filter((x) => x.eksenler.length > 0);
}

/**
 * Açıya göre yapılan hareket: artı açıda arti, eksi açıda eksi, sıfırda null.
 * @param {HareketEkseni} eksen @param {number} aci
 */
export function yapilanHareket(eksen, aci) {
  if (aci > 0) return eksen.arti;
  if (aci < 0) return eksen.eksi ?? null;
  return null;
}

/**
 * Bir eklemde bir hareketi yapan kaslar: kas kartlarının hareket alanındaki (eklem, hareket, rol)
 * kayıtlarından. Sıra: rol sırası (ana, başlatıcı, yardımcı, stabilizatör), sonra kayıt sırası.
 * Bir kas aynı hareket için birden çok kayıtla geçerse ilk kaydı alınır. Yayın görünümünde yalnız
 * sahibinin onayladığı kas kartları sayılır; taslak görünümünde hepsi.
 * @param {Iterable<{ id: string, kart?: { dogrulandi?: boolean, kas?: { hareket?: { eklem: string, hareket: string, rol: string, aciklama?: string }[] } } }>} yapilar
 * @param {string} eklem
 * @param {string} hareket
 * @param {boolean} [taslak]
 * @returns {KatilanKas[]}
 */
export function katilanKaslar(yapilar, eklem, hareket, taslak = false) {
  /** @type {KatilanKas[]} */
  const sonuc = [];
  const gorulen = new Set();
  for (const y of yapilar) {
    if (!taslak && y.kart?.dogrulandi !== true) continue;
    for (const h of y.kart?.kas?.hareket ?? []) {
      if (h.eklem !== eklem || h.hareket !== hareket || gorulen.has(y.id)) continue;
      gorulen.add(y.id);
      /** @type {KatilanKas} */
      const k = { yapi: y.id, rol: h.rol };
      if (h.aciklama) k.aciklama = h.aciklama;
      sonuc.push(k);
    }
  }
  const sira = (/** @type {string} */ r) => (ROL_SIRASI.includes(r) ? ROL_SIRASI.indexOf(r) : ROL_SIRASI.length);
  return sonuc.map((k, i) => ({ k, i })).sort((a, b) => sira(a.k.rol) - sira(b.k.rol) || a.i - b.i).map((x) => x.k);
}

/**
 * Açıyı arayüzde yazılacak biçime getirir: tam sayı derece.
 * @param {number} aci
 */
export function dereceYaz(aci) {
  return `${Math.round(Math.abs(aci))}°`;
}
