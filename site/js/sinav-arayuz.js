// @ts-check
// Türkiye sınavlarına dönük 5 şıklı (A–E) sınav ekranı (KARARLAR.md, 507):
// Çalışma (anında çözüm) ve Deneme (kitapçık, boş bırakma, net hesabı) kiplerini sunar.
// Quiz ana sayfasından dinamik import('./sinav-arayuz.js') ile sonradan indirilir.
import { doldur, el } from './dom.js';
import {
  SINAV_BICIMLERI,
  SINAV_BOLGELERI,
  SINAV_DOGRU_PUANI,
  SINAV_HARFLERI,
  SINAV_KONULARI,
  SINAV_SAYILARI,
  gecerliSinavSorusu,
  sinavAdaylari,
  sinavBaslat,
  sinavBitir,
  sinavGit,
  sinavHavuzuKur,
  sinavIleri,
  sinavOzeti,
  sinavSec,
} from './sinav.js';

/**
 * @typedef {import('./sinav.js').ArayuzDili} ArayuzDili
 * @typedef {import('./sinav.js').SinavBolgesi} SinavBolgesi
 * @typedef {import('./sinav.js').SinavKonusu} SinavKonusu
 * @typedef {import('./sinav.js').SinavBicimi} SinavBicimi
 * @typedef {import('./sinav.js').SinavSorusu} SinavSorusu
 * @typedef {import('./sinav.js').SinavTuru} SinavTuru
 * @typedef {import('./sinav.js').SoruKonusu} SoruKonusu
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 */

/**
 * Olumsuz soru kökünde vurgulanan sözcüğü (ör. "uyarılmaz", "NOT") altı çizili çizer.
 * @param {string} metin
 * @param {string} vurgu
 */
function kokOgesi(metin, vurgu) {
  const baslik = el('h2', { sinif: 'sinavKok' });
  if (!vurgu) {
    baslik.textContent = metin;
    return baslik;
  }
  const idx = metin.indexOf(vurgu);
  if (idx < 0) {
    baslik.textContent = metin;
    return baslik;
  }
  baslik.append(
    metin.slice(0, idx),
    el('u', { sinif: 'sinavVurgu' }, vurgu),
    metin.slice(idx + vurgu.length),
  );
  return baslik;
}

/** @param {number} net @param {ArayuzDili} dil */
function netYaz(net, dil) {
  const s = Number.isInteger(net) ? String(net) : net.toFixed(2).replace(/0$/, '');
  return dil === 'tr' ? s.replace('.', ',') : s;
}

export class SinavEkrani {
  /**
   * @param {{
   *   kap: HTMLElement,
   *   t: Ceviri,
   *   arayuzDili: ArayuzDili,
   *   veriAl: () => Promise<{
   *     yapilar: import('./veri.js').Yapi[],
   *     tablolar: import('./veri.js').KartTablolari | null,
   *     isaretDizini: import('./isaret.js').IsaretDizini | null,
   *     hareketDosyasi: import('./sinav.js').HareketDosyasi | null,
   *     taslak: boolean,
   *   }>,
   *   puanIsle: (kayitlar: { yapiId: string, dogru: boolean, puan: number }[]) => void,
   *   vurgula: (yapiId: string | null) => void,
   *   kartAdresi: (yapiId: string) => string,
   *   cik: () => void,
   *   degisti: () => void,
   * }} g
   */
  constructor(g) {
    this.g = g;
    /** @type {SinavSorusu[] | null} */
    this.havuz = null;
    this.yukleniyor = false;
    this.hata = false;
    /** @type {SinavBolgesi} */
    this.bolge = 'tumu';
    /** @type {SinavKonusu} */
    this.konu = 'karma';
    /** @type {SinavBicimi} */
    this.bicim = 'calisma';
    this.sayi = 10;
    /** @type {SinavTuru | null} */
    this.tur = null;
    this.yanlisFiltre = false;
    this.etkin = false;
    /** @type {ArayuzDili | null} */
    this.havuzDili = null;
    this.dinleyiciBagli = false;
    this.tusDinleyici = (/** @type {KeyboardEvent} */ e) => this.tus(e);
  }

