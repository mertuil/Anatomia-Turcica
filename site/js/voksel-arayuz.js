// @ts-check
// Küp (voksel) görünümü (7. faz). Görünen yapılar, sahneye hizalı bir ızgaranın küpleriyle
// çizilir; küp boyu seçilir. Küp küçüldükçe ayrıntı artar: BT ve MR görüntüsü de böyle küplerden
// (voksel) oluşur.
//
// Küpler her ağın çocuğu olan bir InstancedMesh'tir: ağ gizlenince küpleri de gizlenir, hareket
// aracı kemiği döndürünce küpleri de onunla döner. Asıl ağ, kameranın çizmediği bir katmana alınır
// ama tıklanmaya devam eder (tıklama ışını bütün katmanlara bakar); ışın ağın yerine küplerine
// çarpar, böylece seçilen yapı ekranda görünen küptür (orbitanın boşluğundan içeri girip arkadaki
// kemiğe çarpmaz). Görünüm her uygulandığında
// (gorunum.js, uygulamaSonrasi) küplere ağın malzemesi ve katmanı geçer: seçim, üzerinde, saydam
// sistem ve kesit boyaması küplerde de görünür. Küpün rengi, hücreye düşen yüzeyin köşe renginden
// alınır (kemik ve eklem kıkırdağı ayrı renkte kalır). Görünen yapılar değişince küpler yeniden
// kurulur.
//
// Bu dosya ilk açılışta inmez: panel ilk açılınca ana.js yükler (tembel panel). Saf mantık
// voksel.js'tedir.
import * as THREE from 'three';
import { adresKur } from './adres.js';
import { doldur, el, simge } from './dom.js';
import { disHucreler, hucreOrtasi, izgaraKur, yuzeyHucreleri } from './voksel.js';

/**
 * @typedef {import('./sahne.js').Sahne} Sahne
 * @typedef {import('./gorunum.js').Gorunum} Gorunum
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 * @typedef {'kaba' | 'orta' | 'ince'} Cozunurluk
 */

/** Küplere çevrilen ağların alındığı katman: kamera çizmez, tıklama ışını yine çarpar. */
const GIZLI_KATMAN = 28;
/** Küp boyu seçenekleri: görünen yapıların sınır kutusunun uzun kenarındaki küp sayısı. */
const COZUNURLUKLER = Object.freeze({ kaba: 64, orta: 128, ince: 256 });
/** @type {readonly Cozunurluk[]} */
const COZUNURLUK_SIRASI = ['kaba', 'orta', 'ince'];
/** Hesap bu uzunlukta (ms) dilimlerle yapılır; aralarda sayfa yanıt verir. */
const DILIM = 24;
/** Görünen yapılar değişince küpler bu kadar bekledikten sonra (ms) yeniden kurulur. */
const BEKLEME = 250;

/** Birim küp; köşe rengi beyazdır, küpün rengi örneğin renginden gelir (instanceColor). */
function kupGeometrisi() {
  const g = new THREE.BoxGeometry(1, 1, 1);
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
  return g;
}

/**
 * Köşe konumları düz bir dizi olarak; nicemlenmiş ya da iç içe dizilmiş öznitelik de okunur.
 * @param {any} oznitelik THREE.BufferAttribute
 * @returns {ArrayLike<number>}
 */
function konumDizisi(oznitelik) {
  if (!oznitelik.isInterleavedBufferAttribute && !oznitelik.normalized && oznitelik.itemSize === 3
    && oznitelik.array instanceof Float32Array) return oznitelik.array;
  const d = new Float32Array(oznitelik.count * 3);
  for (let i = 0; i < oznitelik.count; i++) {
    d[i * 3] = oznitelik.getX(i);
    d[i * 3 + 1] = oznitelik.getY(i);
    d[i * 3 + 2] = oznitelik.getZ(i);
  }
  return d;
}

