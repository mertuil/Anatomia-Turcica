// @ts-check
// Sayfanın başlangıç modülü: ayarları ve dili okur, veriyi ve modelleri yükler,
// arayüz parçalarını (üst çubuk, sahne, katman paneli, kart, quiz, kaynaklar)
// birbirine bağlar. Sahne sistem başına bir model dosyasından oluşur; ilk açılışta
// yalnız AYAR.ilkModeller yüklenir, öbürleri kullanıcı istediğinde gelir.
import { adresCoz, adresKur, sahneMetniCoz } from './adres.js';
import { AYAR, modelDosyaAdi, varlikAdresi } from './ayar.js';
import { ara, aramaDizini } from './arama.js';
import { aramaKur } from './arama-arayuz.js';
import { depoOku, depoYaz } from './depo.js';
import { ARAYUZ_DILLERI, METINLER, adDili, aramaDilleri, arayuzDiliOku, boyutYaz, ceviriOlustur, dilAdresi } from './dil.js';
import { bul, doldur, el, simge } from './dom.js';
import { Gorunum } from './gorunum.js';
import { hataAdresi, hataBagHedefi } from './hata-bildir.js';
import { gosterilecekIsaretler, isaretAdayi, isaretAdi, isaretDizini, isaretGruplari } from './isaret.js';
import { IsaretGorunumu } from './isaret-arayuz.js';
import { kartOlustur } from './kart.js';
import { karsilastirmaPaneli } from './karsilastirma-arayuz.js';
import {
  agKatmanlari, altAyarla, gerekenModeller, ortenAltlar, ilkDurum, kapaliAglar, katmanlariKur, modelBoyutu, modelsizKapat, opaklikAyarla, sistemAyarla,
} from './katman.js';
import { katmanPaneliKur } from './katman-arayuz.js';
import { kaynaklarSayfasi } from './kaynaklar.js';
import { listePaneliKur } from './liste-arayuz.js';
import { modelYukle } from './model.js';
import { QuizArayuz } from './quiz-arayuz.js';
import { Sahne } from './sahne.js';
import { BOLGELER, bolgeCesitleri, bolgeDisi, bolgeTanimi, sahneKur } from './sahneler.js';
import { sahnePaneliKur } from './sahneler-arayuz.js';
import { cihazTercihiniIzle, gecerliTema, temaSec } from './tema.js';
import { adinDili, atlasKartDizini, cocukDizini, dizinKur, jsonIndir, kapsananAglar, kapsananYapilar, kartlariBagla, quizAdaylari, veriYukle, yandaMi, yapiAdi, yapiAglari } from './veri.js';
import { gosterilecekAlanlar, yapismaAdayi, yapismaDizini, yapismaOzeti } from './yapisma.js';
import { ALAN_RENGI, YapismaGorunumu } from './yapisma-arayuz.js';

/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./veri.js').TerimDili} TerimDili
 * @typedef {import('./sahneler.js').SahneKimligi} SahneKimligi
 * @typedef {import('./sahneler.js').Taraf} Taraf
 * @typedef {'gezinti' | 'quiz' | 'kaynaklar' | 'goruntu' | 'levha'} Kip
 * @typedef {import('./yapisma.js').YapismaDizini} YapismaDizini
 * @typedef {import('./kart.js').YapismaBolumu} YapismaBolumu
 * @typedef {import('./isaret.js').IsaretDizini} IsaretDizini
 * @typedef {import('./kart.js').IsaretBolumu} IsaretBolumu
 */

