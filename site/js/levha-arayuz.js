// @ts-check
// Levha ekranı (7. faz): 3B modelden sabit bir bakışla çizilen 2B levhalar. Levha, sayfadaki
// modellerden tarayıcıda çizilir (dik izdüşüm; bir renk, bir kimlik geçişi); levha için görüntü
// dosyası inmez (katalogdaki küçük resimler dışında: veri-hatti/levha-resimleri.mjs, 339). Keşfet kipinde yapıların adları levhanın iki yanına yazılır (dar ekranda numarayla),
// dokunulan yapının adı ve kartı gösterilir; Bul ve Adlandır kiplerinde on soruluk tur oynanır.
// Kemik işareti levhasında sorulan öğeler kemiğin üzerindeki işaret noktaları, yapışma levhasında
// kemiğin üzerine boyanan kas yapışma alanlarıdır (veri: isaretler.json, yapisma.json).
// Saf mantık levha.js'tedir.
import * as THREE from 'three';
import { doldur, el, simge } from './dom.js';
import { hataBagHedefi } from './hata-bildir.js';
import { modelAtiflari } from './kaynaklar.js';
import {
  agKimlikleri, bolgeler, cizgileriKoyulastir, diskDamgala, doluHarita, doluKutu, EN_YAKIN, etiketlenecekler, etiketYerlesimi, gorunenAlan,
  gorunurBolge, gorusSinirla, gorusYakinlastir, GRUP_SIRASI, haritaKes, INCE_TURLER, kenarYonleri, kimlikHaritasi, kimlikRengi, komsuSira,
  levhaSorulari, levhaTarafi, numaraYerlesimi, renkGoruntusu, siradakiGizli, sinirPikselleri, sinirUzakligi, solukBirlestir, turGrubu, yakinYapi,
  YONLER,
} from './levha.js';

/**
 * @typedef {import('./levha.js').LevhaAdayi} LevhaAdayi
 * @typedef {import('./levha.js').Bolge} Bolge
 * @typedef {import('./levha.js').LevhaSorusu} LevhaSorusu
 * @typedef {import('./levha.js').LevhaYonu} LevhaYonu
 * @typedef {import('./levha.js').Gorus} Gorus
 * @typedef {'isaret' | 'yapisma'} LevhaTuru
 * @typedef {'kemik' | 'kas' | 'arter' | 'ven' | 'sinir'} LevhaSistemi
 * @typedef {{ id: string, ad: { tr: string, en: string }, sistem: LevhaSistemi[], sahne: string, yon: LevhaYonu, taraf?: 'sag' | 'sol', ekle?: string[],
 *   tur?: LevhaTuru, yalniz?: string[], katmanlar?: string[], yapilar?: string[], gizli?: string[], kadrajDisi?: string[] }} LevhaTanimi
 *   sistem: katalogda listelendiği sistemler (ilki asıl sistemi; 337);
 *   taraf: çift yapıların yalnız bu yanı çizilir (taraf seçilemeyen bölgenin sahnesinde; öbürlerinde taraf sahnenin adresindedir);
 *   ekle: sahnenin bölgesi dışından levhaya eklenen yapılar (baş ve gövde levhalarında boyun yapıları); yalniz verilmişse orada da yazılır;
 *   tur: yoksa yapı levhası; isaret: kemik işaretleri, yapisma: kas yapışma alanları sorulur; yalniz: yalnız bu
 *   yapılar çizilir; katmanlar: yalnız bu alt katmanların ağları çizilir ("dolasim/arter"; sahnenin soluk
 *   bağlamı yine çizilir); yapilar: etiketlenecek ve sorulacak yapılar (yoksa yeterince görünen bütün adaylar); gizli: bu
 *   levhada çizilmeyen yapılar; kadrajDisi: çizilen ama levhanın çerçevesini belirlemeyen yapılar (kenarda kesilirler)
 * @typedef {{ id: string, ad: { tr: string, en: string }, levhalar: LevhaTanimi[] }} LevhaBolumu
 * @typedef {{ surum: number, haklar: string, bolumler: LevhaBolumu[] }} LevhaDosyasi
 * @typedef {'kesfet' | 'gizli' | 'bul' | 'adlandir'} LevhaKipi
 * @typedef {{ levha?: string | null, kip?: LevhaKipi }} Hedef
 * @typedef {'origo' | 'insersiyo'} OgeTuru
 * @typedef {{ ad: string, dil: string, kart: string | null, tur?: OgeTuru, renk?: number, ortuAglari?: any[],
 *   nokta?: { konum: number[], normal: number[], zemin: string[] } }} LevhaOgesi
 *   İşaret ya da yapışma levhasında sorulan öğe. kart: "Kartı aç" bağlantısı; tur ve renk: yapışma alanının türü ve
 *   rengi (0xRRGGBB); ortuAglari: kemiğin üzerine çizilen alan ağları (THREE.Mesh); nokta: işaretin yeri, yüzey
 *   normali ve üzerinde durduğu kemiğin çizilen ağları
 * @typedef {{ aglar: Map<string, any>, soluklar?: Map<string, any>, adaylar: LevhaAdayi[], kadrajDisi: Set<string>, modeller: string[],
 *   ogeler?: LevhaOgesi[] }} LevhaSahnesi
 *   aglar: çizilecek ağlar (ad -> THREE.Mesh); soluklar: sahnede saydam çizilen sistemin ağları (damar ve sinir
 *   sahnesindeki iskelet), levhada öbür ağların arkasında soluk çizilir, dokunulmaz; adaylar: sorulabilir yapılar ve çizilen ağları;
 *   kadrajDisi: çerçeveyi belirlemeyen ağların adları; modeller: çizime giren model dosyaları (atıf için);
 *   ogeler: işaret ve yapışma levhasında yapıların yerine sorulan öğeler (yapılar o zaman etiketlenmez)
 * @typedef {(anahtar: string, d?: Record<string, string | number>) => string} Ceviri
 * @typedef {{ kimlik: number, ad: string, dil: string, kart: string | null, tur: OgeTuru | null, nokta: [number, number] | null,
 *   istenen: boolean, bolge: Bolge | null, gorunur: boolean, ince: boolean, grup: string | null }} LevhaYapisi
 *   kimlik: levha içi kimlik (sırası + 1); tur: yapışma alanının türü; nokta: işaretin levhadaki yeri (piksel);
 *   grup: listedeki tür başlığı (turGrubu; işaret ve yapışma öğelerinde null);
 *   ince: damar ya da sinir (INCE_TURLER): görünürlük eşiği ayrıdır, yanına dokunmak da onu seçer;
 *   istenen: levhanın yapı listesinde (liste yoksa hepsi); gorunur: istenen ve etiketlenecek, sorulacak kadar
 *   görünüyor. Öbür yapılar dokununca adlarıyla tanınır.
 * @typedef {{ ag: any, kimlik: number, renk?: number, ince?: boolean }} CizilenAg
 *   renk varsa ağ bir yapışma alanıdır: bu renkle, altındaki kemiğin önünde çizilir; ince: damar ya da sinir
 *   ağıdır, her yandan INCE_ORANI kadar kalın çizilir
 * @typedef {{ kimlik: number, konum: number[], normal: number[], zemin: Set<number> }} LevhaNoktasi
 * @typedef {{ x: number, y: number, gorunur: boolean }} NoktaYeri
 * @typedef {{ levha: LevhaTanimi, en: number, boy: number, harita: Uint16Array, uzaklik: Uint16Array,
 *   taban: HTMLCanvasElement, goruntu: Uint8ClampedArray, yapilar: LevhaYapisi[], gorunenler: LevhaYapisi[] }} Cizim
 *   goruntu: tabanın pikselleri (seçili yapı öbürleri soluklaşınca bunlardan kesilir); gorunenler: listenin,
 *   numaraların ve gezinmenin sırası (birkaç türlü levhada türlere göre, sonra yukarıdan aşağı)
 */

/** Levha ağlarının çizildiği katman: sahnedeki öbür çizimler (seçim örtüsü, işaretler) levhaya girmez. */
const LEVHA_KATMANI = 29;
/** Çizim tamponunun uzun kenarı (piksel). */
const UZUN_KENAR = 1400;
/** Renk geçişinin kenar yumuşatma örnek sayısı (kimlik geçişinde yumuşatma yoktur). */
const ORNEK = 4;
const SORU_SAYISI = 10;
const SECENEK_SAYISI = 4;
/** Adların levhanın iki yanına yazılabilmesi için en az çerçeve genişliği (CSS pikseli). */
const GENIS_CERCEVE = 640;
/** Dar ekranda bir numaranın kapladığı kutu, kenarında birer piksel payla (piksel; iki haneli numara 24 piksele dek genişler). */
const NUMARA_BOYU = { gen: 26, yuk: 20 };
/** Kadraj dışı yapılardan levhada kalan pay: çerçevenin uzun kenarına oranı. */
const KADRAJ_PAYI = 0.12;
/**
 * Yapışma alanının kameraya doğru kaydırılması (metre). Alan ağı kemiğin yüzeyindedir; hafif
 * modelin sadeleştirilmiş yüzeyi altında kalmasın diye kemiğin biraz önünde çizilir.
 */
const ALAN_KAYMASI = 0.0008;
/**
 * Alanın yüzü (köşe normali, kemikten dışarı bakar) bakış yönüyle bu değerden küçük kosinüs
 * yaparsa o parça çizilmez. Kemiklerin arasındaki zara (membrana interossea) uzanan alanların
 * önünde örten kemik yoktur; arka yüzdeki kasın alanı önden bakışta böyle ayıklanır.
 */
const ALAN_YUZU = -0.15;
/** İşaret noktasının önünde bu kadar (metre) kemik varsa nokta görünmüyor sayılır. */
const ISARET_PAYI = 0.003;
/** Yüzey normali bakış yönüyle bu değerden küçük açı kosinüsü yapan işaret arkaya bakar, görünmez. */
const ISARET_YONU = -0.3;
/** İşaret diskinin yarıçapı: levhanın uzun kenarına oranı. */
const DISK_ORANI = 1 / 40;
/**
 * Soluk bağlamın örtücülüğü (0-1). Damar ve sinir sahnesinde iskelet 3B görünümde de saydamdır;
 * levhada kemikler damarların ve sinirlerin arkasında bu oranda görünür, önlerini örtmez.
 */
const SOLUK_ORTUCULUK = 0.35;
/**
 * İnce yapıların (damar, sinir) levhada her yandan kalınlaştırılması: çizimin uzun kenarına oranı
 * (1400 piksellik çizimde 2 piksel). İnce dallar da görünür ve dokunulabilir olsun diye ağ, yüzey
 * normali boyunca bu kadar şişirilir; yeri ve gidişi değişmez.
 */
const INCE_ORANI = 1 / 700;
/** Boşluğa dokununca bu kadar (CSS pikseli) yakındaki ince yapı seçilir. */
const DOKUNMA_PAYI = 10;
/** Keşfet'te bir yapı seçilince öbürleri bu örtücülükle soluk çizilir (EasyAnat'taki gibi; 337). */
const SECIM_SOLUKLUGU = 0.3;
/** Yakınlaştırma düğmelerinin bir basışı. */
const YAKIN_ADIMI = 1.5;
/** Katalogdaki sistemlerin sırası (EasyAnat'taki gibi sistem, sonra bölge; 337). @type {readonly LevhaSistemi[]} */
const SISTEM_SIRASI = Object.freeze(['kemik', 'kas', 'arter', 'ven', 'sinir']);

/** Vurgu renkleri, 3B görünümdekilerle aynı (gorunum.js). @type {Readonly<Record<string, [number, number, number]>>} */
const VURGU = Object.freeze({
  secili: [255, 192, 97],
  uzerinde: [120, 214, 222],
  dogru: [127, 227, 162],
  yanlis: [255, 143, 134],
});

/**
 * Renk geçişinin malzemesi: köşe rengi (ya da verilen tek renk), önden gelen yumuşak ışık ve
 * tepeden hafif gök ışığı. Sonuç sRGB'ye çevrilerek yazılır (çizim tamponu doğrusal çalışır).
 * `kayma` ağı kameraya doğru bu kadar (metre) yaklaştırır; dik izdüşümde levhadaki yeri değişmez.
 * `genislet` ağı yüzey normali boyunca bu kadar (metre) şişirir: ince yapılar levhada kalın görünür.
 * @param {{ renk?: any, kayma?: number, genislet?: number }} [s] renk: tek renk (THREE.Color, doğrusal)
 */
