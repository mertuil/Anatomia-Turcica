// @ts-check
// "Göster" quizinin ekranı: ad verilir, kullanıcı yapıyı model üzerinde tıklar.
// Kurallar quiz.js içindedir; burada panel, renkli geri bildirim ve saklama var.
// İlerleme her cevaptan sonra tarayıcıya yazılır; yarım kalan tur sayfa
// yenilenince kaldığı yerden sürer.
import { AYAR } from './ayar.js';
import { depoOku, depoSil, depoYaz } from './depo.js';
import { doldur, el } from './dom.js';
import { terimOgesi } from './kart.js';
import {
  cevabiIsle, cevapla, gecerliSoru, genelOzet, ilerlemeOku, sonrakiSoru, turBaslat, turBitti, turOku, turOzeti, turuKaydet,
} from './quiz.js';
import { esanlamlar, yapiAdi, yapiAglari } from './veri.js';

/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./veri.js').TerimDili} TerimDili
 * @typedef {import('./veri.js').Taraf} Taraf
 * @typedef {import('./quiz.js').Tur} Tur
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 */

const DEPO_ILERLEME = 'quiz';
const DEPO_TUR = 'quizTur';

export class QuizArayuz {
  /**
   * @param {{
   *   kap: HTMLElement, t: Ceviri,
   *   gorunum: import('./gorunum.js').Gorunum, sahne: import('./sahne.js').Sahne,
   *   agdan: Map<string, { yapi: Yapi, taraf: Taraf }>, kimlikten: Map<string, Yapi>,
   *   adaylar: Yapi[], terimDili: () => TerimDili, cik: () => void, degisti: () => void
   * }} g
   *   adaylar: sorulabilecek yapılar; degisti: panelin boyu değişince çağrılır
   */
  constructor(g) {
    this.g = g;
    this.ilerleme = ilerlemeOku(null);
    /** @type {Tur | null} */
    this.tur = null;
    /** Biten turun özeti gösterilirken tutulur @type {Tur | null} */
    this.bitenTur = null;
    this.devam = false;
    /** Son cevapta tıklanan ağlar (yanlışsa kırmızı gösterilir) @type {string[] | null} */
    this.tiklanan = null;
    /** Doğru yapıya gitmeden önceki kamera pozu @type {ReturnType<import('./sahne.js').Sahne['pozAl']> | null} */
    this.oncekiPoz = null;
  }

  get kimlikler() {
    return this.g.adaylar.map((y) => y.id);
  }

  /** Quize girer: yarım tur varsa onu sürdürür, yoksa yenisini başlatır. */
  baslat() {
    this.ilerleme = ilerlemeOku(depoOku(DEPO_ILERLEME, null));
    this.bitenTur = null;
    this.tiklanan = null;
    this.oncekiPoz = null;
    if (!this.kimlikler.length) {
      this.tur = null;
      this.ciz();
      return;
    }
    this.tur = turOku(depoOku(DEPO_TUR, null), new Set(this.kimlikler));
    if (this.tur) {
      this.devam = true;
      this.g.sahne.ondenBak(this.g.gorunum.kutu());
      if (this.cevaplandi()) this.isaretle(false);
      this.ciz();
    } else {
      this.yeniTur();
    }
  }

  /** Quizden çıkarken işaretleri temizler. */
  birak() {
    this.g.gorunum.isaretle(new Map(), false);
    this.g.gorunum.uzerindeYap([]);
  }

  yeniTur() {
    this.tur = turBaslat(this.kimlikler, this.ilerleme, { sayi: AYAR.quizSoruSayisi, dil: this.g.terimDili() });
    this.bitenTur = null;
    this.devam = false;
    this.tiklanan = null;
    this.oncekiPoz = null;
    depoYaz(DEPO_TUR, this.tur);
    this.g.gorunum.isaretle(new Map(), false);
    this.g.sahne.ondenBak(this.g.gorunum.kutu());
    this.ciz();
  }

  /** Sıradaki soru cevaplanmış mı (cevap gösteriliyor mu). */
  cevaplandi() {
    const soru = this.tur ? gecerliSoru(this.tur) : null;
    return !!soru && soru.cevap !== null;
  }

  /** Cevap beklenirken true: ana modül bu sırada tıklamayı ve üzerine gelmeyi quize yollar. */
  cevapBekliyor() {
    return !!this.tur && !turBitti(this.tur) && !this.cevaplandi();
  }

