// @ts-check
// Katmanlar: sistemler ve alt katmanları. Hangi ağın hangi katmanda durduğu,
// hangi model dosyasının hangi katman için gerektiği ve katman durumundan
// (açık, kapalı) çizilmeyecek ağların çıkarılması buradadır. Saf mantıktır
// (ekran yok); sinama/katman.test.mjs içinde sınanır. Panelin ekranı
// katman-arayuz.js dosyasındadır.

/**
 * @typedef {import('./veri.js').TemelYapi} TemelYapi
 * @typedef {{ id: string, turler: string[], varsayilan?: boolean }} AltTanim
 * @typedef {{ id: string, sistem: string, alt: string, aglar: string[], modeller: string[], yapiSayisi: number, varsayilan: boolean }} AltKatman
 * @typedef {{ sistem: string, altlar: AltKatman[], modeller: string[], yapiSayisi: number }} Katman
 * @typedef {{ acik: Set<string>, altKapali: Set<string>, opaklik: Map<string, number> }} KatmanDurumu
 *   acik: açık sistemler; altKapali: kapatılmış alt katmanların kimlikleri ("kas/fasya");
 *   opaklik: sistem -> 0-1 (yazılmamışsa 1)
 */

/** Sistemlerin paneldeki sırası. */
export const SISTEM_SIRASI = Object.freeze([
  'iskelet', 'eklem', 'kas', 'dolasim', 'lenf', 'sinir', 'solunum', 'sindirim', 'urogenital', 'endokrin', 'duyu', 'deri',
]);

/**
 * Saydam çizilen sistemlerin çizim sırası: derindeki önce, yüzeydeki sonra. Yüzeydeki
 * sistem saydamlaştırıldığında altındaki sistem içinden görünür (gorunum.js).
 */
export const DERINLIK_SIRASI = Object.freeze([
  'iskelet', 'eklem', 'sindirim', 'solunum', 'urogenital', 'endokrin', 'duyu', 'sinir', 'lenf', 'dolasim', 'kas', 'deri',
]);

/** Tanımda sayılmayan türlerin düştüğü alt katman. */
export const OBUR_ALT = 'diger';

/**
 * Alt katmanlar: sistemin yapıları türlerine göre öbeklenir. varsayilan: false olan alt
 * katman, sistem açıldığında kapalı gelir (fasyalar kasları örter; bursalar kasların altında kalır).
 * Eklemler sisteminde "eklem" türündeki kayıtların ağı eklem kapsülüdür; bağlar ile zarlar
 * (kemikler arası zarlar) birlikte, diskler, menisküsler ve dudaklar (labrum) kıkırdak
 * alt katmanında durur.
 * @type {Readonly<Record<string, AltTanim[]>>}
 */
export const ALT_KATMANLAR = Object.freeze({
  iskelet: [
    { id: 'kemik', turler: ['kemik', 'kemik-bolumu'] },
    { id: 'kikirdak', turler: ['kikirdak'] },
    { id: 'dis', turler: ['dis'] },
  ],
  eklem: [
    { id: 'eklem', turler: ['eklem'] },
    { id: 'bag', turler: ['bag', 'zar'] },
    { id: 'kikirdak', turler: ['kikirdak'] },
  ],
  kas: [
    { id: 'kas', turler: ['kas', 'kas-bolumu', 'tendon'] },
    { id: 'fasya', turler: ['fasya'], varsayilan: false },
    { id: 'bursa', turler: ['bursa', 'tendon-kilifi'], varsayilan: false },
  ],
  dolasim: [
    { id: 'kalp', turler: ['organ', 'organ-bolumu'] },
    { id: 'arter', turler: ['arter'] },
    { id: 'ven', turler: ['ven'] },
  ],
  lenf: [
    { id: 'organ', turler: ['organ', 'organ-bolumu'] },
    { id: 'dugum', turler: ['lenf'] },
  ],
  sinir: [
    { id: 'merkez', turler: ['organ', 'organ-bolumu'] },
    { id: 'sinir', turler: ['sinir'] },
    { id: 'zar', turler: ['zar'], varsayilan: false },
  ],
});

/**
 * Türüne göre başka bir alt katmana düşecekken kaslarla birlikte gösterilen yapılar.
 * Bunlar TA2'de fasyalar arasında sayılır, ama kasın kirişi ya da kiriş uzantısı gibi
 * çalışır; kas katmanı bunlar olmadan eksik görünür (kasın ucu boşta kalır).
 * @type {Readonly<Record<string, string>>} yapı kimliği -> alt katman kimliği
 */
export const ALT_KATMAN_AYRIKSILARI = Object.freeze({
  tractus_iliotibialis: 'kas/kas',
  linea_alba: 'kas/kas',
  ligamentum_inguinale: 'kas/kas',
  retinaculum_mediale_patellae: 'kas/kas',
  retinaculum_laterale_patellae: 'kas/kas',
});

/**
 * Kaydın alt katman kimliği ("kas/fasya").
 * @param {{ id: string, sistem: string, tur: string }} yapi
 */
