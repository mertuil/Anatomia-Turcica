// @ts-check
// Sahnedeki yapılar ve yapı ekleme (8. faz, ön yüz; belgeler/KARARLAR.md, 300). Sahne çubuğundaki
// "Ekle" ve liste düğmesi bu paneli açar. Üstteki kutu iki iş görür: sahnedeki yapıların listesini
// süzer ve bütün yapılarda arar. Sahnede olmayan eşleşmeler listenin başında "Sahneye ekle" altında
// durur; tıklanınca yapı sahneye eklenir ve seçilir. Enter ilk sonucu açar.
// Liste liste.js içinde kurulur; burada yalnız ekran vardır. Ada tıklayınca yapı seçilir ve kamera
// ona gider; göz düğmesi yapıyı gizler ya da gösterir. Kutu yazılırken yalnız liste yeniden çizilir.
// Öbekler kapalı gelir; sahnede tek sistem varsa, kutuya yazılmışsa ya da seçili yapı öbekteyse açılır.
import { doldur, el, simge } from './dom.js';
import { terimOgesi } from './kart.js';
import { SISTEM_SIRASI } from './katman.js';
import { sahneListesi } from './liste.js';
import { yapiAdi } from './veri.js';

/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./veri.js').TerimDili} TerimDili
 * @typedef {import('./arama.js').Sonuc} Sonuc
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 */

/** "Sahneye ekle" altında gösterilen en çok sonuç. */
const EKLE_SINIRI = 8;

