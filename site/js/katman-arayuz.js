// @ts-check
// Katman paneli: sistemleri ve alt katmanlarını açıp kapatan, sistemin saydamlığını
// ayarlayan panel. Kurallar katman.js içindedir; burada yalnız ekran vardır. Durumu
// ana modül tutar; panel her değişiklikte olay bildirir ve yeniden çizilir.
import { boyutYaz } from './dil.js';
import { doldur, el, simge } from './dom.js';
import { OBUR_ALT, altGorunur } from './katman.js';

/**
 * @typedef {import('./katman.js').Katman} Katman
 * @typedef {import('./katman.js').AltKatman} AltKatman
 * @typedef {import('./katman.js').KatmanDurumu} KatmanDurumu
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 */

/** Sistemin klavye kısayolu: paneldeki sırasına göre 1-9, onuncusu 0. @param {number} sira */
export function kisayolTusu(sira) {
  return sira < 9 ? String(sira + 1) : sira === 9 ? '0' : '';
}

/**
 * @param {{
 *   kap: HTMLElement, t: Ceviri, arayuzDili: 'tr' | 'en', katmanlar: Katman[],
 *   durum: () => KatmanDurumu,
 *   kapali: () => ReadonlySet<string>,
 *   indirilecek: (modeller: string[]) => number,
 *   ekliSayisi: () => number,
 *   olay: {
 *     sistem: (sistem: string, acik: boolean) => void, alt: (alt: string, acik: boolean) => void,
 *     opaklik: (sistem: string, deger: number) => void, ekliKaldir: () => void, kapat: () => void
 *   }
 * }} g
 *   kapali: katman durumuna ve tek tek eklenenlere göre çizilmeyen ağlar (katman.js, kapaliAglar);
 *   indirilecek: verilen model dosyalarından henüz yüklenmemiş olanların toplam boyutu (bayt);
 *   ekliSayisi: katmanı kapalıyken tek tek eklenmiş (aramadan seçilmiş) yapıların sayısı
 */
