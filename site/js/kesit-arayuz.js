// @ts-check
// Kesit paneli (5. faz; belgeler/KARARLAR.md, 202). Model transvers, koronal ya da sagital bir
// düzlemle kesilir: çizicinin genel kesme düzlemi (three.js, clippingPlanes) bütün ağlara
// uygulanır. Kesilen ağın içi arka yüzleriyle görünür; arka yüzler açık bir renge boyanır ki
// kesit yüzü dolu bir kesit gibi okunsun. Boyama, ağların malzemelerine kesit ilk açıldığında
// eklenir; kesit kalkınca etkisizdir.
//
// Bu dosya ilk açılışta inmez: panel ilk açılınca ana.js yükler (tembel panel).
import * as THREE from 'three';
import { doldur, el, simge } from './dom.js';
import { DUZLEMLER, DUZLEM_SIRASI, duzlemKur, ortaSeviye, seviyeAraligi } from './kesit.js';

/**
 * @typedef {import('./kesit.js').DuzlemTuru} DuzlemTuru
 * @typedef {import('./sahne.js').Sahne} Sahne
 * @typedef {import('./gorunum.js').Gorunum} Gorunum
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 */

/** Kesit yüzünün rengi ve boyamanın gücü (0 kapalı). */
const KESIT = { kesitRengi: { value: new THREE.Color(0xf1e6d2) }, kesitGucu: { value: 0 } };
const KESIT_GUCU = 0.72;

/** Boyama eklenmiş malzemeler @type {WeakSet<THREE.Material>} */
const yamali = new WeakSet();

/**
 * Malzemenin gölgelendiricisine arka yüz boyamasını ekler (bir kez).
 * @param {THREE.Material} malzeme
 */
function yamala(malzeme) {
  if (yamali.has(malzeme)) return;
  yamali.add(malzeme);
  const onceki = malzeme.onBeforeCompile;
  malzeme.onBeforeCompile = (/** @type {{ uniforms: Record<string, unknown>, fragmentShader: string }} */ shader, /** @type {THREE.WebGLRenderer} */ cizici) => {
    onceki.call(malzeme, shader, cizici);
    shader.uniforms.kesitRengi = KESIT.kesitRengi;
    shader.uniforms.kesitGucu = KESIT.kesitGucu;
    shader.fragmentShader = `uniform vec3 kesitRengi;\nuniform float kesitGucu;\n${shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      '#include <dithering_fragment>\n\tif (!gl_FrontFacing) gl_FragColor.rgb = mix(gl_FragColor.rgb, kesitRengi, kesitGucu);',
    )}`;
  };
  const anahtar = malzeme.customProgramCacheKey.bind(malzeme);
  malzeme.customProgramCacheKey = () => `${anahtar()}|kesit`;
  malzeme.needsUpdate = true;
}

/**
 * Görünümün ağlarındaki dolu malzemelere boyamayı ekler. Saydam ve derinlik yazmayan
 * malzemeler (soluk görünüm) atlanır: onlarda arka yüz kesitsiz de görünür.
 * @param {Gorunum} gorunum
 */
function malzemeleriYamala(gorunum) {
  for (const ag of gorunum.aglar.values()) {
    const malzemeler = Array.isArray(ag.material) ? ag.material : [ag.material];
    for (const m of malzemeler) {
      if (m instanceof THREE.MeshStandardMaterial && m.depthWrite && !yamali.has(m)) yamala(m);
    }
  }
}

/**
 * Kesit görünümü (8. faz, ön yüz; belgeler/KARARLAR.md, 303): sahnenin üstünde, üst çubuğun altında
 * düzlem seçici; sağda dikey kaydırıcı (uçlarında yön adları, yanında düzlemin uzaklığı), 1 cm'lik
 * adım düğmeleri, öbür yarıyı gösterme ve kesit yüzüne bakma düğmeleri. Kesit, üst çubuktaki
 * "3B görünüm" seçilince kalkar.
 * @param {{ kap: HTMLElement, m: Ceviri, dil: string, sahne: Sahne, gorunum: Gorunum, kapat: () => void, degisti: () => void }} g
 *   m: araç metinleri (arac-dil.js); dil: sayıların biçimi için arayüz dili;
 *   degisti: kesit konduğunda ya da kalktığında (üst çubuğun durumu için)
 */
