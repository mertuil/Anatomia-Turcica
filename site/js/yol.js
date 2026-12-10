// @ts-check
// Quiz yolu, günlük quiz ve puanlama: ünitelerin kilidi ve yıldızları, puan, düzey, günlük
// hedef ve seri. Saf mantıktır (ekran ve depo yok); sinama/yol.test.mjs içinde sınanır.
// Yolun içeriği (bölümler, üniteler, yapılar) site/veri/quiz-yolu.json dosyasındadır;
// ekran tarafı quiz-arayuz.js içindedir.
//
// Kurallar (KARARLAR.md, 187):
//   - Doğru cevap 10 puandır. Süreli turda kalan her 2 saniye 1 puan ekler (en çok 10).
//   - Günlük quizde puanlar iki katıdır; günlük quiz günde bir kez oynanır.
//   - Üniteler 5-7 yapılık derslere bölünür; dersin üç aşaması vardır (Keşfet, Alıştır, Ustalaş).
//     Bir aşama, turunda soruların en az %80'i doğruysa geçilir; ilk geçişte 10, 15, 20 puan eklenir.
//   - Her ünitenin ilk dersi açıktır; sıradaki ders öncekinin Keşfet aşaması geçilince açılır
//     (KARARLAR.md, 317; 187'deki ünite kilidinin yerine).
//   - Düzey toplam puandan hesaplanır: n. düzeye 50·n·(n-1) puanda çıkılır (100, 300, 600...).
//   - Günlük hedef 20, 50 ya da 100 puandır. Seri, hedefin tuttuğu ardışık günlerin sayısıdır;
//     bugünün hedefi henüz tutmadıysa seri dünden sayılır.

/**
 * @typedef {{ tr: string, en: string }} IkiDilliAd
 * @typedef {{ id: string, ad: IkiDilliAd, sahne: string, yapilar: string[] }} Unite
 * @typedef {{ id: string, ad: IkiDilliAd, uniteler: Unite[] }} Bolum
 * @typedef {{ surum: number, haklar?: string, bolumler: Bolum[] }} YolDosyasi
 * @typedef {{ enIyi: number, gecti: boolean }} UniteKaydi enIyi: en iyi turun doğru oranı (0-1)
 * @typedef {{ puan: number, tamam: boolean }} GunKaydi tamam: o gün günlük hedef tuttu
 * @typedef {{ gun: string, dogru: number, toplam: number, puan: number }} GunlukKaydi
 * @typedef {{
 *   surum: 1, toplam: number, hedef: number, sureli: boolean,
 *   gunler: Record<string, GunKaydi>, uniteler: Record<string, UniteKaydi>, gunluk: GunlukKaydi | null,
 *   dersler: Record<string, { asama: number, enIyi: number[] }>
 * }} Oyun
 *   uniteler: dersler gelmeden önceki ünite kayıtları (geçilen ünitenin dersleri keşfedilmiş sayılır)
 * @typedef {{ acik: boolean, gecti: boolean, enIyi: number, yildiz: number }} UniteDurumu
 */

export const PUAN = Object.freeze({ dogru: 10, sureBonusuEnCok: 10, uniteGecme: 20, gunlukCarpan: 2 });
/** Üniteyi geçmek için gereken doğru oranı. */
export const GECME_ORANI = 0.8;
/** Seçilebilen günlük hedefler (puan). */
export const HEDEFLER = Object.freeze([20, 50, 100]);
export const VARSAYILAN_HEDEF = 50;
/** Süreli turda bir sorunun süresi (saniye). */
export const SORU_SURESI = 20;
/** Saklanan gün sayısı: seri için yeter, depo büyümez. */
const GUN_GECMISI = 400;

const GUN_BICIMI = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Tarihin yerel saatteki gün anahtarı: 2026-12-07.
 * @param {Date} tarih
 */
export function gunAnahtari(tarih) {
  const iki = (/** @type {number} */ n) => String(n).padStart(2, '0');
  return `${tarih.getFullYear()}-${iki(tarih.getMonth() + 1)}-${iki(tarih.getDate())}`;
}

/**
 * Bir önceki günün anahtarı. Takvim günü üzerinden hesaplanır; yaz saati geçişi etkilemez.
 * @param {string} gun
 */
export function oncekiGun(gun) {
  const [y, a, g] = gun.split('-').map(Number);
  const d = new Date(Date.UTC(y, a - 1, g - 1));
  return d.toISOString().slice(0, 10);
}

/** @returns {Oyun} */
export function bosOyun() {
  return { surum: 1, toplam: 0, hedef: VARSAYILAN_HEDEF, sureli: false, gunler: {}, uniteler: {}, gunluk: null, dersler: {} };
}

