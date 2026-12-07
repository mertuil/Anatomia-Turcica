// @ts-check
// Eklem hareketi paneli (5. faz; belgeler/KARARLAR.md, 201-205). Bir eklem, taraf ve hareket
// seçilir; sürgüyle ya da "Oynat" ile hareket eden kemikler eklemin ekseni çevresinde döner.
// Panelde hareketin açıklığı (kaynak ve sayfasıyla) ve hareketi yapan kaslar (kas kartlarının
// hareket alanından) durur. Sahnede kasların origo ve insersiyo alanlarının ortalarını
// birleştiren çizgiler, kemik dönerken uzayıp kısalır.
//
// Kemikler ağlarının yerel dönüşümü değiştirilerek döndürülür; panel kapanınca hepsi anatomik
// duruşa döner. Ayrıntı düzeyi değişip ağlar yeniden yüklenince duruş yeniden uygulanır.
// Bu dosya ilk açılışta inmez: panel ilk açılınca ana.js yükler (tembel panel).
import * as THREE from 'three';
import { doldur, el, simge } from './dom.js';
import {
  acikliklar, dereceYaz, eklemOnayli, katilanKaslar, kureUydur, ortalama, sunulanEklemler, surguSiniri, yanaCevir,
  donusIsareti, birim, fark, dis, yapilanHareket,
} from './hareket.js';

/**
 * @typedef {import('./hareket.js').V3} V3
 * @typedef {import('./hareket.js').Nokta} Nokta
 * @typedef {import('./hareket.js').EksenTarifi} EksenTarifi
 * @typedef {import('./hareket.js').EklemTarifi} EklemTarifi
 * @typedef {import('./hareket.js').HareketEkseni} HareketEkseni
 * @typedef {import('./hareket.js').HareketDosyasi} HareketDosyasi
 * @typedef {import('./hareket.js').KatilanKas} KatilanKas
 * @typedef {import('./isaret.js').IsaretDosyasi} IsaretDosyasi
 * @typedef {import('./yapisma.js').YapismaAlani} YapismaAlani
 * @typedef {import('./yapisma.js').YapismaDosyasi} YapismaDosyasi
 * @typedef {import('./yapisma-arayuz.js').YapismaGorunumu} YapismaGorunumu
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./sahne.js').Sahne} Sahne
 * @typedef {import('./gorunum.js').Gorunum} Gorunum
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 * @typedef {import('./veri.js').IkiDil} IkiDil
 * @typedef {'sag' | 'sol'} Yan
 */

/** Kas rollerinin çizgi renkleri; paneldeki renk örnekleri css/ana.css içindeki .rol-* ile aynıdır. */
const ROL_RENGI = Object.freeze({ ana: 0xe8a33a, baslatici: 0x9b7cf2, yardimci: 0x46b3c9, stabilizator: 0x98a2ad });
const CIZGI_KALINLIGI = 0.0028;

/** Eklemin sahnedeki yaklaşık çizimiyle ilgili not (arac-dil.js anahtarı). */
const YAKLASIK_NOTU = Object.freeze({ omuz: 'hareket.yaklasikOmuz', diz: 'hareket.yaklasikDiz', 'el-bilegi': 'hareket.yaklasikElBilegi' });

/**
 * @param {{
 *   kap: HTMLElement, m: Ceviri, dil: 'tr' | 'en', sahne: Sahne, gorunum: Gorunum, taslak: boolean,
 *   kasTerimleri: import('./veri.js').KasTerimleri,
 *   kayitlar: Iterable<Yapi>, yapiAdi: (yapi: Yapi) => string, kimlikten: (id: string) => Yapi | undefined,
 *   kemikAglari: (id: string, taraf: Yan) => string[], altKimlikler: (id: string) => Set<string>,
 *   kasAlanlari: (kas: Yapi, taraf: Yan, dosya: YapismaDosyasi) => YapismaAlani[],
 *   hareketVerisi: () => Promise<HareketDosyasi>, isaretVerisi: () => Promise<IsaretDosyasi>,
 *   yapismaVerisi: () => Promise<YapismaDosyasi>, yapismaCizimi: YapismaGorunumu,
 *   iskeletSahnesi: () => Promise<void>, kapat: () => void, degisti: () => void
 * }} g
 *   kemikAglari: kemiğin (alt kayıtlarıyla) o yandaki ağları; altKimlikler: kaydın ve bütün alt
 *   kayıtlarının kimlikleri (yapışma alanının kemiği hareket eden kemikte mi diye);
 *   kasAlanlari: kasın o yandaki yapışma alanları; iskeletSahnesi: iskelet sahnesini kurar ve
 *   modeli inince biter; degisti: hareket sahnesi kurulunca ya da kalkınca
 */
