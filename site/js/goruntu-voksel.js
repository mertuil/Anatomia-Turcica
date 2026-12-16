// @ts-check
// Görüntüleme ekranının voksel sekmesi (7. faz): etiketli BT ya da MR hacminin vokselleri, her
// biri bir küp olarak 3B çizilir. Yapılar gizlenebilir ve seçilebilir; hacim seçili kesitten
// kesilebilir. Kesitte kalan yanın yüzü yapıların renginde kapatılır, istenirse kesitin gri
// görüntüsü de kesit düzlemine konur. Bu dosya sekme ilk açılınca iner (AYAR.sonradanInenKod);
// saf hesap voksel.js'tedir (belgeler/KARARLAR.md).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { el } from './dom.js';
import {
  cerceveUzakligi, diziniDunyaya, dunyadanDizine, etiketKucult, hacimMerkezi, isinYuru, kapakYuzleri, kucultmeKatsayisi,
  yuzKoseleri, yuzleriTopla, yuzTamponu,
} from './voksel.js';

/**
 * @typedef {import('./goruntu.js').Duzlem} Duzlem
 * @typedef {'ince' | 'kaba'} Ayrinti
 * @typedef {{ duzlem: Duzlem, dilim: number, yan: 1 | -1, goruntu: boolean, gri: Uint8Array }} VokselKesiti
 *   dilim: özgün hacimdeki kesit; yan 1 ise dizini kesitten büyük olan yan kalır; goruntu: kesitin
 *   gri görüntüsü düzleme konsun mu; gri: kod → gri düzey tablosu (seçili pencere)
 * @typedef {{ anahtar: string, kod: Uint8Array, etiket: Uint8Array, boyut: [number, number, number],
 *   aralik: [number, number, number], renkler: ([number, number, number] | null)[], gizli: ReadonlySet<number>,
 *   secili: number | null, ayrinti: Ayrinti, kesit: VokselKesiti | null,
 *   kutu: [number, number, number, number, number, number] | null }} VokselDurumu
 *   kutu: görünen yapıların özgün dizindeki sınır kutusu (uçlar dahil); kamera buna göre yerleşir
 * @typedef {{ etiket: Uint8Array, boyut: [number, number, number], aralik: [number, number, number],
 *   katsayi: [number, number, number], yuzler: Uint16Array }} Hacim
 */

/** Kaba ayrıntıda vokselin hedef boyu (mm). */
const KABA_MM = 3;
/** Düzlemin dizin uzayındaki ekseni. */
const EKSEN = /** @type {const} */ ({ sagital: 0, koronal: 1, aksiyel: 2 });

const KOSE = yuzKoseleri();

const KOSE_GOLGESI = /* glsl */ `
uniform vec3 koseler[24];
uniform vec3 normaller[6];
uniform vec3 aralik;
uniform vec3 merkez;
uniform sampler2D palet;
uniform vec3 kesit;
attribute vec4 yuz;
varying vec3 vRenk;
varying vec3 vNormal;
varying vec2 vUv;
varying float vEtiket;

void main() {
  float yon = floor(yuz.w / 256.0 + 0.001);
  float etiket = yuz.w - yon * 256.0;
  vec4 p = texture2D(palet, vec2((etiket + 0.5) / 256.0, 0.5));
  float dizin = kesit.x < 0.5 ? yuz.x : (kesit.x < 1.5 ? yuz.y : yuz.z);
  bool kesilen = kesit.z > 0.5 ? dizin < kesit.y : (kesit.z < -0.5 ? dizin > kesit.y : false);
  if (p.a < 0.5 || kesilen) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    return;
  }
  float kose = position.x;
  int y = int(yon + 0.5);
  vec3 q = (yuz.xyz + koseler[y * 4 + int(kose + 0.5)]) * aralik;
  vec3 dunya = vec3(q.x, -q.z, -q.y) - merkez;
  vRenk = p.rgb;
  vNormal = normalize(normalMatrix * normaller[y]);
  vUv = vec2(kose > 0.5 && kose < 2.5 ? 1.0 : 0.0, kose > 1.5 ? 1.0 : 0.0);
  vEtiket = etiket;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(dunya, 1.0);
}
`;

