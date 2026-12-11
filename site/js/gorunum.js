// @ts-check
// Ağların ekrandaki durumu: seçili, üzerinde, gizli, izole, katmanı kapalı, saydam,
// quiz işareti. Durum burada tutulur ve uygula() ile ağlara yansıtılır. Sahne birden
// çok model dosyasından oluşur (sistem başına bir dosya); dosyalar tek tek eklenir.
// Gizleme ve izole etme geri alınabilir.
import * as THREE from 'three';
import { DERINLIK_SIRASI } from './katman.js';
import { modelBirak } from './model.js';
import { ORTUCU_KATMANI } from './sahne.js';

/** @typedef {import('./sahne.js').Sahne} Sahne */

const GERI_AL_SINIRI = 40;

/**
 * Tıklanabilirlik ölçümünde bakılan yönler (hedeften kameraya doğru): altı ana yön ve
 * dört yatay çapraz.
 */
const OLCUM_YONLERI = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1]]
  .map(([x, y, z]) => new THREE.Vector3(x, y, z).normalize());
/** Ölçüm tamponunun uzun kenarı (piksel). */
const OLCUM_KENARI = 1536;
/** Ağın tıklanabilir sayılması için bir yönden görünmesi gereken en az piksel. */
const OLCUM_EN_AZ_PIKSEL = 6;
/**
 * ...ve görünen alanın, ağın ortalama izdüşüm alanına en az oranı. Onda bir: yalnız iskelet
 * açıkken yüzeyi kafatasının içinde kalan os ethmoideum (0,11) sorulur, kulak kemikçikleri
 * sorulmaz; kaslar açıkken ucu görünen kemikler (scapula, radius: 0,10-0,11) sorulur, kasların
 * altında kalanlar (femur, humerus: 0,05) ve derin kaslar (psoas major: 0,04) sorulmaz.
 */
const OLCUM_EN_AZ_ORAN = 0.1;
/** Yüzey alanı hesabında ağ başına bakılan en çok üçgen. */
const ALAN_ORNEGI = 600;

/** Kemik malzemesinde köşe renginin doygunluk çarpanı ve renk çarpanı (doğrusal RGB). */
const KEMIK_DOYGUNLUK = 1.35;
const KEMIK_CARPAN = [0.9, 0.84, 0.74];

