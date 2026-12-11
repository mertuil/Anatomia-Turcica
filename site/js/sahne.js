// @ts-check
// 3B sahne: çizici, kamera, ışıklar, döndürme-yakınlaştırma-kaydırma ve kamera
// geçişleri. Yapı bilgisi içermez; hangi ağın ne olduğunu gorunum.js bilir.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * @typedef {{ ust: number, sag: number, alt: number, sol: number }} KenarPayi
 *   Arayüzün tuvalin üstünü kapattığı kenar genişlikleri (CSS pikseli).
 */

const ONDEN = new THREE.Vector3(0, 0, 1); // glTF ekseninde +Z hastanın önüdür
const ARKADAN = new THREE.Vector3(0, 0, -1);
/** Boşta dönüş (8. faz): kullanıcı bu kadar süre (ms) kameraya dokunmazsa model yavaşça döner. */
const BOSTA_BEKLEME = 6000;
/** Boşta dönüşün hızı (OrbitControls autoRotateSpeed): 1, 60 saniyede bir tur. */
const BOSTA_HIZI = 1;
/** Zemin gölgesinin çizim katmanı: öbür geçişlerden önce, derinlik yazmadan çizilir. */
const GOLGE_KATMANI = 27;

/**
 * Üst geçişte derinlik yazan ağların (kemikler) çizim katmanı. Görünüm bu ağları kendi
 * katmanlarına ek olarak bu katmana da koyar (gorunum.js, ortucu).
 */
export const ORTUCU_KATMANI = 30;
/**
 * Üst geçişte çizilenlerin (kas yapışma alanları, yapisma-arayuz.js; kemik işaretleri,
 * isaret-arayuz.js) çizim katmanı.
 */
export const UST_KATMAN = 31;

