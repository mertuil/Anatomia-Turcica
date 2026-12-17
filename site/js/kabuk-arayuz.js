// @ts-check
// Sayfanın kabuğu (8. faz, ön yüz; belgeler/KARARLAR.md, 296 ve 298): üst çubuk, gezinme ve Diğer
// menüsü. Üst çubukta solda ad (ana ekrana döner), ortada 3B ve kesit görünümü seçicisi, sağda
// görünüm (açık, koyu) ve dil düğmeleri durur. Gezinme (Keşfet, Görüntüleme, Quiz, Diğer) geniş
// ekranda üst çubuğun sağında, dar ekranda ve dokunmatik tablette altta durur; ikisi de burada
// kurulur, hangisinin görüneceğini stil dosyası seçer (css/ana.css, "dar düzen"). Diğer menüsü
// geniş ekranda gezinmenin altına açılır, dar ekranda alttan açılan kısa bir listedir.
//
// Durumu ana modül tutar; kabuk olay bildirir ve ciz() ile yeniden çizilir.
import { doldur, el, simge } from './dom.js';

/**
 * @typedef {import('./dil.js').ArayuzDili} ArayuzDili
 * @typedef {'gezinti' | 'quiz' | 'kaynaklar' | 'hakkinda' | 'goruntu' | 'levha' | 'hesap'} Kip
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 * @typedef {'kesfet' | 'goruntu' | 'quiz' | 'diger'} Bolum
 */

/** Kipin gezinmede hangi bölüme düştüğü. @param {Kip} kip @returns {Bolum} */
export function kipBolumu(kip) {
  if (kip === 'gezinti') return 'kesfet';
  if (kip === 'goruntu' || kip === 'quiz') return kip;
  return 'diger';
}

/**
 * @param {{
 *   ust: HTMLElement, alt: HTMLElement, diger: HTMLElement, t: Ceviri, arayuzDili: ArayuzDili,
 *   diller: { dil: ArayuzDili, ad: string }[],
 *   tema: () => 'acik' | 'koyu',
 *   hataBagi: () => { adres: string, hedef: Record<string, string | null> } | null,
 *   kurGoster: () => boolean,
 *   hesapEtkin?: () => boolean,
 *   olay: {
 *     kesfet: () => void, gorunum: (kesit: boolean) => void, tema: () => void, dil: (dil: ArayuzDili) => void,
 *     voksel: () => void, kur: () => void,
 *   }
 * }} g
 *   diller: dil düğmesinin seçenekleri, her biri kendi dilinde adıyla; hataBagi: "Hata bildir"
 *   bağlantısının o anki adresi ve açılacağı yer (hata-bildir.js, hataBagHedefi); kurGoster: Diğer
 *   menüsünde "Ana ekrana ekle" gösterilsin mi (sayfa uygulama olarak açık değilse)
 */
