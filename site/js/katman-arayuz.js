// @ts-check
// Katman listesi: sistemleri ve alt katmanlarını açıp kapatan, sistemin saydamlığını ayarlayan
// liste. Sistemler panelinin "Katmanlar" bölümünde durur (sahneler-arayuz.js; 8. faz). Her satırda
// sistemin renk noktası, adı, açma anahtarı ve alt katmanlarla saydamlığı açan ok vardır. Listenin
// sonunda ayrıntılı model anahtarı durur. Kurallar katman.js içindedir; burada yalnız ekran vardır.
// Durumu ana modül tutar; liste her değişiklikte olay bildirir ve yeniden çizilir.
import { boyutYaz } from './dil.js';
import { doldur, el, simge } from './dom.js';
import { OBUR_ALT, altGorunur } from './katman.js';

/**
 * @typedef {import('./katman.js').Katman} Katman
 * @typedef {import('./katman.js').AltKatman} AltKatman
 * @typedef {import('./katman.js').KatmanDurumu} KatmanDurumu
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 */

/** Sistemin klavye kısayolu: listedeki sırasına göre 1-9, onuncusu 0. @param {number} sira */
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
 *   ayrinti: () => { ayrintili: boolean, boyut: number, mesgul: boolean },
 *   olay: {
 *     sistem: (sistem: string, acik: boolean) => void, alt: (alt: string, acik: boolean) => void,
 *     opaklik: (sistem: string, deger: number) => void, ekliKaldir: () => void, ayrinti: (ayrintili: boolean) => void,
 *   }
 * }} g
 *   kapali: katman durumuna ve tek tek eklenenlere göre çizilmeyen ağlar (katman.js, kapaliAglar);
 *   indirilecek: verilen model dosyalarından henüz yüklenmemiş olanların toplam boyutu (bayt);
 *   ekliSayisi: katmanı kapalıyken tek tek eklenmiş (aramadan seçilmiş) yapıların sayısı;
 *   ayrinti: ayrıntılı model açık mı, açılırsa inecek boyut, bir model iniyor mu
 */
