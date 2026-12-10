// @ts-check
// Sistemler paneli (8. faz, ön yüz; belgeler/KARARLAR.md, 296 ve 299). Üstte sahne araması, altında
// adım adım sahneler: "1 · Sistem" sistem sahnelerini açar; seçilen sistemin bölgeleri "2 · <sistem>"
// altında, bölgenin alt bölgeleri ve tarafı "3 · <bölge>" altında durur. En altta açılır "Katmanlar"
// bölümü (katman-arayuz.js) vardır. Geniş ekranda solda yüzen bir paneldir (daraltılabilir), dar
// ekranda alttan açılır.
//
// Kurallar sahneler.js içindedir; burada yalnız ekran vardır. Sahneyi ana modül kurar; panel olay
// bildirir ve her değişiklikte yeniden çizilir.
import { doldur, el, simge } from './dom.js';

/**
 * @typedef {import('./sahneler.js').BolgeTanimi} BolgeTanimi
 * @typedef {import('./sahneler.js').Taraf} Taraf
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 * @typedef {{ sistem: string | null, bolge: { id: string, cesit: string | null, taraf: Taraf | null } | null }} EtkinSahne
 *   sistem: en son kurulan sistem sahnesi. bolge: süzgeci açık bölge; cesit: en son kurulan çeşit
 */

/**
 * Bölge sahnelerinde sistemin gösterdiği çeşit (sahneler.js, SAHNE_CESITLERI). Burada olmayan
 * sistemlerin yalnız bütün vücut sahnesi vardır.
 * @type {Readonly<Record<string, string>>}
 */
export const SISTEM_CESIDI = Object.freeze({ iskelet: 'kemik', kas: 'kemik-kas', eklem: 'eklem', dolasim: 'damar-sinir', sinir: 'damar-sinir' });

/** Dişler sahnesi: iskeletin ikinci adımında ayrı bir düğmedir. */
const DIS = Object.freeze({ bolge: 'bas', cesit: 'dis' });

/** Aramada karşılaştırma için: küçük harf, aksansız (ı ve i aynı sayılır). @param {string} metin */
export function aramaBicimi(metin) {
  return metin.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '').trim();
}

/**
 * @param {{
 *   kap: HTMLElement, t: Ceviri, sistemler: string[], bolgeler: readonly BolgeTanimi[],
 *   cesitler: (bolge: string) => string[],
 *   etkin: () => EtkinSahne,
 *   katmanKabi: HTMLElement,
 *   olay: {
 *     sistem: (sistem: string) => void,
 *     bolge: (bolge: string, cesit: string, taraf: Taraf | null) => void,
 *     butun: () => void, daralt: () => void, katman: (acik: boolean) => void,
 *   }
 * }} g
 *   sistemler: sahnesi olan sistemler, sırayla; cesitler: bölgede sunulan sahne çeşitleri;
 *   katmanKabi: katman listesinin kabı (katman-arayuz.js doldurur; panel yalnız yerine koyar);
 *   olay.katman: Katmanlar bölümü açıldı ya da kapandı
 */
