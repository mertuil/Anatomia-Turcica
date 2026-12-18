// @ts-check
// Yayın kopyası: site/ klasörünü hedef klasöre kopyalar ve veri dosyalarını
// taslaklardan arındırarak yeniden yazar.
//
// Kullanım (depo kökünde):  node veri-hatti/yayin-verisi.mjs <hedef klasör>
//   Hedef klasör yoksa oluşturulur; varsa boş olmalıdır (üzerine yazılmaz).
//
// Neden: sayfa taslakları zaten göstermez, ama site/veri/ altındaki dosyalar
// onaylanmamış Türkçe adları, onaylanmamış kart metinlerini ve düzenleme
// notlarını da taşır. Yayına site/ değil, bu betiğin ürettiği kopya çıkar
// (belgeler/KARARLAR.md, 42). Kopyada:
//   yapilar.json  FIPAT belgesiyle denetlenmemiş adlar çıkarılır
//   adlar.json    onaylanmamış Türkçe adlar, onaylanmamış kalıpla kurulmuş adlar
//                 ve düzenleme notları çıkarılır
//   kartlar.json  yalnız onaylı kartlar kalır
//   atlas-kartlari.json  yalnız onaylı atlas kartları kalır, düzenleme notları çıkarılır
//   hareketler.json  yalnız onaylı eklemlerin açıklıkları kalır (276)
//   yapisma.json  yeri kuşkulu (taslak) alanlar çıkarılır (276)
//   isaretler.json  adı FIPAT belgesiyle denetlenmemiş işaretler çıkarılır (276)
// Böylece yayın kopyasında taslak görünümü (?taslak=1) de yalnız onaylı içeriği gösterir.
// Betik hiçbir onay bayrağını değiştirmez; yalnız süzer.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { AYAR } from '../site/js/ayar.js';
import { yayinHareketleri } from '../site/js/hareket.js';
import { yayinIsaretleri } from '../site/js/isaret.js';
import { yayinAdlari, yayinAtlasKartlari, yayinKartlari, yayinYapilari } from '../site/js/veri.js';
import { yayinYapismalari } from '../site/js/yapisma.js';
import { semaDogrula } from './sema-dogrula.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** İşletim sisteminin bıraktığı, yayına çıkmayan dosyalar */
const ATLANAN = new Set(['.DS_Store', 'Thumbs.db']);

/** Yayın kopyasında yeniden yazılan dosyalar (site/ klasörüne göre) */
export const SUZULEN_DOSYALAR = [
  'veri/yapilar.json',
  'veri/adlar.json',
  'veri/kartlar.json',
  `veri/${AYAR.kartlarEn}`,
  `veri/${AYAR.atlasKartlari}`,
  `veri/${AYAR.atlasKartlariEn}`,
  `veri/${AYAR.hareket.veri}`,
  `veri/${AYAR.yapisma.veri}`,
  `veri/${AYAR.isaret.veri}`,
  `veri/${AYAR.levhalar}`,
  `veri/${AYAR.quizYolu}`,
];

/**
 * İngilizce kart eklerini yalnızca yayına çıkan kimliklerle süzer.
 * @param {{ kartlar: Record<string, unknown> }} dosya
 * @param {Set<string>} onayliKimlikler
 */
function yayinKartEkiSuz(dosya, onayliKimlikler) {
  return {
    ...dosya,
    kartlar: Object.fromEntries(Object.entries(dosya.kartlar).filter(([id]) => onayliKimlikler.has(id))),
  };
}

