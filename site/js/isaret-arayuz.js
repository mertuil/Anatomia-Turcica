// @ts-check
// Kemik işaretlerinin sahnedeki çizimi (belgeler/KARARLAR.md, 165).
//
// Veri (veri/isaretler.json) ilk açılışta inmez; işaret gösterecek bir yapı (kemik, kıkırdak,
// diş) ilk seçildiğinde bir kez indirilir. İşaretlerin modeli yoktur: noktalar veriden kurulur.
// Noktalar seçilebilir yapı değildir: görünümün (gorunum.js) ağlarına katılmaz, quizde sorulmaz.
//
// Çizim: noktalar sahnenin üst geçişinde (sahne.js, ustGecis) ekranda sabit boyutlu yuvarlak
// imler olarak çizilir ve kemiklerin derinliğine göre sınanır: üstündeki kasın içinden görünür,
// kemiğin arkasında kalınca görünmez. Nokta yüzeyin hemen üstünde dursun diye normali boyunca
// biraz dışarı alınır. Değişken işaretler (TA2'de parantezli) içi boş halkayla çizilir. Seçilen
// işaretin imi büyür. Her görünen noktanın adı yapının iki yanında sütunlara dizilir ve noktaya
// çizgiyle bağlanır (310); seçilen işaretin adı vurgulanır. Ad, nokta kemiğin arkasında kalınca
// ya da sütuna sığmayınca gizlenir.
import * as THREE from 'three';
import { el } from './dom.js';
import { isaretAdi } from './isaret.js';
import { ORTUCU_KATMANI, UST_KATMAN } from './sahne.js';
import { jsonIndir } from './veri.js';

/**
 * @typedef {import('./isaret.js').Isaret} Isaret
 * @typedef {import('./isaret.js').IsaretDosyasi} IsaretDosyasi
 * @typedef {import('./isaret.js').IsaretNoktasi} IsaretNoktasi
 * @typedef {import('./veri.js').TerimDili} TerimDili
 * @typedef {import('./sahne.js').Sahne} Sahne
 * @typedef {{ isaret: Isaret, nokta: IsaretNoktasi, konum: THREE.Vector3, normal: THREE.Vector3 }} CizilenNokta
 */

/** İmin rengi; karttaki renk örneği css/ana.css içindeki --renk-isaret ile aynıdır. */
export const ISARET_RENGI = '#ffd23f';
const KENAR_RENGI = '#1d2430';
/** Noktanın yüzeyden dışarı alındığı uzaklık (metre). */
const DISARI = 0.0015;
/**
 * İmlerin çapı (CSS pikseli). three.js nokta boyunu cihazın piksel oranıyla kendisi çarpar;
 * bu yüzden burada çarpılmaz.
 */
const CAP = { nokta: 11, aktif: 20 };
/** Işın, noktadan bu kadar önde bir kemiğe çarparsa nokta örtülü sayılır (metre). */
const ORTU_PAYI = 0.004;
const YUKARI = new THREE.Vector3(0, 1, 0);
/** Ad sütununun en yakın noktaya uzaklığı ve adlar arası boşluk (CSS pikseli). */
const SUTUN_ARALIGI = 34;
const AD_BOSLUGU = 3;
/** Örtülme denetiminin en sık yinelenme aralığı (ms); kamera dönerken her karede ışın atılmaz. */
const ORTU_ARALIGI = 120;
const SVG = 'http://www.w3.org/2000/svg';
/**
 * İşaret öne alınırken nokta başka bir kemiğin arkasında kalırsa (uyluğun yanında sarkan önkol
 * ve el trochanter major'u örter) denenecek yönler: [yatay sapma, eğim] derece, yakından uzağa.
 */
const ADAY_YONLER = [
  [0, 0], [30, 0], [-30, 0], [0, 25], [0, -25], [60, 0], [-60, 0],
  [30, 25], [-30, 25], [30, -25], [-30, -25], [90, 0], [-90, 0], [120, 0], [-120, 0],
];

/**
 * İmin dokusu: koyu kenarlı sarı daire; değişken işaret için içi boş halka, seçilen işaret
 * için beyaz halkalı daire.
 * @param {'nokta' | 'halka' | 'aktif'} tur
 */
