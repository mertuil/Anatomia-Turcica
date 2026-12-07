// @ts-check
// Katmanlar: sistemler ve alt katmanları. Hangi ağın hangi katmanda durduğu,
// hangi model dosyasının hangi katman için gerektiği ve katman durumundan
// (açık, kapalı) çizilmeyecek ağların çıkarılması buradadır. Saf mantıktır
// (ekran yok); sinama/katman.test.mjs içinde sınanır. Panelin ekranı
// katman-arayuz.js dosyasındadır.

/**
 * @typedef {import('./veri.js').TemelYapi} TemelYapi
 * @typedef {{ id: string, turler?: string[], altinda?: string[], varsayilan?: boolean, yerine?: string[] }} AltTanim
 *   turler: kaydın türü bunlardan biri olmalı. altinda: kaydın kendisi ya da üst kayıtlarından
 *   biri bu kimliklerden biri olmalı (göz ve kulak gibi, türün ayırmadığı bölümler). İkisi
 *   birlikte verilmişse ikisi de sağlanmalı. Dar tanım önce denenir: önce iki koşulu birlikte
 *   taşıyanlar, sonra yalnız altinda koşullular, en son yalnız türe bakanlar; her öbekte tanım
 *   sırası geçerlidir. Paneldeki sıra tanım sırasıdır.
 *   yerine: alt katman açıkken çizilmeyen yapıların kimlikleri. Alt katmanın yapıları bunların
 *   bölümleridir ve aynı yeri kaplar; ikisi birlikte çizilirse yüzeyler iç içe geçer ve tıklama
 *   hangisini seçeceğini bilemez (karaciğer segmentleri karaciğerin bütün ağının yerini alır).
 * @typedef {{ id: string, sistem: string, alt: string, aglar: string[], modeller: string[], yapiSayisi: number, varsayilan: boolean, yerine: string[] }} AltKatman
 *   yerine: alt katman açıkken çizilmeyen ağlar (tanımdaki yapıların ağları)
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
  // Gırtlak ve burun kıkırdakları gırtlağın eklemleri, bağları ve zarlarıyla birliktedir;
  // plevra akciğerleri örter, kapalı gelir.
  solunum: [
    { id: 'organ', turler: ['organ', 'organ-bolumu', 'hava-yolu'] },
    { id: 'kikirdak', turler: ['kikirdak', 'eklem', 'bag', 'zar'] },
    { id: 'plevra', altinda: ['pleura'], varsayilan: false },
  ],
  // Karaciğer segmentleri karaciğerin bütün ağıyla aynı yeri kaplar: kapalı gelir, açılınca
  // bütün ağın yerini alır. Periton (büyük omentum) bağırsakları örter, kapalı gelir.
  sindirim: [
    { id: 'kanal', turler: ['organ', 'organ-bolumu', 'bez'] },
    { id: 'bez', altinda: ['hepar', 'vesica_biliaris', 'ductus_biliares_extrahepatici', 'pancreas'] },
    { id: 'segment', turler: ['organ-bolumu'], altinda: ['hepar'], varsayilan: false, yerine: ['hepar'] },
    { id: 'periton', altinda: ['cavitas_abdominopelvica'], varsayilan: false },
  ],
  urogenital: [
    { id: 'idrar', altinda: ['systema_urinarium'] },
    { id: 'genital', altinda: ['systemata_genitalia'] },
    // Kadın iç genital organları başka bir bedenden gelir (HRA, Visible Human kadın). Açılınca
    // erkek genital organları gizlenir; iki beden aynı yerde üst üste çizilmez (KARARLAR.md, 173).
    {
      id: 'kadin', turler: ['organ', 'organ-bolumu'], altinda: ['systema_genitale_femininum'], varsayilan: false,
      yerine: ['testis', 'epididymis', 'ductus_deferens', 'glandula_seminalis', 'ductus_ejaculatorius', 'prostata', 'glans_penis', 'corpus_cavernosum_penis', 'corpus_spongiosum_penis'],
    },
  ],
  duyu: [
    { id: 'goz', altinda: ['oculus'] },
    { id: 'kulak', altinda: ['auris'] },
    // Zar labirent kemik labirentin içindedir; açılınca kemik labirentin vestibulum ve yarım daire
    // kanalları bölümü (vestibulum ağı) çizilmez, kanallar ve keseler görünür (KARARLAR.md, 175).
    { id: 'zar-labirent', turler: ['organ-bolumu'], altinda: ['labyrinthus_membranaceus'], varsayilan: false, yerine: ['vestibulum'] },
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
 * Kaydın kendisinin ve üst kayıtlarının kimlikleri.
 * @param {{ id: string, ust?: string | null }} yapi
 * @param {ReadonlyMap<string, { ust?: string | null }>} kayitlar
 */