function renkMalzemesiKur(s = {}) {
  /** @type {Record<string, string>} */
  const tanimlar = {};
  if (s.renk) tanimlar.TEK_RENK = '';
  if (s.kayma) tanimlar.YUZ_SINAMASI = '';
  if (s.genislet) tanimlar.GENISLET = '';
  return new THREE.ShaderMaterial({
    vertexColors: !s.renk,
    side: THREE.DoubleSide,
    defines: tanimlar,
    uniforms: { uRenk: { value: s.renk ?? new THREE.Color(0.8, 0.8, 0.8) }, uKayma: { value: s.kayma ?? 0 }, uGenislet: { value: s.genislet ?? 0 } },
    vertexShader: /* glsl */ `
      uniform vec3 uRenk;
      uniform float uKayma;
      uniform float uGenislet;
      varying vec3 vNormal;
      varying vec3 vKonum;
      varying vec3 vRenk;
      void main() {
        #if defined( TEK_RENK )
          vRenk = uRenk;
        #elif defined( USE_COLOR_ALPHA )
          vRenk = color.rgb;
        #elif defined( USE_COLOR )
          vRenk = color;
        #else
          vRenk = vec3(0.8);
        #endif
        vNormal = normalMatrix * normal;
        vec4 gorus = modelViewMatrix * vec4(position, 1.0);
        #if defined( GENISLET )
          if (length(vNormal) > 1e-4) gorus.xyz += normalize(vNormal) * uGenislet;
        #endif
        vKonum = gorus.xyz;
        #if defined( YUZ_SINAMASI )
          gorus.z += uKayma;
        #endif
        gl_Position = projectionMatrix * gorus;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vKonum;
      varying vec3 vRenk;
      vec3 srgb(vec3 c) {
        c = clamp(c, 0.0, 1.0);
        return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
      }
      void main() {
        #if defined( YUZ_SINAMASI )
          if (length(vNormal) > 1e-4 && normalize(vNormal).z < ${ALAN_YUZU.toFixed(2)}) discard;
        #endif
        vec3 n;
        if (length(vNormal) > 1e-4) {
          n = normalize(vNormal);
          if (!gl_FrontFacing) n = -n;
        } else {
          n = normalize(cross(dFdx(vKonum), dFdy(vKonum)));
          if (n.z < 0.0) n = -n;
        }
        float on = max(dot(n, normalize(vec3(0.3, 0.5, 1.0))), 0.0);
        float gok = 0.5 + 0.5 * n.y;
        vec3 c = vRenk * (0.3 + 0.14 * gok + 0.7 * on);
        gl_FragColor = vec4(srgb(c), 1.0);
      }`,
  });
}

/**
 * Kimlik geçişinin malzemesi; `kayma` ve yüz sınaması (yapışma alanlarında) ve `genislet` (ince
 * yapılarda) renk malzemesindekiyle aynıdır.
 * @param {number} kimlik
 * @param {number} [kayma]
 * @param {number} [genislet]
 */
function kimlikMalzemesi(kimlik, kayma = 0, genislet = 0) {
  const [r, g, b] = kimlikRengi(kimlik);
  if (genislet) {
    return new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { uRenk: { value: new THREE.Vector3(r / 255, g / 255, b / 255) }, uGenislet: { value: genislet } },
      vertexShader: /* glsl */ `
        uniform float uGenislet;
        void main() {
          vec3 n = normalMatrix * normal;
          vec4 gorus = modelViewMatrix * vec4(position, 1.0);
          if (length(n) > 1e-4) gorus.xyz += normalize(n) * uGenislet;
          gl_Position = projectionMatrix * gorus;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uRenk;
        void main() {
          gl_FragColor = vec4(uRenk, 1.0);
        }`,
    });
  }
  if (!kayma) {
    const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false });
    m.color.setRGB(r / 255, g / 255, b / 255, THREE.LinearSRGBColorSpace);
    return m;
  }
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uRenk: { value: new THREE.Vector3(r / 255, g / 255, b / 255) }, uKayma: { value: kayma } },
    vertexShader: /* glsl */ `
      uniform float uKayma;
      varying vec3 vNormal;
      void main() {
        vNormal = normalMatrix * normal;
        vec4 gorus = modelViewMatrix * vec4(position, 1.0);
        gorus.z += uKayma;
        gl_Position = projectionMatrix * gorus;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uRenk;
      varying vec3 vNormal;
      void main() {
        if (length(vNormal) > 1e-4 && normalize(vNormal).z < ${ALAN_YUZU.toFixed(2)}) discard;
        gl_FragColor = vec4(uRenk, 1.0);
      }`,
  });
}

/**
 * Levhanın renk ve kimlik geçişlerini çizer ve okur. Ağların malzemesi, görünürlüğü ve çizim
 * katmanı geçici olarak değişir; sonunda geriYukle() 3B görünümü eski hâline getirir. Yapışma
 * alanı ağlarının (renkli ağlar) eski durumu burada saklanıp geri konur.
 * @param {any} cizici THREE.WebGLRenderer
 * @param {any} sahne THREE.Scene
 * @param {CizilenAg[]} aglar
 * @param {any[]} soluklar soluk bağlam ağları: ayrı bir geçişte çizilip öbür ağların arkasına
 *   konur (SOLUK_ORTUCULUK); kimlik geçişine girmez, çerçeveye katılır
 * @param {LevhaYonu} yon
 * @param {Set<any>} kadrajDisi çerçeveyi belirlemeyen ağlar: çerçeve öbürlerine göre kurulur,
 *   bunlardan KADRAJ_PAYI kadarı kalır (boş kalan kenarlar sonra kesilir)
 * @param {{ konum: number[], normal: number[] }[]} noktalar levhaya izdüşürülecek işaret noktaları
 * @param {() => void} geriYukle
 * @returns {{ en: number, boy: number, renk: Uint8Array, kimlik: Uint8Array, yerler: NoktaYeri[], soluk: boolean }}
 *   yerler: noktaların çizimdeki yeri (piksel, üstten) ve görünüp görünmediği; soluk: renkte soluk bağlam var
 */
function levhaCiz(cizici, sahne, aglar, soluklar, yon, kadrajDisi, noktalar, geriYukle) {
  const y = YONLER[yon];
  const zc = new THREE.Vector3(...y.bakis).normalize();
  const xc = new THREE.Vector3().crossVectors(new THREE.Vector3(...y.ust), zc).normalize();
  const yc = new THREE.Vector3().crossVectors(zc, xc);
  const kemikler = aglar.filter((a) => a.renk === undefined).map((a) => a.ag);
  const alanlar = aglar.filter((a) => a.renk !== undefined);
  // Çerçeve (x, y) kadraj içindeki ağlara göre, derinlik (z) bütün ağlara göre kurulur. Yapışma
  // alanları kemiğin yüzeyinde durduğu için çerçeveye katılmaz.
  // Soluk bağlam da çerçeveye katılır (kadraj dışı yazılmadıysa).
  const cerceve = [...kemikler, ...soluklar];
  const kadrajli = cerceve.some((ag) => !kadrajDisi.has(ag)) && kadrajDisi.size > 0;
  const sinir = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
  const k = new THREE.Vector3();
  for (const ag of [...cerceve, ...alanlar.map((a) => a.ag)]) ag.updateWorldMatrix(true, false);
  for (const ag of cerceve) {
    if (!ag.geometry.boundingBox) ag.geometry.computeBoundingBox();
    const b = ag.geometry.boundingBox;
    const disarida = kadrajli && kadrajDisi.has(ag);
    for (let i = 0; i < 8; i++) {
      k.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(ag.matrixWorld);
      const p = [k.dot(xc), k.dot(yc), k.dot(zc)];
      for (let e = disarida ? 2 : 0; e < 3; e++) {
        sinir[2 * e] = Math.min(sinir[2 * e], p[e]);
        sinir[2 * e + 1] = Math.max(sinir[2 * e + 1], p[e]);
      }
    }
  }
  const [x0, x1, y0, y1, z0, z1] = sinir;
  const pay = (kadrajli ? KADRAJ_PAYI : 0.01) * Math.max(x1 - x0, y1 - y0, 0.01);
  const yariEn = (x1 - x0) / 2 + pay;
  const yariBoy = (y1 - y0) / 2 + pay;
  const uzun = Math.min(UZUN_KENAR, cizici.capabilities.maxTextureSize ?? UZUN_KENAR);
  const olcek = uzun / (2 * Math.max(yariEn, yariBoy));
  const en = Math.max(16, Math.round(2 * yariEn * olcek));
  const boy = Math.max(16, Math.round(2 * yariBoy * olcek));
  const kamera = new THREE.OrthographicCamera(-yariEn, yariEn, yariBoy, -yariBoy, 0.001, z1 - z0 + 0.2);
  kamera.position.copy(xc).multiplyScalar((x0 + x1) / 2).addScaledVector(yc, (y0 + y1) / 2).addScaledVector(zc, z1 + 0.1);
  kamera.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xc, yc, zc));
  kamera.updateProjectionMatrix();
  kamera.updateMatrixWorld(true);
  kamera.layers.set(LEVHA_KATMANI);

  const eskiHedef = cizici.getRenderTarget();
  const eskiRenk = cizici.getClearColor(new THREE.Color());
  const eskiAlfa = cizici.getClearAlpha();
  const eskiKesme = cizici.clippingPlanes;
  const eskiTemizle = cizici.autoClear;
  const eskiAlanlar = alanlar.map(({ ag }) => ({ ag, malzeme: ag.material, gorunur: ag.visible, sira: ag.renderOrder, maske: ag.layers.mask }));
  const renkHedefi = new THREE.WebGLRenderTarget(en, boy, { samples: ORNEK, depthBuffer: true });
  const kimlikHedefi = new THREE.WebGLRenderTarget(en, boy, { depthBuffer: true });
  const solukHedefi = soluklar.length ? new THREE.WebGLRenderTarget(en, boy, { samples: ORNEK, depthBuffer: true }) : null;
  const renkMalzemesi = renkMalzemesiKur();
  // İnce yapıların şişirilmesi (metre): çizimin uzun kenarına göre.
  const genislet = INCE_ORANI * 2 * Math.max(yariEn, yariBoy);
  /** @type {Map<string, any>} */
  const malzemeler = new Map();
  /** @param {string} anahtar @param {() => any} kur */
  const malzeme = (anahtar, kur) => {
    let m = malzemeler.get(anahtar);
    if (!m) malzemeler.set(anahtar, (m = kur()));
    return m;
  };
  try {
    cizici.clippingPlanes = []; // kesit aracının düzlemi levhayı kesmesin
    cizici.autoClear = true;
    cizici.setClearColor(0x000000, 0);
    // Soluk bağlam önce, tek başına çizilir (öbür ağlar henüz levha katmanında değildir); sonra
    // gizlenir ve renk geçişinin arkasına konur. Kimlik geçişinde yoktur: dokunulmaz, sorulmaz.
    /** @type {Uint8Array | null} */
    let soluk = null;
    if (solukHedefi) {
      for (const ag of soluklar) {
        ag.visible = true;
        ag.layers.set(LEVHA_KATMANI);
        ag.material = renkMalzemesi;
      }
      cizici.setRenderTarget(solukHedefi);
      cizici.render(sahne, kamera);
      soluk = new Uint8Array(en * boy * 4);
      cizici.readRenderTargetPixels(solukHedefi, 0, 0, en, boy, soluk);
      for (const ag of soluklar) ag.visible = false;
    }
    for (const { ag, renk, ince } of aglar) {
      if (renk !== undefined) continue;
      ag.visible = true;
      ag.layers.set(LEVHA_KATMANI);
      ag.material = ince ? malzeme('renk:ince', () => renkMalzemesiKur({ genislet })) : renkMalzemesi;
    }
    // Alanlar kemiklerden sonra çizilir (eşit derinlikte önde kalsınlar diye).
    for (const { ag, renk } of alanlar) {
      ag.visible = true;
      ag.layers.set(LEVHA_KATMANI);
      ag.renderOrder = 1;
      ag.material = malzeme(`renk:${renk}`, () => renkMalzemesiKur({ renk: new THREE.Color(renk), kayma: ALAN_KAYMASI }));
    }
    // İşaret noktalarının yeri ve görünürlüğü: yüzü kameraya dönük mü, önünde kemik var mı.
    const sx = en / (2 * yariEn);
    const sy = boy / (2 * yariBoy);
    const ox = (x0 + x1) / 2;
    const oy = (y0 + y1) / 2;
    const isin = new THREE.Raycaster();
    const geri = zc.clone().negate();
    const p = new THREE.Vector3();
    const n = new THREE.Vector3();
    /** @type {NoktaYeri[]} */
    const yerler = noktalar.map((nokta) => {
      p.fromArray(nokta.konum);
      const yer = { x: (p.dot(xc) - ox + yariEn) * sx, y: (yariBoy - (p.dot(yc) - oy)) * sy, gorunur: true };
      n.fromArray(nokta.normal);
      if (n.lengthSq() > 0 && n.normalize().dot(zc) < ISARET_YONU) {
        yer.gorunur = false;
        return yer;
      }
      const uzaklik = z1 + 0.05 - p.dot(zc);
      if (uzaklik <= 0) return yer;
      isin.set(p.clone().addScaledVector(zc, uzaklik), geri);
      isin.far = uzaklik + 0.01;
      /** @type {any[]} */
      const kesisimler = [];
      for (const ag of kemikler) THREE.Mesh.prototype.raycast.call(ag, isin, kesisimler);
      for (const kesisim of kesisimler) if (kesisim.distance < uzaklik - ISARET_PAYI) yer.gorunur = false;
      return yer;
    });
    cizici.setRenderTarget(renkHedefi);
    cizici.render(sahne, kamera);
    const renk = new Uint8Array(en * boy * 4);
    cizici.readRenderTargetPixels(renkHedefi, 0, 0, en, boy, renk);
    if (soluk) solukBirlestir(renk, soluk, SOLUK_ORTUCULUK);
    for (const { ag, kimlik, renk: alanRengi, ince } of aglar) {
      const alan = alanRengi !== undefined;
      ag.material = malzeme(`kimlik:${kimlik}:${alan ? 1 : 0}:${ince ? 1 : 0}`, () => kimlikMalzemesi(kimlik, alan ? ALAN_KAYMASI : 0, ince ? genislet : 0));
    }
    cizici.setRenderTarget(kimlikHedefi);
    cizici.render(sahne, kamera);
    const kimlik = new Uint8Array(en * boy * 4);
    cizici.readRenderTargetPixels(kimlikHedefi, 0, 0, en, boy, kimlik);
    return { en, boy, renk, kimlik, yerler, soluk: soluk !== null };
  } finally {
    cizici.setRenderTarget(eskiHedef);
    cizici.setClearColor(eskiRenk, eskiAlfa);
    cizici.clippingPlanes = eskiKesme;
    cizici.autoClear = eskiTemizle;
    renkHedefi.dispose();
    kimlikHedefi.dispose();
    solukHedefi?.dispose();
    renkMalzemesi.dispose();
    for (const m of malzemeler.values()) m.dispose();
    for (const e of eskiAlanlar) {
      e.ag.material = e.malzeme;
      e.ag.visible = e.gorunur;
      e.ag.renderOrder = e.sira;
      e.ag.layers.mask = e.maske;
    }
    geriYukle();
  }
}

