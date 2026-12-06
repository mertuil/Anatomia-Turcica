// @ts-check
// Sınamaların ortak örnek kayıtları. Bunlar yalnız mantığı sınamak içindir;
// yayınlanan veri site/veri/ altındadır. Kayıtlar, üç veri dosyası
// birleştirildikten sonraki biçimdedir (site/js/veri.js, Yapi).

/** @typedef {import('../site/js/veri.js').Yapi} Yapi */

/**
 * Kısa yoldan kayıt üretir.
 * @param {string} id
 * @param {{ la: string, kisa?: string, tr?: string, en?: string }} ad
 * @param {Partial<Yapi>} [ek]
 * @returns {Yapi}
 */
export function yapi(id, ad, ek = {}) {
  const taraf = ek.taraf ?? 'cift';
  const grup = ek.tur === 'grup';
  /** @type {Yapi} */
  const kayit = {
    id,
    tur: 'kemik',
    sistem: 'iskelet',
    taraf,
    ad,
    adYayinda: false,
    trOnayli: false,
    ...(grup ? {} : { model: { dosya: 'iskelet', aglar: taraf === 'cift' ? [`${id}_sag`, `${id}_sol`] : [id] } }),
    ...ek,
  };
  return kayit;
}

/**
 * Küçük bir iskelet: iki grup, çift ve tek yapılar, eş anlamlılar, kısa ad.
 * @returns {Yapi[]}
 */
export function ornekYapilar() {
  return [
    yapi('costae', { la: 'Costae', tr: 'Kaburgalar', en: 'Ribs' }, { tur: 'grup', taraf: 'tek', ust: null }),
    yapi('costa_1', { la: 'Costa prima', tr: '1. kaburga', en: 'First rib' }, { ust: 'costae', esanlam: { la: ['Costa I'], en: ['Rib 1'] } }),
    yapi('costa_2', { la: 'Costa secunda', tr: '2. kaburga', en: 'Second rib' }, { ust: 'costae', esanlam: { la: ['Costa II'], en: ['Rib 2'] } }),
    yapi('costa_3', { la: 'Costa III', tr: '3. kaburga', en: 'Third rib' }, { ust: 'costae', esanlam: { en: ['Rib 3'] } }),
    yapi('sternum', { la: 'Sternum', tr: 'Göğüs kemiği', en: 'Sternum' }, { taraf: 'tek', esanlam: { en: ['Breastbone'] } }),
    yapi('os_temporale', { la: 'Os temporale', tr: 'Şakak kemiği', en: 'Temporal bone' }),
    yapi('vertebra_c3', { la: 'Vertebra cervicalis III', kisa: 'C3', tr: '3. boyun omuru', en: 'Third cervical vertebra' }, { taraf: 'tek' }),
    yapi('femur', { la: 'Os femoris', tr: 'Uyluk kemiği', en: 'Femur' }, { esanlam: { la: ['Femur'], en: ['Thigh bone'] } }),
    yapi('dens_caninus_superior', { la: 'Dens caninus superior', tr: 'Üst köpek dişi', en: 'Upper canine tooth' }, { tur: 'dis' }),
    yapi('phalanx_distalis_pollicis', { la: 'Phalanx distalis pollicis', tr: 'El başparmağının distal falanksı', en: 'Distal phalanx of thumb' }),
  ];
}

/**
 * Tohumlu rastgele sayı üreteci (mulberry32). Sınamalar her çalıştırmada aynı
 * sonucu versin diye Math.random yerine kullanılır.
 * @param {number} tohum
 * @returns {() => number}
 */
export function tohumluRastgele(tohum) {
  let a = tohum >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
