// @ts-check
// "Göster" quizinin ekranı: ad verilir, kullanıcı yapıyı model üzerinde tıklar.
// Kurallar quiz.js içindedir; burada panel, renkli geri bildirim ve saklama var.
// Sorular quize girildiği anda sahnede duran ve tıklanabilen yapılardan seçilir
// (sahneye özel quiz): kapalı katmandaki, gizlenmiş ya da başka yapıların altında
// kalmış yapı sorulmaz. İlerleme her cevaptan sonra tarayıcıya yazılır; yarım
// kalan tur, sahne aynıysa sayfa yenilenince kaldığı yerden sürer.
import { AYAR } from './ayar.js';
import { depoOku, depoSil, depoYaz } from './depo.js';
import { doldur, el } from './dom.js';
import { terimOgesi } from './kart.js';
import {
  cevabiIsle, cevapla, gecerliSoru, genelOzet, ilerlemeOku, sonrakiSoru, turBaslat, turBitti, turOku, turOzeti, turuKaydet,
} from './quiz.js';
import { adinDili, altAd, esanlamlar, yapiAdi, yapiAglari } from './veri.js';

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
   *   adaylar: () => Yapi[], kapsanan: (yapi: Yapi) => string[], gizliVar: () => boolean,
   *   tumunuGoster: () => void, terimDili: () => TerimDili, cik: () => void, degisti: () => void
   * }} g
   *   adaylar: o an sahnede sorulabilecek yapılar (quize girerken bir kez sorulur);
   *   kapsanan: yapının modeldeki ağları (bölümleri ayrı modellenmiş yapıda bölümlerinin ağları);
   *   gizliVar: kullanıcının gizlediği yapı var mı; tumunuGoster: gizlenenleri gösterir;
   *   degisti: panelin boyu değişince çağrılır
   */
  constructor(g) {
    this.g = g;
    /** Bu quiz oturumunda sorulabilecek yapılar @type {Yapi[]} */
    this.adaylar = [];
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
    return this.adaylar.map((y) => y.id);
  }

  /** Kamerayı sahnede çizilen yapıların tamamına, önden bakacak biçimde yerleştirir. */
  sahneyeBak() {
    this.g.sahne.ondenBak(this.g.gorunum.kutu(this.g.gorunum.gorunenler()));
  }

  /**
   * Quize girer: sahnedeki adayları belirler; yarım tur varsa ve soruları hâlâ
   * adaysa onu sürdürür, yoksa yenisini başlatır.
   */
  baslat() {
    this.g.gorunum.isaretle(new Map(), false);
    this.adaylar = this.g.adaylar();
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
      // Önce panel çizilir: kamera, panelin kapattığı alanı hesaba katarak yerleşir.
      this.ciz();
      this.sahneyeBak();
      if (this.cevaplandi()) this.isaretle(false);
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
    this.ciz();
    this.sahneyeBak();
  }

  /** Gizlenmiş yapıları gösterir ve quizi yeni sahneyle yeniden kurar. */
  tumunuGoster() {
    this.g.tumunuGoster();
    this.baslat();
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
    const soru = gecerliSoru(this.tur);
    if (!kayit || !soru) return;
    // Sorulan yapının kapsadığı her ağ doğru sayılır: bölümleri ayrı modellenmiş bir
    // kas sorulduğunda (Musculus biceps brachii) başlarından herhangi birine tıklamak
    // doğrudur. Yanlışta cevap, tıklanan ağın kendi yapısıdır.
    const sorulan = this.g.kimlikten.get(soru.yapiId);
    const dogruAg = !!sorulan && this.g.kapsanan(sorulan).includes(ag);
    const sonuc = cevapla(this.tur, dogruAg ? soru.yapiId : kayit.yapi.id);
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
    const dogruAglar = dogruYapi ? this.g.kapsanan(dogruYapi) : [];
    if (!soru.dogru) {
      const yanlisYapi = this.g.kimlikten.get(soru.cevap);
      for (const a of this.tiklanan ?? (yanlisYapi ? this.g.kapsanan(yanlisYapi) : [])) isaret.set(a, 'yanlis');
    }
    for (const a of dogruAglar) isaret.set(a, 'dogru');
    this.g.gorunum.uzerindeYap([]);
    this.g.gorunum.isaretle(isaret, true);
    const cizilen = new Set(this.g.gorunum.gorunenler());
    const gidilecek = dogruAglar.filter((a) => cizilen.has(a));
    if (kamera && !soru.dogru && gidilecek.length) {
      this.oncekiPoz = this.g.sahne.pozAl();
      this.g.sahne.sigdir(this.g.gorunum.kutu(gidilecek), { pay: 2.4 });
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

  /**
   * Yapının adını, adların dilinde ve eş anlamlılarıyla verir; Türkçe arayüzde Türkçe ad altında.
   * @param {Yapi} yapi
   * @param {string} etiket
   * @param {string} sinif
   */
  adOgesi(yapi, etiket, sinif) {
    const dil = this.g.terimDili();
    const gercekDil = adinDili(yapi, dil);
    const kap = el('div', { sinif: 'quizAdKabi' }, terimOgesi(etiket, yapiAdi(yapi, dil), gercekDil, sinif));
    const es = esanlamlar(yapi, gercekDil);
    if (es.length) kap.append(terimOgesi('p', es.join(' · '), gercekDil, 'kartEs'));
    // Türkçe arayüzde Türkçe ad, kartta olduğu gibi başlığın altında (159. karar)
    const trAd = altAd(yapi, dil);
    if (trAd) {
      const satir = terimOgesi('p', trAd, 'tr', 'kartTr');
      if (!yapi.trOnayli) satir.classList.add('taslakAd'); // yalnız taslak görünümünde
      kap.append(satir);
    }
    return kap;
  }

  ciz() {
    const { t, kap } = this.g;
    const cikDugmesi = el('button', { type: 'button', sinif: 'dugme', onclick: () => this.g.cik() }, t('quiz.cik'));
    const gizliVar = this.g.gizliVar();
    const gosterDugmesi = () => el('button', { type: 'button', sinif: 'dugme', onclick: () => this.tumunuGoster() }, t('quiz.tumunuGoster'));

    // Sorulacak yapı yok
    if (!this.kimlikler.length) {
      doldur(
        kap,
        el(
          'div',
          { sinif: 'quiz' },
          el('p', { sinif: 'quizEtiket' }, t('menu.quiz')),
          el('p', {}, t('quiz.yok')),
          el('div', { sinif: 'quizEylem' }, gizliVar ? gosterDugmesi() : null, cikDugmesi),
        ),
      );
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
      if (gizliVar) govde.append(el('p', { sinif: 'soluk kucuk' }, t('quiz.gizliNot')));
      govde.append(el('div', { sinif: 'quizEylem' }, gizliVar ? gosterDugmesi() : null, cikDugmesi));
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
