// @ts-check
// Dersin bir aşamasının tam ekran turu (KARARLAR.md, 318). Panel kalkar, sahnenin üstünde
// göstergeler durur: üstte dersin adı, aşama ve ilerleme çubuğu; solda doğruluk, sayaç ve seri;
// altta adımın kendisi (tanıtma, gösterme, tanıma ya da ad yazma); sağ üstte "Yola dön".
// Kurallar ders.js içindedir; tur bitince sonuç quiz-arayuz.js'e verilir.
//
// Yapının altındaki not ve "Klinikte" kutusu yalnız sahibinin onayladığı kart metninden gelir
// (kartın dogrulandi alanı); onaylı metin yoksa çıkmaz.
import * as THREE from 'three';
import {
  cevapla, dersBitti, dersOzeti, dersPlani, dersTuru, gecerliAdim, geri, harfDene, ileri, siradakiHarf, yazimHucreleri,
} from './ders.js';
import { doldur, el, simge } from './dom.js';
import { terimOgesi } from './kart.js';
import { adinDili, altAd, esanlamlar, klinikOzetle, yapiAdi } from './veri.js';

/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./veri.js').TerimDili} TerimDili
 * @typedef {import('./ders.js').DersTuru} DersTuru
 * @typedef {import('./ders.js').Adim} Adim
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 * @typedef {{ unite: string, ders: string, asama: number, baslik: string, yapilar: Yapi[], havuz: string[] }} DersGirdisi
 *   baslik: "Büyük kemikler 1/2"; yapilar: dersin sahnede sorulabilen yapıları; havuz: tanıma
 *   seçenekleri için ünitenin sorulabilen yapıları
 */

/** Doğru cevaptan sonra sıradaki adıma geçmeden önceki bekleme (ms). */
const DOGRU_BEKLEME = 1100;

/** Ustalaş'ta gösterme sorusunun beklenmedik bakış yönleri (hedeften kameraya). */
const ACILAR = [
  new THREE.Vector3(0, 0.15, -1), new THREE.Vector3(0.8, 0.2, -0.6), new THREE.Vector3(-0.8, 0.2, -0.6),
  new THREE.Vector3(1, 0.25, 0.1), new THREE.Vector3(-1, 0.25, 0.1), new THREE.Vector3(0.5, 0.8, 0.6),
].map((v) => v.normalize());

export class DersOyunu {
  /**
   * @param {{
   *   katman: HTMLElement, t: Ceviri, arayuzDili: 'tr' | 'en',
   *   gorunum: import('./gorunum.js').Gorunum, sahne: import('./sahne.js').Sahne,
   *   kimlikten: Map<string, Yapi>, kapsanan: (yapi: Yapi) => string[], agdan: Map<string, { yapi: Yapi }>,
   *   terimDili: () => TerimDili,
   *   cakisir?: (a: string, b: string) => boolean,
   *   cevap: (yapiId: string, dogru: boolean, puan: number) => void,
   *   bitti: (tur: DersTuru) => void, cik: () => void
   * }} g
   *   cevap: her ilk denemenin sonucu (ilerleme ve puan için); bitti: tur bitince; cik: yola dönüş
   */
  constructor(g) {
    this.g = g;
    /** @type {DersTuru | null} */
    this.tur = null;
    /** @type {DersGirdisi | null} */
    this.girdi = null;
    /** Gösterme sorusunda son yanlış tıklanan yapı @type {string | null} */
    this.yanlisTik = null;
    /** Gösterme sorusunda yer gösterildi mi ("Bilmiyorum" ya da doğru cevap sonrası) */
    this.gosterildi = false;
    /** Tanıma sorusunda seçilen yapı @type {string | null} */
    this.secilen = null;
    /** Ad yazma durumu */
    this.yazim = { yazilan: '', hedef: 0, hata: false, ipucu: false, bilmiyorum: false, harfIpucu: '' };
    /** @type {ReturnType<typeof setTimeout> | null} */
    this.zamanlayici = null;
    /** @type {HTMLElement | null} */
    this.ust = null;
    /** @type {HTMLElement | null} */
    this.alt = null;
    /** @type {HTMLInputElement | null} */
    this.giris = null;
    /** @type {HTMLElement | null} */
    this.canli = null;
    this.bilesik = false;
    this.tusDinleyici = (/** @type {KeyboardEvent} */ e) => this.tus(e);
    this.kartTusDinleyici = (/** @type {KeyboardEvent} */ e) => {
      if (e.key === 'Escape' && !this.g.katman.hidden && !this.tur) {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.g.cik();
      }
    };
  }

