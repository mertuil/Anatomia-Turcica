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
 * @param {{ kap: HTMLElement, m: Ceviri, sahne: Sahne, gorunum: Gorunum, kapat: () => void, degisti: () => void }} g
 *   m: araç metinleri (arac-dil.js); degisti: kesit konduğunda ya da kalktığında (araç düğmesinin durumu için)
 */
export function kesitPaneliKur(g) {
  const { kap, m, sahne, gorunum } = g;
  const duzlem = new THREE.Plane();
  /** @type {{ tur: DuzlemTuru, seviye: number, ters: boolean, aralik: { en: number, enCok: number, adim: number } } | null} */
  let kesit = null;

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
    kesit = { tur, seviye: ortaSeviye(aralik), ters: false, aralik };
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

  function bak() {
    if (!kesit) return;
    const b = DUZLEMLER[kesit.tur].bakis;
    const yon = new THREE.Vector3(...b);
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

  function ciz() {
    if (kap.hidden) return;
    const odak = document.activeElement instanceof HTMLElement && kap.contains(document.activeElement) ? document.activeElement.id : '';
    const cipler = el('div', { sinif: 'cipler', role: 'group', 'aria-label': m('kesit.duzlem') });
    for (const tur of DUZLEM_SIRASI) {
      cipler.append(el('button', { type: 'button', sinif: 'cip', id: `kesit-${tur}`, 'aria-pressed': String(kesit?.tur === tur), onclick: () => duzlemSec(tur) }, m(`kesit.${tur}`)));
    }
    /** @type {(HTMLElement | null)[]} */
    const ayarlar = [];
    if (kesit) {
      const k = kesit;
      const surgu = el('input', {
        type: 'range', id: 'kesitSeviye', min: String(k.aralik.en), max: String(k.aralik.enCok), step: String(k.aralik.adim), value: String(k.seviye),
        'aria-label': m('kesit.seviye'),
        oninput: (/** @type {Event} */ e) => {
          k.seviye = Number(/** @type {HTMLInputElement} */ (e.target).value);
          uygula();
        },
      });
      const ters = el('input', {
        type: 'checkbox', id: 'kesitTers',
        onchange: (/** @type {Event} */ e) => {
          k.ters = /** @type {HTMLInputElement} */ (e.target).checked;
          uygula();
        },
      });
      /** @type {HTMLInputElement} */ (ters).checked = k.ters;
      ayarlar.push(
        el('label', { sinif: 'saydamlik kesitSeviye' }, el('span', {}, m('kesit.seviye')), surgu),
        el('label', { sinif: 'katmanEtiket' }, ters, el('span', {}, m('kesit.ters'))),
        el(
          'div', { sinif: 'aracDugmeleri' },
          el('button', { type: 'button', sinif: 'dugme', id: 'kesitBak', onclick: bak }, m('kesit.bak')),
          el('button', { type: 'button', sinif: 'dugme', id: 'kesitKaldir', onclick: kaldir }, m('kesit.kaldir')),
        ),
      );
    }
    doldur(
      kap,
      el(
        'div', { sinif: 'yanBas' },
        el('h2', {}, m('kesit.baslik')),
        el('button', { type: 'button', sinif: 'simgeDugme', id: 'kesitKapat', 'aria-label': m('kesit.kapat'), title: m('kesit.kapat'), onclick: () => g.kapat() }, simge('kapat')),
      ),
      el('div', { sinif: 'sahneBolum' }, el('h3', {}, m('kesit.duzlem')), cipler, ...ayarlar),
      gorunenKutu() || kesit ? null : el('p', { sinif: 'listeBos' }, m('kesit.bos')),
      el('p', { sinif: 'aracNot' }, m('kesit.aciklama')),
    );
    if (odak) document.getElementById(odak)?.focus({ preventScroll: true });
  }

  return {
    ciz,
    /** @param {boolean} acik */
    ac(acik) {
      kap.hidden = !acik;
      // Panel ilk açıldığında kesit kendiliğinden transvers düzlemle başlar.
      if (acik && !kesit) duzlemSec('transvers');
      if (acik) ciz();
      else doldur(kap);
    },
    acik: () => !kap.hidden,
    /** Kesit konmuş mu. */
    etkin: () => kesit !== null,
    /** Kesiti kaldırır (gezinti dışına çıkılınca). */
    birak: kaldir,
  };
}
