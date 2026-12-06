// @ts-check
// Veri hattı betiklerinin ortak yardımcıları. Bağımlılık yoktur.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const depoKoku = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Ham dosyaların klasörü (ham/). Depoya girmez. Sırasıyla: HAM ortam değişkeni,
 * depo kökündeki ham/, betik bir çalışma kopyasında (git worktree) çalışıyorsa
 * ana kopyadaki ham/.
 * @returns {string | null} Klasör yoksa null
 */
export function hamKlasoru() {
  if (process.env.HAM) return existsSync(process.env.HAM) ? path.resolve(process.env.HAM) : null;
  const yerel = path.join(depoKoku, 'ham');
  if (existsSync(yerel)) return yerel;
  try {
    const ortak = execFileSync('git', ['-C', depoKoku, 'rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    const ana = path.join(path.dirname(ortak), 'ham');
    if (ortak && existsSync(ana)) return ana;
  } catch {
    // git yoksa ya da depo değilse ham klasörü bulunamamış sayılır
  }
  return null;
}

/**
 * Latince addan yapı kimliği üretir: küçük harf, ASCII, alt çizgi. Tekil kas
 * adlarında baştaki "Musculus" atılır (levator_scapulae); TA2'nin değişken
 * yapılar için kullandığı parantez kimliğe girmez.
 * @param {string} la
 * @returns {string}
 */
export function kimlikUret(la) {
  return la
    .replace(/[()]/gu, ' ')
    .trim()
    .replace(/^Musculus\s+/u, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, '_')
    .replace(/^_+|_+$/gu, '');
}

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

/**
 * CSV alanını yazar: virgül, tırnak ya da satır sonu içeriyorsa tırnağa alır.
 * @param {unknown} deger
 * @returns {string}
 */
export function csvAlan(deger) {
  const s = deger == null ? '' : String(deger);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * Kayıt listesini CSV metnine çevirir (ilk satır başlık).
 * @param {string[]} basliklar
 * @param {Record<string, unknown>[]} satirlar
 * @returns {string}
 */
export function csvYaz(basliklar, satirlar) {
  const govde = satirlar.map((s) => basliklar.map((b) => csvAlan(s[b])).join(','));
  return `${[basliklar.join(','), ...govde].join('\n')}\n`;
}