  get acik() {
    return !!this.tur;
  }

  /**
   * Turu başlatır; sahne önceden kurulmuş olmalıdır.
   * @param {DersGirdisi} girdi
   */
  baslat(girdi) {
    this.girdi = girdi;
    const adimlar = dersPlani(girdi.yapilar.map((y) => y.id), girdi.asama, { havuz: girdi.havuz, cakisir: this.g.cakisir });
    this.tur = dersTuru({ unite: girdi.unite, ders: girdi.ders, asama: girdi.asama, adimlar, basla: Date.now() });
    this.g.katman.hidden = false;
    window.removeEventListener('keydown', this.kartTusDinleyici, true);
    window.addEventListener('keydown', this.tusDinleyici, true);
    this.adimaBasla();
  }

  /** Turu bırakır (yola dönülünce ya da quizden çıkılınca); sonuç kaydedilmez. */
  birak() {
    this.zamanlayiciyiDurdur();
    window.removeEventListener('keydown', this.tusDinleyici, true);
    window.removeEventListener('keydown', this.kartTusDinleyici, true);
    this.tur = null;
    this.girdi = null;
    this.ust = null;
    this.alt = null;
    this.giris = null;
    this.canli = null;
    this.bilesik = false;
    doldur(this.g.katman);
    this.g.katman.hidden = true;
    this.g.gorunum.isaretle(new Map(), false);
    this.g.gorunum.uzerindeYap([]);
  }

  /**
   * Sahnenin ortasında bir kart gösterir (aşamanın sonuç kartı); tur bitmiş olmalıdır.
   * @param {HTMLElement} kart
   */
  kartGoster(kart) {
    this.g.katman.hidden = false;
    doldur(this.g.katman, el('div', { sinif: 'dersKartKabi' }, kart));
    window.removeEventListener('keydown', this.kartTusDinleyici, true);
    window.addEventListener('keydown', this.kartTusDinleyici, true);
  }

  zamanlayiciyiDurdur() {
    if (this.zamanlayici !== null) clearTimeout(this.zamanlayici);
    this.zamanlayici = null;
  }

  /** Sahnenin üstünde göstergelerin kapattığı kenarlar (kamera bunları hesaba katar). */
  kenarPayi() {
    if (!this.tur || this.g.katman.hidden) return null;
    const k = this.g.katman.getBoundingClientRect();
    return {
      ust: this.ust ? Math.max(0, this.ust.getBoundingClientRect().bottom - k.top) : 0,
      alt: this.alt ? Math.max(0, k.bottom - this.alt.getBoundingClientRect().top) : 0,
    };
  }

  // -------------------------------------------------------------------------
  // Yapılar ve sahne
  // -------------------------------------------------------------------------

  /** @param {string} id */
  yapi(id) {
    return this.g.kimlikten.get(id) ?? null;
  }

  /** @param {Yapi} yapi */
  ad(yapi) {
    return yapiAdi(yapi, this.g.terimDili());
  }

  /**
   * Adın dili belirtilmiş öğesi.
   * @param {string} etiket
   * @param {Yapi} yapi
   * @param {string} sinif
   */
  adOgesi(etiket, yapi, sinif) {
    return terimOgesi(etiket, this.ad(yapi), adinDili(yapi, this.g.terimDili()), sinif);
  }

  /**
   * Yapının sahnede çizilen ağları.
   * @param {Yapi} yapi
   */
  aglar(yapi) {
    const cizilen = new Set(this.g.gorunum.gorunenler());
    return this.g.kapsanan(yapi).filter((a) => cizilen.has(a));
  }