const PARCA_GOLGESI = /* glsl */ `
uniform float secili;
uniform float uzerinde;
varying vec3 vRenk;
varying vec3 vNormal;
varying vec2 vUv;
varying float vEtiket;

void main() {
  vec3 n = normalize(vNormal);
  float isik = 0.42 + 0.48 * max(dot(n, normalize(vec3(0.35, 0.55, 0.75))), 0.0) + 0.16 * max(n.z, 0.0);
  vec3 renk = vRenk * isik;
  // Vokselin sınırı: yakından ince bir çizgi; voksel birkaç pikselden küçülünce kaybolur.
  vec2 w = max(fwidth(vUv), vec2(1e-4));
  float kenar = min(min(vUv.x, 1.0 - vUv.x) / w.x, min(vUv.y, 1.0 - vUv.y) / w.y);
  float cizgi = 1.0 - smoothstep(0.5, 1.5, kenar);
  float yakin = 1.0 - smoothstep(0.12, 0.3, max(w.x, w.y));
  renk *= 1.0 - 0.3 * cizgi * yakin;
  bool sec = abs(vEtiket - secili) < 0.5;
  if (secili > -0.5 && !sec) renk = mix(renk, vec3(dot(renk, vec3(0.333))), 0.6) * 0.75;
  if (sec) renk = mix(renk, vec3(1.0, 0.86, 0.35), 0.2);
  if (abs(vEtiket - uzerinde) < 0.5) renk = mix(renk, vec3(1.0), 0.25);
  gl_FragColor = vec4(renk, 1.0);
}
`;

/**
 * Yüzlerin taban dörtgeni: köşe sırası (0-3) konumun x'inde, iki üçgen.
 * @param {Uint16Array} yuzler
 */
function yuzGeometrisi(yuzler) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 2, 0, 0, 3, 0, 0]), 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('yuz', new THREE.InstancedBufferAttribute(yuzler, 4));
  g.instanceCount = yuzler.length / 4;
  return g;
}

/**
 * @param {{ kap: HTMLElement, m: (anahtar: string, d?: Record<string, string | number>) => string,
 *   adi: (no: number) => { metin: string, dil: string } | null,
 *   secildi: (no: number | null) => void }} g
 */