/** @param {unknown} x */
const sayiMi = (x) => typeof x === 'number' && Number.isFinite(x) && x >= 0;

/**
 * Depodan okunan değeri güvenli bir oyun kaydına çevirir. Bozuk alanlar atılır.
 * @param {unknown} ham
 * @returns {Oyun}
 */
export function oyunOku(ham) {
  const oyun = bosOyun();
  const h = /** @type {any} */ (ham);
  if (!h || typeof h !== 'object' || h.surum !== 1) return oyun;
  if (sayiMi(h.toplam)) oyun.toplam = Math.floor(h.toplam);
  if (HEDEFLER.includes(h.hedef)) oyun.hedef = h.hedef;
  oyun.sureli = h.sureli === true;
  if (h.gunler && typeof h.gunler === 'object') {
    for (const [gun, k] of Object.entries(h.gunler)) {
      if (GUN_BICIMI.test(gun) && sayiMi(k?.puan)) oyun.gunler[gun] = { puan: Math.floor(k.puan), tamam: k.tamam === true };
    }
  }
  if (h.uniteler && typeof h.uniteler === 'object') {
    for (const [id, k] of Object.entries(h.uniteler)) {
      if (sayiMi(k?.enIyi) && k.enIyi <= 1) oyun.uniteler[id] = { enIyi: k.enIyi, gecti: k.gecti === true };
    }
  }
  if (h.dersler && typeof h.dersler === 'object') {
    for (const [id, k] of Object.entries(h.dersler)) {
      const asama = k?.asama;
      const enIyi = Array.isArray(k?.enIyi) && k.enIyi.length === 3 && k.enIyi.every((/** @type {unknown} */ v) => sayiMi(v) && Number(v) <= 1) ? k.enIyi : [0, 0, 0];
      if (Number.isInteger(asama) && asama >= 0 && asama <= 3) oyun.dersler[id] = { asama, enIyi };
    }
  }
  const g = h.gunluk;
  if (g && GUN_BICIMI.test(g.gun) && sayiMi(g.dogru) && sayiMi(g.toplam) && sayiMi(g.puan) && g.dogru <= g.toplam) {
    oyun.gunluk = { gun: g.gun, dogru: g.dogru, toplam: g.toplam, puan: g.puan };
  }
  return oyun;
}

/**
 * Bir cevabın puanı.
 * @param {{ dogru: boolean, sureli?: boolean, kalan?: number, gunluk?: boolean }} c
 *   kalan: süreli turda cevap verildiğinde kalan saniye
 */
export function cevapPuani({ dogru, sureli = false, kalan = 0, gunluk = false }) {
  if (!dogru) return 0;
  const bonus = sureli ? Math.min(PUAN.sureBonusuEnCok, Math.floor(Math.max(0, kalan) / 2)) : 0;
  return (PUAN.dogru + bonus) * (gunluk ? PUAN.gunlukCarpan : 1);
}

/**
 * Puanı toplama ve günün kaydına ekler; günün hedefi tutunca gün "tamam" olur.
 * @param {Oyun} oyun
 * @param {number} puan
 * @param {string} gun
 * @returns {Oyun}
 */
export function puanEkle(oyun, puan, gun) {
  if (!(puan > 0)) return oyun;
  const onceki = oyun.gunler[gun] ?? { puan: 0, tamam: false };
  const bugun = { puan: onceki.puan + puan, tamam: onceki.tamam || onceki.puan + puan >= oyun.hedef };
  const gunler = { ...oyun.gunler, [gun]: bugun };
  const anahtarlar = Object.keys(gunler).sort();
  for (const eski of anahtarlar.slice(0, Math.max(0, anahtarlar.length - GUN_GECMISI))) delete gunler[eski];
  return { ...oyun, toplam: oyun.toplam + puan, gunler };
}

/**
 * Günlük hedefi değiştirir. Bugün yeni hedef tutuyorsa gün tamam sayılır; geçmiş günler değişmez.
 * @param {Oyun} oyun
 * @param {number} hedef
 * @param {string} gun
 * @returns {Oyun}
 */
export function hedefAyarla(oyun, hedef, gun) {
  if (!HEDEFLER.includes(hedef)) return oyun;
  const bugun = oyun.gunler[gun];
  const gunler = bugun && !bugun.tamam && bugun.puan >= hedef ? { ...oyun.gunler, [gun]: { ...bugun, tamam: true } } : oyun.gunler;
  return { ...oyun, hedef, gunler };
}

/**
 * n. düzeye çıkmak için gereken toplam puan.
 * @param {number} n
 */
