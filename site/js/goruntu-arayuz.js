// @ts-check
// Görüntüleme ekranı (6. faz): etiketli BT ve MR kesitleri. Hacim ve etiket dosyaları ekran ilk
// açılınca, kullanıcı "Görüntüyü yükle" deyince iner (ilk açılışta inmez; belgeler/KARARLAR.md).
// Üç düzlem, pencere seçenekleri, renkli etiket katmanı, kesitteki yapıların listesi, yapı arama,
// yapının kartına geçiş, görüntüleme quizi ve voksel sekmesi (etiketli hacmin 3B vokselleri;
// çizimi goruntu-voksel.js, sekme ilk açılınca iner). Saf mantık goruntu.js ve voksel.js'tedir.
import { doldur, el } from './dom.js';
import {
  DUZLEMLER, dilimAl, dilimBoya, dilimEtiketleri, duzlemOlcusu, griTablosu, huTablosu,
  merkezDilimi, pencereleri, quizSorulari, rgb, uygunDuzlemler, voksel,
} from './goruntu.js';
import { gzIndir } from './veri.js';
import { kucultmeKatsayisi, kutulariBirlestir } from './voksel.js';

/**
 * @typedef {import('./goruntu.js').GoruntuDosyasi} GoruntuDosyasi
 * @typedef {import('./goruntu.js').GoruntuSeti} GoruntuSeti
 * @typedef {import('./goruntu.js').GoruntuEtiketi} GoruntuEtiketi
 * @typedef {import('./goruntu.js').Duzlem} Duzlem
 * @typedef {(anahtar: string, d?: Record<string, string | number>) => string} Ceviri
 * @typedef {{ set?: string | null, yapi?: string | null, taraf?: 'sag' | 'sol' | null, quiz?: boolean, voksel?: boolean }} Hedef
 * @typedef {'gezin' | 'quiz' | 'voksel'} GoruntuKipi
 */

const QUIZ_SORU = 10;
/** Voksel sekmesinde kaba ayrıntının hedef voksel boyu (mm; goruntu-voksel.js ile aynı). */
const KABA_MM = 3;
/** Voksel sekmesindeki yapı gruplarının sırası (etiketin kategorisi). */
const GRUP_SIRASI = ['kemik', 'kikirdak', 'kas', 'organ', 'akciger', 'arter', 'ven', 'sinir'];

/** Hacim ve etiket dosyalarının bellekteki kopyası (setin adına göre). @type {Map<string, Promise<{ kod: Uint8Array, etiket: Uint8Array }>>} */
const bellek = new Map();

/**
 * @param {{ kap: HTMLElement, m: Ceviri, dosya: GoruntuDosyasi, dil: 'tr' | 'en',
 *   adres: (dosya: string) => string,
 *   ad: (yapi: string) => { metin: string, dil: string } | null,
 *   kartAdresi: (yapi: string, taraf: 'sag' | 'sol' | null) => string,
 *   boyutYaz: (bayt: number) => string,
 *   depoOku: (anahtar: string, varsayilan: any) => any, depoYaz: (anahtar: string, deger: any) => void,
 *   adresDegisti: (h: Hedef) => void }} g
 */
