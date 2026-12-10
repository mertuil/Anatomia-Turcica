// @ts-check
// "Göster" quizinin mantığı: ad verilir, kullanıcı yapıyı model üzerinde
// tıklar. Bu modül saf mantıktır (ekran ve depo yok); sinama/quiz.test.mjs
// içinde sınanır. Ekran tarafı quiz-arayuz.js dosyasındadır.

/**
 * @typedef {{ yapiId: string, cevap: string | null, dogru: boolean | null, puan?: number }} Soru
 *   cevap: tıklanan yapının kimliği; süresi dolan soruda boş dizgi. puan: cevabın kazandırdığı puan
 * @typedef {{ tur: 'serbest' | 'unite' | 'gunluk' | 'ders', unite?: string, gun?: string, ders?: string, asama?: number, sureli: boolean }} TurKaynagi
 *   serbest: sahnedeki yapılardan; unite: yolun bir ünitesi; gunluk: günün quizi (gun: tarihi);
 *   ders: bir dersin bir aşaması (ders: "<ünite>/<n>", asama: 0 Keşfet, 1 Alıştır, 2 Ustalaş)
 * @typedef {{ surum: 1, dil: string, sorular: Soru[], sira: number, kaynak: TurKaynagi }} Tur
 * @typedef {{ dogru: number, yanlis: number, son: number }} YapiIlerlemesi
 * @typedef {{ zaman: number, dil: string, dogru: number, toplam: number }} TurKaydi
 * @typedef {{ surum: 1, yapilar: Record<string, YapiIlerlemesi>, turlar: TurKaydi[] }} Ilerleme
 */

const TUR_GECMISI_SINIRI = 30;

/** @type {TurKaynagi} */
const SERBEST = Object.freeze({ tur: 'serbest', sureli: false });

/** @returns {Ilerleme} */
export function bosIlerleme() {
  return { surum: 1, yapilar: {}, turlar: [] };
}

/**
 * Depodan okunan değeri güvenli bir ilerleme kaydına çevirir. Bozuk ya da eski
 * biçimli veri boş kayıt sayılır.
 * @param {unknown} ham
 * @returns {Ilerleme}
 */
export function ilerlemeOku(ham) {
  const bos = bosIlerleme();
  if (!ham || typeof ham !== 'object') return bos;
  const h = /** @type {any} */ (ham);
  if (h.surum !== 1 || typeof h.yapilar !== 'object' || h.yapilar === null) return bos;
  for (const [id, v] of Object.entries(h.yapilar)) {
    const d = Number(/** @type {any} */ (v)?.dogru);
    const y = Number(/** @type {any} */ (v)?.yanlis);
    const son = Number(/** @type {any} */ (v)?.son);
    if (Number.isFinite(d) && Number.isFinite(y) && d >= 0 && y >= 0) {
      bos.yapilar[id] = { dogru: Math.floor(d), yanlis: Math.floor(y), son: Number.isFinite(son) ? son : 0 };
    }
  }
  if (Array.isArray(h.turlar)) {
    for (const t of h.turlar.slice(-TUR_GECMISI_SINIRI)) {
      if (t && Number.isFinite(t.dogru) && Number.isFinite(t.toplam) && t.toplam > 0) {
        bos.turlar.push({ zaman: Number(t.zaman) || 0, dil: String(t.dil ?? ''), dogru: t.dogru, toplam: t.toplam });
      }
    }
  }
  return bos;
}

/**
 * Bir yapının sorulma ağırlığı: hiç sorulmamış ve yanlış yapılmış olanlar daha
 * sık, iyi bilinenler daha seyrek gelir.
 * @param {YapiIlerlemesi | undefined} kayit
 */
export function agirlik(kayit) {
  if (!kayit) return 3;
  const { dogru, yanlis } = kayit;
  return Math.max(0.5, 2 + 2 * Math.min(yanlis, 4) - Math.min(dogru, 6) * 0.25) / (1 + Math.min(dogru, 6) * 0.5);
}

