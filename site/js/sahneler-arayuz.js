// @ts-check
// Sahneler paneli: sistem sahneleri (bir dokunuşla sistemi iskeletle birlikte açar) ve
// bölge sahneleri (bölge, taraf ve gösterilecek yapılar seçilir). Kurallar sahneler.js
// içindedir; burada yalnız ekran vardır. Sahneyi ana modül kurar; panel olay bildirir ve
// her değişiklikte yeniden çizilir.
import { doldur, el, simge } from './dom.js';

/**
 * @typedef {import('./sahneler.js').BolgeTanimi} BolgeTanimi
 * @typedef {import('./sahneler.js').Taraf} Taraf
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 * @typedef {{ sistem: string | null, bolge: { id: string, cesit: string | null, taraf: Taraf | null } | null }} EtkinSahne
 *   sistem: kurulu sistem sahnesi. bolge: süzgeci açık bölge; cesit: kurulu çeşit (katmanlar
 *   sonradan elle değiştirildiyse null)
 */

/** Alt bölgeler listede üst bölgelerinin altında, içeriden yazılır (bölünmez boşlukla). */
const ICERIDEN = '   ';

/**
 * @param {{
 *   kap: HTMLElement, t: Ceviri, sistemler: string[], bolgeler: readonly BolgeTanimi[],
 *   cesitler: (bolge: string) => string[],
 *   etkin: () => EtkinSahne,
 *   olay: {
 *     sistem: (sistem: string) => void,
 *     bolge: (bolge: string, cesit: string, taraf: Taraf | null) => void,
 *     butun: () => void, kapat: () => void
 *   }
 * }} g
 *   sistemler: sahnesi olan sistemler, sırayla; cesitler: bölgede sunulan sahne çeşitleri
 */
export function sahnePaneliKur(g) {
  const { kap, t } = g;
  /** Listede seçili bölge (boşsa henüz seçilmedi), son seçilen çeşit ve taraf. */
  let bolge = '';
  let cesit = 'kemik-kas';
  /** @type {Taraf | null} */
  let taraf = 'sag';

  const tanim = (/** @type {string} */ id) => g.bolgeler.find((b) => b.id === id);

  /** Seçili bölgeyi, son seçilen çeşitle (bölgede yoksa ilk sunulanla) kurdurur. */
  function uygula() {
    const sunulan = g.cesitler(bolge);
    if (!sunulan.length) return;
    if (!sunulan.includes(cesit)) cesit = sunulan[0];
    g.olay.bolge(bolge, cesit, tanim(bolge)?.tarafli ? taraf : null);
  }

  /**
   * Basılı kalabilen düğme.
   * @param {string} id @param {string} metin @param {boolean} basili @param {() => void} tikla
   */
  const cip = (id, metin, basili, tikla) => el('button', { type: 'button', sinif: 'cip', id, 'aria-pressed': String(basili), onclick: tikla }, metin);

  function ciz() {
    if (kap.hidden) return;
    // Yeniden çizimde klavye odağı ve kaydırma yeri korunur.
    const odak = document.activeElement instanceof HTMLElement && kap.contains(document.activeElement) ? document.activeElement.id : '';
    const kaydirma = kap.scrollTop;
    const e = g.etkin();
    if (e.bolge) {
      bolge = e.bolge.id;
      if (e.bolge.cesit) cesit = e.bolge.cesit;
      if (tanim(bolge)?.tarafli) taraf = e.bolge.taraf;
    } else {
      bolge = '';
    }

    const sistemler = el(
      'div',
      { sinif: 'cipler', role: 'group', 'aria-labelledby': 'sahneSistemBaslik' },
      ...g.sistemler.map((s) => cip(`sahne-sistem-${s}`, t(`sistem.${s}`), e.sistem === s, () => g.olay.sistem(s))),
    );

    const liste = /** @type {HTMLSelectElement} */ (
      el('select', {
        id: 'sahneBolge',
        onchange: () => {
          bolge = liste.value;
          if (bolge) uygula();
        },
      })
    );
    liste.append(el('option', { value: '', disabled: true }, t('sahne.bolgeSec')));
    // Gösterecek yapısı olmayan bölge listede yer almaz (çeşitler ilk çizimde bir kez hesaplanır).
    for (const b of g.bolgeler) if (g.cesitler(b.id).length) liste.append(el('option', { value: b.id }, `${b.ust ? ICERIDEN : ''}${t(`bolge.${b.id}`)}`));
    liste.value = bolge;

    const bolgeBolumu = el(
      'section',
      { sinif: 'sahneBolum', 'aria-labelledby': 'sahneBolgeBaslik' },
      el('h3', { id: 'sahneBolgeBaslik' }, t('sahne.bolgeler')),
      el('label', { sinif: 'sahneSecim' }, el('span', {}, t('sahne.bolge')), liste),
    );
    if (bolge && tanim(bolge)?.tarafli) {
      /** @param {Taraf | null} hangi @param {string} metin */
      const tarafCipi = (hangi, metin) => cip(`sahne-taraf-${hangi ?? 'ikisi'}`, metin, e.bolge !== null && taraf === hangi, () => {
        taraf = hangi;
        uygula();
      });
      bolgeBolumu.append(el('div', { sinif: 'cipler', role: 'group', 'aria-label': t('sahne.taraf') }, tarafCipi('sag', t('taraf.sag')), tarafCipi('sol', t('taraf.sol')), tarafCipi(null, t('taraf.ikisi'))));
    }
    if (bolge) {
      const kurulu = e.bolge?.id === bolge ? e.bolge.cesit : null;
      bolgeBolumu.append(
        el(
          'div',
          { sinif: 'cipler', role: 'group', 'aria-label': t('sahne.cesit') },
          ...g.cesitler(bolge).map((c) => cip(`sahne-cesit-${c}`, t(`sahneCesidi.${c}`), kurulu === c, () => {
            cesit = c;
            uygula();
          })),
        ),
      );
    }
    if (e.bolge) {
      bolgeBolumu.append(el('div', {}, el('button', { type: 'button', sinif: 'dugme', id: 'sahneButun', onclick: () => g.olay.butun() }, simge('on'), el('span', {}, t('sahne.butun')))));
    }

    doldur(
      kap,
      el(
        'div',
        { sinif: 'yanBas' },
        el('h2', {}, t('sahne.baslik')),
        el('button', { type: 'button', sinif: 'simgeDugme', id: 'sahneKapat', 'aria-label': t('kapat'), title: t('kapat'), onclick: () => g.olay.kapat() }, simge('kapat')),
      ),
      el('section', { sinif: 'sahneBolum', 'aria-labelledby': 'sahneSistemBaslik' }, el('h3', { id: 'sahneSistemBaslik' }, t('sahne.sistemler')), sistemler),
      bolgeBolumu,
    );
    kap.scrollTop = kaydirma;
    if (odak) document.getElementById(odak)?.focus({ preventScroll: true });
  }

  return {
    ciz,
    /** @param {boolean} acik */
    ac(acik) {
      kap.hidden = !acik;
      if (acik) ciz();
      else doldur(kap);
    },
    acik: () => !kap.hidden,
  };
}
