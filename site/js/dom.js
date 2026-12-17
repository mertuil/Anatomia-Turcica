// @ts-check
// Küçük DOM yardımcıları. Veriden gelen metin her zaman textContent ile yazılır;
// innerHTML kullanılmaz.

/**
 * Öğe üretir.
 * @param {string} etiket
 * @param {Record<string, string | boolean | number | null | undefined | ((e: any) => void)>} [ozellikler]
 *   "sinif" class olur; "on..." ile başlayanlar olay dinleyicisidir; false ve null atlanır.
 * @param {...(Node | string | null | undefined | false)} cocuklar
 * @returns {HTMLElement}
 */
export function el(etiket, ozellikler = {}, ...cocuklar) {
  const oge = document.createElement(etiket);
  for (const [ad, deger] of Object.entries(ozellikler)) {
    if (deger === false || deger === null || deger === undefined) continue;
    if (typeof deger === 'function') oge.addEventListener(ad.replace(/^on/, '').toLowerCase(), deger);
    else if (ad === 'sinif') oge.className = String(deger);
    else if (deger === true) oge.setAttribute(ad, '');
    else oge.setAttribute(ad, String(deger));
  }
  for (const c of cocuklar) {
    if (c === null || c === undefined || c === false) continue;
    oge.append(c);
  }
  return oge;
}

/**
 * Öğenin içini boşaltıp yeni çocukları koyar.
 * @param {Element} oge
 * @param {...(Node | string | null | undefined | false)} cocuklar
 */
export function doldur(oge, ...cocuklar) {
  oge.replaceChildren(...cocuklar.filter((c) => c !== null && c !== undefined && c !== false).map((c) => /** @type {Node | string} */ (c)));
}

/** @param {string} id @returns {HTMLElement} */
export function bul(id) {
  const oge = document.getElementById(id);
  if (!oge) throw new Error(`Sayfada #${id} yok`);
  return oge;
}