/**
 * Aday yapılardan ağırlıklı, yinelemesiz seçim yapar.
 * @param {string[]} adaylar Yapı kimlikleri
 * @param {Ilerleme} ilerleme
 * @param {number} sayi
 * @param {() => number} [rastgele] 0 ile 1 arasında sayı üreten işlev
 * @returns {string[]}
 */
export function soruSec(adaylar, ilerleme, sayi, rastgele = Math.random) {
  const havuz = [...new Set(adaylar)].map((id) => ({ id, w: agirlik(ilerleme.yapilar[id]) }));
  /** @type {string[]} */
  const secilen = [];
  while (secilen.length < sayi && havuz.length) {
    const toplam = havuz.reduce((t, a) => t + a.w, 0);
    let hedef = rastgele() * toplam;
    let i = 0;
    while (i < havuz.length - 1 && hedef >= havuz[i].w) {
      hedef -= havuz[i].w;
      i++;
    }
    secilen.push(havuz[i].id);
    havuz.splice(i, 1);
  }
  return secilen;
}

/**
 * Yeni tur başlatır.
 * @param {string[]} adaylar
 * @param {Ilerleme} ilerleme
 * @param {{ sayi?: number, dil: string, rastgele?: () => number, kaynak?: TurKaynagi }} secenek
 *   kaynak: turun nereden geldiği (yazılmazsa süresiz serbest tur)
 * @returns {Tur}
 */
export function turBaslat(adaylar, ilerleme, { sayi = 10, dil, rastgele = Math.random, kaynak = SERBEST }) {
  return {
    surum: 1,
    dil,
    sorular: soruSec(adaylar, ilerleme, sayi, rastgele).map((yapiId) => ({ yapiId, cevap: null, dogru: null })),
    sira: 0,
    kaynak: { ...kaynak },
  };
}

/** @param {Tur} tur */
export function turBitti(tur) {
  return tur.sira >= tur.sorular.length;
}

/**
 * Sıradaki soru; tur bittiyse null.
 * @param {Tur} tur
 * @returns {Soru | null}
 */
export function gecerliSoru(tur) {
  return tur.sorular[tur.sira] ?? null;
}

/**
 * Sıradaki soruyu cevaplar. Çift yapılarda sağ da sol da doğru sayılır; bu
 * yüzden cevap, tıklanan ağın değil yapının kimliğidir.
 * Aynı soru ikinci kez cevaplanamaz.
 * @param {Tur} tur
 * @param {string} yapiId Kullanıcının tıkladığı yapı; süre dolduysa boş dizgi
 * @param {(dogru: boolean) => number} [puanla] Cevabın puanı (yazılmazsa puan tutulmaz)
 * @returns {{ tur: Tur, dogru: boolean, beklenen: string, puan: number } | null}
 */
export function cevapla(tur, yapiId, puanla) {
  const soru = gecerliSoru(tur);
  if (!soru || soru.cevap !== null) return null;
  const dogru = yapiId !== '' && yapiId === soru.yapiId;
  const puan = puanla ? puanla(dogru) : 0;
  const sorular = tur.sorular.map((s, i) => (i === tur.sira ? { ...s, cevap: yapiId, dogru, ...(puanla ? { puan } : {}) } : s));
  return { tur: { ...tur, sorular }, dogru, beklenen: soru.yapiId, puan };
}

/**
 * Cevaplanmış sorudan sonrakine geçer.
 * @param {Tur} tur
 * @returns {Tur}
 */
export function sonrakiSoru(tur) {
  const soru = gecerliSoru(tur);
  if (!soru || soru.cevap === null) return tur;
  return { ...tur, sira: tur.sira + 1 };
}

/**
 * Tur özeti.
 * @param {Tur} tur
 */
export function turOzeti(tur) {
  const cevaplanan = tur.sorular.filter((s) => s.cevap !== null);
  return {
    toplam: tur.sorular.length,
    cevaplanan: cevaplanan.length,
    dogru: cevaplanan.filter((s) => s.dogru).length,
    yanlislar: cevaplanan.filter((s) => !s.dogru).map((s) => s.yapiId),
    puan: cevaplanan.reduce((t, s) => t + (s.puan ?? 0), 0),
  };
}