export function goruntuEkraniKur(g) {
  const { kap, m, dosya } = g;
  /** @type {GoruntuSeti} */
  let set = dosya.setler[0];
  /** @type {{ kod: Uint8Array, etiket: Uint8Array } | null} */
  let veri = null;
  /** @type {Duzlem} */
  let duzlem = 'aksiyel';
  const dilimler = { aksiyel: 0, koronal: 0, sagital: 0 };
  let pencere = pencereleri(set)[0];
  let etiketAcik = true;
  let saydamlik = 0.45;
  /** @type {number | null} */
  let secili = null;
  let kip = /** @type {GoruntuKipi} */ ('gezin');
  /** @type {ReturnType<typeof quizSorulari>} */
  let sorular = [];
  let soruNo = 0;
  let dogruSayisi = 0;
  /** @type {number | null} */
  let yanit = null;
  let aramaMetni = '';
  // Voksel sekmesi: ayrıntı, kesme, gizlenen yapılar (set değişince sıfırlanır).
  /** @type {'ince' | 'kaba'} */
  let vokselAyrinti = window.innerWidth < 700 ? 'kaba' : 'ince';
  let vokselKes = false;
  let vokselGoruntu = true;
  /** Kesitte hangi yan kalır: 1 ise dizini büyük olan. Varsayılanlar kesit görüntüsündeki bakışı verir. @type {Record<Duzlem, 1 | -1>} */
  const vokselYan = { aksiyel: -1, koronal: 1, sagital: -1 };
  /** @type {Set<number>} */
  const gizli = new Set();

  /** @type {Float32Array} */
  let hu = huTablosu(set.kodlama);
  let gri = griTablosu(hu, pencere);
  /** @type {([number, number, number] | null)[]} */
  let renkler = [];
  /** @type {Map<number, GoruntuEtiketi>} */
  let etiketler = new Map();

  const tuval = /** @type {HTMLCanvasElement} */ (el('canvas', { sinif: 'goruntuTuval', tabindex: 0, 'aria-label': m('baslik') }));
  const ara = /** @type {HTMLCanvasElement} */ (document.createElement('canvas'));
  const balon = el('div', { sinif: 'goruntuBalon', hidden: true });
  const yonler = el('div', { sinif: 'goruntuYonler', 'aria-hidden': 'true' });
  const tuvalKabi = el('div', { sinif: 'goruntuTuvalKabi' }, tuval, yonler, balon);
  const vokselKabi = el('div', { sinif: 'goruntuVokselKabi', hidden: true });
  const denetimler = el('div', { sinif: 'goruntuDenetim' });
  const yan = el('div', { sinif: 'goruntuYan' });
  const durum = el('div', { sinif: 'goruntuDurum', role: 'status' });
  const govde = el('div', { sinif: 'goruntuGovde' }, el('div', { sinif: 'goruntuSol' }, tuvalKabi, vokselKabi, denetimler), yan);
  const ust = el('div', { sinif: 'goruntuUst' });
  const kaynak = el('footer', { sinif: 'goruntuKaynak soluk kucuk' });
  const makale = el('article', { sinif: 'goruntuIc' }, ust, durum, govde, kaynak);

  /** Etiketin görünen adı: yapının adı (taraf ve ek yapılarla). @param {GoruntuEtiketi} e */
  function etiketAdi(e) {
    const adlar = [e.yapi, ...(e.ekYapilar ?? [])].map((y) => g.ad(y)?.metin ?? y);
    return `${adlar.join(' / ')}${e.taraf ? ` (${m(e.taraf)})` : ''}`;
  }
  /** @param {GoruntuEtiketi} e */
  const etiketDili = (e) => g.ad(e.yapi)?.dil ?? 'la';

  function setHazirla() {
    hu = huTablosu(set.kodlama);
    if (!pencereleri(set).includes(pencere)) pencere = pencereleri(set)[0];
    if (!uygunDuzlemler(set).includes(duzlem)) duzlem = uygunDuzlemler(set)[0];
    gri = griTablosu(hu, pencere);
    renkler = Array(256).fill(null);
    etiketler = new Map(set.etiketler.map((e) => [e.no, e]));
    for (const e of set.etiketler) renkler[e.no] = rgb(e.renk);
    for (const d of DUZLEMLER) dilimler[d] = Math.floor(duzlemOlcusu(set.boyut, d).dilim / 2);
    gizli.clear();
  }

  /** @param {string} anahtar */
  const enIyiAnahtari = (anahtar) => `goruntuQuiz:${anahtar}`;

  // ---------------------------------------------------------------------------------------
  // Yükleme
  // ---------------------------------------------------------------------------------------

  async function yukle() {
    const s = set;
    let p = bellek.get(s.ad);
    if (!p) {
      const toplam = s.dosyalar.hacim.bayt + s.dosyalar.etiket.bayt;
      const inenler = { hacim: 0, etiket: 0 };
      const yaz = () => {
        if (set === s) doldur(durum, el('p', {}, m('yukleniyor', { inen: g.boyutYaz(inenler.hacim + inenler.etiket), toplam: g.boyutYaz(toplam) })), el('div', { sinif: 'cubuk' }, el('span', { style: `width:${Math.round(((inenler.hacim + inenler.etiket) / toplam) * 100)}%` })));
      };
      yaz();
      p = Promise.all([
        gzIndir(g.adres(s.dosyalar.hacim.dosya), (n) => { inenler.hacim = n; yaz(); }),
        gzIndir(g.adres(s.dosyalar.etiket.dosya), (n) => { inenler.etiket = n; yaz(); }),
      ]).then(([kod, etiket]) => {
        const beklenen = s.boyut[0] * s.boyut[1] * s.boyut[2];
        if (kod.length !== beklenen || etiket.length !== beklenen) throw new Error(`${s.ad}: hacim boyu ${kod.length}, beklenen ${beklenen}`);
        return { kod, etiket };
      });
      bellek.set(s.ad, p);
      p.catch(() => bellek.delete(s.ad));
    }
    try {
      const v = await p;
      if (set !== s) return;
      veri = v;
      doldur(durum);
      ciz();
    } catch (hata) {
      console.error(hata);
      if (set !== s) return;
      doldur(durum, el('p', {}, m('yuklenemedi')), el('button', { type: 'button', sinif: 'dugme', onclick: () => yukle() }, m('yeniden')));
    }
  }

  // ---------------------------------------------------------------------------------------
  // Çizim
  // ---------------------------------------------------------------------------------------

  /** Görünen dilimin etiket verisi (quizde soru dilimi). */
  function gorunenDilim() {
    if (kip === 'quiz' && sorular[soruNo]) return { d: sorular[soruNo].duzlem, n: sorular[soruNo].dilim };
    return { d: duzlem, n: dilimler[duzlem] };
  }

  function tuvalCiz() {
    if (!veri) return;
    const { d, n } = gorunenDilim();
    const { en, boy } = duzlemOlcusu(set.boyut, d);
    const kod = dilimAl(veri.kod, set.boyut, d, n);
    const etiket = dilimAl(veri.etiket, set.boyut, d, n);
    ara.width = en;
    ara.height = boy;
    const c = /** @type {CanvasRenderingContext2D} */ (ara.getContext('2d'));
    const resim = c.createImageData(en, boy);
    const quizde = kip === 'quiz' && sorular[soruNo];
    dilimBoya({
      kod, etiket, en, boy, gri, renkler,
      saydamlik: etiketAcik && !quizde ? saydamlik : 0,
      secili: quizde ? sorular[soruNo].etiket.no : secili,
      yalnizSinir: Boolean(quizde),
    }, resim.data);
    c.putImageData(resim, 0, 0);
    // Ekrana sığdır: voksel kare (aralıklar eşit değilse en-boy oranı aralığa göre)
    const [ax, ay, az] = set.aralik;
    const genislikMm = en * (d === 'sagital' ? ay : ax);
    const yukseklikMm = boy * (d === 'aksiyel' ? ay : az);
    const kapEn = tuvalKabi.clientWidth || 600;
    const kapBoy = Math.max(240, Math.min(window.innerHeight * 0.68, 900));
    const olcek = Math.min(kapEn / genislikMm, kapBoy / yukseklikMm);
    const cssEn = Math.round(genislikMm * olcek);
    const cssBoy = Math.round(yukseklikMm * olcek);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    tuval.style.width = `${cssEn}px`;
    tuval.style.height = `${cssBoy}px`;
    tuval.width = Math.round(cssEn * dpr);
    tuval.height = Math.round(cssBoy * dpr);
    const t = /** @type {CanvasRenderingContext2D} */ (tuval.getContext('2d'));
    t.imageSmoothingEnabled = true;
    t.imageSmoothingQuality = 'high';
    t.drawImage(ara, 0, 0, tuval.width, tuval.height);
    yonlerCiz(d);
    return etiket;
  }

  /** @param {Duzlem} d */
  function yonlerCiz(d) {
    const [solda, sagda] = d === 'sagital' ? [m('yonOn'), m('yonArka')] : [m('yonSag'), m('yonSol')];
    doldur(yonler,
      el('span', { sinif: 'yonSolda', title: d === 'sagital' ? '' : m('yonSagUzun') }, solda),
      el('span', { sinif: 'yonSagda', title: d === 'sagital' ? '' : m('yonSolUzun') }, sagda),
      d === 'aksiyel' ? null : el('span', { sinif: 'yonUstte' }, m('yonUst')),
    );
  }

  function ciz() {
    ustCiz();
    kaynakCiz();
    if (!veri) {
      doldur(denetimler);
      doldur(yan);
      tuvalKabi.hidden = true;
      vokselKabi.hidden = true;
      if (!bellek.has(set.ad)) {
        const toplam = set.dosyalar.hacim.bayt + set.dosyalar.etiket.bayt;
        doldur(durum, el('p', {}, m('giris')), el('p', { sinif: 'soluk' }, m('boyut', { boyut: g.boyutYaz(toplam) })),
          el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => yukle() }, m('basla')));
      }
      return;
    }
    if (kip === 'voksel') {
      vokselCiz();
      return;
    }
    vokselKabi.hidden = true;
    tuvalKabi.hidden = false;
    if (kip === 'quiz') {
      quizCiz();
      return;
    }
    const etiket = tuvalCiz();
    denetimCiz();
    yanCiz(etiket ?? new Uint8Array());
  }

  function ustCiz() {
    const sekme = (/** @type {GoruntuKipi} */ k) => el('button', {
      type: 'button', sinif: kip === k ? 'sekme secili' : 'sekme', 'aria-pressed': String(kip === k),
      onclick: () => {
        if (kip === k) return;
        kip = k;
        if (k === 'quiz') quizHazirla();
        ciz();
        bildir();
      },
    }, m(k));
    const secici = dosya.setler.length > 1
      ? el('label', { sinif: 'goruntuSetSec' }, el('span', {}, m('set')), (() => {
        const s = /** @type {HTMLSelectElement} */ (el('select', { onchange: (/** @type {Event} */ e) => setSec(/** @type {HTMLSelectElement} */ (e.target).value) },
          ...dosya.setler.map((x) => el('option', { value: x.ad, selected: x === set }, x.baslik[g.dil] ?? x.baslik.tr))));
        return s;
      })())
      : el('p', { sinif: 'goruntuSetAd' }, set.baslik[g.dil] ?? set.baslik.tr);
    doldur(ust,
      el('p', {}, el('a', { href: '#/', sinif: 'geriBag' }, `← ${m('geri')}`)),
      el('h1', {}, m('baslik')),
      el('div', { sinif: 'goruntuUstSatir' }, secici, el('div', { sinif: 'sekmeler', role: 'group' }, sekme('gezin'), sekme('voksel'), sekme('quiz'))),
    );
  }

  function kaynakCiz() {
    const k = set.kaynak;
    const dilde = (/** @type {{ tr: string, en: string }} */ x) => x[g.dil] ?? x.tr;
    doldur(kaynak,
      el('p', {}, `${m('kaynak')}: `, m('kaynakMetin', { ad: dilde(k.ad), yazar: dilde(k.yazar), lisans: k.lisans }), ' ', el('a', { href: k.adres, rel: 'noopener noreferrer', target: '_blank' }, k.adres)),
      k.degisiklik ? el('p', {}, m('degisiklik', { metin: dilde(k.degisiklik) })) : null,
    );
  }

  function denetimCiz() {
    const { dilim } = duzlemOlcusu(set.boyut, duzlem);
    const dugmeGrubu = (/** @type {string} */ baslik, /** @type {HTMLElement[]} */ dugmeler) => el('div', { sinif: 'goruntuGrup', role: 'group', 'aria-label': baslik }, el('span', { sinif: 'goruntuGrupAd' }, baslik), ...dugmeler);
    const secDugme = (/** @type {string} */ metin, /** @type {boolean} */ secik, /** @type {() => void} */ tikla) => el('button', { type: 'button', sinif: secik ? 'cip secili' : 'cip', 'aria-pressed': String(secik), onclick: tikla }, metin);
    const kaydirac = /** @type {HTMLInputElement} */ (el('input', {
      type: 'range', min: 0, max: dilim - 1, step: 1, value: dilimler[duzlem], 'aria-label': m('dilim', { n: dilimler[duzlem] + 1, toplam: dilim }),
      oninput: (/** @type {Event} */ e) => dilimeGit(Number(/** @type {HTMLInputElement} */ (e.target).value)),
    }));
    const saydam = el('input', {
      type: 'range', min: 0, max: 0.9, step: 0.05, value: saydamlik, 'aria-label': m('saydamlik'), disabled: !etiketAcik,
      oninput: (/** @type {Event} */ e) => { saydamlik = Number(/** @type {HTMLInputElement} */ (e.target).value); tuvalCiz(); },
    });
    const pencereler = pencereleri(set);
    doldur(denetimler,
      dugmeGrubu(m('duzlem'), DUZLEMLER.map((d) => secDugme(m(d), d === duzlem, () => { duzlem = d; ciz(); bildir(); }))),
      el('label', { sinif: 'goruntuKaydirac' }, el('span', { sinif: 'dilimYazi' }, m('dilim', { n: dilimler[duzlem] + 1, toplam: dilim })), kaydirac),
      pencereler.length ? dugmeGrubu(m('pencere'), pencereler.map((p) => secDugme(m(p.ad), p === pencere, () => { pencere = p; gri = griTablosu(hu, p); ciz(); }))) : null,
      el('div', { sinif: 'goruntuGrup' },
        el('label', { sinif: 'onay' }, el('input', { type: 'checkbox', checked: etiketAcik, onchange: (/** @type {Event} */ e) => { etiketAcik = /** @type {HTMLInputElement} */ (e.target).checked; ciz(); } }), el('span', {}, m('etiketler'))),
        el('label', { sinif: 'goruntuSaydam' }, el('span', { sinif: 'soluk' }, m('saydamlik')), saydam)),
    );
  }

  /** @param {Uint8Array} etiketDilimi */
  function yanCiz(etiketDilimi) {
    const satir = (/** @type {GoruntuEtiketi} */ e, /** @type {string} */ ek = '') => el('li', {},
      el('button', { type: 'button', sinif: e.no === secili ? 'goruntuSatir secili' : 'goruntuSatir', onclick: () => sec(e.no, false) },
        el('span', { sinif: 'renkNokta', style: `background:${e.renk}` }),
        el('span', { lang: etiketDili(e) }, etiketAdi(e)),
        ek ? el('span', { sinif: 'soluk kucuk' }, ek) : null));

    const s = secili !== null ? etiketler.get(secili) : null;
    const seciliKutu = el('section', { sinif: 'goruntuSecili' }, el('h2', {}, m('secili')));
    if (s) {
      seciliKutu.append(
        el('p', { sinif: 'goruntuSeciliAd' }, el('span', { sinif: 'renkNokta', style: `background:${s.renk}` }), el('span', { lang: etiketDili(s) }, etiketAdi(s))),
        s.yaklasik ? el('p', { sinif: 'soluk kucuk' }, m('yaklasik')) : '',
        el('div', { sinif: 'goruntuSeciliEylem' },
          el('a', { href: g.kartAdresi(s.yapi, s.taraf ?? null), sinif: 'dugme' }, m('kartAc')),
          el('button', { type: 'button', sinif: 'dugme', onclick: () => merkezeGit(s) }, m('merkez')),
          el('button', { type: 'button', sinif: 'dugme', onclick: () => sec(null, false) }, m('secimiKaldir'))),
      );
    } else seciliKutu.append(el('p', { sinif: 'soluk' }, m('secimYok')));

    const bu = dilimEtiketleri(etiketDilimi).map((x) => etiketler.get(x.no)).filter((x) => x !== undefined);
    const buListe = el('section', { sinif: 'goruntuListe' }, el('h2', {}, m('bukesitte', { n: bu.length })), el('ul', {}, ...bu.map((e) => satir(/** @type {GoruntuEtiketi} */ (e)))));

    const aramaKutusu = /** @type {HTMLInputElement} */ (el('input', { type: 'search', value: aramaMetni, placeholder: m('araYer'), 'aria-label': m('ara') }));
    const sonuclar = el('ul', {});
    const sonucCiz = () => {
      const q = aramaMetni.trim().toLocaleLowerCase(g.dil);
      const liste = set.etiketler.filter((e) => !q || etiketAdi(e).toLocaleLowerCase(g.dil).includes(q) || e.yapi.includes(q.replace(/\s+/g, '_')))
        .sort((a, b) => etiketAdi(a).localeCompare(etiketAdi(b), g.dil));
      doldur(sonuclar, ...(liste.length ? liste.map((e) => el('li', {}, el('button', { type: 'button', sinif: 'goruntuSatir', onclick: () => sec(e.no, true) }, el('span', { sinif: 'renkNokta', style: `background:${e.renk}` }), el('span', { lang: etiketDili(e) }, etiketAdi(e))))) : [el('li', { sinif: 'soluk' }, m('sonucYok'))]));
    };
    aramaKutusu.addEventListener('input', () => { aramaMetni = aramaKutusu.value; sonucCiz(); });
    sonucCiz();
    const aramaBolumu = el('section', { sinif: 'goruntuArama' }, el('h2', {}, m('ara')), aramaKutusu, el('div', { sinif: 'goruntuAramaSonuc' }, sonuclar));
    doldur(yan, seciliKutu, buListe, aramaBolumu);
  }

  // ---------------------------------------------------------------------------------------
  // Etkileşim
  // ---------------------------------------------------------------------------------------

  /** @param {number} n */
  function dilimeGit(n) {
    const { dilim } = duzlemOlcusu(set.boyut, duzlem);
    dilimler[duzlem] = Math.max(0, Math.min(dilim - 1, n));
    const etiket = tuvalCiz();
    const yazi = denetimler.querySelector('.dilimYazi');
    if (yazi) yazi.textContent = m('dilim', { n: dilimler[duzlem] + 1, toplam: dilim });
    const k = /** @type {HTMLInputElement | null} */ (denetimler.querySelector('input[type=range]'));
    if (k && Number(k.value) !== dilimler[duzlem]) k.value = String(dilimler[duzlem]);
    if (etiket) {
      const odak = document.activeElement;
      const aramaOdakta = odak instanceof HTMLInputElement && odak.type === 'search';
      if (!aramaOdakta) yanCiz(etiket);
    }
  }

  /** @param {GoruntuEtiketi} e */
  function merkezeGit(e) {
    for (const d of DUZLEMLER) dilimler[d] = merkezDilimi(e, d);
    ciz();
  }

  /**
   * @param {number | null} no
   * @param {boolean} git Dilimi yapının ortasına götür (aramadan seçilince)
   */
  function sec(no, git) {
    secili = no;
    const e = no !== null ? etiketler.get(no) : undefined;
    if (e && git) for (const d of DUZLEMLER) dilimler[d] = merkezDilimi(e, d);
    ciz();
    bildir();
  }

  /** İmlecin altındaki etiket. @param {PointerEvent | MouseEvent} olay */
  function altindaki(olay) {
    if (!veri) return 0;
    const { d, n } = gorunenDilim();
    const { en, boy } = duzlemOlcusu(set.boyut, d);
    const r = tuval.getBoundingClientRect();
    const u = Math.floor(((olay.clientX - r.left) / r.width) * en);
    const v = Math.floor(((olay.clientY - r.top) / r.height) * boy);
    if (u < 0 || v < 0 || u >= en || v >= boy) return 0;
    return veri.etiket[voksel(set.boyut, d, n, u, v)];
  }

  tuval.addEventListener('pointermove', (olay) => {
    if (kip === 'quiz') return;
    const no = altindaki(olay);
    const e = no ? etiketler.get(no) : undefined;
    if (!e || !etiketAcik) {
      balon.hidden = true;
      return;
    }
    balon.textContent = etiketAdi(e);
    balon.lang = etiketDili(e);
    const r = tuvalKabi.getBoundingClientRect();
    balon.style.left = `${olay.clientX - r.left + 12}px`;
    balon.style.top = `${olay.clientY - r.top + 12}px`;
    balon.hidden = false;
  });
  tuval.addEventListener('pointerleave', () => { balon.hidden = true; });
  tuval.addEventListener('click', (olay) => {
    if (kip === 'quiz') return;
    const no = altindaki(olay);
    sec(no ? (no === secili ? null : no) : null, false);
  });
  tuval.addEventListener('wheel', (olay) => {
    if (kip === 'quiz' || !veri) return;
    olay.preventDefault();
    dilimeGit(dilimler[duzlem] + (olay.deltaY > 0 ? 1 : -1));
  }, { passive: false });
  tuval.addEventListener('keydown', (olay) => {
    if (kip === 'quiz' || !veri) return;
    const adim = { ArrowUp: -1, ArrowDown: 1, PageUp: -10, PageDown: 10 }[olay.key];
    if (adim) {
      olay.preventDefault();
      dilimeGit(dilimler[duzlem] + adim);
    }
  });
  const boyutGozcu = new ResizeObserver(() => { if (veri) tuvalCiz(); });
  boyutGozcu.observe(tuvalKabi);

  /** @param {string} ad */
  function setSec(ad) {
    const yeni = dosya.setler.find((s) => s.ad === ad);
    if (!yeni || yeni === set) return;
    set = yeni;
    veri = null;
    secili = null;
    setHazirla();
    if (bellek.has(set.ad)) yukle();
    if (kip === 'quiz') kip = 'gezin';
    ciz();
    bildir();
  }

  function bildir() {
    const e = secili !== null ? etiketler.get(secili) : undefined;
    g.adresDegisti({ set: set.ad, yapi: e?.yapi ?? null, taraf: e?.taraf ?? null, quiz: kip === 'quiz', voksel: kip === 'voksel' });
  }

  // ---------------------------------------------------------------------------------------
  // Voksel sekmesi: etiketli hacmin vokselleri 3B (çizimi goruntu-voksel.js)
  // ---------------------------------------------------------------------------------------

  /** @type {Promise<ReturnType<import('./goruntu-voksel.js').vokselGorunumuKur>> | null} */
  let vokselSozu = null;

  function vokselModulu() {
    vokselSozu ??= import('./goruntu-voksel.js').then(({ vokselGorunumuKur }) => vokselGorunumuKur({
      kap: vokselKabi,
      m,
      adi: (no) => {
        const e = etiketler.get(no);
        return e ? { metin: etiketAdi(e), dil: etiketDili(e) } : null;
      },
      secildi: (no) => sec(no, false),
    }));
    vokselSozu.catch(() => { vokselSozu = null; });
    return vokselSozu;
  }

  /** @returns {import('./goruntu-voksel.js').VokselDurumu | null} */
  function vokselDurumu() {
    if (!veri) return null;
    return {
      anahtar: set.ad, kod: veri.kod, etiket: veri.etiket, boyut: set.boyut, aralik: set.aralik, renkler, gizli,
      secili: secili !== null && !gizli.has(secili) ? secili : null,
      ayrinti: vokselAyrinti,
      kesit: vokselKes ? { duzlem, dilim: dilimler[duzlem], yan: vokselYan[duzlem], goruntu: vokselGoruntu, gri } : null,
      kutu: kutulariBirlestir(set.etiketler.filter((e) => !gizli.has(e.no)).map((e) => e.kutu)),
    };
  }

  /**
   * Yalnız 3B çizimi günceller (kaydırıcı, kesme, gizleme); panelleri yeniden kurmaz.
   * @param {'kesit' | 'onden'} [bakis] çizimden sonra kamera kesite ya da önden baksın
   */
  function vokselGuncelle(bakis) {
    vokselModulu().then((v) => {
      const d = vokselDurumu();
      if (kip !== 'voksel' || !d) return;
      v.ciz(d);
      if (bakis === 'kesit') v.kesiteBak();
      else if (bakis === 'onden') v.ondenBak();
    }, (hata) => {
      console.error(hata);
      if (kip === 'voksel') doldur(vokselKabi, el('p', { sinif: 'goruntuVokselHata' }, m('vokselYuklenemedi')));
    });
  }

  function vokselCiz() {
    tuvalKabi.hidden = true;
    vokselKabi.hidden = false;
    balon.hidden = true;
    vokselDenetimCiz();
    vokselYanCiz();
    vokselGuncelle();
  }

  /** Vokselin boyu (mm), arayüz dilinin sayı biçimiyle. */
  function vokselBoyu() {
    const k = vokselAyrinti === 'kaba' ? kucultmeKatsayisi(set.aralik, KABA_MM) : [1, 1, 1];
    const bicim = new Intl.NumberFormat(g.dil, { maximumFractionDigits: 2 });
    return set.aralik.map((a, i) => bicim.format(a * k[i])).join(' × ');
  }

  function vokselDenetimCiz() {
    const { dilim } = duzlemOlcusu(set.boyut, duzlem);
    const dugmeGrubu = (/** @type {string} */ baslik, /** @type {HTMLElement[]} */ dugmeler) => el('div', { sinif: 'goruntuGrup', role: 'group', 'aria-label': baslik }, el('span', { sinif: 'goruntuGrupAd' }, baslik), ...dugmeler);
    const secDugme = (/** @type {string} */ metin, /** @type {boolean} */ secik, /** @type {() => void} */ tikla) => el('button', { type: 'button', sinif: secik ? 'cip secili' : 'cip', 'aria-pressed': String(secik), onclick: tikla }, metin);
    const kaydirac = /** @type {HTMLInputElement} */ (el('input', {
      type: 'range', min: 0, max: dilim - 1, step: 1, value: dilimler[duzlem], disabled: !vokselKes,
      'aria-label': m('dilim', { n: dilimler[duzlem] + 1, toplam: dilim }),
      oninput: (/** @type {Event} */ e) => {
        dilimler[duzlem] = Number(/** @type {HTMLInputElement} */ (e.target).value);
        const yazi = denetimler.querySelector('.dilimYazi');
        if (yazi) yazi.textContent = m('dilim', { n: dilimler[duzlem] + 1, toplam: dilim });
        vokselGuncelle();
      },
    }));
    const kalin = Math.max(...set.aralik) / Math.min(...set.aralik) > 2;
    doldur(denetimler,
      el('p', { sinif: 'soluk kucuk goruntuVokselNot' }, m('vokselGiris')),
      dugmeGrubu(m('ayrinti'), [
        secDugme(m('ince'), vokselAyrinti === 'ince', () => { vokselAyrinti = 'ince'; vokselCiz(); }),
        secDugme(m('kaba'), vokselAyrinti === 'kaba', () => { vokselAyrinti = 'kaba'; vokselCiz(); }),
      ]),
      el('p', { sinif: 'soluk kucuk goruntuVokselNot' }, m('vokselBoyu', { boyut: vokselBoyu() }), kalin ? ` ${m('kalinKesit')}` : ''),
      el('div', { sinif: 'goruntuGrup' },
        el('label', { sinif: 'onay' }, el('input', {
          type: 'checkbox', checked: vokselKes,
          onchange: (/** @type {Event} */ e) => { vokselKes = /** @type {HTMLInputElement} */ (e.target).checked; vokselDenetimCiz(); vokselGuncelle(vokselKes ? 'kesit' : undefined); },
        }), el('span', {}, m('kes'))),
        el('label', { sinif: 'onay' }, el('input', {
          type: 'checkbox', checked: vokselGoruntu, disabled: !vokselKes,
          onchange: (/** @type {Event} */ e) => { vokselGoruntu = /** @type {HTMLInputElement} */ (e.target).checked; vokselGuncelle(); },
        }), el('span', {}, m('kesitGoruntusu')))),
      dugmeGrubu(m('duzlem'), DUZLEMLER.map((d) => secDugme(m(d), d === duzlem, () => { duzlem = d; vokselDenetimCiz(); vokselGuncelle(vokselKes ? 'kesit' : undefined); bildir(); }))),
      el('label', { sinif: 'goruntuKaydirac' }, el('span', { sinif: 'dilimYazi' }, m('dilim', { n: dilimler[duzlem] + 1, toplam: dilim })), kaydirac),
      el('div', { sinif: 'goruntuGrup' },
        el('button', { type: 'button', sinif: 'dugme', disabled: !vokselKes, onclick: () => { vokselYan[duzlem] = vokselYan[duzlem] > 0 ? -1 : 1; vokselGuncelle('kesit'); } }, m('yonuCevir')),
        el('button', { type: 'button', sinif: 'dugme', disabled: !vokselKes, onclick: () => vokselGuncelle('kesit') }, m('kesiteBak')),
        el('button', { type: 'button', sinif: 'dugme', onclick: () => vokselGuncelle('onden') }, m('ondenBak'))),
    );
  }

  function vokselYanCiz() {
    const s = secili !== null ? etiketler.get(secili) : null;
    const seciliKutu = el('section', { sinif: 'goruntuSecili' }, el('h2', {}, m('secili')));
    if (s) {
      seciliKutu.append(
        el('p', { sinif: 'goruntuSeciliAd' }, el('span', { sinif: 'renkNokta', style: `background:${s.renk}` }), el('span', { lang: etiketDili(s) }, etiketAdi(s))),
        s.yaklasik ? el('p', { sinif: 'soluk kucuk' }, m('yaklasik')) : '',
        el('div', { sinif: 'goruntuSeciliEylem' },
          el('a', { href: g.kartAdresi(s.yapi, s.taraf ?? null), sinif: 'dugme' }, m('kartAc')),
          el('button', { type: 'button', sinif: 'dugme', onclick: () => { kip = 'gezin'; merkezeGit(s); bildir(); } }, m('kesitteGoster')),
          el('button', { type: 'button', sinif: 'dugme', onclick: () => { for (const e of set.etiketler) if (e.no !== s.no) gizli.add(e.no); gizli.delete(s.no); vokselCiz(); } }, m('yalnizBu')),
          el('button', { type: 'button', sinif: 'dugme', onclick: () => { gizli.add(s.no); sec(null, false); } }, m('gizle')),
          el('button', { type: 'button', sinif: 'dugme', onclick: () => sec(null, false) }, m('secimiKaldir'))),
      );
    } else seciliKutu.append(el('p', { sinif: 'soluk' }, m('secimYok')));

    const grupAdlari = {
      kemik: m('grupKemik'), kikirdak: m('grupKikirdak'), kas: m('grupKas'), organ: m('grupOrgan'),
      akciger: m('grupAkciger'), arter: m('grupArter'), ven: m('grupVen'), sinir: m('grupSinir'),
    };
    const gruplar = [...new Set(set.etiketler.map((e) => e.kategori))]
      .sort((a, b) => (GRUP_SIRASI.indexOf(a) + 1 || 99) - (GRUP_SIRASI.indexOf(b) + 1 || 99));
    const grupBolumu = (/** @type {string} */ kategori) => {
      const liste = set.etiketler.filter((e) => e.kategori === kategori).sort((a, b) => etiketAdi(a).localeCompare(etiketAdi(b), g.dil));
      const gorunen = liste.filter((e) => !gizli.has(e.no)).length;
      const kutu = /** @type {HTMLInputElement} */ (el('input', {
        type: 'checkbox', checked: gorunen === liste.length, 'aria-label': /** @type {Record<string, string>} */ (grupAdlari)[kategori] ?? kategori,
        onclick: (/** @type {Event} */ e) => e.stopPropagation(),
        onchange: (/** @type {Event} */ e) => {
          const ac = /** @type {HTMLInputElement} */ (e.target).checked;
          for (const x of liste) if (ac) gizli.delete(x.no); else gizli.add(x.no);
          vokselCiz();
        },
      }));
      kutu.indeterminate = gorunen > 0 && gorunen < liste.length;
      return el('details', { open: liste.length <= 12 },
        el('summary', {}, kutu, el('span', {}, /** @type {Record<string, string>} */ (grupAdlari)[kategori] ?? kategori), el('span', { sinif: 'soluk kucuk' }, `${gorunen} / ${liste.length}`)),
        el('ul', {}, ...liste.map((e) => el('li', {},
          el('input', {
            type: 'checkbox', checked: !gizli.has(e.no), 'aria-label': etiketAdi(e),
            onchange: (/** @type {Event} */ olay) => {
              if (/** @type {HTMLInputElement} */ (olay.target).checked) gizli.delete(e.no); else gizli.add(e.no);
              vokselCiz();
            },
          }),
          el('button', { type: 'button', sinif: e.no === secili ? 'goruntuSatir secili' : 'goruntuSatir', onclick: () => sec(e.no === secili ? null : e.no, false) },
            el('span', { sinif: 'renkNokta', style: `background:${e.renk}` }),
            el('span', { lang: etiketDili(e) }, etiketAdi(e)))))));
    };
    const yapilar = el('section', { sinif: 'goruntuListe goruntuGruplar' },
      el('h2', {}, m('yapilar')),
      gizli.size ? el('p', {}, el('button', { type: 'button', sinif: 'dugme', onclick: () => { gizli.clear(); vokselCiz(); } }, m('hepsiniGoster'))) : null,
      ...gruplar.map(grupBolumu));
    doldur(yan, seciliKutu, yapilar);
  }

  // ---------------------------------------------------------------------------------------
  // Quiz
  // ---------------------------------------------------------------------------------------

  function quizHazirla() {
    sorular = veri ? quizSorulari(set, {
      sayi: QUIZ_SORU, rastgele: Math.random,
      etiketDilimi: (d, n) => dilimAl(/** @type {{ etiket: Uint8Array }} */ (veri).etiket, set.boyut, d, n),
    }) : [];
    soruNo = 0;
    dogruSayisi = 0;
    yanit = null;
  }

  function quizCiz() {
    doldur(denetimler);
    if (!sorular.length) quizHazirla();
    if (!sorular.length) {
      tuvalKabi.hidden = true;
      doldur(yan, el('p', {}, m('soruYok')));
      return;
    }
    if (soruNo >= sorular.length) {
      tuvalKabi.hidden = true;
      const anahtar = enIyiAnahtari(set.ad);
      const onceki = g.depoOku(anahtar, 0);
      if (dogruSayisi > onceki) g.depoYaz(anahtar, dogruSayisi);
      doldur(yan, el('section', { sinif: 'goruntuQuiz' },
        el('p', { sinif: 'quizSonuc' }, m('bitti', { dogru: dogruSayisi, n: sorular.length })),
        el('p', { sinif: 'soluk' }, m('enIyi', { dogru: Math.max(onceki, dogruSayisi), n: sorular.length })),
        el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => { quizHazirla(); ciz(); } }, m('yeniTur'))));
      return;
    }
    tuvalKabi.hidden = false;
    tuvalCiz();
    const s = sorular[soruNo];
    const secenekler = s.secenekler.map((e) => {
      let sinif = 'dugme secenek';
      if (yanit !== null) {
        if (e.no === s.etiket.no) sinif += ' dogru';
        else if (e.no === yanit) sinif += ' yanlis';
      }
      return el('button', {
        type: 'button', sinif, disabled: yanit !== null, lang: etiketDili(e),
        onclick: () => {
          yanit = e.no;
          if (e.no === s.etiket.no) dogruSayisi++;
          quizCiz();
        },
      }, etiketAdi(e));
    });
    doldur(yan, el('section', { sinif: 'goruntuQuiz' },
      el('p', { sinif: 'soluk' }, m('quizSoru', { i: soruNo + 1, n: sorular.length })),
      el('p', { sinif: 'quizGiris soluk kucuk' }, m('quizGiris', { n: sorular.length })),
      el('h2', {}, m('quizNe')),
      el('div', { sinif: 'secenekler' }, ...secenekler),
      yanit === null ? null : el('p', { sinif: yanit === s.etiket.no ? 'geriBildirim dogru' : 'geriBildirim yanlis' }, yanit === s.etiket.no ? m('dogru') : m('yanlis', { ad: etiketAdi(s.etiket) })),
      yanit === null ? null : el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => { soruNo++; yanit = null; quizCiz(); } }, m('sonraki')),
    ));
  }

  setHazirla();

  return {
    /**
     * Ekranı gösterir; hedef yapı verilmişse onun bulunduğu sete geçer, seçer ve ortasına gider.
     * @param {Hedef} hedef
     */
    goster(hedef) {
      doldur(kap, makale);
      const istenenSet = hedef.set ? dosya.setler.find((s) => s.ad === hedef.set) : null;
      let e = null;
      if (hedef.yapi) {
        for (const s of istenenSet ? [istenenSet, ...dosya.setler] : dosya.setler) {
          e = s.etiketler.filter((x) => x.yapi === hedef.yapi || (x.ekYapilar ?? []).includes(/** @type {string} */ (hedef.yapi)))
            .filter((x) => !hedef.taraf || !x.taraf || x.taraf === hedef.taraf)
            .sort((a, b) => b.voksel - a.voksel)[0] ?? null;
          if (e) {
            if (s !== set) setSec(s.ad);
            break;
          }
        }
      } else if (istenenSet && istenenSet !== set) setSec(istenenSet.ad);
      kip = hedef.quiz ? 'quiz' : hedef.voksel ? 'voksel' : 'gezin';
      if (e) {
        secili = e.no;
        for (const d of DUZLEMLER) dilimler[d] = merkezDilimi(e, d);
      }
      if (bellek.has(set.ad) && !veri) yukle();
      else if (e && !veri) yukle(); // karttan gelindiyse görüntü kendiliğinden iner
      if (kip === 'quiz' && veri) quizHazirla();
      ciz();
      bildir();
    },
    birak() {
      balon.hidden = true;
      // Voksel sekmesinin çizim bağlamı ekrandan çıkınca bırakılır (3B model sahnesi de bir bağlam kullanır).
      vokselSozu?.then((v) => v.birak(), () => {});
    },
  };
}
