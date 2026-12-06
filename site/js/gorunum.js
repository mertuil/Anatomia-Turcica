// @ts-check
// Ağların ekrandaki durumu: seçili, üzerinde, gizli, izole, quiz işareti.
// Durum burada tutulur ve uygula() ile ağlara yansıtılır. Gizleme ve izole
// etme geri alınabilir.
import * as THREE from 'three';
import { modelBirak } from './model.js';

/** @typedef {import('./sahne.js').Sahne} Sahne */

const GERI_AL_SINIRI = 40;

function malzemeleriKur() {
  // Doku ayrımı (kemik, eklem kıkırdağı, diş) modeldeki köşe renginden gelir;
  // buradaki renk onunla çarpılır.
  const ortak = { vertexColors: true, roughness: 0.62, metalness: 0, side: THREE.DoubleSide };
  return {
    normal: new THREE.MeshStandardMaterial({ ...ortak }),
    /** Adı henüz onaylanmamış, seçilemeyen ağlar */
    baglam: new THREE.MeshStandardMaterial({ ...ortak, color: 0xb4b8bd }),
    uzerinde: new THREE.MeshStandardMaterial({ ...ortak, color: 0xc4f1f2, emissive: 0x1f7f8a, emissiveIntensity: 0.85 }),
    secili: new THREE.MeshStandardMaterial({ ...ortak, color: 0xffc061, emissive: 0x7a3c00, emissiveIntensity: 0.38 }),
    dogru: new THREE.MeshStandardMaterial({ ...ortak, color: 0x7fe3a2, emissive: 0x0b5e2c, emissiveIntensity: 0.55 }),
    yanlis: new THREE.MeshStandardMaterial({ ...ortak, color: 0xff8f86, emissive: 0x6d100b, emissiveIntensity: 0.55 }),
    /** Quizde cevap gösterilirken öbür yapılar: soluk ve saydam */
    hayalet: new THREE.MeshStandardMaterial({ ...ortak, color: 0x9fb2c2, transparent: true, opacity: 0.14, depthWrite: false }),
    /** Seçili yapının, başka yapıların arkasında kalsa da görünen izi */
    ortu: new THREE.MeshBasicMaterial({ color: 0xffc061, transparent: true, opacity: 0.2, depthTest: false, depthWrite: false, side: THREE.DoubleSide }),
  };
}

export class Gorunum {
  /** @param {Sahne} sahne */
  constructor(sahne) {
    this.sahne = sahne;
    this.malzeme = malzemeleriKur();
    /** @type {THREE.Object3D | null} */
    this.kok = null;
    /** @type {Map<string, THREE.Mesh>} */
    this.aglar = new Map();
    /** Seçilebilir ağ adları (kaydı görünür olan yapılar) @type {Set<string>} */
    this.secilebilir = new Set();
    /** @type {Set<string>} */
    this.gizli = new Set();
    /** @type {Set<string>[]} */
    this.geriYigini = [];
    /** @type {Set<string>} */
    this.secili = new Set();
    /** @type {Set<string>} */
    this.uzerinde = new Set();
    /** @type {Map<string, 'dogru' | 'yanlis'>} */
    this.isaret = new Map();
    /** İşaretli olmayan ağlar soluk gösterilsin mi (quizde cevap anı) */
    this.hayalet = false;
    /** Seçim örtüleri: seçili ağların, derinlik sınaması kapalı kopyaları @type {THREE.Mesh[]} */
    this.ortuler = [];
  }

  /**
   * Yeni modeli sahneye koyar; eskisini kaldırır. Durum (gizli, seçili) korunur.
   * @param {THREE.Object3D} kok
   * @param {Map<string, THREE.Mesh>} aglar
   */
  modelBagla(kok, aglar) {
    if (this.kok) {
      this.sahne.sahne.remove(this.kok);
      modelBirak(this.kok);
    }
    this.kok = kok;
    this.aglar = aglar;
    this.ortuler = []; // eski örtüler eski modelle birlikte gitti
    this.sahne.sahne.add(kok);
    this.#ortuleriKur();
    this.uygula();
  }

  /** Seçili ağların örtülerini yeniden kurar. */
  #ortuleriKur() {
    for (const o of this.ortuler) o.removeFromParent();
    this.ortuler = [];
    for (const ad of this.secili) {
      const ag = this.aglar.get(ad);
      if (!ag) continue;
      const ortu = new THREE.Mesh(ag.geometry, this.malzeme.ortu);
      ortu.renderOrder = 10;
      ortu.raycast = () => {}; // örtü tıklanmaz
      ag.add(ortu);
      this.ortuler.push(ortu);
    }
  }

  /** Durumu ağlara yansıtır. */
  uygula() {
    for (const [ad, ag] of this.aglar) {
      ag.visible = !this.gizli.has(ad);
      const isaret = this.isaret.get(ad);
      ag.material = isaret
        ? this.malzeme[isaret]
        : this.hayalet
          ? this.malzeme.hayalet
          : this.secili.has(ad)
            ? this.malzeme.secili
            : this.uzerinde.has(ad)
              ? this.malzeme.uzerinde
              : this.secilebilir.has(ad)
                ? this.malzeme.normal
                : this.malzeme.baglam;
    }
    this.sahne.ciz();
  }

  /**
   * Ekrandaki noktanın altındaki seçilebilir ağın adını verir. Önde seçilemeyen
   * bir ağ varsa arkadaki seçilmez.
   * @param {number} x @param {number} y
   * @returns {string | null}
   */
  isinla(x, y) {
    const gorunen = [...this.aglar.values()].filter((a) => a.visible);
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

  /** @param {Iterable<string>} aglar */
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
   * @param {Map<string, 'dogru' | 'yanlis'>} isaret
   * @param {boolean} [hayalet]
   */
  isaretle(isaret, hayalet = false) {
    this.isaret = isaret;
    this.hayalet = hayalet;
    this.uygula();
  }

  /** Verilen ağların hepsi gizli mi. @param {Iterable<string>} aglar */
  hepsiGizli(aglar) {
    const liste = [...aglar];
    return liste.length > 0 && liste.every((a) => this.gizli.has(a));
  }

  /** Görünen ağların adları. @returns {string[]} */
  gorunenler() {
    return [...this.aglar.keys()].filter((a) => !this.gizli.has(a));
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

  /** Gizleme geçmişini siler (quiz başlarken). */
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
}