export class Sahne {
  /**
   * @param {HTMLCanvasElement} tuval
   * @param {() => KenarPayi} kenarPayi Arayüzün o anki kenar paylarını veren işlev
   */
  constructor(tuval, kenarPayi) {
    this.tuval = tuval;
    this.kenarPayi = kenarPayi;
    this.cizici = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.cizici.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.cizici.setClearColor(0x000000, 0);

    this.sahne = new THREE.Scene();
    this.kamera = new THREE.PerspectiveCamera(30, 1, 0.005, 40);
    this.kamera.position.set(0, 0.9, 5);
    this.sahne.add(this.kamera);

    // Işık (306): zayıf bir gök ışığı, kamerayla birlikte dönen sol üstten bir ana ışık, sağdan
    // hafif bir dolgu ve arkadan bir kenar ışığı. Gök ışığı düşük tutulur ki yüzeyler düz ve
    // soluk görünmesin; kabartılar ana ışığın gölgesiyle okunur, kenar ışığı şekli zeminden ayırır.
    const gokIsigi = new THREE.HemisphereLight(0xfff6e8, 0x2e2820, 0.5);
    this.sahne.add(gokIsigi);
    /** @type {[number, number, number, number, number][]} renk, güç, konum (kameraya göre) */
    const isiklar = [
      [0xfff1dc, 3.4, -0.9, 0.8, 0.7],
      [0xdfe8ff, 0.7, 0.9, -0.1, 0.6],
      [0xffffff, 1.4, 0.3, 0.8, -3],
    ];
    const yonlu = isiklar.map(([renk, guc, x, y, z]) => {
      const isik = new THREE.DirectionalLight(renk, guc);
      isik.position.set(x, y, z);
      this.kamera.add(isik);
      this.kamera.add(isik.target);
      isik.target.position.set(0, 0, -1);
      return isik;
    });
    // Saydam sistemler ayrı çizim katmanlarında çizilir (aşağıda cizHepsi); ışıklar hepsinde yanar.
    gokIsigi.layers.enableAll();
    for (const isik of yonlu) isik.layers.enableAll();

    /**
     * Saydam çizilen sistemlerin çizim katmanları, derinden yüzeye doğru (gorunum.js doldurur).
     * @type {number[]}
     */
    this.saydamKatmanlar = [];
    /**
     * Saydam sistemin en öndeki yüzeyini bulmak için: yalnız derinlik yazar, renk yazmaz.
     * Derinlik çok az geriye kaydırılır ki ardından gelen renk geçişi, iki gölgelendiricinin
     * hesabı son basamakta ayrışsa da en öndeki yüzeyde kesin çizilsin.
     */
    this.derinlikMalzemesi = new THREE.MeshBasicMaterial({
      colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: 4,
    });
    /**
     * Üst geçiş: her şey çizildikten sonra derinlik silinir, yalnız ORTUCU_KATMANI'ndaki
     * ağların (kemiklerin) derinliği yazılır ve UST_KATMAN'daki ağlar çizilir. Böylece kas
     * yapışma alanı üstündeki kasın içinden görünür, kemiğin arkasında kalınca görünmez.
     * Kemik derinliği yüzeye eğik bakıldıkça daha çok geriye kaydırılır: alanlar kemiğin
     * yüzeyinden çok az yukarıdadır, hafif düzeyin sadeleştirilmiş kemiği onları örtmesin.
     */
    this.ustGecis = false;
    /** Üst geçişi isteyen çizimler (ustGecisIste) @type {Set<string>} */
    this.ustIsteyenler = new Set();
    this.ortucuMalzemesi = new THREE.MeshBasicMaterial({
      colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8,
    });

    this.kontrol = new OrbitControls(this.kamera, tuval);
    this.kontrol.enableDamping = true;
    this.kontrol.dampingFactor = 0.12;
    this.kontrol.rotateSpeed = 0.9;
    this.kontrol.zoomSpeed = 1.1;
    this.kontrol.zoomToCursor = true;
    this.kontrol.minDistance = 0.04;
    this.kontrol.maxDistance = 9;
    this.kontrol.target.set(0, 0.9, 0);
    /**
     * Kullanıcının kamerayı kaç kez tutup oynattığı. Bir iş bitince (model indirilince)
     * kamerayı yeniden yerleştirmeden önce bakılır: bu arada kullanıcı kamerayı oynatmışsa
     * kamera yerinde bırakılır.
     */
    this.elleHareket = 0;
    this.kontrol.addEventListener('start', () => {
      this.gecis = null; // kullanıcı tuttuğunda kamera geçişi bırakılır
      this.elleHareket++;
      this.sonHareket = performance.now();
      this.kontrol.autoRotate = false;
    });
    this.kontrol.addEventListener('end', () => {
      this.sonHareket = performance.now();
    });
    this.kontrol.autoRotateSpeed = BOSTA_HIZI;
    /** Boşta dönüşe izin var mı (bostaDonus) ve kullanıcının kamerayı son oynattığı an */
    this.bostaIzin = false;
    this.sonHareket = performance.now();
    /** Bir önceki karenin zamanı (boşta dönüşün açısı geçen süreye göre hesaplanır) */
    this.sonKare = 0;

    // Zemin gölgesi: ayakların altında yumuşak bir leke. Işıkla hesaplanmaz; ortası koyu,
    // kenarı saydam bir doku yere serilir (8. faz).
    const golgeTuvali = document.createElement('canvas');
    golgeTuvali.width = golgeTuvali.height = 128;
    const gc = /** @type {CanvasRenderingContext2D} */ (golgeTuvali.getContext('2d'));
    const egim = gc.createRadialGradient(64, 64, 0, 64, 64, 64);
    egim.addColorStop(0, 'rgba(0,0,0,1)');
    egim.addColorStop(0.45, 'rgba(0,0,0,0.55)');
    egim.addColorStop(1, 'rgba(0,0,0,0)');
    gc.fillStyle = egim;
    gc.fillRect(0, 0, 128, 128);
    this.golge = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(golgeTuvali), transparent: true, depthWrite: false, opacity: 0.26 }),
    );
    this.golge.layers.set(GOLGE_KATMANI);
    this.golge.visible = false;
    this.sahne.add(this.golge);
    // Denetim kamerayı kendi olaylarında da (tekerlek, sürükleme, dokunma, klavye) hemen
    // günceller. Tekerlekle yakınlaştırmanın sönümü olmadığı için bu değişiklik karedeki
    // update() çağrısına kalmaz; o çağrı false döner. Her değişiklik 'change' olayıyla
    // bildirilir: burada yalnız çizim istenir, çizim yine karede ve karede en çok bir kez
    // yapılır.
    this.kontrol.addEventListener('change', () => {
      this.kirli = true;
    });

    this.isin = new THREE.Raycaster();
    this.isin.layers.enableAll();
    this.kirli = true;
    /**
     * Kamera geçişi. donus verilmişse kamera hedefin çevresinde döner (sigdir, donerek): yön küresel
     * olarak, uzaklık doğrusal değişir; yoksa konum doğrusal değişir.
     * @type {null | { t0: number, sure: number, p0: THREE.Vector3, p1: THREE.Vector3, h0: THREE.Vector3, h1: THREE.Vector3,
     *   donus?: { y0: THREE.Vector3, q: THREE.Quaternion, r0: number, r1: number } }}
     */
    this.gecis = null;
    /** Her çizimden sonra çağrılanlar (sahnedeki noktalara bağlı arayüz öğeleri için) @type {Set<() => void>} */
    this.cizimSonrasi = new Set();
    this.azHareket = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    this.boyutla();
    new ResizeObserver(() => this.boyutla()).observe(tuval.parentElement ?? tuval);
    this.cizici.setAnimationLoop((/** @type {number} */ zaman) => this.kare(zaman));
  }

  /** Sahnenin yeniden çizilmesini ister. */
  ciz() {
    this.kirli = true;
  }

  boyutla() {
    const kap = this.tuval.parentElement ?? this.tuval;
    const w = Math.max(1, kap.clientWidth);
    const h = Math.max(1, kap.clientHeight);
    this.cizici.setSize(w, h, false);
    this.kamera.aspect = w / h;
    this.kamera.updateProjectionMatrix();
    this.kirli = true;
  }

  /** @param {number} zaman */
  kare(zaman) {
    if (this.gecis) {
      const g = this.gecis;
      const k = Math.min(1, (zaman - g.t0) / g.sure);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      this.kontrol.target.lerpVectors(g.h0, g.h1, e);
      if (g.donus) {
        const yon = g.donus.y0.clone().applyQuaternion(new THREE.Quaternion().slerp(g.donus.q, e));
        this.kamera.position.copy(this.kontrol.target).addScaledVector(yon, g.donus.r0 + (g.donus.r1 - g.donus.r0) * e);
      } else {
        this.kamera.position.lerpVectors(g.p0, g.p1, e);
      }
      if (k >= 1) this.gecis = null;
      this.kirli = true;
    }
    // Boşta dönüş: izin varsa, kamera geçişi yoksa ve kullanıcı bir süredir dokunmadıysa
    const dt = this.sonKare ? Math.min(0.1, (zaman - this.sonKare) / 1000) : 0;
    this.sonKare = zaman;
    this.kontrol.autoRotate = this.bostaIzin && !this.gecis && zaman - this.sonHareket > BOSTA_BEKLEME;
    // Sönüm sürerken kamerayı ilerletir; kamera değişirse 'change' çizim ister
    this.kontrol.update(this.kontrol.autoRotate ? dt : null);
    if (this.kirli) {
      this.cizHepsi();
      this.kirli = false;
      for (const f of this.cizimSonrasi) f();
    }
  }

  /**
   * Üst geçişi bir çizim için açar ya da kapatır. Geçiş, onu isteyen bir çizim kaldıkça açık
   * kalır (kas yapışma alanları ve kemik işaretleri birlikte görünebilir).
   * @param {string} kim
   * @param {boolean} acik
   */
  ustGecisIste(kim, acik) {
    if (acik) this.ustIsteyenler.add(kim);
    else this.ustIsteyenler.delete(kim);
    this.ustGecis = this.ustIsteyenler.size > 0;
    this.kirli = true;
  }

  /**
   * Sahneyi çizer. Saydam sistem ve üst geçiş yoksa tek geçiştir. Varsa önce opak her şey
   * çizilir; sonra her saydam sistem iki adımda eklenir: ilk adım sistemin yalnız
   * derinliğini yazar, ikinci adım rengini yalnız en öndeki yüzeyde karıştırır. Böylece
   * saydam bir kasın içinden arkasındaki kaslar üst üste binerek değil, altındaki kemik tek
   * kat olarak görünür; çizim sırasına bağlı titreme de olmaz. En son üst geçiş gelir
   * (yukarıda, ustGecis).
   */
  cizHepsi() {
    const c = this.cizici;
    this.kamera.layers.set(0);
    if (!this.saydamKatmanlar.length && !this.ustGecis && !this.golge.visible) {
      c.autoClear = true;
      c.render(this.sahne, this.kamera);
      return;
    }
    c.autoClear = false;
    c.clear();
    if (this.golge.visible) {
      // Gölge derinlik yazmaz: ardından çizilen model onu her yerde örter.
      this.kamera.layers.set(GOLGE_KATMANI);
      c.render(this.sahne, this.kamera);
      this.kamera.layers.set(0);
    }
    c.render(this.sahne, this.kamera);
    for (const katman of this.saydamKatmanlar) {
      this.kamera.layers.set(katman);
      this.sahne.overrideMaterial = this.derinlikMalzemesi;
      c.render(this.sahne, this.kamera);
      this.sahne.overrideMaterial = null;
      c.render(this.sahne, this.kamera);
    }
    if (this.ustGecis) {
      c.clearDepth();
      this.kamera.layers.set(ORTUCU_KATMANI);
      this.sahne.overrideMaterial = this.ortucuMalzemesi;
      c.render(this.sahne, this.kamera);
      this.sahne.overrideMaterial = null;
      this.kamera.layers.set(UST_KATMAN);
      c.render(this.sahne, this.kamera);
    }
    this.kamera.layers.set(0);
    c.autoClear = true;
  }

  /**
   * Sahneyi verilen yönlerden, dik izdüşümle küçük bir tampona çizer ve her çizimde
   * renklerin kaç piksel kapladığını sayar. Ağlar önceden kimlik rengiyle boyanmış
   * ve 0. çizim katmanına alınmış olmalıdır (gorunum.js, erisilebilirler); renk 0
   * boş zemindir.
   * @param {THREE.Box3} kutu Çizilecek ağların sınır kutusu
   * @param {THREE.Vector3[]} yonler Hedeften kameraya doğru yönler
   * @param {number} [enBuyukKenar] Tamponun uzun kenarı (piksel)
   * @param {number} [uzaklik] Kameranın kutunun ortasına uzaklığı; verilmezse kutunun çapı. Kutunun
   *   dışında kalıp kameranın önüne düşen ağlar da (yapıyı örten kaslar, deri) böylece sayılır.
   * @returns {{ sayim: Map<number, number>, pikselAlani: number }[]} Her yön için: renk -> piksel sayısı; bir pikselin alanı (m²)
   */
  kimlikSay(kutu, yonler, enBuyukKenar = 1024, uzaklik = 0) {
    /** @type {{ sayim: Map<number, number>, pikselAlani: number }[]} */
    const sonuc = [];
    if (kutu.isEmpty()) return sonuc;
    const c = this.cizici;
    const merkez = kutu.getCenter(new THREE.Vector3());
    const yaricap = Math.max(0.01, kutu.getSize(new THREE.Vector3()).length() / 2);
    const kamera = new THREE.OrthographicCamera();
    const hedef = new THREE.WebGLRenderTarget(8, 8, { depthBuffer: true });
    const eskiHedef = c.getRenderTarget();
    const eskiRenk = c.getClearColor(new THREE.Color());
    const eskiAlfa = c.getClearAlpha();
    const kose = new THREE.Vector3();
    try {
      for (const yon of yonler) {
        const bakis = yon.clone().normalize();
        kamera.up.set(0, 1, 0);
        if (Math.abs(bakis.y) > 0.99) kamera.up.set(0, 0, -1);
        const mesafe = Math.max(yaricap * 2, uzaklik);
        kamera.position.copy(merkez).addScaledVector(bakis, mesafe);
        kamera.lookAt(merkez);
        kamera.updateMatrixWorld(true);
        const sag = new THREE.Vector3().setFromMatrixColumn(kamera.matrixWorld, 0);
        const ust = new THREE.Vector3().setFromMatrixColumn(kamera.matrixWorld, 1);
        let ex = 0;
        let ey = 0;
        for (let i = 0; i < 8; i++) {
          kose.set(i & 1 ? kutu.max.x : kutu.min.x, i & 2 ? kutu.max.y : kutu.min.y, i & 4 ? kutu.max.z : kutu.min.z).sub(merkez);
          ex = Math.max(ex, Math.abs(kose.dot(sag)));
          ey = Math.max(ey, Math.abs(kose.dot(ust)));
        }
        ex = Math.max(ex, 0.005) * 1.02;
        ey = Math.max(ey, 0.005) * 1.02;
        const olcek = enBuyukKenar / (2 * Math.max(ex, ey)); // metre başına piksel
        const w = Math.max(8, Math.ceil(2 * ex * olcek));
        const h = Math.max(8, Math.ceil(2 * ey * olcek));
        kamera.left = -ex;
        kamera.right = ex;
        kamera.top = ey;
        kamera.bottom = -ey;
        kamera.near = 0.001;
        kamera.far = mesafe + yaricap * 2 + 0.01;
        kamera.updateProjectionMatrix();
        hedef.setSize(w, h);
        c.setRenderTarget(hedef);
        c.setClearColor(0x000000, 1);
        c.clear();
        c.render(this.sahne, kamera);
        const tampon = new Uint8Array(w * h * 4);
        c.readRenderTargetPixels(hedef, 0, 0, w, h, tampon);
        /** @type {Map<number, number>} */
        const sayim = new Map();
        for (let i = 0; i < tampon.length; i += 4) {
          const renk = tampon[i] | (tampon[i + 1] << 8) | (tampon[i + 2] << 16);
          if (renk) sayim.set(renk, (sayim.get(renk) ?? 0) + 1);
        }
        sonuc.push({ sayim, pikselAlani: 1 / (olcek * olcek) });
      }
    } finally {
      c.setRenderTarget(eskiHedef);
      c.setClearColor(eskiRenk, eskiAlfa);
      hedef.dispose();
      this.kirli = true;
    }
    return sonuc;
  }

  /**
   * sigdir'in kamerayı götüreceği yer; kamerayı oynatmaz. Seçenekleri sigdir'deki gibidir.
   * Kutu boşsa null.
   * @param {THREE.Box3} kutu
   * @param {{ yon?: THREE.Vector3 | null, pay?: number, enKucuk?: number, ortaya?: boolean }} [secenek]
   * @returns {{ hedef: THREE.Vector3, konum: THREE.Vector3, bakis: THREE.Vector3, uzaklik: number } | null}
   */
  sigdirmeYeri(kutu, { yon = null, pay = 1.12, enKucuk = 0.012, ortaya = false } = {}) {
    if (kutu.isEmpty()) return null;
    const bakis = (yon ?? this.kamera.position.clone().sub(this.kontrol.target)).clone().normalize();
    if (bakis.lengthSq() === 0) bakis.copy(ONDEN);
    // Kameranın sağ ve yukarı eksenleri
    const yukari = new THREE.Vector3(0, 1, 0);
    const sagEksen = new THREE.Vector3().crossVectors(yukari, bakis);
    if (sagEksen.lengthSq() < 1e-8) sagEksen.set(1, 0, 0);
    sagEksen.normalize();
    const ustEksen = new THREE.Vector3().crossVectors(bakis, sagEksen).normalize();

    // Kutunun bu eksenlerdeki yarı genişlikleri
    const merkez = kutu.getCenter(new THREE.Vector3());
    let ex = 0;
    let ey = 0;
    let ez = 0;
    /** Köşelerin eksenlerdeki konumları: [sağa, yukarı, kameraya doğru] */
    const koseler = [];
    const kose = new THREE.Vector3();
    for (let i = 0; i < 8; i++) {
      kose.set(i & 1 ? kutu.max.x : kutu.min.x, i & 2 ? kutu.max.y : kutu.min.y, i & 4 ? kutu.max.z : kutu.min.z).sub(merkez);
      const k = [kose.dot(sagEksen), kose.dot(ustEksen), kose.dot(bakis)];
      koseler.push(k);
      ex = Math.max(ex, Math.abs(k[0]));
      ey = Math.max(ey, Math.abs(k[1]));
      ez = Math.max(ez, Math.abs(k[2]));
    }

    // Görünür alan: tuvalden arayüzün kapattığı kenarlar düşülür.
    const w = this.tuval.clientWidth || 1;
    const h = this.tuval.clientHeight || 1;
    const kp = this.kenarPayi();
    const gw = Math.max(120, w - kp.sol - kp.sag);
    const gh = Math.max(120, h - kp.ust - kp.alt);
    const tanV = Math.tan(THREE.MathUtils.degToRad(this.kamera.fov) / 2);
    // Her köşe görünür alana sığmalı: köşe kameraya z kadar yakınsa (z > 0) uzaklık - z'de
    // durur. En büyük yükseklik ile en büyük derinliği ayrı ayrı toplamak bedeni gereğinden
    // küçük gösteriyordu (306).
    const ky = (h * pay) / (tanV * gh);
    const kx = (h * pay) / (tanV * gw);
    // Çok küçük yapılar (enKucuk) gereğinden fazla yakınlaşmasın.
    let gereken = enKucuk * Math.max(ky, kx) + ez;
    for (const [x, y, z] of koseler) gereken = Math.max(gereken, Math.abs(y) * ky + z, Math.abs(x) * kx + z);
    const uzaklik = Math.min(this.kontrol.maxDistance, Math.max(this.kontrol.minDistance * 1.5, gereken));

    // Nesne, görünür alanın ortasında dursun diye hedef noktası kaydırılır. ortaya: nesne yan
    // paylara (panellere) değmeden sayfanın ortasına sığıyorsa yatayda sayfanın ortasında kalır
    // (geniş düzende Sistemler paneli açıkken beden ekranın ortasında durur; 8. faz).
    const pikselBasina = (2 * uzaklik * tanV) / h;
    let kaymaX = ((kp.sol - kp.sag) / 2) * pikselBasina;
    if (ortaya && uzaklik > ez) {
      const yariGenislik = (ex * h) / (2 * tanV * (uzaklik - ez));
      const bosluk = 16;
      if (w / 2 - yariGenislik >= kp.sol + bosluk && w / 2 + yariGenislik <= w - kp.sag - bosluk) kaymaX = 0;
    }
    const kaymaY = ((kp.ust - kp.alt) / 2) * pikselBasina;
    const hedef = merkez.clone().addScaledVector(sagEksen, -kaymaX).addScaledVector(ustEksen, kaymaY);
    const konum = hedef.clone().addScaledVector(bakis, uzaklik);
    return { hedef, konum, bakis, uzaklik };
  }

  /**
   * Kamerayı, verilen kutu görünür alana sığacak biçimde yerleştirir.
   * @param {THREE.Box3} kutu
   * @param {{ yon?: THREE.Vector3 | null, pay?: number, sure?: number, enKucuk?: number, donerek?: boolean, ortaya?: boolean }} [secenek]
   *   yon: hedeften kameraya doğru birim vektör; verilmezse o anki bakış yönü korunur.
   *   enKucuk: kutunun her yöndeki en küçük yarı genişliği (metre); çok küçük yapılarda
   *   (kulak kemikçikleri) kamera burnunun dibine girmesin.
   *   donerek: geçişte kamera hedefin çevresinde döner (bakış yönü çok değişince, örneğin kemik
   *   işaretini öne alırken); doğrusal geçişte olduğu gibi yapının içinden geçmez.
   *   ortaya: sığıyorsa yatayda sayfanın ortasında durur (sigdirmeYeri).
   */
  sigdir(kutu, { yon = null, pay = 1.12, sure = 420, enKucuk = 0.012, donerek = false, ortaya = false } = {}) {
    const yer = this.sigdirmeYeri(kutu, { yon, pay, enKucuk, ortaya });
    if (!yer) return;
    const { hedef, konum, bakis, uzaklik } = yer;

    if (sure <= 0 || this.azHareket) {
      this.gecis = null;
      this.kamera.position.copy(konum);
      this.kontrol.target.copy(hedef);
      this.kontrol.update();
    } else {
      this.gecis = {
        t0: performance.now(), sure,
        p0: this.kamera.position.clone(), p1: konum,
        h0: this.kontrol.target.clone(), h1: hedef,
      };
      const y0 = this.kamera.position.clone().sub(this.kontrol.target);
      const r0 = y0.length();
      if (donerek && r0 > 1e-9) {
        y0.divideScalar(r0);
        this.gecis.donus = { y0, q: new THREE.Quaternion().setFromUnitVectors(y0, bakis), r0, r1: uzaklik };
      }
    }
    this.kirli = true;
  }

  /**
   * Boşta dönüşü açar ya da kapatır: açıkken kullanıcı bir süre kameraya dokunmazsa model kendi
   * çevresinde yavaşça döner, ilk dokunuşta durur. Hareketi azaltma tercihinde hiç dönmez.
   * @param {boolean} acik
   */
  bostaDonus(acik) {
    const izin = acik && !this.azHareket;
    if (izin && !this.bostaIzin) this.sonHareket = performance.now();
    this.bostaIzin = izin;
    if (!izin) this.kontrol.autoRotate = false;
  }

  /**
   * Zemin gölgesini kutunun altına serer; kutu verilmezse gölge kalkar.
   * @param {THREE.Box3 | null} kutu
   */
  zeminGolgesi(kutu) {
    const goster = kutu !== null && !kutu.isEmpty();
    if (goster) {
      const orta = kutu.getCenter(new THREE.Vector3());
      this.golge.position.set(orta.x, kutu.min.y - 0.003, orta.z);
      this.golge.scale.set(Math.max(0.3, (kutu.max.x - kutu.min.x) * 0.7), 1, Math.max(0.2, (kutu.max.z - kutu.min.z) * 1.15));
    }
    if (goster || this.golge.visible) this.kirli = true;
    this.golge.visible = goster;
  }

  /**
   * Kameranın o anki pozu (quizde doğru yapıya gidip geri dönmek için).
   * @returns {{ konum: THREE.Vector3, hedef: THREE.Vector3 }}
   */
  pozAl() {
    return { konum: this.kamera.position.clone(), hedef: this.kontrol.target.clone() };
  }

  /**
   * Kaydedilmiş poza döner.
   * @param {{ konum: THREE.Vector3, hedef: THREE.Vector3 }} poz
   * @param {number} [sure]
   */
  pozaGit(poz, sure = 360) {
    if (sure <= 0 || this.azHareket) {
      this.gecis = null;
      this.kamera.position.copy(poz.konum);
      this.kontrol.target.copy(poz.hedef);
      this.kontrol.update();
    } else {
      this.gecis = {
        t0: performance.now(), sure,
        p0: this.kamera.position.clone(), p1: poz.konum.clone(),
        h0: this.kontrol.target.clone(), h1: poz.hedef.clone(),
      };
    }
    this.kirli = true;
  }

  /**
   * Önden görünüm: hasta karşıdan görülür (hastanın sağı ekranın solunda).
   * @param {THREE.Box3} kutu
   * @param {number} [sure]
   * @param {number} [pay] Açılıştaki bütün beden ekranı doldursun diye 1,03; düğme daha geniş
   *   bir pay verir ki izole edilmiş tek yapı çubukların altına girmesin.
   */
  ondenBak(kutu, sure = 420, pay = 1.03) {
    this.sigdir(kutu, { yon: ONDEN, pay, sure, ortaya: true });
  }

  /**
   * Hazır sahnenin görünümü: kamera önden, sırt bölgesinde arkadan (hastanın sağı ekranın
   * sağında) sahnenin asıl yapılarına bakar. Küçük odakta (dirsekte tek bir ven) çevresi de
   * görünsün diye kutu her yönde en az 8 cm sayılır.
   * @param {THREE.Box3} kutu
   * @param {'on' | 'arka'} yon
   */
  sahneyeBak(kutu, yon) {
    this.sigdir(kutu, { yon: yon === 'arka' ? ARKADAN : ONDEN, pay: 1.12, enKucuk: 0.04, ortaya: true });
  }

  /**
   * Ekrandaki noktadan sahneye ışın gönderir; en öndeki nesneyi döndürür.
   * @param {number} x Tuvale göre CSS pikseli
   * @param {number} y
   * @param {THREE.Object3D[]} nesneler
   * @returns {THREE.Object3D | null}
   */
  isinla(x, y, nesneler) {
    const w = this.tuval.clientWidth || 1;
    const h = this.tuval.clientHeight || 1;
    this.isin.setFromCamera(new THREE.Vector2((x / w) * 2 - 1, -(y / h) * 2 + 1), this.kamera);
    // Kesit varken (kesit-arayuz.js) kesilip atılan yarıdaki yüzeyler tıklanmaz.
    const duzlemler = this.cizici.clippingPlanes;
    const carpan = this.isin.intersectObjects(nesneler, false).filter((/** @type {{ point: THREE.Vector3 }} */ c) => duzlemler.every((/** @type {THREE.Plane} */ d) => d.distanceToPoint(c.point) >= 0));
    return carpan.length ? carpan[0].object : null;
  }
}