export function kesitPaneliKur(g) {
  const { kap, m, sahne, gorunum } = g;
  const duzlem = new THREE.Plane();
  /**
   * taban: kesit konduğunda görünen yapıların o eksendeki en küçük değeri (yaftadaki uzaklık ondan
   * ölçülür: yerden, arkadan, sağdan).
   * @type {{ tur: DuzlemTuru, seviye: number, ters: boolean, aralik: { en: number, enCok: number, adim: number }, taban: number } | null}
   */
  let kesit = null;
  /** Kesit görünümünün kısa yardımı açık mı ("?" düğmesi; 307). */
  let yardimAcik = false;
  /** Kaydırıcının uçlarındaki yön adları ve yaftadaki uzaklık metni, düzleme göre. */
  const UCLAR = {
    transvers: { ust: 'kesit.ustTransvers', alt: 'kesit.altTransvers', uzaklik: 'kesit.uzaklikTransvers' },
    koronal: { ust: 'kesit.ustKoronal', alt: 'kesit.altKoronal', uzaklik: 'kesit.uzaklikKoronal' },
    sagital: { ust: 'kesit.ustSagital', alt: 'kesit.altSagital', uzaklik: 'kesit.uzaklikSagital' },
  };
  /** Adım düğmelerinin ve ok tuşlarının bir adımı (metre). */
  const ADIM = 0.01;

  /** Görünen yapıların sınır kutusu (kesit kapalıyken ölçülür). */
  function gorunenKutu() {
    const k = gorunum.kutu(gorunum.gorunenler());
    return k.isEmpty() ? null : { min: /** @type {[number, number, number]} */ (k.min.toArray()), max: /** @type {[number, number, number]} */ (k.max.toArray()) };
  }

  function uygula() {
    if (!kesit) {
      sahne.cizici.clippingPlanes = [];
      KESIT.kesitGucu.value = 0;
      sahne.cizimSonrasi.delete(yamaIzle);
    } else {
      const d = duzlemKur(kesit.tur, kesit.seviye, kesit.ters);
      duzlem.normal.fromArray(d.normal);
      duzlem.constant = d.sabit;
      sahne.cizici.clippingPlanes = [duzlem];
      malzemeleriYamala(gorunum);
      KESIT.kesitGucu.value = KESIT_GUCU;
      sahne.cizimSonrasi.add(yamaIzle);
    }
    sahne.ciz();
  }

  /** Sonradan yüklenen modellerin ve yeni saydam malzemelerin de boyanması için. */
  function yamaIzle() {
    malzemeleriYamala(gorunum);
  }

  /** @param {DuzlemTuru} tur */
  function duzlemSec(tur) {
    if (kesit?.tur === tur) return;
    // Aralık kesit kalkmışken ölçülür: kutu kesilen yarıyı da kapsasın.
    const kutu = gorunenKutu();
    if (!kutu) return;
    const aralik = seviyeAraligi(tur, kutu);
    kesit = { tur, seviye: ortaSeviye(aralik), ters: false, aralik, taban: kutu.min[DUZLEMLER[tur].eksen] };
    uygula();
    g.degisti();
    ciz();
  }

  function kaldir() {
    if (!kesit) return;
    kesit = null;
    uygula();
    g.degisti();
    ciz();
  }

  /** @param {boolean} [egik] Transvers kesitte yüze önden ve yukarıdan eğik bakılır (kesit görünümü ilk açıldığında). */
  function bak(egik = false) {
    if (!kesit) return;
    const b = DUZLEMLER[kesit.tur].bakis;
    const yon = egik && kesit.tur === 'transvers' ? new THREE.Vector3(0, 0.8, 1).normalize() : new THREE.Vector3(...b);
    if (kesit.ters) yon.multiplyScalar(-1);
    const kutu = gorunum.kutu(gorunum.gorunenler());
    // Kutunun kesitte kalan yarısı
    const e = /** @type {'x' | 'y' | 'z'} */ (['x', 'y', 'z'][DUZLEMLER[kesit.tur].eksen]);
    const kalanYon = kesit.ters ? -DUZLEMLER[kesit.tur].yon : DUZLEMLER[kesit.tur].yon;
    if (kalanYon > 0) kutu.min[e] = Math.max(kutu.min[e], kesit.seviye);
    else kutu.max[e] = Math.min(kutu.max[e], kesit.seviye);
    if (kutu.isEmpty()) return;
    sahne.sigdir(kutu, { yon, donerek: true });
  }

  /** @param {number} yon 1: kaydırıcının üst ucuna doğru, -1: alt ucuna doğru (1 cm) */
  function adimAt(yon) {
    if (!kesit) return;
    const k = kesit;
    k.seviye = Math.min(k.aralik.enCok, Math.max(k.aralik.en, k.seviye + yon * ADIM));
    uygula();
    seviyeGoster();
  }

  /** Kaydırıcıyı ve yaftayı düzlemin yerine göre günceller (sürüklerken paneli yeniden kurmadan). */
  function seviyeGoster() {
    if (!kesit) return;
    const k = kesit;
    const girdi = /** @type {HTMLInputElement | null} */ (kap.querySelector('#kesitSeviye'));
    const yafta = /** @type {HTMLElement | null} */ (kap.querySelector('#kesitYafta'));
    const cm = Math.max(0, (k.seviye - k.taban) * 100).toLocaleString(g.dil, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    const metin = m(UCLAR[k.tur].uzaklik, { n: cm });
    if (girdi) {
      if (Number(girdi.value) !== k.seviye) girdi.value = String(k.seviye);
      girdi.setAttribute('aria-valuetext', metin);
    }
    if (yafta) {
      const oran = (k.seviye - k.aralik.en) / Math.max(1e-9, k.aralik.enCok - k.aralik.en);
      yafta.textContent = metin;
      yafta.style.top = `calc(8px + ${(1 - oran).toFixed(4)} * (100% - 16px))`;
    }
  }

  function ciz() {
    if (kap.hidden) return;
    const odak = document.activeElement instanceof HTMLElement && kap.contains(document.activeElement) ? document.activeElement.id : '';
    const duzlemler = el(
      'div', { sinif: 'kesitDuzlemler', role: 'group', 'aria-label': m('kesit.duzlem') },
      ...DUZLEM_SIRASI.map((tur) => el('button', { type: 'button', id: `kesit-${tur}`, 'aria-pressed': String(kesit?.tur === tur), onclick: () => duzlemSec(tur) }, m(`kesit.${tur}`))),
    );
    /** @type {HTMLElement | null} */
    let surgu = null;
    if (kesit) {
      const k = kesit;
      const u = UCLAR[k.tur];
      const girdi = el('input', {
        type: 'range', id: 'kesitSeviye', min: String(k.aralik.en), max: String(k.aralik.enCok), step: String(k.aralik.adim), value: String(k.seviye),
        'aria-label': m('kesit.seviye'),
        oninput: (/** @type {Event} */ e) => {
          k.seviye = Number(/** @type {HTMLInputElement} */ (e.target).value);
          uygula();
          seviyeGoster();
        },
      });
      const asagi = simge('yukari');
      asagi.classList.add('asagi');
      /** @param {string} id @param {string} ad @param {Element} ic @param {() => void} tikla @param {Record<string, string>} [ek] */
      const dugme = (id, ad, ic, tikla, ek = {}) => el('button', { type: 'button', sinif: 'yuvarlak', id, title: ad, 'aria-label': ad, onclick: tikla, ...ek }, ic);
      surgu = el(
        'div', { sinif: 'kesitSurgu' },
        dugme('kesitIleri', m('kesit.kaydir', { yon: m(u.ust) }), simge('yukari'), () => adimAt(1)),
        el('span', { sinif: 'kesitUc', 'aria-hidden': 'true' }, m(u.ust)),
        el('div', { sinif: 'kesitIz' }, girdi, el('span', { sinif: 'kesitYafta', id: 'kesitYafta', 'aria-hidden': 'true' })),
        el('span', { sinif: 'kesitUc', 'aria-hidden': 'true' }, m(u.alt)),
        dugme('kesitGeri', m('kesit.kaydir', { yon: m(u.alt) }), asagi, () => adimAt(-1)),
        el('span', { sinif: 'kesitAyrac', 'aria-hidden': 'true' }),
        dugme('kesitTers', m('kesit.ters'), simge('karsilastir'), () => {
          k.ters = !k.ters;
          uygula();
          ciz();
        }, { 'aria-pressed': String(k.ters) }),
        dugme('kesitBak', m('kesit.bak'), simge('goster'), () => bak()),
        dugme('kesitYardimDugme', m('kesit.yardim'), el('span', { sinif: 'kesitSoru', 'aria-hidden': 'true' }, '?'), () => {
          yardimAcik = !yardimAcik;
          ciz();
        }, { 'aria-pressed': String(yardimAcik), 'aria-expanded': String(yardimAcik), 'aria-controls': 'kesitYardim' }),
      );
    }
    const dokunmatik = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const yardim = kesit && yardimAcik
      ? el('div', { sinif: 'kesitYardim', id: 'kesitYardim', role: 'note' },
        el('strong', {}, m('kesit.yardimBaslik')),
        el('ul', {},
          el('li', {}, m('kesit.yardimDuzlem')),
          el('li', {}, m('kesit.yardimSurgu')),
          el('li', {}, dokunmatik ? m('kesit.yardimDokunma') : m('kesit.yardimKlavye')),
          el('li', {}, m('kesit.yardimYapi'))),
        el('button', { type: 'button', sinif: 'dugme', onclick: () => { yardimAcik = false; ciz(); } }, m('kesit.yardimKapat')))
      : null;
    doldur(kap, duzlemler, surgu, yardim, gorunenKutu() || kesit ? null : el('p', { sinif: 'kesitBos' }, m('kesit.bos')));
    seviyeGoster();
    if (odak) document.getElementById(odak)?.focus({ preventScroll: true });
  }

  return {
    ciz,
    /** @param {boolean} acik */
    ac(acik) {
      kap.hidden = !acik;
      // Kesit görünümü açılınca kesit kendiliğinden transvers düzlemle başlar; kamera kesit yüzüne
      // önden ve yukarıdan eğik bakar.
      if (acik && !kesit) {
        duzlemSec('transvers');
        bak(true);
      }
      if (acik) ciz();
      else doldur(kap);
    },
    /** Düzlemi 1 cm kaydırır (ok tuşları). @param {number} yon 1 ya da -1 */
    adim: adimAt,
    acik: () => !kap.hidden,
    /** Kesit sınırlarını sahnedeki güncel yapılara göre yeniler. */
    sinirlariYenile() {
      if (!kesit) return;
      const kutu = gorunenKutu();
      if (!kutu) return;
      const aralik = seviyeAraligi(kesit.tur, kutu);
      const taban = kutu.min[DUZLEMLER[kesit.tur].eksen];
      kesit.aralik = aralik;
      kesit.taban = taban;
      if (kesit.seviye < aralik.en || kesit.seviye > aralik.enCok) {
        kesit.seviye = Math.min(aralik.enCok, Math.max(aralik.en, ortaSeviye(aralik)));
      }
      uygula();
      ciz();
    },
    /** Kesit konmuş mu. */
    etkin: () => kesit !== null,
    /** Kesiti kaldırır (gezinti dışına çıkılınca). */
    birak: kaldir,
  };
}