  /**
   * Model üzerinde bir ağa tıklandı.
   * @param {string} ag
   */
  tikla(ag) {
    if (!this.tur || !this.cevapBekliyor()) return;
    const kayit = this.g.agdan.get(ag);
    if (!kayit) return;
    const sonuc = cevapla(this.tur, kayit.yapi.id);
    if (!sonuc) return;
    this.tur = sonuc.tur;
    this.ilerleme = cevabiIsle(this.ilerleme, sonuc.beklenen, sonuc.dogru, Date.now());
    depoYaz(DEPO_ILERLEME, this.ilerleme);
    depoYaz(DEPO_TUR, this.tur);
    this.tiklanan = yapiAglari(kayit.yapi, kayit.taraf);
    this.devam = false;
    this.ciz();
    this.isaretle(true);
  }

  /**
   * Cevabı model üzerinde gösterir: doğru yapı yeşil, yanlış tıklanan kırmızı,
   * öbür yapılar soluk. Yanlışta kamera doğru yapıya gider.
   * @param {boolean} kamera
   */
  isaretle(kamera) {
    const soru = this.tur ? gecerliSoru(this.tur) : null;
    if (!soru || soru.cevap === null) return;
    /** @type {Map<string, 'dogru' | 'yanlis'>} */
    const isaret = new Map();
    const dogruYapi = this.g.kimlikten.get(soru.yapiId);
    const dogruAglar = dogruYapi ? yapiAglari(dogruYapi) : [];
    if (!soru.dogru) {
      const yanlisYapi = this.g.kimlikten.get(soru.cevap);
      for (const a of this.tiklanan ?? (yanlisYapi ? yapiAglari(yanlisYapi) : [])) isaret.set(a, 'yanlis');
    }
    for (const a of dogruAglar) isaret.set(a, 'dogru');
    this.g.gorunum.uzerindeYap([]);
    this.g.gorunum.isaretle(isaret, true);
    if (kamera && !soru.dogru && dogruAglar.length) {
      this.oncekiPoz = this.g.sahne.pozAl();
      this.g.sahne.sigdir(this.g.gorunum.kutu(dogruAglar), { pay: 2.4 });
    }
  }

  sonraki() {
    if (!this.tur || !this.cevaplandi()) return;
    this.tur = sonrakiSoru(this.tur);
    this.tiklanan = null;
    this.g.gorunum.isaretle(new Map(), false);
    if (this.oncekiPoz) {
      this.g.sahne.pozaGit(this.oncekiPoz);
      this.oncekiPoz = null;
    }
    if (turBitti(this.tur)) {
      this.ilerleme = turuKaydet(this.ilerleme, this.tur, Date.now());
      depoYaz(DEPO_ILERLEME, this.ilerleme);
      depoSil(DEPO_TUR);
      this.bitenTur = this.tur;
      this.tur = null;
    } else {
      depoYaz(DEPO_TUR, this.tur);
    }
    this.ciz();
  }

  /** Terim dili değişti: soru adı yeni dilde yazılır. */
  dilDegisti() {
    this.ciz();
  }

  /**
   * Yapının adını, seçili terim dilinde ve eş anlamlılarıyla verir.
   * @param {Yapi} yapi
   * @param {string} etiket
   * @param {string} sinif
   */
  adOgesi(yapi, etiket, sinif) {
    const dil = this.g.terimDili();
    const gercekDil = yapi.ad[dil] ? dil : 'la';
    const kap = el('div', { sinif: 'quizAdKabi' }, terimOgesi(etiket, yapiAdi(yapi, dil), gercekDil, sinif));
    const es = esanlamlar(yapi, gercekDil);
    if (es.length) kap.append(terimOgesi('p', es.join(' · '), gercekDil, 'kartEs'));
    return kap;
  }