function malzemeleriKur() {
  // Doku ayrımı (kemik, kıkırdak, kas, tendon...) modeldeki köşe renginden gelir;
  // buradaki renk onunla çarpılır.
  const ortak = { vertexColors: true, roughness: 0.62, metalness: 0, side: THREE.DoubleSide };
  // Kemik (306): köşe rengi daha doygun ve biraz koyu çizilir; kemik sarımsı, kıkırdak mavimsi
  // kalır. Yalnız iskelet ağlarında kullanılır (uygula, ortucu kümesi).
  const kemik = new THREE.MeshStandardMaterial({ ...ortak, roughness: 0.55 });
  kemik.onBeforeCompile = (/** @type {{ fragmentShader: string }} */ gol) => {
    gol.fragmentShader = gol.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      float parlaklik = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
      diffuseColor.rgb = max(mix(vec3(parlaklik), diffuseColor.rgb, ${KEMIK_DOYGUNLUK.toFixed(2)}), 0.0) * vec3(${KEMIK_CARPAN.map((x) => x.toFixed(3)).join(', ')});`,
    );
  };
  kemik.customProgramCacheKey = () => 'kemik';
  return {
    normal: new THREE.MeshStandardMaterial({ ...ortak }),
    kemik,
    /** Bölgeleri renklendirilmiş kemik: köşe renkleri doğrudan, doygunlaştırılmadan (332) */
    bolge: new THREE.MeshStandardMaterial({ ...ortak, roughness: 0.55 }),
    /** Adı henüz yayınlanmayan, seçilemeyen ağlar */
    baglam: new THREE.MeshStandardMaterial({ ...ortak, color: 0xb4b8bd }),
    uzerinde: new THREE.MeshStandardMaterial({ ...ortak, color: 0xc4f1f2, emissive: 0x1f7f8a, emissiveIntensity: 0.85 }),
    secili: new THREE.MeshStandardMaterial({ ...ortak, color: 0xffc061, emissive: 0x7a3c00, emissiveIntensity: 0.38 }),
    /** Karşılaştırmada ikinci yapı (renk css/ana.css içindeki --renk-b ile aynı) */
    ikinci: new THREE.MeshStandardMaterial({ ...ortak, color: 0xb59cff, emissive: 0x35206e, emissiveIntensity: 0.4 }),
    dogru: new THREE.MeshStandardMaterial({ ...ortak, color: 0x7fe3a2, emissive: 0x0b5e2c, emissiveIntensity: 0.55 }),
    yanlis: new THREE.MeshStandardMaterial({ ...ortak, color: 0xff8f86, emissive: 0x6d100b, emissiveIntensity: 0.55 }),
    /** Quizde cevap gösterilirken öbür yapılar: soluk ve saydam */
    hayalet: new THREE.MeshStandardMaterial({ ...ortak, color: 0x9fb2c2, transparent: true, opacity: 0.14, depthWrite: false }),
    /** Seçili yapının, başka yapıların arkasında kalsa da görünen izi */
    ortu: new THREE.MeshBasicMaterial({ color: 0xffc061, transparent: true, opacity: 0.2, depthTest: false, depthWrite: false, side: THREE.DoubleSide }),
    /** ...ve karşılaştırmadaki ikinci yapınınki */
    ortuIkinci: new THREE.MeshBasicMaterial({ color: 0xb59cff, transparent: true, opacity: 0.22, depthTest: false, depthWrite: false, side: THREE.DoubleSide }),
  };
}

/**
 * Saydam çizilen sistemin çizim katmanı (three.js Layers). 0 opak çizimdir; saydam
 * sistemler derinden yüzeye doğru 1, 2, 3... katmanlarında çizilir (sahne.js, cizHepsi).
 * @param {string} sistem
 */
function cizimKatmani(sistem) {
  const sira = DERINLIK_SIRASI.indexOf(sistem);
  return sira < 0 ? DERINLIK_SIRASI.length + 1 : sira + 1;
}

export class Gorunum {
  /** @param {Sahne} sahne */
  constructor(sahne) {
    this.sahne = sahne;
    this.malzeme = malzemeleriKur();
    /** Yüklü model dosyaları: ad -> kök ve ağları @type {Map<string, { kok: THREE.Object3D, aglar: Map<string, THREE.Mesh> }>} */
    this.modeller = new Map();
    /** Yüklü bütün modellerin ağları @type {Map<string, THREE.Mesh>} */
    this.aglar = new Map();
    /** Seçilebilir ağ adları (kaydı görünür olan yapılar) @type {Set<string>} */
    this.secilebilir = new Set();
    /** Ağın sistemi (saydamlık sistem başına ayarlanır) @type {Map<string, string>} */
    this.agSistemi = new Map();
    /**
     * Sahnenin üst geçişinde derinlik yazan ağlar (kemikler): üst geçişte çizilen kas
     * yapışma alanlarını arkalarında kalınca örterler (sahne.js, ustGecis).
     * @type {ReadonlySet<string>}
     */
    this.ortucu = new Set();
    /** Kullanıcının tek tek gizlediği ağlar @type {Set<string>} */
    this.gizli = new Set();
    /** Katmanı kapalı olduğu için çizilmeyen ağlar @type {ReadonlySet<string>} */
    this.kapali = new Set();
    /** Saydam çizilen sistemler: sistem -> opaklık (0-1) @type {Map<string, number>} */
    this.opaklik = new Map();
    /**
     * Quizde saydam çizilen bağlam sistemleri (sistem sahnesindeki %30 iskelet gibi) tıklanmaz ve
     * erişim ölçümünde öndeki yapıyı örtmez: arkasındaki yapı görünür, tıklama ona geçer
     * (belgeler/KARARLAR.md, 210).
     */
    this.saydamDelinir = false;
    /** Sistemlerin saydam malzemeleri @type {Map<string, { normal: THREE.MeshStandardMaterial, baglam: THREE.MeshStandardMaterial }>} */
    this.saydam = new Map();
    /** @type {Set<string>[]} */
    this.geriYigini = [];
    /** @type {Set<string>} */
    this.secili = new Set();
    /** @type {Set<string>} */
    this.uzerinde = new Set();
    /** @type {Map<string, 'dogru' | 'yanlis' | 'secili'>} */
    this.isaret = new Map();
    /** İşaretli olmayan ağlar soluk gösterilsin mi (quizde cevap anı) */
    this.hayalet = false;
    /** Karşılaştırmada ikinci yapının ağları @type {Set<string>} */
    this.ikinci = new Set();
    /** Seçili ve ikinci yapı dışındakiler soluk gösterilsin mi (karşılaştırma) */
    this.soluk = false;
    /** Seçim örtüleri: seçili ağların, derinlik sınaması kapalı kopyaları @type {THREE.Mesh[]} */
    this.ortuler = [];
    /** Tıklanabilirlik ölçümünde ağların boyandığı kimlik renkleri @type {THREE.MeshBasicMaterial[]} */
    this.kimlikMalzemeleri = [];
    /** Ağların yüzey alanı (m²), bir kez hesaplanır @type {WeakMap<THREE.Mesh, number>} */
    this.alanlar = new WeakMap();
    /**
     * Durum ağlara yansıdıktan sonra, çizimden önce çağrılanlar (küp görünümü, voksel-arayuz.js:
     * küplere ağın malzemesi ve katmanı geçer) @type {Set<() => void>}
     */
    this.uygulamaSonrasi = new Set();
    /**
     * Bölgeleri renklendirilmiş ağlar: ad -> ağın asıl geometrisi (geri koymak için). Renk,
     * geometrinin kopyasına yazılır: sağ ve sol kemik çoğu zaman aynı geometriyi paylaşır
     * (biri öbürünün aynası), iki yan ayrı renk alır. @type {Map<string, THREE.BufferGeometry>}
     */
    this.bolgeli = new Map();
  }

  /**
   * Kemiğin bölgelerini renklendirir (bolge.js; 332. karar): ağın köşe renkleri verilenlerle
   * değiştirilir, ağ kemik malzemesiyle (seçim rengi olmadan) çizilir. null ya da boş harita
   * renkleri kaldırır.
   * @param {Map<string, Float32Array> | null} renkler ağ adı -> köşe renkleri (RGB)
   */
  bolgeleriBoya(renkler) {
    for (const ad of [...this.bolgeli.keys()]) this.#bolgeGeriAl(ad);
    for (const [ad, renk] of renkler ?? []) {
      const ag = this.aglar.get(ad);
      if (!ag) continue;
      const asil = ag.geometry;
      const kopya = asil.clone();
      kopya.setAttribute('color', new THREE.BufferAttribute(renk, 3));
      ag.geometry = kopya;
      this.bolgeli.set(ad, asil);
    }
    this.#ortuleriKur();
    this.uygula();
  }

  /** Ağın renkli kopyasını bırakır, asıl geometrisini geri takar. @param {string} ad */
  #bolgeGeriAl(ad) {
    const asil = this.bolgeli.get(ad);
    this.bolgeli.delete(ad);
    const ag = this.aglar.get(ad);
    if (!asil || !ag || ag.geometry === asil) return;
    ag.geometry.dispose();
    ag.geometry = asil;
  }

  /**
   * Bir model dosyasını sahneye ekler. Aynı adla bir model varsa (ayrıntı düzeyi
   * değişirken) yerine geçer. Durum (gizli, seçili, katman) korunur.
   * @param {string} ad Model dosyasının adı ("iskelet", "kas")
   * @param {THREE.Object3D} kok
   * @param {Map<string, THREE.Mesh>} aglar
   */
  modelEkle(ad, kok, aglar) {
    const eski = this.modeller.get(ad);
    if (eski) {
      this.sahne.sahne.remove(eski.kok);
      for (const a of eski.aglar.keys()) {
        this.#bolgeGeriAl(a); // asıl geometri modelle birlikte bırakılır; renkler yeni ağlara yeniden boyanır
        this.aglar.delete(a);
      }
      modelBirak(eski.kok);
    }
    this.modeller.set(ad, { kok, aglar });
    for (const [a, ag] of aglar) this.aglar.set(a, ag);
    this.sahne.sahne.add(kok);
    this.#ortuleriKur();
    this.uygula();
  }

  /** Model dosyası yüklü mü. @param {string} ad */
  modelVar(ad) {
    return this.modeller.has(ad);
  }

  /** Seçili (ve karşılaştırmadaki ikinci) yapının ağlarına örtü kurar. */
  #ortuleriKur() {
    for (const o of this.ortuler) o.removeFromParent();
    this.ortuler = [];
    const hedefler = [...[...this.secili].map((ad) => /** @type {const} */ ([ad, this.malzeme.ortu])), ...[...this.ikinci].map((ad) => /** @type {const} */ ([ad, this.malzeme.ortuIkinci]))];
    for (const [ad, malzeme] of hedefler) {
      const ag = this.aglar.get(ad);
      // Bölgeleri renklendirilen ağın üstüne seçim örtüsü çizilmez: renkler olduğu gibi görünsün.
      if (!ag || this.bolgeli.has(ad)) continue;
      const ortu = new THREE.Mesh(ag.geometry, malzeme);
      ortu.renderOrder = 10;
      ortu.raycast = () => {}; // örtü tıklanmaz
      ag.add(ortu);
      this.ortuler.push(ortu);
    }
  }

  /** @param {string} sistem */
  #saydamMalzemeler(sistem) {
    let m = this.saydam.get(sistem);
    if (!m) {
      const saydami = (/** @type {THREE.MeshStandardMaterial} */ temel) => {
        const kopya = temel.clone();
        kopya.transparent = true;
        kopya.depthWrite = false; // derinliği ön geçiş yazar (sahne.js, cizHepsi)
        kopya.forceSinglePass = true;
        return kopya;
      };
      m = { normal: saydami(this.malzeme.normal), baglam: saydami(this.malzeme.baglam) };
      this.saydam.set(sistem, m);
    }
    return m;
  }

  /** Ağ çiziliyor mu: gizlenmemiş ve katmanı açık. @param {string} ad */
  #ciziliyor(ad) {
    return !this.gizli.has(ad) && !this.kapali.has(ad);
  }

  /** Ağ saydam bir bağlam sisteminde mi ve quizde tıklamayı geçiriyor mu. @param {string} ad */
  #delinir(ad) {
    if (!this.saydamDelinir) return false;
    const sistem = this.agSistemi.get(ad);
    const deger = sistem === undefined ? undefined : this.opaklik.get(sistem);
    return deger !== undefined && deger < 1;
  }

  /** Durumu ağlara yansıtır. */
  uygula() {
    /** @type {Set<number>} */
    const saydamKatmanlar = new Set();
    for (const [ad, ag] of this.aglar) {
      const ciziliyor = this.#ciziliyor(ad);
      ag.visible = ciziliyor;
      const isaret = this.isaret.get(ad);
      let katman = 0;
      /** @type {THREE.Material} */
      let malzeme;
      if (isaret) malzeme = this.malzeme[isaret];
      else if (this.hayalet) malzeme = this.malzeme.hayalet;
      else if (this.bolgeli.has(ad)) malzeme = this.malzeme.bolge;
      else if (this.secili.has(ad)) malzeme = this.malzeme.secili;
      else if (this.ikinci.has(ad)) malzeme = this.malzeme.ikinci;
      else if (this.uzerinde.has(ad)) malzeme = this.malzeme.uzerinde;
      else if (this.soluk) malzeme = this.malzeme.hayalet;
      else {
        const tur = this.secilebilir.has(ad) ? 'normal' : 'baglam';
        const sistem = this.agSistemi.get(ad);
        const opaklik = sistem === undefined ? undefined : this.opaklik.get(sistem);
        if (sistem !== undefined && opaklik !== undefined && opaklik < 1) {
          malzeme = this.#saydamMalzemeler(sistem)[tur];
          katman = cizimKatmani(sistem);
          if (ciziliyor) saydamKatmanlar.add(katman);
        } else {
          malzeme = tur === 'normal' && this.ortucu.has(ad) ? this.malzeme.kemik : this.malzeme[tur];
        }
      }
      ag.material = malzeme;
      ag.layers.set(katman);
      if (this.ortucu.has(ad)) ag.layers.enable(ORTUCU_KATMANI);
    }
    this.sahne.saydamKatmanlar = [...saydamKatmanlar].sort((a, b) => a - b);
    for (const f of this.uygulamaSonrasi) f();
    this.sahne.ciz();
  }

  /**
   * Ekrandaki noktanın altındaki seçilebilir ağın adını verir. En öndeki ağ
   * seçilir (saydam çizilen sistemin ağı da); önde seçilemeyen bir ağ varsa
   * arkadaki seçilmez.
   * @param {number} x @param {number} y
   * @returns {string | null}
   */
  isinla(x, y) {
    const gorunen = [...this.aglar].filter(([ad, a]) => a.visible && !this.#delinir(ad)).map(([, a]) => a);
    const nesne = this.sahne.isinla(x, y, gorunen);
    const ad = nesne?.userData.ag;
    return ad && this.secilebilir.has(ad) ? ad : null;
  }

  /**
   * isinla gibi, ama nokta boşa denk gelirse çevresindeki noktaları da dener.
   * İnce yapılara (kaburga, fibula, parmak kemikleri) parmakla dokunmak böyle
   * kolaylaşır.
   * @param {number} x @param {number} y
   * @param {number} yaricap Piksel
   * @returns {string | null}
   */
  isinlaYakin(x, y, yaricap) {
    const tam = this.isinla(x, y);
    if (tam || yaricap <= 0) return tam;
    for (const r of [yaricap / 2, yaricap]) {
      for (let i = 0; i < 8; i++) {
        const aci = (i * Math.PI) / 4;
        const ag = this.isinla(x + Math.cos(aci) * r, y + Math.sin(aci) * r);
        if (ag) return ag;
      }
    }
    return null;
  }

  /**
   * Seçili ağlar. Modeli henüz yüklenmemiş ağ adı da verilebilir; model
   * eklendiğinde seçili görünür.
   * @param {Iterable<string>} aglar
   */
  seciliYap(aglar) {
    this.secili = new Set(aglar);
    this.#ortuleriKur();
    this.uygula();
  }

  /**
   * @param {Iterable<string>} aglar
   * @returns {boolean} Değiştiyse true
   */
  uzerindeYap(aglar) {
    const yeni = new Set(aglar);
    if (yeni.size === this.uzerinde.size && [...yeni].every((a) => this.uzerinde.has(a))) return false;
    this.uzerinde = yeni;
    this.uygula();
    return true;
  }

  /**
   * Quiz işaretleri. hayalet açıksa işaretli olmayan ağlar soluk gösterilir;
   * böylece doğru yapı, başka yapıların içinde ya da arkasında olsa da görünür.
   * 'secili': quiz yolunda ayrıntısı açık ünitenin yapıları (312).
   * @param {Map<string, 'dogru' | 'yanlis' | 'secili'>} isaret
   * @param {boolean} [hayalet]
   */
  isaretle(isaret, hayalet = false) {
    this.isaret = isaret;
    this.hayalet = hayalet;
    this.uygula();
  }

  /**
   * Karşılaştırma: ikinci yapının ağları ayrı renkte çizilir; soluk açıksa öbür ağlar
   * (seçili ve ikinci yapı dışındakiler) soluk ve saydam çizilir.
   * @param {Iterable<string>} aglar
   * @param {boolean} soluk
   */
  karsilastir(aglar, soluk) {
    this.ikinci = new Set(aglar);
    this.soluk = soluk;
    this.#ortuleriKur();
    this.uygula();
  }

  /**
   * Sayfanın görünümüne göre soluk malzemeyi ayarlar: açık zeminde açık gri neredeyse
   * kaybolur, bu yüzden açık görünümde daha koyu ve biraz daha belirgin çizilir.
   * @param {'acik' | 'koyu'} tema
   */
  temaYap(tema) {
    const acik = tema === 'acik';
    this.malzeme.hayalet.color.setHex(acik ? 0x5e7387 : 0x9fb2c2);
    this.malzeme.hayalet.opacity = acik ? 0.2 : 0.14;
    this.sahne.ciz();
  }

  /**
   * Katmanı kapalı olduğu için çizilmeyecek ağlar (katman.js, kapaliAglar).
   * @param {ReadonlySet<string>} kapali
   */
  kapaliYap(kapali) {
    this.kapali = kapali;
    this.uygula();
  }

  /**
   * Sistemlerin opaklığı. Listede olmayan ya da değeri 1 olan sistem opak çizilir.
   * @param {ReadonlyMap<string, number>} opaklik sistem -> 0-1
   */
  opaklikYap(opaklik) {
    this.opaklik = new Map(opaklik);
    for (const [sistem, deger] of this.opaklik) {
      const m = this.#saydamMalzemeler(sistem);
      m.normal.opacity = deger;
      m.baglam.opacity = deger;
    }
    this.uygula();
  }

  /** Verilen ağların hepsi gizli mi. @param {Iterable<string>} aglar */
  hepsiGizli(aglar) {
    const liste = [...aglar];
    return liste.length > 0 && liste.every((a) => this.gizli.has(a));
  }

  /** Ağ yüklü ve çiziliyor mu (gizlenmemiş, katmanı açık). @param {string} ad */
  ciziliyor(ad) {
    return this.aglar.has(ad) && this.#ciziliyor(ad);
  }

  /** Çizilen (gizlenmemiş, katmanı açık) ağların adları. @returns {string[]} */
  gorunenler() {
    return [...this.aglar.keys()].filter((a) => this.#ciziliyor(a));
  }

  /** @param {Set<string>} yeni */
  #gizliyiDegistir(yeni) {
    this.geriYigini.push(this.gizli);
    if (this.geriYigini.length > GERI_AL_SINIRI) this.geriYigini.shift();
    this.gizli = yeni;
    this.uygula();
  }

  /** @param {Iterable<string>} aglar */
  gizle(aglar) {
    const yeni = new Set(this.gizli);
    for (const a of aglar) yeni.add(a);
    if (yeni.size !== this.gizli.size) this.#gizliyiDegistir(yeni);
  }

  /** Yalnız verilen ağlar görünür kalır. @param {Iterable<string>} aglar */
  izoleEt(aglar) {
    const kalan = new Set(aglar);
    this.#gizliyiDegistir(new Set([...this.aglar.keys()].filter((a) => !kalan.has(a))));
  }

  /** Gizli ağları görünür yapar. @param {Iterable<string>} aglar */
  goster(aglar) {
    const yeni = new Set(this.gizli);
    let degisti = false;
    for (const a of aglar) degisti = yeni.delete(a) || degisti;
    if (degisti) this.#gizliyiDegistir(yeni);
  }

  /** Gizli ağları verilen kümeye eşitler (geri alınabilir). @param {Iterable<string>} aglar */
  gizliyiKur(aglar) {
    const yeni = new Set(aglar);
    if (yeni.size !== this.gizli.size || [...yeni].some((a) => !this.gizli.has(a))) this.#gizliyiDegistir(yeni);
  }

  tumunuGoster() {
    if (this.gizli.size) this.#gizliyiDegistir(new Set());
  }

  /** @returns {boolean} Geri alınacak bir şey varsa true */
  geriAl() {
    const onceki = this.geriYigini.pop();
    if (!onceki) return false;
    this.gizli = onceki;
    this.uygula();
    return true;
  }

  /** Gizlenenleri gösterir ve gizleme geçmişini siler. */
  gorunurluguSifirla() {
    this.gizli = new Set();
    this.geriYigini = [];
    this.uygula();
  }

  /**
   * Verilen ağların (verilmezse bütün ağların) dünya koordinatındaki sınır kutusu.
   * @param {Iterable<string>} [aglar]
   * @returns {THREE.Box3}
   */
  kutu(aglar) {
    const kutu = new THREE.Box3();
    const adlar = aglar ? [...aglar] : [...this.aglar.keys()];
    for (const ad of adlar) {
      const ag = this.aglar.get(ad);
      if (ag) kutu.expandByObject(ag);
    }
    return kutu;
  }

  /**
   * Ağın yüzey alanı (m², dünya koordinatında). Büyük ağlarda üçgenlerin bir
   * örneğinden kestirilir.
   * @param {THREE.Mesh} ag
   */
  #yuzeyAlani(ag) {
    const bilinen = this.alanlar.get(ag);
    if (bilinen !== undefined) return bilinen;
    const konum = ag.geometry.getAttribute('position');
    const dizin = ag.geometry.getIndex();
    const ucgenSayisi = Math.floor((dizin ? dizin.count : konum.count) / 3);
    const adim = Math.max(1, Math.floor(ucgenSayisi / ALAN_ORNEGI));
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const c = new THREE.Vector3();
    let toplam = 0;
    let sayi = 0;
    for (let u = 0; u < ucgenSayisi; u += adim) {
      const i = u * 3;
      a.fromBufferAttribute(konum, dizin ? dizin.getX(i) : i).applyMatrix4(ag.matrixWorld);
      b.fromBufferAttribute(konum, dizin ? dizin.getX(i + 1) : i + 1).applyMatrix4(ag.matrixWorld);
      c.fromBufferAttribute(konum, dizin ? dizin.getX(i + 2) : i + 2).applyMatrix4(ag.matrixWorld);
      toplam += b.sub(a).cross(c.sub(a)).length() / 2;
      sayi++;
    }
    const alan = sayi ? (toplam / sayi) * ucgenSayisi : 0;
    this.alanlar.set(ag, alan);
    return alan;
  }

  /**
   * Sahnede o an model üzerinde tıklanabilecek kadar görünen ağlar. "Göster" quizi
   * yalnız bunları sorar: başka yapıların içinde ya da altında kalan yapı (kasların
   * altındaki kemik, kafatasının içindeki kemikçik) tıklanamaz.
   *
   * Ölçüm: çizilen her ağ ayrı bir renge boyanır, sahne on yönden küçük bir tampona
   * çizilir ve her ağın kaç piksel göründüğü sayılır. Ağ, yönlerden birinde ortalama
   * izdüşüm alanının (dışbükey cisimde yüzey alanının dörtte biri) belirli bir oranı
   * kadar görünüyorsa tıklanabilir sayılır. Saydam çizilen sistemler de önündekini
   * örter, çünkü tıklama en öndeki ağı seçer.
   * @returns {Set<string>}
   */
  erisilebilirler() {
    const olcum = this.erisimOlc();
    /** @type {Set<string>} */
    const erisilebilir = new Set();
    for (const [ad, o] of olcum) if (o.piksel >= OLCUM_EN_AZ_PIKSEL && o.oran >= OLCUM_EN_AZ_ORAN) erisilebilir.add(ad);
    return erisilebilir;
  }

  /**
   * Seçili ağların verilen yönlerin her birinden görünen alanı (m²; öbür çizilen ağlar
   * önünü örter; saydam çizilen sistemler örtmez). Kamera, seçimi ekrana getirirken yapının
   * göründüğü yönü bununla seçer (310). Ölçüm yapılamazsa null. (Tampon her yönde kutunun
   * izdüşümüne göre ölçeklenir; bu yüzden piksel sayısı değil alan karşılaştırılır.)
   * @param {Iterable<string>} secili
   * @param {THREE.Vector3[]} yonler Hedeften kameraya doğru
   * @param {number} uzaklik Kameranın seçimin ortasına uzaklığı
   * @returns {number[] | null}
   */
  gorunenAlan(secili, yonler, uzaklik) {
    const secilen = new Set([...secili].filter((ad) => this.aglar.has(ad) && this.#ciziliyor(ad)));
    if (!secilen.size) return null;
    const kimlik = (/** @type {number} */ n) => {
      const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false });
      m.color.setRGB(n / 255, 0, 0, THREE.LinearSRGBColorSpace);
      return m;
    };
    const [bir, iki] = [kimlik(1), kimlik(2)];
    try {
      for (const [ad, ag] of this.aglar) {
        if (!this.#ciziliyor(ad)) continue;
        if (!secilen.has(ad) && this.#saydamMi(ad)) {
          ag.visible = false;
          continue;
        }
        ag.material = secilen.has(ad) ? bir : iki;
        ag.layers.set(0);
      }
      for (const o of this.ortuler) o.visible = false;
      return this.sahne.kimlikSay(this.kutu(secilen), yonler, 128, uzaklik).map((o) => (o.sayim.get(1) ?? 0) * o.pikselAlani);
    } catch (hata) {
      console.error(hata);
      return null;
    } finally {
      bir.dispose();
      iki.dispose();
      for (const o of this.ortuler) o.visible = true;
      this.uygula();
    }
  }

  /** Ağ saydam çizilen bir sistemde mi (opaklığı 1'den küçük). @param {string} ad */
  #saydamMi(ad) {
    const sistem = this.agSistemi.get(ad);
    const deger = sistem === undefined ? undefined : this.opaklik.get(sistem);
    return deger !== undefined && deger < 1;
  }

  /**
   * Çizilen her ağın dışarıdan ne kadar göründüğü: en çok göründüğü yöndeki piksel
   * sayısı ve görünen alanın ağın ortalama izdüşüm alanına oranı. Ölçüm yapılamazsa
   * her ağ tümüyle görünür sayılır (quiz çizilen bütün yapılardan sorar).
   * @returns {Map<string, { piksel: number, oran: number }>}
   */
  erisimOlc() {
    const delinen = [...this.aglar].filter(([ad]) => this.#ciziliyor(ad) && this.#delinir(ad)).map(([, a]) => a);
    const cizilen = [...this.aglar].filter(([ad]) => this.#ciziliyor(ad) && !this.#delinir(ad));
    /** @type {Map<string, { piksel: number, oran: number }>} */
    const sonuc = new Map(cizilen.map(([ad]) => [ad, { piksel: Infinity, oran: 1 }]));
    if (!cizilen.length) return sonuc;
    const hepsi = new Set(sonuc.keys());
    try {
      cizilen.forEach(([, ag], i) => {
        let m = this.kimlikMalzemeleri[i];
        if (!m) {
          const kimlik = i + 1;
          m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false });
          m.color.setRGB((kimlik & 255) / 255, ((kimlik >> 8) & 255) / 255, ((kimlik >> 16) & 255) / 255, THREE.LinearSRGBColorSpace);
          this.kimlikMalzemeleri[i] = m;
        }
        ag.material = m;
        ag.layers.set(0);
      });
      for (const o of this.ortuler) o.visible = false;
      for (const a of delinen) a.visible = false;
      const olcumler = this.sahne.kimlikSay(this.kutu(hepsi), OLCUM_YONLERI, OLCUM_KENARI);
      cizilen.forEach(([ad, ag], i) => {
        const izdusum = this.#yuzeyAlani(ag) / 4;
        let piksel = 0;
        let alan = 0;
        for (const o of olcumler) {
          const p = o.sayim.get(i + 1) ?? 0;
          if (p * o.pikselAlani > alan) {
            piksel = p;
            alan = p * o.pikselAlani;
          }
        }
        sonuc.set(ad, { piksel, oran: izdusum > 0 ? alan / izdusum : 0 });
      });
      return sonuc;
    } catch (hata) {
      console.error(hata);
      return sonuc;
    } finally {
      for (const o of this.ortuler) o.visible = true;
      this.uygula();
    }
  }
}
