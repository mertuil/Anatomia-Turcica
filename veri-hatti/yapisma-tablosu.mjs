// @ts-check
// Kas yapışma alanlarının eşleme tablosunu ve sayfanın yapışma verisini üretir
// (VERI-HATTI.md, "Yapışma alanları"; belgeler/KARARLAR.md, 154-157).
//
// Kullanım (depo kökünde):  node veri-hatti/yapisma-tablosu.mjs [--rapor]
//   --rapor   Dosya yazmaz, yalnız özeti ve uyarıları gösterir
//
// Girdi:
//   ham/z-anatomy/envanter/yapisma.json   Alanların envanteri (yapisma-aktar.py --incele üretir;
//                                         depoya girmez)
//   veri-hatti/kurallar/yapisma.json      Kurallar (aşağıda)
//   veri-hatti/esleme/kas-esleme.csv      Kas adlarının kayıtları
//   veri-hatti/esleme/*-esleme.csv        Kemiklerin (alanın üst nesnesi) kayıtları
//   site/veri/yapilar.json                Kayıtların türü ve tarafı
// Çıktı:
//   veri-hatti/esleme/yapisma-esleme.csv  Her alan nesnesi için bir satır (aynalanan yan için bir
//                                         satır daha); yapisma-aktar.py modeli bu tablodan yazar
//   site/veri/yapisma.json                Sayfanın verisi; yalnız tablodan üretilir (yapismaVerisi),
//                                         dogrula.mjs aynı olduğunu denetler
//
// Kaynakta her alanın adı "<kas adı>.<o|e><sıra><l|r>" biçimindedir: o origo, e insersiyo
// (malzemesi de "Origin..." ya da "End..." ile başlar), l sol, r sağ. Alan üzerinde durduğu
// kemiğe bağlıdır. Betik:
//   - kas adını kas eşleme tablosundan (ya da kurallardan) bir ya da birden çok kayda bağlar;
//   - yanı adından değil konumundan okur (Blender'da +X hastanın soludur); kaynakta birkaç
//     alanın yan soneki terstir;
//   - kemiğin kaydını eşleme tablolarından bulur; çift kemikte kemiğin yanı alanın yanıdır
//     (kaynakta birkaç alan öbür yanın kemiğine bağlıdır);
//   - kaynakta yalnız bir yanı bulunan alanın öbür yanını "aynala" satırıyla ekler;
//   - türü adından alır; ad ile malzemenin çeliştiği alanda kural ister.
//
// Kural dosyası:
//   kokler    Kas adı (yan ve sıra soneki olmadan, kaynaktaki gibi) -> kural
//   alanlar   Alan adı ("Pronator teres.o", "Serratus anterior muscle.e2"; yan soneki olmadan,
//             iki yana birden uyar) -> kural. Alan kuralı kas adının kuralını alan alan ezer.
//   Kural alanları:
//     yapi      Bağlanan kayıt ya da kayıtlar (liste: ortak kirişler). Verilmezse kas eşleme
//               tablosundaki kayıt
//     tur       "origo" | "insersiyo" | "tutunma" (bağlar: origo ve insersiyo ayrımı yok).
//               Sahibinin onayladığı tür düzeltmeleri de buraya yazılır
//     onay      { oneri, neden }: türü kaynakta kendisiyle çelişen ya da standart tanımla
//               uyuşmayan alan. Tür sahibi onaylayana kadar "belirsiz" yazılır ve sayfada
//               "onay bekliyor" olarak görünür. oneri: "origo" | "insersiyo" | "ters" (adın
//               verdiği türün tersi)
//     disarida  Gerekçe: alan modele ve veriye alınmaz
//     taslak    Gerekçe: yeri kuşkulu alan; sahibi bakana kadar yalnız taslak görünümünde
//               gösterilir (tablonun "yayin" sütunu "taslak"; KARARLAR.md, 209)
//     not       Tabloya yazılan açıklama
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { csvOku, csvYaz, hamKlasoru, listeAyir } from './ortak.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const YAPISMA_TABLOSU = 'veri-hatti/esleme/yapisma-esleme.csv';
export const YAPISMA_DOSYASI = 'site/veri/yapisma.json';
const KURAL_DOSYASI = 'veri-hatti/kurallar/yapisma.json';
const ESLEME_KLASORU = 'veri-hatti/esleme';
/** Konumdan yan okunurken orta hat payı (metre): bu kadar ortaya yakın alanda yan adından alınır. */
const ORTA_HAT_PAYI = 0.0005;
/** Yapışma alanı bağlanabilen kayıt türleri. */
export const YAPISMA_KAYIT_TURLERI = ['kas', 'kas-bolumu', 'tendon', 'bag'];
export const YAPISMA_TURLERI = ['origo', 'insersiyo', 'tutunma', 'belirsiz'];
const BASLIKLAR = ['z_anatomy_adi', 'islem', 'ag', 'yapi_id', 'tur', 'taraf', 'kemik_id', 'z_anatomy_kemik', 'not', 'yayin'];