function imDokusu(tur) {
  const n = 64;
  const tuval = document.createElement('canvas');
  tuval.width = n;
  tuval.height = n;
  const c = /** @type {CanvasRenderingContext2D} */ (tuval.getContext('2d'));
  const m = n / 2;
  const daire = (/** @type {number} */ r, /** @type {string} */ renk) => {
    c.beginPath();
    c.arc(m, m, r, 0, Math.PI * 2);
    c.fillStyle = renk;
    c.fill();
  };
  daire(30, KENAR_RENGI);
  if (tur === 'aktif') {
    daire(26, '#ffffff');
    daire(19, ISARET_RENGI);
  } else {
    daire(25, ISARET_RENGI);
    if (tur === 'halka') {
      daire(15, KENAR_RENGI);
      c.globalCompositeOperation = 'destination-out';
      daire(11, '#000000');
    }
  }
  const doku = new THREE.CanvasTexture(tuval);
  doku.colorSpace = THREE.SRGBColorSpace;
  return doku;
}

/**
 * Boş bir nokta bulutu: üst geçişte çizilir, tıklanmaz.
 * @param {THREE.Texture} doku
 * @param {number} cap CSS pikseli
 */
function bulut(doku, cap) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([], 3));
  const malzeme = new THREE.PointsMaterial({ map: doku, size: cap, sizeAttenuation: false, transparent: true, depthWrite: false, alphaTest: 0.02 });
  const b = new THREE.Points(geo, malzeme);
  b.layers.set(UST_KATMAN);
  b.raycast = () => {};
  b.renderOrder = 2; // yapışma alanlarının üstünde
  b.visible = false;
  return b;
}

/**
 * @param {THREE.Points} b
 * @param {CizilenNokta[]} noktalar
 */
function bulutaYaz(b, noktalar) {
  const dizi = new Float32Array(noktalar.length * 3);
  noktalar.forEach((n, i) => n.konum.toArray(dizi, i * 3));
  b.geometry.setAttribute('position', new THREE.BufferAttribute(dizi, 3));
  b.geometry.computeBoundingSphere();
  b.visible = noktalar.length > 0;
}

export class IsaretGorunumu {
  /**
   * @param {Sahne} sahne
   * @param {HTMLElement} kap Adların yazıldığı kap (tuvali içeren alan)
   */
  constructor(sahne, kap) {
    this.sahne = sahne;
    this.kap = kap;
    this.bulutlar = {
      nokta: bulut(imDokusu('nokta'), CAP.nokta),
      halka: bulut(imDokusu('halka'), CAP.nokta),
      aktif: bulut(imDokusu('aktif'), CAP.aktif),
    };
    for (const b of Object.values(this.bulutlar)) sahne.sahne.add(b);
    /** @type {Promise<IsaretDosyasi> | null} */
    this.yukleme = null;
    /** Çizilen noktalar @type {CizilenNokta[]} */
    this.cizilen = [];
    /** Seçilen işaretin kimliği @type {string | null} */
    this.aktif = null;
    /** @type {TerimDili} */
    this.terimDili = 'la';
    /** Noktaların adları, cizilen ile aynı sırada @type {HTMLElement[]} */
    this.etiketler = [];
    /** Adların genişlikleri (yazıldıklarında ölçülür) @type {number[]} */
    this.genislikler = [];
    /** Adlar gösterilsin mi (goster) */
    this.adlar = true;
    /** Adları noktalara bağlayan çizgiler */
    this.cizgiler = /** @type {SVGSVGElement} */ (document.createElementNS(SVG, 'svg'));
    this.cizgiler.classList.add('isaretCizgileri');
    this.cizgiler.setAttribute('aria-hidden', 'true');
    kap.append(this.cizgiler);
    /** Son örtülme denetimi: kamera yeri ve sonuçlar */
    this.ortu = { anahtar: '', zaman: 0, acik: /** @type {boolean[]} */ ([]), sayac: 0 };
    // Örtülme denetimi yalnız kemiklere (üst geçişte derinlik yazan ağlara) bakar.
    this.isin = new THREE.Raycaster();
    this.isin.layers.set(ORTUCU_KATMANI);
    sahne.cizimSonrasi.add(() => this.etiketleriYerlestir());
  }

  /**
   * Veriyi bir kez indirir. Yükleme başarısız olursa sonraki çağrı yeniden dener.
   * @param {string} veriAdresi
   * @returns {Promise<IsaretDosyasi>}
   */
  yukle(veriAdresi) {
    if (!this.yukleme) {
      const yukleme = jsonIndir(veriAdresi).then((d) => /** @type {IsaretDosyasi} */ (d));
      yukleme.catch(() => {
        if (this.yukleme === yukleme) this.yukleme = null;
      });
      this.yukleme = yukleme;
    }
    return this.yukleme;
  }

