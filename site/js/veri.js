// @ts-check
// Yapı verisi: yükleme, yayın süzgeci ve ad yardımcıları.
// Bu modülde tarayıcıya özgü tek işlev yapilariYukle'dir; gerisi saf mantıktır
// ve sinama/ altında sınanır.

/**
 * @typedef {'la' | 'tr' | 'en'} TerimDili
 * @typedef {{ tr?: string, en?: string }} IkiDil
 * @typedef {{
 *   id: string, ta2?: number | null, tur: string, sistem: string, bolge?: string, altBolge?: string,
 *   ust?: string | null, taraf: 'cift' | 'tek',
 *   ad: { la: string, kisa?: string, tr?: string, en?: string },
 *   esanlam?: { la?: string[], tr?: string[], en?: string[] },
 *   model?: { dosya: string, aglar: string[] },
 *   kart?: { kisaca?: IkiDil, konum?: IkiDil, komsuluk?: IkiDil, sinirDamar?: IkiDil, gorev?: IkiDil,
 *            kesitte?: IkiDil, klinik?: IkiDil, dogrulandi: boolean },
 *   kitle?: string[], kaynak?: { eser: string, sayfa?: string }[], dogrulandi: boolean, not?: string
 * }} Yapi
 * @typedef {'sag' | 'sol' | 'tek'} Taraf
 */

/** @type {TerimDili[]} */
export const TERIM_DILLERI = ['la', 'tr', 'en'];

/** Kartın bölümleri, gösterim sırasıyla. */
export const KART_BOLUMLERI = /** @type {const} */ (['kisaca', 'konum', 'komsuluk', 'sinirDamar', 'gorev', 'kesitte', 'klinik']);

/**
 * Yapının verilen dildeki adı. O dilde ad yoksa Latince ad döner.
 * @param {Yapi} yapi
 * @param {TerimDili} dil
 */
export function yapiAdi(yapi, dil) {
  return (yapi.ad[dil] ?? '').trim() || yapi.ad.la;
}

/**
 * Yapının o dildeki eş anlamlıları (boşlar atılmış).
 * @param {Yapi} yapi
 * @param {TerimDili} dil
 * @returns {string[]}
 */
export function esanlamlar(yapi, dil) {
  return (yapi.esanlam?.[dil] ?? []).map((s) => s.trim()).filter(Boolean);
}

/**
 * Ağ adından tarafı çıkarır.
 * @param {string} ag
 * @returns {Taraf}
 */
export function agTarafi(ag) {
  if (ag.endsWith('_sag')) return 'sag';
  if (ag.endsWith('_sol')) return 'sol';
  return 'tek';
}

/**
 * Yayın süzgeci. Yayın sürümünde yalnız sahibinin onayladığı kayıtlar görünür;
 * taslak görünümünde (?taslak=1) bütün kayıtlar görünür.
 * @param {Yapi[]} yapilar
 * @param {boolean} taslak
 */
export function gorunurYapilar(yapilar, taslak) {
  return taslak ? yapilar.slice() : yapilar.filter((y) => y.dogrulandi === true);
}

/**
 * Kart metni gösterilebilir mi: kart var ve onaylı (ya da taslak görünümü).
 * @param {Yapi} yapi
 * @param {boolean} taslak
 */
export function kartGorunur(yapi, taslak) {
  if (!yapi.kart) return false;
  const dolu = KART_BOLUMLERI.some((b) => (yapi.kart?.[b]?.tr ?? yapi.kart?.[b]?.en ?? '').trim() !== '');
  return dolu && (taslak || yapi.kart.dogrulandi === true);
}

/**
 * Sayfanın kullandığı dizinleri kurar.
 * @param {Yapi[]} yapilar Dosyadaki bütün kayıtlar
 * @param {boolean} taslak
 */
export function dizinKur(yapilar, taslak) {
  const gorunur = gorunurYapilar(yapilar, taslak);
  /** @type {Map<string, Yapi>} */
  const kimlikten = new Map(gorunur.map((y) => [y.id, y]));
  /** Modelde karşılığı olan, seçilebilir yapılar */
  const secilebilir = gorunur.filter((y) => y.model && y.model.aglar.length > 0);
  /** @type {Map<string, { yapi: Yapi, taraf: Taraf }>} */
  const agdan = new Map();
  for (const y of secilebilir) {
    for (const ag of y.model?.aglar ?? []) agdan.set(ag, { yapi: y, taraf: agTarafi(ag) });
  }
  return {
    gorunur, kimlikten, secilebilir, agdan, cocuklar: cocukDizini(gorunur),
    toplam: yapilar.length, onayli: yapilar.filter((y) => y.dogrulandi === true).length,
  };
}

