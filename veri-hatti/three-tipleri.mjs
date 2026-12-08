// @ts-check
// Toplu tip denetimi (npm run tip) için three.js'in ad listesini üretir:
// tipler/three.d.ts
//
// Kullanım (depo kökünde):  node veri-hatti/three-tipleri.mjs
// three.js sürümü değişince (veri-hatti/kitaplik-guncelle.sh) yeniden çalıştırılır.
//
// Neden: three.js depoda küçültülmüş betik olarak durur (site/kitaplik/three/) ve tür
// bildirimi taşımaz. Kitaplığın dışa aktardığı her ad burada hem değer hem tür
// olarak "any" bildirilir; böylece kendi modüllerimiz denetlenirken kitaplığın
// adları tanınır (yanlış yazılan bir sınıf adı yakalanır), ama kitaplığın
// arayüzü (hangi sınıfın hangi alanı var) denetlenmez. Çıktı yalnız geliştirme
// içindir; yayına girmez.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KAYNAKLAR = ['site/kitaplik/three/build/three.core.js', 'site/kitaplik/three/build/three.module.js'];
const HEDEF = 'tipler/three.d.ts';

/** @type {Set<string>} */
const adlar = new Set();
for (const dosya of KAYNAKLAR) {
  const metin = readFileSync(path.join(kok, dosya), 'utf8');
  // Dosyalar küçültülmüştür (kitaplik-guncelle.sh): dışa aktarma bildirimi satır başında ya da
  // ";" veya "}" ardından gelir.
  for (const blok of metin.matchAll(/(?:^|[;}])\s*export\s*\{([^}]*)\}/gmu)) {
    for (const parca of blok[1].split(',')) {
      // "ic as dis" biçiminde dışa aktarılan adın dıştaki adı alınır.
      const ad = parca.trim().split(/\s+as\s+/u).pop();
      if (ad && /^[A-Za-z_$][\w$]*$/u.test(ad)) adlar.add(ad);
    }
  }
}
if (adlar.size < 100) throw new Error(`three.js'in dışa aktardığı adlar okunamadı (${adlar.size} ad)`);

const surum = readFileSync(path.join(kok, 'site/kitaplik/three/SURUM.txt'), 'utf8').match(/\d+\.\d+\.\d+/u)?.[0] ?? '?';
const satirlar = [
  '// Bu dosya "node veri-hatti/three-tipleri.mjs" ile üretilir; elle düzenlenmez.',
  `// three.js ${surum}: kitaplığın dışa aktardığı ${adlar.size} ad, hem değer hem tür olarak "any".`,
  '// Yalnız toplu tip denetimi (npm run tip) içindir; yayına girmez.',
  "declare module 'three' {",
  ...[...adlar].sort().flatMap((ad) => [`  export const ${ad}: any;`, `  export type ${ad} = any;`]),
  '}',
  '',
  '// Eklentiler (yükleyici, kamera denetimi, sıkıştırma çözücü) denetlenmez.',
  "declare module 'three/addons/*';",
  '',
];
writeFileSync(path.join(kok, HEDEF), satirlar.join('\n'));
console.log(`${HEDEF}: three.js ${surum}, ${adlar.size} ad`);