  /**
   * Sahneyi adıma göre hazırlar: tanıtma, tanıma ve yazmada yapı işaretli, öbürleri soluk ve
   * kamera yapıya gider; göstermede model olduğu gibi ve bütünüyle görünür (Ustalaş'ta
   * beklenmedik bir açıdan).
   * @param {Adim} adim
   */
  sahneyiHazirla(adim) {
    const yapi = this.yapi(adim.yapiId);
    if (!yapi) return;
    const { gorunum, sahne } = this.g;
    gorunum.uzerindeYap([]);
    if (adim.tip === 'goster') {
      gorunum.isaretle(new Map(), false);
      const kutu = gorunum.kutu(gorunum.gorunenler());
      if (adim.aci) sahne.sigdir(kutu, { yon: ACILAR[Math.floor(Math.random() * ACILAR.length)], pay: 1.1, donerek: true, ortaya: true });
      else sahne.ondenBak(kutu);
      return;
    }
    const aglar = this.aglar(yapi);
    gorunum.isaretle(new Map(aglar.map((a) => [a, /** @type {const} */ ('secili')])), true);
    if (aglar.length) sahne.sigdir(gorunum.kutu(aglar), { pay: 2.6, donerek: true, enKucuk: 0.03 });
  }

  // -------------------------------------------------------------------------
  // Akış
  // -------------------------------------------------------------------------

  adimaBasla() {
    this.zamanlayiciyiDurdur();
    this.yanlisTik = null;
    this.gosterildi = false;
    this.secilen = null;
    this.yazim = { yazilan: '', hedef: 0, hata: false, ipucu: false, bilmiyorum: false, harfIpucu: '' };
    if (!this.tur) return;
    if (dersBitti(this.tur)) {
      const tur = this.tur;
      this.birak();
      this.g.bitti(tur);
      return;
    }
    const adim = gecerliAdim(this.tur);
    // Önce göstergeler çizilir: kamera, alttaki kutunun kapattığı alanı hesaba katarak yerleşir.
    this.ciz();
    if (adim) this.sahneyiHazirla(adim);
  }

  ileri() {
    if (!this.tur) return;
    const adim = gecerliAdim(this.tur);
    if (adim && adim.tip !== 'tanit' && adim.sonuc === null) return;
    this.tur = ileri(this.tur);
    this.adimaBasla();
  }

  geri() {
    if (!this.tur) return;
    const onceki = this.tur.sira;
    this.tur = geri(this.tur);
    if (this.tur.sira !== onceki) this.adimaBasla();
  }

  /**
   * Sorunun ilk cevabını işler (yeniden sorulan adımda puan ve ilerleme kaydı yoktur).
   * @param {boolean} dogru
   */
  cevapla(dogru) {
    if (!this.tur || !this.girdi) return;
    const adim = gecerliAdim(this.tur);
    if (!adim || adim.sonuc !== null) return;
    this.tur = cevapla(this.tur, dogru, { havuz: this.girdi.havuz });
    const yeni = this.tur.adimlar[this.tur.sira];
    this.g.cevap(adim.yapiId, dogru, yeni?.puan ?? 0);
  }

  /** Doğru cevaptan sonra kısa bir beklemeyle sıradaki adıma geçer. */
  dogrudanSonra() {
    this.zamanlayiciyiDurdur();
    this.zamanlayici = setTimeout(() => this.ileri(), DOGRU_BEKLEME);
  }

  /** Gösterme sorusunda model tıklaması bekleniyor mu (ana modül tıklamayı buraya yollar). */
  tiklamaBekliyor() {
    const adim = this.tur ? gecerliAdim(this.tur) : null;
    return !!adim && adim.tip === 'goster' && !this.gosterildi;
  }

  /**
   * Model üzerinde bir ağa tıklandı (gösterme sorusu).
   * @param {string} ag
   */
  tikla(ag) {
    if (!this.tur || !this.tiklamaBekliyor()) return;
    const adim = gecerliAdim(this.tur);
    const yapi = adim ? this.yapi(adim.yapiId) : null;
    if (!adim || !yapi) return;
    const { gorunum } = this.g;
    if (this.g.kapsanan(yapi).includes(ag)) {
      this.cevapla(true);
      this.gosterildi = true;
      gorunum.uzerindeYap([]);
      gorunum.isaretle(new Map(this.aglar(yapi).map((a) => [a, /** @type {const} */ ('dogru')])), false);
      this.ciz();
      if (!this.yanlisTik) this.dogrudanSonra();
      return;
    }
    // Yanlış tıklama: soru yanlış sayılır ve sonra yeniden sorulur; doğru yapı bulunana ya da
    // "Bilmiyorum" denene dek soru sürer.
    const tiklanan = this.g.agdan.get(ag)?.yapi ?? null;
    this.cevapla(false);
    this.yanlisTik = tiklanan?.id ?? null;
    const isaret = new Map((tiklanan ? this.aglar(tiklanan) : [ag]).map((a) => [a, /** @type {const} */ ('yanlis')]));
    gorunum.isaretle(isaret, false);
    this.ciz();
  }

