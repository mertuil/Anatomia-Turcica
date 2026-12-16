// @ts-check
// Görüntüleme ekranı (6. faz): etiketli BT ve MR kesitleri. Ekran doğrudan bir kesitle açılır:
// hacim aksiyel kesit bloklarına bölünmüştür; önce gösterilen kesitin bloğu, sonra öbürleri ona
// yakınlık sırasıyla arkadan iner (veri tasarrufu açıksa yalnız bakılan kesitlerin blokları; 316).
// Üç düzlem, pencere seçenekleri, renkli etiket katmanı, kesitteki yapıların listesi, yapı arama,
// yapının kartına geçiş, görüntüleme quizi ve voksel sekmesi (etiketli hacmin 3B vokselleri;
// çizimi goruntu-voksel.js, sekme ilk açılınca iner). Gerçek kesit setlerinde (set.foto) kesit
// fotoğrafı gösterilir; hacim fotoğraflara hizalı BT'dir ve "BT / MR füzyonu" satırında fotoğrafın
// üstüne perde ya da üst üste biner. Saf mantık goruntu.js ve voksel.js'tedir.
import { sadelestir } from './arama.js';
import { doldur, el, simge } from './dom.js';
import {
  DUZLEMLER, blokSirasi, blokYerlestir, bloklar, dilimAl, dilimBoya, dilimEtiketleri, duzlemOlcusu,
  enGenisDilim, etiketBoya, goruntuAgirligi, tumdenGecis, griTablosu, huTablosu, varsayilanPencere, merkezDilimi, pencereleri, quizSorulari, rgb, uygunDuzlemler, voksel,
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
const GRUP_SIRASI = ['kemik', 'dis', 'kikirdak', 'kas', 'organ', 'akciger', 'hava', 'arter', 'ven', 'sinir'];

/** Aynı anda inen blok sayısı (ilk blok tek başına iner ki ilk kesit çabuk görünsün). */
const ESZAMANLI = 4;
/** Etiket katmanının saydamlığı (renkler açıkken). */
const SAYDAMLIK = 0.45;
/**
 * Gerçek kesitte "Git" listesinin bölgeleri ve her bölgenin kesitini veren yapı (342): aksiyel
 * kesit, setteki o yapının etiket kutusunun ortasıdır (iki yan varsa ortalaması).
 */
const GIT_YERLERI = /** @type {const} */ ([
  ['gitBas', 'cranium'], ['gitBoyun', 'vertebra_c4'], ['gitGogus', 'vertebra_t6'], ['gitKarin', 'vertebra_l2'],
  ['gitPelvis', 'os_coxae'], ['gitUyluk', 'femur'], ['gitDiz', 'patella'], ['gitBacak', 'tibia'], ['gitAyak', 'talus'],
]);

/**
 * Bir setin bellekteki hacmi ve inişi. Diziler baştan bütün hacim boyundadır; inmemiş kesitler
 * sıfırdır (siyah, etiketsiz).
 * @typedef {{ kod: Uint8Array, etiket: Uint8Array, inen: Uint8Array, inenBlok: number, sayi: number,
 *   inenBayt: number, toplamBayt: number, tamam: boolean, hata: unknown,
 *   dinleyiciler: Set<(blok: { z0: number, z1: number } | null) => void>,
 *   iste: (z: number) => void, tumunuIste: () => void, yeniden: () => void }} Yuk
 */

/** Setlerin bellekteki hacimleri (setin adına göre). @type {Map<string, Yuk>} */
const bellek = new Map();

/** Veri tasarrufu istendiyse görüntü arkadan bütünüyle inmez; yalnız bakılan kesitlerin blokları iner. */
const tasarruf = () => Boolean(/** @type {any} */ (navigator).connection?.saveData);

/**
 * Setin inişini başlatır (ya da süreni verir). Önce ilkZ kesitinin bloğu iner.
 * @param {GoruntuSeti} s
 * @param {number} ilkZ
 * @param {(dosya: string) => string} adres
 * @returns {Yuk}
 */
function yukAl(s, ilkZ, adres) {
  const var_ = bellek.get(s.ad);
  if (var_) return var_;
  const [nx, ny, nz] = s.boyut;
  const liste = bloklar(s);
  const blokNo = (/** @type {number} */ z) => Math.max(0, Math.min(liste.length - 1, Math.floor(z / s.dosyalar.blok)));
  /** @type {('bekliyor' | 'iniyor' | 'indi')[]} */
  const durumlar = liste.map(() => 'bekliyor');
  let kuyruk = blokSirasi(liste.length, blokNo(ilkZ));
  let arkadan = !tasarruf();
  let calisan = 0;
  /** @type {Yuk} */
  const y = {
    kod: new Uint8Array(nx * ny * nz), etiket: new Uint8Array(nx * ny * nz), inen: new Uint8Array(nz),
    inenBlok: 0, sayi: liste.length, inenBayt: 0, toplamBayt: liste.reduce((t, b) => t + b.bayt, 0),
    tamam: false, hata: null, dinleyiciler: new Set(),
    iste(z) {
      y.hata = null;
      const no = blokNo(z);
      // Bakılan bloğu ve iki komşusunu öne al
      const one = [no, no + 1, no - 1].filter((i) => i >= 0 && i < liste.length && durumlar[i] === 'bekliyor');
      kuyruk = [...one, ...kuyruk.filter((i) => !one.includes(i))];
      pompala(one.length);
    },
    tumunuIste() {
      y.hata = null;
      arkadan = true;
      pompala();
    },
    yeniden() {
      y.hata = null;
      pompala();
    },
  };
  const bildir = (/** @type {{ z0: number, z1: number } | null} */ b) => { for (const d of y.dinleyiciler) d(b); };
  /** @param {number} [zorunlu] kuyruğun başındaki bu kadar blok arkadan inme kapalıyken de iner */
  function pompala(zorunlu = 0) {
    if (y.hata) return;
    if (zorunlu === 0 && y.dinleyiciler.size === 0) return;
    const sinir = y.inenBlok === 0 ? 1 : ESZAMANLI;
    let sira = 0;
    for (const no of kuyruk) {
      if (calisan >= sinir) break;
      if (durumlar[no] !== 'bekliyor') continue;
      if (!arkadan && sira >= zorunlu && y.inenBlok > 0) break;
      sira++;
      indir(no);
    }
  }
  /** @param {number} no */
  function indir(no) {
    const b = liste[no];
    durumlar[no] = 'iniyor';
    calisan++;
    gzIndir(adres(b.dosya), () => {}).then((veri) => {
      blokYerlestir(veri, s, b, y.kod, y.etiket);
      y.inen.fill(1, b.z0, b.z1);
      durumlar[no] = 'indi';
      y.inenBlok++;
      y.inenBayt += b.bayt;
      y.tamam = y.inenBlok === liste.length;
      calisan--;
      kuyruk = kuyruk.filter((i) => i !== no);
      bildir(b);
      pompala();
    }, (hata) => {
      console.error(hata);
      durumlar[no] = 'bekliyor';
      calisan--;
      y.hata = hata;
      bildir(null);
    });
  }
  bellek.set(s.ad, y);
  pompala(1);
  return y;
}

/**
 * @param {{ kap: HTMLElement, m: Ceviri, dosya: GoruntuDosyasi, dil: 'tr' | 'en',
 *   adres: (dosya: string) => string,
 *   ad: (yapi: string) => { metin: string, dil: string } | null,
 *   aramaMetinleri?: (yapi: string) => string[],
 *   kartAdresi: (yapi: string, taraf: 'sag' | 'sol' | null) => string,
 *   boyutYaz: (bayt: number) => string,
 *   depoOku: (anahtar: string, varsayilan: any) => any, depoYaz: (anahtar: string, deger: any) => void,
 *   adresDegisti: (h: Hedef) => void }} g
 */
export function goruntuEkraniKur(g) {
  const { kap, m, dosya } = g;
  /** @type {GoruntuSeti} */
  let set = dosya.setler[0];
  /** Gösterilen setin hacmi; ilk bloğu inince dolar. @type {Yuk | null} */
  let veri = null;
  /** @type {Duzlem} */
  let duzlem = 'aksiyel';
  const dilimler = { aksiyel: 0, koronal: 0, sagital: 0 };
  let pencere = varsayilanPencere(set);
  // Renkler EasyAnat'taki gibi kapalı başlar; seçili ve üzerine gelinen yapı yine çizilir.
  let etiketAcik = false;
  // Gerçek kesitte EasyAnat'taki "Annotations" ve "Outlines" gibi (342): adlar açıkken üzerine
  // gelinen yapının adı çıkar, yapı seçilir ve yan panelde liste durur; çizgiler etiketlerin
  // sınırlarını kendi renkleriyle çizer.
  let adlarAcik = true;
  let cizgilerAcik = false;
  /** @type {number | null} */
  let secili = null;
  /** İmlecin altındaki etiket. @type {number | null} */
  let uzerinde = null;
  // Yakınlaştırma: ölçek ve kayma (piksel). Düzlem ya da set değişince sıfırlanır.
  let yakin = 1;
  let kaymaX = 0;
  let kaymaY = 0;
  let sonCssEn = 0;
  let sonCssBoy = 0;
  /** Etiket balonunun anatomik (0-1) konumu ve piksel kayması; yerleşim değişince yeniden hizalanır. @type {{ u: number, v: number, dx: number, dy: number } | null} */
  let balonHedefi = null;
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
  /** Voksel sekmesinde açık grup detayları (kategori -> açık mı). @type {Map<string, boolean>} */
  const acikVokselGruplari = new Map();
  /** @type {HTMLElement | null} */
  let aramaTetikleyici = null;
  let tiklamaSiniri = 0;
  // Gerçek kesit setleri: füzyon satırı açık mı, seçili füzyon kaynağı, kipi ve kaydırıcısı (0-100)
  let fuzyon = false;
  let fuzyonKaynak = 'bt';
  /** @type {'harman' | 'perde'} */
  let fuzyonKipi = 'perde';
  let oran = 50;
  /** Kesit ve ek görüntü resimleri (setin adı/katman/düzlem/dilim). @type {Map<string, HTMLImageElement>} */
  const fotoBellek = new Map();
  /** Her katman ve düzlemde en son inmiş resim: yenisi inene dek o gösterilir. @type {Record<string, Partial<Record<Duzlem, HTMLImageElement>>>} */
  let sonFoto = {};
  /** Perde çizgisi sürükleniyor mu. */
  let perdeSurukleniyor = false;
  let perdeOynadi = false;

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
  // Kutunun üst kenarında arkadan inişin ince çubuğu
  const inis = el('div', { sinif: 'goruntuInis', hidden: true }, el('span'));
  // Siyah görüntü kutusu: kesit ya da voksel çizimi, yön harfleri, konum resmi, tam ekran düğmesi
  const sahneKutusu = el('div', { sinif: 'goruntuSahne' }, tuvalKabi, vokselKabi, yonler, konum, tamEkranDugmesi, inis, durum);
  const denetimler = el('div', { sinif: 'goruntuDenetim' });
  const dilimSatiri = el('div', { sinif: 'goruntuDilimSatiri' });
  // Gerçek kesitte "BT / MR füzyonu" açılınca kesit kaydırıcısının altında çıkan satır
  const fuzyonSatiri = el('div', { sinif: 'goruntuFuzyon', hidden: true });
  const yan = el('aside', { sinif: 'goruntuYan', 'aria-label': m('yapilar') });
  // Geniş düzende sağ panel üst düğmeyle kapatılıp açılabilir; dar düzende alttaki düğme kullanılır.
  let genisYanAcik = true;
  // Dar düzende yan panel bu düğmeyle açılır (geniş düzende hep açıktır)
  let yanAcik = false;
  const yanDugmesi = el('button', { type: 'button', sinif: 'goruntuYanDugmesi', 'aria-expanded': 'false', onclick: () => yanAc(!yanAcik) }, m('yapilar'));
  const govde = el('div', { sinif: 'goruntuGovde' }, el('div', { sinif: 'goruntuSol' }, denetimler, sahneKutusu, dilimSatiri, fuzyonSatiri, yanDugmesi), yan);
  const ust = el('div', { sinif: 'goruntuUst' });
  const baslikKabi = el('header', { sinif: 'goruntuBaslik' });
  const kaynak = el('footer', { sinif: 'goruntuKaynak' });
  const makale = el('article', { sinif: 'goruntuIc' }, ust, baslikKabi, govde, kaynak);

  function genisYanGuncelle() {
    const kilitli = kip === 'quiz';
    const izin = kilitli || kip === 'voksel' || !set.foto || adlarAcik;
    const goster = kilitli || (izin && genisYanAcik);
    yan.hidden = !izin;
    govde.classList.toggle('yanKapali', !goster);
    govde.classList.toggle('yanYok', !izin);
    yanDugmesi.hidden = kilitli || !izin;
  }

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
    // Üzerinde durduğu yapı (eklem kıkırdağı gibi TA2'de bölgeye özgü terimi olmayanlar için)
    const yer = e.yer ? ` · ${g.ad(e.yer)?.metin ?? e.yer}${e.kesim ? `, ${m(e.kesim)}` : ''}` : '';
    const parmakEslesme = e.sinif?.match(/^phalanges_(?:hand|foot)_([1-5])_/);
    const parmakEk = parmakEslesme ? ` · ${['I', 'II', 'III', 'IV', 'V'][Number(parmakEslesme[1]) - 1]}` : '';
    const omurEk = e.sinif === 'vertebrae_S1' ? ' · S1' : '';
    return `${adlar.join(' / ')}${yer}${omurEk}${parmakEk}${e.taraf ? ` (${m(e.taraf)})` : ''}`;
  }
  /** @param {GoruntuEtiketi} e @param {string[]} kelimeler */
  function etiketEslesir(e, kelimeler) {
    const metin = sadelestir([
      etiketAdi(e),
      e.yapi.replace(/_/g, ' '),
      ...(g.aramaMetinleri?.(e.yapi) ?? []),
      ...(e.ekYapilar ?? []).flatMap((y) => g.aramaMetinleri?.(y) ?? []),
    ].join(' '));
    return kelimeler.every((k) => metin.includes(k));
  }
  /** @param {GoruntuEtiketi} e */
  const etiketDili = (e) => g.ad(e.yapi)?.dil ?? 'la';

  function setHazirla() {
    hu = huTablosu(set.kodlama);
    if (set.pencere || !pencereleri(set).includes(pencere)) pencere = varsayilanPencere(set);
    if (!uygunDuzlemler(set).includes(duzlem)) duzlem = uygunDuzlemler(set)[0];
    gri = griTablosu(hu, pencere);
    renkler = Array(256).fill(null);
    etiketler = new Map(set.etiketler.map((e) => [e.no, e]));
    for (const e of set.etiketler) renkler[e.no] = rgb(e.renk);
    for (const d of DUZLEMLER) dilimler[d] = Math.floor(duzlemOlcusu(set.boyut, d).dilim / 2);
    gizli.clear();
    fuzyonKaynak = 'bt';
    sonFoto = {};
    // Adlar düğmesi yalnız gerçek kesitte var; öbür setlerde adlar hep açıktır.
    if (!set.foto && !adlarAcik) adlarAc(true);
  }

  /** @param {string} anahtar */
  const enIyiAnahtari = (anahtar) => `goruntuQuiz:${anahtar}`;

  // ---------------------------------------------------------------------------------------
  // Yükleme
  // ---------------------------------------------------------------------------------------

  /** Gösterilen setin inişine bağlanan dinleyici (set değişince bırakılır). @type {(() => void) | null} */
  let birakDinleyici = null;
  let cizimBekliyor = false;
  let tamCizimBekliyor = false;

  /** Gösterilen setin hacmini ister; ilk blok inince ekran çizilir, sonrakiler geldikçe güncellenir. */
  function yukle() {
    const s = set;
    const ilkZ = duzlem === 'aksiyel' ? dilimler.aksiyel : Math.floor(s.boyut[2] / 2);
    const y = yukAl(s, ilkZ, g.adres);
    birakDinleyici?.();
    /** @param {{ z0: number, z1: number } | null} b */
    const dinle = (b) => {
      if (set !== s) return;
      if (y.hata) {
        doldur(durum, el('p', {}, m('yuklenemedi')), el('button', {
          type: 'button', sinif: 'dugme',
          onclick: () => {
            doldur(durum);
            y.yeniden();
            if (!veri) yukleniyorYaz();
            else if (kip !== 'gezin' && !y.tamam) bekleyisYaz();
          },
        }, m('yeniden')));
        inisYaz();
        return;
      }
      if (!veri && y.inenBlok > 0) {
        veri = y;
        doldur(durum);
        ciz();
        inisYaz();
        return;
      }
      inisYaz();
      if (!veri || !b) return;
      // Quiz ve voksel bütün hacmi kullanır: tamamlanınca çizilir.
      if (kip !== 'gezin') {
        if (y.tamam) ciz();
        else bekleyisYaz();
        return;
      }
      const { d, n } = gorunenDilim();
      const gorunenIndi = d !== 'aksiyel' || (n >= b.z0 && n < b.z1);
      if (gorunenIndi) cizimIste(true);
      else if (d === 'aksiyel') cizimIste(false); // konum resmi güncellenir
    };
    y.dinleyiciler.add(dinle);
    birakDinleyici = () => y.dinleyiciler.delete(dinle);
    if (y.inenBlok > 0) {
      veri = y;
      doldur(durum);
    } else yukleniyorYaz();
    if (duzlem === 'aksiyel') y.iste(dilimler.aksiyel);
    else y.tumunuIste();
    inisYaz();
  }

  /** Bloklar art arda gelince çizim bir kez yapılır. @param {boolean} tam kesit de yeniden çizilsin */
  function cizimIste(tam) {
    tamCizimBekliyor ||= tam;
    if (cizimBekliyor) return;
    cizimBekliyor = true;
    setTimeout(() => {
      cizimBekliyor = false;
      const t = tamCizimBekliyor;
      tamCizimBekliyor = false;
      if (!veri || kip !== 'gezin') return;
      if (t) {
        const etiket = tuvalCiz();
        const odak = document.activeElement;
        if (etiket && !(odak instanceof HTMLInputElement && odak.type === 'search')) yanCiz(etiket);
      } else konumCiz(duzlem, dilimler[duzlem]);
    }, 60);
  }

  /** İlk blok inene dek kutunun ortasında dönen simge ve "Yükleniyor · <set>…". */
  function yukleniyorYaz() {
    doldur(durum, el('span', { sinif: 'goruntuDonen', 'aria-hidden': 'true' }), el('p', { sinif: 'soluk' }, m('yukleniyorKisa', { ad: kisaAd(set) })));
  }

  /** Arkadan inişin çubuğu (bütün hacim inene dek). */
  function inisYaz() {
    const y = bellek.get(set.ad);
    const goster = Boolean(y && veri && !y.tamam && !y.hata && y.inenBlok < y.sayi);
    inis.hidden = !goster;
    if (!y || !goster) return;
    const yuzde = Math.round((y.inenBayt / y.toplamBayt) * 100);
    inis.title = m('iniyorKisa', { yuzde });
    /** @type {HTMLElement} */ (inis.firstElementChild).style.width = `${yuzde}%`;
  }

  /** Quiz ve voksel bütün hacmi bekler. */
  function bekleyisYaz() {
    const y = bellek.get(set.ad);
    if (!y) return;
    y.tumunuIste();
    tuvalKabi.hidden = true;
    vokselKabi.hidden = true;
    doldur(durum, el('span', { sinif: 'goruntuDonen', 'aria-hidden': 'true' }), el('p', { sinif: 'soluk' }, m('tamamiBekleniyor', { yuzde: Math.round((y.inenBayt / y.toplamBayt) * 100) })));
  }

  // ---------------------------------------------------------------------------------------
  // Çizim
  // ---------------------------------------------------------------------------------------

  /** Görünen dilimin etiket verisi (quizde soru dilimi). */
  function gorunenDilim() {
    if (kip === 'quiz' && sorular[soruNo]) return { d: sorular[soruNo].duzlem, n: sorular[soruNo].dilim };
    return { d: duzlem, n: dilimler[duzlem] };
  }

  // -- Gerçek kesit: fotoğraf, füzyon katmanı (ara: gri BT) ve etiket katmanı

  /** Etiketlerin fotoğraf üstündeki saydam katmanı. */
  const etiketAra = /** @type {HTMLCanvasElement} */ (document.createElement('canvas'));
  const BOS = { dizi: new Uint8Array(0) };

  /** @param {string} katman @param {string} klasor @param {string} bicim @param {Duzlem} d @param {number} n */
  function dilimResmi(katman, klasor, bicim, d, n) {
    const anahtar = `${set.ad}/${katman}/${d}/${n}`;
    let r = fotoBellek.get(anahtar);
    if (r) return r;
    r = new Image();
    r.decoding = 'async';
    const s0 = set;
    r.onload = () => {
      const { d: gd, n: gn } = gorunenDilim();
      if (set === s0 && gd === d && gn === n && veri && kip !== 'voksel') tuvalCiz();
    };
    r.src = g.adres(`${klasor}/${d[0]}/${String(n).padStart(4, '0')}.${bicim}`);
    fotoBellek.set(anahtar, r);
    // Bellekte en çok 144 resim kalır (en eskisi çıkar)
    if (fotoBellek.size > 144) fotoBellek.delete(/** @type {string} */ (fotoBellek.keys().next().value));
    return r;
  }

  /** @param {string} katman @param {string} klasor @param {string} bicim @param {Duzlem} d @param {number} n */
  function dilimResmiAl(katman, klasor, bicim, d, n) {
    const r = dilimResmi(katman, klasor, bicim, d, n);
    const { dilim } = duzlemOlcusu(set.boyut, d);
    // Komşu kesitler önden iner (kaydırırken bekletmesin)
    for (const k of [1, -1, 2, -2, 3]) if (n + k >= 0 && n + k < dilim) dilimResmi(katman, klasor, bicim, d, n + k);
    if (r.complete && r.naturalWidth) {
      sonFoto[katman] ??= {};
      sonFoto[katman][d] = r;
      return r;
    }
    return sonFoto[katman]?.[d] ?? null;
  }

  /** Gösterilecek fotoğraf: istenen inmişse o, değilse aynı düzlemde son inen. @param {Duzlem} d @param {number} n */
  function fotoAl(d, n) {
    const f = /** @type {NonNullable<GoruntuSeti['foto']>} */ (set.foto);
    return dilimResmiAl('foto', f.klasor, f.bicim, d, n);
  }

  function aktifEkGoruntu() {
    return fuzyonKaynak === 'bt' ? null : (set.ekGoruntuler?.find((x) => x.id === fuzyonKaynak) ?? null);
  }

  /**
   * ara: füzyon için gri BT (etiketsiz); etiketAra: etiketlerin saydam katmanı.
   * @param {Duzlem} d @param {number} n @param {Uint8Array} etiket @param {boolean} quizde
   */
  function fotoluHazirla(d, n, etiket, quizde) {
    const { en, boy } = duzlemOlcusu(set.boyut, d);
    const kod = dilimAl(/** @type {Yuk} */ (veri).kod, set.boyut, d, n);
    if (BOS.dizi.length !== en * boy) BOS.dizi = new Uint8Array(en * boy);
    const c = /** @type {CanvasRenderingContext2D} */ (ara.getContext('2d'));
    const gri0 = c.createImageData(en, boy);
    dilimBoya({ kod, etiket: BOS.dizi, en, boy, gri, renkler, saydamlik: 0, secili: null, uzerinde: null, yalnizSinir: false }, gri0.data);
    c.putImageData(gri0, 0, 0);
    etiketAra.width = en;
    etiketAra.height = boy;
    const ec = /** @type {CanvasRenderingContext2D} */ (etiketAra.getContext('2d'));
    const katman = ec.createImageData(en, boy);
    etiketBoya({
      etiket, en, boy, renkler,
      saydamlik: etiketAcik && adlarAcik && !quizde ? SAYDAMLIK : 0,
      secili: quizde ? sorular[soruNo].etiket.no : adlarAcik ? secili : null,
      uzerinde: quizde || !adlarAcik ? null : uzerinde,
      yalnizSinir: quizde,
      cizgiler: cizgilerAcik && adlarAcik && !quizde,
    }, katman.data);
    ec.putImageData(katman, 0, 0);
  }

  /** Fotoğraf, üstünde füzyon katmanı (perde ya da üst üste) ve etiketler. @param {CanvasRenderingContext2D} t @param {Duzlem} d @param {number} n */
  function fotoluCiz(t, d, n) {
    const W = tuval.width;
    const H = tuval.height;
    const foto = fotoAl(d, n);
    t.fillStyle = '#000';
    t.fillRect(0, 0, W, H);
    // Fotoğraf henüz inmediyse yerinde BT görünür
    if (foto) t.drawImage(foto, 0, 0, W, H);
    else t.drawImage(ara, 0, 0, W, H);
    const fuzyonda = fuzyon && kip === 'gezin';
    const ek = fuzyonda ? aktifEkGoruntu() : null;
    const fuzyonKatmani = fuzyonda && foto ? (ek ? dilimResmiAl(ek.id, ek.klasor, ek.bicim, d, n) : ara) : null;
    if (fuzyonKatmani) {
      if (fuzyonKipi === 'perde') {
        const x = Math.round((W * oran) / 100);
        t.save();
        t.beginPath();
        t.rect(0, 0, x, H);
        t.clip();
        t.drawImage(fuzyonKatmani, 0, 0, W, H);
        t.restore();
      } else {
        t.globalAlpha = goruntuAgirligi('harman', oran);
        t.drawImage(fuzyonKatmani, 0, 0, W, H);
        t.globalAlpha = 1;
      }
    }
    t.drawImage(etiketAra, 0, 0, W, H);
    if (fuzyonda && foto && fuzyonKipi === 'perde') {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const x = Math.round((W * oran) / 100);
      t.fillStyle = getComputedStyle(sahneKutusu).getPropertyValue('--renk-goruntu-yon').trim() || '#ffd66b';
      t.fillRect(x - dpr, 0, 2 * dpr, H);
    }
  }

  /** Kaydırıcının yeni değeri (perde sürüklenince ya da "Değiştir"le). @param {number} yeni */
  function oranYap(yeni) {
    oran = Math.max(0, Math.min(100, Math.round(yeni)));
    const k = /** @type {HTMLInputElement | null} */ (fuzyonSatiri.querySelector('input[type=range]'));
    if (k) k.value = String(oran);
    if (veri) tuvalCiz();
  }

  /** "Değiştir": görüntü ile fotoğraf arasında tümden geçiş (boşluk tuşu). */
  function degistir() {
    oranYap(tumdenGecis(fuzyonKipi, oran));
  }

  /** İmleç perde çizgisinin yakınında mı (24 piksel). @param {{ clientX: number }} olay */
  function perdeYakininda(olay) {
    if (!set.foto || !fuzyon || fuzyonKipi !== 'perde' || kip !== 'gezin') return false;
    const r = tuval.getBoundingClientRect();
    return Math.abs(olay.clientX - (r.left + (r.width * oran) / 100)) <= 24;
  }

  /** Füzyon satırı: görüntü (BT, MR T1, MR T2), pencere, kip, kaydırıcı ve "Değiştir". */
  function fuzyonSatiriCiz() {
    const goster = Boolean(set.foto) && fuzyon && kip === 'gezin';
    fuzyonSatiri.hidden = !goster;
    if (!goster) {
      doldur(fuzyonSatiri);
      return;
    }
    const ekler = set.ekGoruntuler ?? [];
    if (fuzyonKaynak !== 'bt' && !ekler.some((ek) => ek.id === fuzyonKaynak)) fuzyonKaynak = 'bt';
    const seciliEk = aktifEkGoruntu();
    const solEtiket = seciliEk ? (seciliEk.ad[g.dil] ?? seciliEk.ad.tr) : m('modBT');
    const kaydirac = el('input', {
      type: 'range', min: 0, max: 100, step: 1, value: oran, 'aria-label': m('fuzyonOran'),
      oninput: (/** @type {Event} */ e) => oranYap(Number(/** @type {HTMLInputElement} */ (e.target).value)),
    });
    doldur(fuzyonSatiri,
      hapGrubu(m('fuzyonGoruntu'), [
        hapDugme(m('modBT'), fuzyonKaynak === 'bt', () => { fuzyonKaynak = 'bt'; ciz(); }),
        ...ekler.map((ek) => hapDugme(ek.ad[g.dil] ?? ek.ad.tr, fuzyonKaynak === ek.id, () => { fuzyonKaynak = ek.id; ciz(); })),
      ]),
      fuzyonKaynak === 'bt'
        ? hapGrubu(m('pencere'), pencereleri(set).map((p) => hapDugme(m(p.ad), p === pencere, () => { pencere = p; gri = griTablosu(hu, p); ciz(); })))
        : null,
      hapGrubu(m('fuzyonKip'), [
        hapDugme(m('harman'), fuzyonKipi === 'harman', () => { fuzyonKipi = 'harman'; ciz(); }),
        hapDugme(m('perde'), fuzyonKipi === 'perde', () => { fuzyonKipi = 'perde'; ciz(); }),
      ]),
      el('div', { sinif: 'goruntuFuzyonOran' }, el('span', {}, solEtiket), kaydirac, el('span', {}, m('fuzyonSag'))),
      el('button', { type: 'button', sinif: 'goruntuTek', title: m('degistirIpucu'), onclick: () => degistir() }, m('degistir'), ' ', el('kbd', {}, '␣')));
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
      saydamlik: etiketAcik && !quizde ? SAYDAMLIK : 0,
      secili: quizde ? sorular[soruNo].etiket.no : secili,
      uzerinde: quizde ? null : uzerinde,
      yalnizSinir: Boolean(quizde),
    }, resim.data);
    c.putImageData(resim, 0, 0);
    if (set.foto) fotoluHazirla(d, n, etiket, Boolean(quizde));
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
    if (yakin > 1 && sonCssEn > 0 && sonCssBoy > 0 && (sonCssEn !== cssEn || sonCssBoy !== cssBoy)) {
      kaymaX *= cssEn / sonCssEn;
      kaymaY *= cssBoy / sonCssBoy;
    }
    sonCssEn = cssEn;
    sonCssBoy = cssBoy;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    tuval.style.width = `${cssEn}px`;
    tuval.style.height = `${cssBoy}px`;
    donusumUygula();
    tuval.width = Math.round(cssEn * dpr);
    tuval.height = Math.round(cssBoy * dpr);
    const t = /** @type {CanvasRenderingContext2D} */ (tuval.getContext('2d'));
    t.imageSmoothingEnabled = true;
    t.imageSmoothingQuality = 'high';
    if (set.foto) fotoluCiz(t, d, n);
    else t.drawImage(ara, 0, 0, tuval.width, tuval.height);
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
    if (kip !== 'gezin' || !veri) fuzyonSatiri.hidden = true;
    ustCiz();
    kaynakCiz();
    yan.classList.toggle('quizde', kip === 'quiz');
    genisYanGuncelle();
    tamEkranDugmesi.hidden = false;
    if (!veri) {
      // İlk blok inene dek denetimler görünür, kutuda "Yükleniyor" yazar.
      tuvalKabi.hidden = true;
      vokselKabi.hidden = true;
      konum.hidden = true;
      doldur(yonler);
      yanDugmesi.hidden = true;
      if (kip === 'gezin') {
        denetimCiz();
        yanCiz(new Uint8Array());
      } else {
        doldur(denetimler, ...setDenetimleri());
        doldur(dilimSatiri);
        doldur(yan);
      }
      return;
    }
    if (kip !== 'gezin' && !veri.tamam) {
      doldur(denetimler, ...setDenetimleri());
      doldur(dilimSatiri);
      doldur(yan);
      konum.hidden = true;
      doldur(yonler);
      bekleyisYaz();
      return;
    }
    if (!durum.querySelector('button')) doldur(durum);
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
      type: 'button', sinif: 'goruntuAraDugme', 'aria-haspopup': 'dialog', onclick: () => aramaAc(),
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
      el('p', {}, `${m('kaynak')}: `, m('kaynakMetin', { ad: dilde(k.ad), yazar: dilde(k.yazar), lisans: k.lisansAyrinti ? dilde(k.lisansAyrinti) : k.lisans }), ' ', el('a', { href: k.adres, rel: 'noopener noreferrer', target: '_blank' }, k.adres)),
      k.degisiklik ? el('p', {}, m('degisiklik', { metin: dilde(k.degisiklik) })) : null,
      k.not ? el('p', {}, dilde(k.not)) : null));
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
        if (kip !== 'gezin') veri?.tumunuIste();
        if (kip === 'quiz') {
          yakinSifirla();
          sorular = [];
          if (veri?.tamam) quizHazirla();
        }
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

  /** @param {Duzlem} d */
  function duzlemSec(d) {
    if (d === duzlem || !uygunDuzlemler(set).includes(d)) return;
    duzlem = d;
    balonHedefi = null;
    balon.hidden = true;
    yakinSifirla();
    // Aksiyel dışındaki düzlemler bütün kesitleri ister (veri tasarrufunda da)
    if (d !== 'aksiyel') bellek.get(set.ad)?.tumunuIste();
    else bellek.get(set.ad)?.iste(dilimler.aksiyel);
    ciz();
    bildir();
  }

  function denetimCiz() {
    const uygun = uygunDuzlemler(set);
    const pencereler = pencereleri(set);
    doldur(denetimler,
      ...setDenetimleri(),
      // Setin okunamayan düzlemleri (ör. kalın kesitli MR'ın aksiyeli) hiç gösterilmez.
      hapGrubu(m('duzlem'), DUZLEMLER.filter((d) => uygun.includes(d)).map((d) => hapDugme(m(d), d === duzlem, () => duzlemSec(d)))),
      // Gerçek kesitte pencere füzyon satırındadır (BT yalnız orada görünür)
      pencereler.length && !set.foto ? hapGrubu(m('pencere'), pencereler.map((p) => hapDugme(m(p.ad), p === pencere, () => { pencere = p; gri = griTablosu(hu, p); ciz(); }))) : null,
      set.foto ? gitSecici() : null,
      set.foto ? el('button', { type: 'button', sinif: 'goruntuTek', 'aria-pressed': String(adlarAcik), title: m('adlarIpucu'), onclick: () => adlarAc(!adlarAcik) }, m('adlar')) : null,
      !set.foto || adlarAcik ? el('button', { type: 'button', sinif: 'goruntuTek', 'aria-pressed': String(etiketAcik), onclick: () => { etiketAcik = !etiketAcik; ciz(); } }, m('renkler')) : null,
      set.foto && adlarAcik ? el('button', { type: 'button', sinif: 'goruntuTek', 'aria-pressed': String(cizgilerAcik), title: m('cizgilerIpucu'), onclick: () => { cizgilerAcik = !cizgilerAcik; denetimCiz(); ciz(); } }, m('cizgiler')) : null,
      set.foto ? el('button', { type: 'button', sinif: 'goruntuTek', 'aria-pressed': String(fuzyon), onclick: () => { fuzyon = !fuzyon; ciz(); } }, m('fuzyon')) : null,
      !set.foto || adlarAcik ? el('button', {
        type: 'button',
        sinif: 'goruntuTek goruntuYanUstDugme',
        'aria-pressed': String(genisYanAcik),
        onclick: () => { genisYanAcik = !genisYanAcik; genisYanGuncelle(); denetimCiz(); },
      }, m('yapilar')) : null,
    );
    dilimSatiriCiz();
    fuzyonSatiriCiz();
  }

  /** Gerçek kesitte adları aç ya da kapat; kapalıyken seçim kalkar, yan panel gizlenir. @param {boolean} ac */
  function adlarAc(ac) {
    adlarAcik = ac;
    if (!ac) {
      secili = null;
      uzerinde = null;
      balonHedefi = null;
      balon.hidden = true;
    }
    genisYanGuncelle();
    denetimCiz();
    ciz();
  }

  /** "Git" listesinin bölgeleri ve aksiyel kesitleri (setin etiketlerinden). */
  function gitYerleri() {
    /** @type {{ ad: string, z: number }[]} */
    const yerler = [];
    for (const [ad, yapi] of GIT_YERLERI) {
      const uyan = set.etiketler.filter((e) => e.yapi === yapi);
      if (!uyan.length) continue;
      const z = uyan.reduce((t, e) => t + (e.kutu[2] + e.kutu[5]) / 2, 0) / uyan.length;
      yerler.push({ ad, z: Math.round(z) });
    }
    return yerler;
  }

  /** "Git…" seçicisi: bölgenin aksiyel kesitine atlar (EasyAnat'taki "Go to…" gibi). */
  function gitSecici() {
    const yerler = gitYerleri();
    if (yerler.length < 2) return null;
    const secici = /** @type {HTMLSelectElement} */ (el('select', { sinif: 'goruntuGit', 'aria-label': m('git') },
      el('option', { value: '' }, m('git')),
      ...yerler.map((y) => el('option', { value: String(y.z) }, m(y.ad)))));
    secici.addEventListener('change', () => {
      const deger = secici.value;
      secici.value = '';
      if (!deger) return;
      const z = Number(deger);
      if (duzlem !== 'aksiyel') {
        dilimler.aksiyel = z;
        duzlemSec('aksiyel');
        denetimCiz();
        return;
      }
      dilimeGit(z);
    });
    return secici;
  }

  /** Etiketin listede kullanılan rengi ve adı. @param {GoruntuEtiketi} e */
  const satir = (e) => el('li', {},
    el('button', {
      type: 'button', sinif: e.no === secili ? 'goruntuSatir secili' : 'goruntuSatir', 'aria-pressed': String(e.no === secili), 'data-no': e.no,
      onclick: () => sec(e.no === secili ? null : e.no, aramaMetni.trim() !== ''),
      // Listede üzerine gelinen yapının sınırı görüntüde beyazla çizilir
      onpointerenter: () => uzerindeYap(e.no, false), onpointerleave: () => uzerindeYap(null, false),
    },
      el('span', { sinif: 'renkNokta', style: `background:${e.renk}` }),
      el('span', { lang: etiketDili(e) }, etiketAdi(e))));

  /** Kategori adları ve sırası (yan panel ve voksel listesi). */
  const grupAdi = (/** @type {string} */ k) => /** @type {Record<string, string>} */ ({
    kemik: m('grupKemik'), kikirdak: m('grupKikirdak'), kas: m('grupKas'), organ: m('grupOrgan'),
    akciger: m('grupAkciger'), arter: m('grupArter'), ven: m('grupVen'), sinir: m('grupSinir'),
    dis: m('grupDis'), hava: m('grupHava'),
  })[k] ?? k;
  const grupSirasi = (/** @type {string} */ a, /** @type {string} */ b) => (GRUP_SIRASI.indexOf(a) + 1 || 99) - (GRUP_SIRASI.indexOf(b) + 1 || 99);

  /**
   * Köşeli ayraç içindeki tuş adları <kbd> olur; Mac dışında ⌘ yerine Ctrl yazılır.
   * @param {string} metin
   * @returns {(string | HTMLElement)[]}
   */
  function kisayolMetni(metin) {
    const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    return metin.split(/\[([^\]]+)\]/).map((parca, i) => (i % 2 ? el('kbd', {}, parca === '⌘' && !mac ? 'Ctrl' : parca) : parca)).filter((x) => x !== '');
  }

  /**
   * Yan panel: seçili yapı ya da kullanım ipucu, yapı arama, kesitteki yapılar (gruplu).
   * @param {Uint8Array} etiketDilimi
   */
  function yanCiz(etiketDilimi) {
    const s = secili !== null ? etiketler.get(secili) : null;
    const ust = s
      ? el('section', { sinif: 'goruntuSecili' },
        el('p', { sinif: 'goruntuSeciliGrup' }, el('span', { sinif: 'renkNokta', style: `background:${s.renk}` }), grupAdi(s.kategori)),
        el('p', { sinif: 'goruntuSeciliAd', lang: etiketDili(s) }, etiketAdi(s)),
        s.yaklasik ? el('p', { sinif: 'soluk kucuk' }, m('yaklasik')) : null,
        s.otomatik ? el('p', { sinif: 'soluk kucuk' }, m('otomatik')) : null,
        el('div', { sinif: 'goruntuSeciliEylem' },
          el('button', { type: 'button', sinif: 'dugme kucukDugme', onclick: () => enGenisGit(s) }, m('enGenis')),
          el('a', { href: g.kartAdresi(s.yapi, s.taraf ?? null), sinif: 'dugme kucukDugme' }, m('kartAc')),
          el('button', { type: 'button', sinif: 'dugme kucukDugme', onclick: () => sec(null, false) }, m('kapat'))))
      : el('section', { sinif: 'goruntuYardim' },
        el('h2', {}, m('yardimBaslik')),
        el('p', {}, ...kisayolMetni(m(window.matchMedia?.('(hover: none)').matches ? 'yardimMetinDokunma' : 'yardimMetin'))));

    const aramaKutusu = /** @type {HTMLInputElement} */ (el('input', { type: 'search', sinif: 'goruntuAraKutusu', value: aramaMetni, placeholder: m('araYer'), 'aria-label': m('ara') }));
    const liste = el('div', { sinif: 'goruntuListe' });
    const listeCiz = () => {
      const q = sadelestir(aramaMetni);
      if (q) {
        const kelimeler = q.split(' ').filter(Boolean);
        const bulunan = set.etiketler.filter((e) => etiketEslesir(e, kelimeler))
          .sort((a, b) => etiketAdi(a).localeCompare(etiketAdi(b), g.dil));
        doldur(liste, bulunan.length ? el('ul', {}, ...bulunan.map(satir)) : el('p', { sinif: 'soluk' }, m('sonucYok')));
        return;
      }
      const bu = /** @type {GoruntuEtiketi[]} */ (dilimEtiketleri(etiketDilimi).map((x) => etiketler.get(x.no)).filter((x) => x !== undefined));
      const gruplar = [...new Set(bu.map((e) => e.kategori))].sort(grupSirasi);
      doldur(liste,
        el('p', { sinif: 'goruntuUstYazi' }, m('buKesitteBaslik')),
        bu.some((e) => e.otomatik) ? el('p', { sinif: 'soluk kucuk goruntuOtomatikNot' }, m('otomatikNot')) : null,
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
    balonHedefi = null;
    balon.hidden = true;
    if (duzlem === 'aksiyel') bellek.get(set.ad)?.iste(dilimler.aksiyel);
    if (kip === 'voksel') {
      dilimYazisi();
      vokselGuncelle();
      return;
    }
    if (!veri) {
      dilimYazisi();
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
    if (duzlem === 'aksiyel') bellek.get(set.ad)?.iste(dilimler.aksiyel);
    ciz();
  }

  /**
   * Yapının en geniş göründüğü kesite gider (gösterilen düzlemde). Hacmin o bölümü henüz
   * inmemişse yapının ortasına gidilir.
   * @param {GoruntuEtiketi} e
   */
  function enGenisGit(e) {
    for (const d of DUZLEMLER) dilimler[d] = merkezDilimi(e, d);
    const y = bellek.get(set.ad);
    const [, , z0, , , z1] = e.kutu;
    const indi = y && (y.tamam || (duzlem === 'aksiyel' && y.inen.subarray(z0, z1 + 1).every((x) => x === 1)));
    if (y && indi) dilimler[duzlem] = enGenisDilim(y.etiket, set.boyut, duzlem, e);
    if (duzlem === 'aksiyel') y?.iste(dilimler.aksiyel);
    else y?.tumunuIste();
    ciz();
  }

  /**
   * @param {number | null} no
   * @param {boolean} git Dilimi yapının en geniş kesitine götür (aramadan seçilince)
   */
  function sec(no, git) {
    secili = no;
    if (no === null) {
      balonHedefi = null;
      balon.hidden = true;
    }
    const e = no !== null ? etiketler.get(no) : undefined;
    if (e && git) {
      enGenisGit(e);
      bildir();
      return;
    }
    ciz();
    bildir();
  }

  /**
   * Üzerine gelinen yapı değişince kesit yeniden çizilir (beyaz sınır) ve listede satırı vurgulanır.
   * @param {number | null} no
   * @param {boolean} gorselden imleç görüntüde (balon gösterilir)
   */
  function uzerindeYap(no, gorselden) {
    if (no === uzerinde) return;
    uzerinde = no;
    if (!gorselden) {
      balonHedefi = null;
      balon.hidden = true;
    }
    if (veri && kip === 'gezin') tuvalCiz();
    for (const b of yan.querySelectorAll('.goruntuSatir')) b.classList.toggle('uzerinde', Number(/** @type {HTMLElement} */ (b).dataset.no) === no);
  }

  /** İmlecin altındaki etiket. @param {PointerEvent | MouseEvent | { clientX: number, clientY: number }} olay */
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

  // -- Yakınlaştırma ve kaydırma: Ctrl/⌘ + tekerlek, iki parmak; yakınken sürükleyerek kaydırılır.

  function balonKonumla() {
    if (!balonHedefi) {
      balon.hidden = true;
      return;
    }
    const rk = tuvalKabi.getBoundingClientRect();
    const rt = tuval.getBoundingClientRect();
    if (!rk.width || !rk.height || !rt.width || !rt.height) {
      balon.hidden = true;
      return;
    }
    const hedefX = (rt.left - rk.left) + balonHedefi.u * rt.width + balonHedefi.dx;
    const hedefY = (rt.top - rk.top) + balonHedefi.v * rt.height + balonHedefi.dy;
    balon.hidden = false;
    const w = balon.offsetWidth || 120;
    const h = balon.offsetHeight || 28;
    const sol = Math.max(8, Math.min(rk.width - w - 8, hedefX));
    const ust = Math.max(8, Math.min(rk.height - h - 8, hedefY));
    balon.style.left = `${Math.round(sol)}px`;
    balon.style.top = `${Math.round(ust)}px`;
  }
  function donusumUygula() {
    tuval.style.transform = yakin === 1 ? '' : `translate(${kaymaX}px, ${kaymaY}px) scale(${yakin})`;
    tuval.style.touchAction = yakin > 1 ? 'none' : 'pan-y';
    tuvalKabi.classList.toggle('yakin', yakin > 1);
    if (balonHedefi) balonKonumla();
  }
  function yakinSifirla() {
    yakin = 1;
    kaymaX = 0;
    kaymaY = 0;
    donusumUygula();
  }
  /**
   * Ölçeği değiştirir; verilen ekran noktası yerinde kalır.
   * @param {number} yeni @param {number} x @param {number} y
   */
  function yakinlastir(yeni, x, y) {
    const s2 = Math.max(1, Math.min(8, yeni));
    const r = tuvalKabi.getBoundingClientRect();
    const px = x - (r.left + r.width / 2);
    const py = y - (r.top + r.height / 2);
    const qx = (px - kaymaX) / yakin;
    const qy = (py - kaymaY) / yakin;
    yakin = s2;
    kaymaX = s2 === 1 ? 0 : px - s2 * qx;
    kaymaY = s2 === 1 ? 0 : py - s2 * qy;
    donusumUygula();
  }

  /** Dokunan parmaklar ve sürükleme. @type {Map<number, { x: number, y: number }>} */
  const parmaklar = new Map();
  /** @type {{ x: number, y: number, kx: number, ky: number, oynadi: boolean } | null} */
  let surukle = null;
  /** @type {{ uzaklik: number, yakin: number } | null} */
  let kistir = null;
  const uzaklik = () => {
    const [a, b] = [...parmaklar.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  tuval.addEventListener('pointerdown', (olay) => {
    if (kip === 'quiz' || !veri) return;
    if (olay.pointerType === 'mouse' && olay.button !== 0) return;
    // Perde çizgisi resmin üzerinde sürüklenir
    if (perdeYakininda(olay)) {
      perdeSurukleniyor = true;
      perdeOynadi = false;
      tuval.setPointerCapture?.(olay.pointerId);
      return;
    }
    parmaklar.set(olay.pointerId, { x: olay.clientX, y: olay.clientY });
    if (parmaklar.size === 2) {
      kistir = { uzaklik: uzaklik(), yakin };
      surukle = null;
    } else if (yakin > 1) {
      surukle = { x: olay.clientX, y: olay.clientY, kx: kaymaX, ky: kaymaY, oynadi: false };
      tuval.setPointerCapture?.(olay.pointerId);
    }
  });
  const parmakBirak = (/** @type {PointerEvent} */ olay) => {
    if (perdeSurukleniyor) {
      perdeSurukleniyor = false;
      setTimeout(() => { perdeOynadi = false; }, 0);
    }
    const vardi = parmaklar.has(olay.pointerId);
    if (kistir || (surukle?.oynadi && yakin > 1)) tiklamaSiniri = performance.now() + 350;
    parmaklar.delete(olay.pointerId);
    if (parmaklar.size < 2) kistir = null;
    if (parmaklar.size === 1 && yakin > 1) {
      const [p] = parmaklar.values();
      surukle = { x: p.x, y: p.y, kx: kaymaX, ky: kaymaY, oynadi: true };
    } else if (parmaklar.size === 0 && vardi) setTimeout(() => { surukle = null; }, 0);
  };
  tuval.addEventListener('pointerup', parmakBirak);
  tuval.addEventListener('pointercancel', parmakBirak);

  tuval.addEventListener('pointermove', (olay) => {
    if (kip === 'quiz') return;
    if (perdeSurukleniyor) {
      const r = tuval.getBoundingClientRect();
      perdeOynadi = true;
      oranYap(((olay.clientX - r.left) / r.width) * 100);
      balonHedefi = null;
      balon.hidden = true;
      return;
    }
    tuval.style.cursor = perdeYakininda(olay) ? 'ew-resize' : '';
    if (parmaklar.has(olay.pointerId)) parmaklar.set(olay.pointerId, { x: olay.clientX, y: olay.clientY });
    if (kistir && parmaklar.size === 2) {
      const [a, b] = [...parmaklar.values()];
      yakinlastir(kistir.yakin * (uzaklik() / kistir.uzaklik), (a.x + b.x) / 2, (a.y + b.y) / 2);
      return;
    }
    if (surukle && parmaklar.size === 1) {
      const dx = olay.clientX - surukle.x;
      const dy = olay.clientY - surukle.y;
      if (Math.hypot(dx, dy) > 4) surukle.oynadi = true;
      if (surukle.oynadi) {
        kaymaX = surukle.kx + dx;
        kaymaY = surukle.ky + dy;
        balonHedefi = null;
        balon.hidden = true;
        donusumUygula();
        return;
      }
    }
    if (olay.pointerType === 'touch') return;
    if (!adlarAcik) return;
    const no = altindaki(olay);
    const e = no ? etiketler.get(no) : undefined;
    uzerindeYap(e ? no : null, true);
    if (!e) {
      balonHedefi = null;
      balon.hidden = true;
      return;
    }
    balon.textContent = etiketAdi(e);
    balon.lang = etiketDili(e);
    const rt = tuval.getBoundingClientRect();
    balonHedefi = rt.width > 0 && rt.height > 0 ? {
      u: (olay.clientX - rt.left) / rt.width,
      v: (olay.clientY - rt.top) / rt.height,
      dx: 14,
      dy: 14,
    } : null;
    balonKonumla();
  });
  tuval.addEventListener('pointerleave', () => {
    balonHedefi = null;
    balon.hidden = true;
    uzerindeYap(null, false);
  });
  tuval.addEventListener('click', (olay) => {
    if (performance.now() < tiklamaSiniri || kip === 'quiz' || surukle?.oynadi || perdeOynadi || !adlarAcik) return;
    const no = altindaki(olay);
    sec(no ? (no === secili ? null : no) : null, false);
    // Dokunmada balon yapının adını kısa süre gösterir
    const e = no ? etiketler.get(no) : undefined;
    if (e && /** @type {PointerEvent} */ (olay).pointerType === 'touch') {
      balon.textContent = etiketAdi(e);
      balon.lang = etiketDili(e);
      const rt = tuval.getBoundingClientRect();
      balonHedefi = rt.width > 0 && rt.height > 0 ? {
        u: (olay.clientX - rt.left) / rt.width,
        v: (olay.clientY - rt.top) / rt.height,
        dx: 14,
        dy: -34,
      } : null;
      balonKonumla();
    }
  });
  tuval.addEventListener('dblclick', () => yakinSifirla());
  tuval.addEventListener('wheel', (olay) => {
    if (kip === 'quiz') return;
    olay.preventDefault();
    if (olay.ctrlKey || olay.metaKey) {
      yakinlastir(yakin * Math.exp(-olay.deltaY * 0.0025), olay.clientX, olay.clientY);
      return;
    }
    dilimeGit(dilimler[duzlem] + (olay.deltaY > 0 ? 1 : -1));
  }, { passive: false });

  // Klavye: ekran açıkken her yerde çalışır (yazı alanında değilken). ↑ ↓ kesit, PageUp/PageDown
  // 10 kesit, A aksiyel, S sagital, K (İngilizcede C) koronal, Esc seçimi kaldırır.
  document.addEventListener('keydown', (olay) => {
    if (!makale.isConnected || !araKatman.hidden || kip === 'quiz' || olay.defaultPrevented) return;
    const hedef = /** @type {HTMLElement | null} */ (olay.target);
    // Boşluk: füzyonda görüntü ile fotoğraf arasında tümden geçiş (kaydırıcı ya da düğme odaktayken de)
    if (olay.key === ' ' && set.foto && fuzyon && kip === 'gezin' && !olay.ctrlKey && !olay.metaKey && !olay.altKey
      && !(hedef && (hedef.closest('input:not([type=range]), textarea, select, [contenteditable="true"]') || hedef.closest('.goruntuAraKatman')))) {
      olay.preventDefault();
      degistir();
      return;
    }
    if (hedef && (hedef.closest('input, textarea, select, [contenteditable="true"]') || hedef.closest('.goruntuAraKatman'))) return;
    if (olay.ctrlKey || olay.metaKey || olay.altKey) return;
    const adim = /** @type {Record<string, number>} */ ({ ArrowUp: -1, ArrowDown: 1, PageUp: -10, PageDown: 10 })[olay.key];
    if (adim && (kip === 'gezin' || (kip === 'voksel' && vokselKes))) {
      olay.preventDefault();
      dilimeGit(dilimler[duzlem] + adim);
      return;
    }
    if (olay.key === 'Escape' && secili !== null) {
      sec(null, false);
      return;
    }
    if (kip !== 'gezin') return;
    const harf = olay.key.toLocaleLowerCase('tr');
    /** @type {Duzlem | undefined} */
    const d = harf === 'a' ? 'aksiyel' : harf === 'k' || harf === 'c' ? 'koronal' : harf === 's' ? 'sagital' : undefined;
    if (d) {
      olay.preventDefault();
      duzlemSec(d);
    }
  });
  // Odaktaki düğme boşluğun bırakılmasıyla tıklanmasın (boşluk füzyonda "Değiştir"dir)
  document.addEventListener('keyup', (olay) => {
    if (olay.key === ' ' && makale.isConnected && set.foto && fuzyon && kip === 'gezin' && /** @type {HTMLElement | null} */ (olay.target)?.closest('button')) olay.preventDefault();
  });
  // Kutu boyu ya da tarayıcı yakınlaştırması değişince kesit yeniden çizilir; voksel kipinde çizim kendi gözcüsüyle boyutlanır.
  const boyutGozcu = new ResizeObserver(() => { if (veri && kip !== 'voksel') tuvalCiz(); });
  boyutGozcu.observe(sahneKutusu);
  let sonDpr = window.devicePixelRatio || 1;
  window.addEventListener('resize', () => {
    const dpr = window.devicePixelRatio || 1;
    if (dpr !== sonDpr && makale.isConnected && veri && kip !== 'voksel') {
      sonDpr = dpr;
      tuvalCiz();
    }
  });

  /** @param {string} ad @param {boolean} [sessiz] */
  function setSec(ad, sessiz = false) {
    const yeni = dosya.setler.find((s) => s.ad === ad);
    if (!yeni || yeni === set) return;
    set = yeni;
    veri = null;
    secili = null;
    uzerinde = null;
    aramaMetni = '';
    acikVokselGruplari.clear();
    balonHedefi = null;
    balon.hidden = true;
    sonCssEn = 0;
    sonCssBoy = 0;
    yakinSifirla();
    setHazirla();
    if (kip === 'quiz') kip = 'gezin';
    if (!sessiz) {
      yukle();
      ciz();
      bildir();
    }
  }

  // -- Yapı arama katmanı (üstteki "Yapı ara"): bütün incelemelerdeki etiketli yapılar.

  const araKatman = el('div', { sinif: 'goruntuAraKatman', hidden: true, role: 'dialog', 'aria-modal': 'true', 'aria-label': m('ara') });
  function aramaKapat() {
    araKatman.hidden = true;
    araKatman.remove();
    makale.inert = false;
    aramaTetikleyici?.focus();
    aramaTetikleyici = null;
  }
  function aramaAc() {
    aramaTetikleyici = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const kutu = /** @type {HTMLInputElement} */ (el('input', { type: 'search', sinif: 'goruntuAraGenel', placeholder: m('araYerGenel'), 'aria-label': m('ara'), autocomplete: 'off' }));
    const sonuc = el('div', { sinif: 'goruntuAraSonuc' });
    const toplam = new Set(dosya.setler.flatMap((x) => x.etiketler.flatMap((e) => [e.yapi, ...(e.ekYapilar ?? [])]))).size;
    const yaz = () => {
      const q = sadelestir(kutu.value);
      if (q.length < 2) {
        doldur(sonuc, el('p', { sinif: 'soluk' }, m('araAciklama', { n: toplam })), el('p', { sinif: 'soluk' }, m('araEnAz')));
        return;
      }
      const kelimeler = q.split(' ').filter(Boolean);
      const bulunan = dosya.setler.flatMap((x) => x.etiketler.filter((e) => etiketEslesir(e, kelimeler)).map((e) => ({ x, e })))
        .sort((a, b) => etiketAdi(a.e).localeCompare(etiketAdi(b.e), g.dil)).slice(0, 40);
      doldur(sonuc, bulunan.length
        ? el('ul', {}, ...bulunan.map(({ x, e }) => el('li', {}, el('button', {
          type: 'button', sinif: 'goruntuSatir',
          onclick: () => {
            aramaKapat();
            if (kip !== 'gezin') kip = 'gezin';
            if (x.foto && !adlarAcik) adlarAcik = true;
            if (x !== set) setSec(x.ad);
            sec(e.no, true);
          },
        }, el('span', { sinif: 'renkNokta', style: `background:${e.renk}` }), el('span', { lang: etiketDili(e) }, etiketAdi(e)), el('span', { sinif: 'goruntuAraSet' }, x.baslik[g.dil] ?? x.baslik.tr)))))
        : el('p', { sinif: 'soluk' }, m('araSonucYok')));
    };
    kutu.addEventListener('input', yaz);
    kutu.addEventListener('keydown', (olay) => {
      if (olay.key === 'Enter') /** @type {HTMLButtonElement | null} */ (sonuc.querySelector('button'))?.click();
    });
    araKatman.onkeydown = (olay) => {
      if (olay.key === 'Escape') {
        olay.preventDefault();
        olay.stopPropagation();
        aramaKapat();
        return;
      }
      if (olay.key !== 'Tab') return;
      const odaklanabilir = /** @type {HTMLElement[]} */ ([...araKatman.querySelectorAll('input:not([disabled]), button:not([disabled])')]);
      if (!odaklanabilir.length) return;
      const ilk = odaklanabilir[0];
      const son = odaklanabilir[odaklanabilir.length - 1];
      if (olay.shiftKey && (document.activeElement === ilk || !araKatman.contains(document.activeElement))) {
        olay.preventDefault();
        son.focus();
      } else if (!olay.shiftKey && document.activeElement === son) {
        olay.preventDefault();
        ilk.focus();
      }
    };
    doldur(araKatman, el('div', { sinif: 'goruntuAraPencere' },
      el('div', { sinif: 'goruntuAraSatir' }, simge('ara'), kutu, el('button', { type: 'button', sinif: 'goruntuAraVazgec', onclick: () => aramaKapat() }, m('vazgec'))),
      sonuc));
    araKatman.onclick = (olay) => { if (olay.target === araKatman) aramaKapat(); };
    makale.inert = true;
    araKatman.hidden = false;
    document.body.append(araKatman);
    yaz();
    kutu.focus();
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
      el('p', { sinif: 'soluk' }, set.olcekBilinmiyor ? m('olcekBilinmiyor') : m('vokselBoyu', { boyut: vokselBoyu() }), kalin ? ` ${m('kalinKesit')}` : '')));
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
        hapDugme(m(set.olcekBilinmiyor ? 'kabaOlceksiz' : 'kaba'), vokselAyrinti === 'kaba', () => { vokselAyrinti = 'kaba'; vokselCiz(); }),
      ]),
      tek(m('kes'), vokselKes, () => { vokselKes = !vokselKes; vokselDenetimCiz(); vokselGuncelle(vokselKes ? 'kesit' : undefined); }),
      tek(m('kesitGoruntusu'), vokselGoruntu, () => { vokselGoruntu = !vokselGoruntu; vokselDenetimCiz(); vokselGuncelle(); }, !vokselKes),
      hapGrubu(m('duzlem'), DUZLEMLER.map((d) => hapDugme(m(d), d === duzlem, () => { duzlem = d; vokselDenetimCiz(); vokselGuncelle(vokselKes ? 'kesit' : undefined); bildir(); }, !uygun.includes(d)))),
      el('button', {
        type: 'button',
        sinif: 'goruntuTek goruntuYanUstDugme',
        'aria-pressed': String(genisYanAcik),
        onclick: () => { genisYanAcik = !genisYanAcik; genisYanGuncelle(); vokselDenetimCiz(); },
      }, m('yapilar')),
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
      dis: m('grupDis'), hava: m('grupHava'),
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
      const acikMi = acikVokselGruplari.get(kategori) ?? (liste.length <= 12);
      const detay = /** @type {HTMLDetailsElement} */ (el('details', { open: acikMi },
        el('summary', {}, kutu, el('span', {}, /** @type {Record<string, string>} */ (grupAdlari)[kategori] ?? kategori), el('span', { sinif: 'soluk kucuk' }, `${gorunen} / ${liste.length}`)),
        el('ul', {}, ...liste.map((e) => el('li', {},
          el('input', {
            type: 'checkbox', checked: !gizli.has(e.no), 'aria-label': etiketAdi(e),
            onchange: (/** @type {Event} */ olay) => {
              if (/** @type {HTMLInputElement} */ (olay.target).checked) gizli.delete(e.no); else gizli.add(e.no);
              vokselCiz();
            },
          }),
          el('button', { type: 'button', sinif: e.no === secili ? 'goruntuSatir secili' : 'goruntuSatir', 'aria-pressed': String(e.no === secili), onclick: () => sec(e.no === secili ? null : e.no, false) },
            el('span', { sinif: 'renkNokta', style: `background:${e.renk}` }),
            el('span', { lang: etiketDili(e) }, etiketAdi(e))))))));
      detay.addEventListener('toggle', () => acikVokselGruplari.set(kategori, detay.open));
      return detay;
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
    const odakta = yan.contains(document.activeElement);
    tamEkranDugmesi.hidden = true;
    doldur(denetimler, ...setDenetimleri());
    doldur(dilimSatiri);
    konum.hidden = true;
    if (!sorular.length) quizHazirla();
    if (!sorular.length) {
      tuvalKabi.hidden = true;
      doldur(yonler);
      doldur(yan, el('p', {}, m('soruYok')));
      return;
    }
    if (soruNo >= sorular.length) {
      tuvalKabi.hidden = true;
      doldur(yonler);
      const anahtar = enIyiAnahtari(set.ad);
      const onceki = g.depoOku(anahtar, 0);
      if (dogruSayisi > onceki) g.depoYaz(anahtar, dogruSayisi);
      doldur(yan, el('section', { sinif: 'goruntuQuiz' },
        el('p', { sinif: 'quizSonuc' }, m('bitti', { dogru: dogruSayisi, n: sorular.length })),
        el('p', { sinif: 'soluk' }, m('enIyi', { dogru: Math.max(onceki, dogruSayisi), n: sorular.length })),
        el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => { quizHazirla(); ciz(); } }, m('yeniTur'))));
      if (odakta) /** @type {HTMLElement | null} */ (yan.querySelector('.dugme.birincil'))?.focus({ preventScroll: true });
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
    if (odakta) {
      const hedefOdak = yanit === null ? yan.querySelector('.secenek') : yan.querySelector('.dugme.birincil');
      /** @type {HTMLElement | null} */ (hedefOdak)?.focus({ preventScroll: true });
    }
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
            if (s !== set) setSec(s.ad, true);
            break;
          }
        }
      } else if (istenenSet && istenenSet !== set) setSec(istenenSet.ad, true);
      kip = hedef.quiz ? 'quiz' : hedef.voksel ? 'voksel' : 'gezin';
      yakinSifirla();
      if (e) {
        secili = e.no;
        if (set.foto && !adlarAcik) adlarAcik = true;
        for (const d of DUZLEMLER) dilimler[d] = merkezDilimi(e, d);
      } else {
        secili = null;
      }
      // Ekran doğrudan bir kesitle açılır: o kesitin bloğu önce iner (316).
      yukle();
      if (kip !== 'gezin') bellek.get(set.ad)?.tumunuIste();
      if (kip === 'quiz' && veri?.tamam) quizHazirla();
      ciz();
      bildir();
    },
    birak() {
      birakDinleyici?.();
      birakDinleyici = null;
      balonHedefi = null;
      balon.hidden = true;
      aramaKapat();
      // Voksel sekmesinin çizim bağlamı ekrandan çıkınca bırakılır (3B model sahnesi de bir bağlam kullanır).
      vokselSozu?.then((v) => v.birak(), () => {});
    },
  };
}
