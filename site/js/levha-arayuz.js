// @ts-check
// Levha ekranı (7. faz): 3B modelden sabit bir bakışla çizilen 2B levhalar. Levha, sayfadaki
// modellerden tarayıcıda çizilir (dik izdüşüm; bir renk, bir kimlik geçişi); görüntü dosyası
// inmez. Keşfet kipinde yapıların adları levhanın iki yanına yazılır (dar ekranda numarayla),
// dokunulan yapının adı ve kartı gösterilir; Bul ve Adlandır kiplerinde on soruluk tur oynanır.
// Saf mantık levha.js'tedir.
import * as THREE from 'three';
import { doldur, el } from './dom.js';
import { modelAtiflari } from './kaynaklar.js';
import {
  agKimlikleri, bolgeler, cizgileriKoyulastir, doluKutu, etiketlenecekler, etiketYerlesimi, gorunurBolge,
  haritaKes, kimlikHaritasi, kimlikRengi, levhaSorulari, renkGoruntusu, sinirPikselleri, sinirUzakligi,
} from './levha.js';

/**
 * @typedef {import('./levha.js').LevhaAdayi} LevhaAdayi
 * @typedef {import('./levha.js').Bolge} Bolge
 * @typedef {import('./levha.js').LevhaSorusu} LevhaSorusu
 * @typedef {'on' | 'arka' | 'sag' | 'sol' | 'ust' | 'alt'} LevhaYonu
 * @typedef {{ id: string, ad: { tr: string, en: string }, sahne: string, yon: LevhaYonu, yapilar?: string[], gizli?: string[],
 *   kadrajDisi?: string[] }} LevhaTanimi
 *   yapilar: etiketlenecek ve sorulacak yapılar (yoksa yeterince görünen bütün adaylar); gizli: bu levhada çizilmeyen
 *   yapılar; kadrajDisi: çizilen ama levhanın çerçevesini belirlemeyen yapılar (kenarda kesilirler)
 * @typedef {{ id: string, ad: { tr: string, en: string }, levhalar: LevhaTanimi[] }} LevhaBolumu
 * @typedef {{ surum: number, haklar: string, bolumler: LevhaBolumu[] }} LevhaDosyasi
 * @typedef {'kesfet' | 'bul' | 'adlandir'} LevhaKipi
 * @typedef {{ levha?: string | null, kip?: LevhaKipi }} Hedef
 * @typedef {{ aglar: Map<string, any>, adaylar: LevhaAdayi[], kadrajDisi: Set<string>, modeller: string[] }} LevhaSahnesi
 *   aglar: çizilecek ağlar (ad -> THREE.Mesh); adaylar: sorulabilir yapılar ve çizilen ağları;
 *   kadrajDisi: çerçeveyi belirlemeyen ağların adları; modeller: çizime giren model dosyaları (atıf için)
 * @typedef {(anahtar: string, d?: Record<string, string | number>) => string} Ceviri
 * @typedef {{ kimlik: number, yapi: string, ad: string, dil: string, istenen: boolean, bolge: Bolge | null, gorunur: boolean }} LevhaYapisi
 *   kimlik: levha içi kimlik (sırası + 1); istenen: levhanın yapı listesinde (liste yoksa hepsi);
 *   gorunur: istenen ve etiketlenecek, sorulacak kadar görünüyor. Öbür yapılar dokununca adlarıyla tanınır.
 * @typedef {{ levha: LevhaTanimi, en: number, boy: number, harita: Uint16Array, uzaklik: Uint16Array,
 *   taban: HTMLCanvasElement, yapilar: LevhaYapisi[], gorunenler: LevhaYapisi[] }} Cizim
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
/** Kadraj dışı yapılardan levhada kalan pay: çerçevenin uzun kenarına oranı. */
const KADRAJ_PAYI = 0.12;