const sorgu = new URLSearchParams(location.search);
/** Arayüz dili: adresteki ?dil=, yoksa tarayıcıda saklanan seçim, yoksa Türkçe (KARARLAR 167). */
const arayuzDili = arayuzDiliOku(location.search, depoOku('dil', null));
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
const bolgeCipi = bul('bolgeCipi');
const sahnelerKabi = bul('sahnePaneli');
const katmanKabi = bul('katmanPaneli');
const listeKabi = bul('listePaneli');
const kesitKabi = bul('kesitPaneli');
const hareketKabi = bul('hareketPaneli');
const vokselKabi = bul('vokselPaneli');
/** Yan panellerin kapları (sahneler, katmanlar, sahnedeki yapılar): aynı anda yalnız biri açıktır. */
const yanKaplar = [sahnelerKabi, katmanKabi, listeKabi, kesitKabi, hareketKabi, vokselKabi];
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
  sahnelerKabi.setAttribute('aria-label', t('sahne.baslik'));
  katmanKabi.setAttribute('aria-label', t('katman.baslik'));
  listeKabi.setAttribute('aria-label', t('liste.baslik'));
  kesitKabi.setAttribute('aria-label', t('arac.kesit'));
  hareketKabi.setAttribute('aria-label', t('arac.hareket'));
  vokselKabi.setAttribute('aria-label', t('arac.voksel'));

  /**
   * Adların dili arayüz dilini izler (159. karar): Türkçe arayüzde Latince (onaylı Türkçe ad
   * kartın başlığının altında), İngilizcede İngilizce. Dil değişince sayfa yeniden açılır.
   * @type {TerimDili}
   */
  const terimDili = adDili(arayuzDili);
  /** @type {Kip} */
  let kip = 'gezinti';
  /** Seçili kayıt; taraf null ise iki taraf birden. @type {{ yapi: Yapi, taraf: 'sag' | 'sol' | null } | null} */
  let secim = null;
  /**
   * Karşılaştırma: seçili yapı (birinci) ile b (ikinci) birlikte gösterilir. b null ise
   * ikinci yapı bekleniyor: modelde tıklanan, aranan ya da listeden seçilen yapı b olur.
   * @type {{ b: { yapi: Yapi, taraf: 'sag' | 'sol' | null } | null, soluk: boolean } | null}
   */
  let karsi = null;
  /**
   * Kurulu hazır sahne (sahneler.js). Katmanlar elle değiştirilince sahne bozulmuş sayılır ve
   * adresten düşer; bölge süzgeci ise kalır.
   * @type {SahneKimligi | null}
   */
  let sahneKimligi = null;
  /**
   * Bölge süzgeci: bölge sahnesi kurulunca açılır, "Bütün vücut" ile kapanır. aglar dışındaki
   * ağlar, katmanları açık olsa da çizilmez (tek tek eklenenler hariç).
   * @type {{ bolge: string, taraf: Taraf | null, aglar: Set<string> } | null}
   */
  let bolgeSuzgeci = null;
  /** En son kurulan sahnenin belirteci: modeller inince kameranın hâlâ o sahneye bakması için. */
  let sonSahne = {};
  let kartDaraltilmis = false;
  /** Yeni yüklenen modellerin ayrıntı düzeyi. @type {string} */
  let duzey = AYAR.ilkDuzey;
  /**
   * Kas yapışma alanlarının verisi (yapisma.js): ilk gerektiğinde indirilir. Yükleme
   * başarısız olursa, başka bir yapı seçilince yeniden denenir (secim: başarısız olduğu seçim).
   * @type {{ durum: 'bekliyor' | 'yukleniyor' } | { durum: 'hata', secim: object | null } | { durum: 'hazir', dizin: YapismaDizini }}
   */
  let yapisma = { durum: 'bekliyor' };
  /**
   * Kemik işaretlerinin verisi (isaret.js): yapışma verisi gibi ilk gerektiğinde indirilir.
   * @type {{ durum: 'bekliyor' | 'yukleniyor' } | { durum: 'hata', secim: object | null } | { durum: 'hazir', dizin: IsaretDizini }}
   */
  let isaret = { durum: 'bekliyor' };
  /** Kartta ya da modelde seçilen kemik işaretinin kimliği; yapı seçimi değişince bırakılır. @type {string | null} */
  let aktifIsaret = null;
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
    const yan = yanKaplar.find((y) => !y.hidden);
    if (yan) {
      // Yan panel dar ekranda alttan açılır (kartın üstünü örter), geniş ekranda solda durur.
      const p = yan.getBoundingClientRect();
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
  const yapismaCizimi = new YapismaGorunumu(sahne);
  const isaretCizimi = new IsaretGorunumu(sahne, atlas);
  // Sayfanın görünümü tema-ilk.js ile açılışta uygulandı; burada yalnız sahnenin soluk
  // malzemesi ona uydurulur ve cihazın tercihi değişirse izlenir.
  gorunum.temaYap(gecerliTema());
  cihazTercihiniIzle((tema) => gorunum.temaYap(tema));

  const veriAdresi = (/** @type {string} */ dosya) => surumlu(varlikAdresi(AYAR.veriTabani, dosya));
  const { temel, yapilar } = await veriYukle({ yapilar: veriAdresi(AYAR.acilisVerisi.yapilar), adlar: veriAdresi(AYAR.acilisVerisi.adlar) });
  const dizin = dizinKur(yapilar, taslak);
  /**
   * Kart dosyası (kart metinleri, kas kartları ve tabloları; 245. karar): açılışta inmez, ilk
   * kart açılınca ya da eklem hareketleri paneli ilk açılınca iner. Gelince kartlar gösterilen
   * kayıtlara eklenir ve açık kart yeniden çizilir. İnemezse kartta bir not çıkar; kart kapanıp
   * yeniden açılınca ya da başka bir kart açılınca yeniden denenir.
   * @type {import('./veri.js').KartTablolari | null}
   */
  let tablolar = null;
  /** @type {Promise<import('./veri.js').KartTablolari> | null} */
  let kartSozu = null;
  /** Kart dosyası inemediğinde açık olan kartın kimliği (aynı kartta yeniden denenmez). */
  let kartHatasi = /** @type {string | null} */ (null);
  const kartlariIste = () => {
    kartSozu ??= jsonIndir(veriAdresi(AYAR.kartlar)).then(
      (dosya) => {
        tablolar = kartlariBagla(dizin.gorunur, dosya, taslak);
        kartHatasi = null;
        panelCiz();
        return tablolar;
      },
      (hata) => {
        kartSozu = null;
        kartHatasi = secim?.yapi.id ?? '';
        panelCiz();
        throw hata;
      },
    );
    return kartSozu;
  };
  const aramaVerisi = aramaDizini(dizin.gorunur);
  const quizDisi = new Set(AYAR.quizDisi);
  /**
   * Baş-Boyun Anatomi Atlası'ndan gelen kartlar (220. karar): kart dosyası gibi açılışta inmez, ilk
   * kart açılınca iner (274); gelince açık kart yeniden çizilir. Yayın görünümünde yalnız onaylılar.
   * İnemezse kart dosyasındaki gibi kartta bir not çıkar ve aynı kartta yeniden denenmez.
   * @type {Map<string, import('./veri.js').AtlasKarti> | null}
   */
  let atlasKartlari = null;
  /** @type {Promise<Map<string, import('./veri.js').AtlasKarti>> | null} */
  let atlasSozu = null;
  const atlasKartlariIste = () => {
    atlasSozu ??= jsonIndir(veriAdresi(AYAR.atlasKartlari)).then(
      (dosya) => {
        const dizi = atlasKartDizini(dosya, taslak);
        atlasKartlari = dizi;
        panelCiz();
        return dizi;
      },
      (hata) => {
        atlasSozu = null;
        kartHatasi = secim?.yapi.id ?? '';
        panelCiz();
        throw hata;
      },
    );
    return atlasSozu;
  };

  // -------------------------------------------------------------------------
  // Görüntüleme (6. faz): set listesi ilk kart açılınca (kartlardaki "Kesit görüntüsü" bağlantısı
  // için) ya da ekran ilk açılınca iner (274); ekranın kodu ve hacim dosyaları ekran ilk açılınca iner.
  // -------------------------------------------------------------------------

  /** Görüntüleme setlerinde etiketi olan yapılar ve tarafları; liste inince kurulur. @type {Map<string, Set<string>> | null} */
  let goruntuYapilari = null;
  /** Liste inemediğinde açık olan kartın kimliği (aynı kartta yeniden denenmez). */
  let goruntuHatasi = /** @type {string | null} */ (null);
  /** @type {Promise<import('./goruntu.js').GoruntuDosyasi> | null} */
  let goruntuSozu = null;
  const goruntuDosyasi = () => {
    goruntuSozu ??= /** @type {Promise<import('./goruntu.js').GoruntuDosyasi>} */ (jsonIndir(veriAdresi(AYAR.goruntu.veri))).then((dosya) => {
      /** @type {Map<string, Set<string>>} */
      const harita = new Map();
      for (const s of dosya.setler) {
        for (const e of s.etiketler) {
          for (const y of [e.yapi, ...(e.ekYapilar ?? [])]) {
            if (!harita.has(y)) harita.set(y, new Set());
            /** @type {Set<string>} */ (harita.get(y)).add(e.taraf ?? 'tek');
          }
        }
      }
      goruntuYapilari = harita;
      if (harita.size) panelCiz();
      return dosya;
    });
    goruntuSozu.catch(() => { goruntuSozu = null; });
    return goruntuSozu;
  };
  /** Görüntüleme ekranının istenen durumu (adresten). @type {{ set: string | null, yapi: string | null, taraf: 'sag' | 'sol' | null, quiz: boolean, voksel: boolean }} */
  let goruntuHedefi = { set: null, yapi: null, taraf: null, quiz: false, voksel: false };
  /** @type {Promise<ReturnType<import('./goruntu-arayuz.js').goruntuEkraniKur>> | null} */
  let goruntuEkrani = null;
  /** Ham yapı kayıtları (adı yayın görünümünde süzülmüş yapılar için Latince ad). @type {Map<string, Yapi> | null} */
  let hamKayitlar = null;
  function goruntuAc() {
    goruntuEkrani ??= Promise.all([goruntuDosyasi(), import('./goruntu-arayuz.js'), import('./goruntu-dil.js')]).then(([dosya, { goruntuEkraniKur }, { goruntuCevirisi }]) => goruntuEkraniKur({
      kap: sayfa,
      m: goruntuCevirisi(arayuzDili),
      dosya,
      dil: arayuzDili,
      adres: (d) => surumlu(varlikAdresi(AYAR.goruntu.taban, d)),
      ad: (id) => {
        const y = dizin.kimlikten.get(id);
        if (y) return { metin: yapiAdi(y, terimDili), dil: adinDili(y, terimDili) };
        hamKayitlar ??= new Map((/** @type {Yapi[]} */ (/** @type {unknown} */ (temel))).map((k) => [k.id, k]));
        const h = hamKayitlar.get(id);
        return h?.ad?.la ? { metin: h.ad.la, dil: 'la' } : null;
      },
      kartAdresi: (yapi, taraf) => adresKur({ kip: 'gezinti', yapi: { id: yapi, taraf } }),
      boyutYaz: (bayt) => boyutYaz(bayt, arayuzDili),
      depoOku,
      depoYaz,
      adresDegisti: (h) => {
        goruntuHedefi = { set: h.set ?? null, yapi: h.yapi ?? null, taraf: h.taraf ?? null, quiz: Boolean(h.quiz), voksel: Boolean(h.voksel) };
        if (kip === 'goruntu') adresYaz();
      },
    }));
    goruntuEkrani.then(
      (ekran) => {
        if (kip === 'goruntu') ekran.goster(goruntuHedefi);
      },
      (hata) => {
        console.error(hata);
        goruntuEkrani = null;
        if (kip === 'goruntu') doldur(sayfa, el('article', { sinif: 'sayfaIc' }, el('p', {}, el('a', { href: '#/', sinif: 'geriBag' }, `← ${t('kaynak.geri')}`)), el('p', {}, t('arac.yuklenemedi'))));
      },
    );
  }
  // -------------------------------------------------------------------------
  // Levhalar (7. faz): levha listesi ve ekranın kodu ekran ilk açılınca iner. Levha yüklü
  // modellerden tarayıcıda çizilir; gereken model yüklü değilse önce o iner.
  // -------------------------------------------------------------------------
  /** Levha ekranının istenen durumu (adresten). @type {{ levha: string | null, kip: import('./adres.js').LevhaKipi }} */
  let levhaHedefi = { levha: null, kip: 'kesfet' };
  /** @type {Promise<ReturnType<import('./levha-arayuz.js').levhaEkraniKur>> | null} */
  let levhaEkrani = null;
  /** @type {Promise<import('./levha-arayuz.js').LevhaDosyasi> | null} */
  let levhaSozu = null;

  /**
   * Levhanın sahnesi: gereken modeller iner (inemezse hata atılır); çizilecek ağlar ve sorulabilir
   * yapılar döner. Gezintideki katman durumuna, gizlenenlere ve seçime dokunmaz. Levhada
   * gizlenen yapılar (ayak sırtını üstten kapatan bacak kemikleri) levhaya girmez. Sahnede saydam
   * çizilen sistemin ağları (damar ve sinir sahnesindeki iskelet) ayrı döner: levhada soluk bağlam
   * olarak, öbür yapıların arkasında çizilir; dokunulmaz, sorulmaz ve `yalniz` onları sınırlamaz.
   * İşaret ve yapışma levhasında yapılar etiketlenmez; onların yerine çizilen kemiklerin
   * işaretleri ya da yapışma alanları öğe olarak döner (levhaIsaretleri, levhaAlanlari).
   * @param {string} metin Sahnenin adresteki yazımı ("bolge/el/kemik/sag")
   * @param {{ gizli: string[], kadrajDisi: string[], yalniz: string[], katmanlar: string[], taraf: 'sag' | 'sol' | null, ekle: string[],
   *   tur: import('./levha-arayuz.js').LevhaTuru | null }} secenek
   *   gizli: bu levhada çizilmeyen yapılar; kadrajDisi: çizilen ama çerçeveyi belirlemeyen yapılar;
   *   yalniz: boş değilse yalnız bu yapılar çizilir (kimlikleriyle); katmanlar: boş değilse yalnız bu alt
   *   katmanların ağları çizilir ("dolasim/arter"); taraf: verilirse çift yapıların yalnız bu yanı çizilir
   *   (taraf seçilemeyen bölgede, boyun kökünde); ekle: sahnenin bölgesi dışından levhaya eklenen yapılar
   *   (baş ve gövde levhalarında boyun yapıları); tur: levhanın türü (yoksa yapı levhası)
   * @returns {Promise<import('./levha-arayuz.js').LevhaSahnesi | null>}
   */
  async function levhaSahnesi(metin, secenek) {
    const kimlik = sahneMetniCoz(metin);
    const kurulum = kimlik ? sahneKur(sahneVerisi, kimlik) : null;
    if (!kurulum) return null;
    const eksik = gerekenModeller(katmanlar, kurulum.durum).filter((m) => !gorunum.modelVar(m));
    if (eksik.length) await modelleriGetir(eksik);
    const kapali = kapaliAglar(katmanlar, kurulum.durum);
    const yapilarinAglari = (/** @type {string[]} */ kimlikler) => new Set(kimlikler.flatMap((id) => {
      const y = dizin.kimlikten.get(id);
      return y ? kapsananAglar(y, dizin.cocuklar) : [];
    }));
    const gizliAglar = yapilarinAglari(secenek.gizli);
    // Başka bölgeden eklenen yapılar sahnenin bölge süzgecini aşar; yalnız ve taraf onları da sınırlar.
    const ekleAglar = yapilarinAglari(secenek.ekle);
    const yalnizAglar = secenek.yalniz.length ? yapilarinAglari(secenek.yalniz) : null;
    const katmanSuzgeci = secenek.katmanlar.length ? new Set(secenek.katmanlar) : null;
    /** @type {Map<string, any>} */
    const aglar = new Map();
    /** Saydam sistemin ağları: levhada soluk bağlam. @type {Map<string, any>} */
    const soluklar = new Map();
    /** Çizime giren model dosyaları: levhanın altındaki atıf satırı için. @type {string[]} */
    const modeller = [];
    for (const [modelAdi, model] of gorunum.modeller) {
      // Ticari olmayan lisanslı model (böbrek) levhaya çizilmez: levha görüntüsü tek lisansla
      // (CC BY-SA 4.0) paylaşılabilsin (LISANSLAR.md, 3. bölüm).
      if (modelAdi.endsWith('-nc')) continue;
      const once = aglar.size + soluklar.size;
      for (const [ad, ag] of model.aglar) {
        if (kapali.has(ad) || gizliAglar.has(ad) || !yandaMi(ad, secenek.taraf) || (kurulum.suzgec && !kurulum.suzgec.has(ad) && !ekleAglar.has(ad))) continue;
        const katman = agKatmani.get(ad);
        if (katman && kurulum.durum.opaklik.has(katman.sistem)) soluklar.set(ad, ag);
        else if ((!yalnizAglar || yalnizAglar.has(ad)) && (!katmanSuzgeci || (katman && katmanSuzgeci.has(katman.alt)))) aglar.set(ad, ag);
      }
      if (aglar.size + soluklar.size > once) modeller.push(modelAdi);
    }
    const cizilen = new Set(aglar.keys());
    const kadrajDisi = new Set([...yapilarinAglari(secenek.kadrajDisi)].filter((a) => cizilen.has(a) || soluklar.has(a)));
    if (secenek.tur === 'isaret') return { aglar, soluklar, adaylar: [], kadrajDisi, modeller, ogeler: await levhaIsaretleri(secenek.yalniz, cizilen) };
    if (secenek.tur === 'yapisma') {
      const ogeler = await levhaAlanlari(secenek.yalniz, cizilen);
      return { aglar, soluklar, adaylar: [], kadrajDisi, modeller: [...modeller, AYAR.yapisma.model], ogeler };
    }
    const adaylar = quizAdaylari(dizin.gorunur, dizin.cocuklar, cizilen, quizDisi)
      .map((y) => ({
        kimlik: y.id, tur: y.tur, aglar: kapsananAglar(y, dizin.cocuklar).filter((a) => cizilen.has(a)),
        kendi: (y.model?.aglar ?? []).some((a) => cizilen.has(a)),
      }));
    return { aglar, soluklar, adaylar, kadrajDisi, modeller };
  }

  /**
   * Kemik işareti levhasının öğeleri: verilen kemiklerin (ve altlarındaki kayıtların) adı
   * denetlenmiş işaretleri, levhada çizilen yandaki noktalarıyla. Değişken (her bireyde
   * bulunmayan) işaretler sorulmaz. Ad, kartın kemik işaretleri listesindeki gibidir (Türkçe
   * arayüzde Latince; 159. karar).
   * @param {string[]} kemikler
   * @param {Set<string>} cizilen levhada çizilen ağlar
   * @returns {Promise<import('./levha-arayuz.js').LevhaOgesi[]>}
   */
  async function levhaIsaretleri(kemikler, cizilen) {
    if (isaret.durum === 'bekliyor' || isaret.durum === 'hata') isaretIndir();
    const dosya = await isaretCizimi.yukle(veriAdresi(AYAR.isaret.veri));
    const idz = isaret.durum === 'hazir' ? isaret.dizin : isaretDizini(dosya, taslak);
    /** @type {import('./levha-arayuz.js').LevhaOgesi[]} */
    const ogeler = [];
    for (const id of kemikler) {
      const kayit = dizin.kimlikten.get(id);
      if (!kayit) continue;
      for (const { isaret: i, noktalar } of gosterilecekIsaretler(idz, kayit, null, dizin.cocuklar)) {
        if (i.degisken) continue;
        const kemik = dizin.kimlikten.get(i.kemik);
        if (!kemik) continue;
        for (const n of noktalar) {
          const taraf = n.taraf === 'tek' ? null : n.taraf;
          const zemin = kapsananAglar(kemik, dizin.cocuklar, taraf).filter((a) => cizilen.has(a));
          if (!zemin.length) continue;
          const { ad, dil } = isaretAdi(i, terimDili);
          ogeler.push({ ad, dil, kart: adresKur({ kip: 'gezinti', yapi: { id: kemik.id, taraf } }), nokta: { konum: n.konum, normal: n.normal, zemin } });
        }
      }
    }
    return ogeler;
  }

  /**
   * Yapışma levhasının öğeleri: verilen kemiklerin (ve altlarındaki kayıtların) üzerindeki
   * origo ve insersiyo alanları, levhada çizilen yandakiler. Aynı kayıtların aynı türdeki alanları
   * tek öğedir (bir kasın iki parçalı origosu). Türü belirsiz alanlar, bağların tutunma yerleri ve
   * adı yayında olmayan kayıtların alanları levhaya girmez.
   * @param {string[]} kemikler
   * @param {Set<string>} cizilen levhada çizilen ağlar
   * @returns {Promise<import('./levha-arayuz.js').LevhaOgesi[]>}
   */
  async function levhaAlanlari(kemikler, cizilen) {
    if (yapisma.durum === 'bekliyor' || yapisma.durum === 'hata') yapismaIndir();
    const dosya = await yapismaCizimi.yukle(veriAdresi(AYAR.yapisma.veri), modelAdresi(AYAR.yapisma.model, duzey));
    const ydz = yapisma.durum === 'hazir' ? yapisma.dizin : yapismaDizini(dosya, taslak);
    /** @type {Map<string, import('./levha-arayuz.js').LevhaOgesi & { ortuAglari: any[] }>} */
    const ogeler = new Map();
    for (const id of kemikler) {
      const kayit = dizin.kimlikten.get(id);
      if (!kayit) continue;
      for (const k of kapsananYapilar(kayit, dizin.cocuklar)) {
        for (const a of ydz.kemikten.get(k.id) ?? []) {
          if (a.tur !== 'origo' && a.tur !== 'insersiyo') continue;
          const ag = yapismaCizimi.aglar.get(a.ag);
          if (!ag || !kapsananAglar(k, dizin.cocuklar, a.taraf).some((x) => cizilen.has(x))) continue;
          const sahipler = a.yapilar.map((y) => dizin.kimlikten.get(y)).filter((y) => y !== undefined);
          if (!sahipler.length) continue;
          const anahtar = `${a.tur}:${sahipler.map((y) => y.id).join(',')}`;
          let o = ogeler.get(anahtar);
          if (!o) {
            o = {
              ad: sahipler.map((y) => yapiAdi(y, terimDili)).join(', '), dil: adinDili(sahipler[0], terimDili),
              kart: adresKur({ kip: 'gezinti', yapi: { id: sahipler[0].id, taraf: null } }), tur: a.tur, renk: ALAN_RENGI[a.tur], ortuAglari: [],
            };
            ogeler.set(anahtar, o);
          }
          o.ortuAglari.push(ag);
        }
      }
    }
    return [...ogeler.values()];
  }

  function levhaAc() {
    levhaSozu ??= /** @type {Promise<import('./levha-arayuz.js').LevhaDosyasi>} */ (jsonIndir(veriAdresi(AYAR.levhalar)));
    levhaSozu.catch(() => { levhaSozu = null; });
    levhaEkrani ??= Promise.all([levhaSozu, import('./levha-arayuz.js'), import('./levha-dil.js')]).then(([dosya, { levhaEkraniKur }, { levhaCevirisi }]) => levhaEkraniKur({
      kap: sayfa,
      m: levhaCevirisi(arayuzDili),
      dosya,
      dil: arayuzDili,
      cizici: sahne.cizici,
      sahne: sahne.sahne,
      geriYukle: () => gorunum.uygula(),
      sahneHazirla: levhaSahnesi,
      ad: (id) => {
        const y = dizin.kimlikten.get(id);
        return y ? { metin: yapiAdi(y, terimDili), dil: adinDili(y, terimDili) } : null;
      },
      kartAdresi: (id) => adresKur({ kip: 'gezinti', yapi: { id, taraf: null } }),
      depoOku,
      depoYaz,
      adresDegisti: (h) => {
        levhaHedefi = { levha: h.levha, kip: h.kip };
        if (kip === 'levha') adresYaz();
      },
    }));
    levhaEkrani.then(
      (ekran) => {
        if (kip === 'levha') ekran.goster(levhaHedefi);
      },
      (hata) => {
        console.error(hata);
        levhaEkrani = null;
        if (kip === 'levha') doldur(sayfa, el('article', { sinif: 'sayfaIc' }, el('p', {}, el('a', { href: '#/', sinif: 'geriBag' }, `← ${t('kaynak.geri')}`)), el('p', {}, t('arac.yuklenemedi'))));
      },
    );
  }

  /** Kartın "Kesit görüntüsü" bağlantısı: yapının (ve tarafının) etiketi varsa. @param {Yapi} yapi @param {'sag' | 'sol' | null} taraf */
  function goruntuAdresi(yapi, taraf) {
    const taraflar = goruntuYapilari?.get(yapi.id);
    if (!taraflar) return null;
    const t2 = taraf && (taraflar.has(taraf) || taraflar.has('tek')) ? taraf : null;
    return adresKur({ kip: 'goruntu', set: '-', yapi: { id: yapi.id, taraf: t2 }, quiz: false });
  }

  // Katmanlar: sistemler ve alt katmanları. Adı yayınlanmayan yapıların ağları da
  // katmanındadır (bağlam olarak çizilir), bu yüzden yapı dosyasının ham kayıtlarından kurulur.
  const katmanlar = katmanlariKur(temel);
  const agKatmani = agKatmanlari(katmanlar);
  const sahneVerisi = { temel, katmanlar, agKatmani };
  let katmanDurumu = ilkDurum(katmanlar, AYAR.ilkModeller);
  /**
   * Katmanı kapalıyken tek tek sahneye eklenmiş ağlar (aramadan, adresten ya da karttaki
   * bağlantıdan seçilen yapı). Katmanı açılıp kapatılınca listeden düşer.
   * @type {Set<string>}
   */
  let ekli = new Set();
  gorunum.secilebilir = new Set(dizin.agdan.keys());
  gorunum.agSistemi = new Map([...agKatmani].map(([ag, k]) => [ag, k.sistem]));
  // Kas yapışma alanlarını arkalarında kalınca örten ağlar: iskelet (alanların durduğu başka
  // sistemdeki kıkırdaklar, yapışma verisi inince eklenir).
  gorunum.ortucu = new Set([...agKatmani].filter(([, k]) => k.sistem === 'iskelet').map(([ag]) => ag));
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

  // Dil düğmesi (159. karar): arayüzün ve adların dili birlikte değişir. Her seçenek kendi
  // dilinde adlandırılır ("Türkçe", "English") ki öbür dili konuşan da bulabilsin.
  const dilSecici = el('div', { sinif: 'dilSecici', role: 'group', 'aria-label': t('dil') });
  for (const dil of ARAYUZ_DILLERI) {
    const ad = METINLER[dil][`dil.${dil}`];
    dilSecici.append(el('button', { type: 'button', lang: dil, title: ad, 'aria-label': ad, 'aria-pressed': String(dil === arayuzDili), onclick: () => dilSec(dil) }, dil.toUpperCase()));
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
    bul: (metin) => ara(aramaVerisi, metin, { dil: aramaDilleri(arayuzDili), sinir: 12 }),
    terimDili: () => terimDili,
    sec: (yapi) => {
      if (kip !== 'gezinti') return;
      if (karsi) karsiSec(yapi, null);
      else sec(yapi, null, { odakla: true });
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
    // Kartı açık yapı varsa bildirim ona göre doldurulur.
    const hataMenu = hataBagi(kip === 'gezinti' ? secim : null);
    doldur(
      menu,
      kip === 'quiz'
        ? el('a', { href: '#/' }, simge('kapat'), el('span', {}, t('quiz.cik')))
        : el('a', { href: '#/quiz' }, simge('quiz'), el('span', {}, t('menu.quiz'))),
      kip === 'goruntu' ? null : el('a', { href: '#/goruntu' }, simge('goruntu'), el('span', {}, t('menu.goruntu'))),
      kip === 'levha' ? null : el('a', { href: '#/levha' }, simge('levha'), el('span', {}, t('menu.levha'))),
      el(
        'button',
        { type: 'button', disabled: yuklemeSayisi > 0, onclick: () => { menuAc(false); duzeyDegistir(duzey === 'hafif' ? 'ayrintili' : 'hafif'); } },
        simge('ayrinti'),
        el('span', {}, duzey === 'hafif' ? t('menu.ayrintili', { boyut: boyutYaz(ayrintiliBoyut, arayuzDili) }) : t('menu.hafif')),
      ),
      el(
        'button',
        {
          type: 'button',
          onclick: () => {
            menuAc(false);
            const yeni = gecerliTema() === 'koyu' ? 'acik' : 'koyu';
            temaSec(yeni);
            gorunum.temaYap(yeni);
          },
        },
        simge('tema'),
        el('span', {}, gecerliTema() === 'koyu' ? t('menu.acik') : t('menu.koyu')),
      ),
      el('a', { href: '#/kaynaklar' }, simge('bilgi'), el('span', {}, t('menu.kaynaklar'))),
      hataMenu ? el('a', { href: hataMenu, ...hataBagHedefi(hataMenu), title: t('hata.ipucu') }, simge('hata'), el('span', {}, t('hata.bildir'))) : null,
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
  /**
   * Yan paneli açıp kapatan araç düğmesi.
   * @param {'sahne' | 'katman' | 'liste' | 'kesit' | 'hareket' | 'voksel'} ad
   * @param {Parameters<typeof simge>[0]} simgeAdi
   * @param {string} baslik
   * @param {string} kapKimligi
   */
  const yanDugmesi = (ad, simgeAdi, baslik, kapKimligi) => {
    const d = aracDugmesi(simgeAdi, baslik, () => yanPanelAc(ad, !yanPanelAcik(ad)));
    d.id = `${ad}Dugme`;
    d.setAttribute('aria-controls', kapKimligi);
    d.setAttribute('aria-expanded', 'false');
    return d;
  };
  const dugmeSahne = yanDugmesi('sahne', 'sahne', t('sahne.baslik'), 'sahnePaneli');
  const dugmeKatman = yanDugmesi('katman', 'katman', t('katman.baslik'), 'katmanPaneli');
  const dugmeListe = yanDugmesi('liste', 'liste', t('liste.baslik'), 'listePaneli');
  const dugmeKesit = yanDugmesi('kesit', 'kesit', t('arac.kesit'), 'kesitPaneli');
  const dugmeHareket = yanDugmesi('hareket', 'hareket', t('arac.hareket'), 'hareketPaneli');
  const dugmeVoksel = yanDugmesi('voksel', 'voksel', t('arac.voksel'), 'vokselPaneli');
  const dugmeOn = aracDugmesi('on', t('arac.onGorunum'), () => sahne.ondenBak(gorunum.kutu(gorunum.gorunenler())));
  const dugmeTumu = /** @type {HTMLButtonElement} */ (aracDugmesi('goster', t('arac.tumu'), () => { gorunum.tumunuGoster(); gorunurlukDegisti(); }));
  const dugmeGeri = /** @type {HTMLButtonElement} */ (aracDugmesi('geri', t('arac.geriAl'), () => { gorunum.geriAl(); gorunurlukDegisti(); }));
  doldur(araclar, dugmeSahne, dugmeKatman, dugmeListe, dugmeKesit, dugmeHareket, dugmeVoksel, dugmeOn, dugmeTumu, dugmeGeri);

  // -------------------------------------------------------------------------
  // Kesit ve eklem hareketleri (5. faz): kodları ve verileri ilk açılışta inmez, panel ilk
  // açılınca yüklenir (belgeler/KARARLAR.md, 201).
  // -------------------------------------------------------------------------

  /**
   * İsteğe bağlı yüklenen yan panel: ilk açılışta modülünü yükler, o sırada "Yükleniyor" yazar.
   * @template {{ ac: (acik: boolean) => void, acik: () => boolean, ciz: () => void, birak: () => void, etkin: () => boolean }} P
   * @param {HTMLElement} kap
   * @param {() => Promise<P>} yukle
   */
  function tembelPanel(kap, yukle) {
    /** @type {P | null} */
    let gercek = null;
    /** @type {Promise<P> | null} */
    let yukleniyor = null;
    return {
      /** @param {boolean} acik */
      ac(acik) {
        if (gercek) {
          gercek.ac(acik);
          return;
        }
        kap.hidden = !acik;
        if (!acik) return;
        doldur(kap, el('p', { sinif: 'listeBos' }, t('arac.yukleniyor')));
        if (!yukleniyor) {
          const y = yukle();
          yukleniyor = y;
          y.catch(() => {
            if (yukleniyor === y) yukleniyor = null;
          });
        }
        yukleniyor.then(
          (p) => {
            gercek = p;
            if (!kap.hidden) p.ac(true);
          },
          (hata) => {
            console.error(hata);
            if (!kap.hidden) doldur(kap, el('p', { sinif: 'listeBos' }, t('arac.yuklenemedi')));
          },
        );
      },
      acik: () => !kap.hidden,
      ciz: () => gercek?.ciz(),
      birak: () => gercek?.birak(),
      etkin: () => gercek?.etkin() ?? false,
    };
  }

  /** Araç panellerinin metinleri (arac-dil.js), panellerle birlikte yüklenir. */
  const aracMetinleri = () => import('./arac-dil.js').then((md) => md.aracCevirisi(arayuzDili));

  const kesitPaneli = tembelPanel(kesitKabi, async () => {
    const [{ kesitPaneliKur }, m] = await Promise.all([import('./kesit-arayuz.js'), aracMetinleri()]);
    return kesitPaneliKur({
      kap: kesitKabi, m, sahne, gorunum,
      kapat: () => {
        yanPanelAc('kesit', false);
        dugmeKesit.focus({ preventScroll: true });
      },
      degisti: araclariGuncelle,
    });
  });

  /** Yapı dosyasının ham kayıtlarından alt kayıt dizini (hareket eden kemiklerin ağları için). */
  /** @type {{ kimlikten: Map<string, Yapi>, cocuklar: Map<string, Yapi[]> } | null} */
  let temelDizin = null;
  const temelDizini = () => {
    if (!temelDizin) {
      const kayitlar = /** @type {Yapi[]} */ (/** @type {unknown} */ (temel));
      temelDizin = { kimlikten: new Map(kayitlar.map((y) => [y.id, y])), cocuklar: cocukDizini(kayitlar) };
    }
    return temelDizin;
  };
  /** @type {WeakMap<object, YapismaDizini>} */
  const yapismaDizinleri = new WeakMap();

  const hareketPaneli = tembelPanel(hareketKabi, async () => {
    const [{ hareketPaneliKur }, m] = await Promise.all([import('./hareket-arayuz.js'), aracMetinleri()]);
    return hareketPaneliKur({
      kap: hareketKabi, m, dil: arayuzDili, sahne, gorunum, taslak,
      kasTerimleri: (await kartlariIste()).kasTerimleri ?? { roller: {}, eklemler: {}, hareketler: {} },
      kayitlar: dizin.gorunur,
      yapiAdi: (yapi) => yapiAdi(yapi, terimDili),
      kimlikten: (id) => dizin.kimlikten.get(id),
      kemikAglari: (id, taraf) => {
        const d = temelDizini();
        const yapi = d.kimlikten.get(id);
        return yapi ? kapsananAglar(yapi, d.cocuklar, taraf) : [];
      },
      altKimlikler: (id) => {
        const d = temelDizini();
        const sonuc = new Set([id]);
        const yigin = [id];
        while (yigin.length) for (const c of d.cocuklar.get(/** @type {string} */ (yigin.pop())) ?? []) if (!sonuc.has(c.id)) { sonuc.add(c.id); yigin.push(c.id); }
        return sonuc;
      },
      kasAlanlari: (kas, taraf, dosya) => {
        let yd = yapismaDizinleri.get(dosya);
        if (!yd) {
          yd = yapisma.durum === 'hazir' ? yapisma.dizin : yapismaDizini(dosya, taslak);
          yapismaDizinleri.set(dosya, yd);
        }
        return gosterilecekAlanlar(yd, kas, taraf, dizin.kimlikten, dizin.cocuklar);
      },
      hareketVerisi: () => jsonIndir(veriAdresi(AYAR.hareket.veri)),
      isaretVerisi: () => {
        if (isaret.durum === 'bekliyor' || isaret.durum === 'hata') isaretIndir();
        return isaretCizimi.yukle(veriAdresi(AYAR.isaret.veri));
      },
      yapismaVerisi: () => {
        if (yapisma.durum === 'bekliyor' || yapisma.durum === 'hata') yapismaIndir();
        return yapismaCizimi.yukle(veriAdresi(AYAR.yapisma.veri), modelAdresi(AYAR.yapisma.model, duzey));
      },
      yapismaCizimi,
      iskeletSahnesi: async () => {
        if (kip !== 'gezinti') return;
        if (!(sahneKimligi?.tur === 'sistem' && sahneKimligi.sistem === 'iskelet') || bolgeSuzgeci) sahneUygula({ tur: 'sistem', sistem: 'iskelet' });
        await katmanModelleriniGetir();
      },
      kapat: () => {
        yanPanelAc('hareket', false);
        dugmeHareket.focus({ preventScroll: true });
      },
      degisti: () => {
        araclariGuncelle();
        yapismaGuncelle();
        isaretGuncelle();
      },
    });
  });

  // Küp (voksel) görünümü (7. faz): kodu ilk açılışta inmez, panel ilk açılınca yüklenir.
  const vokselPaneli = tembelPanel(vokselKabi, async () => {
    const [{ vokselPaneliKur }, m] = await Promise.all([import('./voksel-arayuz.js'), aracMetinleri()]);
    return vokselPaneliKur({
      kap: vokselKabi, m, dil: arayuzDili, gorunum,
      kapat: () => {
        yanPanelAc('voksel', false);
        dugmeVoksel.focus({ preventScroll: true });
      },
      degisti: araclariGuncelle,
    });
  });

  function araclariGuncelle() {
    const quizde = kip === 'quiz';
    dugmeSahne.hidden = quizde;
    dugmeKatman.hidden = quizde;
    dugmeListe.hidden = quizde;
    dugmeKesit.hidden = quizde;
    dugmeHareket.hidden = quizde;
    dugmeVoksel.hidden = quizde;
    // Kesit ve küpler panel kapalıyken de kalır: düğme modelin kesili ya da küplü olduğunu gösterir.
    const kesili = kesitPaneli.etkin();
    dugmeKesit.classList.toggle('etkin', kesili);
    const kesitAdi = t(kesili ? 'arac.kesitAcik' : 'arac.kesit');
    dugmeKesit.title = kesitAdi;
    dugmeKesit.setAttribute('aria-label', kesitAdi);
    const kuplu = vokselPaneli.etkin();
    dugmeVoksel.classList.toggle('etkin', kuplu);
    const vokselAdi = t(kuplu ? 'arac.vokselAcik' : 'arac.voksel');
    dugmeVoksel.title = vokselAdi;
    dugmeVoksel.setAttribute('aria-label', vokselAdi);
    dugmeTumu.hidden = quizde;
    dugmeGeri.hidden = quizde;
    dugmeTumu.disabled = gorunum.gizli.size === 0;
    dugmeGeri.disabled = gorunum.geriYigini.length === 0;
  }

  function gorunurlukDegisti() {
    araclariGuncelle();
    if (kip === 'gezinti' && secim) panelCiz();
    listePaneli.ciz();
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
        listePaneli.ciz();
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

  /**
   * Ağ, tek tek eklenmeden çiziliyor mu: katmanı açık ve (bölge süzgeci varsa) bölgenin içinde.
   * Katmanı bilinmeyen ağ açık sayılır.
   * @param {string} ag
   */
  function katmanAcik(ag) {
    const katmanda = !kapaliAglar(katmanlar, katmanDurumu).has(ag);
    return katmanda && (!bolgeSuzgeci || bolgeSuzgeci.aglar.has(ag));
  }

  /** Çizilmeyecek ağlar: katmanı kapalı olanlar ve bölge süzgecinin dışında kalanlar. */
  function cizilmeyenler() {
    const kapali = kapaliAglar(katmanlar, katmanDurumu, ekli);
    if (bolgeSuzgeci) for (const ag of bolgeDisi(agKatmani.keys(), bolgeSuzgeci.aglar, ekli)) kapali.add(ag);
    return kapali;
  }

  /** Katman durumunu sahneye ve panellere yansıtır. */
  function katmanUygula() {
    const kapali = cizilmeyenler();
    gorunum.kapaliYap(kapali);
    // Seçili yapının hiçbir ağı çizilmiyorsa (katmanı kapatıldı) seçim kalkar.
    if (secim && kip === 'gezinti') {
      const aglar = kapsananAglar(secim.yapi, dizin.cocuklar, secim.taraf);
      if (aglar.length && aglar.every((a) => kapali.has(a))) secimiKaldir();
    }
    // Karşılaştırmadaki ikinci yapı için de aynısı: karşılaştırma yeni bir ikinci yapı bekler.
    if (karsi?.b) {
      const aglar = kapsananAglar(karsi.b.yapi, dizin.cocuklar, karsi.b.taraf);
      if (aglar.length && aglar.every((a) => kapali.has(a))) {
        karsi.b = null;
        karsiUygula();
        panelCiz();
        adresYaz();
      }
    }
    katmanPaneli.ciz();
    listePaneli.ciz();
    sahnePaneli.ciz();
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
    if (kip === 'quiz') quiz.modellerGeldi(); // serbest turda adaylar yeniden belirlenir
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
    sahneBozuldu();
    katmanUygula();
    katmanModelleriniGetir();
  }

  /** @param {string} alt @param {boolean} acik */
  function altDegistir(alt, acik) {
    katmanDurumu = altAyarla(katmanlar, katmanDurumu, alt, acik);
    ekliBirak((k) => k.alt === alt);
    // Açılan alt katmanın yerine geçen alt katmanlar kapanır (kadın iç genital organları açıkken
    // "Erkek genital organları" işaretlenirse kadın organları kapanır).
    if (acik) yerineGecenleriKapat(katmanlar.flatMap((k) => k.altlar).find((a) => a.id === alt)?.aglar ?? []);
    sahneBozuldu();
    katmanUygula();
    katmanModelleriniGetir();
  }

  /**
   * Verilen ağları sahnede görünür kılar: katmanı kapalı olanlar tek tek eklenir,
   * gizlenmiş olanlar gösterilir. Aramadan seçilen yapı böyle sahneye gelir.
   * @param {string[]} aglar
   */
  function gorunurYap(aglar) {
    // İstenen yapının yerine geçen alt katman (karaciğer için segmentler, prostat için kadın
    // organları) açıksa ya da tek tek eklenmişse kapanır; yoksa istenen yapı çizilmez.
    const degisti = yerineGecenleriKapat(aglar);
    const eklenecek = aglar.filter((a) => !katmanAcik(a) && !ekli.has(a));
    if (eklenecek.length) ekli = new Set([...ekli, ...eklenecek]);
    if (degisti || eklenecek.length) katmanUygula();
    if (gorunum.gizli.size) {
      gorunum.goster(aglar);
      araclariGuncelle();
    }
  }

  /**
   * Verilen ağların yerine geçen alt katmanları kapatır ve onlardan tek tek eklenmiş ağları
   * bırakır (katman.js, ortenAltlar). Bir şey değiştiyse true döner.
   * @param {string[]} aglar
   */
  function yerineGecenleriKapat(aglar) {
    let degisti = false;
    for (const a of ortenAltlar(katmanlar, aglar)) {
      if (katmanDurumu.acik.has(a.sistem) && !katmanDurumu.altKapali.has(a.id)) {
        katmanDurumu = altAyarla(katmanlar, katmanDurumu, a.id, false);
        degisti = true;
      }
      const once = ekli.size;
      ekliBirak((k) => k.alt === a.id);
      if (ekli.size !== once) degisti = true;
    }
    return degisti;
  }

  const katmanPaneli = katmanPaneliKur({
    kap: katmanKabi,
    t,
    arayuzDili,
    katmanlar,
    durum: () => katmanDurumu,
    kapali: () => kapaliAglar(katmanlar, katmanDurumu, ekli),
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
        yanPanelAc('katman', false);
        dugmeKatman.focus({ preventScroll: true });
      },
    },
  });

  // -------------------------------------------------------------------------
  // Sahnedeki yapılar ve yan paneller
  // -------------------------------------------------------------------------

  /** Dar ekranda yan panel ve kart alttan açılır, biri öbürünü örter. */
  const darEkran = () => window.matchMedia?.('(max-width: 819px)').matches === true;

  const listePaneli = listePaneliKur({
    kap: listeKabi,
    t,
    yapilar: dizin.secilebilir,
    terimDili: () => terimDili,
    sahnede: (ag) => gorunum.aglar.has(ag) && !gorunum.kapali.has(ag),
    gizli: (ag) => gorunum.gizli.has(ag),
    secili: (ag) => gorunum.secili.has(ag),
    sistemi: (ag) => agKatmani.get(ag)?.sistem,
    olay: {
      sec: (yapi) => {
        if (karsi) karsiSec(yapi, null);
        else sec(yapi, null, { odakla: true });
        // Dar ekranda liste kartın üstünü örter: seçilen yapının kartı görünsün diye kapanır.
        if (darEkran()) yanPanelAc('liste', false);
      },
      gizle: (aglar, gizle) => {
        if (gizle) gorunum.gizle(aglar);
        else gorunum.goster(aglar);
        gorunurlukDegisti();
      },
      kapat: () => {
        yanPanelAc('liste', false);
        dugmeListe.focus({ preventScroll: true });
      },
    },
  });

  /** Bölgelerde sunulan sahne çeşitleri (bir kez hesaplanır). @type {Map<string, string[]>} */
  const cesitBellegi = new Map();
  /** @param {string} bolge */
  function sunulanCesitler(bolge) {
    let c = cesitBellegi.get(bolge);
    if (!c) {
      c = bolgeCesitleri(sahneVerisi, bolge);
      cesitBellegi.set(bolge, c);
    }
    return c;
  }

  const sahnePaneli = sahnePaneliKur({
    kap: sahnelerKabi,
    t,
    sistemler: katmanlar.map((k) => k.sistem).filter((sistem) => sahneKur(sahneVerisi, { tur: 'sistem', sistem }) !== null),
    bolgeler: BOLGELER,
    cesitler: sunulanCesitler,
    etkin: () => ({
      sistem: sahneKimligi?.tur === 'sistem' ? sahneKimligi.sistem : null,
      bolge: bolgeSuzgeci
        ? { id: bolgeSuzgeci.bolge, cesit: sahneKimligi?.tur === 'bolge' ? sahneKimligi.cesit : null, taraf: bolgeSuzgeci.taraf }
        : null,
    }),
    olay: {
      sistem: (sistem) => sahneUygula({ tur: 'sistem', sistem }),
      bolge: (bolge, cesit, taraf) => sahneUygula({ tur: 'bolge', bolge, cesit, taraf }),
      butun: () => bolgeyiKaldir(),
      kapat: () => {
        yanPanelAc('sahne', false);
        dugmeSahne.focus({ preventScroll: true });
      },
    },
  });

  const yanPaneller = /** @type {const} */ ({
    sahne: { panel: sahnePaneli, dugme: dugmeSahne, kap: sahnelerKabi },
    katman: { panel: katmanPaneli, dugme: dugmeKatman, kap: katmanKabi },
    liste: { panel: listePaneli, dugme: dugmeListe, kap: listeKabi },
    kesit: { panel: kesitPaneli, dugme: dugmeKesit, kap: kesitKabi },
    hareket: { panel: hareketPaneli, dugme: dugmeHareket, kap: hareketKabi },
    voksel: { panel: vokselPaneli, dugme: dugmeVoksel, kap: vokselKabi },
  });

  /** @param {keyof typeof yanPaneller} ad */
  const yanPanelAcik = (ad) => yanPaneller[ad].panel.acik();

  /** Açık yan panelin adı. @returns {keyof typeof yanPaneller | null} */
  function acikYanPanel() {
    for (const ad of /** @type {(keyof typeof yanPaneller)[]} */ (Object.keys(yanPaneller))) if (yanPanelAcik(ad)) return ad;
    return null;
  }

  /**
   * Yan paneli açar ya da kapatır; açılırken öbürleri kapanır.
   * @param {keyof typeof yanPaneller} ad
   * @param {boolean} ac
   */
  function yanPanelAc(ad, ac) {
    for (const [digeri, y] of Object.entries(yanPaneller)) {
      const acilacak = digeri === ad && ac;
      if (y.panel.acik() !== acilacak) y.panel.ac(acilacak);
      y.dugme.setAttribute('aria-expanded', String(acilacak));
    }
  }

  // -------------------------------------------------------------------------
  // Hazır sahneler: sistem ve bölge sahneleri
  // -------------------------------------------------------------------------

  /** Sahnenin okunur adı (sayfa başlığında). @param {SahneKimligi} s */
  function sahneAdi(s) {
    if (s.tur === 'sistem') return t(`sistem.${s.sistem}`);
    const parcalar = [t(`bolge.${s.bolge}`)];
    if (s.taraf) parcalar.push(t(`taraf.${s.taraf}`));
    parcalar.push(t(`sahneCesidi.${s.cesit}`));
    return parcalar.join(' · ');
  }

  /** Sahnenin üstündeki bölge yaftası: süzgeç açıkken bölgenin adı ve süzgeci kaldıran düğme. */
  function bolgeCipiCiz() {
    if (!bolgeSuzgeci || kip !== 'gezinti') {
      bolgeCipi.hidden = true;
      doldur(bolgeCipi);
      return;
    }
    const ad = t(`bolge.${bolgeSuzgeci.bolge}`);
    const yer = bolgeSuzgeci.taraf ? `${ad} · ${t(`taraf.${bolgeSuzgeci.taraf}`)}` : ad;
    doldur(
      bolgeCipi,
      el('span', {}, t('sahne.bolgeCipi', { ad: yer })),
      el(
        'button',
        {
          type: 'button', sinif: 'simgeDugme', id: 'bolgeCipiKapat', 'aria-label': t('sahne.butun'), title: t('sahne.butun'),
          onclick: () => {
            bolgeyiKaldir();
            dugmeSahne.focus({ preventScroll: true });
          },
        },
        simge('kapat'),
      ),
    );
    bolgeCipi.hidden = false;
  }

  /** Katmanlar elle değiştirildi: kurulu sahne adresten düşer; bölge süzgeci kalır. */
  function sahneBozuldu() {
    sonSahne = {};
    if (!sahneKimligi) return;
    sahneKimligi = null;
    adresYaz();
  }

  /**
   * Hazır sahneyi kurar: seçim ve karşılaştırma kalkar, gizlenenler ve tek tek eklenenler
   * bırakılır, katmanlar sahneye göre açılır, bölge sahnesinde bölge süzgeci kurulur ve kamera
   * sahnenin asıl yapılarına bakar. Gereken modeller yüklü değilse indirilir; inince kamera
   * yeniden yerleşir (bu arada kullanıcı kamerayı oynatmadıysa).
   * Quiz de ünitelerin sahnesini bununla kurar (quizIcin); o zaman kip değişmez, adres #/quiz kalır.
   * @param {SahneKimligi} kimlik
   * @param {boolean} [quizIcin]
   * @returns {boolean} Sahne kurulduysa true (bilinmeyen sahnede false)
   */
  function sahneUygula(kimlik, quizIcin = false) {
    if (kip !== (quizIcin ? 'quiz' : 'gezinti')) return false;
    const kurulum = sahneKur(sahneVerisi, kimlik);
    if (!kurulum) return false;
    karsiBirak();
    secimiKaldir();
    ekli = new Set();
    gorunum.gorunurluguSifirla();
    katmanDurumu = kurulum.durum;
    gorunum.opaklikYap(katmanDurumu.opaklik);
    // Taraf seçilemeyen bölgede (baş, gövde) taraf yok sayılır; adres de tarafsız yazılır.
    const kurulan = kimlik.tur === 'bolge' && !bolgeTanimi(kimlik.bolge)?.tarafli ? { ...kimlik, taraf: null } : kimlik;
    bolgeSuzgeci = kurulan.tur === 'bolge' && kurulum.suzgec ? { bolge: kurulan.bolge, taraf: kurulan.taraf, aglar: kurulum.suzgec } : null;
    sahneKimligi = kurulan;
    katmanUygula();
    bolgeCipiCiz();
    adresYaz();
    const belirtec = {};
    sonSahne = belirtec;
    const bak = () => {
      const cizilen = (/** @type {string} */ ag) => gorunum.aglar.has(ag) && !gorunum.kapali.has(ag);
      let aglar = kurulum.odak.filter(cizilen);
      // Asıl yapıların modeli henüz inmediyse şimdilik görünenlere (bölgenin kemiklerine) bakılır.
      if (!aglar.length) aglar = gorunum.gorunenler();
      if (aglar.length) sahne.sahneyeBak(gorunum.kutu(aglar), kurulum.yon);
    };
    bak();
    if (gerekenModeller(katmanlar, katmanDurumu).some((m) => !gorunum.modelVar(m))) {
      const hareket = sahne.elleHareket;
      katmanModelleriniGetir().then(() => {
        if (sonSahne === belirtec && sahne.elleHareket === hareket && kip === 'gezinti' && !secim) bak();
      });
    }
    return true;
  }

  /** Bölge süzgecini kaldırır: açık katmanlar bütün vücutta çizilir, kamera önden bütüne bakar. */
  function bolgeyiKaldir() {
    if (!bolgeSuzgeci) return;
    bolgeSuzgeci = null;
    sahneKimligi = null;
    sonSahne = {};
    katmanUygula();
    bolgeCipiCiz();
    adresYaz();
    sahne.ondenBak(gorunum.kutu(gorunum.gorunenler()));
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
    let ad = '';
    if (kip === 'gezinti' && secim) ad = yapiAdi(secim.yapi, terimDili);
    else if (kip === 'gezinti' && sahneKimligi) ad = sahneAdi(sahneKimligi);
    document.title = ad ? `${ad} · ${t('ad')}` : t('ad');
  }

  /** Sayfanın o anki durumunun adresteki karşılığı. Seçili yapı, kurulu sahneden önce gelir. */
  function durumAdresi() {
    if (kip === 'goruntu') {
      const h = goruntuHedefi;
      return adresKur({ kip: 'goruntu', set: h.set, yapi: h.yapi ? { id: h.yapi, taraf: h.taraf } : null, quiz: h.quiz, voksel: h.voksel });
    }
    if (kip === 'levha') return adresKur({ kip: 'levha', levha: levhaHedefi.levha, levhaKipi: levhaHedefi.kip });
    if (kip !== 'gezinti') return adresKur({ kip });
    const yer = (/** @type {{ yapi: Yapi, taraf: 'sag' | 'sol' | null }} */ s) => ({ id: s.yapi.id, taraf: s.taraf });
    if (secim && karsi) return adresKur({ kip: 'karsilastir', a: yer(secim), b: karsi.b ? yer(karsi.b) : null });
    if (!secim && sahneKimligi) return adresKur({ kip: 'sahne', sahne: sahneKimligi });
    return adresKur({ kip: 'gezinti', yapi: secim ? yer(secim) : null });
  }

  function adresYaz() {
    const h = durumAdresi();
    const simdiki = location.hash === '' || location.hash === '#' ? '#/' : location.hash;
    if (simdiki !== h) history.replaceState(null, '', h);
    baslikYaz();
  }

  /**
   * "Hata bildir" bağlantısının adresi: kartı açık yapı (varsa) ve sayfanın o anki adresiyle.
   * @param {{ yapi: Yapi, taraf: 'sag' | 'sol' | null } | null} hangi
   */
  function hataBagi(hangi) {
    return hataAdresi({
      adres: AYAR.hataBildirimAdresi,
      t,
      sayfa: `${location.href.split('#')[0]}${durumAdresi()}`,
      surum: AYAR.surum,
      yapi: hangi ? { kimlik: hangi.yapi.id, ad: hangi.yapi.ad.la, taraf: hangi.taraf } : null,
    });
  }

  /**
   * Kas yapışma verisini ve modelini indirir (yapisma-arayuz.js). İnince alanların durduğu
   * kemikler örtücülere eklenir ve kart yeniden çizilir (alanlar orada gösterilir).
   */
  function yapismaIndir() {
    yapisma = { durum: 'yukleniyor' };
    yapismaCizimi.yukle(veriAdresi(AYAR.yapisma.veri), modelAdresi(AYAR.yapisma.model, duzey)).then(
      (dosya) => {
        yapisma = { durum: 'hazir', dizin: yapismaDizini(dosya, taslak) };
        const ortucu = new Set(gorunum.ortucu);
        for (const a of dosya.alanlar) for (const ag of dizin.kimlikten.get(a.kemik)?.model?.aglar ?? []) ortucu.add(ag);
        gorunum.ortucu = ortucu;
        gorunum.uygula();
        panelCiz();
      },
      (hata) => {
        console.error(hata);
        yapisma = { durum: 'hata', secim };
        panelCiz();
      },
    );
  }

  /**
   * Seçili yapının kas yapışma alanlarını sahnede gösterir. Alanlar yalnız gezintide ve tek
   * yapı seçiliyken görünür; karşılaştırmada ve quizde görünmez. Veri, aday bir yapı
   * (yapisma.js, yapismaAdayi) ilk seçildiğinde indirilir.
   */
  function yapismaGuncelle() {
    // Hareket sahnesinde alanları hareket paneli gösterir (vurgulanan kasınkileri).
    if (hareketPaneli.etkin()) return;
    const s = kip === 'gezinti' && !karsi ? secim : null;
    if (s && yapisma.durum === 'hazir') {
      yapismaCizimi.goster(gosterilecekAlanlar(yapisma.dizin, s.yapi, s.taraf, dizin.kimlikten, dizin.cocuklar));
      return;
    }
    yapismaCizimi.gizle();
    if (!s || !yapismaAdayi(s.yapi)) return;
    if (yapisma.durum === 'bekliyor' || (yapisma.durum === 'hata' && yapisma.secim !== s)) yapismaIndir();
  }

  /**
   * Kartın yapışma bölümü (kart.js); aday olmayan yapıda, veri inmeden önce null.
   * @param {{ yapi: Yapi, taraf: 'sag' | 'sol' | null }} s
   * @returns {YapismaBolumu | null}
   */
  function yapismaKarti(s) {
    if (yapisma.durum === 'hazir') {
      const alanlar = gosterilecekAlanlar(yapisma.dizin, s.yapi, s.taraf, dizin.kimlikten, dizin.cocuklar);
      return { durum: 'hazir', ...yapismaOzeti(alanlar, s.yapi, dizin.kimlikten, dizin.cocuklar) };
    }
    if (!yapismaAdayi(s.yapi) || yapisma.durum === 'bekliyor') return null;
    return { durum: yapisma.durum, kemik: s.yapi.sistem === 'iskelet' };
  }

  /**
   * Kemik işaretleri verisini indirir (isaret-arayuz.js). İnince işaretli kemikler örtücülere
   * eklenir (noktaları kemiğin arkasında kalınca görünmesin) ve kart yeniden çizilir.
   */
  function isaretIndir() {
    isaret = { durum: 'yukleniyor' };
    isaretCizimi.yukle(veriAdresi(AYAR.isaret.veri)).then(
      (dosya) => {
        isaret = { durum: 'hazir', dizin: isaretDizini(dosya, taslak) };
        const ortucu = new Set(gorunum.ortucu);
        for (const i of dosya.isaretler) for (const ag of dizin.kimlikten.get(i.kemik)?.model?.aglar ?? []) ortucu.add(ag);
        gorunum.ortucu = ortucu;
        gorunum.uygula();
        panelCiz();
      },
      (hata) => {
        console.error(hata);
        isaret = { durum: 'hata', secim };
        panelCiz();
      },
    );
  }

  /**
   * İşaretin kemiği o yanda çiziliyor mu (modeli yüklü, gizlenmemiş, katmanı açık).
   * @param {string} id
   * @param {'sag' | 'sol' | 'tek'} taraf
   */
  function kemikCiziliyor(id, taraf) {
    const kemik = dizin.kimlikten.get(id);
    return Boolean(kemik) && yapiAglari(/** @type {Yapi} */ (kemik), taraf).some((ag) => gorunum.ciziliyor(ag));
  }

  /**
   * Seçili yapının kemik işaretlerini sahnede gösterir. İşaretler yalnız gezintide ve tek yapı
   * seçiliyken görünür; kemiği çizilmeyen (gizlenen, katmanı kapalı) noktalar çizilmez. Veri,
   * aday bir yapı (isaret.js, isaretAdayi) ilk seçildiğinde indirilir.
   */
  function isaretGuncelle() {
    // Hareket sahnesinde kemikler döner; işaretler anatomik duruştaki yerlerinde kalacağı için gösterilmez.
    const s = kip === 'gezinti' && !karsi && !hareketPaneli.etkin() ? secim : null;
    if (s && isaret.durum === 'hazir') {
      const noktalar = gosterilecekIsaretler(isaret.dizin, s.yapi, s.taraf, dizin.cocuklar)
        .flatMap((g) => g.noktalar.map((nokta) => ({ isaret: g.isaret, nokta })))
        .filter((n) => kemikCiziliyor(n.isaret.kemik, n.nokta.taraf));
      isaretCizimi.goster(noktalar, aktifIsaret, terimDili);
      return;
    }
    isaretCizimi.gizle();
    if (!s || !isaretAdayi(s.yapi)) return;
    if (isaret.durum === 'bekliyor' || (isaret.durum === 'hata' && isaret.secim !== s)) isaretIndir();
  }

  /**
   * Kartın kemik işaretleri bölümü (kart.js); aday olmayan yapıda, veri inmeden önce null.
   * @param {{ yapi: Yapi, taraf: 'sag' | 'sol' | null }} s
   * @returns {IsaretBolumu | null}
   */
  function isaretKarti(s) {
    if (isaret.durum === 'hazir') {
      const gruplar = isaretGruplari(gosterilecekIsaretler(isaret.dizin, s.yapi, s.taraf, dizin.cocuklar), dizin.kimlikten);
      return { durum: 'hazir', gruplar, aktif: aktifIsaret };
    }
    if (!isaretAdayi(s.yapi) || isaret.durum === 'bekliyor') return null;
    return { durum: isaret.durum };
  }

  /**
   * Kemik işaretini seçer; seçiliyse bırakır. Karttan seçilince kamera işareti öne alacak yöne
   * döner; modelde dokunulunca kamera yerinde kalır. Kart yeniden kurulmaz (listedeki yer ve
   * odak korunur), yalnız düğmelerin durumu değişir.
   * @param {string | null} id
   * @param {{ dondur?: boolean }} [secenek]
   */
  function isaretSec(id, { dondur = true } = {}) {
    aktifIsaret = id !== null && aktifIsaret !== id ? id : null;
    isaretGuncelle();
    for (const b of panel.querySelectorAll('.isaretListe button')) {
      b.setAttribute('aria-pressed', String(/** @type {HTMLElement} */ (b).dataset.isaret === aktifIsaret));
    }
    const aglar = secimAglari();
    if (aktifIsaret && dondur && aglar.length) {
      // Kamera, seçili yapıyı görünür alana sığdırarak işaretin önüne döner. İşaret hiçbir
      // yönden açıkta değilse (başka kemiğin içinde kalıyorsa) kamera yerinde kalır.
      const kutu = gorunum.kutu(aglar);
      const pay = 1.9;
      const bakis = isaretCizimi.bakisYonu(aktifIsaret, kutu, pay);
      if (bakis?.acik) sahne.sigdir(kutu, { yon: bakis.yon, pay, sure: 560, donerek: true });
      else if (bakis) bildir(t('isaret.ortulu'), 4500);
    }
  }

  function panelCiz() {
    yapismaGuncelle();
    isaretGuncelle();
    if (kip === 'quiz') return; // paneli quiz çizer
    if (!secim) {
      kartHatasi = null; // kart kapanınca kart dosyaları bir sonraki açılışta yeniden denenir
      goruntuHatasi = null;
      panel.hidden = true;
      doldur(panel);
      return;
    }
    const s = secim;
    panel.hidden = false;
    // Karşılaştırma paneli kısadır: geniş ekranda içeriği kadar yer kaplar.
    panel.classList.toggle('kisaPanel', karsi !== null);
    if (karsi) {
      const k = karsi;
      doldur(
        panel,
        karsilastirmaPaneli({
          a: s,
          b: k.b,
          soluk: k.soluk,
          terimDili,
          t,
          olay: {
            ac: (hangi) => {
              const hedef = hangi === 'a' ? s : k.b;
              if (hedef) sec(hedef.yapi, hedef.taraf, { odakla: true });
            },
            soluk: (acik) => {
              k.soluk = acik;
              karsiUygula();
            },
            odakla: () => karsiOdakla(),
            bitir: () => karsilastirmayiBitir(),
          },
        }),
      );
      return;
    }
    const aglar = secimAglari();
    // Kart dosyası, atlas kartları ve görüntüleme listesi ilk kart açılınca iner (245 ve 274).
    if (kartHatasi !== s.yapi.id) {
      if (!tablolar && !kartSozu) kartlariIste().catch((hata) => console.error(hata));
      if (!atlasKartlari && !atlasSozu) atlasKartlariIste().catch((hata) => console.error(hata));
    }
    if (!goruntuYapilari && !goruntuSozu && goruntuHatasi !== s.yapi.id) {
      goruntuDosyasi().catch((hata) => {
        goruntuHatasi = secim?.yapi.id ?? '';
        console.error(hata);
      });
    }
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
        altYapilar: dizin.cocuklar.get(s.yapi.id) ?? [],
        uyeSayisi: kapsananYapilar(s.yapi, dizin.cocuklar).length,
        gizli: gorunum.hepsiGizli(aglar),
        daraltilmis: kartDaraltilmis,
        hataAdresi: hataBagi(s),
        yapisma: yapismaKarti(s),
        isaret: isaretKarti(s),
        atlasKart: atlasKartlari?.get(s.yapi.id) ?? null,
        goruntuAdresi: goruntuAdresi(s.yapi, s.taraf),
        tablolar: tablolar ?? undefined,
        kartDurumu: tablolar && atlasKartlari ? 'hazir' : (!tablolar && kartSozu) || (!atlasKartlari && atlasSozu) ? 'iniyor' : 'hata',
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
          karsilastir: () => karsilastirmayaBasla(),
          yapiSec: (yapi) => sec(yapi, null, { odakla: true }),
          isaretSec: (id) => isaretSec(id),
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
    karsiBirak();
    secim = yeni;
    aktifIsaret = null;
    const hepsi = kapsananAglar(yapi, dizin.cocuklar, yeni.taraf);
    if (odakla) gorunurYap(hepsi);
    gorunum.seciliYap(hepsi);
    panelCiz();
    listePaneli.ciz();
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
    karsiBirak();
    secim = null;
    aktifIsaret = null;
    gorunum.seciliYap([]);
    panelCiz();
    listePaneli.ciz();
    adresYaz();
  }

  // -------------------------------------------------------------------------
  // Karşılaştırma
  // -------------------------------------------------------------------------

  /** Karşılaştırmanın ikinci yapısının yüklü ağları. */
  function karsiAglari() {
    return karsi?.b ? kapsananAglar(karsi.b.yapi, dizin.cocuklar, karsi.b.taraf).filter((a) => gorunum.aglar.has(a)) : [];
  }

  /** Karşılaştırmayı sahneye yansıtır. İkinci yapı seçilene dek öbürleri soluklaşmaz: tıklanacak yapı seçilebilsin. */
  function karsiUygula() {
    gorunum.karsilastir(karsiAglari(), Boolean(karsi?.b && karsi.soluk));
  }

  /** Kamerayı iki yapıyı birlikte gösterecek yere götürür. */
  function karsiOdakla() {
    const aglar = [...secimAglari(), ...karsiAglari()];
    if (aglar.length) sahne.sigdir(gorunum.kutu(aglar), { pay: 1.5 });
  }

  /** Karşılaştırma durumunu kaldırır; paneli çizmez. */
  function karsiBirak() {
    if (!karsi) return;
    karsi = null;
    karsiUygula();
  }

  /** Seçili yapıyla karşılaştırmaya başlar: ikinci yapı beklenir. */
  function karsilastirmayaBasla() {
    if (!secim || kip !== 'gezinti') return;
    karsi = { b: null, soluk: true };
    karsiUygula();
    panelCiz();
    adresYaz();
  }

  /** Karşılaştırmayı bitirir; seçili yapının kartı yeniden açılır. */
  function karsilastirmayiBitir() {
    if (!karsi) return;
    karsiBirak();
    panelCiz();
    listePaneli.ciz();
    adresYaz();
  }

  /**
   * Karşılaştırmanın ikinci yapısını seçer. Sahnede değilse sahneye eklenir (gerekirse
   * modeli indirilir) ve kamera iki yapıyı birlikte gösterir.
   * @param {Yapi} yapi
   * @param {'sag' | 'sol' | null} taraf
   */
  function karsiSec(yapi, taraf) {
    if (!karsi || !secim) return;
    const b = { yapi, taraf: yapi.taraf === 'cift' ? taraf : null };
    const hepsi = kapsananAglar(yapi, dizin.cocuklar, b.taraf);
    // Birinci yapının içinde kalan (aynı yapı ya da onun bir tarafı) ikinci yapı olamaz.
    if (hepsi.length && hepsi.every((a) => gorunum.secili.has(a))) {
      bildir(t('karsi.ayni'), 3000);
      return;
    }
    karsi.b = b;
    gorunurYap(hepsi);
    karsiUygula();
    panelCiz();
    listePaneli.ciz();
    adresYaz();
    karsiOdakla();
    const eksik = [...new Set(kapsananYapilar(yapi, dizin.cocuklar).map((y) => y.model?.dosya ?? ''))].filter((m) => m && !gorunum.modelVar(m));
    if (!eksik.length) return;
    modelleriGetir(eksik).then(
      () => {
        if (karsi?.b !== b || kip !== 'gezinti') return;
        karsiUygula();
        karsiOdakla();
      },
      () => {}, // hata bildirildi
    );
  }

  /**
   * Dili değiştirir: seçim saklanır ve sayfa o dilde yeniden açılır (adresteki # korunur;
   * seçili yapı ve yarım kalan quiz turu geri gelir).
   * @param {import('./dil.js').ArayuzDili} dil
   */
  function dilSec(dil) {
    if (dil === arayuzDili) return;
    depoYaz('dil', dil);
    const adres = dilAdresi(dil, location);
    // Seçim adreste değil yalnız tarayıcıda duruyorsa adres değişmez; o zaman yeniden yüklenir.
    if (adres === `${location.pathname}${location.search}${location.hash}`) location.reload();
    else location.assign(adres);
  }

  // -------------------------------------------------------------------------
  // Quiz
  // -------------------------------------------------------------------------

  /** Quiz yolu dosyası: quize ilk girilince bir kez indirilir. @type {Promise<import('./yol.js').YolDosyasi> | null} */
  let yolSozu = null;
  const quiz = new QuizArayuz({
    kap: panel,
    t,
    arayuzDili,
    sahneKur: async (kimlik) => {
      if (!sahneUygula(kimlik, true)) return false;
      await katmanModelleriniGetir();
      return true;
    },
    yolYukle: () => {
      yolSozu ??= /** @type {Promise<import('./yol.js').YolDosyasi>} */ (jsonIndir(veriAdresi(AYAR.quizYolu)));
      yolSozu.catch(() => {
        yolSozu = null; // sonraki girişte yeniden denenir
      });
      return yolSozu;
    },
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
      panel.classList.remove('kisaPanel');
      panel.hidden = true;
      doldur(panel);
    }
    if (kip === 'kaynaklar' || kip === 'goruntu' || kip === 'levha') {
      if (kip === 'goruntu') goruntuEkrani?.then((e) => e.birak(), () => {});
      if (kip === 'levha') levhaEkrani?.then((e) => e.birak(), () => {});
      sayfa.hidden = true;
      doldur(sayfa);
      atlas.inert = false;
    }
    kip = yeni;
    gorunum.saydamDelinir = kip === 'quiz';
    // Kesit, hareket sahnesi ve küpler yalnız gezintidedir: quizde, levhalarda ve kaynaklar
    // sayfasında kalkar (quizin tıklanabilirlik ölçümü de levha çizimi de asıl ağlara bakar).
    if (kip !== 'gezinti') {
      const yan = acikYanPanel();
      if (yan === 'kesit' || yan === 'hareket' || yan === 'voksel') yanPanelAc(yan, false);
      kesitPaneli.birak();
      hareketPaneli.birak();
      vokselPaneli.birak();
    }
    // Kullanım ipucu yalnız gezintide görünür; quizde kartın arkasında soluk kalıyordu
    // (görüldü sayılmaz, gezintiye dönülünce kart açık değilse yine çıkar).
    if (ilkIpucu.textContent && !depoOku('ipucuGoruldu', false)) ilkIpucu.hidden = kip !== 'gezinti' || secim !== null;
    if (kip === 'quiz') {
      // Quiz sahnede o an duran yapılardan sorar; katmanlar ve gizlenenler olduğu gibi kalır.
      karsiBirak();
      secim = null;
      gorunum.seciliYap([]);
      const yan = acikYanPanel();
      if (yan) yanPanelAc(yan, false);
      panel.classList.add('kisaPanel');
      panel.hidden = false;
      quiz.baslat();
    } else if (kip === 'kaynaklar') {
      doldur(sayfa, kaynaklarSayfasi(arayuzDili, t));
      sayfa.hidden = false;
      sayfa.scrollTop = 0;
      atlas.inert = true;
    } else if (kip === 'goruntu') {
      doldur(sayfa, el('article', { sinif: 'sayfaIc' }, el('p', { sinif: 'listeBos' }, t('arac.yukleniyor'))));
      sayfa.hidden = false;
      sayfa.scrollTop = 0;
      atlas.inert = true;
      goruntuAc();
    } else if (kip === 'levha') {
      doldur(sayfa, el('article', { sinif: 'sayfaIc' }, el('p', { sinif: 'listeBos' }, t('arac.yukleniyor'))));
      sayfa.hidden = false;
      sayfa.scrollTop = 0;
      atlas.inert = true;
      levhaAc();
    }
    balon.hidden = true;
    aramaDurumu();
    araclariGuncelle();
    bolgeCipiCiz();
    if (kip === 'gezinti') panelCiz();
    else {
      yapismaGuncelle();
      isaretGuncelle();
    }
    baslikYaz();
  }

  function yonlendir() {
    const d = adresCoz(location.hash);
    if (d.kip === 'kaynaklar' || d.kip === 'quiz') {
      kipAyarla(d.kip);
    } else if (d.kip === 'goruntu') {
      // "-" seti: yapının bulunduğu ilk set (karttan gelen bağlantı)
      goruntuHedefi = { set: d.set === '-' ? null : d.set, yapi: d.yapi?.id ?? null, taraf: d.yapi?.taraf ?? null, quiz: d.quiz, voksel: Boolean(d.voksel) };
      if (kip === 'goruntu') goruntuEkrani?.then((e) => e.goster(goruntuHedefi), () => {});
      else kipAyarla('goruntu');
    } else if (d.kip === 'levha') {
      levhaHedefi = { levha: d.levha, kip: d.levhaKipi };
      if (kip === 'levha') levhaEkrani?.then((e) => e.goster(levhaHedefi), () => {});
      else kipAyarla('levha');
    } else if (d.kip === 'sahne') {
      kipAyarla('gezinti');
      // Bilinmeyen sahne adresi gezintiye döner (adres o anki duruma göre yeniden yazılır).
      if (!sahneUygula(d.sahne)) secimiKaldir();
    } else {
      kipAyarla('gezinti');
      const hedef = d.kip === 'karsilastir' ? d.a : d.yapi;
      const yapi = hedef ? dizin.kimlikten.get(hedef.id) : undefined;
      if (!yapi || !hedef) secimiKaldir();
      else {
        sec(yapi, hedef.taraf, { odakla: true });
        if (d.kip === 'karsilastir') {
          karsilastirmayaBasla();
          const ikinci = d.b ? dizin.kimlikten.get(d.b.id) : undefined;
          if (ikinci && d.b) karsiSec(ikinci, d.b.taraf);
        }
      }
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
    // Seçili kemiğin işaret noktası yapıdan önce gelir: dokunulan işaret seçilir ya da bırakılır.
    const im = kip === 'gezinti' && !karsi ? isaretCizimi.yakindaki(x - r.left, y - r.top, tolerans + 6) : null;
    if (im) {
      isaretSec(im.id, { dondur: false });
      return;
    }
    const ag = gorunum.isinlaYakin(x - r.left, y - r.top, tolerans);
    if (kip === 'quiz') {
      if (ag) quiz.tikla(ag);
      return;
    }
    const kayit = ag ? dizin.agdan.get(ag) : undefined;
    if (karsi) {
      // Karşılaştırmada tıklanan yapı ikinci yapı olur; boşa tıklamak karşılaştırmayı bitirmez.
      if (kayit) karsiSec(kayit.yapi, kayit.taraf === 'tek' ? null : kayit.taraf);
      return;
    }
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
    // Seçili kemiğin işaret noktasının üzerinde: işaretin adı yazılır.
    const im = !quizde && !karsi ? isaretCizimi.yakindaki(h.x - r.left, h.y - r.top, 8) : null;
    if (im) {
      gorunum.uzerindeYap([]);
      tuval.style.cursor = 'pointer';
      const { ad, dil } = isaretAdi(im, terimDili);
      balon.textContent = ad;
      balon.lang = dil;
      balon.hidden = false;
      balonYerlestir(h);
      return;
    }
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
    balonYerlestir(h);
  }

  /** Balonu imlecin sağ altına, alanın dışına taşmadan koyar. @param {{ x: number, y: number }} h */
  function balonYerlestir(h) {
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

  // Klavye: Esc kapatır, "/" aramaya gider, "S" sahneler panelini, "K" katman panelini, "L"
  // sahnedeki yapılar listesini açıp kapatır, rakamlar sistemleri paneldeki sırayla açıp kapatır
  // (1-9, onuncu sistem 0).
  document.addEventListener('keydown', (e) => {
    const hedef = /** @type {HTMLElement} */ (e.target);
    const kutuTuru = hedef.tagName === 'INPUT' ? /** @type {HTMLInputElement} */ (hedef).type : '';
    const yaziyor = (hedef.tagName === 'INPUT' && !['checkbox', 'range', 'radio', 'button'].includes(kutuTuru)) || hedef.tagName === 'TEXTAREA' || hedef.isContentEditable;
    const degistirici = e.ctrlKey || e.metaKey || e.altKey;
    const yan = acikYanPanel();
    const tus = e.key.toLocaleLowerCase('en');
    if (e.key === 'Escape') {
      if (!menu.hidden) menuAc(false);
      else if (yan && (yanPaneller[yan].kap.contains(hedef) || !secim)) {
        yanPanelAc(yan, false);
        if (yanPaneller[yan].kap.contains(hedef) || hedef === document.body) yanPaneller[yan].dugme.focus({ preventScroll: true });
      } else if (karsi && !yaziyor) karsilastirmayiBitir();
      else if (aktifIsaret && kip === 'gezinti' && !yaziyor) isaretSec(null);
      else if (kip === 'gezinti' && !yaziyor) secimiKaldir();
    } else if (yaziyor || degistirici) {
      // yazı yazılırken ve tarayıcı kısayollarında karışılmaz
    } else if (e.key === '/' && !aramaKutusu.disabled) {
      e.preventDefault();
      aramaKutusu.focus();
    } else if (kip === 'gezinti' && tus === 's') {
      yanPanelAc('sahne', !yanPanelAcik('sahne'));
    } else if (kip === 'gezinti' && tus === 'k') {
      yanPanelAc('katman', !yanPanelAcik('katman'));
    } else if (kip === 'gezinti' && tus === 'l') {
      yanPanelAc('liste', !yanPanelAcik('liste'));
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

  aramaDurumu();
  araclariGuncelle();
  yonlendir();
  yukleme.hidden = true;
  // Geliştirme: "?gelistirme=1" ile sahne ve görünüm tarayıcı konsolundan (window.AT) incelenebilir.
  if (sorgu.get('gelistirme') === '1') /** @type {any} */ (window).AT = { gorunum, sahne, dizin, quizDisi, katmanlar, agKatmani, quiz };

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