export function hareketPaneliKur(g) {
  const { kap, m, dil, sahne, gorunum } = g;
  const terim = (/** @type {IkiDil | undefined} */ d, /** @type {string} */ yedek) => d?.[dil] ?? d?.tr ?? yedek;
  const buyukHarf = (/** @type {string} */ s) => s.charAt(0).toLocaleUpperCase(dil === 'tr' ? 'tr' : 'en') + s.slice(1);
  const hareketAdi = (/** @type {string} */ h) => terim(g.kasTerimleri.hareketler[h], h);
  const eklemAdi = (/** @type {string} */ e) => buyukHarf(terim(g.kasTerimleri.eklemler[e], e));

  /** @type {{ durum: 'bekliyor' | 'yukleniyor' | 'hata' } | { durum: 'hazir', dosya: HareketDosyasi }} */
  let veri = { durum: 'bekliyor' };
  /** Seçim: eklem, taraf, eksen ve açı (derece). */
  const secim = { eklem: /** @type {string | null} */ (null), taraf: /** @type {Yan} */ ('sag'), eksen: '', aci: 0 };
  /** Vurgulanan kas. @type {string | null} */
  let vurgu = null;
  /**
   * Kurulmuş eklem: merkez, eksenler (artı yönü düzeltilmiş birim vektör), hareket eden ağlar
   * ve yapışma alanları (açının kesri kadar dönenler dahil).
   * @type {{ anahtar: string, merkez: THREE.Vector3, eksenler: Map<string, THREE.Vector3>,
   *   aglar: Map<string, number>, alanlar: Map<string, number>, kutu: THREE.Box3, bakis: THREE.Vector3 } | null}
   */
  let kurulum = null;
  /** Kurulumun durumu: kemikler bulunamazsa hata. @type {'yok' | 'kuruluyor' | 'hazir' | 'hata'} */
  let kurulumDurumu = 'yok';
  /** Yapışma verisi (kas çizgileri için; inmezse çizgi çizilmez). @type {YapismaDosyasi | null} */
  let yapisma = null;
  /** Yerel dönüşümü değiştirilen nesnelerin asıl dönüşümleri. @type {Map<THREE.Object3D, THREE.Matrix4>} */
  const asil = new Map();
  /** Kas çizgileri. */
  const cizgiler = new THREE.Group();
  cizgiler.name = 'kasCizgileri';
  const cizgiGeometrisi = new THREE.CylinderGeometry(1, 1, 1, 8, 1, true);
  /** @type {Map<string, THREE.MeshBasicMaterial>} */
  const cizgiMalzemesi = new Map();
  /** Oynatma: requestAnimationFrame kimliği. @type {number | null} */
  let oynatma = null;
  /** Kurulumun belirteci: araya başka bir seçim girerse eski kurulum bırakılır. */
  let belirtec = {};

  // ---------------------------------------------------------------------------
  // Veri
  // ---------------------------------------------------------------------------

  function veriGetir() {
    if (veri.durum === 'yukleniyor' || veri.durum === 'hazir') return;
    veri = { durum: 'yukleniyor' };
    g.hareketVerisi().then(
      (dosya) => {
        veri = { durum: 'hazir', dosya };
        const ilk = sunulanEklemler(dosya, g.taslak)[0];
        if (ilk && !secim.eklem) eklemSec(ilk.eklem.id);
        else ciz();
      },
      (hata) => {
        console.error(hata);
        veri = { durum: 'hata' };
        ciz();
      },
    );
    ciz();
  }

  const sunulan = () => (veri.durum === 'hazir' ? sunulanEklemler(veri.dosya, g.taslak) : []);
  const seciliEklem = () => sunulan().find((x) => x.eklem.id === secim.eklem) ?? null;
  const seciliEksen = () => seciliEklem()?.eksenler.find((h) => h.id === secim.eksen) ?? null;
  const aciklik = () => (veri.durum === 'hazir' && secim.eklem ? acikliklar(veri.dosya, secim.eklem, g.taslak) : new Map());

  // ---------------------------------------------------------------------------
  // Geometri: noktalar ve eksenler
  // ---------------------------------------------------------------------------

  /**
   * Eklemin noktalarını ve eksenlerini kemik işaretlerinden ve kemiklerin biçiminden hesaplar.
   * Kemikler anatomik duruştayken çağrılır.
   * @param {EklemTarifi} eklem @param {Yan} taraf @param {IsaretDosyasi} isaretler
   */
  function kur(eklem, taraf, isaretler) {
    const isaretDizini = new Map(isaretler.isaretler.map((i) => [i.id, i]));
    /** @param {string} id @returns {V3 | null} */
    const isaretNoktasi = (id) => {
      const n = isaretDizini.get(id)?.noktalar.find((x) => x.taraf === taraf || x.taraf === 'tek');
      return n ? /** @type {V3} */ ([n.konum[0], n.konum[1], n.konum[2]]) : null;
    };
    /** @param {string} kemik */
    const kemikAglari = (kemik) => g.kemikAglari(kemik, taraf).map((ad) => gorunum.aglar.get(ad)).filter((a) => a !== undefined);
    /** @param {Nokta} n @returns {V3 | null} */
    const nokta = (n) => {
      if (n.tur === 'isaret') return isaretNoktasi(n.id);
      if (n.tur === 'kutu') {
        const kutu = new THREE.Box3();
        for (const ag of kemikAglari(n.kemik)) kutu.expandByObject(ag);
        return kutu.isEmpty() ? null : /** @type {V3} */ (kutu.getCenter(new THREE.Vector3()).toArray());
      }
      if (n.tur === 'kure') {
        const p = isaretNoktasi(n.isaret);
        if (!p) return null;
        const merkez = new THREE.Vector3(...p);
        /** @type {V3[]} */
        const kose = [];
        const v = new THREE.Vector3();
        for (const ag of kemikAglari(n.kemik)) {
          ag.updateWorldMatrix(true, false);
          const konum = ag.geometry.getAttribute('position');
          for (let i = 0; i < konum.count; i++) {
            v.fromBufferAttribute(konum, i).applyMatrix4(ag.matrixWorld);
            if (v.distanceTo(merkez) <= n.yaricap) kose.push(/** @type {V3} */ (v.toArray()));
          }
        }
        // Eklem başının yüzeyine uydurulan kürenin merkezi; uymazsa (az köşe) işaretin kendisi.
        const k = kureUydur(kose);
        return k && k.yaricap < n.yaricap * 3 ? k.merkez : p;
      }
      const noktalar = n.noktalar.map(nokta);
      return noktalar.every((x) => x !== null) ? ortalama(/** @type {V3[]} */ (noktalar)) : null;
    };
    /** @param {EksenTarifi} e @returns {V3 | null} */
    const eksen = (e) => {
      if (e.tur === 'sabit') return yanaCevir(e.yon, taraf);
      if (e.tur === 'dogru') {
        const a = nokta(e.a);
        const b = nokta(e.b);
        return a && b ? birim(fark(b, a)) : null;
      }
      const a = eksen(e.a);
      const b = eksen(e.b);
      return a && b ? birim(dis(a, b)) : null;
    };

    const merkez = nokta(eklem.merkez);
    if (!merkez) return null;
    /** @type {Map<string, THREE.Vector3>} */
    const eksenler = new Map();
    for (const h of eklem.eksenler) {
      const e = eksen(h.eksen);
      const yonNoktasi = nokta(h.yon.nokta);
      if (!e || !yonNoktasi || Math.hypot(...e) < 0.5) continue;
      const isaret = donusIsareti(e, merkez, yonNoktasi, yanaCevir(h.yon.dogru, taraf));
      eksenler.set(h.id, new THREE.Vector3(...e).multiplyScalar(isaret));
    }
    /** @type {Map<string, number>} */
    const aglar = new Map();
    /** @type {Map<string, number>} */
    const kemikKesri = new Map();
    const kutu = new THREE.Box3();
    const kemikler = [...eklem.kemikler.map((k) => /** @type {const} */ ([k, 1])), ...Object.entries(eklem.yarim ?? {})];
    for (const [kemik, kesir] of kemikler) {
      for (const ad of g.kemikAglari(kemik, taraf)) {
        aglar.set(ad, kesir);
        const ag = gorunum.aglar.get(ad);
        if (ag && kesir === 1) kutu.expandByObject(ag);
      }
      for (const id of g.altKimlikler(kemik)) kemikKesri.set(id, kesir);
    }
    if (![...aglar.keys()].some((ad) => gorunum.aglar.has(ad))) return null;
    // Kamera hareketin bütün yayını görsün: hareket eden kemikler merkez çevresinde hangi yöne
    // dönerse dönsün sığacakları küre (merkezden kutunun en uzak köşesine).
    const m3 = new THREE.Vector3(...merkez);
    let yaricap = 0;
    for (let i = 0; i < 8; i++) {
      const kose = new THREE.Vector3(i & 1 ? kutu.max.x : kutu.min.x, i & 2 ? kutu.max.y : kutu.min.y, i & 4 ? kutu.max.z : kutu.min.z);
      yaricap = Math.max(yaricap, kose.distanceTo(m3));
    }
    kutu.union(new THREE.Box3().setFromCenterAndSize(m3, new THREE.Vector3(yaricap, yaricap, yaricap).multiplyScalar(2)));
    /** @type {Map<string, number>} */
    const alanlar = new Map();
    for (const a of yapisma?.alanlar ?? []) {
      const kesir = kemikKesri.get(a.kemik);
      if (kesir !== undefined && a.taraf === taraf) alanlar.set(a.ag, kesir);
    }
    const ilkEksen = eklem.eksenler.find((h) => eksenler.has(h.id));
    const bakis = new THREE.Vector3(...yanaCevir(ilkEksen?.bakis ?? [0, 0, 1], taraf)).normalize();
    return { merkez: new THREE.Vector3(...merkez), eksenler, aglar, alanlar, kutu, bakis };
  }

  // ---------------------------------------------------------------------------
  // Duruş: kemiklerin dönüşü
  // ---------------------------------------------------------------------------

  /**
   * Nesneyi dünyada verilen dönüşümle (asıl duruşuna göre) döndürür.
   * @param {THREE.Object3D} nesne @param {THREE.Matrix4} dunya
   */
  function dondurNesne(nesne, dunya) {
    let ilk = asil.get(nesne);
    if (!ilk) {
      ilk = nesne.matrix.clone();
      asil.set(nesne, ilk);
    }
    const ust = nesne.parent;
    ust?.updateWorldMatrix(true, false);
    const P = ust ? ust.matrixWorld : new THREE.Matrix4();
    const Pters = P.clone().invert();
    nesne.matrixAutoUpdate = false;
    nesne.matrix.copy(Pters).multiply(dunya).multiply(P).multiply(ilk);
    nesne.matrixWorldNeedsUpdate = true;
    nesne.updateMatrixWorld(true);
  }

  /** Bütün nesneleri asıl duruşuna döndürür. */
  function durusuSifirla() {
    for (const [nesne, ilk] of asil) {
      nesne.matrix.copy(ilk);
      nesne.matrixAutoUpdate = true;
      nesne.matrixWorldNeedsUpdate = true;
      nesne.updateMatrixWorld(true);
    }
    asil.clear();
  }

  /** Seçili açıyı sahneye uygular. */
  function durusUygula() {
    const k = kurulum;
    if (!k) return;
    const e = k.eksenler.get(secim.eksen);
    /** @param {number} kesir */
    const donus = (kesir) => {
      const T = new THREE.Matrix4().makeTranslation(k.merkez.x, k.merkez.y, k.merkez.z);
      const R = new THREE.Matrix4().makeRotationAxis(e ?? new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(secim.aci * kesir));
      const Tg = new THREE.Matrix4().makeTranslation(-k.merkez.x, -k.merkez.y, -k.merkez.z);
      return T.multiply(R).multiply(Tg);
    };
    /** @type {Map<number, THREE.Matrix4>} */
    const donusler = new Map();
    const donusAl = (/** @type {number} */ k) => {
      let d = donusler.get(k);
      if (!d) {
        d = donus(k);
        donusler.set(k, d);
      }
      return d;
    };
    for (const [ad, kesir] of k.aglar) {
      const ag = gorunum.aglar.get(ad);
      if (ag) dondurNesne(ag, donusAl(kesir));
    }
    for (const [ad, kesir] of k.alanlar) {
      const ag = g.yapismaCizimi.aglar.get(ad);
      if (ag) dondurNesne(ag, donusAl(kesir));
    }
    cizgileriKur();
    sahne.ciz();
  }

  /**
   * Ayrıntı düzeyi değişince ya da yapışma modeli sonradan inince yeni gelen ağlar asıl
   * duruştadır: duruş yeniden uygulanır.
   */
  function yeniAglariIzle() {
    if (!kurulum || secim.aci === 0) return;
    for (const ad of kurulum.aglar.keys()) {
      const ag = gorunum.aglar.get(ad);
      if (ag && !asil.has(ag)) {
        // Eski ağların kayıtları bırakılır (sahneden çıkmışlardır).
        for (const nesne of [...asil.keys()]) if (!nesne.parent) asil.delete(nesne);
        durusUygula();
        return;
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Kas çizgileri
  // ---------------------------------------------------------------------------

  /** Gösterilen hareketin kasları: açı eksideyse eksi hareketin, değilse artı hareketin. */
  function gosterilenKaslar() {
    const h = seciliEksen();
    if (!h || !secim.eklem) return [];
    const hareket = yapilanHareket(h, secim.aci) ?? h.arti;
    return katilanKaslar(g.kayitlar, secim.eklem, hareket, g.taslak);
  }

  /** @param {string} rol @param {boolean} vurgulu */
  function malzeme(rol, vurgulu) {
    const anahtar = `${rol}|${vurgulu}`;
    let mz = cizgiMalzemesi.get(anahtar);
    if (!mz) {
      const renk = ROL_RENGI[/** @type {keyof typeof ROL_RENGI} */ (rol)] ?? ROL_RENGI.stabilizator;
      mz = new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: vurgulu ? 1 : 0.85, depthTest: false, depthWrite: false, toneMapped: false });
      cizgiMalzemesi.set(anahtar, mz);
    }
    return mz;
  }

  /**
   * Alanların ortası (dünya koordinatı); alan yoksa null.
   * @param {YapismaAlani[]} alanlar
   */
  function alanOrtasi(alanlar) {
    const toplam = new THREE.Vector3();
    let n = 0;
    for (const a of alanlar) {
      const ag = g.yapismaCizimi.aglar.get(a.ag);
      if (!ag) continue;
      ag.updateWorldMatrix(true, false);
      if (!ag.geometry.boundingBox) ag.geometry.computeBoundingBox();
      const kutu = /** @type {THREE.Box3} */ (ag.geometry.boundingBox).clone().applyMatrix4(ag.matrixWorld);
      toplam.add(kutu.getCenter(new THREE.Vector3()));
      n++;
    }
    return n ? toplam.divideScalar(n) : null;
  }

  function cizgileriKur() {
    for (const c of [...cizgiler.children]) cizgiler.remove(c);
    if (!kurulum || !yapisma) return;
    const yukari = new THREE.Vector3(0, 1, 0);
    for (const kas of gosterilenKaslar()) {
      const yapi = g.kimlikten(kas.yapi);
      if (!yapi) continue;
      const alanlar = g.kasAlanlari(yapi, secim.taraf, yapisma);
      const a = alanOrtasi(alanlar.filter((x) => x.tur === 'origo'));
      const b = alanOrtasi(alanlar.filter((x) => x.tur === 'insersiyo'));
      if (!a || !b) continue;
      const boy = a.distanceTo(b);
      if (boy < 1e-4) continue;
      const vurgulu = vurgu === kas.yapi;
      const cizgi = new THREE.Mesh(cizgiGeometrisi, malzeme(kas.rol, vurgulu));
      const r = CIZGI_KALINLIGI * (vurgulu ? 1.8 : 1);
      cizgi.position.copy(a).add(b).multiplyScalar(0.5);
      cizgi.quaternion.setFromUnitVectors(yukari, b.clone().sub(a).normalize());
      cizgi.scale.set(r, boy, r);
      cizgi.renderOrder = vurgulu ? 21 : 20;
      cizgi.raycast = () => {}; // çizgiler tıklanmaz
      cizgiler.add(cizgi);
    }
    if (!cizgiler.parent) sahne.sahne.add(cizgiler);
  }

  /** Vurgulanan kasın yapışma alanlarını gösterir; vurgu yoksa alan gösterilmez. */
  function alanlariGoster() {
    const yapi = vurgu ? g.kimlikten(vurgu) : undefined;
    g.yapismaCizimi.goster(yapi && yapisma ? g.kasAlanlari(yapi, secim.taraf, yapisma) : []);
  }

  // ---------------------------------------------------------------------------
  // Seçimler
  // ---------------------------------------------------------------------------

  /** @param {string} id */
  function eklemSec(id) {
    oynatmayiDurdur();
    secim.eklem = id;
    const e = seciliEklem();
    secim.eksen = e?.eksenler[0]?.id ?? '';
    secim.aci = 0;
    vurgu = null;
    sahneyiKur();
  }

  /** @param {Yan} taraf */
  function tarafSec(taraf) {
    if (secim.taraf === taraf) return;
    oynatmayiDurdur();
    secim.taraf = taraf;
    secim.aci = 0;
    vurgu = null;
    sahneyiKur();
  }

  /** @param {string} id */
  function eksenSec(id) {
    if (secim.eksen === id) return;
    oynatmayiDurdur();
    secim.eksen = id;
    secim.aci = 0;
    vurgu = null;
    durusuSifirla();
    durusUygula();
    alanlariGoster();
    ciz();
  }

  /** Seçili eklem ve taraf için sahneyi kurar: iskelet sahnesi, işaretler, yapışma alanları. */
  async function sahneyiKur() {
    const b = {};
    belirtec = b;
    durusuSifirla();
    cizgileriKur();
    g.yapismaCizimi.goster([]);
    kurulum = null;
    kurulumDurumu = 'kuruluyor';
    g.degisti();
    ciz();
    const tarif = seciliEklem()?.eklem;
    if (!tarif) return;
    try {
      const [isaretler] = await Promise.all([
        g.isaretVerisi(),
        g.iskeletSahnesi(),
        g.yapismaVerisi().then((d) => { yapisma = d; }, (hata) => console.error(hata)),
      ]);
      if (belirtec !== b || kap.hidden) return;
      const k = kur(tarif, secim.taraf, isaretler);
      kurulum = k ? { anahtar: `${tarif.id}|${secim.taraf}`, ...k } : null;
      kurulumDurumu = kurulum ? 'hazir' : 'hata';
    } catch (hata) {
      console.error(hata);
      if (belirtec !== b) return;
      kurulumDurumu = 'hata';
    }
    if (kurulum) {
      sahne.sigdir(kurulum.kutu, { yon: kurulum.bakis, donerek: true, enKucuk: 0.06 });
      durusUygula();
    }
    g.degisti();
    ciz();
  }

  /** @param {number} aci */
  function aciAyarla(aci) {
    const onceki = yapilanHareket(/** @type {HareketEkseni} */ (seciliEksen()), secim.aci);
    secim.aci = aci;
    durusUygula();
    const simdi = yapilanHareket(/** @type {HareketEkseni} */ (seciliEksen()), aci);
    // Panel yeniden çizilmez (sürgü sürüklenirken elden kaçmasın): açı yazısı, sürgü ve
    // sıfırlama düğmesi güncellenir; hareketin yönü değişince yalnız kas bölümü yenilenir.
    const cikti = kap.querySelector('#hareketAciYazi');
    const h = seciliEksen();
    if (cikti && h) cikti.textContent = aciYazisi(h);
    const surgu = /** @type {HTMLInputElement | null} */ (kap.querySelector('#hareketAci'));
    if (surgu && Number(surgu.value) !== Math.round(aci)) surgu.value = String(Math.round(aci));
    const sifir = /** @type {HTMLButtonElement | null} */ (kap.querySelector('#hareketSifirla'));
    if (sifir) sifir.disabled = aci === 0 && oynatma === null;
    if (onceki !== simdi) {
      const bolum = kap.querySelector('#hareketKaslar');
      if (bolum && h) bolum.replaceWith(kasBolumu(h));
    }
  }

  /** @param {HareketEkseni} h */
  function aciYazisi(h) {
    const hareket = yapilanHareket(h, secim.aci);
    return hareket ? m('hareket.simdi', { hareket: buyukHarf(hareketAdi(hareket)), aci: dereceYaz(secim.aci) }) : m('hareket.notr');
  }

  // Oynatma: nötrden artı uca, oradan eksi uca, sonra nötre; her uçta kısa bir bekleme.
  function oynat() {
    const h = seciliEksen();
    if (!h || !kurulum) return;
    if (oynatma !== null) {
      oynatmayiDurdur();
      ciz();
      return;
    }
    const s = surguSiniri(h, aciklik());
    const duraklar = [s.enCok, ...(s.en < 0 ? [s.en] : []), 0].filter((x, i, d) => i === 0 || x !== d[i - 1]);
    const hiz = 60; // derece/saniye
    let i = 0;
    let onceki = performance.now();
    const adim = (/** @type {number} */ zaman) => {
      const dt = Math.min(0.05, (zaman - onceki) / 1000);
      onceki = zaman;
      const hedef = duraklar[i];
      const fark = hedef - secim.aci;
      const yol = hiz * dt;
      if (Math.abs(fark) <= yol) {
        aciAyarla(hedef);
        i++;
        if (i >= duraklar.length) {
          oynatma = null;
          ciz();
          return;
        }
      } else {
        aciAyarla(secim.aci + Math.sign(fark) * yol);
      }
      oynatma = requestAnimationFrame(adim);
    };
    oynatma = requestAnimationFrame(adim);
    ciz();
  }

  function oynatmayiDurdur() {
    if (oynatma !== null) cancelAnimationFrame(oynatma);
    oynatma = null;
  }

  function sifirla() {
    oynatmayiDurdur();
    aciAyarla(0);
    ciz();
  }

  function bak() {
    if (kurulum) sahne.sigdir(kurulum.kutu, { yon: kurulum.bakis, donerek: true, enKucuk: 0.06 });
  }

  /** @param {string} kas */
  function vurgula(kas) {
    vurgu = vurgu === kas ? null : kas;
    cizgileriKur();
    alanlariGoster();
    sahne.ciz();
    ciz();
  }

  // ---------------------------------------------------------------------------
  // Panel
  // ---------------------------------------------------------------------------

  /**
   * Çip öbeği.
   * @param {string} baslik @param {{ id: string, ad: string, secili: boolean, tikla: () => void }[]} secenekler @param {string} onek
   */
  const cipObegi = (baslik, secenekler, onek) => el(
    'div', { sinif: 'cipler', role: 'group', 'aria-label': baslik },
    ...secenekler.map((s) => el('button', { type: 'button', sinif: 'cip', id: `${onek}-${s.id}`, 'aria-pressed': String(s.secili), onclick: s.tikla }, s.ad)),
  );

  /** @param {string} hareket */
  function aciklikSatiri(hareket) {
    const a = aciklik().get(hareket);
    if (!a) return null;
    return el(
      'li', {},
      el('strong', {}, `${buyukHarf(hareketAdi(hareket))} ${dereceYaz(a.aci)}`),
      a.aralik ? el('span', { sinif: 'aracSoluk' }, ` (${m('hareket.aralik', { aralik: a.aralik })})`) : null,
      a.not ? el('p', {}, a.not[dil] ?? a.not.tr) : null,
      el('p', { sinif: 'aracSoluk' }, m('hareket.kaynak', { eser: a.kaynak.eser, sayfa: a.kaynak.sayfa })),
    );
  }

  /** @param {KatilanKas[]} kaslar */
  function kasListesi(kaslar) {
    if (!kaslar.length) return el('p', { sinif: 'aracSoluk' }, m('hareket.kasYok'));
    return el(
      'ul', { sinif: 'kasListesi' },
      ...kaslar.map((k) => {
        const yapi = g.kimlikten(k.yapi);
        const ad = yapi ? g.yapiAdi(yapi) : k.yapi;
        const rol = terim(g.kasTerimleri.roller[k.rol], k.rol);
        return el(
          'li', {},
          el(
            'button', { type: 'button', sinif: `kasSatir${vurgu === k.yapi ? ' vurgulu' : ''}`, id: `hareketKas-${k.yapi}`, 'aria-pressed': String(vurgu === k.yapi), onclick: () => vurgula(k.yapi) },
            el('span', { sinif: `rolOrnegi rol-${k.rol}`, 'aria-hidden': 'true' }),
            el('span', { sinif: 'kasAd' }, ad),
            el('span', { sinif: 'aracSoluk' }, rol),
          ),
        );
      }),
    );
  }

  /** Kaslar bölümü: gösterilen hareketin kasları ve eklemi sağlamlaştıranlar. @param {HareketEkseni} h */
  function kasBolumu(h) {
    const hareket = yapilanHareket(h, secim.aci) ?? h.arti;
    const stabil = secim.eklem ? katilanKaslar(g.kayitlar, secim.eklem, 'stabilizasyon', g.taslak) : [];
    return el(
      'div', { sinif: 'sahneBolum', id: 'hareketKaslar' },
      el('h3', {}, `${m('hareket.kaslar')}: ${hareketAdi(hareket)}`),
      kasListesi(gosterilenKaslar()),
      stabil.length ? el('h3', {}, m('hareket.stabilizasyon')) : null,
      stabil.length ? kasListesi(stabil) : null,
      el('p', { sinif: 'aracNot' }, m('hareket.kasAciklama')),
    );
  }

  function ciz() {
    if (kap.hidden) return;
    const odak = document.activeElement instanceof HTMLElement && kap.contains(document.activeElement) ? document.activeElement.id : '';
    const kaydirma = kap.scrollTop;
    /** @type {(HTMLElement | null)[]} */
    const govde = [];
    if (veri.durum === 'bekliyor' || veri.durum === 'yukleniyor') govde.push(el('p', { sinif: 'listeBos' }, m('hareket.yukleniyor')));
    else if (veri.durum === 'hata') govde.push(el('p', { sinif: 'listeBos' }, m('hareket.hata')));
    else if (!sunulan().length) govde.push(el('p', { sinif: 'listeBos' }, m('hareket.eklemYok')));
    else {
      govde.push(el(
        'div', { sinif: 'sahneBolum' },
        el('h3', {}, m('hareket.eklem')),
        cipObegi(m('hareket.eklem'), sunulan().map((x) => ({ id: x.eklem.id, ad: eklemAdi(x.eklem.id), secili: x.eklem.id === secim.eklem, tikla: () => eklemSec(x.eklem.id) })), 'hareketEklem'),
        el('h3', {}, m('hareket.taraf')),
        cipObegi(m('hareket.taraf'), /** @type {Yan[]} */ (['sag', 'sol']).map((t) => ({ id: t, ad: m(`hareket.${t}`), secili: secim.taraf === t, tikla: () => tarafSec(t) })), 'hareketTaraf'),
      ));
      const e = seciliEklem();
      const h = seciliEksen();
      if (e && h) {
        const bolum = el('div', { sinif: 'sahneBolum' });
        if (e.eksenler.length > 1) {
          bolum.append(
            el('h3', {}, m('hareket.eksen')),
            cipObegi(m('hareket.eksen'), e.eksenler.map((x) => ({
              id: x.id, ad: [x.arti, x.eksi].filter(Boolean).map((y) => hareketAdi(/** @type {string} */ (y))).join(' / '), secili: x.id === secim.eksen, tikla: () => eksenSec(x.id),
            })), 'hareketEksen'),
          );
        }
        if (kurulumDurumu === 'kuruluyor') bolum.append(el('p', { sinif: 'aracSoluk' }, m('hareket.yukleniyor')));
        else if (kurulumDurumu === 'hata') bolum.append(el('p', { sinif: 'aracSoluk' }, m('hareket.kemikYok')));
        else {
          const s = surguSiniri(h, aciklik());
          const surgu = el('input', {
            type: 'range', id: 'hareketAci', min: String(s.en), max: String(s.enCok), step: '1', value: String(Math.round(secim.aci)),
            'aria-label': m('hareket.aci'),
            oninput: (/** @type {Event} */ ev) => {
              oynatmayiDurdur();
              aciAyarla(Number(/** @type {HTMLInputElement} */ (ev.target).value));
            },
          });
          bolum.append(
            el('label', { sinif: 'saydamlik hareketAci' }, el('span', {}, m('hareket.aci')), surgu),
            el('p', { sinif: 'hareketAciYazi', id: 'hareketAciYazi', 'aria-live': 'polite' }, aciYazisi(h)),
            el(
              'div', { sinif: 'aracDugmeleri' },
              el('button', { type: 'button', sinif: 'dugme birincil', id: 'hareketOynat', onclick: oynat }, m(oynatma !== null ? 'hareket.durdur' : 'hareket.oynat')),
              el('button', { type: 'button', sinif: 'dugme', id: 'hareketSifirla', onclick: sifirla, disabled: secim.aci === 0 && oynatma === null }, m('hareket.sifirla')),
              el('button', { type: 'button', sinif: 'dugme', id: 'hareketBak', onclick: bak }, m('hareket.bak')),
            ),
          );
        }
        govde.push(bolum);

        // Açıklık, kaynağıyla
        const onayli = veri.durum === 'hazir' && eklemOnayli(veri.dosya, e.eklem.id);
        const not = YAKLASIK_NOTU[/** @type {keyof typeof YAKLASIK_NOTU} */ (e.eklem.id)];
        govde.push(el(
          'div', { sinif: 'sahneBolum' },
          el('h3', {}, m('hareket.aciklik')),
          onayli ? null : el('p', { sinif: 'taslakNotu' }, m('hareket.taslak')),
          el('ul', { sinif: 'aciklikListesi' }, ...[h.arti, h.eksi].filter((x) => x !== undefined).map((x) => aciklikSatiri(/** @type {string} */ (x)))),
          not ? el('p', { sinif: 'aracSoluk' }, m(not)) : null,
        ));

        govde.push(kasBolumu(h));
      }
    }
    doldur(
      kap,
      el(
        'div', { sinif: 'yanBas' },
        el('h2', {}, m('hareket.baslik')),
        el('button', { type: 'button', sinif: 'simgeDugme', id: 'hareketKapat', 'aria-label': m('hareket.kapat'), title: m('hareket.kapat'), onclick: () => g.kapat() }, simge('kapat')),
      ),
      ...govde,
    );
    kap.scrollTop = kaydirma;
    if (odak) document.getElementById(odak)?.focus({ preventScroll: true });
  }

  /** Hareket sahnesini bırakır: kemikler anatomik duruşa döner, çizgiler ve alanlar kalkar. */
  function birak() {
    belirtec = {};
    oynatmayiDurdur();
    durusuSifirla();
    cizgiler.removeFromParent();
    for (const c of [...cizgiler.children]) cizgiler.remove(c);
    if (kurulum || vurgu) g.yapismaCizimi.goster([]);
    kurulum = null;
    kurulumDurumu = 'yok';
    vurgu = null;
    secim.aci = 0;
    sahne.cizimSonrasi.delete(yeniAglariIzle);
    sahne.ciz();
    g.degisti();
  }

  return {
    ciz,
    /** @param {boolean} acik */
    ac(acik) {
      kap.hidden = !acik;
      if (acik) {
        sahne.cizimSonrasi.add(yeniAglariIzle);
        if (veri.durum === 'hazir' && secim.eklem) sahneyiKur();
        else veriGetir();
        ciz();
      } else {
        birak();
        doldur(kap);
      }
    },
    acik: () => !kap.hidden,
    /** Hareket sahnesi kurulu mu (kas yapışma alanlarını ve kemik işaretlerini panel yönetir). */
    etkin: () => !kap.hidden && secim.eklem !== null,
    birak,
  };
}