  /** "Bilmiyorum": gösterme sorusunda yapının yeri, yazmada adı gösterilir. */
  bilmiyorum() {
    if (!this.tur) return;
    const adim = gecerliAdim(this.tur);
    const yapi = adim ? this.yapi(adim.yapiId) : null;
    if (!adim || !yapi) return;
    if (adim.tip === 'goster') {
      this.cevapla(false);
      this.gosterildi = true;
      const aglar = this.aglar(yapi);
      this.g.gorunum.isaretle(new Map(aglar.map((a) => [a, /** @type {const} */ ('dogru')])), true);
      if (aglar.length) this.g.sahne.sigdir(this.g.gorunum.kutu(aglar), { pay: 2.6, donerek: true, enKucuk: 0.03 });
      this.ciz();
    } else if (adim.tip === 'yaz') {
      this.yazim.bilmiyorum = true;
      this.ciz();
      this.giris?.focus({ preventScroll: true });
    }
  }

  /**
   * Tanıma sorusunda bir seçenek seçildi.
   * @param {string} id
   */
  sec(id) {
    if (!this.tur || this.secilen) return;
    const adim = gecerliAdim(this.tur);
    if (!adim || adim.tip !== 'tani') return;
    this.secilen = id;
    const dogru = id === adim.yapiId;
    this.cevapla(dogru);
    const yapi = this.yapi(adim.yapiId);
    if (yapi) this.g.gorunum.isaretle(new Map(this.aglar(yapi).map((a) => [a, /** @type {'dogru' | 'secili'} */ (dogru ? 'dogru' : 'secili')])), true);
    this.ciz();
    if (dogru) this.dogrudanSonra();
  }

  /**
   * Ad yazmada basılan karakter.
   * @param {string} harf
   */
  harf(harf) {
    if (!this.tur) return;
    const adim = gecerliAdim(this.tur);
    const yapi = adim ? this.yapi(adim.yapiId) : null;
    if (!adim || adim.tip !== 'yaz' || !yapi || adim.sonuc !== null) return;
    const s = harfDene(this.kabulAdlari(yapi), this.yazim, harf);
    if (!s) return;
    if (!s.kabul) {
      this.yazim.hata = true;
      if (this.canli) this.canli.textContent = `${harf} ×`;
      this.titret();
      return;
    }
    this.yazim = { ...this.yazim, yazilan: s.yazilan, hedef: s.hedef, harfIpucu: '' };
    if (s.bitti) {
      const y = this.yazim;
      this.cevapla(!y.hata && !y.ipucu && !y.bilmiyorum);
      this.g.gorunum.isaretle(new Map(this.aglar(yapi).map((a) => [a, /** @type {const} */ ('dogru')])), true);
      this.ciz();
      this.dogrudanSonra();
      return;
    }
    if (this.canli) this.canli.textContent = harf;
    this.hucreleriGuncelle();
  }

  /** Ad yazmada ipucu: sıradaki harf gösterilir; yine de yazılması gerekir. */
  ipucu() {
    if (!this.tur) return;
    const adim = gecerliAdim(this.tur);
    const yapi = adim ? this.yapi(adim.yapiId) : null;
    if (!adim || adim.tip !== 'yaz' || !yapi || adim.sonuc !== null) return;
    this.yazim.ipucu = true;
    this.yazim.harfIpucu = siradakiHarf(this.kabulAdlari(yapi)[this.yazim.hedef], this.yazim.yazilan);
    if (this.canli && this.yazim.harfIpucu) this.canli.textContent = this.yazim.harfIpucu;
    this.hucreleriGuncelle();
    this.giris?.focus({ preventScroll: true });
  }