  /**
   * Verilen noktaları çizer; aktif kimlikli işaretin noktaları büyük çizilir. adlar açıkken her
   * noktanın adı yazılır, kapalıyken yalnız aktif işaretinki. Boş liste hepsini gizler.
   * @param {{ isaret: Isaret, nokta: IsaretNoktasi }[]} noktalar
   * @param {string | null} aktif
   * @param {TerimDili} terimDili
   * @param {boolean} [adlar]
   */
  goster(noktalar, aktif, terimDili, adlar = true) {
    this.cizilen = noktalar.map(({ isaret, nokta }) => {
      const normal = new THREE.Vector3().fromArray(nokta.normal).normalize();
      const konum = new THREE.Vector3().fromArray(nokta.konum).addScaledVector(normal, DISARI);
      return { isaret, nokta, konum, normal };
    });
    this.aktif = aktif && this.cizilen.some((c) => c.isaret.id === aktif) ? aktif : null;
    this.terimDili = terimDili;
    this.adlar = adlar;
    const aktifler = this.cizilen.filter((c) => c.isaret.id === this.aktif);
    const obur = this.cizilen.filter((c) => c.isaret.id !== this.aktif);
    bulutaYaz(this.bulutlar.nokta, obur.filter((c) => !c.isaret.degisken));
    bulutaYaz(this.bulutlar.halka, obur.filter((c) => c.isaret.degisken));
    bulutaYaz(this.bulutlar.aktif, aktifler);
    while (this.etiketler.length < this.cizilen.length) {
      const e = el('div', { sinif: 'isaretEtiketi terim', 'aria-hidden': 'true' });
      e.hidden = true;
      this.kap.append(e);
      this.etiketler.push(e);
    }
    this.genislikler = this.etiketler.map((e, i) => {
      const c = this.cizilen[i];
      e.hidden = true;
      if (!c) return 0;
      const { ad, dil } = isaretAdi(c.isaret, terimDili);
      e.textContent = ad;
      e.lang = dil;
      e.classList.toggle('aktif', c.isaret.id === this.aktif);
      e.classList.toggle('degisken', Boolean(c.isaret.degisken));
      e.style.visibility = 'hidden';
      e.hidden = false;
      const w = e.offsetWidth;
      e.hidden = true;
      e.style.visibility = '';
      return w;
    });
    this.ortu.anahtar = '';
    this.cizgiler.replaceChildren(); // bir sonraki çizimde yeniden kurulur
    this.sahne.ustGecisIste('isaret', this.cizilen.length > 0);
    this.sahne.ciz();
  }

  gizle() {
    if (this.cizilen.length) this.goster([], null, this.terimDili);
  }

