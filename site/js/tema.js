// @ts-check
// Açık ve koyu görünüm. Varsayılan koyudur (306. karar); açık görünüm düğmeyle seçilir ve
// tarayıcıda saklanır. Cihazın açık ya da koyu tercihine bakılmaz. İlk uygulama sayfa
// çizilmeden tema-ilk.js içinde yapılır; bu modül seçimi değiştirir. Renklerin kendisi
// css/ana.css içindedir.
import { depoOku, depoSil, depoYaz } from './depo.js';

/** @typedef {'acik' | 'koyu'} Tema */

/** Saklama anahtarı (depo.js öneki önüne eklenir). */
export const TEMA_ANAHTARI = 'tema';

/** Tarayıcı çubuğunun rengi (meta theme-color): üst çubuğun rengi. */
export const TEMA_RENGI = Object.freeze({ acik: '#f4f7f9', koyu: '#111f2c' });

/**
 * Geçerli görünüm: kayıtlı seçim varsa o, yoksa koyu.
 * @param {unknown} kayitli
 * @returns {Tema}
 */
export function temaCoz(kayitli) {
  return kayitli === 'acik' ? 'acik' : 'koyu';
}

/**
 * Seçilen görünümün nasıl saklanacağı. Varsayılan (koyu) saklanmaz: kayıt silinir.
 * @param {Tema} secilen
 * @returns {Tema | null}
 */
export function saklanacakTema(secilen) {
  return secilen === 'koyu' ? null : secilen;
}

/** @returns {Tema} */
export function gecerliTema() {
  return temaCoz(depoOku(TEMA_ANAHTARI, null));
}

/** Görünümü sayfaya uygular. @param {Tema} tema */
export function temaUygula(tema) {
  document.documentElement.dataset.tema = tema;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', TEMA_RENGI[tema]);
}

/** Kullanıcının seçimi: uygular ve saklar. @param {Tema} tema */
export function temaSec(tema) {
  const saklanacak = saklanacakTema(tema);
  if (saklanacak) depoYaz(TEMA_ANAHTARI, saklanacak);
  else depoSil(TEMA_ANAHTARI);
  temaUygula(tema);
}

