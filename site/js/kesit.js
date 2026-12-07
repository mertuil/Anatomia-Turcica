// @ts-check
// Kesit (5. faz; belgeler/KARARLAR.md, 202): model üç düzlemden biriyle kesilir. Saf mantık:
// düzlemin yönü, sürgünün aralığı ve düzlem denklemi. Sahne işi kesit-arayuz.js içindedir.
// Bu dosya ilk açılışta inmez: kesit paneli ilk açılınca yüklenir.
//
// Modelde +X hastanın solu, +Y yukarı, +Z önüdür. Düzlem denklemi n·p + d >= 0 olan yarı
// kalır (three.js'in kesme düzlemi kuralı). Varsayılan olarak kalan yarı, kesit yüzü kameraya
// dönük olacak biçimde seçilir: transvers düzlemde alt yarı (üstten bakılır), koronal
// düzlemde arka yarı (önden bakılır), sagital düzlemde hastanın sol yarısı (sağdan bakılır).

/**
 * @typedef {'transvers' | 'koronal' | 'sagital'} DuzlemTuru
 * @typedef {[number, number, number]} V3
 * @typedef {{ normal: V3, sabit: number }} Duzlem n·p + sabit >= 0 olan yarı kalır
 */

/**
 * Düzlemler, paneldeki sırasıyla. eksen: düzleme dik eksen (0 x, 1 y, 2 z); yon: kalan yarının
 * o eksendeki yönü (-1 küçük değerler, 1 büyük değerler); bakis: kesit yüzüne bakan kameranın
 * hedeften kendine yönü.
 * @type {Readonly<Record<DuzlemTuru, { eksen: 0 | 1 | 2, yon: 1 | -1, bakis: V3 }>>}
 */
export const DUZLEMLER = Object.freeze({
  transvers: Object.freeze({ eksen: 1, yon: -1, bakis: /** @type {V3} */ ([0, 1, 0.0001]) }),
  koronal: Object.freeze({ eksen: 2, yon: -1, bakis: /** @type {V3} */ ([0, 0, 1]) }),
  sagital: Object.freeze({ eksen: 0, yon: 1, bakis: /** @type {V3} */ ([-1, 0, 0]) }),
});

/** @type {readonly DuzlemTuru[]} */
export const DUZLEM_SIRASI = Object.freeze(['transvers', 'koronal', 'sagital']);

/**
 * Kesme düzlemi: tur düzleminde, eksen üstünde seviye noktasından geçer. ters ise öbür yarı kalır.
 * @param {DuzlemTuru} tur
 * @param {number} seviye Eksen üstünde konum (metre)
 * @param {boolean} [ters]
 * @returns {Duzlem}
 */
export function duzlemKur(tur, seviye, ters = false) {
  const d = DUZLEMLER[tur];
  const yon = ters ? -d.yon : d.yon;
  /** @type {V3} */
  const normal = [0, 0, 0];
  normal[d.eksen] = yon;
  // yon * (p - seviye) >= 0
  return { normal, sabit: -yon * seviye || 0 };
}

/**
 * Nokta kalan yarıda mı (düzlemin üstündeki nokta kalır).
 * @param {Duzlem} duzlem @param {V3} p
 */
export function kalanda(duzlem, p) {
  const n = duzlem.normal;
  return n[0] * p[0] + n[1] * p[1] + n[2] * p[2] + duzlem.sabit >= 0;
}

/**
 * Sürgünün aralığı: görünen yapıların sınır kutusunun o eksendeki uçları, biraz payla
 * (düzlem iki uçta da bütün modeli bırakabilsin ya da kesebilsin).
 * @param {DuzlemTuru} tur
 * @param {{ min: V3, max: V3 }} kutu
 * @returns {{ en: number, enCok: number, adim: number }}
 */
export function seviyeAraligi(tur, kutu) {
  const e = DUZLEMLER[tur].eksen;
  const boy = Math.max(1e-3, kutu.max[e] - kutu.min[e]);
  const pay = boy * 0.01;
  return { en: kutu.min[e] - pay, enCok: kutu.max[e] + pay, adim: Math.max(1e-4, boy / 1000) };
}

/**
 * Sürgünün ilk konumu: aralığın ortası.
 * @param {{ en: number, enCok: number }} aralik
 */
export function ortaSeviye(aralik) {
  return (aralik.en + aralik.enCok) / 2;
}