const SIMGELER = /** @type {const} */ ({
  ara: 'M10.5 4a6.5 6.5 0 1 0 4.1 11.6l4.4 4.4 1.4-1.4-4.4-4.4A6.5 6.5 0 0 0 10.5 4Zm0 2a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z',
  menu: 'M4 6h16v2H4V6Zm0 5h16v2H4v-2Zm0 5h16v2H4v-2Z',
  kapat: 'M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6 6.4 5Z',
  on: 'M12 3.2 2.5 11h2.7v9.3h5.3v-6h3v6h5.3V11h2.7L12 3.2Z',
  izole: 'M4 4h6v2H6v4H4V4Zm10 0h6v6h-2V6h-4V4ZM4 14h2v4h4v2H4v-6Zm14 0h2v6h-6v-2h4v-4Zm-6-5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z',
  gizle: 'm4.3 3 16.7 16.7-1.4 1.4-3.2-3.2A10.6 10.6 0 0 1 12 19c-5 0-8.7-3.4-10-7 0.6-1.7 1.8-3.4 3.4-4.7L2.9 4.4 4.3 3Zm2.5 5.7A8.4 8.4 0 0 0 4.2 12c1.2 2.6 4 5 7.8 5 1 0 2-0.2 2.8-0.5l-1.7-1.7a3.5 3.5 0 0 1-4.9-4.9L6.8 8.7ZM12 5c5 0 8.7 3.4 10 7-0.5 1.4-1.4 2.8-2.6 4l-1.4-1.4A8.2 8.2 0 0 0 19.8 12C18.6 9.4 15.8 7 12 7c-0.6 0-1.2 0.1-1.7 0.2L8.7 5.6A10.4 10.4 0 0 1 12 5Z',
  goster: 'M12 5c5 0 8.7 3.4 10 7-1.3 3.6-5 7-10 7S3.3 15.6 2 12c1.3-3.6 5-7 10-7Zm0 2C8.2 7 5.4 9.4 4.2 12c1.2 2.6 4 5 7.8 5s6.6-2.4 7.8-5C18.6 9.4 15.8 7 12 7Zm0 1.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Z',
  geri: 'M9 5 3 11l6 6v-4h5a4 4 0 0 1 0 8h-3v2h3a6 6 0 0 0 0-12H9V5Z',
  odak: 'M11 2h2v3.1A7 7 0 0 1 18.9 11H22v2h-3.1A7 7 0 0 1 13 18.9V22h-2v-3.1A7 7 0 0 1 5.1 13H2v-2h3.1A7 7 0 0 1 11 5.1V2Zm1 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z',
  quiz: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm0 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 2.5c2 0 3.5 1.3 3.5 3 0 1.4-0.9 2.1-1.7 2.7-0.6 0.4-0.8 0.7-0.8 1.3h-2c0-1.4 0.7-2.1 1.5-2.7 0.6-0.4 1-0.7 1-1.3 0-0.6-0.6-1-1.5-1s-1.5 0.5-1.6 1.3l-2-0.3C8.7 7.7 10.1 6.5 12 6.5ZM11 15h2v2h-2v-2Z',
  bilgi: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm0 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm-1 6h2v7h-2v-7Zm0-3h2v2h-2V7Z',
  hesap: 'M12 12a4.2 4.2 0 1 0-4.2-4.2A4.2 4.2 0 0 0 12 12Zm0 2c-4.1 0-7.5 2.1-7.5 4.8V21h15v-2.2c0-2.7-3.4-4.8-7.5-4.8Z',
  katman: 'm12 3 9 5-9 5-9-5 9-5Zm-6.9 8.4L12 15.2l6.9-3.8L21 12.6l-9 5-9-5 2.1-1.2Zm0 4L12 19.2l6.9-3.8L21 16.6l-9 5-9-5 2.1-1.2Z',
  ayrinti: 'M12 3 21 20H3L12 3Zm0 4.2L6.4 18h11.2L12 7.2Zm0 3.3 2.9 5.5H9.1l2.9-5.5Z',
  ok: 'M7.4 8.3 12 12.9l4.6-4.6L18 9.7l-6 6-6-6 1.4-1.4Z',
  /** Açık ve koyu görünüm: yarısı dolu daire */
  tema: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm0 2a8 8 0 1 0 0 16V4Z',
  /** Hata bildirme: bayrak */
  hata: 'M5 3h2v18H5V3Zm3 1h10l-2 3.5 2 3.5H8V4Z',
  /** Sahnedeki yapıların listesi */
  liste: 'M4 5h2v2H4V5Zm4 0h12v2H8V5ZM4 11h2v2H4v-2Zm4 0h12v2H8v-2ZM4 17h2v2H4v-2Zm4 0h12v2H8v-2Z',
  /** Karşılaştırma: biri dolu iki sütun */
  karsilastir: 'M3 5h8v14H3V5Zm10 0h8v14h-8V5Zm2 2v10h4V7h-4Z',
  /** Sahneler: dört kare */
  sahne: 'M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z',
  /** Kesit: yarısı dolu kutu ve onu kesen düzlem */
  goruntu: 'M3 4h18v16H3V4Zm2 2v12h14V6H5Zm7 1.5c2.9 0 5 2 5 4.5s-2.1 4.5-5 4.5-5-2-5-4.5 2.1-4.5 5-4.5Zm0 2c-1.7 0-3 1.1-3 2.5s1.3 2.5 3 2.5 3-1.1 3-2.5-1.3-2.5-3-2.5Z',
  /** Küp (voksel) görünümü: eş ölçülü bir küp */
  voksel: 'M12 2 21 7v10l-9 5-9-5V7l9-5Zm0 2.3L5.6 7.8l6.4 3.5 6.4-3.5L12 4.3ZM5 9.5v6.3l6 3.4v-6.4L5 9.5Zm14 0-6 3.3v6.4l6-3.4V9.5Z',
  /** 2B levha: kâğıt, üstünde bir yapı ve etiket çizgisi */
  levha: 'M4 3h16v18H4V3Zm2 2v14h12V5H6Zm3 4.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Zm3.5 1.75h4.5v1.5h-4.5v-1.5Z',
  kesit: 'M4 4h16v16H4V4Zm2 2v5.1L17.1 6H6Zm12 1.9L6 13.5V18h12V7.9ZM2 12.6l20-9.3.8 1.8-20 9.3-.8-1.8Z',
  /** Keşfet: kolları yana açık duran insan (3B model) */
  kesfet: 'M12 2a2.2 2.2 0 1 1 0 4.4A2.2 2.2 0 0 1 12 2ZM5 8h14v2h-5v4l1.7 7.5h-2.1L12 16l-1.6 5.5H8.3L10 14v-4H5V8Z',
  /** Diğer: üç nokta */
  diger: 'M5 10.2a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6Zm7 0a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6Zm7 0a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6Z',
  /** Paneli daralt: sola iki ok */
  daralt: 'M11.6 6 13 7.4 8.4 12l4.6 4.6-1.4 1.4-6-6 6-6Zm6 0L19 7.4 14.4 12l4.6 4.6-1.4 1.4-6-6 6-6Z',
  /** Sağa ok (açılan satır) */
  sag: 'M9.4 6 15.4 12l-6 6L8 16.6 12.6 12 8 7.4 9.4 6Z',
  /** Yukarı ok */
  yukari: 'M12 8.3 18 14.3l-1.4 1.4-4.6-4.6-4.6 4.6L6 14.3l6-6Z',
  /** Ekle: artı */
  arti: 'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6V5Z',
  /** Yakınlaştırma: eksi */
  eksi: 'M5 11h14v2H5v-2Z',
  /** Tam ekran: dört köşe */
  tamEkran: 'M4 4h6v2H6v4H4V4Zm10 0h6v6h-2V6h-4V4ZM4 14h2v4h4v2H4v-6Zm14 0h2v6h-6v-2h4v-4Z',
  /** Quiz yolu: yıldız (açık ünite), kilit, kupa (bölüm sonu), onay (geçilen ünite) */
  yildiz: 'M12 2.8 14.8 8.7l6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8L12 2.8Z',
  kilit: 'M7 10V7.5a5 5 0 0 1 10 0V10h1.5v11h-13V10H7Zm2 0h6V7.5a3 3 0 0 0-6 0V10Z',
  kupa: 'M7 3h10v2h3v3a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.9V18h3v2H8v-2h3v-3.1A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5h3V3Zm0 4H6v1a2 2 0 0 0 1 1.7V7Zm10 0v2.7A2 2 0 0 0 18 8V7h-1Z',
  /** Ustalaşılan ders: taç */
  tac: 'M3 7.5 7.6 11 12 4.5l4.4 6.5L21 7.5 19.3 18H4.7L3 7.5Zm2 12h14v2H5v-2Z',
  onay: 'M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6L20.1 8.4 18.7 7l-9.2 9.2Z',
  /** Sola ok (önceki) */
  sol: 'M14.6 6 16 7.4 11.4 12l4.6 4.6-1.4 1.4-6-6 6-6Z',
  /** Eklem hareketi: dönme oku */
  hareket: 'M12 4a8 8 0 0 1 7.7 5.8l1.8-1 1 1.7-4.5 2.6-2.6-4.5 1.7-1 .7 1.1A6 6 0 0 0 6 12H4a8 8 0 0 1 8-8Zm-1.5 9.5a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0ZM4.6 15l1.8-.9A6 6 0 0 0 18 12h2a8 8 0 0 1-15.4 3Z',
});

/**
 * Tek renkli simge (kendi çizimimiz, 24x24).
 * @param {keyof typeof SIMGELER} ad
 * @returns {SVGSVGElement}
 */
export function simge(ad) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.classList.add('simge');
  const yol = document.createElementNS(ns, 'path');
  yol.setAttribute('d', SIMGELER[ad]);
  yol.setAttribute('fill', 'currentColor');
  svg.append(yol);
  return svg;
}
