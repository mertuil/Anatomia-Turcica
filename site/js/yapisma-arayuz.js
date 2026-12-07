// @ts-check
// Kas yapışma alanlarının sahnedeki çizimi (belgeler/KARARLAR.md, 154-157).
//
// Veri (veri/yapisma.json) ve model (modeller/yapisma-<düzey>.glb) ilk açılışta inmez;
// alan gösterecek bir yapı (kas, kemik, bağ) ilk seçildiğinde bir kez indirilir. Alanlar
// seçilebilir yapı değildir: görünümün (gorunum.js) ağlarına katılmaz, tıklanmaz,
// quizde sorulmaz.
//
// Çizim: alanlar sahnenin üst geçişinde çizilir (sahne.js, ustGecis). Sahne her şeyi
// çizdikten sonra derinliği siler, yalnız kemiklerin derinliğini yazar ve alanları çizer.
// Böylece alan, üstündeki kasın içinden görünür; kemiğin arkasında kalan alan görünmez.
// İki ayrıntı düzeyinin alan dosyası aynıdır (dışa aktarımda sadeleştirilmez; doğrulayıcı
// aynı olduklarını denetler); bu yüzden düzey değişince alanlar yeniden indirilmez.
import * as THREE from 'three';
import { modelCoz, modelIndir } from './model.js';
import { UST_KATMAN } from './sahne.js';
import { jsonIndir } from './veri.js';

/**
 * @typedef {import('./yapisma.js').YapismaAlani} YapismaAlani
 * @typedef {import('./yapisma.js').YapismaDosyasi} YapismaDosyasi
 * @typedef {import('./yapisma.js').AlanTuru} AlanTuru
 * @typedef {import('./sahne.js').Sahne} Sahne
 */

/**
 * Alan türlerinin renkleri. Karttaki renk örnekleri css/ana.css içindeki --renk-origo,
 * --renk-insersiyo, --renk-tutunma ve --renk-belirsiz ile aynıdır.
 * @type {Readonly<Record<AlanTuru, number>>}
 */
export const ALAN_RENGI = Object.freeze({ origo: 0xd8432f, insersiyo: 0x2f6fd8, tutunma: 0x23927a, belirsiz: 0x7c8591 });

/** @returns {Record<AlanTuru, THREE.MeshStandardMaterial>} */
function malzemeler() {
  // Alanlar birbirini örtmez (derinlik yazmaz); kemiğin derinliğine göre sınanır.
  const ortak = {
    roughness: 0.55, metalness: 0, side: THREE.DoubleSide, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
  };
  const yap = (/** @type {number} */ renk) => new THREE.MeshStandardMaterial({ ...ortak, color: renk, emissive: renk, emissiveIntensity: 0.3 });
  return { origo: yap(ALAN_RENGI.origo), insersiyo: yap(ALAN_RENGI.insersiyo), tutunma: yap(ALAN_RENGI.tutunma), belirsiz: yap(ALAN_RENGI.belirsiz) };
}

/**
 * Modeldeki alan ağlarını toplar. Ağın adı, dışa aktarımda düğüme yazılan ek bilgiden
 * ("alan") okunur; sıkıştırma aracı ağı adlı düğümün altına koyduğu için yukarı çıkılır.
 * @param {THREE.Object3D} kok
 * @returns {Map<string, THREE.Mesh>}
 */
export function alanlariTopla(kok) {
  /** @type {Map<string, THREE.Mesh>} */
  const aglar = new Map();
  kok.traverse((/** @type {THREE.Object3D} */ nesne) => {
    const ag = /** @type {THREE.Mesh} */ (nesne);
    if (!ag.isMesh) return;
    /** @type {THREE.Object3D | null} */
    let dugum = ag;
    while (dugum && typeof dugum.userData?.alan !== 'string') dugum = dugum.parent;
    if (dugum) aglar.set(dugum.userData.alan, ag);
  });
  return aglar;
}

export class YapismaGorunumu {
  /** @param {Sahne} sahne */
  constructor(sahne) {
    this.sahne = sahne;
    this.malzeme = malzemeler();
    /** @type {Map<string, THREE.Mesh>} */
    this.aglar = new Map();
    /** @type {Promise<YapismaDosyasi> | null} */
    this.yukleme = null;
    /** Gösterilmek istenen alanlar (model gelince uygulanır) @type {YapismaAlani[]} */
    this.istenen = [];
  }

  /**
   * Veriyi ve modeli bir kez indirir; model sahneye eklenir. Yükleme başarısız olursa
   * sonraki çağrı yeniden dener.
   * @param {string} veriAdresi
   * @param {string} modelAdresi
   * @returns {Promise<YapismaDosyasi>}
   */
  yukle(veriAdresi, modelAdresi) {
    if (!this.yukleme) {
      const yukleme = (async () => {
        const [dosya, tampon] = await Promise.all([jsonIndir(veriAdresi), modelIndir(modelAdresi)]);
        const kok = await modelCoz(tampon);
        const aglar = alanlariTopla(kok);
        for (const ag of aglar.values()) {
          ag.layers.set(UST_KATMAN);
          ag.visible = false;
          ag.raycast = () => {}; // alanlar tıklanmaz
        }
        this.sahne.sahne.add(kok);
        this.aglar = aglar;
        this.goster(this.istenen);
        return /** @type {YapismaDosyasi} */ (dosya);
      })();
      yukleme.catch(() => {
        if (this.yukleme === yukleme) this.yukleme = null;
      });
      this.yukleme = yukleme;
    }
    return this.yukleme;
  }

  /**
   * Yalnız verilen alanları gösterir; boş liste hepsini gizler.
   * @param {YapismaAlani[]} alanlar
   */
  goster(alanlar) {
    this.istenen = alanlar;
    const gosterilen = new Map(alanlar.map((a) => [a.ag, a]));
    let gorunen = 0;
    for (const [ad, ag] of this.aglar) {
      const a = gosterilen.get(ad);
      ag.visible = Boolean(a);
      if (!a) continue;
      ag.material = this.malzeme[a.tur] ?? this.malzeme.belirsiz;
      gorunen++;
    }
    this.sahne.ustGecisIste('yapisma', gorunen > 0);
  }

  gizle() {
    if (this.istenen.length || this.sahne.ustIsteyenler.has('yapisma')) this.goster([]);
  }
}