  /** @param {{ koru?: boolean }} [secenek] */
  ac({ koru = false } = {}) {
    this.etkin = true;
    if (this.havuzDili && this.havuzDili !== this.g.arayuzDili) {
      this.havuz = null;
      this.tur = null;
    }
    if (!koru) {
      this.tur = null;
      this.yanlisFiltre = false;
    }
    this.hata = false;
    this.g.vurgula(null);
    if (!this.havuz && !this.yukleniyor) {
      this.yukleniyor = true;
      this.ciz();
      this.g.veriAl().then(
        (v) => {
          this.havuz = sinavHavuzuKur({ ...v, dil: this.g.arayuzDili });
          this.havuzDili = this.g.arayuzDili;
          this.yukleniyor = false;
          this.hata = false;
          if (!this.etkin) return;
          this.ciz();
        },
        () => {
          this.yukleniyor = false;
          this.hata = true;
          if (!this.etkin) return;
          this.ciz();
        },
      );
      return;
    }
    if (koru && this.tur) {
      if (!this.tur.bitti) this.tusBagla();
      this.ciz(false);
      return;
    }
    this.ciz();
  }

  sifirla() {
    this.tur = null;
    this.yanlisFiltre = false;
    this.birak();
  }

  birak() {
    this.etkin = false;
    this.tusKaldir();
    this.g.vurgula(null);
  }

  tusBagla() {
    if (this.dinleyiciBagli) return;
    window.addEventListener('keydown', this.tusDinleyici);
    this.dinleyiciBagli = true;
  }

  tusKaldir() {
    if (!this.dinleyiciBagli) return;
    window.removeEventListener('keydown', this.tusDinleyici);
    this.dinleyiciBagli = false;
  }

