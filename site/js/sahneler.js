// @ts-check
// Hazır sahneler: sistem sahneleri ve bölge sahneleri. Sahne, katman durumunu (açık
// sistemler, alt katmanlar, saydamlık) kurar. Bölge sahnesi ayrıca bir bölge süzgeci kurar:
// bölgenin dışında kalan ağlar, katmanları açık olsa da çizilmez. Süzgeç sahne kurulduktan
// sonra da kalır; kol sahnesinde dolaşım katmanı açılırsa kolun damarları görünür.
// Kamera sahnenin asıl yapılarına bakar.
//
// Saf mantıktır (ekran yok); sinama/sahneler.test.mjs içinde sınanır. Panelin ekranı
// sahneler-arayuz.js, uygulanması ana.js içindedir. (Üç boyutlu çizim sahne.js'tedir.)
import { altAcik } from './katman.js';
import { agTarafi } from './veri.js';

/**
 * @typedef {import('./veri.js').TemelYapi} TemelYapi
 * @typedef {import('./katman.js').Katman} Katman
 * @typedef {import('./katman.js').KatmanDurumu} KatmanDurumu
 * @typedef {string | { bolge: string, alt?: string[] }} Secici
 *   Dizgi: tek kaydın kimliği. Nesne: o bölgedeki kayıtlar; alt verilmişse yalnız bu alt
 *   bölgelerdekiler.
 * @typedef {{ id: string, ust?: string, secici: Secici[], kemik?: Secici[], tarafli?: boolean, yon?: 'on' | 'arka' }} BolgeTanimi
 *   secici: bölgenin kendi yapıları (bütün sistemlerden). Bölgesi uyan ama alt bölgesi yazılmamış
 *   damar ve sinir kayıtları her alt bölgeye girer (UZUN_YAPI_SISTEMLERI). kemik: bölgenin
 *   yapılarının tutunduğu ya da eklemleştiği,
 *   bölgenin dışında kayıtlı kemikler (bağlam; yalnız iskelet kayıtları). ust: bölge listesinde
 *   altında durduğu bölge. tarafli: sağ, sol ya da ikisi seçilebilir. yon: kameranın durduğu taraf.
 * @typedef {{ id: string, sistemler: string[], asil: string[], opaklik?: Record<string, number>, turler?: string[], baglam?: string[] }} SahneCesidi
 *   sistemler: açılan sistemler (varsayılan alt katmanlarıyla); asil: sahnenin asıl gösterdiği
 *   sistemler (kamera bunlara bakar; bölgede bunlardan çizilecek yapı yoksa çeşit sunulmaz);
 *   opaklik: sisteme göre (yazılmayan opaktır); turler: verilmişse bölgenin yalnız bu türdeki
 *   yapıları (bölgenin bağlam kemikleri yerine baglam kullanılır); baglam: ek bağlam kemikleri
 * @typedef {'sag' | 'sol'} Taraf
 * @typedef {{ tur: 'sistem', sistem: string } | { tur: 'bolge', bolge: string, cesit: string, taraf: Taraf | null }} SahneKimligi
 *   taraf: null ise iki taraf (yalnız tarafli bölgelerde anlamlıdır)
 * @typedef {{ durum: KatmanDurumu, suzgec: Set<string> | null, odak: string[], yon: 'on' | 'arka' }} SahneKurulumu
 *   suzgec: bölge sahnesinde çizilebilecek ağlar; sistem sahnesinde null (bütün vücut).
 *   odak: kameranın baktığı ağlar
 * @typedef {{ temel: TemelYapi[], katmanlar: Katman[], agKatmani: ReadonlyMap<string, { sistem: string, alt: string }> }} SahneVerisi
 */

/**
 * Alt bölgesi yazılmamış kayıtlardan yalnız bu sistemlerinkiler her alt bölgenin sahnesine
 * girer: birden çok alt bölgeyi geçen uzun yapılardır (n. medianus, v. cephalica,
 * n. ischiadicus, truncus sympathicus). Öbür sistemlerin alt bölgesiz kayıtları (ekstremite
 * fasyaları, bursaları, tendon kılıfları) yalnız bütün bölgenin sahnesinde görünür; alt bölgeleri
 * veride yazılınca alt bölge sahnelerine de kendiliğinden girer.
 */
export const UZUN_YAPI_SISTEMLERI = Object.freeze(['dolasim', 'sinir']);

/** Psoas major'un başladığı omurlar (kalça ve alt ekstremite sahnelerinde bağlam). */
const BEL_OMURLARI = ['vertebra_t12', 'vertebra_l1', 'vertebra_l2', 'vertebra_l3', 'vertebra_l4', 'vertebra_l5'];