/**
 * Bakış yönleri: hedeften kameraya doğru yön ve levhanın yukarısı. glTF ekseninde +Y yukarı,
 * +Z hastanın önü, −X hastanın sağıdır. Önden bakışta hastanın sağı levhanın solunda kalır;
 * üstten bakışta levhanın yukarısı hastanın önüdür (ayak sırtında parmaklar yukarıda).
 * @type {Readonly<Record<LevhaYonu, { bakis: [number, number, number], ust: [number, number, number] }>>}
 */
const YONLER = Object.freeze({
  on: { bakis: [0, 0, 1], ust: [0, 1, 0] },
  arka: { bakis: [0, 0, -1], ust: [0, 1, 0] },
  sag: { bakis: [-1, 0, 0], ust: [0, 1, 0] },
  sol: { bakis: [1, 0, 0], ust: [0, 1, 0] },
  ust: { bakis: [0, 1, 0], ust: [0, 0, 1] },
  alt: { bakis: [0, -1, 0], ust: [0, 0, 1] },
});

/** Vurgu renkleri, 3B görünümdekilerle aynı (gorunum.js). @type {Readonly<Record<string, [number, number, number]>>} */
const VURGU = Object.freeze({
  secili: [255, 192, 97],
  uzerinde: [120, 214, 222],
  dogru: [127, 227, 162],
  yanlis: [255, 143, 134],
});

/**
 * Renk geçişinin malzemesi: köşe rengi (doku), önden gelen yumuşak ışık ve tepeden hafif gök
 * ışığı. Sonuç sRGB'ye çevrilerek yazılır (çizim tamponu doğrusal çalışır).
 */
function renkMalzemesiKur() {
  return new THREE.ShaderMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vKonum;
      varying vec3 vRenk;
      void main() {
        #if defined( USE_COLOR_ALPHA )
          vRenk = color.rgb;
        #elif defined( USE_COLOR )
          vRenk = color;
        #else
          vRenk = vec3(0.8);
        #endif
        vNormal = normalMatrix * normal;
        vec4 gorus = modelViewMatrix * vec4(position, 1.0);
        vKonum = gorus.xyz;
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

/** @param {number} kimlik */
function kimlikMalzemesi(kimlik) {
  const [r, g, b] = kimlikRengi(kimlik);
  const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false });
  m.color.setRGB(r / 255, g / 255, b / 255, THREE.LinearSRGBColorSpace);
  return m;
}

/**
 * Levhanın renk ve kimlik geçişlerini çizer ve okur. Ağların malzemesi, görünürlüğü ve çizim
 * katmanı geçici olarak değişir; sonunda geriYukle() 3B görünümü eski hâline getirir.
 * @param {any} cizici THREE.WebGLRenderer
 * @param {any} sahne THREE.Scene
 * @param {[any, number][]} aglar [THREE.Mesh, levha içi kimlik]
 * @param {LevhaYonu} yon
 * @param {Set<any>} kadrajDisi çerçeveyi belirlemeyen ağlar: çerçeve öbürlerine göre kurulur,
 *   bunlardan KADRAJ_PAYI kadarı kalır (boş kalan kenarlar sonra kesilir)
 * @param {() => void} geriYukle
 * @returns {{ en: number, boy: number, renk: Uint8Array, kimlik: Uint8Array }}
 */