export function sistemPaneliKur(g) {
  const { kap, t } = g;
  /** İkinci adımda bölgeleri gösterilen sistem (damar ve sinir sahnesi iki sisteme de düşer). @type {string | null} */
  let secili = null;
  /** Son seçilen taraf: taraflı bölgeye geçince korunur. @type {Taraf | null} */
  let taraf = 'sag';
  let sorgu = '';
  let katmanAcik = false;

  const tanim = (/** @type {string} */ id) => g.bolgeler.find((b) => b.id === id);
  const altlari = (/** @type {string} */ id) => g.bolgeler.filter((b) => b.ust === id);

  const kutu = /** @type {HTMLInputElement} */ (
    el('input', {
      type: 'search', id: 'sahneAra', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search',
      placeholder: t('sistem.ara'), 'aria-label': t('sistem.ara'),
      oninput: () => {
        sorgu = kutu.value;
        govdeCiz();
      },
    })
  );
  const govde = el('div', { sinif: 'sistemGovde' });
  const katmanBaslik = el(
    'button',
    {
      type: 'button', sinif: 'katmanBaslik', id: 'katmanBaslik', 'aria-expanded': 'false', 'aria-controls': g.katmanKabi.id,
      onclick: () => katmanlariAc(!katmanAcik),
    },
    el('span', {}, t('katman.baslik')),
    simge('sag'),
  );
  doldur(
    kap,
    el('button', { type: 'button', sinif: 'tutamak', id: 'sistemTutamak', 'aria-label': t('kapat'), title: t('kapat'), onclick: () => g.olay.daralt() }, el('span', {})),
    el(
      'div',
      { sinif: 'sistemBas' },
      el('label', { sinif: 'sahneAra' }, simge('ara'), kutu),
      el('button', { type: 'button', sinif: 'yuvarlak daraltDugme', id: 'sistemDaralt', 'aria-label': t('sistem.daralt'), title: t('sistem.daralt'), onclick: () => g.olay.daralt() }, simge('daralt')),
    ),
    govde,
    el('section', { sinif: 'katmanBolumu' }, katmanBaslik, g.katmanKabi),
  );

  /** @param {boolean} ac */
  function katmanlariAc(ac) {
    katmanAcik = ac;
    katmanBaslik.setAttribute('aria-expanded', String(ac));
    g.olay.katman(ac);
  }

  /**
   * Basılı kalabilen düğme.
   * @param {string} id @param {string} metin @param {boolean} basili @param {() => void} tikla
   */
  const cip = (id, metin, basili, tikla) => el('button', { type: 'button', sinif: 'cip', id, 'aria-pressed': String(basili), onclick: tikla }, metin);

  /** @param {number} n @param {string} ad @param {string} id */
  const adimBasligi = (n, ad, id) => el('h3', { id }, t('sistem.adim', { n, ad }));

  /** Sistemin bölge sahnesinde bölge düğmesi: çeşit bölgede sunuluyorsa. @param {string} bolge @param {string} cesit */
  const sunuluyor = (bolge, cesit) => g.cesitler(bolge).includes(cesit);

  function govdeCiz() {
    if (kap.hidden) return;
    const odak = document.activeElement instanceof HTMLElement && govde.contains(document.activeElement) ? document.activeElement.id : '';
    const e = g.etkin();
    // İkinci adımın sistemi: kurulu sistem sahnesi ya da kurulu bölge sahnesinin çeşidinin sistemi.
    if (e.sistem) secili = e.sistem;
    else if (e.bolge?.cesit) {
      const c = e.bolge.cesit;
      if (c === DIS.cesit) secili = 'iskelet';
      else if (!secili || SISTEM_CESIDI[secili] !== c) secili = Object.keys(SISTEM_CESIDI).find((s) => SISTEM_CESIDI[s] === c) ?? secili;
    }
    if (e.bolge && tanim(e.bolge.id)?.tarafli) taraf = e.bolge.taraf;

    if (aramaBicimi(sorgu)) {
      doldur(govde, aramaSonuclari(e));
    } else {
      doldur(govde, ...adimlar(e));
    }
    if (odak) document.getElementById(odak)?.focus({ preventScroll: true });
  }

  /** @param {EtkinSahne} e */
  function adimlar(e) {
    /** @type {HTMLElement[]} */
    const bolumler = [];
    const sistemSahnesi = e.sistem !== null && !e.bolge;
    bolumler.push(el(
      'section',
      { sinif: 'sahneAdim', 'aria-labelledby': 'adim1' },
      adimBasligi(1, t('sistem.adimSistem'), 'adim1'),
      el('div', { sinif: 'cipler', role: 'group', 'aria-labelledby': 'adim1' }, ...g.sistemler.map((s) => cip(`sahne-sistem-${s}`, t(`sistem.${s}`), secili === s && (sistemSahnesi || e.bolge !== null), () => {
        secili = s;
        g.olay.sistem(s);
      }))),
    ));
    const cesit = secili ? SISTEM_CESIDI[secili] : undefined;
    if (!secili || !cesit) return bolumler;

    // İkinci adım: sistemin bölgeleri (üst bölgeler) ve iskelette dişler
    const bolge = e.bolge;
    const kuruluCesit = bolge?.cesit ?? null;
    const ustBolge = bolge ? (tanim(bolge.id)?.ust ?? bolge.id) : null;
    /** @param {string} id */
    const bolgeyeGit = (id) => g.olay.bolge(id, cesit, tanim(id)?.tarafli ? taraf : null);
    const ikinci = g.bolgeler.filter((b) => !b.ust && sunuluyor(b.id, cesit)).map((b) => {
      const basili = ustBolge === b.id && kuruluCesit === cesit;
      // Basılı bölgeye yeniden dokunmak bölge süzgecini kaldırır (bütün vücut).
      return cip(`sahne-bolge-${b.id}`, t(`bolge.${b.id}`), basili, () => (basili ? g.olay.butun() : bolgeyeGit(b.id)));
    });
    if (secili === 'iskelet' && sunuluyor(DIS.bolge, DIS.cesit)) {
      const basili = bolge?.id === DIS.bolge && kuruluCesit === DIS.cesit;
      ikinci.push(cip('sahne-disler', t(`sahneCesidi.${DIS.cesit}`), basili, () => (basili ? g.olay.butun() : g.olay.bolge(DIS.bolge, DIS.cesit, null))));
    }
    if (!ikinci.length) return bolumler;
    bolumler.push(el(
      'section',
      { sinif: 'sahneAdim ic', 'aria-labelledby': 'adim2' },
      adimBasligi(2, t(`sistem.${secili}`), 'adim2'),
      el('div', { sinif: 'cipler kucukCipler', role: 'group', 'aria-labelledby': 'adim2' }, ...ikinci),
    ));

    // Üçüncü adım: seçili üst bölgenin alt bölgeleri ve taraflı bölgede taraf
    if (!bolge || !ustBolge || kuruluCesit !== cesit) return bolumler;
    const ucuncu = altlari(ustBolge).filter((b) => sunuluyor(b.id, cesit)).map((b) => {
      const basili = bolge.id === b.id;
      // Basılı alt bölgeye yeniden dokunmak üst bölgeye döner.
      return cip(`sahne-bolge-${b.id}`, t(`bolge.${b.id}`), basili, () => bolgeyeGit(basili ? ustBolge : b.id));
    });
    /** @type {HTMLElement | null} */
    let taraflar = null;
    if (tanim(bolge.id)?.tarafli) {
      /** @param {Taraf | null} hangi @param {string} metin */
      const tarafCipi = (hangi, metin) => cip(`sahne-taraf-${hangi ?? 'ikisi'}`, metin, bolge.taraf === hangi, () => {
        taraf = hangi;
        g.olay.bolge(bolge.id, cesit, hangi);
      });
      taraflar = el('div', { sinif: 'cipler kucukCipler taraflar', role: 'group', 'aria-label': t('sahne.taraf') }, tarafCipi('sag', t('taraf.sag')), tarafCipi('sol', t('taraf.sol')), tarafCipi(null, t('taraf.ikisi')));
    }
    if (!ucuncu.length && !taraflar) return bolumler;
    bolumler.push(el(
      'section',
      { sinif: 'sahneAdim ic ic2', 'aria-labelledby': 'adim3' },
      adimBasligi(3, t(`bolge.${ustBolge}`), 'adim3'),
      ucuncu.length ? el('div', { sinif: 'cipler kucukCipler', role: 'group', 'aria-labelledby': 'adim3' }, ...ucuncu) : null,
      taraflar,
    ));
    return bolumler;
  }

  /**
   * Arama: sistem sahneleri ve sistemlerin bölge sahneleri, adlarında aranan sözcüklerin hepsi
   * geçenler.
   * @param {EtkinSahne} e
   */
  function aramaSonuclari(e) {
    const sozcukler = aramaBicimi(sorgu).split(/\s+/).filter(Boolean);
    const uyar = (/** @type {string} */ metin) => {
      const m = aramaBicimi(metin);
      return sozcukler.every((s) => m.includes(s));
    };
    /** @type {HTMLElement[]} */
    const sonuclar = [];
    for (const s of g.sistemler) {
      const sistemAdi = t(`sistem.${s}`);
      if (uyar(sistemAdi)) {
        sonuclar.push(el('li', {}, el('button', { type: 'button', id: `sahne-ara-${s}`, 'aria-pressed': String(e.sistem === s && !e.bolge), onclick: () => { secili = s; g.olay.sistem(s); } }, sistemAdi)));
      }
      const cesit = SISTEM_CESIDI[s];
      if (!cesit) continue;
      for (const b of g.bolgeler) {
        if (!sunuluyor(b.id, cesit)) continue;
        const ad = `${t(`bolge.${b.id}`)} · ${t(`sahneCesidi.${cesit}`)}`;
        if (!uyar(`${ad} ${sistemAdi}`)) continue;
        sonuclar.push(el('li', {}, el(
          'button',
          {
            type: 'button', id: `sahne-ara-${s}-${b.id}`, 'aria-pressed': String(e.bolge?.id === b.id && e.bolge.cesit === cesit),
            onclick: () => { secili = s; g.olay.bolge(b.id, cesit, b.tarafli ? taraf : null); },
          },
          ad,
        )));
      }
    }
    if (sunuluyor(DIS.bolge, DIS.cesit) && uyar(`${t(`sahneCesidi.${DIS.cesit}`)} ${t('sistem.iskelet')}`)) {
      sonuclar.push(el('li', {}, el('button', { type: 'button', id: 'sahne-ara-disler', onclick: () => { secili = 'iskelet'; g.olay.bolge(DIS.bolge, DIS.cesit, null); } }, t(`sahneCesidi.${DIS.cesit}`))));
    }
    // Aynı sahne iki sistemden (damar ve sinir) gelebilir: ilk geçişi kalır.
    const gorulen = new Set();
    const tek = sonuclar.filter((li) => {
      const metin = li.textContent ?? '';
      if (gorulen.has(metin)) return false;
      gorulen.add(metin);
      return true;
    });
    return tek.length ? el('ul', { sinif: 'sahneSonuclari' }, ...tek.slice(0, 40)) : el('p', { sinif: 'listeBos' }, t('sistem.sonucYok'));
  }

  return {
    ciz: govdeCiz,
    /** @param {boolean} acik */
    ac(acik) {
      kap.hidden = !acik;
      if (acik) govdeCiz();
    },
    acik: () => !kap.hidden,
    /** Katmanlar bölümünü açar ya da kapatır. @param {boolean} ac */
    katmanlariAc,
    katmanlarAcik: () => katmanAcik,
    /** Sahne aramasına odaklanır. */
    araOdakla: () => kutu.focus(),
  };
}