const ATIF = 'Kas yapışma alanları Z-Anatomy\'nin "2: Muscular insertions" koleksiyonundan türetilmiştir: '
  + '"Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0" ve '
  + '"BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International". '
  + 'Alan adları, kayıt bağlantıları ve düzeltmeler: veri-hatti/esleme/yapisma-esleme.csv.';

/**
 * Kaynaktaki kas adını ağ adına çevirir: küçük harf, ASCII, alt çizgi.
 * @param {string} ad
 */
export function adKimligi(ad) {
  return ad.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

/**
 * Sayfanın yapışma verisini eşleme tablosundan üretir. Alanlar ağ adına göre sıralıdır;
 * her alan tek satırdadır.
 * @param {string} tabloMetni yapisma-esleme.csv içeriği
 * @returns {string}
 */
export function yapismaVerisi(tabloMetni) {
  const alanlar = csvOku(tabloMetni)
    .filter((s) => s.islem !== 'disarida')
    .map((s) => ({ ag: s.ag, yapilar: listeAyir(s.yapi_id), tur: s.tur, taraf: s.taraf, kemik: s.kemik_id, ...(s.yayin === 'taslak' ? { taslak: true } : {}) }))
    .sort((a, b) => (a.ag < b.ag ? -1 : a.ag > b.ag ? 1 : 0));
  const satirlar = alanlar.map((a) => `    ${JSON.stringify(a)}`);
  return `{\n  "surum": 1,\n  "lisans": "CC BY-SA 4.0",\n  "atif": ${JSON.stringify(ATIF)},\n  "alanlar": [\n${satirlar.join(',\n')}\n  ]\n}\n`;
}

/**
 * @typedef {{ yapi?: string | string[], tur?: string, onay?: { oneri: string, neden: string },
 *             disarida?: string, taslak?: string, not?: string }} Kural
 */

/**
 * Tabloyu kurar.
 * @param {{ alanlar: { ad: string, ust: string | null, malzemeler: string[], x: number }[] }} envanter
 * @returns {{ satirlar: Record<string, string>[], hatalar: string[], uyarilar: string[] }}
 */
export function tabloUret(envanter) {
  /** @type {string[]} */
  const hatalar = [];
  /** @type {string[]} */
  const uyarilar = [];
  /** @type {{ kokler: Record<string, Kural>, alanlar: Record<string, Kural> }} */
  const kurallar = JSON.parse(readFileSync(path.join(kok, KURAL_DOSYASI), 'utf8'));
  /** @type {Map<string, any>} */
  const kayit = new Map(JSON.parse(readFileSync(path.join(kok, 'site/veri/yapilar.json'), 'utf8')).yapilar.map((/** @type {any} */ y) => [y.id, y]));

  // Kas adı -> kayıt (kas eşleme tablosu); nesne adı -> kayıt (bütün eşleme tabloları: kemikler).
  /** @type {Map<string, string>} */
  const kasKaydi = new Map();
  /** @type {Map<string, string>} */
  const nesneKaydi = new Map();
  for (const tablo of readdirSync(path.join(kok, ESLEME_KLASORU)).filter((d) => d.endsWith('-esleme.csv')).sort()) {
    if (`${ESLEME_KLASORU}/${tablo}` === YAPISMA_TABLOSU) continue;
    for (const s of csvOku(readFileSync(path.join(kok, ESLEME_KLASORU, tablo), 'utf8'))) {
      if (s.islem !== 'al' && s.islem !== 'birlestir') continue;
      if (tablo === 'kas-esleme.csv') kasKaydi.set(s.z_anatomy_adi, s.yapi_id);
      if (!nesneKaydi.has(s.z_anatomy_adi)) nesneKaydi.set(s.z_anatomy_adi, s.yapi_id);
    }
  }

  const AD = /^(.*)\.([oe])(\d*)([lr])$/;
  const adlar = new Set(envanter.alanlar.map((a) => a.ad));
  const kullanilanKok = new Set();
  const kullanilanAlan = new Set();
  /** @type {Record<string, string>[]} */
  const satirlar = [];

  for (const a of envanter.alanlar) {
    const m = AD.exec(a.ad);
    if (!m) {
      hatalar.push(`${a.ad}: adı "<kas>.<o|e><sıra><l|r>" biçiminde değil`);
      continue;
    }
    const [, kasAdi, harf, sira, adYani] = m;
    const alanAdi = `${kasAdi}.${harf}${sira}`;
    /** @type {Kural} */
    const kural = { ...(kurallar.kokler[kasAdi] ?? {}), ...(kurallar.alanlar[alanAdi] ?? {}) };
    if (kurallar.kokler[kasAdi]) kullanilanKok.add(kasAdi);
    if (kurallar.alanlar[alanAdi]) kullanilanAlan.add(alanAdi);
    /** @type {string[]} */
    const notlar = kural.not ? [kural.not] : [];

    // Yan: konumdan; orta hatta çok yakın alanda adından.
    const adTarafi = adYani === 'l' ? 'sol' : 'sag';
    const taraf = a.x > ORTA_HAT_PAYI ? 'sol' : a.x < -ORTA_HAT_PAYI ? 'sag' : adTarafi;
    if (taraf !== adTarafi) notlar.push('kaynakta yan soneki ters; yanı konumundan alındı');
    const ag = `${adKimligi(kasAdi)}_${harf}${sira}_${taraf}`;

    // Tür: addan. Malzeme adla çelişiyorsa kural gerekir.
    const adTuru = harf === 'o' ? 'origo' : 'insersiyo';
    const malzemeTuru = a.malzemeler.some((x) => /^origin|origin\b/i.test(x)) ? 'origo'
      : a.malzemeler.some((x) => /^end\b/i.test(x)) ? 'insersiyo' : null;
    let tur = kural.tur ?? adTuru;
    if (kural.tur && !YAPISMA_TURLERI.includes(kural.tur)) hatalar.push(`${alanAdi}: kuraldaki tür "${kural.tur}" tanımsız`);
    if (kural.onay) {
      if (kural.tur) hatalar.push(`${alanAdi}: kuralda hem "tur" hem "onay" var`);
      const oneri = kural.onay.oneri === 'ters' ? (adTuru === 'origo' ? 'insersiyo' : 'origo') : kural.onay.oneri;
      if (!['origo', 'insersiyo'].includes(oneri)) hatalar.push(`${alanAdi}: önerilen tür "${kural.onay.oneri}" tanımsız`);
      tur = 'belirsiz';
      notlar.push(`türü onay bekliyor (öneri: ${oneri}): ${kural.onay.neden}`);
    } else if (malzemeTuru && malzemeTuru !== adTuru && !kural.tur && !kural.disarida) {
      hatalar.push(`${a.ad}: adı ${adTuru}, malzemesi ${malzemeTuru}; kural dosyasında karar gerekli`);
    }

    // Kayıt.
    const yapilar = kural.yapi ? [kural.yapi].flat() : kasKaydi.has(kasAdi) ? [/** @type {string} */ (kasKaydi.get(kasAdi))] : [];
    // Kemik: üst nesnenin yan soneki atılır, çift kemikte alanın yanı eklenir.
    const kemikTemel = (a.ust ?? '').replace(/\.[lr]$/, '');
    const kemikId = nesneKaydi.get(kemikTemel) ?? '';
    const kemikKaydi = kayit.get(kemikId);
    const kemikCift = kemikKaydi?.taraf === 'cift';
    const kemikNesnesi = (/** @type {string} */ yan) => (kemikCift ? `${kemikTemel}${yan === 'sag' ? '.r' : '.l'}` : (a.ust ?? ''));
    if (kemikCift && a.ust && a.ust !== kemikNesnesi(taraf)) notlar.push(`kaynakta ${a.ust} nesnesine bağlı; kemiği konumundan alındı`);

    let islem = 'al';
    if (kural.disarida) {
      islem = 'disarida';
      notlar.unshift(kural.disarida);
    } else if (!yapilar.length) {
      islem = 'disarida';
      notlar.unshift('kas eşleme tablosunda karşılığı yok');
      uyarilar.push(`${a.ad}: "${kasAdi}" için kayıt yok; dışarıda bırakıldı (kural dosyasına yazılmalı)`);
    } else if (!kemikKaydi) {
      hatalar.push(`${a.ad}: kemiği "${a.ust}" eşleme tablolarında yok`);
    }
    if (islem !== 'disarida') {
      for (const id of yapilar) {
        const y = kayit.get(id);
        if (!y) hatalar.push(`${a.ad}: "${id}" kaydı yok`);
        else if (!YAPISMA_KAYIT_TURLERI.includes(y.tur)) hatalar.push(`${a.ad}: "${id}" kaydının türü ${y.tur}; yapışma alanı ${YAPISMA_KAYIT_TURLERI.join(', ')} türündeki kayıtlara bağlanır`);
      }
    }
    if (kural.taslak) notlar.push(`yeri kuşkulu, yalnız taslak görünümünde: ${kural.taslak}`);
    const satir = {
      z_anatomy_adi: a.ad, islem, ag, yapi_id: yapilar.join(';'), tur, taraf,
      kemik_id: kemikId, z_anatomy_kemik: kemikNesnesi(taraf), not: notlar.join('; '),
      yayin: kural.taslak ? 'taslak' : '',
    };
    satirlar.push(satir);

    // Kaynakta yalnız bir yanı olan alan: öbür yanı aynalanır.
    const esAdi = `${kasAdi}.${harf}${sira}${adYani === 'l' ? 'r' : 'l'}`;
    if (!adlar.has(esAdi) && islem !== 'disarida') {
      const obur = taraf === 'sag' ? 'sol' : 'sag';
      satirlar.push({
        ...satir, islem: 'aynala', ag: `${adKimligi(kasAdi)}_${harf}${sira}_${obur}`, taraf: obur,
        z_anatomy_kemik: kemikNesnesi(obur),
        not: [...notlar.filter((n) => !n.startsWith('kaynakta yan') && !n.startsWith('kaynakta ' + a.ust)),
          'kaynakta yalnız öbür yanı var; o alanın orta düzleme göre aynası'].join('; '),
      });
    }
  }

  for (const k of Object.keys(kurallar.kokler)) if (!kullanilanKok.has(k)) hatalar.push(`kural dosyası: "${k}" kas adı kaynakta yok`);
  for (const k of Object.keys(kurallar.alanlar)) if (!kullanilanAlan.has(k)) hatalar.push(`kural dosyası: "${k}" alanı kaynakta yok`);
  const agSayisi = new Map();
  for (const s of satirlar) if (s.islem !== 'disarida') agSayisi.set(s.ag, (agSayisi.get(s.ag) ?? 0) + 1);
  for (const [ag, n] of agSayisi) if (n > 1) hatalar.push(`${ag}: ağ adı ${n} satırda geçiyor`);
  satirlar.sort((x, y) => (x.z_anatomy_adi < y.z_anatomy_adi ? -1 : x.z_anatomy_adi > y.z_anatomy_adi ? 1 : x.islem < y.islem ? -1 : 1));
  return { satirlar, hatalar, uyarilar };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ham = hamKlasoru();
  const envanterYolu = ham && path.join(ham, 'z-anatomy/envanter/yapisma.json');
  if (!envanterYolu || !existsSync(envanterYolu)) {
    console.error('Alan envanteri yok: önce veri-hatti/yapisma-aktar.py --incele çalıştırılır (VERI-HATTI.md).');
    process.exit(1);
  }
  const { satirlar, hatalar, uyarilar } = tabloUret(JSON.parse(readFileSync(envanterYolu, 'utf8')));
  const say = (/** @type {(s: Record<string, string>) => boolean} */ f) => satirlar.filter(f).length;
  console.log(`Alan nesnesi: ${say((s) => s.islem !== 'aynala')}; satır: ${satirlar.length} (al ${say((s) => s.islem === 'al')}, aynala ${say((s) => s.islem === 'aynala')}, disarida ${say((s) => s.islem === 'disarida')})`);
  const turler = new Map();
  for (const s of satirlar) if (s.islem !== 'disarida') turler.set(s.tur, (turler.get(s.tur) ?? 0) + 1);
  console.log(`Tür: ${[...turler].map(([t, n]) => `${t} ${n}`).join(', ')}`);
  for (const u of uyarilar) console.log(`uyarı: ${u}`);
  for (const h of hatalar) console.error(`HATA: ${h}`);
  if (hatalar.length) process.exit(1);
  if (!process.argv.includes('--rapor')) {
    const metin = csvYaz(BASLIKLAR, satirlar);
    writeFileSync(path.join(kok, YAPISMA_TABLOSU), metin);
    writeFileSync(path.join(kok, YAPISMA_DOSYASI), yapismaVerisi(metin));
    console.log(`Yazıldı: ${YAPISMA_TABLOSU}, ${YAPISMA_DOSYASI}`);
  }
}
