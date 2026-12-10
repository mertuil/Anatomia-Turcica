// @ts-check
// Karşılaştırma paneli: iki yapı aynı anda, iki ayrı renkte gösterilir (birincisi
// turuncu, ikincisi mor; renkler css/ana.css ve js/gorunum.js içinde). İstenirse öbür
// yapılar soluk çizilir; böylece ikisinin birbirine göre yeri görünür. Konumları
// hakkında kendiliğinden metin yazılmaz: yalnız verideki tür, taraf ve bölge gösterilir.
// Karşılaştırma seçili yapı olmadan da başlar (sahne çubuğundaki düğme; 8. faz): o zaman önce
// birinci yapı beklenir.
import { el, simge } from './dom.js';
import { yapiAdi } from './veri.js';

/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./veri.js').TerimDili} TerimDili
 * @typedef {{ yapi: Yapi, taraf: 'sag' | 'sol' | null }} Secilen
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 */

/**
 * @param {{
 *   a: Secilen | null, b: Secilen | null, soluk: boolean, terimDili: TerimDili, t: Ceviri,
 *   olay: { ac: (hangi: 'a' | 'b') => void, soluk: (acik: boolean) => void, odakla: () => void, bitir: () => void }
 * }} g
 *   a: birinci yapı, null ise henüz seçilmedi; olay.ac: yapının kartını açar (karşılaştırma biter)
 * @returns {HTMLElement}
 */
export function karsilastirmaPaneli(g) {
  const { t } = g;

  /** @param {'a' | 'b'} hangi @param {Secilen | null} s */
  const satir = (hangi, s) => {
    if (!s) {
      return el('li', { sinif: 'karsiSatir' }, el('span', { sinif: 'renk bos', 'aria-hidden': 'true' }), el('p', { sinif: 'karsiSecim' }, t(hangi === 'a' ? 'karsi.ilk' : 'karsi.sec')));
    }
    const ek = [t(`tur.${s.yapi.tur}`)];
    if (s.taraf) ek.push(t(`taraf.${s.taraf}`));
    if (s.yapi.bolge) ek.push(t(`bolge.${s.yapi.bolge}`));
    if (s.yapi.altBolge) ek.push(t(`bolge.${s.yapi.altBolge}`));
    return el(
      'li',
      { sinif: 'karsiSatir' },
      el('span', { sinif: `renk ${hangi}`, role: 'img', 'aria-label': t(hangi === 'a' ? 'karsi.renkA' : 'karsi.renkB'), title: t(hangi === 'a' ? 'karsi.renkA' : 'karsi.renkB') }),
      el('button', { type: 'button', sinif: 'karsiAd terim', id: `karsi-${hangi}`, lang: s.yapi.ad[g.terimDili] ? g.terimDili : 'la', title: t('karsi.kart'), onclick: () => g.olay.ac(hangi) }, yapiAdi(s.yapi, g.terimDili)),
      el('p', { sinif: 'karsiEk' }, ek.join(' · ')),
    );
  };

  const kutu = /** @type {HTMLInputElement} */ (el('input', { type: 'checkbox', id: 'karsiSoluk', onchange: () => g.olay.soluk(kutu.checked) }));
  kutu.checked = g.soluk;

  return el(
    'div',
    { sinif: 'karsi' },
    el(
      'div',
      { sinif: 'karsiBas' },
      el('h2', { sinif: 'kartUst' }, t('karsi.baslik')),
      el('button', { type: 'button', sinif: 'simgeDugme', id: 'karsiKapat', 'aria-label': t('karsi.bitir'), title: t('karsi.bitir'), onclick: g.olay.bitir }, simge('kapat')),
    ),
    el('ul', { sinif: 'karsiListe' }, satir('a', g.a), g.a ? satir('b', g.b) : null),
    el('label', { sinif: 'karsiSecenek' }, kutu, el('span', {}, t('karsi.soluk'))),
    el(
      'div',
      { sinif: 'kartEylem' },
      el('button', { type: 'button', sinif: 'dugme', id: 'karsiOdakla', disabled: !g.b, onclick: g.olay.odakla }, simge('odak'), el('span', {}, t('arac.odakla'))),
      el('button', { type: 'button', sinif: 'dugme', id: 'karsiBitir', onclick: g.olay.bitir }, simge('kapat'), el('span', {}, t('karsi.bitir'))),
    ),
  );
}