/**
 * @param {string} hedef Yayın kopyasının yazılacağı klasör
 * @returns {{ hedef: string, kayit: number, adiYayinda: number, trAd: number, kurulmusAd: number, kart: number,
 *   atlasKarti: number, eklem: number, yapismaAlani: number, isaret: number }}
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

  const oku = (/** @type {string} */ yol) => JSON.parse(readFileSync(path.join(kok, yol), 'utf8'));
  const yapiDosyasi = oku('site/veri/yapilar.json');
  const yayinYapi = yayinYapilari(yapiDosyasi.yapilar);
  const yayinKart = yayinKartlari(oku('site/veri/kartlar.json'));
  const yayinAtlas = yayinAtlasKartlari(oku(`site/veri/${AYAR.atlasKartlari}`));
  const cikti = {
    'veri/yapilar.json': { ...yapiDosyasi, yapilar: yayinYapi },
    'veri/adlar.json': yayinAdlari(oku('site/veri/adlar.json')),
    'veri/kartlar.json': yayinKart,
    [`veri/${AYAR.kartlarEn}`]: yayinKartEkiSuz(oku(`site/veri/${AYAR.kartlarEn}`), new Set(yayinKart.kartlar.map((k) => k.id))),
    [`veri/${AYAR.atlasKartlari}`]: yayinAtlas,
    [`veri/${AYAR.atlasKartlariEn}`]: yayinKartEkiSuz(oku(`site/veri/${AYAR.atlasKartlariEn}`), new Set(yayinAtlas.kartlar.map((k) => k.id))),
    [`veri/${AYAR.hareket.veri}`]: yayinHareketleri(oku(`site/veri/${AYAR.hareket.veri}`)),
    [`veri/${AYAR.yapisma.veri}`]: yayinYapismalari(oku(`site/veri/${AYAR.yapisma.veri}`)),
    [`veri/${AYAR.isaret.veri}`]: yayinIsaretleri(oku(`site/veri/${AYAR.isaret.veri}`)),
    [`veri/${AYAR.levhalar}`]: oku(`site/veri/${AYAR.levhalar}`),
    [`veri/${AYAR.quizYolu}`]: oku(`site/veri/${AYAR.quizYolu}`),
  };
  const semalar = {
    'veri/yapilar.json': 'sema/yapilar.schema.json',
    'veri/adlar.json': 'sema/adlar.schema.json',
    'veri/kartlar.json': 'sema/kartlar.schema.json',
    [`veri/${AYAR.kartlarEn}`]: 'sema/kartlar-en.schema.json',
    [`veri/${AYAR.atlasKartlari}`]: 'sema/atlas-kartlari.schema.json',
    [`veri/${AYAR.atlasKartlariEn}`]: 'sema/atlas-kartlari-en.schema.json',
    [`veri/${AYAR.hareket.veri}`]: 'sema/hareketler.schema.json',
    [`veri/${AYAR.yapisma.veri}`]: 'sema/yapisma.schema.json',
    [`veri/${AYAR.isaret.veri}`]: 'sema/isaretler.schema.json',
    [`veri/${AYAR.levhalar}`]: 'sema/levhalar.schema.json',
    [`veri/${AYAR.quizYolu}`]: 'sema/quiz-yolu.schema.json',
  };
  if (Object.keys(semalar).sort().join() !== [...SUZULEN_DOSYALAR].sort().join()) throw new Error('Süzülen her dosyanın şeması olmalı');
  for (const [dosya, sema] of Object.entries(semalar)) {
    const hatalar = semaDogrula(oku(sema), /** @type {Record<string, unknown>} */ (cikti)[dosya]);
    if (hatalar.length) throw new Error(`Yayın verisi şemaya uymuyor (${dosya}):\n  ${hatalar.join('\n  ')}`);
  }

  mkdirSync(tam, { recursive: true });
  cpSync(site, tam, { recursive: true, filter: (kaynak) => !ATLANAN.has(path.basename(kaynak)) });
  for (const [dosya, icerik] of Object.entries(cikti)) writeFileSync(path.join(tam, dosya), `${JSON.stringify(icerik)}\n`);

  const adlar = cikti['veri/adlar.json'].adlar;
  return {
    hedef: tam,
    kayit: yayinYapi.length,
    adiYayinda: yayinYapi.filter((y) => y.ad).length + adlar.filter((a) => a.kalip).length,
    trAd: adlar.filter((a) => a.tr).length,
    kurulmusAd: adlar.filter((a) => a.kalip).length,
    kart: cikti['veri/kartlar.json'].kartlar.length,
    atlasKarti: cikti[`veri/${AYAR.atlasKartlari}`].kartlar.length,
    eklem: cikti[`veri/${AYAR.hareket.veri}`].eklemler.length,
    yapismaAlani: cikti[`veri/${AYAR.yapisma.veri}`].alanlar.length,
    isaret: cikti[`veri/${AYAR.isaret.veri}`].isaretler.length,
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
    console.log(`Kayıt: ${o.kayit}; adı yayında: ${o.adiYayinda} (kalıpla kurulmuş ${o.kurulmusAd}); onaylı Türkçe ad: ${o.trAd}; onaylı kart: ${o.kart}`);
    console.log(`Onaylı atlas kartı: ${o.atlasKarti}; onaylı eklem: ${o.eklem}; yapışma alanı: ${o.yapismaAlani}; işaret: ${o.isaret}`);
  } catch (hata) {
    console.error(`HATA: ${/** @type {Error} */ (hata).message}`);
    process.exit(1);
  }
}
