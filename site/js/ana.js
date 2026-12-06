// @ts-check
// Sayfanın başlangıç modülü: ayarları ve dili okur, veriyi ve modeli yükler,
// arayüz parçalarını (üst çubuk, sahne, kart, quiz, kaynaklar) birbirine bağlar.
import { AYAR, modelDosyaAdi, varlikAdresi } from './ayar.js';
import { ara, aramaDizini } from './arama.js';
import { aramaKur } from './arama-arayuz.js';
import { depoOku, depoYaz } from './depo.js';
import { arayuzDiliOku, boyutYaz, ceviriOlustur } from './dil.js';
import { bul, doldur, el, simge } from './dom.js';
import { Gorunum } from './gorunum.js';
import { kartOlustur } from './kart.js';
import { kaynaklarSayfasi } from './kaynaklar.js';
import { modelleriYukle } from './model.js';
import { QuizArayuz } from './quiz-arayuz.js';
import { Sahne } from './sahne.js';
import { TERIM_DILLERI, dizinKur, kapsananAglar, kapsananYapilar, veriYukle, yapiAdi, yapiAglari } from './veri.js';

/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./veri.js').TerimDili} TerimDili
 * @typedef {'gezinti' | 'quiz' | 'kaynaklar'} Kip
 */

const sorgu = new URLSearchParams(location.search);
const arayuzDili = arayuzDiliOku(location.search);
/** Taslak görünümü: denetlenmemiş adlar ve onaylanmamış içerik de gösterilir (geliştirme ve onay için). */
const taslak = sorgu.get('taslak') === '1';
const t = ceviriOlustur(arayuzDili);
document.documentElement.lang = arayuzDili;

/** Sahneyi oluşturan model dosyaları. */
const MODELLER = Object.keys(AYAR.modelBoyutu);

/** Önbelleğe takılmasın diye dosya adresine sürüm eklenir. @param {string} adres */
const surumlu = (adres) => `${adres}?v=${encodeURIComponent(AYAR.surum)}`;

const ust = bul('ust');
const bant = bul('bant');
const atlas = bul('atlas');
const sahneKabi = bul('sahneKabi');
const tuval = /** @type {HTMLCanvasElement} */ (bul('tuval'));
const araclar = bul('araclar');
const balon = bul('balon');
const ilkIpucu = bul('ilkIpucu');
const bildirim = bul('bildirim');
const panel = bul('panel');
const yukleme = bul('yukleme');
const yuklemeMetin = bul('yuklemeMetin');
const yuklemeCubuk = bul('yuklemeCubuk');
const sayfa = bul('sayfa');

// ---------------------------------------------------------------------------
// Yükleme göstergesi
// ---------------------------------------------------------------------------

/**
 * @param {string} metin
 * @param {number | null} [oran] 0-1; null ise çubuk belirsiz ilerler
 */
function yuklemeGoster(metin, oran = null) {
  yukleme.hidden = false;
  yukleme.classList.remove('hata');
  yuklemeMetin.textContent = metin;
  yuklemeOran(oran);
}

/** @param {number | null} oran */
function yuklemeOran(oran) {
  const dolgu = /** @type {HTMLElement} */ (yuklemeCubuk.firstElementChild);
  yuklemeCubuk.classList.toggle('belirsiz', oran === null);
  if (oran !== null) dolgu.style.width = `${Math.round(Math.max(0, Math.min(1, oran)) * 100)}%`;
}

/** @param {string} metin */
function yuklemeHata(metin) {
  yukleme.hidden = false;
  yukleme.classList.add('hata');
  yuklemeMetin.textContent = metin;
}

// ---------------------------------------------------------------------------
// Başlangıç
// ---------------------------------------------------------------------------