/**
 * Okunan geçişlerden levhayı kurar: boş kenarları keser, yapıların çevre çizgisini koyulaştırır,
 * yapıların bölgelerini ve etiket çapalarını bulur. İşaret noktalarının çevresine disk basılır
 * (çevre çizgisinden sonra: diskler levhada çizgiyle görünmez) ve çapaları noktanın kendisidir.
 * @param {LevhaTanimi} levha
 * @param {{ en: number, boy: number, renk: Uint8Array, kimlik: Uint8Array, yerler: NoktaYeri[], soluk: boolean }} ham
 * @param {LevhaYapisi[]} yapilar
 * @param {LevhaNoktasi[]} noktalar ham.yerler ile aynı sırada
 * @returns {Cizim | null}
 */
function cizimKur(levha, ham, yapilar, noktalar) {
  const tam = kimlikHaritasi(ham.kimlik, ham.en, ham.boy);
  // Soluk bağlam varsa levha onunla birlikte kesilir (kemiklerin uçları yapılardan dışarı taşar).
  const kutu = doluKutu(ham.soluk ? doluHarita(ham.renk, ham.en, ham.boy) : tam, ham.en, ham.boy, Math.round(Math.max(ham.en, ham.boy) * 0.012));
  if (!kutu) return null;
  const en = kutu[2] - kutu[0] + 1;
  const boy = kutu[3] - kutu[1] + 1;
  const harita = haritaKes(tam, ham.en, kutu);
  const goruntu = renkGoruntusu(ham.renk, ham.en, ham.boy, kutu);
  cizgileriKoyulastir(goruntu, sinirPikselleri(harita, en, boy), 0.62);
  // Eşik uzun kenara göredir: levha telefonda küçülse de dokunulabilecek kadar büyük yapılar.
  // Yapışma alanları yapılardan küçüktür; eşikleri daha düşüktür.
  const uzun = Math.max(en, boy);
  const esik = { enAzPiksel: Math.round((uzun / 50) ** 2), enAzDerinlik: Math.max(3, Math.round(uzun / 230)) };
  const alanEsigi = { enAzPiksel: Math.round((uzun / 75) ** 2), enAzDerinlik: Math.max(2, Math.round(uzun / 320)) };
  // İnce yapılar (damar, sinir) şişirilse de dardır: yeterince uzun görünmeleri (1400 piksellik
  // levhada 6 piksel genişlikte yaklaşık 40 piksel) ve iki piksel içeride bir noktaları olması
  // yeter; dokunmak için yanlarına dokunmak da sayılır (DOKUNMA_PAYI). Kısa dallar da böylece
  // sorulabilir; hangilerinin sorulacağını levhanın listesi seçer.
  const inceEsik = { enAzPiksel: Math.round((uzun / 90) ** 2), enAzDerinlik: 2 };
  const yaricap = Math.max(6, Math.round(uzun * DISK_ORANI));
  /** @type {{ kimlik: number, x: number, y: number, zemin: Set<number> }[]} */
  const diskler = [];
  noktalar.forEach((n, i) => {
    const yer = ham.yerler[i];
    const x = yer.x - kutu[0];
    const y = yer.y - kutu[1];
    if (!yer.gorunur || x < 0 || y < 0 || x >= en || y >= boy) return;
    const yapi = yapilar[n.kimlik - 1];
    if (yapi) yapi.nokta = [x, y];
    diskler.push({ kimlik: n.kimlik, x, y, zemin: n.zemin });
  });
  diskDamgala(harita, en, boy, diskler, yaricap);
  const uzaklik = sinirUzakligi(harita, en, boy);
  const bolgeDizini = bolgeler(harita, uzaklik, en, boy);
  const enAzDisk = 0.2 * Math.PI * yaricap * yaricap;
  for (const y of yapilar) {
    const b = bolgeDizini.get(y.kimlik) ?? null;
    y.bolge = b;
    if (y.nokta) {
      if (b) b.capa = [Math.min(en - 1, Math.floor(y.nokta[0])), Math.min(boy - 1, Math.floor(y.nokta[1]))];
      y.gorunur = y.istenen && Boolean(b && b.piksel >= enAzDisk);
    } else y.gorunur = y.istenen && Boolean(b && gorunurBolge(b, y.tur ? alanEsigi : y.ince ? inceEsik : esik));
  }
  const taban = /** @type {HTMLCanvasElement} */ (document.createElement('canvas'));
  taban.width = en;
  taban.height = boy;
  /** @type {CanvasRenderingContext2D} */ (taban.getContext('2d')).putImageData(new ImageData(goruntu, en, boy), 0, 0);
  const capa = (/** @type {LevhaYapisi} */ y) => /** @type {Bolge} */ (y.bolge).capa;
  // Birkaç türü birlikte gösteren levhada (arter ve sinir) liste türlere göre başlıklanır: sıra
  // önce türe, sonra yukarıdan aşağı yere göredir; numaralar da bu sırayı izler.
  const gorunur = yapilar.filter((y) => y.gorunur);
  const grupSirasi = (/** @type {LevhaYapisi} */ y) => GRUP_SIRASI.indexOf(y.grup ?? 'diger');
  const karisik = new Set(gorunur.map((y) => y.grup ?? 'diger')).size > 1;
  const gorunenler = gorunur.sort((a, b) => (karisik ? grupSirasi(a) - grupSirasi(b) : 0) || capa(a)[1] - capa(b)[1] || capa(a)[0] - capa(b)[0]);
  return { levha, en, boy, harita, uzaklik, taban, goruntu, yapilar, gorunenler };
}

/**
 * @param {{ kap: HTMLElement, m: Ceviri, dosya: LevhaDosyasi, dil: 'tr' | 'en',
 *   cizici: any, sahne: any, geriYukle: () => void,
 *   sahneHazirla: (sahne: string, secenek: { gizli: string[], kadrajDisi: string[], yalniz: string[], katmanlar: string[], taraf: 'sag' | 'sol' | null, ekle: string[],
 *     tur: LevhaTuru | null }) => Promise<LevhaSahnesi | null>,
 *   ad: (yapi: string) => { metin: string, dil: string } | null,
 *   kartAdresi: (yapi: string) => string,
 *   resimAdresi?: (levha: string) => string,
 *   depoOku: (anahtar: string, varsayilan: any) => any, depoYaz: (anahtar: string, deger: any) => void,
 *   adresDegisti: (h: { levha: string, kip: LevhaKipi }) => void,
 *   hata?: { metin: string, ipucu: string, adres: (c: { ad: string, oge: string | null }) => string | null } }} g
 *   resimAdresi: katalogdaki küçük resmin adresi (339; verilmezse katalog resimsizdir)
 *   hata: "Hata bildir" bağlantısı
 *   (metni, ipucu ve o anki çizim ile seçili öğeye göre adresi; hata-bildir.js)
 */