/**
 * @param {{ kap: HTMLElement, m: Ceviri, dil: 'tr' | 'en', gorunum: Gorunum, kapat: () => void, degisti: () => void }} g
 *   m: araç metinleri (arac-dil.js); degisti: küpler açılınca ya da kalkınca (araç düğmesinin durumu için)
 */
export function vokselPaneliKur(g) {
  const { kap, m, gorunum } = g;
  const sayi = new Intl.NumberFormat(g.dil === 'en' ? 'en-GB' : 'tr-TR', { maximumFractionDigits: 1 });
  /** @type {Cozunurluk} */
  let cozunurluk = 'orta';
  let etkin = false;
  /** Son kurulumun ağları ve küpleri (küpü kalmayan ağda null). @type {Map<any, any>} */
  let kupler = new Map();
  /** Son kurulumdaki ağ -> geometri eşlemesi (bölge boyama gibi geometri değişimlerini algılar). @type {Map<any, any>} */
  let geometriler = new Map();
  /** Son kurulumun küp kenarı (m) ve küp sayısı. */
  let ozet = { boyut: 0, sayi: 0 };
  /** Kurulum belirteci: sonradan biten eski hesap sonucunu yazmasın. */
  let hesapNo = 0;
  let hesaplaniyor = false;
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let sayac;

  /** Şu an çizilen ağlar (gorunum.uygula()'dan sonra ag.visible doğrudur). */
  const cizilenler = () => [...gorunum.aglar.values()].filter((ag) => ag.visible);

  /** @param {Map<any, any>} harita */
  function birakKupler(harita) {
    for (const [ag, kup] of harita) {
      delete ag.raycast; // ağ kendi ışın sınamasına döner (THREE.Mesh.prototype.raycast)
      if (!kup) continue;
      kup.removeFromParent();
      kup.geometry.dispose();
      kup.dispose();
    }
  }

  /**
   * Ağın ışın sınaması küplerine yönelir; çarpma yine ağın adına yazılır (gorunum.isinla ağın
   * adını okur). Küpü kalmayan ağ tıklanmaz.
   * @param {any} ag
   * @param {any} kup
   */
  function isinKuplere(ag, kup) {
    ag.raycast = (/** @type {any} */ isin, /** @type {any[]} */ carpanlar) => {
      if (!kup) return;
      const once = carpanlar.length;
      THREE.InstancedMesh.prototype.raycast.call(kup, isin, carpanlar);
      for (let i = once; i < carpanlar.length; i++) carpanlar[i].object = ag;
    };
  }

  /** Görünüm uygulandıktan sonra: küplere ağın malzemesi ve katmanı geçer, ağ gizli katmana alınır. */
  function esitle() {
    if (!etkin) return;
    // Seçili yapının öbür yapıların arkasından görünen izi asıl ağın biçimindedir; küplerde kalkar.
    for (const o of gorunum.ortuler) o.visible = false;
    for (const [ag, kup] of kupler) {
      if (kup) {
        kup.material = ag.material;
        kup.layers.mask = ag.layers.mask;
      }
      ag.layers.set(GIZLI_KATMAN);
    }
    // Görünen yapılar veya ağ geometrileri değiştiyse (gizleme, sahne, bölge boyama, ayrıntılı model) küpler yeniden kurulur.
    const simdi = cizilenler();
    if (simdi.length !== kupler.size || simdi.some((ag) => !kupler.has(ag) || geometriler.get(ag) !== ag.geometry)) {
      clearTimeout(sayac);
      sayac = setTimeout(kur, BEKLEME);
    }
  }

  async function kur() {
    clearTimeout(sayac);
    const no = ++hesapNo;
    hesaplaniyor = true;
    ciz();
    const aglar = cizilenler();
    /** @type {Map<any, any>} */
    const yeni = new Map(aglar.map((ag) => [ag, null]));
    /** @type {Map<any, any>} */
    const yeniGeometriler = new Map(aglar.map((ag) => [ag, ag.geometry]));
    let toplam = 0;
    let boyut = 0;
    if (aglar.length) {
      const kutu = new THREE.Box3();
      const b = new THREE.Box3();
      for (const ag of aglar) {
        ag.updateWorldMatrix(true, false);
        if (!ag.geometry.boundingBox) ag.geometry.computeBoundingBox();
        kutu.union(b.copy(ag.geometry.boundingBox).applyMatrix4(ag.matrixWorld));
      }
      const izgara = izgaraKur(kutu.min.toArray(), kutu.max.toArray(), COZUNURLUKLER[cozunurluk]);
      boyut = izgara.boyut;
      /** Hücrenin sahibi: ona ilk düşen ağın sırası (iki yapının değdiği hücre tek küptür). @type {Map<number, number>} */
      const sahip = new Map();
      /** Her ağ için hücre -> rengi alınacak köşe. @type {Map<number, number>[]} */
      const kaynaklar = [];
      let t0 = performance.now();
      for (let i = 0; i < aglar.length; i++) {
        const geo = aglar[i].geometry;
        /** @type {Map<number, number>} */
        const kaynak = new Map();
        yuzeyHucreleri(konumDizisi(geo.attributes.position), geo.index ? geo.index.array : null, aglar[i].matrixWorld.elements, izgara, kaynak);
        for (const h of kaynak.keys()) if (!sahip.has(h)) sahip.set(h, i);
        kaynaklar.push(kaynak);
        if (performance.now() - t0 > DILIM) {
          await new Promise((tamam) => setTimeout(tamam, 0));
          if (no !== hesapNo) return;
          t0 = performance.now();
        }
      }
      const matris = new THREE.Matrix4();
      const ters = new THREE.Matrix4();
      const renk = new THREE.Color();
      for (let i = 0; i < aglar.length; i++) {
        const ag = aglar[i];
        /** @type {number[]} */
        const kendi = [];
        for (const h of kaynaklar[i].keys()) if (sahip.get(h) === i) kendi.push(h);
        const dis = disHucreler(kendi, sahip);
        if (!dis.length) continue;
        const kup = new THREE.InstancedMesh(kupGeometrisi(), ag.material, dis.length);
        kup.raycast = () => {}; // küp kendi başına sınanmaz; ağın ışın sınaması onu çağırır (isinKuplere)
        // Küpler ağın yerel ekseninde durur: dünyada hizalı küp, ağın dünya matrisinin tersiyle taşınır.
        // Aynalanmış ağda (karşı taraf) bu ters de yansıtır; three.js nesnenin yansımasına göre yüz
        // yönünü çevirdiği için küp de kendi ortasında yansıtılır (küp simetriktir, yeri değişmez).
        ters.copy(ag.matrixWorld).invert();
        const yansima = ag.matrixWorld.determinant() < 0 ? -1 : 1;
        const renkler = ag.geometry.attributes.color;
        dis.forEach((h, n) => {
          const [x, y, z] = hucreOrtasi(izgara, h);
          kup.setMatrixAt(n, matris.makeScale(yansima * boyut, boyut, boyut).setPosition(x, y, z).premultiply(ters));
          const k = /** @type {number} */ (kaynaklar[i].get(h));
          if (renkler) renk.setRGB(renkler.getX(k), renkler.getY(k), renkler.getZ(k));
          else renk.setRGB(1, 1, 1);
          kup.setColorAt(n, renk);
        });
        kup.computeBoundingSphere();
        yeni.set(ag, kup);
        toplam += dis.length;
      }
    }
    if (no !== hesapNo) {
      birakKupler(yeni);
      return;
    }
    birakKupler(kupler);
    kupler = yeni;
    geometriler = yeniGeometriler;
    for (const [ag, kup] of kupler) {
      if (kup) ag.add(kup);
      isinKuplere(ag, kup);
    }
    ozet = { boyut, sayi: toplam };
    hesaplaniyor = false;
    gorunum.uygula(); // esitle küplere malzemeyi ve katmanı geçirir
    ciz();
  }

  function baslat() {
    if (etkin) return;
    etkin = true;
    gorunum.uygulamaSonrasi.add(esitle);
    g.degisti();
    kur();
  }

  function kaldir() {
    if (!etkin) return;
    etkin = false;
    hesapNo++;
    hesaplaniyor = false;
    clearTimeout(sayac);
    gorunum.uygulamaSonrasi.delete(esitle);
    birakKupler(kupler);
    kupler = new Map();
    geometriler = new Map();
    ozet = { boyut: 0, sayi: 0 };
    for (const o of gorunum.ortuler) o.visible = true;
    gorunum.uygula(); // ağlar kendi katmanlarına döner
    g.degisti();
    ciz();
  }

  /** @param {Cozunurluk} c */
  function cozunurlukSec(c) {
    if (etkin && c === cozunurluk) return;
    cozunurluk = c;
    if (etkin) kur();
    else baslat();
  }

  function ciz() {
    if (kap.hidden) return;
    const odak = document.activeElement instanceof HTMLElement && kap.contains(document.activeElement) ? document.activeElement.id : '';
    const cipler = el('div', { sinif: 'cipler', role: 'group', 'aria-label': m('voksel.boyut') },
      ...COZUNURLUK_SIRASI.map((c) => el('button', {
        type: 'button', sinif: 'cip', id: `voksel-${c}`, 'aria-pressed': String(etkin && cozunurluk === c), onclick: () => cozunurlukSec(c),
      }, m(`voksel.${c}`))));
    /** @type {string | null} */
    let bilgi = null;
    if (hesaplaniyor) bilgi = m('voksel.hesaplaniyor');
    else if (etkin && ozet.sayi) bilgi = m('voksel.bilgi', { mm: sayi.format(ozet.boyut * 1000), n: sayi.format(ozet.sayi) });
    else if (etkin) bilgi = m('voksel.bos');
    doldur(
      kap,
      el(
        'div', { sinif: 'yanBas' },
        el('h2', {}, m('voksel.baslik')),
        el('button', { type: 'button', sinif: 'simgeDugme', id: 'vokselKapat', 'aria-label': m('voksel.kapat'), title: m('voksel.kapat'), onclick: () => g.kapat() }, simge('kapat')),
      ),
      el(
        'div', { sinif: 'sahneBolum' },
        el('h3', {}, m('voksel.boyut')),
        cipler,
        el('p', { sinif: 'aracNot', role: 'status' }, bilgi ?? ''),
        el('div', { sinif: 'aracDugmeleri' }, etkin
          ? el('button', { type: 'button', sinif: 'dugme', id: 'vokselKaldir', onclick: kaldir }, m('voksel.kaldir'))
          : el('button', { type: 'button', sinif: 'dugme', id: 'vokselGoster', onclick: baslat }, m('voksel.goster'))),
      ),
      el('p', { sinif: 'aracNot' }, m('voksel.aciklama')),
      // Görüntüleme ekranının voksel sekmesi ("-" seti: ekranın o anki seti; 272)
      el('p', { sinif: 'aracNot' }, el('a', { id: 'vokselGoruntuBag', href: adresKur({ kip: 'goruntu', set: '-', yapi: null, quiz: false, voksel: true }) }, m('voksel.goruntuBag'))),
    );
    if (odak) document.getElementById(odak)?.focus({ preventScroll: true });
  }

  return {
    ciz,
    /** @param {boolean} acik */
    ac(acik) {
      kap.hidden = !acik;
      // Panel açıldığında küpler kapalıysa kendiliğinden kurulur (kesit paneli gibi).
      if (acik && !etkin) baslat();
      if (acik) ciz();
      else doldur(kap);
    },
    acik: () => !kap.hidden,
    /** Küp görünümü açık mı. */
    etkin: () => etkin,
    /** Küpleri kaldırır (gezinti dışına çıkılınca). */
    birak: kaldir,
  };
}