  /**
   * Yazmada kabul edilen adlar: gösterilen ad önce, sonra eş anlamlılar.
   * @param {Yapi} yapi
   */
  kabulAdlari(yapi) {
    const dil = this.g.terimDili();
    return [this.ad(yapi), ...esanlamlar(yapi, adinDili(yapi, dil))];
  }

  titret() {
    const kutu = this.alt?.querySelector('.dersYazim');
    if (!kutu) return;
    kutu.classList.remove('titre');
    void (/** @type {HTMLElement} */ (kutu)).offsetWidth;
    kutu.classList.add('titre');
  }

  /** @param {KeyboardEvent} e */
  tus(e) {
    if (!this.tur || e.ctrlKey || e.metaKey || e.altKey) return;
    const adim = gecerliAdim(this.tur);
    if (!adim) return;
    let isledi = true;
    if (e.key === 'Escape') this.g.cik();
    else if (adim.tip === 'tanit' && (e.key === 'ArrowRight' || e.key === 'Enter')) this.ileri();
    else if (adim.tip === 'tanit' && e.key === 'ArrowLeft') this.geri();
    else if (adim.tip === 'tani' && /^[1-4]$/.test(e.key) && !this.secilen) {
      const id = adim.secenekler?.[Number(e.key) - 1];
      if (id) this.sec(id);
    } else if (e.key === 'Enter' && adim.sonuc !== null && (adim.tip !== 'goster' || this.gosterildi)) this.ileri();
    else if (adim.tip === 'yaz' && !adim.ezber && e.key === '?') this.ipucu();
    else isledi = false;
    if (isledi) {
      e.preventDefault();
      e.stopImmediatePropagation();
    } else if (e.target !== this.giris) {
      // Turda atlasın kısayolları (S, K, L, rakamlar) çalışmaz.
      e.stopImmediatePropagation();
    }
  }

  // -------------------------------------------------------------------------
  // Çizim
  // -------------------------------------------------------------------------

  /**
   * Yapının onaylı kart metni: kısa not ve klinik not (yalnız kart onaylıysa).
   * @param {Yapi} yapi
   */
  notlar(yapi) {
    const kart = /** @type {any} */ (yapi).kart;
    if (!kart || kart.dogrulandi !== true) return { kisaca: '', klinik: '' };
    const dil = this.g.arayuzDili;
    return { kisaca: String(kart.kisaca?.[dil] ?? ''), klinik: klinikOzetle(kart.klinik?.[dil], 240) ?? '' };
  }

  /** @param {Yapi} yapi */
  klinikKutusu(yapi) {
    const { klinik } = this.notlar(yapi);
    return klinik ? el('p', { sinif: 'dersKlinik' }, el('span', { sinif: 'dersKlinikBas' }, this.g.t('ders.klinikte')), ' ', klinik) : null;
  }

  /**
   * Adın altındaki satırlar: eş anlamlılar ve (Türkçe arayüzde) Türkçe ad.
   * @param {Yapi} yapi
   */
  altSatir(yapi) {
    const dil = this.g.terimDili();
    const gercek = adinDili(yapi, dil);
    const parcalar = [...esanlamlar(yapi, gercek)];
    const tr = altAd(yapi, dil);
    const kap = el('p', { sinif: 'dersAltAd' });
    if (parcalar.length) kap.append(terimOgesi('span', parcalar.join(' · '), gercek, ''));
    if (tr) {
      if (parcalar.length) kap.append(' · ');
      const s = terimOgesi('span', tr, 'tr', '');
      if (!yapi.trOnayli) s.classList.add('taslakAd');
      kap.append(s);
    }
    return kap.childNodes.length ? kap : null;
  }