export const duzeyEsigi = (n) => 50 * n * (n - 1);

/**
 * Toplam puanın düzeyi ve düzey içindeki ilerleme.
 * @param {number} toplam
 * @returns {{ duzey: number, bu: number, gereken: number }}
 *   bu: bu düzeyde toplanan puan; gereken: sonraki düzeye bu düzeyde gereken puan
 */
export function duzeyHesapla(toplam) {
  let n = 1;
  while (duzeyEsigi(n + 1) <= toplam) n++;
  return { duzey: n, bu: toplam - duzeyEsigi(n), gereken: duzeyEsigi(n + 1) - duzeyEsigi(n) };
}

/**
 * Günlük hedefin tuttuğu ardışık günler. Bugün tutmadıysa seri dünden sayılır (gün bitmeden
 * seri bozulmuş görünmez).
 * @param {Oyun} oyun
 * @param {string} bugun
 */
export function seriHesapla(oyun, bugun) {
  let gun = oyun.gunler[bugun]?.tamam ? bugun : oncekiGun(bugun);
  let n = 0;
  while (oyun.gunler[gun]?.tamam) {
    n++;
    gun = oncekiGun(gun);
  }
  return n;
}

/**
 * Bugünün puanı ve hedefi.
 * @param {Oyun} oyun
 * @param {string} gun
 */
export function bugunkuDurum(oyun, gun) {
  const k = oyun.gunler[gun];
  return { puan: k?.puan ?? 0, hedef: oyun.hedef, tamam: k?.tamam ?? false };
}

/**
 * Doğru oranının yıldızı: geçilmemiş ünitede 0; %80 ile 1, %90 ile 2, hepsi doğruysa 3.
 * @param {number} oran
 */
export function yildiz(oran) {
  if (oran >= 1) return 3;
  if (oran >= 0.9) return 2;
  if (oran >= GECME_ORANI) return 1;
  return 0;
}

/**
 * Yolun bütün üniteleri, sırayla, bölümleriyle.
 * @param {YolDosyasi} yol
 * @returns {{ bolum: Bolum, unite: Unite, sira: number }[]} sira: bölüm içindeki sıra (0'dan)
 */
export function tumUniteler(yol) {
  return yol.bolumler.flatMap((bolum) => bolum.uniteler.map((unite, sira) => ({ bolum, unite, sira })));
}

/**
 * Her ünitenin durumu: açık mı, geçildi mi, en iyi oranı ve yıldızı. Bölümün ilk ünitesi
 * açıktır; sonrakiler bir önceki geçilince açılır. Geçilmiş ünite her zaman açıktır.
 * @param {YolDosyasi} yol
 * @param {Oyun} oyun
 * @returns {Map<string, UniteDurumu>}
 */
export function uniteDurumlari(yol, oyun) {
  /** @type {Map<string, UniteDurumu>} */
  const durum = new Map();
  for (const bolum of yol.bolumler) {
    let oncekiGecti = true;
    for (const unite of bolum.uniteler) {
      const k = oyun.uniteler[unite.id];
      const gecti = k?.gecti ?? false;
      const enIyi = k?.enIyi ?? 0;
      durum.set(unite.id, { acik: oncekiGecti || gecti, gecti, enIyi, yildiz: gecti ? yildiz(enIyi) : 0 });
      oncekiGecti = gecti;
    }
  }
  return durum;
}

/**
 * Bitmiş bir ünite turunu kaydeder.
 * @param {Oyun} oyun
 * @param {string} uniteId
 * @param {number} dogru
 * @param {number} toplam
 * @returns {{ oyun: Oyun, gecti: boolean, ilkGecis: boolean }}
 */
export function uniteSonucu(oyun, uniteId, dogru, toplam) {
  const oran = toplam > 0 ? dogru / toplam : 0;
  const onceki = oyun.uniteler[uniteId] ?? { enIyi: 0, gecti: false };
  const gecti = oran >= GECME_ORANI;
  const kayit = { enIyi: Math.max(onceki.enIyi, oran), gecti: onceki.gecti || gecti };
  return { oyun: { ...oyun, uniteler: { ...oyun.uniteler, [uniteId]: kayit } }, gecti, ilkGecis: gecti && !onceki.gecti };
}

/**
 * Sıradaki açık ve geçilmemiş ünite (yolda "devam et" için); hepsi geçildiyse null.
 * @param {YolDosyasi} yol
 * @param {Oyun} oyun
 */
export function siradakiUnite(yol, oyun) {
  const durum = uniteDurumlari(yol, oyun);
  return tumUniteler(yol).find(({ unite }) => {
    const d = durum.get(unite.id);
    return d?.acik && !d.gecti;
  })?.unite ?? null;
}

