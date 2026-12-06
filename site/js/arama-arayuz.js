// @ts-check
// Arama kutusu ve sonuç listesi. Eşleştirme mantığı arama.js içindedir; burada
// yalnız ekran ve klavye davranışı vardır.
import { doldur, el } from './dom.js';
import { terimOgesi } from './kart.js';
import { yapiAdi } from './veri.js';

/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./veri.js').TerimDili} TerimDili
 * @typedef {import('./arama.js').Sonuc} Sonuc
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 */

/**
 * @param {{
 *   kutu: HTMLInputElement, liste: HTMLElement, t: Ceviri,
 *   bul: (sorgu: string) => Sonuc[], terimDili: () => TerimDili, sec: (yapi: Yapi) => void
 * }} g
 */
export function aramaKur({ kutu, liste, t, bul, terimDili, sec }) {
  /** @type {Sonuc[]} */
  let sonuclar = [];
  let etkin = -1;

  const kapat = () => {
    liste.hidden = true;
    kutu.setAttribute('aria-expanded', 'false');
    kutu.removeAttribute('aria-activedescendant');
    etkin = -1;
  };

  const isaretle = () => {
    [...liste.children].forEach((oge, i) => oge.setAttribute('aria-selected', String(i === etkin)));
    if (etkin >= 0) {
      const oge = liste.children[etkin];
      kutu.setAttribute('aria-activedescendant', oge.id);
      oge.scrollIntoView({ block: 'nearest' });
    } else {
      kutu.removeAttribute('aria-activedescendant');
    }
  };

  /** @param {Sonuc} s */
  const sonucSec = (s) => {
    kutu.value = '';
    kapat();
    kutu.blur();
    sec(s.yapi);
  };

  const yenile = () => {
    const sorgu = kutu.value.trim();
    if (!sorgu) {
      kapat();
      return;
    }
    const dil = terimDili();
    sonuclar = bul(sorgu);
    etkin = sonuclar.length ? 0 : -1;
    if (!sonuclar.length) {
      doldur(liste, el('li', { sinif: 'aramaBos', role: 'presentation' }, t('ara.yok')));
    } else {
      doldur(
        liste,
        ...sonuclar.map((s, i) => {
          const ad = yapiAdi(s.yapi, dil);
          const satir = el(
            'li',
            { id: `aramaSonuc${i}`, role: 'option', 'aria-selected': 'false' },
            el('span', { sinif: 'aramaAd' }, terimOgesi('span', ad, s.yapi.ad[dil] ? dil : 'la'), s.yapi.ad.kisa ? el('span', { sinif: 'kisaAd' }, s.yapi.ad.kisa) : null),
          );
          // Eşleşen ad görünen addan farklıysa (başka dil ya da eş anlamlı) altında gösterilir.
          const ek = el('span', { sinif: 'aramaEk' });
          if (s.eslesen !== ad && s.eslesen !== s.yapi.ad.kisa) ek.append(el('span', { sinif: 'dilEtiketi' }, s.dil.toUpperCase()), terimOgesi('span', s.eslesen, s.dil));
          // Başlıklar işaretlenir; bölümleri ayrı modellenmiş bütün yapı (Musculus biceps brachii) başlık değildir.
          if (s.yapi.tur === 'grup') ek.append(el('span', { sinif: 'rozet' }, t('tur.grup')));
          if (ek.childNodes.length) satir.append(ek);
          // mousedown: kutu odağını yitirmeden seçim yapılsın
          satir.addEventListener('mousedown', (e) => e.preventDefault());
          satir.addEventListener('click', () => sonucSec(s));
          return satir;
        }),
      );
    }
    liste.hidden = false;
    kutu.setAttribute('aria-expanded', 'true');
    isaretle();
  };

  kutu.addEventListener('input', yenile);
  kutu.addEventListener('focus', yenile);
  kutu.addEventListener('blur', () => setTimeout(kapat, 120));
  kutu.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (liste.hidden) yenile();
      if (!sonuclar.length) return;
      e.preventDefault();
      etkin = (etkin + (e.key === 'ArrowDown' ? 1 : -1) + sonuclar.length) % sonuclar.length;
      isaretle();
    } else if (e.key === 'Enter') {
      if (!liste.hidden && etkin >= 0 && sonuclar[etkin]) {
        e.preventDefault();
        sonucSec(sonuclar[etkin]);
      }
    } else if (e.key === 'Escape') {
      if (kutu.value) {
        kutu.value = '';
        kapat();
      } else {
        kutu.blur();
      }
      e.stopPropagation();
    }
  });

  return {
    /** Terim dili değişince açık listeyi yeniler. */
    yenile: () => {
      if (!liste.hidden) yenile();
    },
    kapat,
    /**
     * Aramayı açar ya da kapatır.
     * @param {boolean} acik
     * @param {string} ipucu Kutunun içinde görünen yazı
     */
    etkinlestir(acik, ipucu) {
      kutu.disabled = !acik;
      kutu.placeholder = ipucu;
      if (!acik) {
        kutu.value = '';
        kapat();
      }
    },
  };
}