export function katmanPaneliKur(g) {
  const { kap, t } = g;
  /**
   * Ayarları (alt katmanlar, saydamlık) açık gösterilen sistemler. Liste on iki sisteme
   * kadar uzadığı için ayarlar kapalı gelir; sistem panelden açıldığında ayarları da açılır.
   * @type {Set<string>}
   */
  const genis = new Set();

  /** @param {AltKatman} alt */
  const altAdi = (alt) => {
    const anahtar = `altKatman.${alt.id}`;
    const ad = t(anahtar);
    return ad === anahtar || alt.alt === OBUR_ALT ? t('altKatman.diger') : ad;
  };

  /** @param {number} opaklik 0-1 */
  const saydamlikYuzdesi = (opaklik) => Math.round((1 - opaklik) * 20) * 5;

  /** @param {Katman} katman @param {number} sira */
  function satir(katman, sira) {
    const durum = g.durum();
    const kapali = g.kapali();
    const acik = durum.acik.has(katman.sistem);
    const ad = t(`sistem.${katman.sistem}`);
    // Sistem açıldığında gerekecek dosyalar: kapatılmamış alt katmanlarınkiler
    const gereken = [...new Set(katman.altlar.filter((a) => !durum.altKapali.has(a.id)).flatMap((a) => a.modeller))];
    const eksik = g.indirilecek(gereken);

    const kutu = el('input', {
      type: 'checkbox', id: `katman-${katman.sistem}`,
      onchange: (/** @type {Event} */ e) => {
        const isaretli = /** @type {HTMLInputElement} */ (e.target).checked;
        if (isaretli) genis.add(katman.sistem);
        else genis.delete(katman.sistem);
        g.olay.sistem(katman.sistem, isaretli);
      },
    });
    /** @type {HTMLInputElement} */ (kutu).checked = acik;
    const ust = el('div', { sinif: 'katmanSatir' }, el('label', { sinif: 'katmanEtiket' }, kutu, el('span', {}, ad)));
    if (eksik > 0) {
      ust.append(el('span', { sinif: 'katmanEk', title: acik ? null : t('katman.indir', { boyut: boyutYaz(eksik, g.arayuzDili) }) }, acik ? t('katman.yukleniyor') : boyutYaz(eksik, g.arayuzDili)));
    }
    const tus = kisayolTusu(sira);
    if (tus) ust.append(el('kbd', { title: t('katman.kisayol', { tus }) }, tus));
    const genisMi = genis.has(katman.sistem);
    const ayarKimligi = `katman-ayar-${katman.sistem}`;
    ust.append(
      el(
        'button',
        {
          type: 'button', sinif: 'simgeDugme katmanAc', id: `katman-ac-${katman.sistem}`,
          'aria-expanded': String(genisMi), 'aria-controls': ayarKimligi,
          'aria-label': t('katman.ayarlar', { ad }), title: t('katman.ayarlar', { ad }),
          onclick: () => {
            if (genisMi) genis.delete(katman.sistem);
            else genis.add(katman.sistem);
            ciz();
          },
        },
        simge('ok'),
      ),
    );

    const oge = el('li', { sinif: acik ? 'katman acik' : 'katman' }, ust);
    if (!genisMi) return oge;

    const ayar = el('div', { sinif: 'katmanAyar', id: ayarKimligi });
    if (katman.altlar.length > 1) {
      const liste = el('ul', { sinif: 'altKatmanlar' });
      for (const alt of katman.altlar) {
        const altKutu = el('input', { type: 'checkbox', id: `alt-${alt.id}`, onchange: (/** @type {Event} */ e) => g.olay.alt(alt.id, /** @type {HTMLInputElement} */ (e.target).checked) });
        // Kapalı sistemin alt katmanı işaretlenirse sistem yalnız o alt katmanla açılır (katman.js, altAyarla).
        // Kutu gerçek durumu gösterir: yerini başka bir alt katman aldıysa boştur (altGorunur).
        /** @type {HTMLInputElement} */ (altKutu).checked = altGorunur(alt, durum, kapali);
        liste.append(el('li', {}, el('label', { sinif: 'katmanEtiket' }, altKutu, el('span', {}, altAdi(alt)))));
      }
      ayar.append(liste);
    }
    const yuzde = saydamlikYuzdesi(durum.opaklik.get(katman.sistem) ?? 1);
    const deger = el('output', {}, t('katman.yuzde', { n: yuzde }));
    const surgu = el('input', {
      type: 'range', id: `saydamlik-${katman.sistem}`, min: '0', max: '90', step: '5', value: String(yuzde),
      'aria-label': `${t('katman.saydamlik')}: ${ad}`,
      // Sürgü sürüklenirken panel yeniden çizilmez; yalnız yanındaki sayı güncellenir.
      oninput: (/** @type {Event} */ e) => {
        const n = Number(/** @type {HTMLInputElement} */ (e.target).value);
        deger.textContent = t('katman.yuzde', { n });
        g.olay.opaklik(katman.sistem, 1 - n / 100);
      },
    });
    ayar.append(el('label', { sinif: 'saydamlik' }, el('span', {}, t('katman.saydamlik')), surgu, deger));
    oge.append(ayar);
    return oge;
  }

  function ciz() {
    if (kap.hidden) return;
    // Yeniden çizimde klavye odağı ve kaydırma yeri korunur.
    const odak = document.activeElement instanceof HTMLElement && kap.contains(document.activeElement) ? document.activeElement.id : '';
    const kaydirma = kap.scrollTop;
    const ekli = g.ekliSayisi();
    doldur(
      kap,
      el(
        'div',
        { sinif: 'yanBas' },
        el('h2', {}, t('katman.baslik')),
        el('button', { type: 'button', sinif: 'simgeDugme', id: 'katmanKapat', 'aria-label': t('kapat'), title: t('kapat'), onclick: () => g.olay.kapat() }, simge('kapat')),
      ),
      el('ul', { sinif: 'katmanListe' }, ...g.katmanlar.map(satir)),
      ekli > 0
        ? el('p', { sinif: 'katmanEkli' }, el('span', {}, t('katman.ekli', { n: ekli })), el('button', { type: 'button', sinif: 'bag', id: 'katmanEkliKaldir', onclick: () => g.olay.ekliKaldir() }, t('katman.ekliKaldir')))
        : null,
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
