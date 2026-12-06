// @ts-check
// Veri hattı betiklerinin ortak yardımcıları. Bağımlılık yoktur.

/**
 * Basit CSV okuyucu: virgülle ayrılmış, ilk satırı başlık olan dosyalar için.
 * Çift tırnaklı alanları ve tırnak içindeki virgülü tanır.
 * @param {string} metin
 * @returns {Record<string, string>[]}
 */
export function csvOku(metin) {
  /** @type {string[][]} */
  const satirlar = [];
  let alan = '';
  /** @type {string[]} */
  let satir = [];
  let tirnakta = false;
  const m = metin.replace(/^﻿/, '');
  for (let i = 0; i < m.length; i++) {
    const c = m[i];
    if (tirnakta) {
      if (c === '"' && m[i + 1] === '"') {
        alan += '"';
        i++;
      } else if (c === '"') {
        tirnakta = false;
      } else {
        alan += c;
      }
    } else if (c === '"') {
      tirnakta = true;
    } else if (c === ',') {
      satir.push(alan);
      alan = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && m[i + 1] === '\n') i++;
      satir.push(alan);
      alan = '';
      if (satir.some((a) => a !== '')) satirlar.push(satir);
      satir = [];
    } else {
      alan += c;
    }
  }
  if (alan !== '' || satir.length) {
    satir.push(alan);
    if (satir.some((a) => a !== '')) satirlar.push(satir);
  }
  const [baslik, ...govde] = satirlar;
  return govde.map((s) => Object.fromEntries(baslik.map((ad, i) => [ad, (s[i] ?? '').trim()])));
}

/**
 * Noktalı virgülle ayrılmış listeyi diziye çevirir; boşları atar.
 * @param {string | undefined} metin
 * @returns {string[]}
 */
export function listeAyir(metin) {
  return (metin ?? '').split(';').map((s) => s.trim()).filter(Boolean);
}

/**
 * GLB dosyasının JSON bölümünü okur (ikili bölümü yüklemez).
 * @param {Buffer} tampon
 * @returns {any}
 */
export function glbJson(tampon) {
  if (tampon.readUInt32LE(0) !== 0x46546c67) throw new Error('GLB değil');
  const uzunluk = tampon.readUInt32LE(12);
  const tur = tampon.readUInt32LE(16);
  if (tur !== 0x4e4f534a) throw new Error('GLB: ilk bölüm JSON değil');
  return JSON.parse(tampon.subarray(20, 20 + uzunluk).toString('utf8'));
}