/**
 * @param {{
 *   kap: HTMLElement, t: Ceviri, yapilar: Yapi[], terimDili: () => TerimDili,
 *   sahnede: (ag: string) => boolean, gizli: (ag: string) => boolean, secili: (ag: string) => boolean,
 *   sistemi: (ag: string) => string | undefined,
 *   ara: (metin: string) => Sonuc[], sahnedeMi: (yapi: Yapi) => boolean,
 *   olay: { sec: (yapi: Yapi) => void, ekle: (yapi: Yapi) => void, gizle: (aglar: string[], gizle: boolean) => void, kapat: () => void }
 * }} g
 *   ara: bütün yapılarda arama (arama.js); sahnedeMi: yapının bir ağı sahnede çiziliyor mu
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
  /** Enter'a basılınca açılacak ilk sonuç. @type {(() => void) | null} */
  let ilkSonuc = null;

  const sayac = el('span', {});
  const kutu = /** @type {HTMLInputElement} */ (
    el('input', {
      type: 'search', sinif: 'listeSuzgec', id: 'listeSuzgec', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
      enterkeyhint: 'search', placeholder: t('liste.ara'), 'aria-label': t('liste.ara'),
      oninput: () => {
        suzgec = kutu.value;
        ciz();
      },
      onkeydown: (/** @type {KeyboardEvent} */ e) => {
        if (e.key === 'Enter' && ilkSonuc) {
          e.preventDefault();
          ilkSonuc();
        } else if (e.key === 'Escape' && kutu.value) {
          // İlk Esc kutuyu boşaltır; ikincisi paneli kapatır (ana.js).
          e.stopPropagation();
          kutu.value = '';
          suzgec = '';
          ciz();
        }
      },
    })
  );
  const bas = el(
    'div',
    { sinif: 'yanBas' },
    el(
      'label',
      { sinif: 'listeAra' },
      simge('ara'),
      kutu,
      el('button', { type: 'button', sinif: 'simgeDugme', id: 'listeKapat', 'aria-label': t('kapat'), title: t('kapat'), onclick: () => g.olay.kapat() }, simge('kapat')),
    ),
    el('div', { sinif: 'listeOzet' }, el('h2', {}, t('liste.baslik')), sayac),
  );
  const ekle = el('section', { sinif: 'listeEkle', 'aria-labelledby': 'listeEkleBaslik', hidden: true });
  const govde = el('div', { sinif: 'listeObekler' });
  const ipucu = el('p', { sinif: 'listeIpucu' }, t('liste.ipucu'));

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

  /** Sahnede olmayan arama sonuçları. @param {TerimDili} dil @returns {(() => void) | null} İlk sonucun eylemi */
  function ekleCiz(dil) {
    const sorgu = suzgec.trim();
    const sonuclar = sorgu ? g.ara(sorgu).filter((s) => !g.sahnedeMi(s.yapi)).slice(0, EKLE_SINIRI) : [];
    ekle.hidden = !sonuclar.length;
    if (!sonuclar.length) {
      doldur(ekle);
      return null;
    }
    doldur(
      ekle,
      el('h3', { id: 'listeEkleBaslik' }, t('liste.ekle')),
      el(
        'ul',
        { sinif: 'aramaListe' },
        ...sonuclar.map((s, i) => {
          const ad = yapiAdi(s.yapi, dil);
          const satir = el(
            'li',
            {},
            el(
              'button',
              { type: 'button', sinif: 'listeAd', id: `liste-ekle-${i}`, onclick: () => g.olay.ekle(s.yapi) },
              el('span', { sinif: 'aramaAd' }, terimOgesi('span', ad, s.yapi.ad[dil] ? dil : 'la'), s.yapi.ad.kisa ? el('span', { sinif: 'kisaAd' }, s.yapi.ad.kisa) : null),
            ),
          );
          // Eşleşen ad gösterilen addan başkaysa (başka dilde ya da eş anlamlı) altında yazılır.
          if (s.eslesen !== ad && s.eslesen !== s.yapi.ad.kisa) {
            /** @type {HTMLElement} */ (satir.firstElementChild).append(el('span', { sinif: 'aramaEk' }, el('span', { sinif: 'dilEtiketi' }, s.dil.toUpperCase()), terimOgesi('span', s.eslesen, s.dil)));
          }
          return satir;
        }),
      ),
    );
    return () => g.olay.ekle(sonuclar[0].yapi);
  }

  function ciz() {
    if (kap.hidden) return;
    const dil = g.terimDili();
    // Yeniden çizimde klavye odağı ve kaydırma yeri korunur.
    const odak = document.activeElement instanceof HTMLElement && kap.contains(document.activeElement) ? document.activeElement.id : '';
    const kaydirma = kap.scrollTop;
    const ilkEkle = ekleCiz(dil);
    const obekler = sahneListesi({ yapilar: g.yapilar, sahnede: g.sahnede, gizli: g.gizli, sistemi: g.sistemi, sistemSirasi: SISTEM_SIRASI, dil, suzgec });
    const toplam = obekler.reduce((n, o) => n + o.satirlar.length, 0);
    const suzuluyor = suzgec.trim() !== '';
    sayac.textContent = String(toplam);
    if (!toplam) {
      ilkSonuc = ilkEkle;
      doldur(govde, el('p', { sinif: 'listeBos' }, t(suzuluyor ? 'liste.sonucYok' : 'liste.bos')));
      return;
    }
    /** @type {HTMLElement | null} */
    let seciliSatir = null;
    let seciliKimlik = '';
    /** @type {Yapi | null} */
    let ilkSatir = null;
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
          el('span', { sinif: `nokta s-${o.sistem}`, 'aria-hidden': 'true' }),
          el('span', {}, t(`sistem.${o.sistem}`)),
          el('span', { sinif: 'obekSayi' }, String(o.satirlar.length)),
          simge('ok'),
        ),
      );
      if (!acik) return oge;
      const ul = el('ul', { sinif: 'listeSatirlar', id: kimlik });
      for (const s of o.satirlar) {
        ilkSatir ??= s.yapi;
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
    const ilk = /** @type {Yapi | null} */ (ilkSatir);
    ilkSonuc = ilkEkle ?? (suzuluyor && ilk ? () => g.olay.sec(ilk) : null);
    doldur(govde, ...ogeler);
    kap.scrollTop = kaydirma;
    if (odak && odak !== kutu.id) document.getElementById(odak)?.focus({ preventScroll: true });
    if (seciliSatir && seciliKimlik !== sonSecili) /** @type {HTMLElement} */ (seciliSatir).scrollIntoView({ block: 'nearest' });
    sonSecili = seciliKimlik;
  }

  return {
    ciz,
    /** @param {boolean} acik */
    ac(acik) {
      kap.hidden = !acik;
      if (!acik) return;
      if (!kap.contains(bas)) doldur(kap, bas, ekle, govde, ipucu);
      sonSecili = '';
      ciz();
    },
    acik: () => !kap.hidden,
    /** Arama kutusuna odaklanır (sahne çubuğundaki "Ekle" ve "/" tuşu). */
    odakla: () => kutu.focus({ preventScroll: true }),
  };
}
