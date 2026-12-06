// @ts-check
// Yayın kopyası: site/ klasörünü hedef klasöre kopyalar ve yapı dosyasını
// yalnız onaylı kayıtları içerecek biçimde yeniden yazar.
//
// Kullanım (depo kökünde):  node veri-hatti/yayin-verisi.mjs <hedef klasör>
//   Hedef klasör yoksa oluşturulur; varsa boş olmalıdır (üzerine yazılmaz).
//
// Neden: sayfa onaysız kaydı zaten göstermez, ama site/veri/yapilar.json
// taslak adları, taslak kart metinlerini ve düzenleme notlarını da taşır.
// belgeler/YAYIN.md "yayın sürümünde yalnız onaylı kayıtlar bulunur" der; bu
// yüzden yayına site/ değil, bu betiğin ürettiği kopya çıkar. Betik hiçbir
// onay bayrağını değiştirmez; yalnız süzer.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { yayinVerisi } from '../site/js/veri.js';
import { semaDogrula } from './sema-dogrula.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VERI_DOSYASI = 'veri/yapilar.json';
/** İşletim sisteminin bıraktığı, yayına çıkmayan dosyalar */
const ATLANAN = new Set(['.DS_Store', 'Thumbs.db']);

/**
 * @param {string} hedef Yayın kopyasının yazılacağı klasör
 * @returns {{ toplam: number, yayinlanan: number, kartli: number, hedef: string }}
 */
export function yayinKopyasi(hedef) {
  const site = path.join(kok, 'site');
  const tam = path.resolve(hedef);
  const goreli = path.relative(kok, tam);
  if (tam === kok || goreli === 'site' || goreli.startsWith(`site${path.sep}`)) {
    throw new Error('Hedef, depo kökü ya da site/ klasörü olamaz');
  }
  if (existsSync(tam) && readdirSync(tam).length > 0) {
    throw new Error(`Hedef klasör boş değil: ${tam}`);
  }

  const dosya = JSON.parse(readFileSync(path.join(site, VERI_DOSYASI), 'utf8'));
  const yapilar = yayinVerisi(dosya.yapilar);
  const cikti = { ...dosya, yapilar };
  const sema = JSON.parse(readFileSync(path.join(kok, 'sema/yapilar.schema.json'), 'utf8'));
  const hatalar = semaDogrula(sema, cikti);
  if (hatalar.length) throw new Error(`Yayın verisi şemaya uymuyor:\n  ${hatalar.join('\n  ')}`);

  mkdirSync(tam, { recursive: true });
  cpSync(site, tam, { recursive: true, filter: (kaynak) => !ATLANAN.has(path.basename(kaynak)) });
  writeFileSync(path.join(tam, VERI_DOSYASI), `${JSON.stringify(cikti)}\n`);

  return {
    toplam: dosya.yapilar.length,
    yayinlanan: yapilar.length,
    kartli: yapilar.filter((y) => y.kart).length,
    hedef: tam,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const hedef = process.argv[2];
  if (!hedef) {
    console.error('Kullanım: node veri-hatti/yayin-verisi.mjs <hedef klasör>');
    process.exit(2);
  }
  try {
    const o = yayinKopyasi(hedef);
    console.log(`Yayın kopyası: ${o.hedef}`);
    console.log(`Kayıt: ${o.yayinlanan} / ${o.toplam} (yalnız onaylılar); kart metni olan: ${o.kartli}`);
    if (o.yayinlanan === 0) console.log('Not: onaylı kayıt yok. Sayfa modeli önizleme olarak gösterir; hiçbir yapı seçilemez.');
  } catch (hata) {
    console.error(`HATA: ${/** @type {Error} */ (hata).message}`);
    process.exit(1);
  }
}