/**
 * Bölgeler, paneldeki sırayla. Bölge ve alt bölge adları veri dosyasındaki bolge ve altBolge
 * alanlarıdır; kas ile iskelet omuzu farklı adlandırır (omuz, omuz-kusagi), göğüs kafesi ve
 * omurga gövdenin ayrı alt bölgeleridir, kalça kemiği (os coxae) alt ekstremitededir. Bağlam
 * kemikleri, bölgenin kaslarının ve bağlarının tutunduğu komşu kemiklerdir; böylece kasların
 * uçları boşta kalmaz.
 * @type {readonly BolgeTanimi[]}
 */
export const BOLGELER = Object.freeze([
  { id: 'bas', secici: [{ bolge: 'bas' }], kemik: ['os_hyoideum'] },
  {
    id: 'boyun', secici: [{ bolge: 'boyun' }],
    kemik: ['os_occipitale', 'os_temporale', 'mandibula', 'clavicula', 'scapula', 'manubrium_sterni', 'costa_1', 'costa_2', 'vertebra_t1'],
  },
  {
    id: 'govde', secici: [{ bolge: 'govde' }, 'os_coxae'],
    kemik: [{ bolge: 'boyun', alt: ['omurga'] }, 'os_occipitale', 'os_temporale', 'clavicula', 'scapula', 'humerus'],
  },
  {
    id: 'gogus', ust: 'govde', secici: [{ bolge: 'govde', alt: ['gogus', 'gogus-kafesi'] }],
    kemik: [{ bolge: 'govde', alt: ['omurga'] }, 'clavicula', 'scapula', 'humerus'],
  },
  {
    id: 'karin', ust: 'govde', secici: [{ bolge: 'govde', alt: ['karin'] }],
    kemik: [{ bolge: 'govde', alt: ['omurga', 'gogus-kafesi'] }, 'os_coxae'],
  },
  {
    id: 'pelvis', ust: 'govde', secici: [{ bolge: 'govde', alt: ['pelvis'] }, 'os_coxae', 'os_sacrum', 'os_coccygis'],
    kemik: ['vertebra_l4', 'vertebra_l5'],
  },
  {
    id: 'sirt', ust: 'govde', secici: [{ bolge: 'govde', alt: ['sirt', 'omurga'] }],
    kemik: [{ bolge: 'boyun', alt: ['omurga'] }, { bolge: 'govde', alt: ['gogus-kafesi'] }, 'os_occipitale', 'os_temporale', 'clavicula', 'scapula', 'humerus', 'os_coxae'],
    yon: 'arka',
  },
  { id: 'ust-ekstremite', secici: [{ bolge: 'ust-ekstremite' }], kemik: ['manubrium_sterni', 'costa_1'], tarafli: true },
  {
    id: 'omuz', ust: 'ust-ekstremite', secici: [{ bolge: 'ust-ekstremite', alt: ['omuz', 'omuz-kusagi'] }],
    kemik: ['humerus', 'manubrium_sterni', 'costa_1'], tarafli: true,
  },
  { id: 'kol', ust: 'ust-ekstremite', secici: [{ bolge: 'ust-ekstremite', alt: ['kol'] }], kemik: ['scapula', 'radius', 'ulna'], tarafli: true },
  { id: 'dirsek', ust: 'ust-ekstremite', secici: [{ bolge: 'ust-ekstremite', alt: ['dirsek'] }], kemik: ['humerus', 'radius', 'ulna'], tarafli: true },
  {
    id: 'on-kol', ust: 'ust-ekstremite', secici: [{ bolge: 'ust-ekstremite', alt: ['on-kol'] }],
    kemik: ['humerus', { bolge: 'ust-ekstremite', alt: ['el'] }], tarafli: true,
  },
  { id: 'el', ust: 'ust-ekstremite', secici: [{ bolge: 'ust-ekstremite', alt: ['el'] }], kemik: ['radius', 'ulna'], tarafli: true },
  { id: 'alt-ekstremite', secici: [{ bolge: 'alt-ekstremite' }], kemik: [...BEL_OMURLARI, 'os_sacrum', 'os_coccygis'], tarafli: true },
  {
    id: 'kalca', ust: 'alt-ekstremite', secici: [{ bolge: 'alt-ekstremite', alt: ['kalca'] }],
    kemik: ['femur', ...BEL_OMURLARI, 'os_sacrum', 'os_coccygis'], tarafli: true,
  },
  { id: 'uyluk', ust: 'alt-ekstremite', secici: [{ bolge: 'alt-ekstremite', alt: ['uyluk'] }], kemik: ['os_coxae', 'patella', 'tibia', 'fibula'], tarafli: true },
  { id: 'diz', ust: 'alt-ekstremite', secici: [{ bolge: 'alt-ekstremite', alt: ['diz'] }], kemik: ['femur', 'tibia', 'fibula'], tarafli: true },
  {
    id: 'bacak', ust: 'alt-ekstremite', secici: [{ bolge: 'alt-ekstremite', alt: ['bacak'] }],
    kemik: ['femur', { bolge: 'alt-ekstremite', alt: ['ayak'] }], tarafli: true,
  },
  { id: 'ayak', ust: 'alt-ekstremite', secici: [{ bolge: 'alt-ekstremite', alt: ['ayak'] }], kemik: ['tibia', 'fibula'], tarafli: true },
]);