function levhaCiz(cizici, sahne, aglar, yon, kadrajDisi, geriYukle) {
  const y = YONLER[yon];
  const zc = new THREE.Vector3(...y.bakis).normalize();
  const xc = new THREE.Vector3().crossVectors(new THREE.Vector3(...y.ust), zc).normalize();
  const yc = new THREE.Vector3().crossVectors(zc, xc);
  // Çerçeve (x, y) kadraj içindeki ağlara göre, derinlik (z) bütün ağlara göre kurulur.
  const kadrajli = aglar.some(([ag]) => !kadrajDisi.has(ag)) && kadrajDisi.size > 0;
  const sinir = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
  const k = new THREE.Vector3();
  for (const [ag] of aglar) {
    ag.updateWorldMatrix(true, false);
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
  const renkHedefi = new THREE.WebGLRenderTarget(en, boy, { samples: ORNEK, depthBuffer: true });
  const kimlikHedefi = new THREE.WebGLRenderTarget(en, boy, { depthBuffer: true });
  const renkMalzemesi = renkMalzemesiKur();
  /** @type {Map<number, any>} */
  const kimlikMalzemeleri = new Map();
  try {
    cizici.clippingPlanes = []; // kesit aracının düzlemi levhayı kesmesin
    cizici.autoClear = true;
    cizici.setClearColor(0x000000, 0);
    for (const [ag] of aglar) {
      ag.visible = true;
      ag.layers.set(LEVHA_KATMANI);
      ag.material = renkMalzemesi;
    }
    cizici.setRenderTarget(renkHedefi);
    cizici.render(sahne, kamera);
    const renk = new Uint8Array(en * boy * 4);
    cizici.readRenderTargetPixels(renkHedefi, 0, 0, en, boy, renk);
    for (const [ag, kimlik] of aglar) {
      let m = kimlikMalzemeleri.get(kimlik);
      if (!m) {
        m = kimlikMalzemesi(kimlik);
        kimlikMalzemeleri.set(kimlik, m);
      }
      ag.material = m;
    }
    cizici.setRenderTarget(kimlikHedefi);
    cizici.render(sahne, kamera);
    const kimlik = new Uint8Array(en * boy * 4);
    cizici.readRenderTargetPixels(kimlikHedefi, 0, 0, en, boy, kimlik);
    return { en, boy, renk, kimlik };
  } finally {
    cizici.setRenderTarget(eskiHedef);
    cizici.setClearColor(eskiRenk, eskiAlfa);
    cizici.clippingPlanes = eskiKesme;
    cizici.autoClear = eskiTemizle;
    renkHedefi.dispose();
    kimlikHedefi.dispose();
    renkMalzemesi.dispose();
    for (const m of kimlikMalzemeleri.values()) m.dispose();
    geriYukle();
  }
}

/**
 * Okunan geçişlerden levhayı kurar: boş kenarları keser, yapıların çevre çizgisini koyulaştırır,
 * yapıların bölgelerini ve etiket çapalarını bulur.
 * @param {LevhaTanimi} levha
 * @param {{ en: number, boy: number, renk: Uint8Array, kimlik: Uint8Array }} ham
 * @param {LevhaYapisi[]} yapilar
 * @returns {Cizim | null}
 */
function cizimKur(levha, ham, yapilar) {
  const tam = kimlikHaritasi(ham.kimlik, ham.en, ham.boy);
  const kutu = doluKutu(tam, ham.en, ham.boy, Math.round(Math.max(ham.en, ham.boy) * 0.012));
  if (!kutu) return null;
  const en = kutu[2] - kutu[0] + 1;
  const boy = kutu[3] - kutu[1] + 1;
  const harita = haritaKes(tam, ham.en, kutu);
  const goruntu = renkGoruntusu(ham.renk, ham.en, ham.boy, kutu);
  cizgileriKoyulastir(goruntu, sinirPikselleri(harita, en, boy), 0.62);
  const uzaklik = sinirUzakligi(harita, en, boy);
  const bolgeDizini = bolgeler(harita, uzaklik, en, boy);
  // Eşik uzun kenara göredir: levha telefonda küçülse de dokunulabilecek kadar büyük yapılar.
  const uzun = Math.max(en, boy);
  const esik = { enAzPiksel: Math.round((uzun / 50) ** 2), enAzDerinlik: Math.max(3, Math.round(uzun / 230)) };
  for (const y of yapilar) {
    y.bolge = bolgeDizini.get(y.kimlik) ?? null;
    y.gorunur = y.istenen && Boolean(y.bolge && gorunurBolge(y.bolge, esik));
  }
  const taban = /** @type {HTMLCanvasElement} */ (document.createElement('canvas'));
  taban.width = en;
  taban.height = boy;
  /** @type {CanvasRenderingContext2D} */ (taban.getContext('2d')).putImageData(new ImageData(goruntu, en, boy), 0, 0);
  const capa = (/** @type {LevhaYapisi} */ y) => /** @type {Bolge} */ (y.bolge).capa;
  const gorunenler = yapilar.filter((y) => y.gorunur).sort((a, b) => capa(a)[1] - capa(b)[1] || capa(a)[0] - capa(b)[0]);
  return { levha, en, boy, harita, uzaklik, taban, yapilar, gorunenler };
}

/**
 * @param {{ kap: HTMLElement, m: Ceviri, dosya: LevhaDosyasi, dil: 'tr' | 'en',
 *   cizici: any, sahne: any, geriYukle: () => void,
 *   sahneHazirla: (sahne: string, secenek: { gizli: string[], kadrajDisi: string[] }) => Promise<LevhaSahnesi | null>,
 *   ad: (yapi: string) => { metin: string, dil: string } | null,
 *   kartAdresi: (yapi: string) => string,
 *   depoOku: (anahtar: string, varsayilan: any) => any, depoYaz: (anahtar: string, deger: any) => void,
 *   adresDegisti: (h: { levha: string, kip: LevhaKipi }) => void }} g
 */
export function levhaEkraniKur(g) {
  const { kap, m, dosya } = g;
  const levhalar = dosya.bolumler.flatMap((b) => b.levhalar);
  const dilde = (/** @type {{ tr: string, en: string }} */ x) => x[g.dil] ?? x.tr;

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
  /** Adlar levhada gösterilsin mi; null: çerçeve genişliğine göre (geniş ekranda açık). @type {boolean | null} */
  let etiketlerAcik = null;
  /** @type {LevhaSorusu[]} */
  let sorular = [];
  let soruNo = 0;
  let dogruSayisi = 0;
  /** Verilen yanıt: dokunulan ya da seçilen yapının kimliği; 0 geçildi; null yanıt yok. @type {number | null} */
  let yanit = null;
  /** Son yerleşimde görüntünün çerçevedeki yeri ve ölçeği (CSS pikseli). */
  let yer = { sol: 0, olcek: 1 };

  const tuval = /** @type {HTMLCanvasElement} */ (el('canvas', { sinif: 'levhaTuval' }));
  const ortu = /** @type {HTMLCanvasElement} */ (document.createElement('canvas'));
  /** @type {ImageData | null} */
  let ortuVerisi = null;
  const svgAdi = 'http://www.w3.org/2000/svg';
  const cizgiler = document.createElementNS(svgAdi, 'svg');
  cizgiler.classList.add('levhaCizgiler');
  cizgiler.setAttribute('aria-hidden', 'true');
  const etiketler = el('div', { sinif: 'levhaEtiketler' });
  const balon = el('div', { sinif: 'levhaBalon', hidden: true });
  const cerceve = el('div', { sinif: 'levhaCerceve' }, tuval, cizgiler, etiketler, balon);
  const yan = el('div', { sinif: 'levhaYan' });
  const durum = el('div', { sinif: 'levhaDurum', role: 'status' });
  const govde = el('div', { sinif: 'levhaGovde', hidden: true }, el('div', { sinif: 'levhaSol' }, cerceve), yan);
  const ust = el('div', { sinif: 'levhaUst' });
  const kaynak = el('footer', { sinif: 'levhaKaynak soluk kucuk' });
  const makale = el('article', { sinif: 'levhaIc' }, ust, durum, govde, kaynak);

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
      el('p', {}, `${m('kaynakAyrinti')} `, el('a', { href: '#/kaynaklar' }, m('kaynakBag')), '.'));
  }

  /** @param {string | null} metin */
  function durumYaz(metin) {
    doldur(durum, metin ? el('p', {}, metin) : null);
  }

  const bildir = () => g.adresDegisti({ levha: levha.id, kip });
  const enIyiAnahtari = () => `levhaQuiz:${levha.id}:${kip}`;
  /** @param {number} kimlik */
  const yapi = (kimlik) => (cizim && kimlik > 0 ? cizim.yapilar[kimlik - 1] ?? null : null);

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
    govde.hidden = true;
    doldur(kaynak);
    durumYaz(m('modelIniyor'));
    try {
      const s = await g.sahneHazirla(l.sahne, { gizli: l.gizli ?? [], kadrajDisi: l.kadrajDisi ?? [] });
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
      // Bütün adaylar dokununca tanınır; levhanın listesi yalnız etiketlenenleri ve sorulanları sınırlar.
      const etiketli = etiketlenecekler(s.adaylar);
      const liste = l.yapilar ? new Set(l.yapilar) : null;
      const kimlikler = agKimlikleri([...s.aglar.keys()], etiketli);
      const kadrajDisi = new Set([...s.kadrajDisi].map((ad) => s.aglar.get(ad)).filter(Boolean));
      const ham = levhaCiz(g.cizici, g.sahne, [...kimlikler].map(([ad, k]) => [s.aglar.get(ad), k]), l.yon, kadrajDisi, g.geriYukle);
      const yapilar = etiketli.map((a, i) => {
        const ad = g.ad(a.kimlik);
        return { kimlik: i + 1, yapi: a.kimlik, ad: ad?.metin ?? a.kimlik, dil: ad?.dil ?? 'la', istenen: !liste || liste.has(a.kimlik), bolge: null, gorunur: false };
      });
      const c = cizimKur(l, ham, yapilar);
      if (!c) throw new Error(`${l.id}: levhada çizilen yapı yok`);
      cizim = c;
      kaynakCiz(s.modeller);
      durumYaz(null);
      govde.hidden = false;
      if (kip !== 'kesfet') turHazirla();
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
    if (kip === 'kesfet') {
      if (uzerinde !== null && uzerinde !== secili) v.set(uzerinde, VURGU.uzerinde);
      if (secili !== null) v.set(secili, VURGU.secili);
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

  function tuvalCiz() {
    if (!cizim) return;
    const c = /** @type {CanvasRenderingContext2D} */ (tuval.getContext('2d'));
    c.clearRect(0, 0, tuval.width, tuval.height);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.drawImage(cizim.taban, 0, 0, tuval.width, tuval.height);
    ortuKur();
    c.drawImage(ortu, 0, 0, tuval.width, tuval.height);
  }

  /** Adlar levhada gösteriliyor mu (Keşfet kipinde). */
  const adlarAcik = () => kip === 'kesfet' && (etiketlerAcik ?? cerceve.clientWidth >= GENIS_CERCEVE);

  /** Görüntüyü çerçeveye yerleştirir; adları ya da numaraları ve çizgilerini yazar. */
  function yerlestir() {
    if (!cizim) return;
    const alanEn = Math.max(160, cerceve.clientWidth);
    const acik = adlarAcik();
    const yanda = acik && alanEn >= GENIS_CERCEVE;
    const yanPay = yanda ? Math.min(250, Math.max(150, Math.round(alanEn * 0.24))) : 0;
    const enYuksek = Math.max(340, window.innerHeight - 190);
    const olcek = Math.min((alanEn - 2 * yanPay) / cizim.en, enYuksek / cizim.boy);
    const gEn = Math.max(1, Math.round(cizim.en * olcek));
    const gBoy = Math.max(1, Math.round(cizim.boy * olcek));
    const sol = Math.round((alanEn - gEn) / 2);
    yer = { sol, olcek };
    cerceve.style.height = `${gBoy}px`;
    tuval.style.left = `${sol}px`;
    tuval.style.width = `${gEn}px`;
    tuval.style.height = `${gBoy}px`;
    const oran = Math.min(window.devicePixelRatio || 1, 2);
    const tEn = Math.max(1, Math.round(Math.min(gEn * oran, cizim.en * 1.5)));
    const tBoy = Math.max(1, Math.round(Math.min(gBoy * oran, cizim.boy * 1.5)));
    if (tuval.width !== tEn || tuval.height !== tBoy) {
      tuval.width = tEn;
      tuval.height = tBoy;
    }
    tuvalCiz();
    cizgiler.setAttribute('width', String(alanEn));
    cizgiler.setAttribute('height', String(gBoy));
    cizgiler.setAttribute('viewBox', `0 0 ${alanEn} ${gBoy}`);
    cizgiler.replaceChildren();
    doldur(etiketler);
    const capa = (/** @type {LevhaYapisi} */ y) => {
      const c = /** @type {Bolge} */ (y.bolge).capa;
      return /** @type {[number, number]} */ ([sol + (c[0] + 0.5) * olcek, (c[1] + 0.5) * olcek]);
    };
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
      const n = document.createElementNS(svgAdi, 'circle');
      n.setAttribute('cx', x1.toFixed(1));
      n.setAttribute('cy', y1.toFixed(1));
      n.setAttribute('r', '2.4');
      ogeler.push(n);
      const kume = document.createElementNS(svgAdi, 'g');
      if (y.kimlik === secili) kume.classList.add('secili');
      kume.append(...ogeler);
      cizgiler.append(kume);
    };
    /** @param {LevhaYapisi} y @param {string} sinif @param {string} stil @param {string | number} metin */
    const dugme = (y, sinif, stil, metin) => el('button', {
      type: 'button', sinif: `${sinif}${y.kimlik === secili ? ' secili' : ''}`, style: stil, title: y.ad, lang: y.dil,
      onclick: () => sec(y.kimlik === secili ? null : y.kimlik),
      onpointerenter: () => uzerindeYap(y.kimlik),
      onpointerleave: () => uzerindeYap(null),
    }, String(metin));

    if (kip === 'adlandir' && yanit === null) {
      // Sorulan yapı küçük olabilir: çapasına halka konur.
      const s = sorular[soruNo];
      const y = s ? yapi(s.dogru) : null;
      if (y?.bolge) {
        const [ax, ay] = capa(y);
        etiketler.append(el('span', { sinif: 'levhaHalka', style: `left:${ax.toFixed(1)}px;top:${ay.toFixed(1)}px` }));
      }
    }
    if (!acik) return;
    if (yanda) {
      const ogeler = cizim.gorunenler.map((y) => ({ kimlik: y.kimlik, capa: capa(y) }));
      const yerler = etiketYerlesimi(ogeler, { orta: sol + gEn / 2, ust: 8, alt: gBoy - 8, aralik: 17 });
      for (const y of cizim.gorunenler) {
        const p = yerler.get(y.kimlik);
        if (!p) continue;
        const [ax, ay] = capa(y);
        if (p.yan === 'sol') {
          const uc = sol - 6;
          cizgi(y, ax, ay, uc, p.y);
          etiketler.append(dugme(y, 'levhaAd sol terim', `right:${(alanEn - uc + 4).toFixed(1)}px;top:${p.y.toFixed(1)}px;max-width:${Math.max(40, uc - 8).toFixed(0)}px`, y.ad));
        } else {
          const uc = sol + gEn + 6;
          cizgi(y, ax, ay, uc, p.y);
          etiketler.append(dugme(y, 'levhaAd sag terim', `left:${(uc + 4).toFixed(1)}px;top:${p.y.toFixed(1)}px;max-width:${Math.max(40, alanEn - uc - 8).toFixed(0)}px`, y.ad));
        }
      }
    } else {
      cizim.gorunenler.forEach((y, i) => {
        const [ax, ay] = capa(y);
        etiketler.append(dugme(y, 'levhaNumara', `left:${ax.toFixed(1)}px;top:${ay.toFixed(1)}px`, i + 1));
      });
    }
  }

  /** Olayın altındaki yapının levha içi kimliği; etiketli bir yapı yoksa null. @param {MouseEvent} olay */
  function altindaki(olay) {
    if (!cizim) return null;
    const r = tuval.getBoundingClientRect();
    const x = Math.floor(((olay.clientX - r.left) / r.width) * cizim.en);
    const y = Math.floor(((olay.clientY - r.top) / r.height) * cizim.boy);
    if (x < 0 || y < 0 || x >= cizim.en || y >= cizim.boy) return null;
    const k = cizim.harita[y * cizim.en + x];
    return k > 0 && k <= cizim.yapilar.length ? k : null;
  }

  /** @param {number | null} kimlik */
  function uzerindeYap(kimlik) {
    if (kip !== 'kesfet' || kimlik === uzerinde) return;
    uzerinde = kimlik;
    tuvalCiz();
  }

  /** @param {number | null} kimlik */
  function sec(kimlik) {
    secili = kimlik;
    yerlestir();
    yanCiz();
  }

  tuval.addEventListener('pointermove', (olay) => {
    if (olay.pointerType !== 'mouse' || kip !== 'kesfet') {
      balon.hidden = true;
      return;
    }
    const k = altindaki(olay);
    uzerindeYap(k);
    const y = k ? yapi(k) : null;
    if (!y) {
      balon.hidden = true;
      return;
    }
    const r = cerceve.getBoundingClientRect();
    balon.textContent = y.ad;
    balon.setAttribute('lang', y.dil);
    balon.style.left = `${olay.clientX - r.left + 12}px`;
    balon.style.top = `${olay.clientY - r.top + 12}px`;
    balon.hidden = false;
  });
  tuval.addEventListener('pointerleave', () => {
    balon.hidden = true;
    uzerindeYap(null);
  });
  tuval.addEventListener('click', (olay) => {
    const k = altindaki(olay);
    if (kip === 'kesfet') {
      sec(k === secili ? null : k);
      return;
    }
    if (kip !== 'bul' || yanit !== null || k === null) return;
    yanitla(k);
  });
  new ResizeObserver(() => {
    if (cizim && !govde.hidden) yerlestir();
  }).observe(cerceve);

  // ---------------------------------------------------------------------------------------
  // Üst bölüm ve yan sütun
  // ---------------------------------------------------------------------------------------

  function ustCiz() {
    const sekme = (/** @type {LevhaKipi} */ k) => el('button', {
      type: 'button', sinif: kip === k ? 'sekme secili' : 'sekme', 'aria-pressed': String(kip === k),
      onclick: () => kipSec(k),
    }, m(k));
    const secici = /** @type {HTMLSelectElement} */ (el('select', { onchange: (/** @type {Event} */ e) => levhaSec(/** @type {HTMLSelectElement} */ (e.target).value) },
      ...dosya.bolumler.map((b) => el('optgroup', { label: dilde(b.ad) },
        ...b.levhalar.map((l) => el('option', { value: l.id, selected: l === levha }, dilde(l.ad)))))));
    doldur(ust,
      el('p', {}, el('a', { href: '#/', sinif: 'geriBag' }, `← ${m('geri')}`)),
      el('h1', {}, m('baslik')),
      el('p', { sinif: 'soluk' }, m('giris')),
      el('div', { sinif: 'levhaUstSatir' },
        el('label', { sinif: 'levhaSec' }, el('span', {}, m('levha')), secici),
        el('div', { sinif: 'sekmeler', role: 'group', 'aria-label': m('kip') }, sekme('kesfet'), sekme('bul'), sekme('adlandir'))),
    );
  }

  function yanCiz() {
    if (!cizim) {
      doldur(yan);
      return;
    }
    if (kip === 'kesfet') {
      kesfetCiz();
      return;
    }
    quizCiz();
  }

  function kesfetCiz() {
    if (!cizim) return;
    const y = secili !== null ? yapi(secili) : null;
    const numarali = adlarAcik() && cerceve.clientWidth < GENIS_CERCEVE;
    const onay = /** @type {HTMLInputElement} */ (el('input', { type: 'checkbox', checked: adlarAcik() }));
    onay.addEventListener('change', () => {
      etiketlerAcik = onay.checked;
      yerlestir();
      yanCiz();
    });
    doldur(yan,
      el('section', { sinif: 'levhaSecili' },
        y
          ? el('div', { sinif: 'levhaSeciliIc' },
            el('h2', {}, m('secili')),
            el('p', { sinif: 'levhaSeciliAd terim', lang: y.dil }, y.ad),
            el('div', { sinif: 'levhaEylem' },
              el('a', { sinif: 'dugme', href: g.kartAdresi(y.yapi) }, m('kartAc')),
              el('button', { type: 'button', sinif: 'dugme', onclick: () => sec(null) }, m('secimiKaldir'))))
          : el('p', { sinif: 'soluk' }, m('secimYok'))),
      el('label', { sinif: 'onay' }, onay, el('span', {}, m('etiketler'))),
      el('section', { sinif: 'levhaListe' },
        el('h2', {}, m('yapiSayisi', { n: cizim.gorunenler.length })),
        el('ul', {}, ...cizim.gorunenler.map((x, i) => el('li', {}, el('button', {
          type: 'button', sinif: x.kimlik === secili ? 'levhaSatir secili' : 'levhaSatir',
          onclick: () => sec(x.kimlik === secili ? null : x.kimlik),
          onpointerenter: () => uzerindeYap(x.kimlik),
          onpointerleave: () => uzerindeYap(null),
        }, numarali ? el('span', { sinif: 'levhaSatirNo' }, String(i + 1)) : null, el('span', { sinif: 'terim', lang: x.dil }, x.ad)))))),
    );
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
    yerlestir();
    yanCiz();
  }

  function quizCiz() {
    if (!cizim) return;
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
      return;
    }
    const s = sorular[soruNo];
    const dogruYapi = /** @type {LevhaYapisi} */ (yapi(s.dogru));
    /** @type {(HTMLElement | null)[]} */
    const govdeOgeleri = [];
    if (kip === 'bul') {
      govdeOgeleri.push(el('p', { sinif: 'levhaSoru' }, m('bulSoru', { ad: '' }), el('span', { sinif: 'terim', lang: dogruYapi.dil }, dogruYapi.ad)));
    } else {
      govdeOgeleri.push(el('p', { sinif: 'levhaSoru' }, m('adlandirSoru')));
      govdeOgeleri.push(el('div', { sinif: 'secenekler' }, ...s.secenekler.map((k) => {
        const y = /** @type {LevhaYapisi} */ (yapi(k));
        let sinif = 'dugme secenek';
        if (yanit !== null) {
          if (k === s.dogru) sinif += ' dogru';
          else if (k === yanit) sinif += ' yanlis';
        }
        return el('button', { type: 'button', sinif, disabled: yanit !== null, lang: y.dil, onclick: () => yanitla(k) }, y.ad);
      })));
    }
    if (yanit !== null) {
      const dogru = yanit === s.dogru;
      const dokunulan = yanit > 0 ? yapi(yanit) : null;
      let metin = m('dogru');
      if (!dogru) metin = kip === 'bul' && dokunulan ? m('yanlisBul', { ad: dokunulan.ad }) : m('yanlisAdlandir', { ad: dogruYapi.ad });
      govdeOgeleri.push(el('p', { sinif: dogru ? 'geriBildirim dogru' : 'geriBildirim yanlis' }, metin));
      govdeOgeleri.push(el('button', { type: 'button', sinif: 'dugme birincil', onclick: sonraki }, m('sonraki')));
    } else {
      govdeOgeleri.push(el('button', { type: 'button', sinif: 'dugme', onclick: () => yanitla(0) }, m('gec')));
    }
    doldur(yan, el('section', { sinif: 'levhaQuiz' },
      el('p', { sinif: 'soluk' }, m('soruSayaci', { i: soruNo + 1, n: sorular.length })),
      ...govdeOgeleri));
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
    if (k !== 'kesfet') turHazirla();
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
      levha = istenen;
      if (yeniKip !== kip) {
        kip = yeniKip;
        secili = null;
        if (kip !== 'kesfet' && cizim && !degisti) turHazirla();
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
      balon.hidden = true;
      govde.hidden = true;
    },
  };
}