export function katmanPaneliKur(g) {
  const { kap, t } = g;
  /**
   * Ayarları (alt katmanlar, saydamlık) açık gösterilen sistemler. Liste on iki sisteme
   * kadar uzadığı için ayarlar kapalı gelir.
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

  /**
   * Anahtar görünümlü onay kutusu.
   * @param {string} id @param {boolean} acik @param {(acik: boolean) => void} degisti
   */
  const anahtar = (id, acik, degisti) => {
    const kutu = /** @type {HTMLInputElement} */ (el('input', { type: 'checkbox', role: 'switch', sinif: 'anahtar', id, onchange: (/** @type {Event} */ e) => degisti(/** @type {HTMLInputElement} */ (e.target).checked) }));
    kutu.checked = acik;
    return kutu;
  };

  /** @param {Katman} katman @param {number} sira */
  function satir(katman, sira) {
    const durum = g.durum();
    const kapali = g.kapali();
    const acik = durum.acik.has(katman.sistem);
    const ad = t(`sistem.${katman.sistem}`);
    // Sistem açıldığında gerekecek dosyalar: kapatılmamış alt katmanlarınkiler
    const gereken = [...new Set(katman.altlar.filter((a) => !durum.altKapali.has(a.id)).flatMap((a) => a.modeller))];
    const eksik = g.indirilecek(gereken);
    const tus = kisayolTusu(sira);

    const etiket = el(
      'label',
      { sinif: 'katmanEtiket', title: tus ? t('katman.kisayol', { tus }) : null },
      el('span', { sinif: `nokta s-${katman.sistem}`, 'aria-hidden': 'true' }),
      el('span', { sinif: 'katmanAd' }, ad),
      eksik > 0
        ? el('span', { sinif: 'katmanEk', title: acik ? null : t('katman.indir', { boyut: boyutYaz(eksik, g.arayuzDili) }) }, acik ? t('katman.yukleniyor') : boyutYaz(eksik, g.arayuzDili))
        : null,
      anahtar(`katman-${katman.sistem}`, acik, (isaretli) => g.olay.sistem(katman.sistem, isaretli)),
    );
    const genisMi = genis.has(katman.sistem);
    const ayarKimligi = `katman-ayar-${katman.sistem}`;
    const ust = el(
      'div',
      { sinif: 'katmanSatir' },
      etiket,
      el(
        'button',
        {
          type: 'button', sinif: 'katmanAc', id: `katman-ac-${katman.sistem}`,
          'aria-expanded': String(genisMi), 'aria-controls': ayarKimligi,
          'aria-label': t('katman.ayarlar', { ad }), title: t('katman.ayarlar', { ad }),
          onclick: () => {
            if (genisMi) genis.delete(katman.sistem);
            else genis.add(katman.sistem);
            ciz();
          },
        },
        simge('sag'),
      ),
    );

    const oge = el('li', { sinif: acik ? 'katman acik' : 'katman' }, ust);
    if (!genisMi) return oge;

    const ayar = el('div', { sinif: 'katmanAyar', id: ayarKimligi });
    if (katman.altlar.length > 1) {
      const liste = el('ul', { sinif: 'altKatmanlar' });
      for (const alt of katman.altlar) {
        // Kapalı sistemin alt katmanı açılırsa sistem yalnız o alt katmanla açılır (katman.js, altAyarla).
        // Anahtar gerçek durumu gösterir: yerini başka bir alt katman aldıysa kapalıdır (altGorunur).
        liste.append(el('li', {}, el('label', { sinif: 'katmanEtiket' }, el('span', { sinif: 'katmanAd' }, altAdi(alt)), anahtar(`alt-${alt.id}`, altGorunur(alt, durum, kapali), (isaretli) => g.olay.alt(alt.id, isaretli)))));
      }
      ayar.append(liste);
    }
    const yuzde = saydamlikYuzdesi(durum.opaklik.get(katman.sistem) ?? 1);
    const deger = el('output', {}, t('katman.yuzde', { n: yuzde }));
    const surgu = el('input', {
      type: 'range', id: `saydamlik-${katman.sistem}`, min: '0', max: '90', step: '5', value: String(yuzde),
      'aria-label': `${t('katman.saydamlik')}: ${ad}`,
      // Sürgü sürüklenirken liste yeniden çizilmez; yalnız yanındaki sayı güncellenir.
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

  function ayrintiSatiri() {
    const a = g.ayrinti();
    const kutu = anahtar('katmanAyrintili', a.ayrintili, (isaretli) => g.olay.ayrinti(isaretli));
    /** @type {HTMLInputElement} */ (kutu).disabled = a.mesgul;
    return el(
      'label',
      { sinif: 'katmanEtiket ayrintiSatiri' },
      el('span', { sinif: 'katmanAd' }, t('katman.ayrintili')),
      !a.ayrintili && a.boyut > 0 ? el('span', { sinif: 'katmanEk' }, t('katman.ayrintiliEk', { boyut: boyutYaz(a.boyut, g.arayuzDili) })) : null,
      kutu,
    );
  }

  function ciz() {
    if (kap.hidden) return;
    // Yeniden çizimde klavye odağı korunur.
    const odak = document.activeElement instanceof HTMLElement && kap.contains(document.activeElement) ? document.activeElement.id : '';
    const ekli = g.ekliSayisi();
    doldur(
      kap,
      el('ul', { sinif: 'katmanListe' }, ...g.katmanlar.map(satir)),
      ekli > 0
        ? el('p', { sinif: 'katmanEkli' }, el('span', {}, t('katman.ekli', { n: ekli })), el('button', { type: 'button', sinif: 'bag', id: 'katmanEkliKaldir', onclick: () => g.olay.ekliKaldir() }, t('katman.ekliKaldir')))
        : null,
      ayrintiSatiri(),
    );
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
