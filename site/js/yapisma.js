// @ts-check
// Kas yapışma alanları: hangi alanın gösterileceği ve kemiğe tutunan yapılar
// (belgeler/KARARLAR.md, 154-157). Saf mantıktır; çizimi yapisma-arayuz.js yapar.
//
// Veri (veri/yapisma.json) Z-Anatomy'nin "2: Muscular insertions" koleksiyonundan
// türetilir. Her alan bir ya da birden çok kayda (kas, kas bölümü, tendon, bağ) bağlıdır,
// üzerinde durduğu kemiği ve yanı bilinir. Tür: origo, insersiyo, tutunma (bağ: origo ve
// insersiyo ayrımı yok) ya da belirsiz (kaynakta türü çelişkili ya da standart tanımla
// uyuşmayan alan; sahibinin onayına kadar türü verilmez).

/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {'origo' | 'insersiyo' | 'tutunma' | 'belirsiz'} AlanTuru
 * @typedef {{ ag: string, yapilar: string[], tur: AlanTuru, taraf: 'sag' | 'sol', kemik: string, taslak?: true }} YapismaAlani
 * @typedef {{ surum: number, lisans: string, atif: string, alanlar: YapismaAlani[] }} YapismaDosyasi
 * @typedef {{ yapidan: Map<string, YapismaAlani[]>, kemikten: Map<string, YapismaAlani[]>, alanlar: YapismaAlani[] }} YapismaDizini
 */

/** Alan türleri, kartta sıralandıkları düzende. */
export const ALAN_TURLERI = /** @type {const} */ (['origo', 'insersiyo', 'belirsiz', 'tutunma']);

/** Kas gibi davranan kayıt türleri: üstündeki kasın (bütün kasın, başın) alanlarını da gösterir. */
const KAS_TURLERI = new Set(['kas', 'kas-bolumu', 'tendon']);

/**
 * Yapışma dosyasından dizin kurar. Yeri kuşkulu alanlar (taslak: true) yalnız taslak görünümünde
 * dizine girer (209. karar); yayın görünümünde ne sahnede ne kartta görünürler.
 * @param {YapismaDosyasi} dosya
 * @param {boolean} [taslak]
 * @returns {YapismaDizini}
 */
export function yapismaDizini(dosya, taslak = false) {
  const alanlar = taslak ? dosya.alanlar : dosya.alanlar.filter((a) => !a.taslak);
  /** @type {Map<string, YapismaAlani[]>} */
  const yapidan = new Map();
  /** @type {Map<string, YapismaAlani[]>} */
  const kemikten = new Map();
  const ekle = (/** @type {Map<string, YapismaAlani[]>} */ m, /** @type {string} */ k, /** @type {YapismaAlani} */ a) => {
    const liste = m.get(k);
    if (liste) liste.push(a);
    else m.set(k, [a]);
  };
  for (const a of alanlar) {
    for (const id of a.yapilar) ekle(yapidan, id, a);
    ekle(kemikten, a.kemik, a);
  }
  return { yapidan, kemikten, alanlar };
}

/**
 * Yayına çıkacak yapışma dosyası: yeri kuşkulu alanlar (taslak: true) çıkarılır
 * (veri-hatti/yayin-verisi.mjs; 276. karar). Alanların ağları model dosyasında kalır; sayfa yalnız
 * verisi olan alanın ağını gösterir (yapisma-arayuz.js), bu yüzden çıkan alan hiçbir görünümde görünmez.
 * @param {YapismaDosyasi} dosya
 * @returns {YapismaDosyasi}
 */
export function yayinYapismalari(dosya) {
  return { ...dosya, alanlar: dosya.alanlar.filter((a) => !a.taslak) };
}

/**
 * Kaydın ve altındaki kayıtların kimlikleri.
 * @param {Yapi} yapi
 * @param {Map<string, Yapi[]>} cocuklar
 */
function altlariyla(yapi, cocuklar) {
  const sonuc = new Set([yapi.id]);
  const yigin = [yapi];
  while (yigin.length) {
    const y = /** @type {Yapi} */ (yigin.pop());
    for (const c of cocuklar.get(y.id) ?? []) {
      if (sonuc.has(c.id)) continue;
      sonuc.add(c.id);
      yigin.push(c);
    }
  }
  return sonuc;
}

/**
 * Seçili kayıt için yapışma verisi indirilsin mi. Veri yüklenmeden sorulur; bu yüzden
 * yalnız sistemine ve türüne bakılır: kas sistemi (kaslar, başları, kas grupları),
 * iskelet (kemikler, kemik grupları), bağlar ve kıkırdaklar (cartilago thyroidea gibi
 * kas tutunan kıkırdaklar başka sistemdedir). Alanı olmayan aday için bölüm boş kalır.
 * @param {Pick<Yapi, 'sistem' | 'tur'>} yapi
 */
