// @ts-check
// Tarayıcıda saklama (localStorage). Hesapsız kullanımda veriler yalnız kullanıcının kendi
// tarayıcısında durur; giriş yapıldığında isteğe bağlı bulut eşitlemesi dinleyiciyle tetiklenir.
// Depo kapalıysa (gizli gezinme, dolu kota) sayfa çalışmaya devam eder, yalnız saklamaz.
import { AYAR } from './ayar.js';

/** @type {Set<(anahtar: string) => void>} */
const dinleyiciler = new Set();

/**
 * Depo değiştiğinde çağrılacak dinleyici ekler; kaldırma işlevi döner.
 * @param {(anahtar: string) => void} fn
 * @returns {() => void}
 */
export function depoDinle(fn) {
  dinleyiciler.add(fn);
  return () => dinleyiciler.delete(fn);
}

/**
 * Verilen önekle başlayan depo anahtarlarını (ör. 'levha:', 'goruntu:') döndürür.
 * @param {string} onek
 * @returns {string[]}
 */
export function depoAnahtarlar(onek) {
  /** @type {string[]} */
  const sonuc = [];
  try {
    const tamOnek = AYAR.depoOneki + onek;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(tamOnek)) sonuc.push(k.slice(AYAR.depoOneki.length));
    }
  } catch {
    // Depo kapalı.
  }
  return sonuc;
}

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
    for (const fn of dinleyiciler) {
      try { fn(anahtar); } catch {}
    }
    return true;
  } catch {
    return false;
  }
}

/** @param {string} anahtar */
export function depoSil(anahtar) {
  try {
    localStorage.removeItem(AYAR.depoOneki + anahtar);
    for (const fn of dinleyiciler) {
      try { fn(anahtar); } catch {}
    }
  } catch {
    // Depo kapalı; yapacak bir şey yok.
  }
}