  /** @param {KeyboardEvent} e */
  tus(e) {
    if (!this.etkin || !this.tur || this.tur.bitti) return;
    if (document.querySelector('#digerMenu[open], dialog[open]')) return;
    const aktif = document.activeElement;
    if (aktif && aktif.closest('input, textarea, select, [contenteditable], #digerMenu')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toUpperCase();
    const harfIdx = SINAV_HARFLERI.indexOf(k);
    const numIdx = ['1', '2', '3', '4', '5'].indexOf(e.key);
    const secIdx = harfIdx >= 0 ? harfIdx : numIdx;
    if (secIdx >= 0) {
      e.preventDefault();
      this.sec(secIdx);
      return;
    }
    const dugmeVeyaBag = aktif && (aktif.tagName === 'BUTTON' || aktif.tagName === 'A' || aktif.tagName === 'SUMMARY');
    if (e.key === 'ArrowRight' || (e.key === 'Enter' && !dugmeVeyaBag && this.tur.bicim === 'calisma' && this.tur.secimler[this.tur.sira] !== null)) {
      e.preventDefault();
      this.ileri();
      return;
    }
    if (e.key === 'ArrowLeft' && this.tur.bicim === 'deneme' && this.tur.sira > 0) {
      e.preventDefault();
      this.git(this.tur.sira - 1);
    }
  }

  baslat() {
    if (!this.havuz) return;
    const aday = sinavAdaylari(this.havuz, this.bolge, this.konu);
    if (!aday.length) return;
    const sayi = aday.length < this.sayi ? (SINAV_SAYILARI.find((n) => n <= aday.length) ?? SINAV_SAYILARI[0]) : this.sayi;
    this.yanlisFiltre = false;
    this.tur = sinavBaslat(this.havuz, {
      bolge: this.bolge,
      konu: this.konu,
      bicim: this.bicim,
      sayi,
      dil: this.g.arayuzDili,
    });
    this.tusBagla();
    this.g.vurgula(null);
    this.ciz();
  }

  /** @param {number} idx */
  sec(idx) {
    if (!this.tur || this.tur.bitti) return;
    const sonuc = sinavSec(this.tur, idx);
    this.tur = sonuc.tur;
    const soru = gecerliSinavSorusu(this.tur);
    if (this.tur.bicim === 'calisma' && sonuc.ilkCevap && soru) {
      this.g.puanIsle([{ yapiId: soru.yapiId, dogru: Boolean(sonuc.dogru), puan: sonuc.dogru ? SINAV_DOGRU_PUANI : 0 }]);
      this.g.vurgula(soru.yapiId);
    }
    this.ciz(false);
  }

  /** @param {number} sira */
  git(sira) {
    if (!this.tur || this.tur.bitti) return;
    this.tur = sinavGit(this.tur, sira);
    this.g.vurgula(null);
    this.ciz();
  }

  ileri() {
    if (!this.tur || this.tur.bitti) return;
    const sonraki = sinavIleri(this.tur);
    if (sonraki === this.tur) return;
    this.tur = sonraki;
    if (this.tur.bitti) {
      this.bitirIslem();
      return;
    }
    this.g.vurgula(null);
    this.ciz();
  }

  bitir() {
    if (!this.tur || this.tur.bitti) return;
    this.tur = sinavBitir(this.tur);
    this.bitirIslem();
  }

  bitirIslem() {
    if (!this.tur) return;
    this.tusKaldir();
    if (this.tur.bicim === 'deneme') {
      const kayitlar = this.tur.sorular.flatMap((s, i) => {
        const secim = this.tur?.secimler[i];
        if (secim === null || secim === undefined) return [];
        const dogru = secim === s.dogruIndeks;
        return [{ yapiId: s.yapiId, dogru, puan: dogru ? SINAV_DOGRU_PUANI : 0 }];
      });
      if (kayitlar.length) this.g.puanIsle(kayitlar);
    }
    this.g.vurgula(null);
    this.ciz();
  }

  /** @param {boolean} [basaSar] */
  ciz(basaSar = true) {
    this.g.kap.classList.add('quizYolPaneli');
    const korunanKaydirma = basaSar ? 0 : this.g.kap.scrollTop;
    if (this.yukleniyor) {
      doldur(
        this.g.kap,
        el('div', { sinif: 'quiz' },
          el('p', { sinif: 'quizEtiket' }, this.g.t('sinav.baslik')),
          el('p', { role: 'status' }, this.g.t('quiz.hazirlaniyor')),
          el('div', { sinif: 'quizEylem' },
            el('button', { type: 'button', sinif: 'dugme', onclick: () => { this.sifirla(); this.g.cik(); } }, this.g.t('quiz.anaSayfa')))),
      );
      this.g.degisti();
      return;
    }
    if (this.hata || !this.havuz) {
      doldur(this.g.kap, el('div', { sinif: 'quiz' },
        el('p', { sinif: 'quizEtiket' }, this.g.t('sinav.baslik')),
        el('p', { role: 'status' }, this.g.t('sinav.hata')),
        el('div', { sinif: 'quizEylem' },
          el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => this.ac() }, this.g.t('sinav.yenidenDene')),
          el('button', { type: 'button', sinif: 'dugme', onclick: () => this.g.cik() }, this.g.t('quiz.anaSayfa')))));
      this.g.degisti();
      return;
    }
    if (!this.tur) {
      this.kurulumCiz();
    } else if (this.tur.bitti) {
      this.ozetCiz();
    } else {
      this.soruCiz();
    }
    this.g.kap.scrollTop = korunanKaydirma;
    if (basaSar) {
      const baslik = /** @type {HTMLElement | null} */ (this.g.kap.querySelector('h2.sinavBaslik, h2.sinavKok, h2.quizPuan'));
      if (baslik) {
        baslik.tabIndex = -1;
        baslik.focus({ preventScroll: true });
      }
    }
    this.g.degisti();
  }

  kurulumCiz() {
    const { t } = this.g;
    const havuz = this.havuz ?? /** @type {SinavSorusu[]} */ ([]);
    const uygun = sinavAdaylari(havuz, this.bolge, this.konu).length;
    if (uygun > 0 && uygun < this.sayi) {
      this.sayi = SINAV_SAYILARI.find((n) => n <= uygun) ?? SINAV_SAYILARI[0];
    }
    const hapGrubu = (/** @type {string} */ baslik, /** @type {HTMLElement[]} */ dugmeler) =>
      el('div', { sinif: 'sinavGrup' }, el('p', { sinif: 'sinavGrupBaslik' }, baslik), el('div', { sinif: 'sinavHaplar', role: 'group', 'aria-label': baslik }, ...dugmeler));

    const bolgeDugmeleri = SINAV_BOLGELERI.map((b) => el('button', {
      type: 'button',
      sinif: `sinavHap${this.bolge === b ? ' secili' : ''}`,
      'aria-pressed': String(this.bolge === b),
      onclick: () => { this.bolge = b; this.ciz(false); },
    }, t(`sinav.bolge.${b}`)));

    const konuDugmeleri = SINAV_KONULARI.map((k) => el('button', {
      type: 'button',
      sinif: `sinavHap${this.konu === k ? ' secili' : ''}`,
      'aria-pressed': String(this.konu === k),
      onclick: () => { this.konu = k; this.ciz(false); },
    }, t(`sinav.konu.${k}`)));

    const bicimDugmeleri = SINAV_BICIMLERI.map((bi) => el('button', {
      type: 'button',
      sinif: `sinavHap${this.bicim === bi ? ' secili' : ''}`,
      'aria-pressed': String(this.bicim === bi),
      onclick: () => { this.bicim = bi; this.ciz(false); },
    }, t(`sinav.bicim.${bi}`)));

    const sayiDugmeleri = SINAV_SAYILARI.map((n) => {
      const devreDisi = uygun < n;
      return el('button', {
        type: 'button',
        sinif: `sinavHap${!devreDisi && this.sayi === n ? ' secili' : ''}`,
        disabled: devreDisi,
        'aria-disabled': String(devreDisi),
        'aria-pressed': String(!devreDisi && this.sayi === n),
        onclick: () => { this.sayi = n; this.ciz(false); },
      }, String(n));
    });

    const govde = el('div', { sinif: 'quiz sinavKurulum' },
      el('p', { sinif: 'quizEtiket' }, t('sinav.baslik')),
      el('h2', { sinif: 'sinavBaslik' }, t('sinav.kurulumBaslik')),
      el('p', { sinif: 'soluk kucuk' }, t('sinav.aciklama')),
      hapGrubu(t('sinav.bolgeBaslik'), bolgeDugmeleri),
      hapGrubu(t('sinav.konuBaslik'), konuDugmeleri),
      hapGrubu(t('sinav.bicimBaslik'), bicimDugmeleri),
      el('p', { sinif: 'soluk kucuk sinavBicimNotu' }, t(`sinav.bicimNot.${this.bicim}`)),
      hapGrubu(t('sinav.sayiBaslik'), sayiDugmeleri),
      el('p', { sinif: 'kucuk' }, t('sinav.havuzSayisi', { n: uygun })),
      el('div', { sinif: 'quizEylem' },
        el('button', { type: 'button', sinif: 'dugme birincil', disabled: uygun === 0, onclick: () => this.baslat() }, t('sinav.basla')),
        el('button', { type: 'button', sinif: 'dugme', onclick: () => { this.sifirla(); this.g.cik(); } }, t('quiz.anaSayfa'))));

    doldur(this.g.kap, govde);
  }

  soruCiz() {
    const { t } = this.g;
    const tur = /** @type {SinavTuru} */ (this.tur);
    const soru = gecerliSinavSorusu(tur);
    if (!soru) return;
    const secim = tur.secimler[tur.sira];
    const cevapli = tur.bicim === 'calisma' && secim !== null;

    const numaralar = tur.bicim === 'deneme'
      ? el('div', { sinif: 'sinavNumaralar', role: 'navigation', 'aria-label': t('sinav.sorular') },
        ...tur.sorular.map((_, i) => el('button', {
          type: 'button',
          sinif: ['sinavNumara', i === tur.sira ? 'aktif' : '', tur.secimler[i] !== null ? 'dolu' : ''].filter(Boolean).join(' '),
          'aria-current': i === tur.sira ? 'step' : null,
          onclick: () => this.git(i),
        }, String(i + 1))))
      : null;

    const secenekKutulari = el('div', { sinif: 'sinavSecenekler' },
      ...soru.secenekler.map((metin, i) => {
        const siniflar = ['sinavSecenek'];
        if (cevapli) {
          if (i === soru.dogruIndeks) siniflar.push('dogru');
          else if (i === secim) siniflar.push('yanlis');
        } else if (i === secim) {
          siniflar.push('secili');
        }
        return el('button', {
          type: 'button',
          sinif: siniflar.join(' '),
          disabled: cevapli,
          'aria-pressed': String(i === secim),
          onclick: () => this.sec(i),
        }, el('span', { sinif: 'sinavHarf' }, SINAV_HARFLERI[i]), el('span', { sinif: 'sinavSecenekMetin' }, metin));
      }));

    let cozumOgesi = null;
    if (cevapli) {
      const dogruMu = secim === soru.dogruIndeks;
      cozumOgesi = el('div', { sinif: 'sinavCozum', role: 'status' },
        el('p', { sinif: `quizSonuc ${dogruMu ? 'dogru' : 'yanlis'}` }, dogruMu ? t('quiz.dogru') : t('quiz.yanlis')),
        el('p', {}, soru.aciklama),
        soru.kanca ? el('p', { sinif: 'sinavEkNot' }, el('strong', {}, `${t('bolum.kanca')}: `), soru.kanca) : null,
        soru.klinik ? el('p', { sinif: 'sinavEkNot' }, el('strong', {}, `${t('bolum.klinik')}: `), soru.klinik) : null,
        soru.kaynak ? el('p', { sinif: 'soluk kucuk' }, `${t('kart.kaynak')}: ${soru.kaynak}`) : null,
        el('p', { sinif: 'kucuk' }, el('a', { href: this.g.kartAdresi(soru.yapiId), sinif: 'sinavKartBag' }, t('sinav.kartiAc'))));
    }

    const eylem = el('div', { sinif: 'quizEylem' });
    if (tur.bicim === 'deneme') {
      eylem.append(
        el('button', { type: 'button', sinif: 'dugme', disabled: tur.sira === 0, onclick: () => this.git(tur.sira - 1) }, t('sinav.onceki')),
        tur.sira + 1 < tur.sorular.length
          ? el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => this.ileri() }, t('quiz.sonraki'))
          : el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => this.bitir() }, t('sinav.bitir')),
      );
      if (tur.sira + 1 < tur.sorular.length) {
        eylem.append(el('button', { type: 'button', sinif: 'dugme', onclick: () => this.bitir() }, t('sinav.bitir')));
      }
    } else if (cevapli) {
      eylem.append(el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => this.ileri() },
        tur.sira + 1 >= tur.sorular.length ? t('quiz.sonucuGor') : t('quiz.sonraki')));
    }
    eylem.append(el('button', { type: 'button', sinif: 'dugme', onclick: () => { this.sifirla(); this.g.cik(); } }, t('quiz.anaSayfa')));

    const govde = el('div', { sinif: 'quiz sinavEkrani' },
      el('div', { sinif: 'quizUst' },
        el('p', { sinif: 'quizEtiket' }, `${t('sinav.baslik')} · ${t(`sinav.konu.${soru.konu}`)}`),
        el('p', { sinif: 'quizSayac' }, t('quiz.soru', { n: tur.sira + 1, toplam: tur.sorular.length }))),
      numaralar,
      kokOgesi(soru.kok, soru.vurgu),
      secenekKutulari,
      cozumOgesi,
      eylem);

    doldur(this.g.kap, govde);
  }

  ozetCiz() {
    const { t, arayuzDili } = this.g;
    const tur = /** @type {SinavTuru} */ (this.tur);
    const ozet = sinavOzeti(tur);

    const kutular = el('div', { sinif: 'sinavKarneKutular' },
      el('div', { sinif: 'dersKutu' }, el('span', {}, t('sinav.dogru')), el('strong', {}, String(ozet.dogru))),
      el('div', { sinif: 'dersKutu' }, el('span', {}, t('sinav.yanlis')), el('strong', {}, String(ozet.yanlis))),
      el('div', { sinif: 'dersKutu' }, el('span', {}, t('sinav.bos')), el('strong', {}, String(ozet.bos))),
      el('div', { sinif: 'dersKutu puan' }, el('span', {}, t('sinav.net')), el('strong', {}, netYaz(ozet.net, arayuzDili))));

    const konuSatirlari = /** @type {SoruKonusu[]} */ (['sinir', 'hareket', 'yapisma', 'isaret'])
      .filter((k) => ozet.konular[k].toplam > 0)
      .map((k) => el('li', {}, el('span', {}, t(`sinav.konu.${k}`)), el('strong', {}, `${ozet.konular[k].dogru} / ${ozet.konular[k].toplam}`)));

    const listelenecek = tur.sorular
      .map((s, i) => ({ s, i, secim: tur.secimler[i] }))
      .filter(({ s, secim }) => !this.yanlisFiltre || secim === null || secim !== s.dogruIndeks);

    const filtreDugmeleri = el('div', { sinif: 'sinavHaplar', role: 'group', 'aria-label': t('sinav.cozumler') },
      el('button', { type: 'button', sinif: `sinavHap${!this.yanlisFiltre ? ' secili' : ''}`, 'aria-pressed': String(!this.yanlisFiltre), onclick: () => { this.yanlisFiltre = false; this.ciz(false); } }, t('sinav.cozumTumu')),
      el('button', { type: 'button', sinif: `sinavHap${this.yanlisFiltre ? ' secili' : ''}`, 'aria-pressed': String(this.yanlisFiltre), onclick: () => { this.yanlisFiltre = true; this.ciz(false); } }, t('sinav.cozumYanlis')));

    const cozumListesi = el('ul', { sinif: 'sinavCozumListesi' },
      ...listelenecek.map(({ s, i, secim }) => {
        const dogruMu = secim === s.dogruIndeks;
        const durumMetin = secim === null ? t('sinav.bos') : dogruMu ? t('sinav.dogru') : t('sinav.yanlis');
        const kullaniciMetin = secim === null ? t('sinav.bosBirakildi') : `${SINAV_HARFLERI[secim]}) ${s.secenekler[secim]}`;
        const dogruMetin = `${SINAV_HARFLERI[s.dogruIndeks]}) ${s.secenekler[s.dogruIndeks]}`;
        return el('li', { sinif: `sinavCozumOge ${secim === null ? 'bos' : dogruMu ? 'dogru' : 'yanlis'}` },
          el('p', { sinif: 'sinavOzetUst' }, `${i + 1}. ${t(`sinav.konu.${s.konu}`)} · ${durumMetin}`),
          el('p', { sinif: 'sinavOzetKok' }, s.kok),
          !dogruMu ? el('p', { sinif: 'kucuk soluk' }, t('sinav.seninCevabin', { cevap: kullaniciMetin })) : null,
          el('p', { sinif: 'kucuk' }, t('sinav.dogruCevap', { cevap: dogruMetin })),
          el('p', { sinif: 'kucuk' }, s.aciklama),
          s.kaynak ? el('p', { sinif: 'kucuk soluk' }, `${t('kart.kaynak')}: ${s.kaynak}`) : null,
          el('p', { sinif: 'kucuk' }, el('a', { href: this.g.kartAdresi(s.yapiId), sinif: 'sinavKartBag' }, t('sinav.kartiAc'))));
      }));

    const govde = el('div', { sinif: 'quiz sinavKarne' },
      el('p', { sinif: 'quizEtiket' }, `${t('sinav.baslik')} · ${t('quiz.bitti')}`),
      el('h2', { sinif: 'quizPuan' }, t('quiz.puan', { dogru: ozet.dogru, toplam: ozet.toplam })),
      ozet.puan ? el('p', { sinif: 'quizKazanilan' }, t('quiz.kazanilan', { n: ozet.puan })) : null,
      kutular,
      el('p', { sinif: 'soluk kucuk' }, t('sinav.netAciklama')),
      konuSatirlari.length ? el('ul', { sinif: 'sinavKonuOzet' }, ...konuSatirlari) : null,
      el('h3', {}, t('sinav.cozumler')),
      filtreDugmeleri,
      cozumListesi,
      el('div', { sinif: 'quizEylem' },
        el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => this.ac() }, t('sinav.yeniSinav')),
        el('button', { type: 'button', sinif: 'dugme', onclick: () => { this.sifirla(); this.g.cik(); } }, t('quiz.anaSayfa'))));

    doldur(this.g.kap, govde);
  }
}
