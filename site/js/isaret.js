// @ts-check
// Kemik işaretleri: hangi işaretlerin gösterileceği ve kartta nasıl listeleneceği
// (belgeler/KARARLAR.md, 165-166). Saf mantıktır; çizimi isaret-arayuz.js yapar.
//
// Veri (veri/isaretler.json) Z-Anatomy'nin iskelet etiketlerinden türetilir. Her işaret bir
// TA2 terimidir, üzerinde durduğu kemiğin kaydına bağlıdır ve kemiğin yüzeyinde bir noktası
// (çift kemikte iki yanda birer noktası) vardır. Noktanın yüzey normali çizimde kullanılır.
import { kapsananYapilar } from './veri.js';

/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./veri.js').TerimDili} TerimDili
 * @typedef {{ taraf: 'sag' | 'sol' | 'tek', konum: number[], normal: number[] }} IsaretNoktasi
 * @typedef {{
 *   id: string, ta2: number, kemik: string, ad: { la: string, en: string },
 *   esanlam?: { la?: string[], en?: string[] }, degisken?: true, cinsiyet?: 'erkek' | 'kadin',
 *   denetlendi: boolean, noktalar: IsaretNoktasi[]
 * }} Isaret
 * @typedef {import('./bolge.js').Bolge} Bolge
 * @typedef {{ surum: number, lisans: string, atif: string, isaretler: Isaret[], bolgeler?: Bolge[] }} IsaretDosyasi
 * @typedef {{ kemikten: Map<string, Isaret[]>, kimlikten: Map<string, Isaret>, bolgeler: Map<string, Bolge[]> }} IsaretDizini
 * @typedef {{ isaret: Isaret, nokta: IsaretNoktasi }} GosterilenNokta
 * @typedef {{ kemik: Yapi, isaretler: Isaret[], degiskenler: Isaret[] }} IsaretGrubu
 */

/**
 * İşaret dosyasından dizin kurar. Adı FIPAT belgesiyle denetlenmemiş işaret yalnız taslak
 * görünümünde (?taslak=1) dizine girer; yapı adlarındaki kuralın aynısıdır (46. karar).
 * @param {IsaretDosyasi} dosya
 * @param {boolean} taslak
 * @returns {IsaretDizini}
 */
export function isaretDizini(dosya, taslak) {
  /** @type {Map<string, Isaret[]>} */
  const kemikten = new Map();
  /** @type {Map<string, Isaret>} */
  const kimlikten = new Map();
  for (const i of dosya.isaretler) {
    if (!taslak && i.denetlendi !== true) continue;
    kimlikten.set(i.id, i);
    const liste = kemikten.get(i.kemik);
    if (liste) liste.push(i);
    else kemikten.set(i.kemik, [i]);
  }
  /** @type {Map<string, Bolge[]>} */
  const bolgeler = new Map();
  for (const b of dosya.bolgeler ?? []) {
    if (!taslak && b.denetlendi !== true) continue;
    const liste = bolgeler.get(b.kemik);
    if (liste) liste.push(b);
    else bolgeler.set(b.kemik, [b]);
  }
  return { kemikten, kimlikten, bolgeler };
}

/**
 * Seçili kaydın renklendirilebilen bölgeleri: kaydın kapsadığı kemiklerin bölgeleri, kemiğe
 * göre. Verideki sırayla (gruplar ve bölgeler anatomik sırada yazılır).
 * @param {IsaretDizini} dizin
 * @param {Yapi} yapi
 * @param {Map<string, Yapi[]>} cocuklar
 * @returns {{ kemik: string, bolgeler: Bolge[] }[]}
 */
export function kemikBolgeleri(dizin, yapi, cocuklar) {
  /** @type {{ kemik: string, bolgeler: Bolge[] }[]} */
  const sonuc = [];
  for (const k of kapsananYapilar(yapi, cocuklar)) {
    const b = dizin.bolgeler.get(k.id);
    if (b?.length) sonuc.push({ kemik: k.id, bolgeler: b });
  }
  return sonuc;
}

/**
 * Yayına çıkacak işaret dosyası: adı FIPAT belgesiyle denetlenmemiş işaretler çıkarılır
 * (veri-hatti/yayin-verisi.mjs; 276. karar).
 * @param {IsaretDosyasi} dosya
 * @returns {IsaretDosyasi}
 */