export function vokselGorunumuKur(g) {
  const { kap, m } = g;
  /** @type {Map<string, Hacim>} */
  const hacimler = new Map();
  /** @type {VokselDurumu | null} */
  let durum = null;
  /** @type {Hacim | null} */
  let hacim = null;
  /** Kesitin kapağı ve görüntüsü hangi kesit için kuruldu. */
  let kapakAnahtari = '';
  let goruntuAnahtari = '';
  /** Kesit görüntüsünün kurulduğu gri tablosu (pencere değişince görüntü yeniden kurulur). @type {Uint8Array | null} */
  let sonGri = null;
  /** @type {number | null} */
  let uzerinde = null;

  /** @type {{ cizici: THREE.WebGLRenderer, kamera: THREE.PerspectiveCamera, denetim: OrbitControls, sahne: THREE.Scene,
   *   malzeme: THREE.ShaderMaterial, palet: THREE.DataTexture, govde: THREE.Mesh, kapak: THREE.Mesh, levha: THREE.Mesh,
   *   levhaDoku: THREE.DataTexture | null, tuval: HTMLCanvasElement, balon: HTMLElement, gozcu: ResizeObserver } | null} */
  let c = null;

  /** Çizim isteği: bir sonraki kare ya da arka plandaki sekmede kısa bir süre sonra. */
  let istendi = false;
  function iste() {
    if (istendi || !c) return;
    istendi = true;
    const ciz = () => {
      if (!istendi) return;
      istendi = false;
      if (c) c.cizici.render(c.sahne, c.kamera);
    };
    requestAnimationFrame(ciz);
    setTimeout(ciz, 120);
  }

  function kur() {
    const tuval = /** @type {HTMLCanvasElement} */ (el('canvas', { sinif: 'goruntuVokselTuval', tabindex: 0, 'aria-label': m('voksel') }));
    const balon = el('div', { sinif: 'goruntuBalon', hidden: true });
    /** @type {THREE.WebGLRenderer} */
    let cizici;
    try {
      cizici = new THREE.WebGLRenderer({ canvas: tuval, antialias: true });
    } catch (hata) {
      console.error(hata);
      kap.replaceChildren(el('p', { sinif: 'goruntuVokselHata' }, m('vokselCizilemedi')));
      return false;
    }
    cizici.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    cizici.setClearColor(0x000000, 1);
    const kamera = new THREE.PerspectiveCamera(35, 1, 1, 5000);
    const denetim = new OrbitControls(kamera, tuval);
    denetim.enableDamping = false;
    denetim.addEventListener('change', () => iste());
    const sahne = new THREE.Scene();
    const palet = new THREE.DataTexture(new Uint8Array(256 * 4), 256, 1, THREE.RGBAFormat);
    palet.magFilter = THREE.NearestFilter;
    palet.minFilter = THREE.NearestFilter;
    const malzeme = new THREE.ShaderMaterial({
      uniforms: {
        koseler: { value: KOSE.koseler },
        normaller: { value: KOSE.normaller },
        aralik: { value: new THREE.Vector3(1, 1, 1) },
        merkez: { value: new THREE.Vector3() },
        palet: { value: palet },
        kesit: { value: new THREE.Vector3(0, 0, 0) },
        secili: { value: -1 },
        uzerinde: { value: -1 },
      },
      vertexShader: KOSE_GOLGESI,
      fragmentShader: PARCA_GOLGESI,
    });
    const govde = new THREE.Mesh(yuzGeometrisi(new Uint16Array(4)), malzeme);
    govde.frustumCulled = false;
    const kapak = new THREE.Mesh(yuzGeometrisi(new Uint16Array(4)), malzeme);
    kapak.frustumCulled = false;
    /** @type {THREE.InstancedBufferGeometry} */ (kapak.geometry).instanceCount = 0;
    // Kesitin gri görüntüsü: kapakların arkasında kalsın diye derinliği biraz geriye itilir.
    const levha = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({
      side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2,
    }));
    levha.visible = false;
    sahne.add(govde, kapak, levha);
    const gozcu = new ResizeObserver(() => boyutla());
    gozcu.observe(kap);
    kap.replaceChildren(tuval, balon);
    c = { cizici, kamera, denetim, sahne, malzeme, palet, govde, kapak, levha, levhaDoku: null, tuval, balon, gozcu };
    olaylariKur(tuval, balon);
    boyutla();
    return true;
  }

  function boyutla() {
    if (!c) return;
    const en = Math.max(200, kap.clientWidth || 600);
    // Kap (görüntüleme ekranının siyah kutusu) yüksekliğini CSS'ten alır; yoksa pencereye göre.
    const boy = Math.round(Math.max(160, kap.clientHeight || Math.min(window.innerHeight * 0.68, 900)));
    c.cizici.setSize(en, boy, false);
    c.tuval.style.height = `${boy}px`;
    c.kamera.aspect = en / boy;
    c.kamera.updateProjectionMatrix();
    iste();
  }

  /**
   * Görünen yapıların dünyadaki sınır kutusu (mm): ortası ve ortasına göre köşeleri. Hacim kesildiyse
   * kutu kalan yana kırpılır. Kutu bilinmiyorsa bütün hacim alınır.
   */
  function cerceveKutusu() {
    if (!durum) return { orta: [0, 0, 0], koseler: [[-300, -300, -300], [300, 300, 300]], yaricap: 520 };
    const { boyut, aralik } = durum;
    const k = durum.kutu ? [...durum.kutu] : [0, 0, 0, boyut[0] - 1, boyut[1] - 1, boyut[2] - 1];
    const ks = durum.kesit;
    if (ks) {
      const e = EKSEN[ks.duzlem];
      const kirpik = [...k];
      if (ks.yan > 0) kirpik[e] = Math.max(k[e], ks.dilim);
      else kirpik[e + 3] = Math.min(k[e + 3], ks.dilim);
      if (kirpik[e] <= kirpik[e + 3]) k.splice(0, 6, ...kirpik);
    }
    const merkez = hacimMerkezi(boyut, aralik);
    /** @type {number[][]} */
    const koseler = [];
    for (const x of [k[0], k[3] + 1]) for (const y of [k[1], k[4] + 1]) for (const z of [k[2], k[5] + 1]) koseler.push(diziniDunyaya([x, y, z], aralik, merkez));
    const orta = [0, 1, 2].map((i) => (Math.min(...koseler.map((p) => p[i])) + Math.max(...koseler.map((p) => p[i]))) / 2);
    const goreli = koseler.map((p) => [p[0] - orta[0], p[1] - orta[1], p[2] - orta[2]]);
    // Kutu dünya eksenlerine paraleldir; bütün köşeler ortadan eşit uzaktadır.
    return { orta, koseler: goreli, yaricap: Math.hypot(goreli[0][0], goreli[0][1], goreli[0][2]) };
  }

  /**
   * Kamerayı bir yönden görünen yapılara bakacak ve onları ekrana sığdıracak biçimde koyar.
   * @param {[number, number, number]} yon dünyada, ortadan kameraya
   */
  function kameraKoy(yon) {
    if (!c) return;
    const { orta, koseler, yaricap: r } = cerceveKutusu();
    const tanYari = Math.tan(THREE.MathUtils.degToRad(c.kamera.fov / 2));
    const uzak = cerceveUzakligi(koseler, yon, tanYari, c.kamera.aspect);
    c.denetim.minDistance = r * 0.15;
    c.denetim.maxDistance = Math.max(uzak * 3, r * 4);
    c.kamera.near = Math.max(0.5, r * 0.005);
    c.kamera.far = c.denetim.maxDistance + r * 2;
    c.kamera.updateProjectionMatrix();
    const n = Math.hypot(yon[0], yon[1], yon[2]) || 1;
    c.denetim.target.set(orta[0], orta[1], orta[2]);
    c.kamera.position.set(orta[0] + (yon[0] / n) * uzak, orta[1] + (yon[1] / n) * uzak, orta[2] + (yon[2] / n) * uzak);
    c.kamera.up.set(0, 1, 0);
    c.denetim.update();
    iste();
  }

  /** Önden bakış: hastanın sağı ekranın solunda. */
  function ondenBak() {
    kameraKoy([0, 0, 1]);
  }

  /**
   * Kesitin kalan yüzüne, kesilen yandan bakış. Ekrandaki düzen kesit görüntüsündekiyle aynıdır:
   * aksiyelde ön yukarıda (alttan bakılır), sagitalde ön solda.
   */
  function kesiteBak() {
    const k = durum?.kesit;
    if (!k) return ondenBak();
    const eksen = EKSEN[k.duzlem];
    const d = [0, 0, 0];
    d[eksen] = -k.yan;
    const yon = diziniDunyaya(d, [1, 1, 1]);
    // Aksiyelde kamera tam alttan ya da üstten bakar; ön yukarıda kalsın diye öne ya da arkaya çok az kaydırılır.
    if (k.duzlem === 'aksiyel') yon[2] = yon[1] < 0 ? 1e-3 : -1e-3;
    kameraKoy(yon);
  }

  // ---------------------------------------------------------------------------------------
  // Hacim, yüzler, palet, kesit
  // ---------------------------------------------------------------------------------------

  /** @param {VokselDurumu} d @returns {Hacim} */
  function hacimAl(d) {
    const anahtar = `${d.anahtar}:${d.ayrinti}`;
    const var_ = hacimler.get(anahtar);
    if (var_) return var_;
    const katsayi = d.ayrinti === 'kaba' ? kucultmeKatsayisi(d.aralik, KABA_MM) : /** @type {[number, number, number]} */ ([1, 1, 1]);
    const k = etiketKucult(d.etiket, d.boyut, katsayi);
    const t = yuzTamponu(1 << 18);
    yuzleriTopla(k.etiket, k.boyut, 0, k.boyut[2], t);
    const h = {
      etiket: k.etiket, boyut: k.boyut, katsayi,
      aralik: /** @type {[number, number, number]} */ ([d.aralik[0] * katsayi[0], d.aralik[1] * katsayi[1], d.aralik[2] * katsayi[2]]),
      yuzler: t.veri.slice(0, t.sayi * 4),
    };
    // Aynı anda en çok iki hacim bellekte kalır (iki ayrıntı ya da iki set).
    if (hacimler.size >= 2) hacimler.delete(/** @type {string} */ (hacimler.keys().next().value));
    hacimler.set(anahtar, h);
    return h;
  }

  /** @param {VokselDurumu} d */
  function paletYaz(d) {
    if (!c) return;
    const veri = /** @type {Uint8Array} */ (c.palet.image.data);
    for (let no = 0; no < 256; no++) {
      const renk = d.renkler[no];
      veri.set(renk ? [renk[0], renk[1], renk[2], d.gizli.has(no) ? 0 : 255] : [0, 0, 0, 0], no * 4);
    }
    c.palet.needsUpdate = true;
  }

  /** Kesitin hacimdeki (küçültülmüş) dizini ve yanı; kesit yoksa null. */
  function kesitDizini() {
    const k = durum?.kesit;
    if (!k || !hacim) return null;
    const eksen = EKSEN[k.duzlem];
    const c0 = Math.min(hacim.boyut[eksen] - 1, Math.floor(k.dilim / hacim.katsayi[eksen]));
    return { eksen, c: c0, yan: k.yan };
  }

  function kesitYaz() {
    if (!c || !hacim || !durum) return;
    const kd = kesitDizini();
    c.malzeme.uniforms.kesit.value.set(kd ? kd.eksen : 0, kd ? kd.c : 0, kd ? kd.yan : 0);
    // Kapak: kalan yanın kesitteki vokselleri.
    const anahtar = kd ? `${durum.anahtar}:${durum.ayrinti}:${kd.eksen}:${kd.c}:${kd.yan}` : '';
    if (anahtar !== kapakAnahtari) {
      kapakAnahtari = anahtar;
      c.kapak.geometry.dispose();
      c.kapak.geometry = yuzGeometrisi(kd ? kapakYuzleri(hacim.etiket, hacim.boyut, /** @type {0 | 1 | 2} */ (kd.eksen), kd.c, kd.yan) : new Uint16Array(4));
      if (!kd) /** @type {THREE.InstancedBufferGeometry} */ (c.kapak.geometry).instanceCount = 0;
    }
    levhaYaz(kd);
  }

  /**
   * Kesitin gri görüntüsü: özgün hacmin kesiti, kalan yanın kesit yüzüne oturan bir dörtgende.
   * @param {{ eksen: number, c: number, yan: number } | null} kd
   */
  function levhaYaz(kd) {
    if (!c || !hacim || !durum) return;
    const k = durum.kesit;
    if (!kd || !k || !k.goruntu) {
      c.levha.visible = false;
      return;
    }
    const { boyut, aralik } = durum;
    const [nx, ny, nz] = boyut;
    const anahtar = `${durum.anahtar}:${durum.ayrinti}:${k.duzlem}:${k.dilim}:${k.yan}:${hacim.katsayi.join()}`;
    if (anahtar !== goruntuAnahtari || k.gri !== sonGri || !c.levhaDoku) {
      goruntuAnahtari = anahtar;
      sonGri = k.gri;
      // Kesitin piksel düzeni goruntu.js'teki gibidir: aksiyel (x, y), koronal (x, z), sagital (y, z).
      const [en, boy] = k.duzlem === 'aksiyel' ? [nx, ny] : k.duzlem === 'koronal' ? [nx, nz] : [ny, nz];
      const piksel = new Uint8Array(en * boy * 4);
      for (let v = 0; v < boy; v++) {
        for (let u = 0; u < en; u++) {
          const i = k.duzlem === 'aksiyel' ? k.dilim * nx * ny + v * nx + u
            : k.duzlem === 'koronal' ? v * nx * ny + k.dilim * nx + u : v * nx * ny + u * nx + k.dilim;
          const deger = k.gri[durum.kod[i]];
          piksel.set([deger, deger, deger, 255], (v * en + u) * 4);
        }
      }
      c.levhaDoku?.dispose();
      const doku = new THREE.DataTexture(piksel, en, boy, THREE.RGBAFormat);
      doku.colorSpace = THREE.SRGBColorSpace;
      doku.magFilter = THREE.NearestFilter;
      doku.minFilter = THREE.LinearFilter;
      doku.needsUpdate = true;
      c.levhaDoku = doku;
      const malzeme = /** @type {THREE.MeshBasicMaterial} */ (c.levha.material);
      malzeme.map = doku;
      malzeme.needsUpdate = true;
      // Düzlemin yeri: kapakların durduğu sınır (özgün dizinle; hacmin dışına taşmaz).
      const eksen = kd.eksen;
      const sinir = Math.min(boyut[eksen], (kd.c + (kd.yan > 0 ? 0 : 1)) * hacim.katsayi[eksen]);
      const merkez = hacimMerkezi(boyut, aralik);
      const [u, v] = k.duzlem === 'aksiyel' ? [0, 1] : k.duzlem === 'koronal' ? [0, 2] : [1, 2];
      const kose = (/** @type {number} */ a, /** @type {number} */ b) => {
        const p = [0, 0, 0];
        p[eksen] = sinir;
        p[u] = a * boyut[u];
        p[v] = b * boyut[v];
        return diziniDunyaya(p, aralik, merkez);
      };
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...kose(0, 0), ...kose(1, 0), ...kose(1, 1), ...kose(0, 1)]), 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
      geo.setIndex([0, 1, 2, 0, 2, 3]);
      c.levha.geometry.dispose();
      c.levha.geometry = geo;
    }
    c.levha.visible = true;
  }

  // ---------------------------------------------------------------------------------------
  // Seçme ve üzerine gelme: ışın, küçültülmüş etiket hacminde yürür
  // ---------------------------------------------------------------------------------------

  const isinci = new THREE.Raycaster();

  /** @param {PointerEvent | MouseEvent} olay @returns {number | null} */
  function altindaki(olay) {
    if (!c || !hacim || !durum) return null;
    const r = c.tuval.getBoundingClientRect();
    const nokta = new THREE.Vector2(((olay.clientX - r.left) / r.width) * 2 - 1, -((olay.clientY - r.top) / r.height) * 2 + 1);
    isinci.setFromCamera(nokta, c.kamera);
    const merkez = hacimMerkezi(durum.boyut, durum.aralik);
    const o = isinci.ray.origin;
    const y = isinci.ray.direction;
    const bas = dunyadanDizine([o.x, o.y, o.z], hacim.aralik, merkez);
    const yon = dunyadanDizine([y.x, y.y, y.z], hacim.aralik);
    const kd = kesitDizini();
    const gizli = durum.gizli;
    const sonuc = isinYuru(hacim.etiket, hacim.boyut, bas, yon, (e, x, yy, z) => {
      if (gizli.has(e) || !durum?.renkler[e]) return false;
      if (!kd) return true;
      const i = kd.eksen === 0 ? x : kd.eksen === 1 ? yy : z;
      return kd.yan > 0 ? i >= kd.c : i <= kd.c;
    });
    return sonuc ? sonuc.etiket : null;
  }

  /** @param {HTMLCanvasElement} tuval @param {HTMLElement} balon */
  function olaylariKur(tuval, balon) {
    /** @type {{ x: number, y: number, tur: string } | null} */
    let basilan = null;
    let bekleyen = false;
    /** @type {PointerEvent | null} */
    let sonOlay = null;
    const uzerindeYaz = () => {
      bekleyen = false;
      if (!c || !sonOlay) return;
      const no = sonOlay.buttons ? null : altindaki(sonOlay);
      if (no !== uzerinde) {
        uzerinde = no;
        c.malzeme.uniforms.uzerinde.value = no ?? -1;
        iste();
      }
      const ad = no !== null ? g.adi(no) : null;
      if (!ad) {
        balon.hidden = true;
        return;
      }
      balon.textContent = ad.metin;
      balon.lang = ad.dil;
      const r = kap.getBoundingClientRect();
      const w = balon.offsetWidth || 120;
      const h = balon.offsetHeight || 28;
      balon.style.left = `${Math.max(8, Math.min(r.width - w - 8, sonOlay.clientX - r.left + 12))}px`;
      balon.style.top = `${Math.max(8, Math.min(r.height - h - 8, sonOlay.clientY - r.top + 12))}px`;
      balon.hidden = false;
    };
    tuval.addEventListener('pointermove', (olay) => {
      if (olay.pointerType !== 'mouse') return;
      sonOlay = olay;
      if (!bekleyen) {
        bekleyen = true;
        requestAnimationFrame(uzerindeYaz);
      }
    });
    tuval.addEventListener('pointerleave', () => {
      balon.hidden = true;
      if (c && uzerinde !== null) {
        uzerinde = null;
        c.malzeme.uniforms.uzerinde.value = -1;
        iste();
      }
    });
    tuval.addEventListener('pointerdown', (olay) => {
      basilan = { x: olay.clientX, y: olay.clientY, tur: olay.pointerType };
      balon.hidden = true;
    });
    tuval.addEventListener('pointerup', (olay) => {
      const b = basilan;
      basilan = null;
      if (!b) return;
      const esik = b.tur === 'mouse' ? 5 : 10;
      if (Math.hypot(olay.clientX - b.x, olay.clientY - b.y) > esik) return;
      const no = altindaki(olay);
      g.secildi(no !== null && no === durum?.secili ? null : no);
    });
  }

  return {
    /**
     * Durumu çizer: hacim ya da ayrıntı değiştiyse yüzler yeniden kurulur; palet, seçim ve kesit güncellenir.
     * @param {VokselDurumu} d
     */
    ciz(d) {
      const ilk = !c;
      if (ilk && !kur()) return;
      if (!c) return;
      const oncekiSet = durum?.anahtar;
      durum = d;
      const h = hacimAl(d);
      if (h !== hacim) {
        hacim = h;
        c.govde.geometry.dispose();
        c.govde.geometry = yuzGeometrisi(h.yuzler);
        c.malzeme.uniforms.aralik.value.set(h.aralik[0], h.aralik[1], h.aralik[2]);
        const m0 = hacimMerkezi(d.boyut, d.aralik);
        c.malzeme.uniforms.merkez.value.set(m0[0], m0[1], m0[2]);
        kapakAnahtari = '-';
        goruntuAnahtari = '-';
      }
      paletYaz(d);
      c.malzeme.uniforms.secili.value = d.secili ?? -1;
      kesitYaz();
      if (ilk || oncekiSet !== d.anahtar) ondenBak();
      iste();
    },
    ondenBak,
    kesiteBak,
    /** Ekrandan çıkınca: çizim bağlamı ve bellek bırakılır; sonraki çizimde yeniden kurulur. */
    birak() {
      if (!c) return;
      c.gozcu.disconnect();
      c.denetim.dispose();
      c.govde.geometry.dispose();
      c.kapak.geometry.dispose();
      c.levha.geometry.dispose();
      /** @type {THREE.MeshBasicMaterial} */ (c.levha.material).dispose();
      c.levhaDoku?.dispose();
      c.malzeme.dispose();
      c.palet.dispose();
      c.cizici.dispose();
      c.cizici.forceContextLoss();
      c = null;
      hacim = null;
      durum = null;
      uzerinde = null;
      kapakAnahtari = '';
      goruntuAnahtari = '';
      kap.replaceChildren();
    },
  };
}