export function altKatmanKimligi(yapi) {
  const ayriksi = ALT_KATMAN_AYRIKSILARI[yapi.id];
  if (ayriksi) return ayriksi;
  const tanim = (ALT_KATMANLAR[yapi.sistem] ?? []).find((a) => a.turler.includes(yapi.tur));
  return `${yapi.sistem}/${tanim?.id ?? OBUR_ALT}`;
}

/**
 * Yapı kayıtlarından katmanları kurar. Modelde ağı olan her kayıt bir alt katmana
 * girer; ağı olmayan sistem ve alt katman listede yer almaz.
 * @param {TemelYapi[]} temel yapilar.json içindeki kayıtlar
 * @returns {Katman[]}
 */
export function katmanlariKur(temel) {
  /** @type {Map<string, AltKatman>} */
  const altlar = new Map();
  for (const y of temel) {
    if (!y.model || !y.model.aglar.length) continue;
    const id = altKatmanKimligi(y);
    const [sistem, alt] = id.split('/');
    let a = altlar.get(id);
    if (!a) {
      const tanim = (ALT_KATMANLAR[sistem] ?? []).find((t) => t.id === alt);
      a = { id, sistem, alt, aglar: [], modeller: [], yapiSayisi: 0, varsayilan: tanim?.varsayilan !== false };
      altlar.set(id, a);
    }
    a.aglar.push(...y.model.aglar);
    a.yapiSayisi++;
    if (!a.modeller.includes(y.model.dosya)) a.modeller.push(y.model.dosya);
  }
  const sira = (/** @type {string} */ s) => (SISTEM_SIRASI.includes(s) ? SISTEM_SIRASI.indexOf(s) : SISTEM_SIRASI.length);
  const sistemler = [...new Set([...altlar.values()].map((a) => a.sistem))].sort((a, b) => sira(a) - sira(b) || a.localeCompare(b));
  return sistemler.map((sistem) => {
    const tanimlar = [...(ALT_KATMANLAR[sistem] ?? []).map((t) => t.id), OBUR_ALT];
    const kendi = [...altlar.values()].filter((a) => a.sistem === sistem).sort((a, b) => tanimlar.indexOf(a.alt) - tanimlar.indexOf(b.alt));
    return {
      sistem,
      altlar: kendi,
      modeller: [...new Set(kendi.flatMap((a) => a.modeller))],
      yapiSayisi: kendi.reduce((t, a) => t + a.yapiSayisi, 0),
    };
  });
}

/**
 * Ağ adından katman bilgisine dizin.
 * @param {Katman[]} katmanlar
 * @returns {Map<string, { sistem: string, alt: string }>} alt: alt katman kimliği
 */
export function agKatmanlari(katmanlar) {
  /** @type {Map<string, { sistem: string, alt: string }>} */
  const dizin = new Map();
  for (const k of katmanlar) for (const a of k.altlar) for (const ag of a.aglar) dizin.set(ag, { sistem: k.sistem, alt: a.id });
  return dizin;
}

/**
 * Açılış durumu: bütün model dosyaları ilk açılışta yüklenen sistemler açıktır;
 * varsayılanı kapalı olan alt katmanlar kapalıdır.
 * @param {Katman[]} katmanlar
 * @param {Iterable<string>} ilkModeller
 * @returns {KatmanDurumu}
 */
export function ilkDurum(katmanlar, ilkModeller) {
  const yuklu = new Set(ilkModeller);
  const hazir = (/** @type {Katman} */ k) => {
    const varsayilanlar = k.altlar.filter((a) => a.varsayilan);
    return varsayilanlar.length > 0 && varsayilanlar.every((a) => a.modeller.every((m) => yuklu.has(m)));
  };
  return {
    acik: new Set(katmanlar.filter(hazir).map((k) => k.sistem)),
    altKapali: new Set(katmanlar.flatMap((k) => k.altlar.filter((a) => !a.varsayilan).map((a) => a.id))),
    opaklik: new Map(),
  };
}

/**
 * Alt katman çiziliyor mu: sistemi açık ve kendisi kapatılmamış.
 * @param {AltKatman} alt
 * @param {KatmanDurumu} durum
 */
export function altAcik(alt, durum) {
  return durum.acik.has(alt.sistem) && !durum.altKapali.has(alt.id);
}

/**
 * Açık katmanların gerektirdiği model dosyaları.
 * @param {Katman[]} katmanlar
 * @param {KatmanDurumu} durum
 * @returns {string[]}
 */
export function gerekenModeller(katmanlar, durum) {
  return [...new Set(katmanlar.flatMap((k) => k.altlar.filter((a) => altAcik(a, durum)).flatMap((a) => a.modeller)))];
}

/**
 * Katmanı kapalı olduğu için çizilmeyen ağlar. Tek tek eklenmiş ağlar (aramadan
 * seçilen yapı) katmanı kapalı olsa da çizilir.
 * @param {Katman[]} katmanlar
 * @param {KatmanDurumu} durum
 * @param {ReadonlySet<string>} [ekli]
 * @returns {Set<string>}
 */