export function kabukKur(g) {
  const { t } = g;
  /** @type {{ kip: Kip, kesit: boolean }} */
  let durum = { kip: 'gezinti', kesit: false };

  // ---- Üst çubuk -------------------------------------------------------------------------

  /** @param {boolean} kesit @param {string} uzun @param {string} kisa */
  const gorunumDugmesi = (kesit, uzun, kisa) => el(
    'button',
    { type: 'button', id: kesit ? 'gorunumKesit' : 'gorunumUc', 'aria-pressed': 'false', onclick: () => g.olay.gorunum(kesit) },
    el('span', { sinif: 'uzun' }, uzun),
    el('span', { sinif: 'kisa', 'aria-hidden': 'true' }, kisa),
  );
  const ucDugme = gorunumDugmesi(false, t('gorunum.uc'), t('gorunum.ucKisa'));
  const kesitDugme = gorunumDugmesi(true, t('gorunum.kesit'), t('gorunum.kesitKisa'));
  const secici = el('div', { sinif: 'gorunumSecici', role: 'group', 'aria-label': t('gorunum.secici') }, ucDugme, kesitDugme);

  const ustGezinme = el('nav', { sinif: 'ustGezinme', 'aria-label': t('gezinme') });
  const altGezinme = g.alt;
  altGezinme.setAttribute('aria-label', t('gezinme'));

  const temaDugme = el('button', { type: 'button', sinif: 'yuvarlak', id: 'temaDugme', onclick: () => g.olay.tema() }, simge('tema'));
  // Üst çubukta "Hakkında" (307): yuvarlak bir bilgi düğmesi.
  const hakkindaBag = el('a', { sinif: 'yuvarlak hakkindaBag', id: 'hakkindaBag', href: '#/hakkinda', title: t('menu.hakkinda'), 'aria-label': t('menu.hakkinda') }, simge('bilgi'));
  const hesapBag = el('a', { sinif: 'yuvarlak hesapBag', id: 'hesapBag', href: '#/hesap', title: t('menu.hesap'), 'aria-label': t('menu.hesap') }, simge('hesap'));

  const dilMenu = el('ul', { sinif: 'dilMenu', id: 'dilMenu', hidden: true });
  const dilDugme = el(
    'button',
    {
      type: 'button', sinif: 'yuvarlak dilDugme', id: 'dilDugme', 'aria-label': t('dil'), title: t('dil'),
      'aria-haspopup': 'true', 'aria-expanded': 'false', 'aria-controls': 'dilMenu',
      onclick: () => dilMenuAc(Boolean(dilMenu.hidden)),
    },
    g.arayuzDili.toUpperCase(),
  );
  for (const { dil, ad } of g.diller) {
    dilMenu.append(el('li', {}, el('button', { type: 'button', lang: dil, 'aria-current': dil === g.arayuzDili ? 'true' : null, onclick: () => { dilMenuAc(false); g.olay.dil(dil); } }, ad)));
  }

  doldur(
    g.ust,
    el('a', { sinif: 'marka', href: '#/', title: t('ad'), onclick: (/** @type {MouseEvent} */ e) => kesfeteDon(e) }, el('img', { src: 'gorsel/simge.svg', alt: '', width: '28', height: '28' }), el('span', { sinif: 'markaAd' }, t('ad'))),
    secici,
    el('div', { sinif: 'ustSag' }, ustGezinme, hakkindaBag, hesapBag, temaDugme, el('div', { sinif: 'dilKabi' }, dilDugme, dilMenu)),
  );

  /** Keşfet ekranındayken ad ve "Keşfet" sayfayı değiştirmez (seçim ve sahne kalır). @param {MouseEvent} e */
  function kesfeteDon(e) {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    menuAc(false);
    g.olay.kesfet();
  }

  /** @param {boolean} ac */
  function dilMenuAc(ac) {
    dilMenu.hidden = !ac;
    dilDugme.setAttribute('aria-expanded', String(ac));
  }

  // ---- Gezinme ---------------------------------------------------------------------------

  /** @type {Record<Bolum, Parameters<typeof simge>[0]>} */
  const SIMGE = { kesfet: 'kesfet', goruntu: 'goruntu', quiz: 'quiz', diger: 'diger' };
  /** @type {Record<Exclude<Bolum, 'diger'>, string>} */
  const ADRES = { kesfet: '#/', goruntu: '#/goruntu', quiz: '#/quiz' };
  /** @type {Record<Exclude<Bolum, 'diger'>, string>} */
  const AD = { kesfet: t('gezinme.kesfet'), goruntu: t('gezinme.goruntu'), quiz: t('gezinme.quiz') };

  /** @param {boolean} altta */
  function gezinmeOgeleri(altta) {
    const etkin = kipBolumu(durum.kip);
    /** @type {HTMLElement[]} */
    const ogeler = [];
    for (const bolum of /** @type {Exclude<Bolum, 'diger'>[]} */ (['kesfet', 'goruntu', 'quiz'])) {
      ogeler.push(el(
        'a',
        {
          href: ADRES[bolum], id: `${altta ? 'alt' : 'ust'}-${bolum}`, 'aria-current': etkin === bolum ? 'page' : null,
          onclick: bolum === 'kesfet' ? (/** @type {MouseEvent} */ e) => kesfeteDon(e) : () => menuAc(false),
        },
        altta ? simge(SIMGE[bolum]) : null,
        el('span', {}, AD[bolum]),
      ));
    }
    ogeler.push(el(
      'button',
      {
        type: 'button', id: `${altta ? 'alt' : 'ust'}-diger`, sinif: 'digerDugme', 'aria-haspopup': 'true', 'aria-controls': 'digerMenu',
        'aria-expanded': String(!g.diger.hidden), 'aria-current': etkin === 'diger' ? 'page' : null,
        onclick: () => menuAc(Boolean(g.diger.hidden)),
      },
      altta ? simge(SIMGE.diger) : null,
      el('span', {}, t('gezinme.diger')),
    ));
    return ogeler;
  }

  // ---- Diğer menüsü ----------------------------------------------------------------------

  /**
   * @param {Parameters<typeof simge>[0]} simgeAdi @param {string} ad @param {string} aciklama
   * @param {Record<string, string | null | ((e: any) => void)>} ozellik
   * @param {boolean} [secili]
   */
  const satir = (simgeAdi, ad, aciklama, ozellik, secili = false) => el(
    'li',
    {},
    el(
      ozellik.href ? 'a' : 'button',
      { ...(ozellik.href ? {} : { type: 'button' }), ...ozellik, 'aria-current': secili ? 'page' : null },
      el('span', { sinif: 'digerSimge' }, simge(simgeAdi)),
      el('span', { sinif: 'digerMetin' }, el('strong', {}, ad), el('span', {}, aciklama)),
    ),
  );

  /** Dar ekranda üst çubukta bilgi düğmesine yer yoktur; "Hakkında" orada menüde durur (CSS gizler). */
  function hakkindaSatiri() {
    const li = satir('bilgi', t('menu.hakkinda'), t('diger.hakkindaAciklama'), { href: '#/hakkinda', id: 'diger-hakkinda' }, durum.kip === 'hakkinda');
    li.classList.add('hakkindaSatiri');
    return li;
  }

  function digerCiz() {
    const hata = g.hataBagi();
    doldur(
      g.diger,
      el(
        'ul',
        {},
        satir('levha', t('diger.levha'), t('diger.levhaAciklama'), { href: '#/levha', id: 'diger-levha' }, durum.kip === 'levha'),
        satir('voksel', t('diger.voksel'), t('diger.vokselAciklama'), { id: 'diger-voksel', onclick: () => { menuAc(false); g.olay.voksel(); } }),
        satir('bilgi', t('menu.kaynaklar'), t('diger.kaynaklarAciklama'), { href: '#/kaynaklar', id: 'diger-kaynaklar' }, durum.kip === 'kaynaklar'),
        hakkindaSatiri(),
        satir('hesap', t('menu.hesap'), t('diger.hesapAciklama'), { href: '#/hesap', id: 'diger-hesap' }, durum.kip === 'hesap'),
        g.kurGoster() ? satir('arti', t('diger.kur'), t('diger.kurAciklama'), { id: 'diger-kur', onclick: () => { menuAc(false); g.olay.kur(); } }) : null,
        hata ? satir('hata', t('hata.bildir'), t('diger.hataAciklama'), { href: hata.adres, ...hata.hedef, id: 'diger-hata', title: t('hata.ipucu') }) : null,
      ),
    );
  }

  /** @param {boolean} ac */
  function menuAc(ac) {
    if (ac) digerCiz();
    g.diger.hidden = !ac;
    for (const d of document.querySelectorAll('.digerDugme')) d.setAttribute('aria-expanded', String(ac));
  }

  g.diger.addEventListener('click', (e) => {
    if (/** @type {HTMLElement} */ (e.target).closest('a')) menuAc(false);
  });
  document.addEventListener('pointerdown', (e) => {
    const hedef = /** @type {HTMLElement} */ (e.target);
    if (!g.diger.hidden && !g.diger.contains(hedef) && !hedef.closest('.digerDugme')) menuAc(false);
    if (!dilMenu.hidden && !dilMenu.contains(hedef) && !dilDugme.contains(hedef)) dilMenuAc(false);
  });

  // ---- Çizim -----------------------------------------------------------------------------

  function ciz() {
    const kesfette = durum.kip === 'gezinti';
    secici.hidden = !kesfette;
    ucDugme.setAttribute('aria-pressed', String(kesfette && !durum.kesit));
    kesitDugme.setAttribute('aria-pressed', String(kesfette && durum.kesit));
    doldur(ustGezinme, ...gezinmeOgeleri(false));
    doldur(altGezinme, ...gezinmeOgeleri(true));
    const koyu = g.tema() === 'koyu';
    const temaAdi = t(koyu ? 'menu.acik' : 'menu.koyu');
    temaDugme.title = temaAdi;
    temaDugme.setAttribute('aria-label', temaAdi);
    hesapBag.classList.toggle('etkin', Boolean(g.hesapEtkin?.()));
    hesapBag.setAttribute('aria-current', durum.kip === 'hesap' ? 'page' : 'false');
  }

  return {
    /** @param {{ kip: Kip, kesit: boolean }} yeni */
    ciz(yeni) {
      durum = yeni;
      ciz();
    },
    /** Açık menüleri kapatır; bir menü kapandıysa true döner (Esc için). */
    kapat() {
      const acikti = !g.diger.hidden || !dilMenu.hidden;
      menuAc(false);
      dilMenuAc(false);
      return acikti;
    },
  };
}