  ciz() {
    const { t } = this.g;
    const tur = this.tur;
    const girdi = this.girdi;
    if (!tur || !girdi) return;
    const adim = gecerliAdim(tur);
    const yapi = adim ? this.yapi(adim.yapiId) : null;
    if (!adim || !yapi) return;
    const ozet = dersOzeti(tur);
    const asamaAdi = t(`quiz.asama.${girdi.asama}`);

    // Üst: dersin adı, aşama ve adım türü, ilerleme çubuğu
    const cubuk = el('span', {});
    cubuk.style.width = `${Math.round(((ozet.adim - 1) / Math.max(1, ozet.adimToplam)) * 100)}%`;
    this.ust = el('div', { sinif: 'dersUst' },
      el('p', { sinif: 'dersUstYazi' }, girdi.baslik),
      el('p', { sinif: 'dersUstAlt' }, `${asamaAdi} · ${t(`ders.tip.${adim.tip}`)}`),
      el('span', { sinif: 'dersCubuk', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(ozet.adimToplam), 'aria-valuenow': String(ozet.adim - 1) }, cubuk));
    const cik = el('button', { type: 'button', sinif: 'dersCik', onclick: () => this.g.cik() }, simge('kapat'), t('ders.yolaDon'));

    // Sol: doğruluk, sayaç, seri
    const sol = el('div', { sinif: 'dersSol', 'aria-live': 'off' },
      el('p', { sinif: 'dersSayi' }, String(Math.round(ozet.dogruluk * 100)), el('span', {}, ' %')),
      el('p', { sinif: 'dersSayi kucukSayi' }, String(ozet.adim), el('span', {}, ` / ${ozet.adimToplam}`)),
      tur.seri >= 2 ? el('p', { sinif: 'dersSeri' }, `×${tur.seri}`, el('span', {}, ` ${t('ders.ustUste')}`)) : null);

    /** @type {(HTMLElement | null)[]} */
    let yanlar = [];
    /** @type {HTMLElement} */
    let alt;
    /** @type {HTMLElement | null} */
    let odak = null;
    this.giris = null;

    if (adim.tip === 'tanit') {
      const blok = tur.adimlar.filter((a) => a.tip === 'tanit');
      const i = tur.sira;
      const sonTanit = tur.adimlar[i + 1]?.tip !== 'tanit';
      const noktalar = el('span', { sinif: 'dersNoktalar', 'aria-hidden': 'true' }, ...blok.map((_, j) => el('span', { sinif: j === i ? 'simdi' : j < i ? 'gecti' : '' })));
      const { kisaca } = this.notlar(yapi);
      alt = el('div', { sinif: 'dersAlt' },
        el('p', { sinif: 'dersEtiket' }, t(girdi.asama === 0 ? 'ders.kesfetAdim' : 'ders.tekrarAdim', { n: i + 1, toplam: blok.length }), noktalar),
        this.adOgesi('h2', yapi, 'dersAd'),
        this.altSatir(yapi),
        kisaca ? el('p', { sinif: 'dersNot' }, kisaca) : null,
        this.klinikKutusu(yapi),
        el('p', { sinif: 'dersIpucu' }, t('ders.tanitIpucu')));
      const onceki = el('button', { type: 'button', sinif: 'dersYon sol', disabled: i === 0, 'aria-label': t('ders.onceki'), onclick: () => this.geri() }, simge('sol'));
      const sonraki = sonTanit
        ? el('button', { type: 'button', sinif: 'dersYon sag genis', onclick: () => this.ileri() }, t('ders.sorulara'), simge('sag'))
        : el('button', { type: 'button', sinif: 'dersYon sag', 'aria-label': t('ders.sonraki'), onclick: () => this.ileri() }, simge('sag'));
      yanlar = [onceki, sonraki];
      odak = sonraki;
    } else if (adim.tip === 'goster') {
      alt = el('div', { sinif: 'dersAlt' });
      if (adim.tekrar) alt.append(el('p', { sinif: 'dersEtiket' }, t('ders.yeniden')));
      alt.append(this.adOgesi('h2', yapi, `dersAd${this.gosterildi && adim.sonuc === 'dogru' ? ' dogru' : ''}`));
      if (this.gosterildi) {
        if (adim.sonuc === 'dogru' && !this.yanlisTik) {
          alt.append(el('p', { sinif: 'dersSonuc dogru', role: 'status' }, t('ders.dogru')));
        } else {
          alt.append(el('p', { sinif: 'dersSonuc', role: 'status' }, t(this.yanlisTik ? 'ders.buldunuz' : 'ders.burada')));
          odak = el('button', { type: 'button', sinif: 'dugme birincil dersDevam', onclick: () => this.ileri() }, t('ders.devam'));
          alt.append(odak);
        }
        alt.append(this.klinikKutusu(yapi) ?? '');
      } else {
        if (this.yanlisTik) {
          const yanlis = this.yapi(this.yanlisTik);
          if (yanlis) {
            const [once, sonra] = t('ders.buYapi', { ad: '\u0000' }).split('\u0000');
            alt.append(el('p', { sinif: 'dersHap yanlis', role: 'status' }, once, this.adOgesi('span', yanlis, ''), sonra ?? ''));
            const yon = this.yonIpucu(yapi, yanlis);
            if (yon) alt.append(el('p', { sinif: 'dersIpucu' }, t(`ders.yon.${yon}`)));
          }
        } else {
          alt.append(el('p', { sinif: 'dersIpucu' }, t(adim.aci ? 'ders.aciIpucu' : 'ders.gosterIpucu')));
        }
        alt.append(el('div', { sinif: 'dersEylem' }, el('button', { type: 'button', sinif: 'dersHafif', onclick: () => this.bilmiyorum() }, t('ders.bilmiyorum'))));
      }
    } else if (adim.tip === 'tani') {
      const liste = el('div', { sinif: 'dersSecenekler' });
      (adim.secenekler ?? []).forEach((id, j) => {
        const s = this.yapi(id);
        if (!s) return;
        let sinif = 'dersSecenek';
        if (this.secilen) {
          if (id === adim.yapiId) sinif += ' dogru';
          else if (id === this.secilen) sinif += ' yanlis';
        }
        liste.append(el('button', { type: 'button', sinif, disabled: !!this.secilen, onclick: () => this.sec(id) },
          el('span', { sinif: 'dersTus' }, String(j + 1)), this.adOgesi('span', s, '')));
      });
      alt = el('div', { sinif: 'dersAlt' });
      if (adim.tekrar) alt.append(el('p', { sinif: 'dersEtiket' }, t('ders.yeniden')));
      if (this.secilen && this.secilen === adim.yapiId) {
        alt.append(this.adOgesi('h2', yapi, 'dersAd dogru'), el('p', { sinif: 'dersSonuc dogru', role: 'status' }, t('ders.dogru')), this.klinikKutusu(yapi) ?? '');
      } else {
        alt.append(el('p', { sinif: 'dersSoru' }, t('ders.taniSoru')));
        if (this.secilen) alt.append(el('p', { sinif: 'dersSonuc', role: 'status' }, t('ders.taniYanlis')));
        alt.append(liste);
        if (this.secilen) {
          odak = el('button', { type: 'button', sinif: 'dugme birincil dersDevam', onclick: () => this.ileri() }, t('ders.devam'));
          alt.append(odak);
        }
      }
    } else {
      // Ad yazma
      const bitti = adim.sonuc !== null;
      alt = el('div', { sinif: 'dersAlt' });
      if (adim.tekrar) alt.append(el('p', { sinif: 'dersEtiket' }, t('ders.yeniden')));
      alt.append(el('p', { sinif: 'dersSoru' }, t(adim.ezber ? 'ders.ezber' : 'ders.yazSoru')));
      const yazim = el('div', { sinif: `dersYazim${bitti ? ' dogru' : ''}`, 'aria-hidden': 'true' });
      this.canli = el('span', { sinif: 'dersCanli', role: 'status', 'aria-live': 'polite' });
      // Yazı alanı harf çizgilerinin üstünde saydam durur: yazılanlar çizgilerde görünür,
      // dokunmatik ekranda alana dokununca klavye açılır.
      const alan = el('div', { sinif: 'dersYazimAlani' }, yazim, this.canli);
      alt.append(alan);
      if (this.yazim.bilmiyorum && !bitti) alt.append(el('p', { sinif: 'dersIpucu' }, t('ders.cevap'), ' ', this.adOgesi('span', yapi, ''), ' · ', t('ders.yazinca')));
      if (bitti) alt.append(el('p', { sinif: 'dersSonuc dogru', role: 'status' }, t(adim.sonuc === 'dogru' ? 'ders.dogru' : 'ders.yazildi')), this.klinikKutusu(yapi) ?? '');
      else {
        const giris = /** @type {HTMLInputElement} */ (el('input', {
          type: 'text', sinif: 'dersGiris', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false',
          'aria-label': t('ders.yazEtiket'),
        }));
        giris.addEventListener('compositionstart', () => { this.bilesik = true; });
        giris.addEventListener('compositionend', () => {
          this.bilesik = false;
          const v = giris.value;
          giris.value = '';
          for (const c of v) this.harf(c);
        });
        giris.addEventListener('input', (e) => {
          if (/** @type {InputEvent} */ (e).isComposing || this.bilesik) return;
          const v = giris.value;
          giris.value = '';
          for (const c of v) this.harf(c);
        });
        this.giris = giris;
        alan.append(giris);
        alt.append(el('div', { sinif: 'dersEylem' },
          adim.ezber ? null : el('button', { type: 'button', sinif: 'dersHafif', onclick: () => this.ipucu() }, el('span', { sinif: 'dersTus' }, '?'), t('ders.ipucuDugme')),
          el('button', { type: 'button', sinif: 'dersHafif', onclick: () => this.bilmiyorum() }, t('ders.bilmiyorum'))));
        odak = giris;
      }
    }

    this.alt = alt;
    doldur(this.g.katman, this.ust, cik, sol, ...yanlar.filter(Boolean), alt);
    this.hucreleriGuncelle();
    odak?.focus({ preventScroll: true });
  }