async function basla() {
  yuklemeGoster(t('yukleme.veri'));
  tuval.setAttribute('aria-label', t('tuval.aciklama'));

  /** @type {TerimDili} */
  let terimDili = (() => {
    const d = depoOku('terimDili', 'la');
    return /** @type {TerimDili} */ (TERIM_DILLERI.includes(d) ? d : 'la');
  })();
  /** @type {Kip} */
  let kip = 'gezinti';
  /** Seçili kayıt; taraf null ise iki taraf birden. @type {{ yapi: Yapi, taraf: 'sag' | 'sol' | null } | null} */
  let secim = null;
  let kartDaraltilmis = false;
  /** @type {string} */
  let duzey = AYAR.ilkDuzey;
  let modelYukleniyor = false;

  /**
   * Arayüzün tuvalin üstünü kapattığı kenarlar: kamera yapıyı görünür alana
   * ortalarken bunları hesaba katar.
   */
  const kenarPayi = () => {
    const k = sahneKabi.getBoundingClientRect();
    const pay = { ust: 0, sag: 0, alt: 0, sol: 0 };
    if (!panel.hidden) {
      const p = panel.getBoundingClientRect();
      if (p.width >= k.width * 0.9) pay.alt = Math.max(0, k.bottom - p.top);
      else pay.sag = Math.max(0, k.right - p.left);
    }
    return pay;
  };

  /** @type {Sahne} */
  let sahne;
  try {
    sahne = new Sahne(tuval, kenarPayi);
  } catch (hata) {
    console.error(hata);
    yuklemeHata(t('yukleme.webgl'));
    return;
  }
  const gorunum = new Gorunum(sahne);

  const veriAdresi = (/** @type {string} */ dosya) => surumlu(varlikAdresi(AYAR.veriTabani, dosya));
  const yapilar = await veriYukle({ yapilar: veriAdresi('yapilar.json'), adlar: veriAdresi('adlar.json'), kartlar: veriAdresi('kartlar.json') });
  const dizin = dizinKur(yapilar, taslak);
  const aramaVerisi = aramaDizini(dizin.gorunur);
  const quizDisi = new Set(AYAR.quizDisi);
  const quizAdaylari = dizin.secilebilir.filter((y) => !quizDisi.has(y.id));

  // -------------------------------------------------------------------------
  // Üst çubuk: marka, arama, terim dili, menü
  // -------------------------------------------------------------------------

  const aramaKutusu = /** @type {HTMLInputElement} */ (
    el('input', {
      id: 'aramaKutusu', type: 'search', role: 'combobox', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
      enterkeyhint: 'search', 'aria-label': t('ara'), 'aria-autocomplete': 'list', 'aria-expanded': 'false', 'aria-controls': 'aramaListe',
      title: t('ara.ipucu'),
    })
  );
  const aramaListe = el('ul', { id: 'aramaListe', sinif: 'aramaListe', role: 'listbox', 'aria-label': t('ara'), hidden: true });

  /** @type {Map<TerimDili, HTMLElement>} */
  const dilDugmeleri = new Map();
  const dilSecici = el('div', { sinif: 'dilSecici', role: 'group', 'aria-label': t('terimDili') });
  for (const dil of TERIM_DILLERI) {
    const dugme = el('button', { type: 'button', title: `${t('terimDili')}: ${t(`dil.${dil}`)}`, 'aria-label': `${t('terimDili')}: ${t(`dil.${dil}`)}`, onclick: () => terimDiliAyarla(dil) }, dil.toUpperCase());
    dilDugmeleri.set(dil, dugme);
    dilSecici.append(dugme);
  }

  const menuDugme = el('button', { type: 'button', sinif: 'simgeDugme', id: 'menuDugme', 'aria-label': t('menu'), title: t('menu'), 'aria-haspopup': 'true', 'aria-expanded': 'false', 'aria-controls': 'menu', onclick: () => menuAc(Boolean(menu.hidden)) }, simge('menu'));
  const menu = el('nav', { id: 'menu', sinif: 'menu', 'aria-label': t('menu'), hidden: true });

  doldur(
    ust,
    el('a', { sinif: 'marka', href: '#/', title: t('ad') }, el('img', { src: 'gorsel/simge.svg', alt: '', width: '30', height: '30' }), el('span', { sinif: 'markaAd' }, t('ad'))),
    el('div', { sinif: 'arama' }, el('span', { sinif: 'aramaSimge' }, simge('ara')), aramaKutusu, aramaListe),
    dilSecici,
    menuDugme,
    menu,
  );

  const arama = aramaKur({
    kutu: aramaKutusu,
    liste: aramaListe,
    t,
    bul: (metin) => ara(aramaVerisi, metin, { dil: terimDili, sinir: 12 }),
    terimDili: () => terimDili,
    sec: (yapi) => {
      if (kip !== 'gezinti') return;
      sec(yapi, null, { odakla: true });
    },
  });

  function aramaDurumu() {
    if (!dizin.secilebilir.length) arama.etkinlestir(false, t('ara.kapali'));
    else arama.etkinlestir(kip === 'gezinti', t('ara'));
  }

  /** @param {boolean} ac */
  function menuAc(ac) {
    if (ac) menuCiz();
    menu.hidden = !ac;
    menuDugme.setAttribute('aria-expanded', String(ac));
  }

  function menuCiz() {
    const ayrintiliBoyut = MODELLER.reduce((toplam, ad) => toplam + (AYAR.modelBoyutu[/** @type {keyof typeof AYAR.modelBoyutu} */ (ad)]?.ayrintili ?? 0), 0);
    const p = new URLSearchParams(location.search);
    if (arayuzDili === 'tr') p.set('dil', 'en');
    else p.delete('dil');
    const dilAdresi = `${p.toString() ? `?${p}` : location.pathname}${location.hash}`;
    doldur(
      menu,
      kip === 'quiz'
        ? el('a', { href: '#/' }, simge('kapat'), el('span', {}, t('quiz.cik')))
        : el('a', { href: '#/quiz' }, simge('quiz'), el('span', {}, t('menu.quiz'))),
      el(
        'button',
        { type: 'button', disabled: modelYukleniyor, onclick: () => { menuAc(false); duzeyDegistir(duzey === 'hafif' ? 'ayrintili' : 'hafif'); } },
        simge('katman'),
        el('span', {}, duzey === 'hafif' ? t('menu.ayrintili', { boyut: boyutYaz(ayrintiliBoyut, arayuzDili) }) : t('menu.hafif')),
      ),
      el('a', { href: '#/kaynaklar' }, simge('bilgi'), el('span', {}, t('menu.kaynaklar'))),
      el('a', { href: dilAdresi, lang: arayuzDili === 'tr' ? 'en' : 'tr' }, simge('dunya'), el('span', {}, t('menu.arayuzDili'))),
    );
  }

  menu.addEventListener('click', (e) => {
    if (/** @type {HTMLElement} */ (e.target).closest('a')) menuAc(false);
  });
  document.addEventListener('pointerdown', (e) => {
    const hedef = /** @type {Node} */ (e.target);
    if (!menu.hidden && !menu.contains(hedef) && !menuDugme.contains(hedef)) menuAc(false);
  });

  // -------------------------------------------------------------------------
  // Bant ve araç düğmeleri
  // -------------------------------------------------------------------------

  if (taslak) {
    bant.textContent = t('bant.taslak', { yayinda: dizin.adYayinda, tr: dizin.trOnayli, toplam: dizin.toplam });
    bant.classList.add('taslak');
    bant.hidden = false;
  } else if (!dizin.secilebilir.length) {
    bant.textContent = t('bant.onayBekliyor');
    bant.hidden = false;
  }

  /**
   * @param {Parameters<typeof simge>[0]} simgeAdi
   * @param {string} ad
   * @param {() => void} tikla
   */
  const aracDugmesi = (simgeAdi, ad, tikla) => el('button', { type: 'button', sinif: 'simgeDugme', 'aria-label': ad, title: ad, onclick: tikla }, simge(simgeAdi));
  const dugmeOn = aracDugmesi('on', t('arac.onGorunum'), () => sahne.ondenBak(gorunum.kutu(gorunum.gorunenler())));
  const dugmeTumu = /** @type {HTMLButtonElement} */ (aracDugmesi('goster', t('arac.tumu'), () => { gorunum.tumunuGoster(); gorunurlukDegisti(); }));
  const dugmeGeri = /** @type {HTMLButtonElement} */ (aracDugmesi('geri', t('arac.geriAl'), () => { gorunum.geriAl(); gorunurlukDegisti(); }));
  doldur(araclar, dugmeOn, dugmeTumu, dugmeGeri);

  function araclariGuncelle() {
    const quizde = kip === 'quiz';
    dugmeTumu.hidden = quizde;
    dugmeGeri.hidden = quizde;
    dugmeTumu.disabled = gorunum.gizli.size === 0;
    dugmeGeri.disabled = gorunum.geriYigini.length === 0;
  }

  function gorunurlukDegisti() {
    araclariGuncelle();
    if (kip === 'gezinti' && secim) panelCiz();
  }

  // -------------------------------------------------------------------------
  // Seçim ve kart
  // -------------------------------------------------------------------------

  /** Seçili kaydın modeldeki ağları (grup ise üyelerinin ağları). */
  function secimAglari() {
    if (!secim) return [];
    return kapsananAglar(secim.yapi, dizin.cocuklar, secim.taraf).filter((a) => gorunum.aglar.has(a));
  }

  function baslikYaz() {
    document.title = kip === 'gezinti' && secim ? `${yapiAdi(secim.yapi, terimDili)} · ${t('ad')}` : t('ad');
  }

  function adresYaz() {
    let h = '#/';
    if (kip === 'quiz') h = '#/quiz';
    else if (kip === 'kaynaklar') h = '#/kaynaklar';
    else if (secim) h = `#/yapi/${encodeURIComponent(secim.yapi.id)}${secim.taraf ? `/${secim.taraf}` : ''}`;
    const simdiki = location.hash === '' || location.hash === '#' ? '#/' : location.hash;
    if (simdiki !== h) history.replaceState(null, '', h);
    baslikYaz();
  }

  function panelCiz() {
    if (kip === 'quiz') return; // paneli quiz çizer
    if (!secim) {
      panel.hidden = true;
      doldur(panel);
      return;
    }
    const s = secim;
    const aglar = secimAglari();
    panel.hidden = false;
    doldur(
      panel,
      kartOlustur({
        yapi: s.yapi,
        taraf: s.taraf,
        terimDili,
        arayuzDili,
        t,
        taslak,
        kimlikten: dizin.kimlikten,
        uyeSayisi: kapsananYapilar(s.yapi, dizin.cocuklar).length,
        gizli: gorunum.hepsiGizli(aglar),
        daraltilmis: kartDaraltilmis,
        olay: {
          kapat: () => secimiKaldir(),
          odakla: () => {
            gorunum.goster(aglar);
            gorunurlukDegisti();
            sahne.sigdir(gorunum.kutu(aglar), { pay: 1.9 });
          },
          izole: () => {
            gorunum.izoleEt(aglar);
            gorunurlukDegisti();
            sahne.sigdir(gorunum.kutu(aglar), { pay: 1.5 });
          },
          gizle: () => {
            if (gorunum.hepsiGizli(aglar)) gorunum.goster(aglar);
            else gorunum.gizle(aglar);
            gorunurlukDegisti();
          },
          yapiSec: (yapi) => sec(yapi, null, { odakla: true }),
          daralt: () => {
            kartDaraltilmis = !kartDaraltilmis;
            panelCiz();
          },
        },
      }),
    );
  }

  /**
   * @param {Yapi} yapi
   * @param {'sag' | 'sol' | null} taraf
   * @param {{ odakla?: boolean }} [secenek]
   */
  function sec(yapi, taraf, { odakla = false } = {}) {
    secim = { yapi, taraf: yapi.taraf === 'cift' ? taraf : null };
    const aglar = secimAglari();
    if (odakla && gorunum.gizli.size) {
      gorunum.goster(aglar);
      araclariGuncelle();
    }
    gorunum.seciliYap(aglar);
    panelCiz();
    ilkIpucu.hidden = true; // kart açıldı; ipucu altında kalmasın (görüldü sayılmaz, bir sonraki açılışta yine çıkar)
    adresYaz();
    if (!aglar.length) return;
    if (odakla) sahne.sigdir(gorunum.kutu(aglar), { pay: 1.9 });
    else sahne.gorunurKil(gorunum.kutu(aglar)); // tıklanan yapı açılan kartın altında kalmasın
  }

  function secimiKaldir() {
    if (!secim) return;
    secim = null;
    gorunum.seciliYap([]);
    panelCiz();
    adresYaz();
  }

  /** @param {TerimDili} dil */
  function terimDiliAyarla(dil) {
    terimDili = dil;
    depoYaz('terimDili', dil);
    for (const [d, dugme] of dilDugmeleri) dugme.setAttribute('aria-pressed', String(d === dil));
    arama.yenile();
    if (kip === 'quiz') quiz.dilDegisti();
    else panelCiz();
    balon.hidden = true;
    baslikYaz();
  }

  // -------------------------------------------------------------------------
  // Quiz
  // -------------------------------------------------------------------------

  const quiz = new QuizArayuz({
    kap: panel,
    t,
    gorunum,
    sahne,
    agdan: dizin.agdan,
    kimlikten: dizin.kimlikten,
    adaylar: quizAdaylari,
    terimDili: () => terimDili,
    cik: () => {
      location.hash = '#/';
    },
    degisti: () => {},
  });

  // -------------------------------------------------------------------------
  // Kipler ve adres
  // -------------------------------------------------------------------------

  /** @param {Kip} yeni */
  function kipAyarla(yeni) {
    if (yeni === kip) return;
    if (kip === 'quiz') {
      quiz.birak();
      panel.classList.remove('quizPaneli');
      panel.hidden = true;
      doldur(panel);
    }
    if (kip === 'kaynaklar') {
      sayfa.hidden = true;
      doldur(sayfa);
      atlas.inert = false;
    }
    kip = yeni;
    if (kip === 'quiz') {
      secim = null;
      gorunum.seciliYap([]);
      gorunum.gorunurluguSifirla();
      panel.classList.add('quizPaneli');
      panel.hidden = false;
      quiz.baslat();
    } else if (kip === 'kaynaklar') {
      doldur(sayfa, kaynaklarSayfasi(arayuzDili, t));
      sayfa.hidden = false;
      sayfa.scrollTop = 0;
      atlas.inert = true;
    }
    balon.hidden = true;
    aramaDurumu();
    araclariGuncelle();
    if (kip === 'gezinti') panelCiz();
    baslikYaz();
  }

  function yonlendir() {
    const [bolum, a, b] = location.hash.replace(/^#\/?/, '').split('/').map((x) => decodeURIComponent(x));
    if (bolum === 'kaynaklar') {
      kipAyarla('kaynaklar');
    } else if (bolum === 'quiz') {
      kipAyarla('quiz');
    } else {
      kipAyarla('gezinti');
      const yapi = bolum === 'yapi' && a ? dizin.kimlikten.get(a) : undefined;
      if (yapi) sec(yapi, b === 'sag' || b === 'sol' ? b : null, { odakla: true });
      else secimiKaldir();
    }
    adresYaz();
  }
  window.addEventListener('hashchange', yonlendir);

  // -------------------------------------------------------------------------
  // Model üzerinde fare ve dokunma
  // -------------------------------------------------------------------------

  /** Basılı işaretçiler: tek dokunuş ile sürükleme ve iki parmak hareketi ayrılır. @type {Map<number, { x: number, y: number, cok: boolean }>} */
  const basili = new Map();

  function uzerindeTemizle() {
    if (gorunum.uzerindeYap([])) tuval.style.cursor = '';
    balon.hidden = true;
  }

  /**
   * @param {number} x Pencereye göre konum
   * @param {number} y
   * @param {number} tolerans Boşa denk gelen dokunuşta çevrede aranacak yarıçap (piksel)
   */
  function tikla(x, y, tolerans) {
    const r = tuval.getBoundingClientRect();
    const ag = gorunum.isinlaYakin(x - r.left, y - r.top, tolerans);
    if (kip === 'quiz') {
      if (ag) quiz.tikla(ag);
      return;
    }
    const kayit = ag ? dizin.agdan.get(ag) : undefined;
    if (!kayit) {
      secimiKaldir();
      return;
    }
    sec(kayit.yapi, kayit.taraf === 'tek' ? null : kayit.taraf);
  }

  function ilkIpucuKapat() {
    if (ilkIpucu.hidden) return;
    ilkIpucu.hidden = true;
    depoYaz('ipucuGoruldu', true);
  }

  tuval.addEventListener('pointerdown', (e) => {
    const cok = basili.size > 0;
    if (cok) for (const b of basili.values()) b.cok = true;
    basili.set(e.pointerId, { x: e.clientX, y: e.clientY, cok });
    balon.hidden = true;
    ilkIpucuKapat();
  });
  tuval.addEventListener('pointerup', (e) => {
    const b = basili.get(e.pointerId);
    basili.delete(e.pointerId);
    if (!b || b.cok || e.button !== 0) return;
    const fare = e.pointerType === 'mouse';
    if (Math.hypot(e.clientX - b.x, e.clientY - b.y) <= (fare ? 5 : 10)) tikla(e.clientX, e.clientY, fare ? 3 : 12);
  });
  tuval.addEventListener('pointercancel', (e) => basili.delete(e.pointerId));

  /** @type {{ x: number, y: number } | null} */
  let bekleyen = null;
  let kareIstendi = false;

  function uzerindeIsle() {
    kareIstendi = false;
    const h = bekleyen;
    if (!h) return;
    const quizde = kip === 'quiz';
    if (quizde && !quiz.cevapBekliyor()) {
      uzerindeTemizle();
      return;
    }
    const r = tuval.getBoundingClientRect();
    const ag = gorunum.isinla(h.x - r.left, h.y - r.top);
    const kayit = ag ? dizin.agdan.get(ag) : undefined;
    if (!kayit) {
      uzerindeTemizle();
      return;
    }
    gorunum.uzerindeYap(yapiAglari(kayit.yapi, kayit.taraf));
    tuval.style.cursor = 'pointer';
    if (quizde) {
      balon.hidden = true; // quizde ad gösterilmez
      return;
    }
    const ad = yapiAdi(kayit.yapi, terimDili);
    balon.textContent = kayit.taraf === 'tek' ? ad : `${ad} · ${t(`taraf.${kayit.taraf}`)}`;
    balon.lang = kayit.yapi.ad[terimDili] ? terimDili : 'la';
    balon.hidden = false;
    const k = atlas.getBoundingClientRect();
    const x = Math.min(h.x - k.left + 14, k.width - balon.offsetWidth - 6);
    const y = Math.min(h.y - k.top + 18, k.height - balon.offsetHeight - 6);
    balon.style.transform = `translate(${Math.max(6, x)}px, ${Math.max(6, y)}px)`;
  }

  tuval.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (e.buttons !== 0) {
      balon.hidden = true;
      return;
    }
    bekleyen = { x: e.clientX, y: e.clientY };
    if (!kareIstendi) {
      kareIstendi = true;
      requestAnimationFrame(uzerindeIsle);
    }
  });
  tuval.addEventListener('pointerleave', () => {
    bekleyen = null;
    uzerindeTemizle();
  });

  document.addEventListener('keydown', (e) => {
    const hedef = /** @type {HTMLElement} */ (e.target);
    const yaziyor = hedef.tagName === 'INPUT' || hedef.tagName === 'TEXTAREA' || hedef.isContentEditable;
    if (e.key === 'Escape') {
      if (!menu.hidden) menuAc(false);
      else if (kip === 'gezinti' && !yaziyor) secimiKaldir();
    } else if (e.key === '/' && !yaziyor && !aramaKutusu.disabled && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      aramaKutusu.focus();
    }
  });

  // -------------------------------------------------------------------------
  // Model
  // -------------------------------------------------------------------------

  /**
   * @param {string} hangiDuzey
   * @param {(oran: number | null) => void} ilerleme
   */
  const modelYukle = (hangiDuzey, ilerleme) =>
    modelleriYukle(MODELLER.map((ad) => surumlu(varlikAdresi(AYAR.modelTabani, modelDosyaAdi(ad, hangiDuzey)))), ilerleme);

  /**
   * Ayrıntı düzeyini değiştirir; seçim, gizleme ve quiz durumu korunur.
   * @param {string} yeni
   */
  async function duzeyDegistir(yeni) {
    if (modelYukleniyor || yeni === duzey) return;
    modelYukleniyor = true;
    bildirim.hidden = false;
    bildirim.textContent = t('yukleme.model');
    try {
      const m = await modelYukle(yeni, (oran) => {
        bildirim.textContent = oran === null ? t('yukleme.model') : `${t('yukleme.model')} · %${Math.round(oran * 100)}`;
      });
      gorunum.modelBagla(m.kok, m.aglar);
      duzey = yeni;
      bildirim.hidden = true;
    } catch (hata) {
      console.error(hata);
      bildirim.textContent = t('yukleme.modelHata');
      setTimeout(() => {
        bildirim.hidden = true;
      }, 4000);
    } finally {
      modelYukleniyor = false;
    }
  }

  yuklemeGoster(t('yukleme.model'), 0);
  const model = await modelYukle(duzey, yuklemeOran);
  gorunum.secilebilir = new Set(dizin.agdan.keys());
  gorunum.modelBagla(model.kok, model.aglar);
  sahne.ondenBak(gorunum.kutu(), 0);

  for (const [d, dugme] of dilDugmeleri) dugme.setAttribute('aria-pressed', String(d === terimDili));
  aramaDurumu();
  araclariGuncelle();
  yonlendir();
  yukleme.hidden = true;

  if (dizin.secilebilir.length && !depoOku('ipucuGoruldu', false)) {
    const dokunmatik = window.matchMedia?.('(pointer: coarse)').matches === true;
    ilkIpucu.textContent = t(dokunmatik ? 'ipucu.dokunma' : 'ipucu.fare');
    ilkIpucu.hidden = kip !== 'gezinti' || secim !== null;
  }
}

basla().catch((hata) => {
  console.error(hata);
  yuklemeHata(t('yukleme.hata'));
});
