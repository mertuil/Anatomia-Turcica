// @ts-check
// Sahnedeki yapılar paneli. Liste liste.js içinde kurulur; burada yalnız ekran vardır.
// Ada tıklayınca yapı seçilir ve kamera ona gider; göz düğmesi yapıyı gizler ya da
// gösterir. Süzgeç yazılırken yalnız liste yeniden çizilir, kutu yerinde kalır.
// Öbekler kapalı gelir; sahnede tek sistem varsa, süzgeç yazılmışsa ya da seçili yapı
// öbekteyse açılır.
import { doldur, el, simge } from './dom.js';
import { SISTEM_SIRASI } from './katman.js';
import { sahneListesi } from './liste.js';

/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./veri.js').TerimDili} TerimDili
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 */

/**
 * @param {{
 *   kap: HTMLElement, t: Ceviri, yapilar: Yapi[], terimDili: () => TerimDili,
 *   sahnede: (ag: string) => boolean, gizli: (ag: string) => boolean, secili: (ag: string) => boolean,
 *   sistemi: (ag: string) => string | undefined,
 *   olay: { sec: (yapi: Yapi) => void, gizle: (aglar: string[], gizle: boolean) => void, kapat: () => void }
 * }} g
 */
export function listePaneliKur(g) {
  const { kap, t } = g;
  let suzgec = '';
  /** Kullanıcının açtığı ve kapattığı öbekler @type {Set<string>} */
  const acilan = new Set();
  /** @type {Set<string>} */
  const kapanan = new Set();
  /** Son çizimdeki seçili yapı: seçim değişince satırı görünür kılınır. */
  let sonSecili = '';

  const sayac = el('span', {});
  const kutu = /** @type {HTMLInputElement} */ (
    el('input', {
      type: 'search', sinif: 'listeSuzgec', id: 'listeSuzgec', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
      enterkeyhint: 'search', placeholder: t('liste.suzgec'), 'aria-label': t('liste.suzgec'),
      oninput: () => {
        suzgec = kutu.value;
        ciz();
      },
    })
  );
  const bas = el(
    'div',
    { sinif: 'yanBas' },
    el('h2', {}, t('liste.baslik'), sayac),
    el('button', { type: 'button', sinif: 'simgeDugme', id: 'listeKapat', 'aria-label': t('kapat'), title: t('kapat'), onclick: () => g.olay.kapat() }, simge('kapat')),
    kutu,
  );
  const govde = el('div', { sinif: 'listeObekler' });

  /** @param {string} sistem @param {boolean} acik */
  function obekAc(sistem, acik) {
    if (acik) {
      acilan.add(sistem);
      kapanan.delete(sistem);
    } else {
      kapanan.add(sistem);
      acilan.delete(sistem);
    }
  }

  function ciz() {
    if (kap.hidden) return;
    const dil = g.terimDili();
    const obekler = sahneListesi({ yapilar: g.yapilar, sahnede: g.sahnede, gizli: g.gizli, sistemi: g.sistemi, sistemSirasi: SISTEM_SIRASI, dil, suzgec });
    const toplam = obekler.reduce((n, o) => n + o.satirlar.length, 0);
    const suzuluyor = suzgec.trim() !== '';
    sayac.textContent = String(toplam);
    if (!toplam) {
      doldur(govde, el('p', { sinif: 'listeBos' }, t(suzuluyor ? 'liste.sonucYok' : 'liste.bos')));
      return;
    }
    // Yeniden çizimde klavye odağı ve kaydırma yeri korunur.
    const odak = document.activeElement instanceof HTMLElement && govde.contains(document.activeElement) ? document.activeElement.id : '';
    const kaydirma = kap.scrollTop;
    /** @type {HTMLElement | null} */
    let seciliSatir = null;
    let seciliKimlik = '';
    const ogeler = obekler.map((o) => {
      const secilen = o.satirlar.find((s) => s.aglar.some(g.secili));
      // Seçim değiştiyse seçili yapının öbeği açılır.
      if (secilen && secilen.yapi.id !== sonSecili) obekAc(o.sistem, true);
      const acik = !kapanan.has(o.sistem) && (obekler.length === 1 || suzuluyor || acilan.has(o.sistem));
      const kimlik = `liste-${o.sistem}`;
      const oge = el(
        'section',
        { sinif: 'listeObek' },
        el(
          'button',
          {
            type: 'button', sinif: 'obekBaslik', id: `liste-obek-${o.sistem}`, 'aria-expanded': String(acik), 'aria-controls': kimlik,
            onclick: () => {
              obekAc(o.sistem, !acik);
              ciz();
            },
          },
          simge('ok'),
          el('span', {}, t(`sistem.${o.sistem}`)),
          el('span', { sinif: 'obekSayi' }, String(o.satirlar.length)),
        ),
      );
      if (!acik) return oge;
      const ul = el('ul', { sinif: 'listeSatirlar', id: kimlik });
      for (const s of o.satirlar) {
        const secili = s.aglar.some(g.secili);
        const satir = el(
          'li',
          { sinif: `listeSatir${secili ? ' secili' : ''}${s.gizli ? ' gizli' : ''}` },
          el('button', { type: 'button', sinif: 'listeAd terim', id: `liste-ad-${s.yapi.id}`, lang: s.yapi.ad[dil] ? dil : 'la', onclick: () => g.olay.sec(s.yapi) }, s.ad),
          el(
            'button',
            {
              type: 'button', sinif: 'listeGoz', id: `liste-goz-${s.yapi.id}`,
              'aria-label': t(s.gizli ? 'liste.goster' : 'liste.gizle', { ad: s.ad }), title: t(s.gizli ? 'liste.goster' : 'liste.gizle', { ad: s.ad }),
              onclick: () => g.olay.gizle(s.aglar, !s.gizli),
            },
            simge(s.gizli ? 'gizle' : 'goster'),
          ),
        );
        if (secili && !seciliSatir) {
          seciliSatir = satir;
          seciliKimlik = s.yapi.id;
        }
        ul.append(satir);
      }
      oge.append(ul);
      return oge;
    });
    doldur(govde, ...ogeler);
    kap.scrollTop = kaydirma;
    if (odak) document.getElementById(odak)?.focus({ preventScroll: true });
    if (seciliSatir && seciliKimlik !== sonSecili) /** @type {HTMLElement} */ (seciliSatir).scrollIntoView({ block: 'nearest' });
    sonSecili = seciliKimlik;
  }

  return {
    ciz,
    /** @param {boolean} acik */
    ac(acik) {
      kap.hidden = !acik;
      if (!acik) return;
      if (!kap.contains(bas)) doldur(kap, bas, govde);
      sonSecili = '';
      ciz();
    },
    acik: () => !kap.hidden,
  };
}