export function yapismaAdayi(yapi) {
  return yapi.sistem === 'kas' || yapi.sistem === 'iskelet' || yapi.tur === 'bag' || yapi.tur === 'kikirdak';
}

/**
 * Üst kas kaydının altında durduğu hâlde onun alanlarını paylaşmayan kaslar. TA2 m. psoas minor'ü
 * m. iliopsoas'ın altında sayar; ama kas ortak insersiyoya (trochanter minor) katılmaz, pecten
 * ossis pubis ve eminentia iliopubica'ya tutunur (kartındaki insersiyo).
 */
const ORTAK_ALANA_KATILMAZ = new Set(['psoas_minor']);

/**
 * Seçili kaydın gösterilecek yapışma alanları.
 * - Kas, kas bölümü, tendon: kendi alanları, altındaki kayıtların alanları ve üstündeki
 *   kas kayıtlarının (tür kas ya da kas bölümü oldukça) kendi alanları. Kasın başı
 *   seçilince kasın ortak insersiyosu da görünür; kardeş başların alanları görünmez.
 * - Kemik (alanların üzerinde durduğu kayıt): üzerindeki bütün alanlar.
 * - Öbür kayıtlar (bağ): kendi alanları.
 * Çift yapıda taraf verilmişse yalnız o yanın alanları alınır.
 * @param {YapismaDizini} dizin
 * @param {Yapi} yapi
 * @param {'sag' | 'sol' | null} taraf
 * @param {Map<string, Yapi>} kimlikten
 * @param {Map<string, Yapi[]>} cocuklar
 * @returns {YapismaAlani[]}
 */
export function gosterilecekAlanlar(dizin, yapi, taraf, kimlikten, cocuklar) {
  /** @type {Set<YapismaAlani>} */
  const sonuc = new Set();
  const yan = yapi.taraf === 'cift' ? taraf : null;
  const uygun = (/** @type {YapismaAlani} */ a) => !yan || a.taraf === yan;
  const kimlikler = altlariyla(yapi, cocuklar);
  for (const id of kimlikler) {
    for (const a of dizin.kemikten.get(id) ?? []) if (uygun(a)) sonuc.add(a);
    for (const a of dizin.yapidan.get(id) ?? []) if (uygun(a)) sonuc.add(a);
  }
  if (KAS_TURLERI.has(yapi.tur) && !ORTAK_ALANA_KATILMAZ.has(yapi.id)) {
    for (let u = yapi.ust ? kimlikten.get(yapi.ust) : undefined, n = 0; u && n < 20; u = u.ust ? kimlikten.get(u.ust) : undefined, n++) {
      if (u.tur !== 'kas' && u.tur !== 'kas-bolumu') break;
      for (const a of dizin.yapidan.get(u.id) ?? []) if (uygun(a)) sonuc.add(a);
    }
  }
  return [...sonuc];
}

/**
 * Kartta gösterilecek yapışma bilgisi.
 * - Kemik için: ona tutunan kayıtlar, alan türüne göre (bağlar "tutunma" altında).
 * - Öbürleri için: alanlarının durduğu kemikler, alan türüne göre.
 * Görünmeyen kayıtlar (adı yayınlanmamış) listeye girmez. Her grup kendi içinde tekildir.
 * @param {YapismaAlani[]} alanlar gosterilecekAlanlar sonucu
 * @param {Yapi} yapi
 * @param {Map<string, Yapi>} kimlikten
 * @param {Map<string, Yapi[]>} cocuklar
 * @returns {{ kemik: boolean, gruplar: { tur: AlanTuru, yapilar: Yapi[] }[] }}
 */
export function yapismaOzeti(alanlar, yapi, kimlikten, cocuklar) {
  const kimlikler = altlariyla(yapi, cocuklar);
  const kemik = alanlar.some((a) => kimlikler.has(a.kemik));
  /** @type {Map<AlanTuru, Map<string, Yapi>>} */
  const gruplar = new Map();
  for (const a of alanlar) {
    const hedefler = kemik ? (kimlikler.has(a.kemik) ? a.yapilar : []) : [a.kemik];
    for (const id of hedefler) {
      const y = kimlikten.get(id);
      if (!y) continue;
      let g = gruplar.get(a.tur);
      if (!g) gruplar.set(a.tur, (g = new Map()));
      g.set(y.id, y);
    }
  }
  return {
    kemik,
    gruplar: ALAN_TURLERI.filter((t) => gruplar.has(t)).map((tur) => ({ tur, yapilar: [.../** @type {Map<string, Yapi>} */ (gruplar.get(tur)).values()] })),
  };
}
