// @ts-check
// Quiz yolu, günlük quiz ve puanlama: ünitelerin kilidi ve yıldızları, puan, düzey, günlük
// hedef ve seri. Saf mantıktır (ekran ve depo yok); sinama/yol.test.mjs içinde sınanır.
// Yolun içeriği (bölümler, üniteler, yapılar) site/veri/quiz-yolu.json dosyasındadır;
// ekran tarafı quiz-arayuz.js içindedir.
//
// Kurallar (KARARLAR.md, 187):
//   - Doğru cevap 10 puandır. Süreli turda kalan her 2 saniye 1 puan ekler (en çok 10).
//   - Günlük quizde puanlar iki katıdır; günlük quiz günde bir kez oynanır.
//   - Bir ünite, bir turda soruların en az %80'i doğruysa geçilir; ilk geçişte 20 puan eklenir.
//   - Her bölümün ilk ünitesi açıktır; sonraki ünite bir öncekini geçince açılır.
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
 *   gunler: Record<string, GunKaydi>, uniteler: Record<string, UniteKaydi>, gunluk: GunlukKaydi | null
 * }} Oyun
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
  return { surum: 1, toplam: 0, hedef: VARSAYILAN_HEDEF, sureli: false, gunler: {}, uniteler: {}, gunluk: null };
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
