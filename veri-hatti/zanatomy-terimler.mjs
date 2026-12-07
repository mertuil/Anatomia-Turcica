// @ts-check
// Z-Anatomy'nin TA2 tablosundan, yapı tablolarımızda geçen kimliklerin
// Latince ve İngilizce adlarını çıkarır: veri-hatti/terimler/ta2-zanatomy.csv
//
// Kullanım (depo kökünde):  node veri-hatti/zanatomy-terimler.mjs
// Girdi:  ham/z-anatomy/indirilen/TA2.csv (depoya girmez; VERI-HATTI.md)
//         veri-hatti/yapilar/*.csv ve veri-hatti/esleme/isaret-esleme.csv (hangi TA2
//         kimliklerinin gerektiği: yapılar ve kemik işaretleri)
// Çıktı:  veri-hatti/terimler/ta2-zanatomy.csv (ta2, la, en), CC BY-SA 4.0
//
// Adlar tablodaki yazımıyla, değiştirilmeden alınır (yazım hataları ve
// Z-Anatomy'nin eklediği parantezler dahil). Yayına giren ad buradan değil,
// FIPAT'ın belgesiyle karşılaştırıldıktan sonra ta2-fipat.csv tablosundan gelir
// (belgeler/KARARLAR.md, 36 ve 46). Yıldızlı kimlikler (906*11 gibi) TA2 terimi
// değildir ve alınmaz (47. karar).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { csvOku, csvYaz, hamKlasoru } from './ortak.mjs';
import { ZANATOMY_TABLOSU, tablolariOku } from './yapilar-uret.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Z-Anatomy'nin TA2 tablosunu okur. Her satır tek bir tırnaklı alandır; içinde
 * noktalı virgülle ayrılmış sütunlar vardır: kimlik, İngilizce, Latince, öbür diller.
 * @param {string} metin
 * @returns {Map<string, { en: string, la: string }>} Kimlikten (yıldızlılar dahil) adlara
 */
export function zAnatomyTablosu(metin) {
  /** @type {Map<string, { en: string, la: string }>} */
  const tablo = new Map();
  for (const ham of metin.replace(/^﻿/u, '').split(/\r?\n/u)) {
    const satir = ham.startsWith('"') && ham.endsWith('"') ? ham.slice(1, -1) : ham;
    const [kimlik, en, la] = satir.split(';');
    if (/^\d+(\*\d+)?$/u.test(kimlik ?? '') && !tablo.has(kimlik)) tablo.set(kimlik, { en: (en ?? '').trim(), la: (la ?? '').trim() });
  }
  return tablo;
}

/** @returns {string | null} Ham tablonun yolu; ham klasörü yoksa null */
export function zAnatomyYolu() {
  const ham = hamKlasoru();
  return ham ? path.join(ham, 'z-anatomy/indirilen/TA2.csv') : null;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const yol = zAnatomyYolu();
  if (!yol) {
    console.error('Ham klasörü (ham/) bulunamadı. Önce VERI-HATTI.md içindeki indirme adımını uygula.');
    process.exit(2);
  }
  const tablo = zAnatomyTablosu(readFileSync(yol, 'utf8'));
  // Kemik işaretlerinin kimlikleri işaret eşleme tablosundan gelir (VERI-HATTI.md, "Kemik işaretleri").
  const isaretYolu = path.join(kok, 'veri-hatti/esleme/isaret-esleme.csv');
  const isaretler = existsSync(isaretYolu) ? csvOku(readFileSync(isaretYolu, 'utf8')).filter((s) => s.islem !== 'disarida').map((s) => s.ta2) : [];
  const kimlikler = [...new Set([...tablolariOku().map(({ satir }) => satir.ta2), ...isaretler].filter((k) => /^\d+$/u.test(k)))].map(Number).sort((a, b) => a - b);
  const satirlar = [];
  const yok = [];
  for (const k of kimlikler) {
    const z = tablo.get(String(k));
    if (z) satirlar.push({ ta2: k, la: z.la, en: z.en });
    else yok.push(k);
  }
  writeFileSync(path.join(kok, ZANATOMY_TABLOSU), csvYaz(['ta2', 'la', 'en'], satirlar));
  console.log(`${ZANATOMY_TABLOSU}: ${satirlar.length} terim (Z-Anatomy tablosunda ${tablo.size} satır)`);
  if (yok.length) console.log(`Z-Anatomy tablosunda bulunmayan kimlikler: ${yok.join(', ')}`);
}