  /** Ad yazma alanının hücrelerini yeniden çizer. */
  hucreleriGuncelle() {
    const kutu = this.alt?.querySelector('.dersYazim');
    const adim = this.tur ? gecerliAdim(this.tur) : null;
    const yapi = adim ? this.yapi(adim.yapiId) : null;
    if (!kutu || !adim || !yapi) return;
    const ad = this.kabulAdlari(yapi)[this.yazim.hedef] ?? this.ad(yapi);
    const bitti = adim.sonuc !== null;
    const hucreler = yazimHucreleri(ad, bitti ? [...ad].filter((c) => /[\p{L}\p{N}]/u.test(c)).join('') : this.yazim.yazilan, { ezber: !!adim.ezber });
    // Ezberde harf yerleri gösterilmez: yalnız yazılanlar ve imleç.
    const ilkBos = hucreler.findIndex((h) => h.durum === 'bos');
    const gorunen = adim.ezber && !bitti ? (ilkBos < 0 ? hucreler : hucreler.slice(0, ilkBos)) : hucreler;
    let ipucuKondu = false;
    doldur(/** @type {HTMLElement} */ (kutu), ...gorunen.map((h) => {
      if (h.durum === 'ayirici') return el('span', { sinif: 'dersHucre ayirici' }, h.karakter === ' ' ? ' ' : h.karakter);
      if (h.durum === 'yazildi') return el('span', { sinif: 'dersHucre yazildi' }, h.karakter);
      // İpucu harfi ilk boş hücrede
      if (!ipucuKondu && this.yazim.harfIpucu) {
        ipucuKondu = true;
        return el('span', { sinif: 'dersHucre ipucu' }, h.karakter);
      }
      ipucuKondu = true;
      return el('span', { sinif: `dersHucre ${h.durum}` }, h.durum === 'ilk' ? h.karakter : '');
    }), adim.ezber && !bitti ? el('span', { sinif: 'dersImlec' }) : '');
  }

  /**
   * Yanlış tıklamada yön ipucu: doğru yapının tıklanana göre ekrandaki yönü.
   * @param {Yapi} dogru
   * @param {Yapi} yanlis
   * @returns {'yukari' | 'asagi' | 'sol' | 'sag' | null}
   */
  yonIpucu(dogru, yanlis) {
    const { gorunum, sahne } = this.g;
    const a = this.aglar(dogru);
    const b = this.aglar(yanlis);
    if (!a.length || !b.length) return null;
    const pa = gorunum.kutu(a).getCenter(new THREE.Vector3()).project(sahne.kamera);
    const pb = gorunum.kutu(b).getCenter(new THREE.Vector3()).project(sahne.kamera);
    const dx = pa.x - pb.x;
    const dy = pa.y - pb.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 0.03) return null;
    if (Math.abs(dy) >= Math.abs(dx)) return dy > 0 ? 'yukari' : 'asagi';
    return dx > 0 ? 'sag' : 'sol';
  }
}