/**
 * Üst başlıktan doğrudan alt kayıtlarına dizin.
 * @param {Yapi[]} yapilar
 * @returns {Map<string, Yapi[]>}
 */
export function cocukDizini(yapilar) {
  /** @type {Map<string, Yapi[]>} */
  const cocuklar = new Map();
  for (const y of yapilar) {
    if (!y.ust) continue;
    const liste = cocuklar.get(y.ust);
    if (liste) liste.push(y);
    else cocuklar.set(y.ust, [y]);
  }
  return cocuklar;
}

/**
 * Bir kaydın kapsadığı, modelde karşılığı olan yapılar: kendisi (modeli varsa)
 * ve bütün alt kayıtları. Grup kaydı (örnek: Ossa carpi) seçildiğinde üyeleri
 * böyle bulunur.
 * @param {Yapi} yapi
 * @param {Map<string, Yapi[]>} cocuklar
 * @returns {Yapi[]}
 */
export function kapsananYapilar(yapi, cocuklar) {
  /** @type {Yapi[]} */
  const sonuc = [];
  const gorulen = new Set();
  const yigin = [yapi];
  while (yigin.length) {
    const y = /** @type {Yapi} */ (yigin.pop());
    if (gorulen.has(y.id)) continue;
    gorulen.add(y.id);
    if (y.model && y.model.aglar.length > 0) sonuc.push(y);
    for (const c of cocuklar.get(y.id) ?? []) yigin.push(c);
  }
  return sonuc;
}

/**
 * Bir kaydın kapsadığı ağlar (grup için üyelerinin ağları).
 * @param {Yapi} yapi
 * @param {Map<string, Yapi[]>} cocuklar
 * @param {Taraf | null} [taraf]
 * @returns {string[]}
 */
export function kapsananAglar(yapi, cocuklar, taraf = null) {
  return kapsananYapilar(yapi, cocuklar).flatMap((y) => yapiAglari(y, taraf));
}

/**
 * Yayına çıkacak veri: yalnız onaylı kayıtlar. Onaylanmamış kart metni ve
 * düzenleme notu çıkarılır; onaylanmamış bir üst başlığa verilen bağ kesilir.
 * Sayfa zaten onaysız kaydı göstermez; bu işlev, onaysız kaydın yayınlanan
 * dosyada da bulunmaması içindir (veri-hatti/yayin-verisi.mjs kullanır).
 * @param {Yapi[]} yapilar
 * @returns {Yapi[]}
 */
export function yayinVerisi(yapilar) {
  const onayli = yapilar.filter((y) => y.dogrulandi === true);
  const kimlikler = new Set(onayli.map((y) => y.id));
  return onayli.map((y) => {
    const { not: _not, kart, ...gerisi } = y;
    /** @type {Yapi} */
    const kayit = { ...gerisi };
    if (kayit.ust && !kimlikler.has(kayit.ust)) kayit.ust = null;
    if (kart && kart.dogrulandi === true) kayit.kart = kart;
    return kayit;
  });
}

/**
 * Bir yapının belirli taraftaki ağları. Taraf verilmezse bütün ağları.
 * @param {Yapi} yapi
 * @param {Taraf | null} [taraf]
 * @returns {string[]}
 */
export function yapiAglari(yapi, taraf = null) {
  const aglar = yapi.model?.aglar ?? [];
  if (!taraf || taraf === 'tek') return aglar.slice();
  return aglar.filter((a) => agTarafi(a) === taraf);
}

/**
 * Üst başlık zinciri: en yakından en uzağa. Görünmeyen (onaysız) başlıkta durur.
 * @param {Yapi} yapi
 * @param {Map<string, Yapi>} kimlikten
 * @returns {Yapi[]}
 */
export function ustZinciri(yapi, kimlikten) {
  /** @type {Yapi[]} */
  const zincir = [];
  const gorulen = new Set([yapi.id]);
  let ust = yapi.ust ? kimlikten.get(yapi.ust) : undefined;
  while (ust && !gorulen.has(ust.id)) {
    zincir.push(ust);
    gorulen.add(ust.id);
    ust = ust.ust ? kimlikten.get(ust.ust) : undefined;
  }
  return zincir;
}

/**
 * Yapı dosyasını indirir.
 * @param {string} adres
 * @returns {Promise<Yapi[]>}
 */
export async function yapilariYukle(adres) {
  const yanit = await fetch(adres);
  if (!yanit.ok) throw new Error(`Veri yüklenemedi (${yanit.status}): ${adres}`);
  const dosya = await yanit.json();
  if (!dosya || !Array.isArray(dosya.yapilar)) throw new Error('Veri dosyası beklenen biçimde değil');
  return dosya.yapilar;
}