export function yayinIsaretleri(dosya) {
  return { ...dosya, isaretler: dosya.isaretler.filter((i) => i.denetlendi === true), bolgeler: (dosya.bolgeler ?? []).filter((b) => b.denetlendi === true) };
}

/**
 * Seçili kayıt için işaret verisi indirilsin mi. Veri yüklenmeden sorulur; bu yüzden yalnız
 * sistemine ve türüne bakılır: iskelet (kemikler, kemik bölümleri, kemik grupları),
 * kıkırdaklar (cartilago arytenoidea başka sistemdedir) ve dişler. İşareti olmayan aday için
 * bölüm boş kalır.
 * @param {Pick<Yapi, 'sistem' | 'tur'>} yapi
 */
export function isaretAdayi(yapi) {
  return yapi.sistem === 'iskelet' || ['kemik', 'kemik-bolumu', 'kikirdak', 'dis'].includes(yapi.tur);
}

/**
 * Seçili kaydın gösterilecek işaretleri: kaydın kapsadığı (ağları seçilen) kemiklerin
 * işaretleri, TA2 sırasıyla. Çift yapıda taraf verilmişse yalnız o yanın noktaları alınır;
 * noktası kalmayan işaret düşer.
 * @param {IsaretDizini} dizin
 * @param {Yapi} yapi
 * @param {'sag' | 'sol' | null} taraf
 * @param {Map<string, Yapi[]>} cocuklar
 * @returns {{ isaret: Isaret, noktalar: IsaretNoktasi[] }[]}
 */
export function gosterilecekIsaretler(dizin, yapi, taraf, cocuklar) {
  const yan = yapi.taraf === 'cift' ? taraf : null;
  /** @type {{ isaret: Isaret, noktalar: IsaretNoktasi[] }[]} */
  const sonuc = [];
  for (const k of kapsananYapilar(yapi, cocuklar)) {
    for (const isaret of dizin.kemikten.get(k.id) ?? []) {
      const noktalar = yan ? isaret.noktalar.filter((n) => n.taraf === yan) : isaret.noktalar.slice();
      if (noktalar.length) sonuc.push({ isaret, noktalar });
    }
  }
  return sonuc.sort((a, b) => a.isaret.ta2 - b.isaret.ta2);
}

/**
 * Kartın listesi: işaretler kemiğe göre gruplanır (kemikler TA2 sırasıyla), her grupta
 * değişken (TA2'de parantezli, her bireyde bulunmayan) işaretler ayrı tutulur. Kaydı
 * görünmeyen (adı yayınlanmamış) kemiğin işaretleri listeye girmez.
 * @param {{ isaret: Isaret }[]} gosterilecek gosterilecekIsaretler sonucu
 * @param {Map<string, Yapi>} kimlikten
 * @returns {IsaretGrubu[]}
 */
export function isaretGruplari(gosterilecek, kimlikten) {
  /** @type {Map<string, IsaretGrubu>} */
  const gruplar = new Map();
  for (const { isaret } of gosterilecek) {
    let g = gruplar.get(isaret.kemik);
    if (!g) {
      const kemik = kimlikten.get(isaret.kemik);
      if (!kemik) continue;
      gruplar.set(isaret.kemik, (g = { kemik, isaretler: [], degiskenler: [] }));
    }
    (isaret.degisken ? g.degiskenler : g.isaretler).push(isaret);
  }
  const sira = (/** @type {IsaretGrubu} */ g) => g.kemik.ta2 ?? Number.MAX_SAFE_INTEGER;
  return [...gruplar.values()].sort((a, b) => sira(a) - sira(b));
}

/**
 * İşaretin seçili terim dilindeki adı ve o adın dili. İşaretlerin Türkçe adı yoktur;
 * Türkçe seçiliyken Latince ad gösterilir (159. karar).
 * @param {Isaret} isaret
 * @param {TerimDili} dil
 * @returns {{ ad: string, dil: TerimDili }}
 */
export function isaretAdi(isaret, dil) {
  const ad = dil === 'en' ? (isaret.ad.en ?? '').trim() : '';
  return ad ? { ad, dil: 'en' } : { ad: isaret.ad.la, dil: 'la' };
}
