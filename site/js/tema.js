// @ts-check
// Açık ve koyu görünüm. Kullanıcının seçimi tarayıcıda saklanır; seçim yoksa cihazın
// tercihi izlenir. Seçilen görünüm cihazın tercihiyle aynıysa kayıt silinir: görünüm
// yeniden cihazı izler. İlk uygulama sayfa çizilmeden tema-ilk.js içinde yapılır; bu
// modül seçimi değiştirir. Renklerin kendisi css/ana.css içindedir.
import { depoOku, depoSil, depoYaz } from './depo.js';

/** @typedef {'acik' | 'koyu'} Tema */

/** Saklama anahtarı (depo.js öneki önüne eklenir). */
export const TEMA_ANAHTARI = 'tema';

/** Tarayıcı çubuğunun rengi (meta theme-color): üst çubuğun rengi. */
export const TEMA_RENGI = Object.freeze({ acik: '#f4f7f9', koyu: '#111f2c' });

/**
 * Geçerli görünüm: kayıtlı seçim varsa o, yoksa cihazın tercihi.
 * @param {unknown} kayitli
 * @param {boolean} cihazAcik Cihaz açık görünüm istiyor mu
 * @returns {Tema}
 */
export function temaCoz(kayitli, cihazAcik) {
  if (kayitli === 'acik' || kayitli === 'koyu') return kayitli;
  return cihazAcik ? 'acik' : 'koyu';
}

/**
 * Seçilen görünümün nasıl saklanacağı. Cihazın tercihiyle aynıysa saklanmaz (null):
 * kayıt silinir ve görünüm cihazı izlemeye döner.
 * @param {Tema} secilen
 * @param {boolean} cihazAcik
 * @returns {Tema | null}
 */
export function saklanacakTema(secilen, cihazAcik) {
  return secilen === (cihazAcik ? 'acik' : 'koyu') ? null : secilen;
}

const cihazSorgusu = () => window.matchMedia?.('(prefers-color-scheme: light)');

/** Cihaz açık görünüm istiyor mu. */
export function cihazAcikMi() {
  return cihazSorgusu()?.matches === true;
}

/** @returns {Tema} */
export function gecerliTema() {
  return temaCoz(depoOku(TEMA_ANAHTARI, null), cihazAcikMi());
}

/** Görünümü sayfaya uygular. @param {Tema} tema */
export function temaUygula(tema) {
  document.documentElement.dataset.tema = tema;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', TEMA_RENGI[tema]);
}

/** Kullanıcının seçimi: uygular ve saklar. @param {Tema} tema */
export function temaSec(tema) {
  const saklanacak = saklanacakTema(tema, cihazAcikMi());
  if (saklanacak) depoYaz(TEMA_ANAHTARI, saklanacak);
  else depoSil(TEMA_ANAHTARI);
  temaUygula(tema);
}

/**
 * Cihazın tercihi değişince, kullanıcı bir seçim saklamamışsa görünümü günceller.
 * @param {(tema: Tema) => void} degisti
 */
export function cihazTercihiniIzle(degisti) {
  cihazSorgusu()?.addEventListener('change', () => {
    const tema = gecerliTema();
    temaUygula(tema);
    degisti(tema);
  });
}
