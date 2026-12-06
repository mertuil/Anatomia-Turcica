// @ts-check
// Sayfanın başlangıç modülü: ayarları ve dili okur, veriyi ve modelleri yükler,
// arayüz parçalarını (üst çubuk, sahne, katman paneli, kart, quiz, kaynaklar)
// birbirine bağlar. Sahne sistem başına bir model dosyasından oluşur; ilk açılışta
// yalnız AYAR.ilkModeller yüklenir, öbürleri kullanıcı istediğinde gelir.
import { AYAR, modelDosyaAdi, varlikAdresi } from './ayar.js';
import { ara, aramaDizini } from './arama.js';
import { aramaKur } from './arama-arayuz.js';
import { depoOku, depoYaz } from './depo.js';
import { arayuzDiliOku, boyutYaz, ceviriOlustur } from './dil.js';
import { bul, doldur, el, simge } from './dom.js';
import { Gorunum } from './gorunum.js';
import { kartOlustur } from './kart.js';
import {
  agKatmanlari, altAyarla, gerekenModeller, ilkDurum, kapaliAglar, katmanlariKur, modelBoyutu, modelsizKapat, opaklikAyarla, sistemAyarla,
} from './katman.js';
import { katmanPaneliKur } from './katman-arayuz.js';
import { kaynaklarSayfasi } from './kaynaklar.js';
import { modelYukle } from './model.js';
import { QuizArayuz } from './quiz-arayuz.js';
import { Sahne } from './sahne.js';
import { TERIM_DILLERI, dizinKur, kapsananAglar, kapsananYapilar, quizAdaylari, veriYukle, yapiAdi, yapiAglari } from './veri.js';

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
const katmanKabi = bul('katmanPaneli');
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
  katmanKabi.setAttribute('aria-label', t('katman.baslik'));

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
  /** Yeni yüklenen modellerin ayrıntı düzeyi. @type {string} */
  let duzey = AYAR.ilkDuzey;
  /** Süren model yüklemelerinin sayısı (ayrıntı düzeyi düğmesi bu sırada kapalıdır). */
  let yuklemeSayisi = 0;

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
    if (!katmanKabi.hidden) {
      // Katman paneli dar ekranda alttan açılır (kartın üstünü örter), geniş ekranda solda durur.
      const p = katmanKabi.getBoundingClientRect();
      if (p.width >= k.width * 0.9) pay.alt = Math.max(pay.alt, k.bottom - p.top);
      else pay.sol = Math.max(0, p.right - k.left);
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
  const { temel, yapilar } = await veriYukle({ yapilar: veriAdresi('yapilar.json'), adlar: veriAdresi('adlar.json'), kartlar: veriAdresi('kartlar.json') });
  const dizin = dizinKur(yapilar, taslak);
  const aramaVerisi = aramaDizini(dizin.gorunur);
  const quizDisi = new Set(AYAR.quizDisi);

  // Katmanlar: sistemler ve alt katmanları. Adı yayınlanmayan yapıların ağları da
  // katmanındadır (bağlam olarak çizilir), bu yüzden yapı dosyasının ham kayıtlarından kurulur.
  const katmanlar = katmanlariKur(temel);
  const agKatmani = agKatmanlari(katmanlar);
  let katmanDurumu = ilkDurum(katmanlar, AYAR.ilkModeller);
  /**
   * Katmanı kapalıyken tek tek sahneye eklenmiş ağlar (aramadan, adresten ya da karttaki
   * bağlantıdan seçilen yapı). Katmanı açılıp kapatılınca listeden düşer.
   * @type {Set<string>}
   */
  let ekli = new Set();
  gorunum.secilebilir = new Set(dizin.agdan.keys());
  gorunum.agSistemi = new Map([...agKatmani].map(([ag, k]) => [ag, k.sistem]));
  gorunum.kapaliYap(kapaliAglar(katmanlar, katmanDurumu, ekli));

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
    // Ayrıntılı düzeye geçilirse indirilecek boyut: yüklü modellerin ayrıntılı dosyaları
    const ayrintiliBoyut = modelBoyutu([...gorunum.modeller.keys()].filter((ad) => modelDuzeyi.get(ad) !== 'ayrintili'), AYAR.modelBoyutu, 'ayrintili');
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
        { type: 'button', disabled: yuklemeSayisi > 0, onclick: () => { menuAc(false); duzeyDegistir(duzey === 'hafif' ? 'ayrintili' : 'hafif'); } },
        simge('ayrinti'),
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
  const dugmeKatman = aracDugmesi('katman', t('katman.baslik'), () => katmanPaneliAc(!katmanPaneli.acik()));
  dugmeKatman.id = 'katmanDugme';
  dugmeKatman.setAttribute('aria-controls', 'katmanPaneli');
  dugmeKatman.setAttribute('aria-expanded', 'false');
  const dugmeOn = aracDugmesi('on', t('arac.onGorunum'), () => sahne.ondenBak(gorunum.kutu(gorunum.gorunenler())));
  const dugmeTumu = /** @type {HTMLButtonElement} */ (aracDugmesi('goster', t('arac.tumu'), () => { gorunum.tumunuGoster(); gorunurlukDegisti(); }));
  const dugmeGeri = /** @type {HTMLButtonElement} */ (aracDugmesi('geri', t('arac.geriAl'), () => { gorunum.geriAl(); gorunurlukDegisti(); }));
  doldur(araclar, dugmeKatman, dugmeOn, dugmeTumu, dugmeGeri);

  function araclariGuncelle() {
    const quizde = kip === 'quiz';
    dugmeKatman.hidden = quizde;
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
  // Modeller: sırayla yüklenir (aynı anda tek indirme)
  // -------------------------------------------------------------------------

  /** Yüklü modellerin ayrıntı düzeyi. @type {Map<string, string>} */
  const modelDuzeyi = new Map();
  /** Yüklenmekte olan modeller. @type {Map<string, Promise<void>>} */
  const bekleyenModeller = new Map();
  /** @type {Promise<unknown>} */
  let sira = Promise.resolve();
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  let bildirimSayaci;

  /**
   * İşi sıraya koyar; öncekiler bitince çalışır (biri başarısız olsa da).
   * @template T
   * @param {() => Promise<T>} is
   * @returns {Promise<T>}
   */
  function siraya(is) {
    const sonuc = sira.then(is, is);
    sira = sonuc.catch(() => {});
    return sonuc;
  }

  /** @param {string} ad @param {string} hangiDuzey */
  const modelAdresi = (ad, hangiDuzey) => surumlu(varlikAdresi(AYAR.modelTabani, modelDosyaAdi(ad, hangiDuzey)));

  /**
   * Sahnenin üstündeki kısa bildirim. sure verilirse o kadar sonra kendiliğinden kapanır.
   * @param {string | null} metin null ise bildirim kapanır
   * @param {number} [sure] Milisaniye
   */
  function bildir(metin, sure = 0) {
    clearTimeout(bildirimSayaci);
    bildirim.hidden = metin === null;
    bildirim.textContent = metin ?? '';
    if (metin !== null && sure > 0) bildirimSayaci = setTimeout(() => { bildirim.hidden = true; }, sure);
  }

  /** İndirme ilerlemesini bildirir. @param {number} alinan @param {number} beklenen Bayt */
  function ilerlemeBildir(alinan, beklenen) {
    bildir(beklenen > 0 ? `${t('yukleme.model')} · %${Math.min(100, Math.round((alinan / beklenen) * 100))}` : t('yukleme.model'));
  }

  /** @param {number} fark */
  function yuklemeSay(fark) {
    yuklemeSayisi += fark;
    if (!menu.hidden) menuCiz();
  }

  /**
   * Model dosyasını (yüklü değilse) yükler ve sahneye ekler.
   * @param {string} ad
   * @returns {Promise<void>}
   */
  function modelGetir(ad) {
    if (gorunum.modelVar(ad)) return Promise.resolve();
    let bekleyen = bekleyenModeller.get(ad);
    if (!bekleyen) {
      yuklemeSay(1);
      bekleyen = siraya(async () => {
        const hedef = duzey;
        const beklenen = modelBoyutu([ad], AYAR.modelBoyutu, hedef);
        ilerlemeBildir(0, beklenen);
        const m = await modelYukle(modelAdresi(ad, hedef), (alinan) => ilerlemeBildir(alinan, beklenen));
        gorunum.modelEkle(ad, m.kok, m.aglar);
        modelDuzeyi.set(ad, hedef);
      }).finally(() => {
        bekleyenModeller.delete(ad);
        yuklemeSay(-1);
      });
      bekleyenModeller.set(ad, bekleyen);
    }
    return bekleyen;
  }

  /**
   * Birkaç model dosyasını getirir. Yüklenemeyen olursa bildirir ve hatayı yeniden atar.
   * @param {string[]} adlar
   */
  async function modelleriGetir(adlar) {
    try {
      await Promise.all(adlar.map(modelGetir));
      if (!bekleyenModeller.size) bildir(null);
    } catch (hata) {
      console.error(hata);
      bildir(t('yukleme.modelHata'), 4000);
      throw hata;
    }
  }

  /**
   * Ayrıntı düzeyini değiştirir; seçim, gizleme, katman ve quiz durumu korunur.
   * Modeller tek tek değiştirilir (iki düzey aynı anda bellekte yalnız bir model için durur).
   * @param {string} yeni
   */
  async function duzeyDegistir(yeni) {
    if (yuklemeSayisi > 0 || yeni === duzey) return;
    yuklemeSay(1);
    try {
      await siraya(async () => {
        const degisecek = [...gorunum.modeller.keys()].filter((ad) => modelDuzeyi.get(ad) !== yeni);
        const toplam = modelBoyutu(degisecek, AYAR.modelBoyutu, yeni);
        let onceki = 0;
        ilerlemeBildir(0, toplam);
        for (const ad of degisecek) {
          const m = await modelYukle(modelAdresi(ad, yeni), (alinan) => ilerlemeBildir(onceki + alinan, toplam));
          gorunum.modelEkle(ad, m.kok, m.aglar);
          modelDuzeyi.set(ad, yeni);
          onceki += modelBoyutu([ad], AYAR.modelBoyutu, yeni);
        }
        duzey = yeni;
      });
      bildir(null);
    } catch (hata) {
      console.error(hata);
      bildir(t('yukleme.modelHata'), 4000);
    } finally {
      yuklemeSay(-1);
    }
  }

  // -------------------------------------------------------------------------
  // Katmanlar
  // -------------------------------------------------------------------------

  /** Ağın katmanı açık mı (katmanı bilinmeyen ağ açık sayılır). @param {string} ag */
  function katmanAcik(ag) {
    const k = agKatmani.get(ag);
    return !k || (katmanDurumu.acik.has(k.sistem) && !katmanDurumu.altKapali.has(k.alt));
  }

  /** Katman durumunu sahneye ve panele yansıtır. */
  function katmanUygula() {
    const kapali = kapaliAglar(katmanlar, katmanDurumu, ekli);
    gorunum.kapaliYap(kapali);
    // Seçili yapının hiçbir ağı çizilmiyorsa (katmanı kapatıldı) seçim kalkar.
    if (secim && kip === 'gezinti') {
      const aglar = kapsananAglar(secim.yapi, dizin.cocuklar, secim.taraf);
      if (aglar.length && aglar.every((a) => kapali.has(a))) secimiKaldir();
    }
    katmanPaneli.ciz();
    araclariGuncelle();
  }

  /** Açık katmanların gerektirdiği, henüz yüklenmemiş modelleri getirir; gelmezse o katmanları kapatır. */
  async function katmanModelleriniGetir() {
    const eksik = gerekenModeller(katmanlar, katmanDurumu).filter((m) => !gorunum.modelVar(m));
    if (!eksik.length) return;
    try {
      await modelleriGetir(eksik);
    } catch {
      katmanDurumu = modelsizKapat(katmanlar, katmanDurumu, new Set(eksik.filter((m) => !gorunum.modelVar(m))));
    }
    katmanUygula();
    if (kip === 'quiz') quiz.baslat(); // sahne değişti: adaylar yeniden belirlenir
    else if (secim) panelCiz();
  }

  /** Tek tek eklenmiş ağlardan, verilen koşula uyanları listeden çıkarır. @param {(k: { sistem: string, alt: string }) => boolean} kosul */
  function ekliBirak(kosul) {
    ekli = new Set([...ekli].filter((ag) => {
      const k = agKatmani.get(ag);
      return !k || !kosul(k);
    }));
  }

  /** @param {string} sistem @param {boolean} acik */
  function sistemDegistir(sistem, acik) {
    katmanDurumu = sistemAyarla(katmanDurumu, sistem, acik, katmanlar);
    ekliBirak((k) => k.sistem === sistem);
    katmanUygula();
    katmanModelleriniGetir();
  }

  /** @param {string} alt @param {boolean} acik */
  function altDegistir(alt, acik) {
    katmanDurumu = altAyarla(katmanlar, katmanDurumu, alt, acik);
    ekliBirak((k) => k.alt === alt);
    katmanUygula();
    katmanModelleriniGetir();
  }

  /**
   * Verilen ağları sahnede görünür kılar: katmanı kapalı olanlar tek tek eklenir,
   * gizlenmiş olanlar gösterilir. Aramadan seçilen yapı böyle sahneye gelir.
   * @param {string[]} aglar
   */
  function gorunurYap(aglar) {
    const eklenecek = aglar.filter((a) => !katmanAcik(a) && !ekli.has(a));
    if (eklenecek.length) {
      ekli = new Set([...ekli, ...eklenecek]);
      katmanUygula();
    }
    if (gorunum.gizli.size) {
      gorunum.goster(aglar);
      araclariGuncelle();
    }
  }

  const katmanPaneli = katmanPaneliKur({
    kap: katmanKabi,
    t,
    arayuzDili,
    katmanlar,
    durum: () => katmanDurumu,
    indirilecek: (modeller) => modelBoyutu(modeller.filter((m) => !gorunum.modelVar(m)), AYAR.modelBoyutu, duzey),
    ekliSayisi: () => new Set([...ekli].map((ag) => dizin.agdan.get(ag)?.yapi.id ?? ag)).size,
    olay: {
      sistem: sistemDegistir,
      alt: altDegistir,
      opaklik: (sistem, deger) => {
        katmanDurumu = opaklikAyarla(katmanDurumu, sistem, deger);
        gorunum.opaklikYap(katmanDurumu.opaklik);
      },
      ekliKaldir: () => {
        ekli = new Set();
        katmanUygula();
      },
      kapat: () => {
        katmanPaneliAc(false);
        dugmeKatman.focus({ preventScroll: true });
      },
    },
  });

  /** @param {boolean} ac */
  function katmanPaneliAc(ac) {
    katmanPaneli.ac(ac);
    dugmeKatman.setAttribute('aria-expanded', String(ac));
  }

  // -------------------------------------------------------------------------
  // Seçim ve kart
  // -------------------------------------------------------------------------

  /** Seçili kaydın yüklü modellerdeki ağları (başlıkta üyelerinin, bölümlü yapıda bölümlerinin ağları). */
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
   * Yapıyı seçer. odakla: yapı model üzerinde tıklanarak değil, aramadan, adresten ya da
   * karttaki bağlantıdan seçildi; o zaman yapı sahnede değilse sahneye eklenir (katmanı
   * kapalıysa tek başına, modeli yüklü değilse model indirilerek) ve kamera ona gider.
   * @param {Yapi} yapi
   * @param {'sag' | 'sol' | null} taraf
   * @param {{ odakla?: boolean }} [secenek]
   */
  function sec(yapi, taraf, { odakla = false } = {}) {
    const yeni = { yapi, taraf: yapi.taraf === 'cift' ? taraf : null };
    secim = yeni;
    const hepsi = kapsananAglar(yapi, dizin.cocuklar, yeni.taraf);
    if (odakla) gorunurYap(hepsi);
    gorunum.seciliYap(hepsi);
    panelCiz();
    ilkIpucu.hidden = true; // kart açıldı; ipucu altında kalmasın (görüldü sayılmaz, bir sonraki açılışta yine çıkar)
    adresYaz();
    const aglar = secimAglari();
    if (aglar.length) {
      if (odakla) sahne.sigdir(gorunum.kutu(aglar), { pay: 1.9 });
      else sahne.gorunurKil(gorunum.kutu(aglar)); // tıklanan yapı açılan kartın altında kalmasın
    }
    if (!odakla) return;
    const eksik = [...new Set(kapsananYapilar(yapi, dizin.cocuklar).map((y) => y.model?.dosya ?? ''))].filter((m) => m && !gorunum.modelVar(m));
    if (!eksik.length) return;
    modelleriGetir(eksik).then(
      () => {
        if (secim !== yeni || kip !== 'gezinti') return;
        panelCiz();
        const gelen = secimAglari();
        if (gelen.length) sahne.sigdir(gorunum.kutu(gelen), { pay: 1.9 });
      },
      () => {}, // hata bildirildi; kart açık kalır
    );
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
    adaylar: () => quizAdaylari(dizin.gorunur, dizin.cocuklar, gorunum.erisilebilirler(), quizDisi),
    kapsanan: (yapi) => kapsananAglar(yapi, dizin.cocuklar),
    gizliVar: () => gorunum.gizli.size > 0,
    tumunuGoster: () => {
      gorunum.gorunurluguSifirla();
      araclariGuncelle();
    },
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
      // Quiz sahnede o an duran yapılardan sorar; katmanlar ve gizlenenler olduğu gibi kalır.
      secim = null;
      gorunum.seciliYap([]);
      katmanPaneliAc(false);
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

  // Klavye: Esc kapatır, "/" aramaya gider, "K" katman panelini açıp kapatır,
  // rakamlar sistemleri paneldeki sırayla açıp kapatır (1-9, onuncu sistem 0).
  document.addEventListener('keydown', (e) => {
    const hedef = /** @type {HTMLElement} */ (e.target);
    const kutuTuru = hedef.tagName === 'INPUT' ? /** @type {HTMLInputElement} */ (hedef).type : '';
    const yaziyor = (hedef.tagName === 'INPUT' && !['checkbox', 'range', 'radio', 'button'].includes(kutuTuru)) || hedef.tagName === 'TEXTAREA' || hedef.isContentEditable;
    const degistirici = e.ctrlKey || e.metaKey || e.altKey;
    if (e.key === 'Escape') {
      if (!menu.hidden) menuAc(false);
      else if (katmanPaneli.acik() && (katmanKabi.contains(hedef) || !secim)) {
        katmanPaneliAc(false);
        if (katmanKabi.contains(hedef) || hedef === document.body) dugmeKatman.focus({ preventScroll: true });
      } else if (kip === 'gezinti' && !yaziyor) secimiKaldir();
    } else if (yaziyor || degistirici) {
      // yazı yazılırken ve tarayıcı kısayollarında karışılmaz
    } else if (e.key === '/' && !aramaKutusu.disabled) {
      e.preventDefault();
      aramaKutusu.focus();
    } else if (kip === 'gezinti' && (e.key === 'k' || e.key === 'K')) {
      katmanPaneliAc(!katmanPaneli.acik());
    } else if (kip === 'gezinti' && /^[0-9]$/.test(e.key)) {
      const katman = katmanlar[e.key === '0' ? 9 : Number(e.key) - 1];
      if (katman) sistemDegistir(katman.sistem, !katmanDurumu.acik.has(katman.sistem));
    }
  });

  // -------------------------------------------------------------------------
  // Açılış: ilk modeller
  // -------------------------------------------------------------------------

  yuklemeGoster(t('yukleme.model'), 0);
  {
    const ilkler = [...AYAR.ilkModeller];
    const toplam = modelBoyutu(ilkler, AYAR.modelBoyutu, duzey);
    let onceki = 0;
    for (const ad of ilkler) {
      const m = await modelYukle(modelAdresi(ad, duzey), (alinan) => yuklemeOran(toplam > 0 ? (onceki + alinan) / toplam : null));
      gorunum.modelEkle(ad, m.kok, m.aglar);
      modelDuzeyi.set(ad, duzey);
      onceki += modelBoyutu([ad], AYAR.modelBoyutu, duzey);
    }
  }
  sahne.ondenBak(gorunum.kutu(gorunum.gorunenler()), 0);

  for (const [d, dugme] of dilDugmeleri) dugme.setAttribute('aria-pressed', String(d === terimDili));
  aramaDurumu();
  araclariGuncelle();
  yonlendir();
  yukleme.hidden = true;
  // Geliştirme: "?gelistirme=1" ile sahne ve görünüm tarayıcı konsolundan (window.AT) incelenebilir.
  if (sorgu.get('gelistirme') === '1') /** @type {any} */ (window).AT = { gorunum, sahne, dizin, quizDisi };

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