export function levhaEkraniKur(g) {
  const { kap, m, dosya } = g;
  const levhalar = dosya.bolumler.flatMap((b) => b.levhalar);
  const dilde = (/** @type {{ tr: string, en: string }} */ x) => x[g.dil] ?? x.tr;
  /** Katalogdaki sistemler: sabit sırayla, yalnız çizimi olanlar. */
  const sistemler = SISTEM_SIRASI.filter((s) => levhalar.some((l) => l.sistem?.includes(s)));
  const dar = window.matchMedia('(max-width: 759px)');
  const azHareket = window.matchMedia('(prefers-reduced-motion: reduce)');

  let levha = levhalar[0];
  /** @type {LevhaKipi} */
  let kip = 'kesfet';
  /** @type {Cizim | null} */
  let cizim = null;
  /** Hazırlanan levhanın belirteci: sonradan biten eski hazırlık sonucunu yazmasın. */
  let belirtec = 0;
  /** @type {number | null} */
  let secili = null;
  /** @type {number | null} */
  let uzerinde = null;
  /** Keşfet'te adlar gösterilsin mi; telefonda da ilk açılışta açıktır (337). */
  let etiketlerAcik = true;
  /** Gizli adlar kipinde adı açılan yapılar, açılma sırası (geri almak için) ve halkayla gösterilen yapı. */
  let acilan = /** @type {Set<number>} */ (new Set());
  /** @type {number[]} */
  let acilmaSirasi = [];
  /** @type {number | null} */
  let ok = null;
  /** @type {LevhaSorusu[]} */
  let sorular = [];
  let soruNo = 0;
  let dogruSayisi = 0;
  /** Verilen yanıt: dokunulan ya da seçilen yapının kimliği; 0 geçildi; null yanıt yok. @type {number | null} */
  let yanit = null;
  /** Yakınlık ve görünen alanın ortası (çizim pikseli); her çizimde bütün çizimle başlar. @type {Gorus} */
  let gorus = { z: 1, x: 0, y: 0 };
  /**
   * Son yerleşim: görüntünün çerçevedeki yeri ve boyu (CSS pikseli), görünen alan (çizim pikseli) ve
   * bir çizim pikselinin CSS pikseli karşılığı.
   */
  let yer = { sol: 0, en: 1, boy: 1, ox: 1, oy: 1, alan: { x: 0, y: 0, en: 1, boy: 1 } };
  /** Son yerleşimde liste numaralı mıydı (dar çerçeve); değişince yan sütun yeniden çizilir. */
  let sonNumarali = false;
  /** Katalogda açık sistem (levhanın asıl sistemi; düğmeyle başkası seçilebilir). @type {LevhaSistemi | null} */
  let katalogSistemi = null;

  const tuval = /** @type {HTMLCanvasElement} */ (el('canvas', { sinif: 'levhaTuval', role: 'img', 'aria-label': m('baslik') }));
  const ortu = /** @type {HTMLCanvasElement} */ (document.createElement('canvas'));
  /** @type {ImageData | null} */
  let ortuVerisi = null;
  /** Seçili yapının çizimden kesilmiş görüntüsü: öbürleri soluklaşınca üstüne tam renkle konur. */
  const kesik = /** @type {HTMLCanvasElement} */ (document.createElement('canvas'));
  /** @type {number | null} */
  let kesikKimligi = null;
  const svgAdi = 'http://www.w3.org/2000/svg';
  const cizgiler = document.createElementNS(svgAdi, 'svg');
  cizgiler.classList.add('levhaCizgiler');
  cizgiler.setAttribute('aria-hidden', 'true');
  const etiketler = el('div', { sinif: 'levhaEtiketler' });
  const balon = el('div', { sinif: 'levhaBalon', hidden: true });
  const cerceve = el('div', { sinif: 'levhaCerceve' }, tuval, cizgiler, etiketler, balon);
  // Kenarların yönleri (EasyAnat'taki gibi; 337): üst şeridin ortasında yukarısı, alt şeritte
  // görüntünün iki köşesinin altında solu ve sağı.
  const yonUst = el('span', { sinif: 'levhaYon' });
  const yonSol = el('span', { sinif: 'levhaYon sol' });
  const yonSag = el('span', { sinif: 'levhaYon sag' });
  /** @param {Parameters<typeof simge>[0]} ad simge @param {string} baslik @param {() => void} tikla */
  const yuvarlak = (ad, baslik, tikla) => /** @type {HTMLButtonElement} */ (el('button', {
    type: 'button', sinif: 'levhaYakinDugme', title: baslik, 'aria-label': baslik, onclick: tikla,
  }, simge(ad)));
  const uzakDugmesi = yuvarlak('eksi', m('uzaklastir'), () => yakinlik(1 / YAKIN_ADIMI));
  const yakinDugmesi = yuvarlak('arti', m('yakinlastir'), () => yakinlik(YAKIN_ADIMI));
  const sifirDugmesi = yuvarlak('on', m('gorusSifirla'), () => {
    gorus = { z: 1, x: 0, y: 0 };
    planla();
  });
  const ustSerit = el('div', { sinif: 'levhaSerit ust' }, el('span'), yonUst,
    el('div', { sinif: 'levhaYakin', role: 'group', 'aria-label': m('yakinlik') }, uzakDugmesi, yakinDugmesi, sifirDugmesi));
  const altSerit = el('div', { sinif: 'levhaSerit alt' }, yonSol, yonSag);
  const yan = el('div', { sinif: 'levhaYan' });
  const durum = el('div', { sinif: 'levhaDurum', role: 'status' });
  const lejant = el('ul', { sinif: 'levhaLejant', hidden: true });
  const govde = el('div', { sinif: 'levhaGovde', hidden: true }, ustSerit, cerceve, altSerit, lejant);
  // EasyAnat'taki üç sütun (313): solda katalog (sistemler, bölgeler ve çizimler), ortada başlık ve
  // çerçeveli çizim, sağda kipler ve yapılar. Dar düzende alt alta gelir; kaynak yazısı en alta iner.
  const katalog = el('aside', { sinif: 'levhaKatalog' });
  const bas = el('header', { sinif: 'levhaBas' });
  const kaynak = el('footer', { sinif: 'levhaKaynak soluk kucuk' });
  const hataBag = g.hata
    ? /** @type {HTMLAnchorElement} */ (el('a', { sinif: 'levhaHata', title: g.hata.ipucu }, simge('hata'), el('span', {}, g.hata.metin)))
    : null;
  const altSatir = el('div', { sinif: 'levhaAltSatir' }, hataBag);
  const sahneKutu = el('div', { sinif: 'levhaSahne' }, durum, govde);
  const orta = el('div', { sinif: 'levhaOrta' }, bas, sahneKutu, altSatir, kaynak);
  const kipKabi = el('div', { sinif: 'levhaKipler', role: 'group', 'aria-label': m('kip') });
  const sag = el('aside', { sinif: 'levhaSag' }, kipKabi, yan);
  const makale = el('article', { sinif: 'levhaIc' }, katalog, orta, sag);
  /** Katalogdaki küçük resimler: katalog her yeniden kurulduğunda aynı öğe kullanılır, resim yeniden inmez. @type {Map<string, HTMLElement>} */
  const kalemResimleri = new Map();
  /**
   * Çizimin küçük resmi (EasyAnat'taki gibi her çizimin solunda; 339). Resim adı taşımaz: adı
   * yanındaki yazıdır (alt boş). İnmezse gizlenir, kalem yalnız yazıyla kalır.
   * @param {LevhaTanimi} l
   */
  const kalemResmi = (l) => {
    if (!g.resimAdresi) return null;
    let resim = kalemResimleri.get(l.id);
    if (!resim) {
      resim = el('img', {
        sinif: 'levhaKalemResim', src: g.resimAdresi(l.id), alt: '', width: '48', height: '48', loading: 'lazy', decoding: 'async',
        onerror: (/** @type {Event} */ e) => { /** @type {HTMLElement} */ (e.currentTarget).hidden = true; },
      });
      kalemResimleri.set(l.id, resim);
    }
    return resim;
  };
  /** Levhanın adı iki parça: konu ve bakış ("Üst ekstremite kemikleri" / "önden"). @param {LevhaTanimi} l */
  const adParcalari = (l) => {
    const ad = dilde(l.ad);
    const i = ad.indexOf(', ');
    return i < 0 ? [ad, ''] : [ad.slice(0, i), ad.slice(i + 2)];
  };

  /**
   * Levhanın altındaki kaynak satırı: çizime giren modellerin atıfları ve lisansı (LISANSLAR.md, 3. bölüm).
   * Ticari olmayan lisanslı model levhaya çizilmediği için lisans tektir.
   * @param {string[]} modeller
   */
  function kaynakCiz(modeller) {
    const atiflar = modelAtiflari(modeller);
    doldur(kaynak,
      el('p', {}, m('kaynak', { lisans: 'CC BY-SA 4.0' })),
      el('ul', { sinif: 'levhaAtiflar' }, ...atiflar.map((a) => el('li', { lang: 'en' }, a))),
      levha.tur ? el('p', {}, m(`kaynak.${levha.tur}`, { lisans: 'CC BY-SA 4.0' })) : null,
      el('p', {}, `${m('kaynakAyrinti')} `, el('a', { href: '#/kaynaklar' }, m('kaynakBag')), '.'));
  }

  /** Levhanın türüne göre metin: işaret ve yapışma levhasında "yapı" yerine işaret ya da alan. @param {string} anahtar @param {Record<string, string | number>} [d] */
  const mt = (anahtar, d) => m(levha.tur ? `${anahtar}.${levha.tur}` : anahtar, d);
  /** Öğenin tam adı: yapışma alanında türüyle ("M. biceps brachii (insersiyo)"). @param {LevhaYapisi} y */
  const tamAd = (y) => (y.tur ? `${y.ad} (${m(y.tur)})` : y.ad);
  /** Adın öğeleri: ad kendi dilinde, alanın türü arayüz dilinde. @param {LevhaYapisi} y */
  const adOgeleri = (y) => [el('span', { sinif: 'terim', lang: y.dil }, y.ad), y.tur ? el('span', { sinif: 'levhaTur' }, ` (${m(y.tur)})`) : null];

  /** Yapışma levhasında alan renklerinin açıklaması. */
  function lejantCiz() {
    const turler = /** @type {OgeTuru[]} */ (['origo', 'insersiyo']).filter((t) => cizim?.gorunenler.some((y) => y.tur === t));
    lejant.hidden = !turler.length;
    doldur(lejant, ...turler.map((t) => el('li', {}, el('span', { sinif: `renk ${t}`, 'aria-hidden': 'true' }), m(`lejant.${t}`))));
  }

  /** @param {string | null} metin */
  function durumYaz(metin) {
    doldur(durum, metin ? el('p', {}, metin) : null);
  }

  const bildir = () => g.adresDegisti({ levha: levha.id, kip });
  const enIyiAnahtari = () => `levhaQuiz:${levha.id}:${kip}`;
  /** @param {number} kimlik */
  const yapi = (kimlik) => (cizim && kimlik > 0 ? cizim.yapilar[kimlik - 1] ?? null : null);
  /** Gizli adlar kipinin sırası: listedeki sıra. */
  const gizliSira = () => (cizim ? cizim.gorunenler.map((y) => y.kimlik) : []);
  /** Çizimde vurgulanan ana yapı: Keşfet'te seçili, Gizli adlar'da halkayla gösterilen. */
  const vurgulu = () => (kip === 'kesfet' ? secili : kip === 'gizli' ? ok : null);

  // ---------------------------------------------------------------------------------------
  // Hazırlık: sahne, modeller, çizim
  // ---------------------------------------------------------------------------------------

  async function hazirla() {
    const l = levha;
    const b = ++belirtec;
    cizim = null;
    secili = null;
    uzerinde = null;
    ortuVerisi = null;
    kesikKimligi = null;
    gorus = { z: 1, x: 0, y: 0 };
    govde.hidden = true;
    doldur(kaynak);
    doldur(lejant);
    doldur(yan);
    durumYaz(m('modelIniyor'));
    try {
      const s = await g.sahneHazirla(l.sahne, {
        gizli: l.gizli ?? [], kadrajDisi: l.kadrajDisi ?? [], yalniz: l.yalniz ?? [], katmanlar: l.katmanlar ?? [], taraf: l.taraf ?? null, ekle: l.ekle ?? [], tur: l.tur ?? null,
      });
      if (b !== belirtec) return;
      if (!s) throw new Error(`${l.id}: sahne kurulamadı (${l.sahne})`);
      durumYaz(m('ciziliyor'));
      // Durum yazısı ekrana çıksın diye çizim bir sonraki kareden sonraya bırakılır. Arka plandaki
      // sekmede kare çizilmez; o zaman kısa bir süre sonra başlanır.
      await new Promise((tamam) => {
        requestAnimationFrame(() => setTimeout(tamam, 0));
        setTimeout(tamam, 150);
      });
      if (b !== belirtec) return;
      const kadrajDisi = new Set([...s.kadrajDisi].map((ad) => s.aglar.get(ad) ?? s.soluklar?.get(ad)).filter(Boolean));
      /** @type {CizilenAg[]} */
      let aglar;
      /** @type {LevhaYapisi[]} */
      let yapilar;
      /** @type {LevhaNoktasi[]} */
      const noktalar = [];
      if (s.ogeler) {
        // İşaret ve yapışma levhası: öğeler 1'den başlar, kemiklerin ağları onlardan sonra gelen
        // kimlikleri alır (çizilir, öğelerin zeminidir, adları gösterilmez).
        const ogeler = s.ogeler;
        const agKimligi = new Map([...s.aglar.keys()].map((ad, j) => [ad, ogeler.length + 1 + j]));
        aglar = [...s.aglar].map(([ad, ag]) => ({ ag, kimlik: /** @type {number} */ (agKimligi.get(ad)) }));
        yapilar = ogeler.map((o, i) => {
          for (const ag of o.ortuAglari ?? []) aglar.push({ ag, kimlik: i + 1, renk: o.renk ?? 0x808080 });
          if (o.nokta) {
            const zemin = new Set(o.nokta.zemin.map((ad) => agKimligi.get(ad) ?? 0).filter((k) => k > 0));
            noktalar.push({ kimlik: i + 1, konum: o.nokta.konum, normal: o.nokta.normal, zemin });
          }
          return { kimlik: i + 1, ad: o.ad, dil: o.dil, kart: o.kart, tur: o.tur ?? null, nokta: null, istenen: true, bolge: null, gorunur: false, ince: false, grup: null };
        });
      } else {
        // Bütün adaylar dokununca tanınır; levhanın listesi yalnız etiketlenenleri ve sorulanları sınırlar.
        const liste = l.yapilar ? new Set(l.yapilar) : null;
        const etiketli = etiketlenecekler(s.adaylar, liste);
        const kimlikler = agKimlikleri([...s.aglar.keys()], etiketli);
        const inceAglar = new Set(s.adaylar.filter((a) => INCE_TURLER.has(a.tur)).flatMap((a) => a.aglar));
        aglar = [...kimlikler].map(([ad, kimlik]) => ({ ag: s.aglar.get(ad), kimlik, ince: inceAglar.has(ad) }));
        yapilar = etiketli.map((a, i) => {
          const ad = g.ad(a.kimlik);
          return {
            kimlik: i + 1, ad: ad?.metin ?? a.kimlik, dil: ad?.dil ?? 'la', kart: g.kartAdresi(a.kimlik), tur: null, nokta: null,
            istenen: !liste || liste.has(a.kimlik), bolge: null, gorunur: false, ince: INCE_TURLER.has(a.tur), grup: turGrubu(a.tur),
          };
        });
      }
      const ham = levhaCiz(g.cizici, g.sahne, aglar, [...(s.soluklar?.values() ?? [])], l.yon, kadrajDisi, noktalar, g.geriYukle);
      const c = cizimKur(l, ham, yapilar, noktalar);
      if (!c) throw new Error(`${l.id}: levhada çizilen yapı yok`);
      cizim = c;
      kaynakCiz(s.modeller);
      lejantCiz();
      durumYaz(null);
      govde.hidden = false;
      if (kip === 'bul' || kip === 'adlandir') turHazirla();
      if (kip === 'gizli') gizliHazirla();
      ciz();
    } catch (hata) {
      if (b !== belirtec) return;
      console.error(hata);
      durumYaz(m('cizilemedi'));
    }
  }

  // ---------------------------------------------------------------------------------------
  // Çizim
  // ---------------------------------------------------------------------------------------

  /** Vurgulanan yapılar: kimlik -> renk. @returns {Map<number, [number, number, number]>} */
  function vurgular() {
    /** @type {Map<number, [number, number, number]>} */
    const v = new Map();
    if (kip === 'kesfet' || kip === 'gizli') {
      const ana = vurgulu();
      if (uzerinde !== null && uzerinde !== ana) v.set(uzerinde, VURGU.uzerinde);
      if (ana !== null) v.set(ana, VURGU.secili);
      return v;
    }
    const s = sorular[soruNo];
    if (!s) return v;
    if (yanit === null) {
      if (kip === 'adlandir') v.set(s.dogru, VURGU.secili);
      return v;
    }
    // Yanıttan sonra doğru yapı yeşil; yanlış dokunulan ya da seçilen yapı kırmızı (yerini öğretir).
    if (yanit > 0 && yanit !== s.dogru) v.set(yanit, VURGU.yanlis);
    v.set(s.dogru, VURGU.dogru);
    return v;
  }

  /** Vurgu katmanını kurar: yapının içi yarı saydam, çevresi kalın ve dolu. */
  function ortuKur() {
    if (!cizim) return;
    const { en, boy, harita, uzaklik } = cizim;
    if (ortu.width !== en || ortu.height !== boy || !ortuVerisi) {
      ortu.width = en;
      ortu.height = boy;
      ortuVerisi = new ImageData(en, boy);
    }
    const d = ortuVerisi.data;
    d.fill(0);
    const kalinlik = 3 * Math.max(2, Math.round(Math.max(en, boy) / 450));
    for (const [kimlik, [r, gr, b]] of vurgular()) {
      const k = yapi(kimlik)?.bolge?.kutu;
      if (!k) continue;
      for (let py = k[1]; py <= k[3]; py++) {
        for (let px = k[0]; px <= k[2]; px++) {
          const i = py * en + px;
          if (harita[i] !== kimlik) continue;
          const j = i * 4;
          d[j] = r;
          d[j + 1] = gr;
          d[j + 2] = b;
          d[j + 3] = uzaklik[i] <= kalinlik ? 255 : 115;
        }
      }
    }
    /** @type {CanvasRenderingContext2D} */ (ortu.getContext('2d')).putImageData(ortuVerisi, 0, 0);
  }

  /**
   * Seçili yapının pikselleri çizimden kesilir (yalnız kutusu taranır). Öbürleri soluk çizilince bu
   * kesik tam renkle üstüne konur.
   * @param {number} kimlik
   */
  function kesikKur(kimlik) {
    if (!cizim || kesikKimligi === kimlik) return;
    kesikKimligi = kimlik;
    const { en, boy, harita, goruntu } = cizim;
    if (kesik.width !== en || kesik.height !== boy) {
      kesik.width = en;
      kesik.height = boy;
    }
    const c = /** @type {CanvasRenderingContext2D} */ (kesik.getContext('2d'));
    c.clearRect(0, 0, en, boy);
    const k = yapi(kimlik)?.bolge?.kutu;
    if (!k) return;
    const ke = k[2] - k[0] + 1;
    const kb = k[3] - k[1] + 1;
    const veri = new ImageData(ke, kb);
    for (let py = k[1]; py <= k[3]; py++) {
      for (let px = k[0]; px <= k[2]; px++) {
        const i = py * en + px;
        if (harita[i] !== kimlik) continue;
        const s = i * 4;
        const j = ((py - k[1]) * ke + (px - k[0])) * 4;
        veri.data[j] = goruntu[s];
        veri.data[j + 1] = goruntu[s + 1];
        veri.data[j + 2] = goruntu[s + 2];
        veri.data[j + 3] = goruntu[s + 3];
      }
    }
    c.putImageData(veri, k[0], k[1]);
  }

  function tuvalCiz() {
    if (!cizim) return;
    const c = /** @type {CanvasRenderingContext2D} */ (tuval.getContext('2d'));
    const { alan } = yer;
    c.clearRect(0, 0, tuval.width, tuval.height);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    // Keşfet'te seçilince öbür yapılar soluklaşır (yapı levhasında; işaret ve yapışma levhasında
    // tek kemik çizildiği için soluklaşmaz).
    const soluk = kip === 'kesfet' && secili !== null && !levha.tur;
    c.globalAlpha = soluk ? SECIM_SOLUKLUGU : 1;
    c.drawImage(cizim.taban, alan.x, alan.y, alan.en, alan.boy, 0, 0, tuval.width, tuval.height);
    c.globalAlpha = 1;
    if (soluk && secili !== null) {
      kesikKur(secili);
      c.drawImage(kesik, alan.x, alan.y, alan.en, alan.boy, 0, 0, tuval.width, tuval.height);
    }
    ortuKur();
    c.drawImage(ortu, alan.x, alan.y, alan.en, alan.boy, 0, 0, tuval.width, tuval.height);
  }

  /** Adlar levhada gösteriliyor mu: Keşfet'te Adlar düğmesine göre, Gizli adlar'da her zaman (bulanık). */
  const adlarAcik = () => kip === 'gizli' || (kip === 'kesfet' && etiketlerAcik);

  /** Görüntüyü çerçeveye yerleştirir; adları ya da numaraları ve çizgilerini yazar. */
  function yerlestir() {
    if (!cizim) return;
    const c = cizim;
    const alanEn = Math.max(160, cerceve.clientWidth);
    const acik = adlarAcik();
    const yanda = acik && alanEn >= GENIS_CERCEVE;
    const yanPay = yanda ? Math.min(250, Math.max(150, Math.round(alanEn * 0.24))) : 0;
    const etiketBoy = yanda ? Math.min(580, Math.ceil((c.gorunenler.length / 2) * 22)) : 0;
    const enYuksek = Math.max(yanda ? Math.max(320, etiketBoy) : 320, window.innerHeight - 300);
    const sigdir = Math.min((alanEn - 2 * yanPay) / c.en, enYuksek / c.boy);
    const gEn = Math.max(1, Math.round(c.en * sigdir));
    const gBoy = Math.max(1, Math.round(c.boy * sigdir));
    const sol = Math.round((alanEn - gEn) / 2);
    gorus = gorusSinirla(gorus, c.en, c.boy);
    const alan = gorunenAlan(gorus, c.en, c.boy);
    const ox = gEn / alan.en;
    const oy = gBoy / alan.boy;
    yer = { sol, en: gEn, boy: gBoy, ox, oy, alan };
    cerceve.style.height = `${gBoy}px`;
    tuval.style.left = `${sol}px`;
    tuval.style.width = `${gEn}px`;
    tuval.style.height = `${gBoy}px`;
    // Yakınken tek parmak çizimi kaydırır; bütün çizimde sayfa kayar, iki parmak yine yakınlaştırır.
    tuval.style.touchAction = gorus.z > 1 ? 'none' : 'pan-y';
    tuval.classList.toggle('yakin', gorus.z > 1);
    // Keşfet'te seçim varken öbür adlar da soluklaşır.
    cerceve.classList.toggle('secimli', kip === 'kesfet' && secili !== null);
    uzakDugmesi.disabled = gorus.z <= 1;
    sifirDugmesi.disabled = gorus.z <= 1;
    yakinDugmesi.disabled = gorus.z >= EN_YAKIN;
    const oran = Math.min(window.devicePixelRatio || 1, 2);
    const tEn = Math.max(1, Math.round(gEn * oran));
    const tBoy = Math.max(1, Math.round(gBoy * oran));
    if (tuval.width !== tEn || tuval.height !== tBoy) {
      tuval.width = tEn;
      tuval.height = tBoy;
    }
    tuvalCiz();
    const minPay = (yonSol.offsetWidth || 76) + (yonSag.offsetWidth || 76) + 16;
    const fazla = gEn < minPay ? Math.ceil((minPay - gEn) / 2) : 0;
    yonSol.style.left = `${Math.max(0, sol - fazla)}px`;
    yonSag.style.right = `${Math.max(0, alanEn - sol - gEn - fazla)}px`;
    cizgiler.setAttribute('width', String(alanEn));
    cizgiler.setAttribute('height', String(gBoy));
    cizgiler.setAttribute('viewBox', `0 0 ${alanEn} ${gBoy}`);
    cizgiler.replaceChildren();
    doldur(etiketler);
    const ana = vurgulu();
    /** Yapının çapasının çerçevedeki yeri (CSS pikseli). @param {LevhaYapisi} y */
    const capa = (y) => {
      const k = /** @type {Bolge} */ (y.bolge).capa;
      return /** @type {[number, number]} */ ([sol + (k[0] + 0.5 - alan.x) * ox, (k[1] + 0.5 - alan.y) * oy]);
    };
    /** Çapası görünen alanda mı (yakınken öbürlerinin adı ve çizgisi yazılmaz). @param {[number, number]} p */
    const icinde = (p) => p[0] >= sol - 1 && p[0] <= sol + gEn + 1 && p[1] >= -1 && p[1] <= gBoy + 1;
    const gorunenler = c.gorunenler.filter((y) => icinde(capa(y)));
    /** @param {LevhaYapisi} y @param {number} x1 @param {number} y1 @param {number} x2 @param {number} y2 */
    const cizgi = (y, x1, y1, x2, y2) => {
      const ogeler = [];
      if (x2 !== x1 || y2 !== y1) {
        const l = document.createElementNS(svgAdi, 'line');
        l.setAttribute('x1', x1.toFixed(1));
        l.setAttribute('y1', y1.toFixed(1));
        l.setAttribute('x2', x2.toFixed(1));
        l.setAttribute('y2', y2.toFixed(1));
        ogeler.push(l);
      }
      if (!y.nokta) {
        const n = document.createElementNS(svgAdi, 'circle');
        n.setAttribute('cx', x1.toFixed(1));
        n.setAttribute('cy', y1.toFixed(1));
        n.setAttribute('r', '2.4');
        ogeler.push(n);
      }
      const kume = document.createElementNS(svgAdi, 'g');
      if (y.kimlik === ana) kume.classList.add('secili');
      kume.append(...ogeler);
      cizgiler.append(kume);
    };
    /**
     * Ad kutusu ya da numara. Gizli adlar kipinde açılmamış adın yazısı bulanıktır; adı ipucunda ve
     * erişilebilir adında da yazmaz.
     * @param {LevhaYapisi} y @param {'levhaAd' | 'levhaNumara'} tur @param {string} stil @param {string | number} metin
     */
    const etiket = (y, tur, stil, metin) => {
      const ad = tur === 'levhaAd';
      const gizliOge = kip === 'gizli' && !acilan.has(y.kimlik);
      const gizliAd = ad && gizliOge;
      const sinif = [tur, y.tur ? `alan ${y.tur}` : '', y.kimlik === ana ? 'secili' : '', gizliAd ? 'gizli' : ''].filter(Boolean).join(' ');
      // Adın dili ve yazı tipi içteki yazıdadır: bulanık ad açılınca kutusu aynı boyda kalır.
      return el('button', {
        type: 'button', sinif, style: stil, title: gizliOge ? null : tamAd(y),
        'aria-label': gizliOge ? (ad ? m('gizliAd') : `${metin}, ${m('gizliAd')}`) : null,
        'aria-pressed': kip === 'kesfet' ? String(y.kimlik === ana) : null,
        onclick: () => etiketeBas(y.kimlik),
        onpointerenter: () => uzerindeYap(y.kimlik),
        onpointerleave: () => uzerindeYap(null),
      }, el('span', { sinif: ad ? 'levhaAdMetin terim' : 'levhaAdMetin', lang: ad ? y.dil : null, 'aria-hidden': gizliAd ? 'true' : null }, String(metin)));
    };

    // Sorulan ya da halkayla gösterilen yapı küçük olabilir: çapasına halka konur.
    const halkali = kip === 'adlandir' && yanit === null ? sorular[soruNo]?.dogru ?? null : kip === 'gizli' ? ok : null;
    const halkaYapisi = halkali !== null ? yapi(halkali) : null;
    if (halkaYapisi?.bolge) {
      const [ax, ay] = capa(halkaYapisi);
      if (icinde([ax, ay])) etiketler.append(el('span', { sinif: 'levhaHalka', style: `left:${ax.toFixed(1)}px;top:${ay.toFixed(1)}px` }));
    }
    if (acik && yanda) {
      // Sütuna sığmayan ad kesilmez, satır satır iner. Adlar önce yerleştirilmeden yazılıp
      // ölçülür; birden çok satıra inenlere komşularıyla arasında pay bırakılır (etiketYerlesimi).
      const sutun = Math.max(40, Math.min(sol - 14, alanEn - sol - gEn - 14));
      /** @type {Map<number, HTMLElement>} */
      const adlar = new Map();
      for (const y of gorunenler) {
        const d = etiket(y, 'levhaAd', `max-width:${sutun}px;visibility:hidden`, y.ad);
        etiketler.append(d);
        adlar.set(y.kimlik, d);
      }
      const ilk = adlar.values().next().value;
      let tek = 21;
      if (ilk) {
        const st = getComputedStyle(ilk);
        tek = (parseFloat(st.lineHeight) || 15) + (parseFloat(st.paddingTop) || 0) + (parseFloat(st.paddingBottom) || 0)
          + (parseFloat(st.borderTopWidth) || 0) + (parseFloat(st.borderBottomWidth) || 0);
      }
      const ogeler = gorunenler.map((y) => ({
        kimlik: y.kimlik, capa: capa(y), ek: Math.max(0, (adlar.get(y.kimlik)?.offsetHeight ?? tek) - tek),
      }));
      // Birkaç satıra inen adın kutusu en uzun satırı kadar daralır (kutu yazıyı sarar).
      /** @type {Map<number, number>} */
      const daralt = new Map();
      for (const o of ogeler) {
        const d = adlar.get(o.kimlik);
        const metin = d?.firstElementChild;
        if (!d || !metin || o.ek < 1) continue;
        const st = getComputedStyle(d);
        const pay = (parseFloat(st.paddingLeft) || 0) + (parseFloat(st.paddingRight) || 0) + (parseFloat(st.borderLeftWidth) || 0) + (parseFloat(st.borderRightWidth) || 0);
        daralt.set(o.kimlik, Math.ceil(metin.getBoundingClientRect().width + pay) + 1);
      }
      const yerler = etiketYerlesimi(ogeler, { orta: sol + gEn / 2, ust: tek / 2 + 2, alt: gBoy - tek / 2 - 2, aralik: tek + 3 });
      for (const y of gorunenler) {
        const d = /** @type {HTMLElement} */ (adlar.get(y.kimlik));
        const p = yerler.get(y.kimlik);
        if (!p) {
          d.remove();
          continue;
        }
        const [ax, ay] = capa(y);
        const uc = p.yan === 'sol' ? sol - 6 : sol + gEn + 6;
        cizgi(y, ax, ay, uc, p.y);
        d.classList.add(p.yan);
        const en = daralt.get(y.kimlik);
        d.style.cssText = (p.yan === 'sol'
          ? `right:${(alanEn - uc + 2).toFixed(1)}px;top:${p.y.toFixed(1)}px;max-width:${sutun}px`
          : `left:${(uc + 2).toFixed(1)}px;top:${p.y.toFixed(1)}px;max-width:${sutun}px`) + (en ? `;width:${Math.min(en, sutun)}px` : '');
      }
    } else if (acik) {
      // Sık duran yapıların numaraları üst üste binmesin: çakışanlar itilir, yerinden kayan numaraya
      // çapasından kısa bir çizgi çekilir. Yerleşim levhanın kendi koordinatlarında yapılır.
      // Numara listedeki sıradır; yakınken de değişmez.
      const capalar = gorunenler.map(capa);
      const yerler = numaraYerlesimi(capalar.map(([x, y]) => [x - sol, y]), { ...NUMARA_BOYU, en: gEn, boy: gBoy })
        .map(([x, y]) => [x + sol, y]);
      gorunenler.forEach((y, i) => {
        const [ax, ay] = capalar[i];
        const [nx, ny] = yerler[i];
        if (Math.hypot(nx - ax, ny - ay) > 3) cizgi(y, ax, ay, nx, ny);
        etiketler.append(etiket(y, 'levhaNumara', `left:${nx.toFixed(1)}px;top:${ny.toFixed(1)}px`, c.gorunenler.indexOf(y) + 1));
      });
    }
    // İşaret noktaları her kipte görünür: Bul kipinde dokunulacak yerlerdir. Çizgilerin üstünde kalırlar.
    for (const y of gorunenler) {
      if (!y.nokta) continue;
      const [ax, ay] = capa(y);
      const n = document.createElementNS(svgAdi, 'circle');
      n.setAttribute('cx', ax.toFixed(1));
      n.setAttribute('cy', ay.toFixed(1));
      n.setAttribute('r', '3.6');
      n.classList.add('levhaNokta');
      if (y.kimlik === ana) n.classList.add('secili');
      cizgiler.append(n);
    }
    const numarali = acik && !yanda;
    if (numarali !== sonNumarali) {
      sonNumarali = numarali;
      queueMicrotask(yanCiz);
    }
  }

  /** Ekrandaki noktanın çizimdeki yeri (çizim pikseli). @param {number} cx @param {number} cy @returns {[number, number]} */
  function cizimNoktasi(cx, cy) {
    const r = tuval.getBoundingClientRect();
    const { alan } = yer;
    return [alan.x + ((cx - r.left) / Math.max(1, r.width)) * alan.en, alan.y + ((cy - r.top) / Math.max(1, r.height)) * alan.boy];
  }

  /** Olayın altındaki yapının levha içi kimliği; etiketli bir yapı yoksa null. @param {MouseEvent} olay */
  function altindaki(olay) {
    if (!cizim) return null;
    const r = tuval.getBoundingClientRect();
    const [fx, fy] = cizimNoktasi(olay.clientX, olay.clientY);
    const x = Math.floor(fx);
    const y = Math.floor(fy);
    if (x < 0 || y < 0 || x >= cizim.en || y >= cizim.boy) return null;
    const k = cizim.harita[y * cizim.en + x];
    if (k > 0) return k <= cizim.yapilar.length ? k : null;
    // Boşluğa (ya da soluk bağlama) dokunuldu: yakındaki ince yapı (damar, sinir) seçilir.
    const c = cizim;
    const pay = Math.max(1, Math.round((DOKUNMA_PAYI * yer.alan.en) / Math.max(1, r.width)));
    return yakinYapi(c.harita, c.en, c.boy, x, y, pay, (kk) => kk <= c.yapilar.length && c.yapilar[kk - 1].ince);
  }

  /** @param {number | null} kimlik */
  function uzerindeYap(kimlik) {
    if ((kip !== 'kesfet' && kip !== 'gizli') || kimlik === uzerinde) return;
    uzerinde = kimlik;
    tuvalCiz();
  }

  /**
   * @param {number | null} kimlik
   * @param {{ goster?: boolean, kaydir?: boolean }} [s] goster: yakınken yapı görünen alanın dışındaysa
   *   ona gidilir; kaydir: dar düzende sayfa çizimin altındaki seçili kutusuna kayar (dokunuşta)
   */
  function sec(kimlik, s = {}) {
    secili = kimlik;
    if (kimlik !== null && s.goster) gorunurYap(kimlik);
    yerlestir();
    yanCiz();
    if (kimlik !== null && s.kaydir && dar.matches) {
      yan.querySelector('.levhaSecili')?.scrollIntoView({ block: 'nearest', behavior: azHareket.matches ? 'auto' : 'smooth' });
    }
  }

  /** Yakınken yapının çapası görünen alanın dışındaysa görüş ona taşınır. @param {number} kimlik */
  function gorunurYap(kimlik) {
    const k = yapi(kimlik)?.bolge?.capa;
    if (!cizim || !k || gorus.z <= 1) return;
    const a = gorunenAlan(gorusSinirla(gorus, cizim.en, cizim.boy), cizim.en, cizim.boy);
    if (k[0] >= a.x && k[0] <= a.x + a.en && k[1] >= a.y && k[1] <= a.y + a.boy) return;
    gorus = gorusSinirla({ z: gorus.z, x: k[0], y: k[1] }, cizim.en, cizim.boy);
  }

  /** Keşfet'te listedeki sıraya göre bir sonraki ya da önceki yapı seçilir (ok tuşları, ‹ ›). @param {number} adim */
  function gez(adim) {
    if (!cizim) return;
    const sira = cizim.gorunenler;
    const i = secili === null ? -1 : sira.findIndex((y) => y.kimlik === secili);
    const j = komsuSira(sira.length, i, adim);
    if (j >= 0) sec(sira[j].kimlik, { goster: true });
  }

  /** Addaki ya da numaradaki düğmeye basıldı. @param {number} kimlik */
  function etiketeBas(kimlik) {
    if (kip === 'gizli') ac(kimlik);
    else sec(kimlik === secili ? null : kimlik, { kaydir: true });
  }

  // ---------------------------------------------------------------------------------------
  // Gizli adlar (EasyAnat'taki "Hidden names"; 337)
  // ---------------------------------------------------------------------------------------

  function gizliHazirla() {
    acilan = new Set();
    acilmaSirasi = [];
    ok = siradakiGizli(gizliSira(), acilan, null, 1);
  }

  /** Yapının adını açar; halka onun üstündeyse sıradaki açılmamış yapıya geçer. @param {number} kimlik */
  function ac(kimlik) {
    if (!cizim || acilan.has(kimlik) || !cizim.gorunenler.some((y) => y.kimlik === kimlik)) return;
    acilan.add(kimlik);
    acilmaSirasi.push(kimlik);
    if (ok === kimlik || ok === null) ok = siradakiGizli(gizliSira(), acilan, kimlik, 1);
    if (ok !== null) gorunurYap(ok);
    yerlestir();
    yanCiz();
  }

  /** Son açılan adı yeniden gizler; halka ona döner. */
  function geriAl() {
    const k = acilmaSirasi.pop();
    if (k === undefined) return;
    acilan.delete(k);
    ok = k;
    gorunurYap(k);
    yerlestir();
    yanCiz();
  }

  function hepsiniAc() {
    for (const k of gizliSira()) {
      if (acilan.has(k)) continue;
      acilan.add(k);
      acilmaSirasi.push(k);
    }
    ok = null;
    yerlestir();
    yanCiz();
  }

  /** Halkayı sıradaki ya da önceki açılmamış yapıya taşır. @param {number} adim */
  function okGez(adim) {
    const k = siradakiGizli(gizliSira(), acilan, ok, adim);
    if (k === null || k === ok) return;
    ok = k;
    gorunurYap(k);
    yerlestir();
    yanCiz();
  }

  // ---------------------------------------------------------------------------------------
  // Yakınlaştırma ve kaydırma (EasyAnat'taki gibi düğmeler, tekerlek, sürükleme; telefonda iki parmak)
  // ---------------------------------------------------------------------------------------

  let planli = false;
  /** Yerleşim bir sonraki karede yenilenir (tekerlek ve sürükleme sık gelir). */
  function planla() {
    if (planli) return;
    planli = true;
    const yap = () => {
      if (!planli) return;
      planli = false;
      yerlestir();
    };
    requestAnimationFrame(yap);
    setTimeout(yap, 60);
  }

  /** Düğmeyle yakınlaştırma: görünen alanın ortası yerinde kalır. @param {number} carpan */
  function yakinlik(carpan) {
    if (!cizim) return;
    gorus = gorusYakinlastir(gorus, carpan, [gorus.x, gorus.y], cizim.en, cizim.boy);
    planla();
  }

  /** Çizime değen işaretçiler (fare, parmak). @type {Map<number, { x: number, y: number }>} */
  const degenler = new Map();
  /** @type {{ x: number, y: number, gorus: Gorus, oynadi: boolean } | null} */
  let surukleme = null;
  /** @type {{ uzaklik: number, nokta: [number, number], ekran: [number, number], gorus: Gorus } | null} */
  let tutam = null;
  /** Bu ana dek gelen tıklama yok sayılır: sürükleme ya da iki parmakla yakınlaştırma yeni bitti. */
  let tiklamaSiniri = 0;

  function tutamBaslat() {
    const [a, b] = [...degenler.values()];
    const ekran = /** @type {[number, number]} */ ([(a.x + b.x) / 2, (a.y + b.y) / 2]);
    tutam = { uzaklik: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), nokta: cizimNoktasi(ekran[0], ekran[1]), ekran, gorus: { ...gorus } };
  }

  tuval.addEventListener('pointerdown', (olay) => {
    if (!cizim || (olay.pointerType === 'mouse' && olay.button !== 0)) return;
    degenler.set(olay.pointerId, { x: olay.clientX, y: olay.clientY });
    if (degenler.size === 1) surukleme = { x: olay.clientX, y: olay.clientY, gorus: { ...gorus }, oynadi: false };
    else if (degenler.size === 2) {
      surukleme = null;
      tutamBaslat();
    }
  });
  tuval.addEventListener('pointermove', (olay) => {
    const p = degenler.get(olay.pointerId);
    if (p && cizim) {
      p.x = olay.clientX;
      p.y = olay.clientY;
      if (tutam && degenler.size >= 2) {
        const [a, b] = [...degenler.values()];
        const uzaklik = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
        const yeni = gorusYakinlastir(tutam.gorus, uzaklik / tutam.uzaklik, tutam.nokta, cizim.en, cizim.boy);
        // İki parmağın ortası kayınca çizim de onunla kayar.
        const o = yer.en / (cizim.en / yeni.z);
        gorus = gorusSinirla({ z: yeni.z, x: yeni.x - ((a.x + b.x) / 2 - tutam.ekran[0]) / o, y: yeni.y - ((a.y + b.y) / 2 - tutam.ekran[1]) / o }, cizim.en, cizim.boy);
        planla();
        return;
      }
      if (surukleme) {
        const dx = olay.clientX - surukleme.x;
        const dy = olay.clientY - surukleme.y;
        if (!surukleme.oynadi && Math.hypot(dx, dy) < 4) return;
        surukleme.oynadi = true;
        if (surukleme.gorus.z > 1) {
          if (!tuval.hasPointerCapture(olay.pointerId)) tuval.setPointerCapture(olay.pointerId);
          tuval.classList.add('suruklen');
          balon.hidden = true;
          const o = yer.en / (cizim.en / surukleme.gorus.z);
          gorus = gorusSinirla({ z: surukleme.gorus.z, x: surukleme.gorus.x - dx / o, y: surukleme.gorus.y - dy / o }, cizim.en, cizim.boy);
          planla();
          return;
        }
      }
    }
    // Fareyle üzerine gelinen yapının adı balonda (yalnız Keşfet'te; Gizli adlar'da ad açılmaz).
    if (olay.pointerType !== 'mouse' || (kip !== 'kesfet' && kip !== 'gizli') || (surukleme?.oynadi && gorus.z > 1)) {
      balon.hidden = true;
      return;
    }
    const k = altindaki(olay);
    uzerindeYap(k);
    const y = k ? yapi(k) : null;
    if (!y || kip !== 'kesfet') {
      balon.hidden = true;
      return;
    }
    const r = cerceve.getBoundingClientRect();
    balon.textContent = tamAd(y);
    balon.setAttribute('lang', y.dil);
    balon.hidden = false;
    const w = balon.offsetWidth || 120;
    const h = balon.offsetHeight || 28;
    balon.style.left = `${Math.max(8, Math.min(Math.max(8, r.width - w - 8), olay.clientX - r.left + 12))}px`;
    balon.style.top = `${Math.max(8, Math.min(Math.max(8, r.height - h - 8), olay.clientY - r.top + 12))}px`;
  });
  /** @param {PointerEvent} olay */
  const birak = (olay) => {
    if (!degenler.has(olay.pointerId)) return;
    if (tutam || (surukleme?.oynadi && surukleme.gorus.z > 1)) tiklamaSiniri = performance.now() + 350;
    degenler.delete(olay.pointerId);
    tuval.classList.remove('suruklen');
    if (degenler.size < 2) tutam = null;
    if (degenler.size === 1) {
      // İki parmaktan biri kalktı: kalan parmak kaydırmayı sürdürür.
      const [p] = degenler.values();
      surukleme = { x: p.x, y: p.y, gorus: { ...gorus }, oynadi: true };
    } else if (!degenler.size) surukleme = null;
  };
  tuval.addEventListener('pointerup', birak);
  tuval.addEventListener('pointercancel', birak);
  tuval.addEventListener('pointerleave', () => {
    balon.hidden = true;
    uzerindeYap(null);
  });
  tuval.addEventListener('wheel', (olay) => {
    if (!cizim) return;
    const birim = olay.deltaMode === 1 ? 16 : olay.deltaMode === 2 ? 400 : 1;
    const dy = olay.deltaY * birim;
    // En uzaktayken aşağı tekerlek sayfayı kaydırır.
    if (gorus.z <= 1 && dy >= 0) return;
    olay.preventDefault();
    gorus = gorusYakinlastir(gorus, Math.exp(-dy * (olay.ctrlKey ? 0.01 : 0.0025)), cizimNoktasi(olay.clientX, olay.clientY), cizim.en, cizim.boy);
    planla();
  }, { passive: false });
  tuval.addEventListener('click', (olay) => {
    if (performance.now() < tiklamaSiniri) return;
    const k = altindaki(olay);
    if (kip === 'kesfet') {
      sec(k === secili ? null : k, { kaydir: true });
      return;
    }
    if (kip === 'gizli') {
      if (k !== null) ac(k);
      return;
    }
    if (kip !== 'bul' || yanit !== null || k === null) return;
    yanitla(k);
  });
  // Çerçevenin boş yerine (çizimin yanına) tıklamak da seçimi kaldırır (EasyAnat'taki gibi).
  sahneKutu.addEventListener('click', (olay) => {
    const h = olay.target;
    if (!(h instanceof Element) || h === tuval || h.closest('button, a, input, select, label')) return;
    if (kip === 'kesfet' && secili !== null) sec(null);
  });
  // Klavye (ekran açıkken, yazı alanında değilken): ← → yapılar arasında gezer, Esc seçimi kaldırır;
  // Gizli adlar'da Boşluk adı açar, Geri silme son açılanı kapatır.
  document.addEventListener('keydown', (olay) => {
    if (!makale.isConnected || !cizim || olay.defaultPrevented || olay.ctrlKey || olay.metaKey || olay.altKey) return;
    const hedef = olay.target instanceof Element ? olay.target : null;
    if (hedef?.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (olay.key === 'Escape') {
      if (kip === 'kesfet' && secili !== null) {
        olay.preventDefault();
        sec(null);
      }
      return;
    }
    if (olay.key === 'ArrowRight' || olay.key === 'ArrowLeft') {
      if (kip !== 'kesfet' && kip !== 'gizli') return;
      olay.preventDefault();
      const adim = olay.key === 'ArrowRight' ? 1 : -1;
      if (kip === 'kesfet') gez(adim);
      else okGez(adim);
      return;
    }
    if (kip !== 'gizli') return;
    if (olay.key === ' ' && !hedef?.closest('button, a')) {
      olay.preventDefault();
      if (ok !== null) ac(ok);
    } else if (olay.key === 'Backspace') {
      olay.preventDefault();
      geriAl();
    }
  });
  new ResizeObserver(() => {
    if (cizim && !govde.hidden) yerlestir();
  }).observe(cerceve);

  // "Hata bildir": adresi tıklanmadan hemen önce o anki çizime ve seçili öğeye göre kurulur.
  if (hataBag && g.hata) {
    const hata = g.hata;
    const guncelle = () => {
      const o = kip === 'kesfet' && secili !== null ? yapi(secili) : null;
      const adres = hata.adres({ ad: dilde(levha.ad), oge: o ? tamAd(o) : null });
      hataBag.hidden = !adres;
      if (!adres) return;
      hataBag.href = adres;
      const { target, rel } = hataBagHedefi(adres);
      if (target) hataBag.target = target;
      else hataBag.removeAttribute('target');
      if (rel) hataBag.rel = rel;
      else hataBag.removeAttribute('rel');
    };
    for (const olay of ['pointerdown', 'focus', 'click']) hataBag.addEventListener(olay, guncelle);
    guncelle();
  }

  // ---------------------------------------------------------------------------------------
  // Üst bölüm ve yan sütun
  // ---------------------------------------------------------------------------------------

  function ustCiz() {
    const acikSistem = katalogSistemi ?? levha.sistem?.[0] ?? sistemler[0];
    // EasyAnat'taki gibi önce sistem, sonra bölge (337): bölgeler başlıktır, altında o sistemin çizimleri.
    const bolgeler = dosya.bolumler.map((b) => ({ b, ls: b.levhalar.filter((l) => l.sistem?.includes(acikSistem)) })).filter((x) => x.ls.length);
    doldur(katalog,
      el('h1', {}, m('baslik')),
      el('p', { sinif: 'soluk' }, m('giris')),
      el('p', { sinif: 'levhaUstYazi' }, m('sistem')),
      el('div', { sinif: 'levhaBolumler', role: 'group', 'aria-label': m('sistem') },
        ...sistemler.map((s) => el('button', {
          type: 'button', 'aria-pressed': String(s === acikSistem),
          onclick: () => { katalogSistemi = s; ustCiz(); },
        }, m(`grup.${s}`)))),
      el('ul', { sinif: 'levhaListesi', 'aria-label': m('levha') },
        ...bolgeler.flatMap(({ b, ls }) => [
          el('li', { sinif: 'levhaListeBaslik' }, dilde(b.ad)),
          ...ls.map((l) => {
            const [konu, bakis] = adParcalari(l);
            return el('li', {}, el('button', {
              type: 'button', sinif: l === levha ? 'levhaKalem secili' : 'levhaKalem', 'aria-current': l === levha ? 'true' : null,
              'aria-label': dilde(l.ad),
              onclick: () => levhaSec(l.id),
            }, kalemResmi(l), el('span', { sinif: 'levhaKalemMetin' },
              el('span', { sinif: 'levhaKalemAd' }, konu), bakis ? el('span', { sinif: 'levhaKalemAlt' }, bakis) : null)));
          }),
        ])));
    // Seçili levha listede görünür kalsın; yalnız liste kaydırılır, sayfa yerinde kalır.
    const liste = katalog.querySelector('.levhaListesi');
    const secik = katalog.querySelector('.levhaKalem.secili')?.parentElement;
    if (liste instanceof HTMLElement && secik instanceof HTMLElement) {
      requestAnimationFrame(() => {
        const l = liste.getBoundingClientRect();
        const k = secik.getBoundingClientRect();
        if (k.top < l.top || k.bottom > l.bottom) liste.scrollTop += k.top - l.top - 8;
        if (k.left < l.left || k.right > l.right) liste.scrollLeft += k.left - l.left - 8;
      });
    }

    // Başlığın altında bakış ve tek tarafı çizilen levhada taraf ("önden · sağ taraf").
    const [konu, bakis] = adParcalari(levha);
    const taraf = levhaTarafi(levha);
    const alt = [bakis, taraf ? m(`taraf.${taraf}`) : ''].filter(Boolean).join(' · ');
    const adlarDugmesi = kip === 'kesfet' && cizim
      ? el('button', {
        type: 'button', sinif: 'levhaAdlar', 'aria-pressed': String(adlarAcik()),
        onclick: () => { etiketlerAcik = !adlarAcik(); yerlestir(); ustCiz(); yanCiz(); },
      }, m('adlar'))
      : null;
    tuval.setAttribute('aria-label', dilde(levha.ad));
    doldur(bas, el('div', {}, el('h2', {}, konu), alt ? el('p', { sinif: 'soluk' }, alt) : null), adlarDugmesi);

    const yonler = kenarYonleri(levha.yon, taraf);
    yonUst.textContent = m(`yon.${yonler.ust}`);
    yonSol.textContent = m(`yon.${yonler.sol}`);
    yonSag.textContent = m(`yon.${yonler.sag}`);

    doldur(kipKabi, ...(/** @type {LevhaKipi[]} */ (['kesfet', 'gizli', 'adlandir', 'bul'])).map((k) => el('button', {
      type: 'button', 'aria-pressed': String(kip === k), onclick: () => kipSec(k),
    }, m(k))));
  }

  function yanCiz() {
    if (!cizim) {
      doldur(yan);
      return;
    }
    if (kip === 'kesfet') kesfetCiz();
    else if (kip === 'gizli') gizliCiz();
    else quizCiz();
  }

  /**
   * Yapı listesi: dar ekranda numaralı (numaralar çizimdekilerle aynı), birkaç türlü levhada tür
   * başlıklarıyla. Gizli adlar kipinde açılmamış adlar bulanıktır; satıra basmak adı açar.
   */
  function listeBolumu() {
    const c = /** @type {Cizim} */ (cizim);
    const numarali = adlarAcik() && cerceve.clientWidth < GENIS_CERCEVE;
    const ana = vurgulu();
    /** @param {LevhaYapisi} x */
    const satir = (x) => {
      const no = c.gorunenler.indexOf(x) + 1;
      const gizliAd = kip === 'gizli' && !acilan.has(x.kimlik);
      return el('li', {}, el('button', {
        type: 'button', sinif: `levhaSatir${x.kimlik === ana ? ' secili' : ''}${gizliAd ? ' gizli' : ''}`,
        'aria-label': gizliAd ? (numarali ? `${no}. ${m('gizliAd')}` : m('gizliAd')) : null,
        'aria-pressed': kip === 'kesfet' ? String(x.kimlik === ana) : null,
        onclick: () => (kip === 'gizli' ? ac(x.kimlik) : sec(x.kimlik === secili ? null : x.kimlik, { goster: true })),
        onpointerenter: () => uzerindeYap(x.kimlik),
        onpointerleave: () => uzerindeYap(null),
      }, numarali ? el('span', { sinif: 'levhaSatirNo' }, String(no)) : null,
      x.tur ? el('span', { sinif: `renk ${x.tur}`, 'aria-hidden': 'true' }) : null,
      el('span', { sinif: 'levhaSatirAd' }, ...adOgeleri(x))));
    };
    /** @type {Map<string, LevhaYapisi[]>} */
    const gruplar = new Map();
    for (const y of c.gorunenler) {
      const k = y.grup ?? 'diger';
      gruplar.set(k, [...(gruplar.get(k) ?? []), y]);
    }
    return el('section', { sinif: 'levhaListe' },
      el('h2', {}, mt('yapiSayisi', { n: c.gorunenler.length })),
      el('div', { sinif: 'levhaListeIc' }, ...(gruplar.size > 1
        ? [...gruplar].flatMap(([k, ys]) => [
          el('h3', { sinif: 'levhaGrup' }, el('span', {}, m(`grup.${k}`)), el('span', { sinif: 'levhaGrupSayi' }, String(ys.length))),
          el('ul', {}, ...ys.map(satir))])
        : [el('ul', {}, ...c.gorunenler.map(satir))])));
  }

  function kesfetCiz() {
    if (!cizim) return;
    const y = secili !== null ? yapi(secili) : null;
    const sira = cizim.gorunenler;
    const i = y ? sira.indexOf(y) : -1;
    doldur(yan,
      el('section', { sinif: 'levhaSecili' },
        y
          ? el('div', { sinif: 'levhaSeciliIc' },
            el('h2', {}, mt('secili')),
            el('p', { sinif: 'levhaSeciliAd' }, ...adOgeleri(y)),
            sira.length > 1
              ? el('div', { sinif: 'levhaGezgin' },
                el('button', { type: 'button', sinif: 'levhaGezginDugme', title: m('onceki'), 'aria-label': m('onceki'), onclick: () => gez(-1) }, simge('sol')),
                el('span', { sinif: 'levhaGezginSayi', 'aria-live': 'polite' }, i >= 0 ? m('sira', { i: i + 1, n: sira.length }) : ''),
                el('button', { type: 'button', sinif: 'levhaGezginDugme', title: m('ileri'), 'aria-label': m('ileri'), onclick: () => gez(1) }, simge('sag')))
              : null,
            el('div', { sinif: 'levhaEylem' },
              y.kart ? el('a', { sinif: 'dugme', href: y.kart }, mt('kartAc')) : null,
              el('button', { type: 'button', sinif: 'dugme', onclick: () => sec(null) }, m('secimiKaldir'))))
          : el('div', { sinif: 'levhaYardim' }, el('h2', {}, mt('yardimBaslik')), el('p', {}, mt('secimYok')),
            el('p', { sinif: 'levhaKlavye' }, mt('klavye')))),
      listeBolumu());
  }

  function gizliCiz() {
    if (!cizim) return;
    const odakta = yan.contains(document.activeElement);
    const n = cizim.gorunenler.length;
    const bitti = n > 0 && acilan.size >= n;
    doldur(yan,
      el('section', { sinif: 'levhaGizli' },
        el('p', { sinif: 'levhaSoru' }, bitti ? m('gizliBitti') : mt('gizliSoru')),
        el('p', { sinif: 'soluk' }, m('gizliSayac', { i: acilan.size, n })),
        bitti
          ? el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => { gizliHazirla(); yerlestir(); yanCiz(); } }, m('yenidenGizle'))
          : el('button', { type: 'button', sinif: 'dugme birincil', disabled: ok === null, onclick: () => { if (ok !== null) ac(ok); } },
            m('adiAc'), el('kbd', { sinif: 'levhaTus' }, m('bosluk'))),
        el('div', { sinif: 'levhaEylem' },
          el('button', { type: 'button', sinif: 'dugme', disabled: !acilmaSirasi.length, onclick: geriAl }, m('geriAl')),
          bitti ? null : el('button', { type: 'button', sinif: 'dugme', onclick: hepsiniAc }, m('hepsiniAc'))),
        el('p', { sinif: 'soluk kucuk' }, m('gizliIpucu')),
        el('p', { sinif: 'soluk kucuk levhaKlavye' }, m('gizliKlavye'))),
      listeBolumu());
    if (odakta) /** @type {HTMLElement | null} */ (yan.querySelector('.dugme.birincil:not([disabled])'))?.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------------------------------
  // Bul ve Adlandır
  // ---------------------------------------------------------------------------------------

  function turHazirla() {
    sorular = cizim ? levhaSorulari(cizim.gorunenler.map((y) => y.kimlik), { sayi: SORU_SAYISI, secenek: SECENEK_SAYISI }) : [];
    soruNo = 0;
    dogruSayisi = 0;
    yanit = null;
  }

  /** @param {number} kimlik 0: geçildi */
  function yanitla(kimlik) {
    const s = sorular[soruNo];
    if (!s || yanit !== null) return;
    yanit = kimlik;
    if (kimlik === s.dogru) dogruSayisi++;
    yerlestir();
    yanCiz();
  }

  function sonraki() {
    soruNo++;
    yanit = null;
    if (kip === 'adlandir' && sorular[soruNo]) gorunurYap(sorular[soruNo].dogru);
    yerlestir();
    yanCiz();
  }

  function quizCiz() {
    if (!cizim) return;
    const odakta = yan.contains(document.activeElement);
    if (sorular.length < 2) {
      doldur(yan, el('p', {}, m('soruYok')));
      return;
    }
    if (soruNo >= sorular.length) {
      const anahtar = enIyiAnahtari();
      const onceki = Number(g.depoOku(anahtar, 0)) || 0;
      if (dogruSayisi > onceki) g.depoYaz(anahtar, dogruSayisi);
      doldur(yan, el('section', { sinif: 'levhaQuiz' },
        el('p', { sinif: 'quizSonuc' }, m('bitti', { dogru: dogruSayisi, n: sorular.length })),
        el('p', { sinif: 'soluk' }, m('enIyi', { dogru: Math.max(onceki, dogruSayisi), n: sorular.length })),
        el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => { turHazirla(); yerlestir(); yanCiz(); } }, m('yeniTur'))));
      if (odakta) /** @type {HTMLElement | null} */ (yan.querySelector('.dugme.birincil'))?.focus({ preventScroll: true });
      return;
    }
    const s = sorular[soruNo];
    const dogruYapi = /** @type {LevhaYapisi} */ (yapi(s.dogru));
    /** @type {(HTMLElement | null)[]} */
    const govdeOgeleri = [];
    if (kip === 'bul') {
      govdeOgeleri.push(el('p', { sinif: 'levhaSoru' }, m('bulSoru', { ad: '' }), ...adOgeleri(dogruYapi)));
    } else {
      govdeOgeleri.push(el('p', { sinif: 'levhaSoru' }, mt('adlandirSoru')));
      govdeOgeleri.push(el('div', { sinif: 'secenekler' }, ...s.secenekler.map((k) => {
        const y = /** @type {LevhaYapisi} */ (yapi(k));
        let sinif = 'dugme secenek';
        if (yanit !== null) {
          if (k === s.dogru) sinif += ' dogru';
          else if (k === yanit) sinif += ' yanlis';
        }
        return el('button', { type: 'button', sinif, disabled: yanit !== null, onclick: () => yanitla(k) }, ...adOgeleri(y));
      })));
    }
    if (yanit !== null) {
      const dogru = yanit === s.dogru;
      const dokunulan = yanit > 0 ? yapi(yanit) : null;
      let metin = m('dogru');
      if (!dogru) metin = kip === 'bul' && dokunulan ? mt('yanlisBul', { ad: tamAd(dokunulan) }) : m('yanlisAdlandir', { ad: tamAd(dogruYapi) });
      govdeOgeleri.push(el('p', { sinif: dogru ? 'geriBildirim dogru' : 'geriBildirim yanlis' }, metin));
      govdeOgeleri.push(el('button', { type: 'button', sinif: 'dugme birincil', onclick: sonraki }, m('sonraki')));
    } else {
      govdeOgeleri.push(el('button', { type: 'button', sinif: 'dugme', onclick: () => yanitla(0) }, m('gec')));
    }
    doldur(yan, el('section', { sinif: 'levhaQuiz' },
      el('p', { sinif: 'soluk' }, m('soruSayaci', { i: soruNo + 1, n: sorular.length })),
      ...govdeOgeleri));
    if (odakta) {
      const hedefOdak = yanit === null ? yan.querySelector('.secenek') : yan.querySelector('.dugme.birincil');
      /** @type {HTMLElement | null} */ (hedefOdak)?.focus({ preventScroll: true });
    }
  }

  // ---------------------------------------------------------------------------------------
  // Kip ve levha seçimi
  // ---------------------------------------------------------------------------------------

  /** @param {LevhaKipi} k */
  function kipSec(k) {
    if (kip === k) return;
    kip = k;
    secili = null;
    uzerinde = null;
    balon.hidden = true;
    if (k === 'bul' || k === 'adlandir' || k === 'gizli') gorus = { z: 1, x: 0, y: 0 };
    if (k === 'bul' || k === 'adlandir') turHazirla();
    if (k === 'gizli') gizliHazirla();
    ciz();
    bildir();
  }

  /** @param {string} id */
  function levhaSec(id) {
    const yeni = levhalar.find((l) => l.id === id);
    if (!yeni || yeni === levha) return;
    levha = yeni;
    ustCiz();
    hazirla();
    bildir();
  }

  function ciz() {
    ustCiz();
    if (!cizim) return;
    yerlestir();
    yanCiz();
  }

  return {
    /**
     * Ekranı gösterir: istenen levha (bilinmiyorsa ilki) ve kip.
     * @param {Hedef} hedef
     */
    goster(hedef) {
      doldur(kap, makale);
      const istenen = levhalar.find((l) => l.id === hedef.levha) ?? levha;
      const yeniKip = hedef.kip ?? 'kesfet';
      const degisti = istenen !== levha || !cizim;
      // Adresten gelen çizim kendi sistemiyle açılır; katalogda başka sistem seçiliyse o kalır.
      if (istenen !== levha && !istenen.sistem?.includes(katalogSistemi ?? istenen.sistem?.[0])) katalogSistemi = null;
      levha = istenen;
      if (yeniKip !== kip) {
        kip = yeniKip;
        secili = null;
        if (cizim && !degisti) {
          if (kip === 'bul' || kip === 'adlandir') turHazirla();
          if (kip === 'gizli') gizliHazirla();
        }
      }
      if (degisti) {
        ustCiz();
        hazirla();
      } else ciz();
      bildir();
    },
    birak() {
      // Büyük tamponlar bırakılır; ekran yeniden açılınca levha yeniden çizilir.
      belirtec++;
      cizim = null;
      ortuVerisi = null;
      kesikKimligi = null;
      balon.hidden = true;
      doldur(yan);
      govde.hidden = true;
    },
  };
}