/**
 * Bölge sahnesinin çeşitleri, paneldeki sırayla. Kemik sahnesinde yalnız iskelet açıktır (el ve
 * ayak kemikleri kaslar açıkken görünmez). Damar ve sinir sahnesinde iskelet saydamdır
 * ki kemiklerin arkasındaki damarlar ve sinirler görünsün.
 * @type {readonly SahneCesidi[]}
 */
export const SAHNE_CESITLERI = Object.freeze([
  { id: 'kemik', sistemler: ['iskelet'], asil: ['iskelet'] },
  { id: 'kemik-kas', sistemler: ['iskelet', 'kas'], asil: ['kas'] },
  { id: 'eklem', sistemler: ['iskelet', 'eklem'], asil: ['eklem'] },
  { id: 'damar-sinir', sistemler: ['iskelet', 'dolasim', 'sinir'], asil: ['dolasim', 'sinir'], opaklik: { iskelet: 0.3 } },
  { id: 'dis', sistemler: ['iskelet'], asil: ['iskelet'], turler: ['dis'], baglam: ['maxilla', 'mandibula'] },
]);

/**
 * Sistem sahnesinde iskelet bağlam olarak açık kalır. Kaslar ve eklemler kemiklere tutunur,
 * iskelet opaktır; öbür sistemlerde iskelet saydamdır ki içindeki yapılar görünsün.
 * İskelet sahnesinde yalnız iskelet açıktır.
 * @type {Readonly<Record<string, number>>} sistem -> iskeletin opaklığı (yazılmayanlarda 0,3)
 */
export const SISTEM_ISKELET_OPAKLIGI = Object.freeze({ kas: 1, eklem: 1 });
const BAGLAM_OPAKLIGI = 0.3;

/** @param {string} id */
export const bolgeTanimi = (id) => BOLGELER.find((b) => b.id === id);
/** @param {string} id */
export const sahneCesidi = (id) => SAHNE_CESITLERI.find((c) => c.id === id);

/**
 * Sahnenin katman durumu: verilen sistemler açık, alt katmanlar varsayılan seçimde (fasya,
 * bursa, plevra gibi örten katmanlar kapalı), saydamlık verilen opaklıklarda.
 * @param {Katman[]} katmanlar
 * @param {string[]} sistemler
 * @param {Readonly<Record<string, number>>} [opaklik]
 * @returns {KatmanDurumu}
 */
export function sahneDurumu(katmanlar, sistemler, opaklik = {}) {
  const olan = new Set(katmanlar.map((k) => k.sistem));
  return {
    acik: new Set(sistemler.filter((s) => olan.has(s))),
    altKapali: new Set(katmanlar.flatMap((k) => k.altlar.filter((a) => !a.varsayilan).map((a) => a.id))),
    opaklik: new Map(Object.entries(opaklik).filter(([s, d]) => olan.has(s) && d < 1)),
  };
}

/**
 * Kayıt seçiciye uyuyor mu.
 * @param {TemelYapi} y
 * @param {Secici} secici
 * @param {boolean} altsizlar Alt bölgesi yazılmamış kayıtlar alt bölgeye bakan seçiciye de uysun mu
 */
function uyar(y, secici, altsizlar) {
  if (typeof secici === 'string') return y.id === secici;
  if (y.bolge !== secici.bolge) return false;
  if (!secici.alt) return true;
  return y.altBolge ? secici.alt.includes(y.altBolge) : altsizlar;
}

/** @param {TemelYapi} y */
const modelli = (y) => Boolean(y.model && y.model.aglar.length > 0);

/**
 * Bölge sahnesinin kayıtları: bölgenin kendi yapıları ve bağlam kemikleri.
 * @param {TemelYapi[]} temel
 * @param {BolgeTanimi} bolge
 * @param {SahneCesidi} cesit
 * @returns {{ kendi: TemelYapi[], baglam: TemelYapi[] }}
 */
