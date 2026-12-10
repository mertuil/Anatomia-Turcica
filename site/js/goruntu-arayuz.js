// @ts-check
// Görüntüleme ekranı (6. faz): etiketli BT ve MR kesitleri. Hacim ve etiket dosyaları ekran ilk
// açılınca, kullanıcı "Görüntüyü yükle" deyince iner (ilk açılışta inmez; belgeler/KARARLAR.md).
// Üç düzlem, pencere seçenekleri, renkli etiket katmanı, kesitteki yapıların listesi, yapı arama,
// yapının kartına geçiş, görüntüleme quizi ve voksel sekmesi (etiketli hacmin 3B vokselleri;
// çizimi goruntu-voksel.js, sekme ilk açılınca iner). Saf mantık goruntu.js ve voksel.js'tedir.
import { doldur, el, simge } from './dom.js';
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
  const tuvalKabi = el('div', { sinif: 'goruntuTuvalKabi' }, tuval, balon);
  const vokselKabi = el('div', { sinif: 'goruntuVokselKabi', hidden: true });
  // Sahnenin sol altında kesitin yerini gösteren küçük resim (öbür düzlemde bir çizgi)
  const konum = /** @type {HTMLCanvasElement} */ (el('canvas', { sinif: 'goruntuKonum', role: 'img', 'aria-label': m('konum'), hidden: true }));
  const tamEkranDugmesi = el('button', { type: 'button', sinif: 'goruntuTamEkran', title: m('tamEkran'), 'aria-label': m('tamEkran'), onclick: () => tamEkran() }, simge('tamEkran'));
  const durum = el('div', { sinif: 'goruntuDurum', role: 'status' });
  // Siyah görüntü kutusu: kesit ya da voksel çizimi, yön harfleri, konum resmi, tam ekran düğmesi
  const sahneKutusu = el('div', { sinif: 'goruntuSahne' }, tuvalKabi, vokselKabi, yonler, konum, tamEkranDugmesi, durum);
  const denetimler = el('div', { sinif: 'goruntuDenetim' });
  const dilimSatiri = el('div', { sinif: 'goruntuDilimSatiri' });
  const yan = el('aside', { sinif: 'goruntuYan', 'aria-label': m('yapilar') });
  // Dar düzende yan panel bu düğmeyle açılır (geniş düzende hep açıktır)
  let yanAcik = false;
  const yanDugmesi = el('button', { type: 'button', sinif: 'goruntuYanDugmesi', 'aria-expanded': 'false', onclick: () => yanAc(!yanAcik) }, m('yapilar'));
  const govde = el('div', { sinif: 'goruntuGovde' }, el('div', { sinif: 'goruntuSol' }, denetimler, sahneKutusu, dilimSatiri, yanDugmesi), yan);
  const ust = el('div', { sinif: 'goruntuUst' });
  const baslikKabi = el('header', { sinif: 'goruntuBaslik' });
  const kaynak = el('footer', { sinif: 'goruntuKaynak' });
  const makale = el('article', { sinif: 'goruntuIc' }, ust, baslikKabi, govde, kaynak);

  /** @param {boolean} ac */
  function yanAc(ac) {
    yanAcik = ac;
    yan.classList.toggle('acik', ac);
    yanDugmesi.setAttribute('aria-expanded', String(ac));
    if (ac) yan.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function tamEkran() {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    else sahneKutusu.requestFullscreen?.().catch(() => {});
  }
  document.addEventListener('fullscreenchange', () => {
    const acik = document.fullscreenElement === sahneKutusu;
    tamEkranDugmesi.title = m(acik ? 'tamEkrandanCik' : 'tamEkran');
    tamEkranDugmesi.setAttribute('aria-label', tamEkranDugmesi.title);
  });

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
        if (set === s) doldur(durum, el('p', {}, set.baslik[g.dil] ?? set.baslik.tr), el('p', { sinif: 'soluk' }, m('yukleniyor', { inen: g.boyutYaz(inenler.hacim + inenler.etiket), toplam: g.boyutYaz(toplam) })), el('div', { sinif: 'cubuk' }, el('span', { style: `width:${Math.round(((inenler.hacim + inenler.etiket) / toplam) * 100)}%` })));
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
    // Görüntü siyah kutuyu doldurur; kenarlarda yön harflerine yer kalır.
    const kapEn = Math.max(120, (sahneKutusu.clientWidth || 600) - 56);
    const kapBoy = Math.max(120, (sahneKutusu.clientHeight || 480) - 56);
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
    konumCiz(d, n);
    return etiket;
  }

  /**
   * Kutunun dört kenarındaki yön harfleri. Aksiyel: önü üstte, hastanın sağı solda (radyolojik
   * bakış); koronal: üstü üstte; sagital: önü solda.
   * @param {Duzlem} d
   */
  function yonlerCiz(d) {
    const [ustte, altta, solda, sagda] = d === 'aksiyel'
      ? [m('yonOn'), m('yonArka'), m('yonSag'), m('yonSol')]
      : d === 'koronal' ? [m('yonUst'), m('yonAlt'), m('yonSag'), m('yonSol')] : [m('yonUst'), m('yonAlt'), m('yonOn'), m('yonArka')];
    doldur(yonler,
      el('span', { sinif: 'yonUstte' }, ustte),
      el('span', { sinif: 'yonAltta' }, altta),
      el('span', { sinif: 'yonSolda', title: d === 'sagital' ? '' : m('yonSagUzun') }, solda),
      el('span', { sinif: 'yonSagda', title: d === 'sagital' ? '' : m('yonSolUzun') }, sagda),
    );
  }

  /**
   * Konum resmi: kesitin yeri öbür düzlemin orta diliminde bir çizgiyle gösterilir. Aksiyel
   * kesit koronal resimde yatay, koronal kesit sagital resimde dikey, sagital kesit koronal
   * resimde dikey çizgidir.
   * @param {Duzlem} d
   * @param {number} n
   */
  function konumCiz(d, n) {
    if (!veri || kip === 'quiz') {
      konum.hidden = true;
      return;
    }
    /** @type {Duzlem} */
    const r = d === 'koronal' ? 'sagital' : 'koronal';
    // Set o düzlemde okunacak kadar kesit içermiyorsa (ör. yalnız sagital MR) resim gösterilmez.
    if (!uygunDuzlemler(set).includes(r)) {
      konum.hidden = true;
      return;
    }
    const o = duzlemOlcusu(set.boyut, r);
    const orta = Math.floor(o.dilim / 2);
    const kod = dilimAl(veri.kod, set.boyut, r, orta);
    const gecici = document.createElement('canvas');
    gecici.width = o.en;
    gecici.height = o.boy;
    const gc = /** @type {CanvasRenderingContext2D} */ (gecici.getContext('2d'));
    const resim = gc.createImageData(o.en, o.boy);
    for (let i = 0; i < kod.length; i++) {
      const v = gri[kod[i]];
      resim.data[i * 4] = v;
      resim.data[i * 4 + 1] = v;
      resim.data[i * 4 + 2] = v;
      resim.data[i * 4 + 3] = 255;
    }
    gc.putImageData(resim, 0, 0);
    const [ax, ay, az] = set.aralik;
    const enMm = o.en * (r === 'sagital' ? ay : ax);
    const boyMm = o.boy * az;
    const kenar = 104;
    const olcek = kenar / Math.max(enMm, boyMm);
    const w = Math.max(24, Math.round(enMm * olcek));
    const h = Math.max(24, Math.round(boyMm * olcek));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    konum.width = Math.round(w * dpr);
    konum.height = Math.round(h * dpr);
    konum.style.width = `${w}px`;
    konum.style.height = `${h}px`;
    const c = /** @type {CanvasRenderingContext2D} */ (konum.getContext('2d'));
    c.imageSmoothingEnabled = true;
    c.drawImage(gecici, 0, 0, konum.width, konum.height);
    c.strokeStyle = getComputedStyle(sahneKutusu).getPropertyValue('--renk-goruntu-yon').trim() || '#ffd66b';
    c.lineWidth = 1.5 * dpr;
    c.beginPath();
    if (d === 'aksiyel') {
      const y = ((n + 0.5) / o.boy) * konum.height;
      c.moveTo(0, y);
      c.lineTo(konum.width, y);
    } else {
      const x = ((n + 0.5) / o.en) * konum.width;
      c.moveTo(x, 0);
      c.lineTo(x, konum.height);
    }
    c.stroke();
    konum.hidden = false;
  }

  function ciz() {
    ustCiz();
    kaynakCiz();
    yan.classList.toggle('quizde', kip === 'quiz');
    if (!veri) {
      doldur(denetimler, ...setDenetimleri());
      doldur(dilimSatiri);
      doldur(yan, el('section', { sinif: 'goruntuYardim' }, el('h2', {}, m('yardimBaslik')), el('p', {}, m('giris'))));
      doldur(yonler);
      tuvalKabi.hidden = true;
      vokselKabi.hidden = true;
      konum.hidden = true;
      tamEkranDugmesi.hidden = true;
      yanDugmesi.hidden = true;
      if (!bellek.has(set.ad)) {
        const toplam = set.dosyalar.hacim.bayt + set.dosyalar.etiket.bayt;
        // Görüntü dosyaları ancak istenince iner (6. faz): düğme kutunun ortasındadır.
        doldur(durum, el('p', {}, m('giris')), el('p', { sinif: 'soluk' }, m('boyut', { boyut: g.boyutYaz(toplam) })),
          el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => yukle() }, m('basla')));
      }
      return;
    }
    tamEkranDugmesi.hidden = false;
    yanDugmesi.hidden = kip === 'quiz';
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

  /** Setin türü (BT ya da MR) ve o türdeki setler. */
  const TURLER = /** @type {('BT' | 'MR')[]} */ ([...new Set(dosya.setler.map((x) => x.tur))]);

  /** Üstteki seçici: arama ve görüntü türü (BT, MR); başlık: türün adı ve setin adı. */
  function ustCiz() {
    const araDugmesi = el('button', {
      type: 'button', sinif: 'goruntuAraDugme', onclick: () => {
        if (!veri) return;
        if (kip !== 'gezin') {
          kip = 'gezin';
          ciz();
          bildir();
        }
        yanAc(true);
        /** @type {HTMLInputElement | null} */ (yan.querySelector('input[type=search]'))?.focus();
      },
    }, simge('ara'), el('span', {}, m('ara')));
    doldur(ust, el('div', { sinif: 'goruntuTurler', role: 'group', 'aria-label': m('set') },
      araDugmesi,
      el('span', { sinif: 'goruntuAyrac', 'aria-hidden': 'true' }),
      ...TURLER.map((tur) => el('button', {
        type: 'button', 'aria-pressed': String(set.tur === tur),
        onclick: () => { if (set.tur !== tur) setSec(/** @type {GoruntuSeti} */ (dosya.setler.find((x) => x.tur === tur)).ad); },
      }, m(`mod${tur}`))),
      el('span', { sinif: 'goruntuAyrac', 'aria-hidden': 'true' }),
      ...kipDugmeleri()));
    doldur(baslikKabi,
      el('p', { sinif: 'goruntuTur' }, m(`tur${set.tur}`)),
      el('h1', {}, set.baslik[g.dil] ?? set.baslik.tr));
  }

  function kaynakCiz() {
    const k = set.kaynak;
    const dilde = (/** @type {{ tr: string, en: string }} */ x) => x[g.dil] ?? x.tr;
    const acikti = /** @type {HTMLDetailsElement | null} */ (kaynak.querySelector('details'))?.open ?? false;
    doldur(kaynak, el('details', { open: acikti },
      el('summary', {}, m(`kaynaklar${set.tur}`)),
      el('p', {}, `${m('kaynak')}: `, m('kaynakMetin', { ad: dilde(k.ad), yazar: dilde(k.yazar), lisans: k.lisans }), ' ', el('a', { href: k.adres, rel: 'noopener noreferrer', target: '_blank' }, k.adres)),
      k.degisiklik ? el('p', {}, m('degisiklik', { metin: dilde(k.degisiklik) })) : null));
  }

  /** Hap biçimli düğme grubu. @param {string} ad @param {(HTMLElement | null)[]} dugmeler */
  const hapGrubu = (ad, dugmeler) => el('div', { sinif: 'goruntuHap', role: 'group', 'aria-label': ad }, ...dugmeler);
  /** @param {string} metin @param {boolean} secik @param {() => void} tikla @param {boolean} [kapali] */
  const hapDugme = (metin, secik, tikla, kapali = false) => el('button', { type: 'button', 'aria-pressed': String(secik), disabled: kapali, onclick: tikla }, metin);

  /** Aynı türdeki setler (EasyAnat'taki "CAP, Parenchyma..." sırası gibi). */
  function setDenetimleri() {
    const ayni = dosya.setler.filter((x) => x.tur === set.tur);
    return [hapGrubu(m('set'), ayni.map((x) => hapDugme(kisaAd(x), x === set, () => setSec(x.ad))))];
  }
  /** Setin kısa adı: başlığın tür adından önceki kısmı ("Karın ve pelvis BT" -> "Karın ve pelvis"). @param {GoruntuSeti} x */
  function kisaAd(x) {
    const tam = x.baslik[g.dil] ?? x.baslik.tr;
    return tam.replace(new RegExp(`\\s*(${m('modBT')}|${m('modMR')})\\b`), '').trim() || tam;
  }

  /**
   * Voksel ve Quiz düğmeleri (üstteki seçicide). Basılı olana yeniden basınca kesit
   * görüntüsüne ("İncele") dönülür. Görüntü inmeden kapalıdır.
   */
  function kipDugmeleri() {
    return (/** @type {GoruntuKipi[]} */ (['voksel', 'quiz'])).map((k) => el('button', {
      type: 'button', 'aria-pressed': String(kip === k), disabled: !veri,
      onclick: () => {
        kip = kip === k ? 'gezin' : k;
        if (kip === 'quiz') quizHazirla();
        ciz();
        bildir();
      },
    }, m(k)));
  }

  /** Kesit kaydırıcısı: önceki, kaydırıcı, sonraki ve "Aksiyel · 162 / 470". */
  function dilimSatiriCiz(kapali = false) {
    const { dilim } = duzlemOlcusu(set.boyut, duzlem);
    const kaydirac = el('input', {
      type: 'range', min: 0, max: dilim - 1, step: 1, value: dilimler[duzlem], disabled: kapali,
      'aria-label': m('dilim', { n: dilimler[duzlem] + 1, toplam: dilim }),
      oninput: (/** @type {Event} */ e) => dilimeGit(Number(/** @type {HTMLInputElement} */ (e.target).value)),
    });
    doldur(dilimSatiri,
      el('button', { type: 'button', sinif: 'goruntuAdim', disabled: kapali, 'aria-label': m('oncekiKesit'), title: m('oncekiKesit'), onclick: () => dilimeGit(dilimler[duzlem] - 1) }, simge('sol')),
      kaydirac,
      el('button', { type: 'button', sinif: 'goruntuAdim', disabled: kapali, 'aria-label': m('sonrakiKesit'), title: m('sonrakiKesit'), onclick: () => dilimeGit(dilimler[duzlem] + 1) }, simge('sag')),
      el('span', { sinif: 'dilimYazi' }, m('dilimKisa', { duzlem: m(duzlem), n: dilimler[duzlem] + 1, toplam: dilim })));
  }

  function denetimCiz() {
    const uygun = uygunDuzlemler(set);
    const saydam = el('input', {
      type: 'range', min: 0.1, max: 0.9, step: 0.05, value: saydamlik, 'aria-label': m('saydamlik'), title: m('saydamlik'),
      oninput: (/** @type {Event} */ e) => { saydamlik = Number(/** @type {HTMLInputElement} */ (e.target).value); tuvalCiz(); },
    });
    const pencereler = pencereleri(set);
    doldur(denetimler,
      ...setDenetimleri(),
      // Setin okunamayan düzlemleri (ör. kalın kesitli MR'ın aksiyeli) hiç gösterilmez.
      hapGrubu(m('duzlem'), DUZLEMLER.filter((d) => uygun.includes(d)).map((d) => hapDugme(m(d), d === duzlem, () => { duzlem = d; ciz(); bildir(); }))),
      pencereler.length ? hapGrubu(m('pencere'), pencereler.map((p) => hapDugme(m(p.ad), p === pencere, () => { pencere = p; gri = griTablosu(hu, p); ciz(); }))) : null,
      el('div', { sinif: 'goruntuRenk' },
        el('button', { type: 'button', sinif: 'goruntuTek', 'aria-pressed': String(etiketAcik), onclick: () => { etiketAcik = !etiketAcik; ciz(); } }, m('renkler')),
        etiketAcik ? saydam : null),
    );
    dilimSatiriCiz();
  }

  /** Etiketin listede kullanılan rengi ve adı. @param {GoruntuEtiketi} e */
  const satir = (e) => el('li', {},
    el('button', { type: 'button', sinif: e.no === secili ? 'goruntuSatir secili' : 'goruntuSatir', 'aria-pressed': String(e.no === secili), onclick: () => sec(e.no === secili ? null : e.no, aramaMetni.trim() !== '') },
      el('span', { sinif: 'renkNokta', style: `background:${e.renk}` }),
      el('span', { lang: etiketDili(e) }, etiketAdi(e))));

  /** Kategori adları ve sırası (yan panel ve voksel listesi). */
  const grupAdi = (/** @type {string} */ k) => /** @type {Record<string, string>} */ ({
    kemik: m('grupKemik'), kikirdak: m('grupKikirdak'), kas: m('grupKas'), organ: m('grupOrgan'),
    akciger: m('grupAkciger'), arter: m('grupArter'), ven: m('grupVen'), sinir: m('grupSinir'),
  })[k] ?? k;
  const grupSirasi = (/** @type {string} */ a, /** @type {string} */ b) => (GRUP_SIRASI.indexOf(a) + 1 || 99) - (GRUP_SIRASI.indexOf(b) + 1 || 99);

  /**
   * Yan panel: seçili yapı ya da kullanım ipucu, yapı arama, kesitteki yapılar (gruplu).
   * @param {Uint8Array} etiketDilimi
   */
  function yanCiz(etiketDilimi) {
    const s = secili !== null ? etiketler.get(secili) : null;
    const ust = s
      ? el('section', { sinif: 'goruntuSecili' },
        el('p', { sinif: 'goruntuSeciliAd' }, el('span', { sinif: 'renkNokta', style: `background:${s.renk}` }), el('span', { lang: etiketDili(s) }, etiketAdi(s))),
        s.yaklasik ? el('p', { sinif: 'soluk kucuk' }, m('yaklasik')) : null,
        el('div', { sinif: 'goruntuSeciliEylem' },
          el('a', { href: g.kartAdresi(s.yapi, s.taraf ?? null), sinif: 'dugme' }, m('kartAc')),
          el('button', { type: 'button', sinif: 'dugme', onclick: () => merkezeGit(s) }, m('merkez')),
          el('button', { type: 'button', sinif: 'dugme', onclick: () => sec(null, false) }, m('secimiKaldir'))))
      : el('section', { sinif: 'goruntuYardim' },
        el('h2', {}, m('yardimBaslik')),
        el('p', {}, m(window.matchMedia?.('(hover: none)').matches ? 'yardimMetinDokunma' : 'yardimMetin')));

    const aramaKutusu = /** @type {HTMLInputElement} */ (el('input', { type: 'search', sinif: 'goruntuAraKutusu', value: aramaMetni, placeholder: m('araYer'), 'aria-label': m('ara') }));
    const liste = el('div', { sinif: 'goruntuListe' });
    const listeCiz = () => {
      const q = aramaMetni.trim().toLocaleLowerCase(g.dil);
      if (q) {
        const bulunan = set.etiketler.filter((e) => etiketAdi(e).toLocaleLowerCase(g.dil).includes(q) || e.yapi.includes(q.replace(/\s+/g, '_')))
          .sort((a, b) => etiketAdi(a).localeCompare(etiketAdi(b), g.dil));
        doldur(liste, bulunan.length ? el('ul', {}, ...bulunan.map(satir)) : el('p', { sinif: 'soluk' }, m('sonucYok')));
        return;
      }
      const bu = /** @type {GoruntuEtiketi[]} */ (dilimEtiketleri(etiketDilimi).map((x) => etiketler.get(x.no)).filter((x) => x !== undefined));
      const gruplar = [...new Set(bu.map((e) => e.kategori))].sort(grupSirasi);
      doldur(liste,
        el('p', { sinif: 'goruntuUstYazi' }, m('buKesitteBaslik')),
        ...gruplar.map((k) => {
          const uyeler = bu.filter((e) => e.kategori === k).sort((a, b) => etiketAdi(a).localeCompare(etiketAdi(b), g.dil));
          return el('section', { sinif: 'goruntuGrupListe' },
            el('h3', {}, grupAdi(k), el('span', {}, String(uyeler.length))),
            el('ul', {}, ...uyeler.map(satir)));
        }));
    };
    aramaKutusu.addEventListener('input', () => { aramaMetni = aramaKutusu.value; listeCiz(); });
    listeCiz();
    doldur(yan, ust, aramaKutusu, liste);
  }

  // ---------------------------------------------------------------------------------------
  // Etkileşim
  // ---------------------------------------------------------------------------------------

  /** Kesit satırındaki yazıyı ve kaydırıcıyı o anki dilime getirir. */
  function dilimYazisi() {
    const { dilim } = duzlemOlcusu(set.boyut, duzlem);
    const yazi = dilimSatiri.querySelector('.dilimYazi');
    if (yazi) yazi.textContent = m('dilimKisa', { duzlem: m(duzlem), n: dilimler[duzlem] + 1, toplam: dilim });
    const k = /** @type {HTMLInputElement | null} */ (dilimSatiri.querySelector('input[type=range]'));
    if (k && Number(k.value) !== dilimler[duzlem]) k.value = String(dilimler[duzlem]);
    k?.setAttribute('aria-label', m('dilim', { n: dilimler[duzlem] + 1, toplam: dilim }));
  }

  /** @param {number} n */
  function dilimeGit(n) {
    const { dilim } = duzlemOlcusu(set.boyut, duzlem);
    dilimler[duzlem] = Math.max(0, Math.min(dilim - 1, n));
    if (kip === 'voksel') {
      dilimYazisi();
      vokselGuncelle();
      return;
    }
    const etiket = tuvalCiz();
    dilimYazisi();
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
      return;
    }
    // A aksiyel, K (İngilizcede C) koronal, S sagital; setin uygun düzlemleri arasında
    const harf = olay.key.toLocaleLowerCase('tr');
    /** @type {Duzlem | undefined} */
    const d = harf === 'a' ? 'aksiyel' : harf === 'k' || harf === 'c' ? 'koronal' : harf === 's' ? 'sagital' : undefined;
    if (d && !olay.ctrlKey && !olay.metaKey && !olay.altKey && d !== duzlem && uygunDuzlemler(set).includes(d)) {
      olay.preventDefault();
      duzlem = d;
      ciz();
      bildir();
    }
  });
  // Kutu boyu değişince (pencere, tam ekran) kesit yeniden çizilir; voksel kipinde çizim kendi gözcüsüyle boyutlanır.
  const boyutGozcu = new ResizeObserver(() => { if (veri && kip !== 'voksel') tuvalCiz(); });
  boyutGozcu.observe(sahneKutusu);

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
    konum.hidden = true;
    doldur(yonler);
    vokselDenetimCiz();
    vokselYanCiz();
    const kalin = Math.max(...set.aralik) / Math.min(...set.aralik) > 2;
    yan.prepend(el('section', { sinif: 'goruntuYardim' },
      el('h2', {}, m('voksel')),
      el('p', {}, m('vokselGiris')),
      el('p', { sinif: 'soluk' }, m('vokselBoyu', { boyut: vokselBoyu() }), kalin ? ` ${m('kalinKesit')}` : '')));
    vokselGuncelle();
  }

  /** Vokselin boyu (mm), arayüz dilinin sayı biçimiyle. */
  function vokselBoyu() {
    const k = vokselAyrinti === 'kaba' ? kucultmeKatsayisi(set.aralik, KABA_MM) : [1, 1, 1];
    const bicim = new Intl.NumberFormat(g.dil, { maximumFractionDigits: 2 });
    return set.aralik.map((a, i) => bicim.format(a * k[i])).join(' × ');
  }

  function vokselDenetimCiz() {
    const uygun = uygunDuzlemler(set);
    const tek = (/** @type {string} */ metin, /** @type {boolean} */ acik, /** @type {() => void} */ tikla, kapali = false) =>
      el('button', { type: 'button', sinif: 'goruntuTek', 'aria-pressed': String(acik), disabled: kapali, onclick: tikla }, metin);
    doldur(denetimler,
      ...setDenetimleri(),
      hapGrubu(m('ayrinti'), [
        hapDugme(m('ince'), vokselAyrinti === 'ince', () => { vokselAyrinti = 'ince'; vokselCiz(); }),
        hapDugme(m('kaba'), vokselAyrinti === 'kaba', () => { vokselAyrinti = 'kaba'; vokselCiz(); }),
      ]),
      tek(m('kes'), vokselKes, () => { vokselKes = !vokselKes; vokselDenetimCiz(); vokselGuncelle(vokselKes ? 'kesit' : undefined); }),
      tek(m('kesitGoruntusu'), vokselGoruntu, () => { vokselGoruntu = !vokselGoruntu; vokselDenetimCiz(); vokselGuncelle(); }, !vokselKes),
      hapGrubu(m('duzlem'), DUZLEMLER.map((d) => hapDugme(m(d), d === duzlem, () => { duzlem = d; vokselDenetimCiz(); vokselGuncelle(vokselKes ? 'kesit' : undefined); bildir(); }, !uygun.includes(d)))),
    );
    dilimSatiriCiz(!vokselKes);
    dilimSatiri.append(el('div', { sinif: 'goruntuVokselEylem' },
      el('button', { type: 'button', sinif: 'dugme', disabled: !vokselKes, onclick: () => { vokselYan[duzlem] = vokselYan[duzlem] > 0 ? -1 : 1; vokselGuncelle('kesit'); } }, m('yonuCevir')),
      el('button', { type: 'button', sinif: 'dugme', disabled: !vokselKes, onclick: () => vokselGuncelle('kesit') }, m('kesiteBak')),
      el('button', { type: 'button', sinif: 'dugme', onclick: () => vokselGuncelle('onden') }, m('ondenBak'))));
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
    doldur(denetimler, ...setDenetimleri());
    doldur(dilimSatiri);
    konum.hidden = true;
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
