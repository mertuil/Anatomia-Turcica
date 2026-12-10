// @ts-check
// İlk açılış rehberi (306-307, 310). Keşfet'te dört adımlık küçük bir kart: modeli çevirme,
// yapı seçme, sahneyi kurma, öbür bölümler. Geniş düzende sağ altta, dar düzende altta durur. "İleri" ile adım adım ilerler, "Atla" ya da
// son adımdaki "Başla" ile kapanır ve bir daha çıkmaz (tarayıcıda saklanır). Kart
// açıkken ya da Keşfet dışında gizlenir; görülmüş sayılmaz, Keşfet'e dönünce yine çıkar.
// Metinler taslaktır; sahibinin onayıyla kesinleşir.
import { depoOku, depoYaz } from './depo.js';
import { doldur, el } from './dom.js';

/** Saklama anahtarı (depo.js öneki önüne eklenir). */
export const REHBER_ANAHTARI = 'rehberGoruldu';

/**
 * Adımların metinleri; dokunmatik ekranda ikinci metin kullanılır. Anahtarlar t(...) içinde
 * düz yazılır ki sinama/dil.test.mjs onları görsün.
 * @param {(anahtar: string) => string} t
 * @param {boolean} dokunmatik
 */
function adimlar(t, dokunmatik) {
  return [
    { baslik: t('rehber.cevir'), metin: dokunmatik ? t('rehber.cevirMetin.dokunma') : t('rehber.cevirMetin') },
    { baslik: t('rehber.sec'), metin: dokunmatik ? t('rehber.secMetin.dokunma') : t('rehber.secMetin') },
    { baslik: t('rehber.kur'), metin: t('rehber.kurMetin') },
    { baslik: t('rehber.bolumler'), metin: t('rehber.bolumlerMetin') },
  ];
}

/**
 * Rehberi kurar.
 * @param {HTMLElement} kap Rehberin öğesi (index.html'de #rehber)
 * @param {{ dokunmatik: boolean, t: (anahtar: string, degiskenler?: Record<string, string | number>) => string }} secenek
 * @returns {{ goster: (gorunur: boolean) => void, bitti: () => boolean }}
 */
export function rehberKur(kap, { dokunmatik, t }) {
  const ADIMLAR = adimlar(t, dokunmatik);
  let adim = 0;
  let bitti = Boolean(depoOku(REHBER_ANAHTARI, false));
  let istenen = false;

  function kapat() {
    bitti = true;
    depoYaz(REHBER_ANAHTARI, true);
    kap.hidden = true;
  }

  function ciz() {
    const a = ADIMLAR[adim];
    const son = adim === ADIMLAR.length - 1;
    doldur(
      kap,
      el('p', { sinif: 'rehberSira' }, t('rehber.sira', { n: adim + 1, toplam: ADIMLAR.length })),
      el('h2', { sinif: 'rehberBaslik', id: 'rehberBaslik' }, a.baslik),
      el('p', { sinif: 'rehberMetin' }, a.metin),
      el(
        'div',
        { sinif: 'rehberDugmeler' },
        el('span', { sinif: 'rehberNoktalar', 'aria-hidden': 'true' }, ...ADIMLAR.map((_, i) => el('span', { sinif: i === adim ? 'etkin' : '' }))),
        son ? null : el('button', { type: 'button', sinif: 'rehberAtla', onclick: kapat }, t('rehber.atla')),
        el(
          'button',
          {
            type: 'button',
            sinif: 'rehberIleri',
            onclick: () => {
              if (son) kapat();
              else {
                adim++;
                ciz();
              }
            },
          },
          t(son ? 'rehber.basla' : 'rehber.ileri'),
        ),
      ),
    );
    kap.setAttribute('aria-labelledby', 'rehberBaslik');
  }

  kap.setAttribute('role', 'dialog');
  kap.setAttribute('aria-modal', 'false');
  kap.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      kapat();
    }
  });

  return {
    goster(gorunur) {
      istenen = gorunur;
      if (bitti) return;
      if (istenen && kap.hidden) ciz();
      kap.hidden = !istenen;
    },
    bitti: () => bitti,
  };
}