  ciz() {
    const { t, kap } = this.g;
    const cikDugmesi = el('button', { type: 'button', sinif: 'dugme', onclick: () => this.g.cik() }, t('quiz.cik'));

    // Sorulacak yapı yok
    if (!this.kimlikler.length) {
      doldur(kap, el('div', { sinif: 'quiz' }, el('p', { sinif: 'quizEtiket' }, t('menu.quiz')), el('p', {}, t('quiz.yok')), el('div', { sinif: 'quizEylem' }, cikDugmesi)));
      this.g.degisti();
      return;
    }

    // Tur özeti
    if (!this.tur && this.bitenTur) {
      const ozet = turOzeti(this.bitenTur);
      const genel = genelOzet(this.ilerleme);
      const govde = el('div', { sinif: 'quiz' }, el('p', { sinif: 'quizEtiket' }, t('quiz.bitti')), el('h2', { sinif: 'quizPuan' }, t('quiz.puan', { dogru: ozet.dogru, toplam: ozet.toplam })));
      if (ozet.yanlislar.length) {
        const liste = el('ul', { sinif: 'quizYanlislar' });
        for (const id of ozet.yanlislar) {
          const yapi = this.g.kimlikten.get(id);
          if (!yapi) continue;
          const dil = this.g.terimDili();
          liste.append(el('li', {}, terimOgesi('span', yapiAdi(yapi, dil), yapi.ad[dil] ? dil : 'la')));
        }
        govde.append(el('h3', {}, t('quiz.yanlislar')), liste);
      } else {
        govde.append(el('p', { sinif: 'quizSonuc dogru' }, t('quiz.hepsiDogru')));
      }
      govde.append(el('p', { sinif: 'soluk kucuk' }, t('quiz.genel', { dogru: genel.dogru, yanlis: genel.yanlis, tur: genel.tur })));
      const yeni = el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => this.yeniTur() }, t('quiz.yeniTur'));
      govde.append(el('div', { sinif: 'quizEylem' }, yeni, cikDugmesi));
      doldur(kap, govde);
      yeni.focus({ preventScroll: true });
      this.g.degisti();
      return;
    }

    if (!this.tur) return;
    const tur = this.tur;
    const soru = gecerliSoru(tur);
    const yapi = soru ? this.g.kimlikten.get(soru.yapiId) : undefined;
    if (!soru || !yapi) return;

    // İlerleme noktaları
    const noktalar = el('div', { sinif: 'quizNoktalar', 'aria-hidden': 'true' });
    tur.sorular.forEach((s, i) => {
      const sinif = s.cevap === null ? (i === tur.sira ? 'simdi' : '') : s.dogru ? 'dogru' : 'yanlis';
      noktalar.append(el('span', { sinif }));
    });

    const govde = el(
      'div',
      { sinif: 'quiz' },
      el('div', { sinif: 'quizUst' }, el('p', { sinif: 'quizEtiket' }, t('quiz.baslik')), el('p', { sinif: 'quizSayac' }, t('quiz.soru', { n: tur.sira + 1, toplam: tur.sorular.length }))),
      this.adOgesi(yapi, 'h2', 'quizAd'),
      noktalar,
    );

    /** @type {HTMLElement | null} */
    let odak = null;
    if (soru.cevap === null) {
      govde.append(el('p', { sinif: 'soluk kucuk' }, this.devam ? `${t('quiz.devam')} ${t('quiz.ipucu')}` : t('quiz.ipucu')));
      govde.append(el('div', { sinif: 'quizEylem' }, cikDugmesi));
    } else {
      const sonuc = el('p', { sinif: soru.dogru ? 'quizSonuc dogru' : 'quizSonuc yanlis', role: 'status' }, soru.dogru ? t('quiz.dogru') : t('quiz.yanlis'));
      govde.append(sonuc);
      if (!soru.dogru) {
        const yanlisYapi = this.g.kimlikten.get(soru.cevap);
        const satir = el('p', { sinif: 'kucuk' });
        if (yanlisYapi) {
          const dil = this.g.terimDili();
          const [once, sonra] = t('quiz.tikladigin', { ad: '\u0000' }).split('\u0000');
          satir.append(once, terimOgesi('span', yapiAdi(yanlisYapi, dil), yanlisYapi.ad[dil] ? dil : 'la'), sonra ?? '', ' ');
        }
        satir.append(t('quiz.dogrusu'));
        govde.append(satir);
      }
      const sonDugme = tur.sira + 1 >= tur.sorular.length;
      odak = el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => this.sonraki() }, sonDugme ? t('quiz.sonucuGor') : t('quiz.sonraki'));
      govde.append(el('div', { sinif: 'quizEylem' }, odak, cikDugmesi));
    }
    doldur(kap, govde);
    odak?.focus({ preventScroll: true });
    this.g.degisti();
  }
}