export function kapaliAglar(katmanlar, durum, ekli = new Set()) {
  /** @type {Set<string>} */
  const kapali = new Set();
  for (const k of katmanlar) {
    for (const a of k.altlar) {
      if (altAcik(a, durum)) continue;
      for (const ag of a.aglar) if (!ekli.has(ag)) kapali.add(ag);
    }
  }
  return kapali;
}

/**
 * Sistemi açar ya da kapatır. Girdi değişmez. Katmanlar verilmişse ve açılan sistemin
 * bütün alt katmanları kapatılmış durumdaysa, varsayılan alt katmanları yeniden açılır
 * (sistem açıldığında boş bir sahne kalmasın).
 * @param {KatmanDurumu} durum
 * @param {string} sistem
 * @param {boolean} acik
 * @param {Katman[]} [katmanlar]
 * @returns {KatmanDurumu}
 */
export function sistemAyarla(durum, sistem, acik, katmanlar = []) {
  const yeni = new Set(durum.acik);
  let altKapali = durum.altKapali;
  if (acik) {
    yeni.add(sistem);
    const altlar = katmanlar.find((k) => k.sistem === sistem)?.altlar ?? [];
    if (altlar.length && altlar.every((a) => altKapali.has(a.id))) {
      altKapali = new Set(altKapali);
      const acilacak = altlar.some((a) => a.varsayilan) ? altlar.filter((a) => a.varsayilan) : altlar;
      for (const a of acilacak) altKapali.delete(a.id);
    }
  } else {
    yeni.delete(sistem);
  }
  return { ...durum, acik: yeni, altKapali };
}

/**
 * Alt katmanı açar ya da kapatır. Kapalı bir sistemin alt katmanı açılırsa sistem de
 * açılır; o sırada sistemin öbür alt katmanları kapatılır (yalnız istenen görünür).
 * @param {Katman[]} katmanlar
 * @param {KatmanDurumu} durum
 * @param {string} altKimlik
 * @param {boolean} acik
 * @returns {KatmanDurumu}
 */
export function altAyarla(katmanlar, durum, altKimlik, acik) {
  const sistem = altKimlik.split('/')[0];
  const altKapali = new Set(durum.altKapali);
  const sistemler = new Set(durum.acik);
  if (acik) {
    if (!sistemler.has(sistem)) {
      for (const a of katmanlar.find((k) => k.sistem === sistem)?.altlar ?? []) altKapali.add(a.id);
      sistemler.add(sistem);
    }
    altKapali.delete(altKimlik);
  } else {
    altKapali.add(altKimlik);
  }
  return { ...durum, acik: sistemler, altKapali };
}

/**
 * Sistemin opaklığını ayarlar (0,1 ile 1 arasına sıkıştırılır).
 * @param {KatmanDurumu} durum
 * @param {string} sistem
 * @param {number} deger
 * @returns {KatmanDurumu}
 */
export function opaklikAyarla(durum, sistem, deger) {
  const opaklik = new Map(durum.opaklik);
  const d = Math.min(1, Math.max(0.1, Number.isFinite(deger) ? deger : 1));
  if (d >= 1) opaklik.delete(sistem);
  else opaklik.set(sistem, d);
  return { ...durum, opaklik };
}

/**
 * Model dosyası yüklenemeyen katmanları kapatır: açık alt katmanlardan, verilen
 * dosyalardan birini gerektirenler kapanır. Açık alt katmanı kalmayan sistem kapanır;
 * o sistemin alt katman seçimi olduğu gibi kalır ki yeniden denendiğinde aynı sahne açılsın.
 * @param {Katman[]} katmanlar
 * @param {KatmanDurumu} durum
 * @param {ReadonlySet<string>} eksik Yüklenemeyen model dosyaları
 * @returns {KatmanDurumu}
 */
export function modelsizKapat(katmanlar, durum, eksik) {
  const acik = new Set(durum.acik);
  const altKapali = new Set(durum.altKapali);
  for (const k of katmanlar) {
    if (!acik.has(k.sistem)) continue;
    const aciklar = k.altlar.filter((a) => !altKapali.has(a.id));
    const kapanacak = aciklar.filter((a) => a.modeller.some((m) => eksik.has(m)));
    if (!kapanacak.length) continue;
    if (kapanacak.length === aciklar.length) acik.delete(k.sistem);
    else for (const a of kapanacak) altKapali.add(a.id);
  }
  return { ...durum, acik, altKapali };
}

/**
 * Model dosyalarının toplam boyutu.
 * @param {Iterable<string>} modeller
 * @param {Readonly<Record<string, Readonly<Record<string, number>>>>} boyutlar AYAR.modelBoyutu
 * @param {string} duzey
 */
export function modelBoyutu(modeller, boyutlar, duzey) {
  let toplam = 0;
  for (const m of modeller) toplam += boyutlar[m]?.[duzey] ?? 0;
  return toplam;
}