  /** @param {THREE.Vector3} konum */
  #kesitIcinde(konum) {
    const planes = this.sahne.cizici.clippingPlanes;
    if (!planes?.length) return true;
    return planes.every((/** @type {THREE.Plane} */ p) => p.distanceToPoint(konum) >= 0);
  }

  /**
   * Nokta göz noktasından (verilmezse kameradan) görünüyor mu: kemiklerden biri (gizlenmemiş)
   * önünü kapatmıyor. Kapatan kemik, çizimdeki gibi derinlik yazan kemiklerdir.
   * @param {THREE.Vector3} konum
   * @param {THREE.Vector3} [goz]
   */
  #acikta(konum, goz = this.sahne.kamera.position) {
    if (!this.#kesitIcinde(konum)) return false;
    const yon = konum.clone().sub(goz);
    const uzaklik = yon.length();
    if (uzaklik < 1e-6) return false;
    this.isin.set(goz, yon.divideScalar(uzaklik));
    this.isin.far = uzaklik;
    /** @type {{ object: THREE.Object3D, distance: number, point?: THREE.Vector3 }[]} */
    const carpanlar = this.isin.intersectObject(this.sahne.sahne, true);
    return !carpanlar.some((c) => c.object.visible && c.distance < uzaklik - ORTU_PAYI && (!c.point || this.#kesitIcinde(c.point)));
  }

  /**
   * Noktanın tuvaldeki yeri (CSS pikseli); kameranın arkasındaysa null.
   * @param {THREE.Vector3} konum
   */
  #ekranda(konum) {
    const p = konum.clone().project(this.sahne.kamera);
    if (p.z < -1 || p.z > 1) return null;
    const t = this.sahne.tuval;
    return { x: ((p.x + 1) / 2) * t.clientWidth, y: ((1 - p.y) / 2) * t.clientHeight };
  }

  /**
   * Ekrandaki yere en yakın görünür işaret (tolerans içinde): dokunulan ya da üzerine gelinen im.
   * @param {number} x Tuvale göre CSS pikseli
   * @param {number} y
   * @param {number} tolerans Piksel
   * @returns {Isaret | null}
   */
  yakindaki(x, y, tolerans) {
    if (!this.cizilen.length) return null;
    this.sahne.kamera.updateMatrixWorld();
    const adaylar = [];
    for (const c of this.cizilen) {
      const p = this.#ekranda(c.konum);
      if (!p) continue;
      const d = Math.hypot(p.x - x, p.y - y);
      if (d <= tolerans) adaylar.push({ c, d });
    }
    adaylar.sort((a, b) => a.d - b.d);
    return adaylar.find((a) => this.#acikta(a.c.konum))?.c.isaret ?? null;
  }

  /**
   * İşareti öne almak için kameranın bakacağı yön (yapıdan kameraya): işaretin, o an kameraya
   * en çok dönük noktasında yüzey normali ile noktanın yapının ortasına göre yönünün ortalaması.
   * Tam tepeden ya da tam alttan bakılmaz. Nokta bu yönden başka bir kemiğin arkasında kalırsa
   * açıkta kaldığı en yakın yön seçilir; hiçbirinden açıkta değilse (caput ossis femoris
   * acetabulum'un içindedir) ilk yön döner ve acik false olur.
   * @param {string} id
   * @param {THREE.Box3} kutu Seçili yapının sınır kutusu
   * @param {number} pay Kameranın sigdir'e verilecek payı (varacağı yer bununla hesaplanır)
   * @returns {{ yon: THREE.Vector3, acik: boolean } | null}
   */
  bakisYonu(id, kutu, pay) {
    const noktalar = this.cizilen.filter((c) => c.isaret.id === id);
    if (!noktalar.length || kutu.isEmpty()) return null;
    const merkez = kutu.getCenter(new THREE.Vector3());
    const kameraYonu = this.sahne.kamera.position.clone().sub(this.sahne.kontrol.target).normalize();
    const c = noktalar.reduce((a, b) => (b.normal.dot(kameraYonu) > a.normal.dot(kameraYonu) ? b : a));
    const yon = c.konum.clone().sub(merkez);
    if (yon.lengthSq() > 1e-10) yon.normalize();
    yon.add(c.normal).normalize();
    if (yon.lengthSq() === 0) return null;
    yon.y = THREE.MathUtils.clamp(yon.y, -0.9, 0.9);
    yon.normalize();
    const sagEksen = new THREE.Vector3().crossVectors(YUKARI, yon).normalize();
    for (const [sapma, egim] of ADAY_YONLER) {
      const aday = yon
        .clone()
        .applyAxisAngle(sagEksen, -THREE.MathUtils.degToRad(egim))
        .applyAxisAngle(YUKARI, THREE.MathUtils.degToRad(sapma));
      aday.y = THREE.MathUtils.clamp(aday.y, -0.9, 0.9);
      aday.normalize();
      const yer = this.sahne.sigdirmeYeri(kutu, { yon: aday, pay });
      if (yer && this.#acikta(c.konum, yer.konum)) return { yon: aday, acik: true };
    }
    return { yon, acik: false };
  }

  /**
   * Noktalar kameradan görünüyor mu. Işın atmak pahalıdır: kamera kıpırdamadıkça önceki sonuç
   * kullanılır, kıpırdarken en çok ORTU_ARALIGI'nda bir yinelenir ve kamera durunca bir çizim
   * daha istenir ki son durum doğru kalsın.
   * @returns {boolean[]}
   */
  #acikliklar() {
    const k = this.sahne.kamera;
    const kesitIm = (this.sahne.cizici.clippingPlanes ?? [])
      .map((/** @type {THREE.Plane} */ p) => `${p.normal.x.toFixed(2)},${p.normal.y.toFixed(2)},${p.normal.z.toFixed(2)},${p.constant.toFixed(4)}`)
      .join(';');
    const anahtar = `${k.position.toArray().map((/** @type {number} */ x) => x.toFixed(4))}|${this.sahne.kontrol.target.toArray().map((/** @type {number} */ x) => x.toFixed(4))}|${this.cizilen.length}|${kesitIm}`;
    const simdi = performance.now();
    const o = this.ortu;
    if (anahtar === o.anahtar && o.acik.length === this.cizilen.length) return o.acik;
    if (o.acik.length === this.cizilen.length && simdi - o.zaman < ORTU_ARALIGI) {
      clearTimeout(o.sayac);
      o.sayac = window.setTimeout(() => this.sahne.ciz(), ORTU_ARALIGI);
      return o.acik;
    }
    o.anahtar = anahtar;
    o.zaman = simdi;
    o.acik = this.cizilen.map((c) => this.#acikta(c.konum));
    return o.acik;
  }

  /**
   * Adları yerleştirir (her çizimden sonra). Görünen noktalar yapının ekrandaki ortasına göre
   * sola ve sağa ayrılır; her yanın adları noktaların dışındaki bir sütuna, noktalarının
   * yüksekliğine en yakın yere, birbirine binmeden dizilir ve noktalarına çizgiyle bağlanır.
   * Görünür alana sığmayan adlar yazılmaz.
   */
  etiketleriYerlestir() {
    const gizle = () => {
      for (const e of this.etiketler) e.hidden = true;
      this.cizgiler.replaceChildren();
    };
    const yazilacak = this.cizilen.map((c) => this.adlar || c.isaret.id === this.aktif);
    if (!yazilacak.some(Boolean)) return gizle();
    const t = this.sahne.tuval.getBoundingClientRect();
    const k = this.kap.getBoundingClientRect();
    const dx = t.left - k.left;
    const dy = t.top - k.top;
    const kp = this.sahne.kenarPayi();
    this.sahne.kamera.updateMatrixWorld();
    const acik = this.#acikliklar();
    const sol = kp.sol + 6;
    const sag = t.width - kp.sag - 6;
    const ust = kp.ust + 6;
    const alt = t.height - kp.alt - 6;
    /** @type {{ i: number, x: number, y: number }[]} */
    const gorunen = [];
    this.cizilen.forEach((c, i) => {
      if (!yazilacak[i] || !acik[i]) return;
      const p = this.#ekranda(c.konum);
      if (p && p.x >= sol && p.x <= sag && p.y >= ust && p.y <= alt) gorunen.push({ i, ...p });
    });
    if (!gorunen.length) return gizle();
    const yukseklik = this.etiketler[gorunen[0].i].offsetHeight || 26;
    const orta = gorunen.reduce((n, g) => n + g.x, 0) / gorunen.length;
    /** @type {Map<number, { x: number, y: number, uc: number }>} etiketin sol üst köşesi ve çizginin değdiği x */
    const yerler = new Map();
    for (const yan of [-1, 1]) {
      const grup = gorunen.filter((g) => (yan < 0 ? g.x < orta : g.x >= orta)).sort((a, b) => a.y - b.y);
      if (!grup.length) continue;
      const kenar = yan < 0 ? Math.min(...grup.map((g) => g.x)) - SUTUN_ARALIGI : Math.max(...grup.map((g) => g.x)) + SUTUN_ARALIGI;
      // Önce noktaların yüksekliğinde, binmeden aşağı doğru; taşanlar yukarı itilir.
      /** @type {number[]} */
      const ylar = [];
      for (const g of grup) ylar.push(Math.max(g.y - yukseklik / 2, ylar.length ? ylar[ylar.length - 1] + yukseklik + AD_BOSLUGU : ust));
      for (let j = ylar.length - 1, sinir = alt - yukseklik; j >= 0; j--) {
        ylar[j] = Math.min(ylar[j], sinir);
        sinir = ylar[j] - yukseklik - AD_BOSLUGU;
      }
      grup.forEach((g, j) => {
        const y = ylar[j];
        if (y < ust) return; // sütuna sığmadı
        const w = this.genislikler[g.i];
        const x = yan < 0 ? Math.max(sol, kenar - w) : Math.min(kenar, sag - w);
        yerler.set(g.i, { x, y, uc: yan < 0 ? x + w : x });
      });
    }
    /** @type {SVGLineElement[]} */
    const cizgiler = [];
    this.etiketler.forEach((e, i) => {
      const yer = yerler.get(i);
      if (!yer) {
        e.hidden = true;
        return;
      }
      e.hidden = false;
      e.style.transform = `translate(${Math.round(dx + yer.x)}px, ${Math.round(dy + yer.y)}px)`;
      const g = /** @type {{ x: number, y: number }} */ (gorunen.find((n) => n.i === i));
      const cizgi = /** @type {SVGLineElement} */ (document.createElementNS(SVG, 'line'));
      cizgi.setAttribute('x1', String(dx + g.x));
      cizgi.setAttribute('y1', String(dy + g.y));
      cizgi.setAttribute('x2', String(dx + yer.uc));
      cizgi.setAttribute('y2', String(dy + yer.y + yukseklik / 2));
      if (this.cizilen[i].isaret.id === this.aktif) cizgi.classList.add('aktif');
      cizgiler.push(cizgi);
    });
    this.cizgiler.replaceChildren(...cizgiler);
  }
}
