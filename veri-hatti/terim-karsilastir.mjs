// @ts-check
// Elle geçirilen TA2 terim tablosunu (veri-hatti/terimler/ta2-fipat.csv),
// Z-Anatomy'nin TA2 tablosuyla (ham/z-anatomy/indirilen/TA2.csv) karşılaştırır.
//
// Neden: FIPAT'ın PDF'leri kopyalamaya karşı korumalı olduğu için terimler
// okunarak elle yazıldı. Yazım yanlışlarını yakalamak için bağımsız bir kopyayla
// karşılaştırmak gerekir. Z-Anatomy'nin tablosu (CC BY-SA 4.0) yalnız bu
// karşılaştırma için okunur; ondan bizim dosyalarımıza veri aktarılmaz.
//
// Kullanım (depo kökünde):  node veri-hatti/terim-karsilastir.mjs
// Fark çıkarsa her biri FIPAT belgesine yeniden bakılarak karara bağlanır;
// Z-Anatomy bazı adları değiştirmiştir (örnek: "Atlas (C1)"), bu yüzden her fark
// bir yanlış değildir.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { csvOku } from './ortak.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bizimYol = path.join(kok, 'veri-hatti/terimler/ta2-fipat.csv');
const zYol = path.join(kok, 'ham/z-anatomy/indirilen/TA2.csv');

if (!existsSync(zYol)) {
  console.error(`Z-Anatomy tablosu yok: ${zYol}\nÖnce VERI-HATTI.md içindeki indirme adımını uygula.`);
  process.exit(2);
}

/** Z-Anatomy tablosu: her satır tek bir tırnaklı alan, içinde noktalı virgülle ayrılmış sütunlar. */
const zAnatomy = new Map();
for (const ham of readFileSync(zYol, 'utf8').replace(/^﻿/, '').split(/\r?\n/)) {
  const satir = ham.startsWith('"') && ham.endsWith('"') ? ham.slice(1, -1) : ham;
  const [kimlik, en, la] = satir.split(';');
  if (/^\d+$/.test(kimlik) && !zAnatomy.has(kimlik)) zAnatomy.set(kimlik, { en, la });
}

const sade = (/** @type {string} */ s) => s.toLocaleLowerCase('en').replace(/\s+/g, ' ').trim();

let fark = 0;
let ayni = 0;
let yok = 0;
for (const t of csvOku(readFileSync(bizimYol, 'utf8'))) {
  const z = zAnatomy.get(t.ta2);
  if (!z) {
    yok++;
    console.log(`${t.ta2}: Z-Anatomy tablosunda yok (bizde: ${t.la} | ${t.en})`);
    continue;
  }
  const laAyni = sade(z.la) === sade(t.la);
  const enAyni = sade(z.en) === sade(t.en);
  if (laAyni && enAyni) {
    ayni++;
    continue;
  }
  fark++;
  if (!laAyni) console.log(`${t.ta2} la: bizde "${t.la}" | Z-Anatomy "${z.la}"`);
  if (!enAyni) console.log(`${t.ta2} en: bizde "${t.en}" | Z-Anatomy "${z.en}"`);
}
console.log(`\n${ayni} satır aynı, ${fark} satırda fark, ${yok} satır Z-Anatomy tablosunda yok.`);