/**
 * Tek bir cevabı ilerlemeye işler.
 * @param {Ilerleme} ilerleme
 * @param {string} yapiId Sorulan yapı
 * @param {boolean} dogru
 * @param {number} zaman
 * @returns {Ilerleme}
 */
export function cevabiIsle(ilerleme, yapiId, dogru, zaman) {
  const onceki = ilerleme.yapilar[yapiId] ?? { dogru: 0, yanlis: 0, son: 0 };
  return {
    ...ilerleme,
    yapilar: {
      ...ilerleme.yapilar,
      [yapiId]: { dogru: onceki.dogru + (dogru ? 1 : 0), yanlis: onceki.yanlis + (dogru ? 0 : 1), son: zaman },
    },
  };
}

/**
 * Biten turu geçmişe ekler.
 * @param {Ilerleme} ilerleme
 * @param {Tur} tur
 * @param {number} zaman
 * @returns {Ilerleme}
 */
export function turuKaydet(ilerleme, tur, zaman) {
  const o = turOzeti(tur);
  const turlar = [...ilerleme.turlar, { zaman, dil: tur.dil, dogru: o.dogru, toplam: o.toplam }].slice(-TUR_GECMISI_SINIRI);
  return { ...ilerleme, turlar };
}

/**
 * Depodan okunan yarım turu denetler: biçimi doğru mu, soruları hâlâ aday mı.
 * Uygun değilse null döner ve yeni tur başlatılır.
 * @param {unknown} ham
 * @param {Set<string>} adaylar
 * @returns {Tur | null}
 */
export function turOku(ham, adaylar) {
  const h = /** @type {any} */ (ham);
  if (!h || h.surum !== 1 || !Array.isArray(h.sorular) || !Number.isInteger(h.sira)) return null;
  if (h.sira < 0 || h.sira >= h.sorular.length) return null;
  /** @type {Soru[]} */
  const sorular = [];
  for (const s of h.sorular) {
    if (!s || typeof s.yapiId !== 'string' || !adaylar.has(s.yapiId)) return null;
    const cevap = typeof s.cevap === 'string' ? s.cevap : null;
    /** @type {Soru} */
    const soru = { yapiId: s.yapiId, cevap, dogru: cevap === null ? null : cevap === s.yapiId };
    if (cevap !== null && Number.isFinite(s.puan) && s.puan >= 0) soru.puan = s.puan;
    sorular.push(soru);
  }
  return { surum: 1, dil: String(h.dil ?? 'la'), sorular, sira: h.sira, kaynak: kaynakOku(h.kaynak) };
}

/**
 * Saklanan turun kaynağı; tanınmayan kaynak süresiz serbest tur sayılır.
 * @param {any} k
 * @returns {TurKaynagi}
 */
function kaynakOku(k) {
  const sureli = k?.sureli === true;
  if (k?.tur === 'unite' && typeof k.unite === 'string') return { tur: 'unite', unite: k.unite, sureli };
  if (k?.tur === 'ders' && typeof k.unite === 'string' && typeof k.ders === 'string' && [0, 1, 2].includes(k.asama)) {
    return { tur: 'ders', unite: k.unite, ders: k.ders, asama: k.asama, sureli };
  }
  if (k?.tur === 'gunluk' && typeof k.unite === 'string' && typeof k.gun === 'string') return { tur: 'gunluk', unite: k.unite, gun: k.gun, sureli: false };
  return { tur: 'serbest', sureli };
}

/**
 * Genel başarı özeti (bütün turlar).
 * @param {Ilerleme} ilerleme
 */
export function genelOzet(ilerleme) {
  const kayitlar = Object.values(ilerleme.yapilar);
  const dogru = kayitlar.reduce((t, k) => t + k.dogru, 0);
  const yanlis = kayitlar.reduce((t, k) => t + k.yanlis, 0);
  return { calisilan: kayitlar.length, dogru, yanlis, tur: ilerleme.turlar.length };
}
