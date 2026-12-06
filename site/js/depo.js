// @ts-check
// Tarayıcıda saklama (localStorage). Hesap yoktur; ilerleme ve seçimler yalnız
// kullanıcının kendi tarayıcısında durur. Depo kapalıysa (gizli gezinme, dolu
// kota) sayfa çalışmaya devam eder, yalnız saklamaz.
import { AYAR } from './ayar.js';

/**
 * @template T
 * @param {string} anahtar
 * @param {T} varsayilan
 * @returns {T}
 */
export function depoOku(anahtar, varsayilan) {
  try {
    const ham = localStorage.getItem(AYAR.depoOneki + anahtar);
    return ham === null ? varsayilan : JSON.parse(ham);
  } catch {
    return varsayilan;
  }
}

/**
 * @param {string} anahtar
 * @param {unknown} deger
 * @returns {boolean} Yazılabildiyse true
 */
export function depoYaz(anahtar, deger) {
  try {
    localStorage.setItem(AYAR.depoOneki + anahtar, JSON.stringify(deger));
    return true;
  } catch {
    return false;
  }
}

/** @param {string} anahtar */
export function depoSil(anahtar) {
  try {
    localStorage.removeItem(AYAR.depoOneki + anahtar);
  } catch {
    // Depo kapalı; yapacak bir şey yok.
  }
}