export function bolgeKayitlari(temel, bolge, cesit) {
  const uzun = new Set(UZUN_YAPI_SISTEMLERI);
  const kendi = temel.filter((y) => modelli(y) && bolge.secici.some((s) => uyar(y, s, uzun.has(y.sistem))) && (!cesit.turler || cesit.turler.includes(y.tur)));
  const kemikler = cesit.turler ? [] : bolge.kemik ?? [];
  const ekBaglam = new Set(cesit.baglam ?? []);
  const baglam = temel.filter((y) => modelli(y) && y.sistem === 'iskelet' && (ekBaglam.has(y.id) || kemikler.some((s) => uyar(y, s, false))));
  return { kendi, baglam };
}

/**
 * Sahneyi kurar. Bilinmeyen sahne için ya da bölgede o çeşitten çizilecek yapı yoksa null.
 * @param {SahneVerisi} veri
 * @param {SahneKimligi} kimlik
 * @returns {SahneKurulumu | null}
 */
export function sahneKur(veri, kimlik) {
  const { temel, katmanlar, agKatmani } = veri;
  if (kimlik.tur === 'sistem') {
    const katman = katmanlar.find((k) => k.sistem === kimlik.sistem);
    if (!katman) return null;
    const yalniz = kimlik.sistem === 'iskelet';
    const durum = yalniz
      ? sahneDurumu(katmanlar, ['iskelet'])
      : sahneDurumu(katmanlar, [kimlik.sistem, 'iskelet'], { iskelet: SISTEM_ISKELET_OPAKLIGI[kimlik.sistem] ?? BAGLAM_OPAKLIGI });
    const odak = katman.altlar.filter((a) => altAcik(a, durum)).flatMap((a) => a.aglar);
    return odak.length ? { durum, suzgec: null, odak, yon: 'on' } : null;
  }
  const bolge = bolgeTanimi(kimlik.bolge);
  const cesit = sahneCesidi(kimlik.cesit);
  if (!bolge || !cesit) return null;
  const durum = sahneDurumu(katmanlar, cesit.sistemler, cesit.opaklik);
  const taraf = bolge.tarafli ? kimlik.taraf : null;
  const yanda = (/** @type {string} */ ag) => {
    const t = agTarafi(ag);
    return !taraf || t === 'tek' || t === taraf;
  };
  const { kendi, baglam } = bolgeKayitlari(temel, bolge, cesit);
  const suzgec = new Set([...kendi, ...baglam].flatMap((y) => y.model?.aglar ?? []).filter(yanda));
  const asil = new Set(cesit.asil);
  /** Kayıtların, sahnede çizilecek asıl sistem ağları. @param {TemelYapi[]} kayitlar */
  const odakAglari = (kayitlar) => kayitlar
    .filter((y) => asil.has(y.sistem))
    .flatMap((y) => y.model?.aglar ?? [])
    .filter((ag) => {
      const k = agKatmani.get(ag);
      return yanda(ag) && k !== undefined && durum.acik.has(k.sistem) && !durum.altKapali.has(k.alt);
    });
  const odak = odakAglari(kendi);
  if (!odak.length) return null;
  // Kamera bölgeyi geçen uzun yapıların (alt bölgesi yazılmamış damar ve sinirler) bütününe değil,
  // bölgede kayıtlı yapılara bakar; bölgede yalnız uzun yapılar varsa onlara.
  const yerinde = odakAglari(kendi.filter((y) => bolge.secici.some((s) => uyar(y, s, false))));
  return { durum, suzgec, odak: yerinde.length ? yerinde : odak, yon: bolge.yon ?? 'on' };
}

/**
 * Bölgede sunulan sahne çeşitleri (çizilecek yapısı olanlar), paneldeki sırayla.
 * @param {SahneVerisi} veri
 * @param {string} bolge
 * @returns {string[]}
 */
export function bolgeCesitleri(veri, bolge) {
  return SAHNE_CESITLERI.filter((c) => sahneKur(veri, { tur: 'bolge', bolge, cesit: c.id, taraf: null }) !== null).map((c) => c.id);
}

/**
 * Bölge süzgecinin dışında kalıp çizilmeyecek ağlar. Tek tek eklenmiş ağlar (aramadan seçilen
 * yapı) bölge dışında da çizilir.
 * @param {Iterable<string>} aglar Bilinen bütün ağlar
 * @param {ReadonlySet<string>} suzgec
 * @param {ReadonlySet<string>} ekli
 * @returns {string[]}
 */
export function bolgeDisi(aglar, suzgec, ekli) {
  return [...aglar].filter((ag) => !suzgec.has(ag) && !ekli.has(ag));
}