/**
 * Metnin 32 bitlik özeti (FNV-1a).
 * @param {string} metin
 */
export function ozet32(metin) {
  let h = 0x811c9dc5;
  for (let i = 0; i < metin.length; i++) {
    h ^= metin.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Tohumlu sayı üreteci (mulberry32): aynı tohum aynı diziyi verir. Günlük quiz herkese aynı
 * gün aynı soruları sorsun diye.
 * @param {string} tohum
 * @returns {() => number} 0 ile 1 arasında
 */
export function tohumluRastgele(tohum) {
  let a = ozet32(tohum);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Günün ünitesi: tarihten seçilir, herkese aynıdır; ünitenin kilidine bakılmaz.
 * @param {YolDosyasi} yol
 * @param {string} gun
 */
export function gunlukUnite(yol, gun) {
  const hepsi = tumUniteler(yol);
  return hepsi.length ? hepsi[ozet32(`gunluk:${gun}`) % hepsi.length].unite : null;
}

/**
 * Bugünün günlük quizi oynandıysa sonucu, oynanmadıysa null.
 * @param {Oyun} oyun
 * @param {string} gun
 */
export function gunlukSonucu(oyun, gun) {
  return oyun.gunluk?.gun === gun ? oyun.gunluk : null;
}

/**
 * Günlük quizin sonucunu kaydeder.
 * @param {Oyun} oyun
 * @param {GunlukKaydi} kayit
 * @returns {Oyun}
 */
export function gunluguKaydet(oyun, kayit) {
  return { ...oyun, gunluk: { ...kayit } };
}

// ---------------------------------------------------------------------------
// Dersler (KARARLAR.md, 317)
// ---------------------------------------------------------------------------
// Her ünite, yapı listesinin sırası bozulmadan 5-7 yapılık derslere bölünür. Bir dersin üç
// aşaması vardır: Keşfet, Alıştır, Ustalaş. Bir aşama, turunda soruların en az %80'i doğru
// cevaplanınca geçilir ve sıradaki aşama açılır. Her ünitenin ilk dersi açıktır; sıradaki
// ders, öncekinin Keşfet aşaması geçilince açılır. "Bunu biliyorum" ünitenin bütün derslerinde
// Keşfet'i geçilmiş sayar; puan vermez.

/** Bir dersteki yapı sayısının sınırları. */
export const DERS_BOYU = Object.freeze({ enAz: 5, enCok: 7 });
/** Dersin aşamaları, sırayla. */
export const ASAMALAR = /** @type {const} */ (['kesfet', 'alistir', 'ustalas']);
/** Bir aşama ilk kez geçilince eklenen puan (Keşfet, Alıştır, Ustalaş). */
export const ASAMA_PUANI = Object.freeze([10, 15, 20]);

/**
 * @typedef {{ id: string, unite: string, sira: number, toplam: number, yapilar: string[] }} Ders
 *   id: "<ünite>/<sıra+1>"; sira: ünite içindeki sıra (0'dan); toplam: ünitenin ders sayısı
 * @typedef {{ asama: number, enIyi: number[] }} DersKaydi
 *   asama: geçilen aşama sayısı (0-3); enIyi: her aşamanın en iyi doğru oranı
 * @typedef {{ acik: boolean, asama: number, enIyi: number[] }} DersDurumu
 */

/**
 * n yapının derslere bölünüşü: en az sayıda ders, boyları birbirine olabildiğince yakın, öndeki
 * dersler bir fazla. 12 → 6 + 6, 13 → 7 + 6, 16 → 6 + 5 + 5. 8 ve 9 yapılık ünitede bir ders
 * 4 yapıya düşer (iki ders gerekir, 5'er yapıya yetmez).
 * @param {number} n
 * @returns {number[]}
 */
export function dersBoylari(n) {
  if (n <= 0) return [];
  const k = Math.ceil(n / DERS_BOYU.enCok);
  const taban = Math.floor(n / k);
  return Array.from({ length: k }, (_, i) => taban + (i < n % k ? 1 : 0));
}

/**
 * Ünitenin dersleri.
 * @param {Unite} unite
 * @returns {Ders[]}
 */
export function dersler(unite) {
  const boylar = dersBoylari(unite.yapilar.length);
  let bas = 0;
  return boylar.map((boy, sira) => {
    const yapilar = unite.yapilar.slice(bas, bas + boy);
    bas += boy;
    return { id: `${unite.id}/${sira + 1}`, unite: unite.id, sira, toplam: boylar.length, yapilar };
  });
}

/**
 * Kimliğinden ders ("<ünite>/<n>").
 * @param {YolDosyasi} yol
 * @param {string} id
 * @returns {{ unite: Unite, ders: Ders } | null}
 */
export function dersBul(yol, id) {
  const [uniteId] = id.split('/');
  const unite = tumUniteler(yol).find((u) => u.unite.id === uniteId)?.unite;
  const ders = unite ? dersler(unite).find((d) => d.id === id) : undefined;
  return unite && ders ? { unite, ders } : null;
}

/**
 * Saklanan ders kaydı. Bu kurala geçmeden önce geçilmiş bir ünitenin dersleri Keşfet'i
 * geçilmiş sayılır.
 * @param {Oyun} oyun
 * @param {Ders} ders
 * @returns {DersKaydi}
 */
function dersKaydi(oyun, ders) {
  const k = oyun.dersler?.[ders.id];
  const eskiGecis = oyun.uniteler[ders.unite]?.gecti ? 1 : 0;
  return { asama: Math.max(k?.asama ?? 0, eskiGecis), enIyi: k?.enIyi ? [...k.enIyi] : [0, 0, 0] };
}

/**
 * Ünitenin derslerinin durumu, sırayla.
 * @param {Unite} unite
 * @param {Oyun} oyun
 * @returns {DersDurumu[]}
 */
export function dersDurumlari(unite, oyun) {
  let oncekiKesfedildi = true;
  return dersler(unite).map((ders) => {
    const k = dersKaydi(oyun, ders);
    const durum = { acik: oncekiKesfedildi || k.asama > 0, asama: k.asama, enIyi: k.enIyi };
    oncekiKesfedildi = k.asama > 0;
    return durum;
  });
}

/**
 * Ünitenin ders özeti: kaç ders keşfedildi, kaçında ustalaşıldı.
 * @param {Unite} unite
 * @param {Oyun} oyun
 */
export function uniteDersOzeti(unite, oyun) {
  const d = dersDurumlari(unite, oyun);
  return { toplam: d.length, biten: d.filter((x) => x.asama > 0).length, tac: d.filter((x) => x.asama >= ASAMALAR.length).length };
}

/**
 * Bitmiş bir aşama turunu kaydeder. Yalnız açık olan aşama ilerletir; geçilmiş bir aşamayı
 * yeniden oynamak yalnız en iyi oranı günceller.
 * @param {Oyun} oyun
 * @param {Ders} ders
 * @param {number} asama 0 Keşfet, 1 Alıştır, 2 Ustalaş
 * @param {number} dogru
 * @param {number} toplam
 * @returns {{ oyun: Oyun, gecti: boolean, ilkGecis: boolean, bonus: number }}
 */
export function dersSonucu(oyun, ders, asama, dogru, toplam) {
  const oran = toplam > 0 ? dogru / toplam : 0;
  const k = dersKaydi(oyun, ders);
  const gecti = oran >= GECME_ORANI;
  const ilkGecis = gecti && k.asama === asama;
  const enIyi = k.enIyi.map((v, i) => (i === asama ? Math.max(v, oran) : v));
  const kayit = { asama: ilkGecis ? asama + 1 : k.asama, enIyi };
  const bonus = ilkGecis ? ASAMA_PUANI[asama] : 0;
  return { oyun: { ...oyun, dersler: { ...oyun.dersler, [ders.id]: kayit } }, gecti, ilkGecis, bonus };
}

/**
 * "Bunu biliyorum": ünitenin bütün derslerinde Keşfet geçilmiş sayılır. Puan eklenmez.
 * @param {Oyun} oyun
 * @param {Unite} unite
 * @returns {Oyun}
 */
export function bunuBiliyorum(oyun, unite) {
  const yeni = { ...oyun.dersler };
  for (const ders of dersler(unite)) {
    const k = dersKaydi(oyun, ders);
    yeni[ders.id] = { asama: Math.max(1, k.asama), enIyi: k.enIyi };
  }
  return { ...oyun, dersler: yeni };
}

/**
 * Yolda sıradaki ders: açık ve Keşfet'i henüz geçilmemiş ilk ders. Hepsi keşfedildiyse null.
 * @param {YolDosyasi} yol
 * @param {Oyun} oyun
 * @returns {Ders | null}
 */
export function siradakiDers(yol, oyun) {
  for (const { unite } of tumUniteler(yol)) {
    const durum = dersDurumlari(unite, oyun);
    const i = durum.findIndex((d) => d.acik && d.asama === 0);
    if (i >= 0) return dersler(unite)[i];
  }
  return null;
}