function soyKimlikleri(yapi, kayitlar) {
  const soy = new Set([yapi.id]);
  for (let ust = yapi.ust; ust && !soy.has(ust); ust = kayitlar.get(ust)?.ust) soy.add(ust);
  return soy;
}

/**
 * Kaydın alt katman kimliği ("kas/fasya").
 * @param {{ id: string, sistem: string, tur: string, ust?: string | null }} yapi
 * @param {ReadonlyMap<string, { ust?: string | null }>} [kayitlar] Kimlikten kayda; "altinda"
 *   koşulu kaydın üst zincirini bunun üzerinden izler
 */
export function altKatmanKimligi(yapi, kayitlar = new Map()) {
  const ayriksi = ALT_KATMAN_AYRIKSILARI[yapi.id];
  if (ayriksi) return ayriksi;
  const tanimlar = ALT_KATMANLAR[yapi.sistem] ?? [];
  const soy = tanimlar.some((t) => t.altinda) ? soyKimlikleri(yapi, kayitlar) : new Set();
  const uyar = (/** @type {AltTanim} */ t) => (!t.turler || t.turler.includes(yapi.tur)) && (!t.altinda || t.altinda.some((k) => soy.has(k)));
  const darlik = (/** @type {AltTanim} */ t) => (t.altinda ? 2 : 0) + (t.turler ? 1 : 0);
  const tanim = [...tanimlar].sort((a, b) => darlik(b) - darlik(a)).find(uyar);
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
  const kayitlar = new Map(temel.map((y) => [y.id, y]));
  for (const y of temel) {
    if (!y.model || !y.model.aglar.length) continue;
    const id = altKatmanKimligi(y, kayitlar);
    const [sistem, alt] = id.split('/');
    let a = altlar.get(id);
    if (!a) {
      const tanim = (ALT_KATMANLAR[sistem] ?? []).find((t) => t.id === alt);
      a = { id, sistem, alt, aglar: [], modeller: [], yapiSayisi: 0, varsayilan: tanim?.varsayilan !== false, yerine: [] };
      altlar.set(id, a);
    }
    a.aglar.push(...y.model.aglar);
    a.yapiSayisi++;
    if (!a.modeller.includes(y.model.dosya)) a.modeller.push(y.model.dosya);
  }
  for (const a of altlar.values()) {
    const tanim = (ALT_KATMANLAR[a.sistem] ?? []).find((t) => t.id === a.alt);
    for (const id of tanim?.yerine ?? []) a.yerine.push(...(kayitlar.get(id)?.model?.aglar ?? []));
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
 * Katmanı kapalı olduğu için ya da yerini açık bir alt katman aldığı için (yerine)
 * çizilmeyen ağlar. Tek tek eklenmiş ağlar (aramadan seçilen yapı) yine de çizilir.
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
      const acik = altAcik(a, durum);
      if (!acik) for (const ag of a.aglar) if (!ekli.has(ag)) kapali.add(ag);
      // "yerine" kuralı alt katmanın ağları çizildiği her durumda geçerlidir: katmanı açıkken
      // de, katmanı kapalıyken yapılarından biri tek başına eklenmişken de (aramadan ya da
      // #/yapi/uterus adresiyle açılan uterus erkek genital organlarıyla birlikte çizilmez).
      if (acik || a.aglar.some((ag) => ekli.has(ag))) for (const ag of a.yerine) if (!ekli.has(ag)) kapali.add(ag);
    }
  }
  return kapali;
}

/**
 * Verilen ağların yerine geçen alt katmanlar: "yerine" listesi bu ağlardan birini taşıyanlar.
 * Tek başına açılan karaciğer ya da prostat görünsün diye bu alt katmanlar kapatılır.
 * @param {Katman[]} katmanlar
 * @param {Iterable<string>} aglar
 * @returns {AltKatman[]}
 */
export function ortenAltlar(katmanlar, aglar) {
  const istenen = new Set(aglar);
  return katmanlar.flatMap((k) => k.altlar.filter((a) => a.yerine.some((ag) => istenen.has(ag))));
}

/**
 * Alt katman sahnede görünüyor mu: açık ve ağlarının hepsi başka bir alt katmanın yerine
 * geçmesiyle gizlenmemiş. Paneldeki kutu bunu gösterir (kadın iç genital organları açıkken
 * "Erkek genital organları" kutusu boş görünür).
 * @param {AltKatman} alt
 * @param {KatmanDurumu} durum
 * @param {ReadonlySet<string>} kapali kapaliAglar'ın sonucu
 */
export function altGorunur(alt, durum, kapali) {
  return altAcik(alt, durum) && !(alt.aglar.length > 0 && alt.aglar.every((ag) => kapali.has(ag)));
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
