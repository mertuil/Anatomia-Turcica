// @ts-check
// Quizin ekranı. Quize girilince ana sayfa açılır: düzey, toplam puan, seri ve günlük hedef;
// altında üç yol: günlük quiz, quiz yolu (bölümler ve üniteler) ve serbest quiz (sahnedeki
// yapılardan). Yol ve serbest quiz süreli de oynanabilir.
//
// Her soruda ad verilir, kullanıcı yapıyı model üzerinde tıklar ("Göster"). Ünite ve günlük
// quiz kendi hazır sahnesini kurar; sorular ünitenin yapılarından, o sahnede tıklanabilenlerden
// seçilir. Serbest quiz sahnede o an duran ve tıklanabilen yapılardan sorar. Yolun dersleri
// (317) panelsiz, tam ekran oynanır: tur ders-arayuz.js içindedir, sonuç kartı burada çizilir (318).
//
// Kurallar quiz.js (tur) ve yol.js (yol ve puan) içindedir; burada panel, renkli geri bildirim,
// süre sayacı ve saklama var. İlerleme ve puan her cevaptan sonra tarayıcıya yazılır; yarım
// kalan tur ana sayfadan sürdürülebilir.
import { sahneMetniCoz } from './adres.js';
import { AYAR } from './ayar.js';
import { depoOku, depoSil, depoYaz } from './depo.js';
import { DersOyunu } from './ders-arayuz.js';
import { dersOzeti, sureYaz } from './ders.js';
import { doldur, el, simge } from './dom.js';
import { terimOgesi } from './kart.js';
import {
  bosIlerleme, cevabiIsle, cevapla, gecerliSoru, genelOzet, ilerlemeOku, sonrakiSoru, turBaslat, turBitti, turOku, turOzeti, turuKaydet,
} from './quiz.js';
import { adinDili, altAd, esanlamlar, yapiAdi, yapiAglari } from './veri.js';
import {
  ASAMALAR, ASAMA_PUANI, GECME_ORANI, HEDEFLER, PUAN, SORU_SURESI, bugunkuDurum, bunuBiliyorum, cevapPuani, dersBul,
  dersDurumlari, dersSonucu, dersler, duzeyHesapla, gunAnahtari, gunlukSonucu, gunlukUnite, gunluguKaydet, hedefAyarla,
  oyunOku, puanEkle, seriHesapla, siradakiDers, tohumluRastgele, tumUniteler, uniteDersOzeti, uniteDurumlari, uniteSonucu,
  yildiz,
} from './yol.js';

/**
 * @typedef {import('./veri.js').Yapi} Yapi
 * @typedef {import('./veri.js').TerimDili} TerimDili
 * @typedef {import('./veri.js').Taraf} Taraf
 * @typedef {import('./quiz.js').Tur} Tur
 * @typedef {import('./quiz.js').TurKaynagi} TurKaynagi
 * @typedef {import('./yol.js').YolDosyasi} YolDosyasi
 * @typedef {import('./yol.js').Unite} Unite
 * @typedef {import('./yol.js').Oyun} Oyun
 * @typedef {import('./yol.js').Ders} Ders
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 * @typedef {'ana' | 'yol' | 'hazirlik' | 'tur' | 'ozet' | 'yok' | 'ders' | 'dersOzet' | 'sinav'} Ekran
 *   ders: dersin aşaması tam ekran oynanıyor (ders-arayuz.js); dersOzet: aşamanın sonuç kartı;
 *   sinav: 5 şıklı TUS/DUS/komite sınavı (sinav-arayuz.js)
 * @typedef {{ puan: number, bonus: number, gecti: boolean | null, ilkGecis: boolean, sonrakiAcildi: boolean, duzeyOnce: number }} TurSonucu
 *   gecti: ünite ya da ders turunda geçildi mi (öbür turlarda null)
 */

const DEPO_ILERLEME = 'quiz';
const DEPO_TUR = 'quizTur';
const DEPO_OYUN = 'oyun';

export class QuizArayuz {
  /**
   * @param {{
   *   kap: HTMLElement, dersKatmani: HTMLElement, t: Ceviri, arayuzDili: 'tr' | 'en',
   *   gorunum: import('./gorunum.js').Gorunum, sahne: import('./sahne.js').Sahne,
   *   agdan: Map<string, { yapi: Yapi, taraf: Taraf }>, kimlikten: Map<string, Yapi>,
   *   adaylar: () => Yapi[], kapsanan: (yapi: Yapi) => string[], gizliVar: () => boolean,
   *   tumunuGoster: () => void, terimDili: () => TerimDili, cik: () => void, degisti: () => void,
   *   sahneKur: (kimlik: import('./sahneler.js').SahneKimligi) => Promise<boolean>,
   *   yolYukle: () => Promise<YolDosyasi>,
   *   kartlariYukle?: () => Promise<any>,
   *   sinavVerisiYukle?: () => Promise<{ yapilar: Yapi[], tablolar: import('./veri.js').KartTablolari | null, isaretDizini: import('./isaret.js').IsaretDizini | null, hareketDosyasi: any, taslak: boolean }>,
   *   kartAdresi?: (yapiId: string) => string,
   *   girisYapildi?: () => boolean
   * }} g
   *   adaylar: o an sahnede sorulabilecek yapılar; kapsanan: yapının modeldeki ağları (bölümleri
   *   ayrı modellenmiş yapıda bölümlerinin ağları); gizliVar: kullanıcının gizlediği yapı var mı;
   *   tumunuGoster: gizlenenleri gösterir; degisti: panelin boyu ya da görünürlüğü değişince çağrılır;
   *   dersKatmani: dersin tam ekran turunun sahne üstündeki katmanı;
   *   sahneKur: hazır sahneyi kurar ve modelleri inene dek bekler; yolYukle: yol dosyasını indirir
   */
  constructor(g) {
    this.g = g;
    /** @type {Ekran} */
    this.ekran = 'ana';
    /** Bu turda sorulabilecek yapılar @type {Yapi[]} */
    this.adaylar = [];
    this.ilerleme = ilerlemeOku(null);
    this.oyun = oyunOku(null);
    /** @type {YolDosyasi | null} */
    this.yol = null;
    this.yolHatasi = false;
    /** @type {Tur | null} */
    this.tur = null;
    /** Biten turun özeti gösterilirken tutulur @type {Tur | null} */
    this.bitenTur = null;
    /** @type {TurSonucu | null} */
    this.sonuc = null;
    this.devam = false;
    /** Son cevapta tıklanan ağlar (yanlışsa kırmızı gösterilir) @type {string[] | null} */
    this.tiklanan = null;
    /** Doğru yapıya gitmeden önceki kamera pozu @type {ReturnType<import('./sahne.js').Sahne['pozAl']> | null} */
    this.oncekiPoz = null;
    /** Sahne kurulurken kullanıcı başka yere geçerse eski kurulum sonuçsuz kalır. */
    this.belirtec = {};
    /** Süreli turda sorunun başladığı an (ms) */
    this.soruBasi = 0;
    /** @type {ReturnType<typeof setInterval> | null} */
    this.sayac = null;
    /** @type {HTMLElement | null} */
    this.sureCubugu = null;
    /** @type {HTMLElement | null} */
    this.sureYazisi = null;
    /** Kurulamayan ünitenin adı ("yok" ekranında) @type {string | null} */
    this.yokUnite = null;
    /** Yolda ayrıntısı açık ders ("<ünite>/<n>") @type {string | null} */
    this.acikDers = null;
    /** Açık ders kutusunda seçili aşama (0-2); null ise dersin sıradaki aşaması @type {number | null} */
    this.acikAsama = null;
    /** Ana sayfadaki ayarlar bölümü açık mı */
    this.ayarlarAcik = false;
    /** En son çizilen ekran: ekran değişince panel başa kaydırılır. @type {Ekran | null} */
    this.cizilenEkran = null;
    /** Biten ders turu ve sonucu (sonuç kartında) @type {{ tur: import('./ders.js').DersTuru, sonuc: TurSonucu, sure: number } | null} */
    this.dersSonu = null;
    /** 5 şıklı sınav ekranı (yalnız açılınca import() ile yüklenir). @type {import('./sinav-arayuz.js').SinavEkrani | null} */
    this.sinav = null;
    this.etkin = false;
    /** @type {Promise<import('./sinav-arayuz.js').SinavEkrani> | null} */
    this.sinavSozu = null;
    this.ders = new DersOyunu({
      katman: g.dersKatmani, t: g.t, arayuzDili: g.arayuzDili, gorunum: g.gorunum, sahne: g.sahne,
      kimlikten: g.kimlikten, kapsanan: g.kapsanan, agdan: g.agdan, terimDili: g.terimDili,
      cakisir: (a, b) => {
        const ya = this.g.kimlikten.get(a);
        const yb = this.g.kimlikten.get(b);
        if (!ya || !yb) return false;
        const agA = new Set(this.g.kapsanan(ya));
        return this.g.kapsanan(yb).some((ag) => agA.has(ag));
      },
      cevap: (yapiId, dogru, puan) => this.dersCevabi(yapiId, dogru, puan),
      bitti: (tur) => this.dersBitti(tur),
      cik: () => this.derstenCik(),
    });
  }

  get kimlikler() {
    return this.adaylar.map((y) => y.id);
  }

  /** Bugünün anahtarı (yerel saat). */
  bugun() {
    return gunAnahtari(new Date());
  }

  /** @param {{ tr: string, en: string }} ad */
  uniteAdi(ad) {
    return ad[this.g.arayuzDili] ?? ad.tr;
  }

  /** @param {string | undefined} id */
  unite(id) {
    return this.yol ? tumUniteler(this.yol).find((u) => u.unite.id === id)?.unite ?? null : null;
  }

  /** Kamerayı sahnede çizilen yapıların tamamına, önden bakacak biçimde yerleştirir. */
  sahneyeBak() {
    this.g.sahne.ondenBak(this.g.gorunum.kutu(this.g.gorunum.gorunenler()));
  }

  /** Quize girer: ana sayfa açılır; yol dosyası ilk girişte indirilir. */
  baslat() {
    this.etkin = true;
    this.g.gorunum.isaretle(new Map(), false);
    this.ilerleme = ilerlemeOku(depoOku(DEPO_ILERLEME, null));
    this.oyun = oyunOku(depoOku(DEPO_OYUN, null));
    if (this.sinav?.tur) {
      this.ekran = 'sinav';
      this.sinav.ac({ koru: true });
    } else {
      this.anaSayfa();
    }
    if (!this.yol) {
      this.g.yolYukle().then(
        (yol) => {
          this.yol = yol;
          this.yolHatasi = false;
          if (!this.etkin) return;
          if (this.ekran === 'ana' || this.ekran === 'yol') this.ciz();
        },
        () => {
          this.yolHatasi = true;
          if (!this.etkin) return;
          if (this.ekran === 'ana') this.ciz();
        },
      );
    }
  }

  /** Bulut eşitlemesi yeni ilerleme indirdiğinde quiz ana ekranını tazeler. */
  yenile() {
    if (!this.etkin || (this.ekran !== 'ana' && this.ekran !== 'yol')) return;
    this.ilerleme = ilerlemeOku(depoOku(DEPO_ILERLEME, null));
    this.oyun = oyunOku(depoOku(DEPO_OYUN, null));
    this.ciz();
  }

  /** Quizden çıkarken işaretleri ve sayacı temizler; kurulmakta olan sahne sonuçsuz kalır. */
  birak() {
    this.etkin = false;
    this.ders.birak();
    this.sinav?.birak();
    this.dersSonu = null;
    this.panelGoster(true);
    this.g.kap.classList.remove('quizYolPaneli');
    this.cizilenEkran = null;
    this.sayaciDurdur();
    this.belirtec = {};
    this.g.gorunum.isaretle(new Map(), false);
    this.g.gorunum.uzerindeYap([]);
  }

  /** Sahneye yeni modeller indi: serbest turda sorulabilecek yapılar yeniden ölçülür. */
  modellerGeldi() {
    if (this.ekran === 'tur' && this.tur?.kaynak.tur === 'serbest') {
      const sorulan = new Set(this.tur.sorular.map((s) => s.yapiId));
      const yeni = this.g.adaylar();
      this.adaylar = [...yeni, ...this.adaylar.filter((y) => sorulan.has(y.id) && !yeni.includes(y))];
    }
  }

  /** Ana sayfaya döner; tur ve işaretler bırakılır (yarım tur depoda kalır). */
  anaSayfa() {
    this.ders.birak();
    this.sinav?.birak();
    this.dersSonu = null;
    this.panelGoster(true);
    this.sayaciDurdur();
    this.belirtec = {};
    this.ekran = 'ana';
    this.tur = null;
    this.bitenTur = null;
    this.sonuc = null;
    this.tiklanan = null;
    this.oncekiPoz = null;
    this.g.gorunum.isaretle(new Map(), false);
    this.ciz();
  }

  /** Quiz yolu artık ana sayfadır (312); "yola dön" düğmeleri oraya gelir. */
  yolEkrani() {
    this.anaSayfa();
  }

  oyunuYaz() {
    depoYaz(DEPO_OYUN, this.oyun);
  }

  // -------------------------------------------------------------------------
  // Turu başlatma ve sürdürme
  // -------------------------------------------------------------------------

  /** Serbest tur: sahnede o an duran yapılardan. */
  serbestBaslat() {
    this.adaylar = this.g.adaylar();
    if (!this.kimlikler.length) {
      this.yokUnite = null;
      this.ekran = 'yok';
      this.ciz();
      return;
    }
    this.turuKur(turBaslat(this.kimlikler, this.ilerleme, {
      sayi: AYAR.quizSoruSayisi, dil: this.g.terimDili(), kaynak: { tur: 'serbest', sureli: this.oyun.sureli },
    }));
  }

  /**
   * Ünitenin sahnesini kurar ve sorulabilecek yapılarını belirler. Kullanıcı bu arada quizden
   * çıktıysa ya da başka bir ekrana geçtiyse null döner.
   * @param {Unite} unite
   * @returns {Promise<Yapi[] | null>}
   */
  async uniteSahnesi(unite) {
    const belirtec = {};
    this.belirtec = belirtec;
    this.sayaciDurdur();
    this.g.gorunum.isaretle(new Map(), false);
    this.ekran = 'hazirlik';
    this.ciz();
    const kimlik = sahneMetniCoz(unite.sahne);
    const kuruldu = kimlik ? await this.g.sahneKur(kimlik) : false;
    if (this.belirtec !== belirtec) return null;
    if (!kuruldu) return [];
    const istenen = new Set(unite.yapilar);
    return this.g.adaylar().filter((y) => istenen.has(y.id));
  }

  /**
   * Yolun bir ünitesini ya da günlük quizi başlatır.
   * @param {Unite} unite
   * @param {boolean} gunluk
   */
  async uniteBaslat(unite, gunluk) {
    const adaylar = await this.uniteSahnesi(unite);
    if (!adaylar) return;
    this.adaylar = adaylar;
    if (!adaylar.length) {
      this.yokUnite = this.uniteAdi(unite.ad);
      this.ekran = 'yok';
      this.ciz();
      return;
    }
    const gun = this.bugun();
    /** @type {TurKaynagi} */
    const kaynak = gunluk ? { tur: 'gunluk', unite: unite.id, gun, sureli: false } : { tur: 'unite', unite: unite.id, sureli: this.oyun.sureli };
    // Günlük quizde sorular tarihten seçilir: o gün herkese aynı sorular gelir.
    this.turuKur(turBaslat(this.kimlikler, gunluk ? bosIlerleme() : this.ilerleme, {
      sayi: AYAR.quizSoruSayisi, dil: this.g.terimDili(), kaynak, rastgele: gunluk ? tohumluRastgele(`gunluk:${gun}`) : Math.random,
    }));
  }

  /**
   * Bir dersin bir aşamasını başlatır: ünitenin sahnesi kurulur, panel kalkar ve aşama tam ekran
   * oynanır (ders-arayuz.js; 318). Dersin o sahnede tıklanabilen yapıları sorulur; tanıma
   * sorusunun seçenekleri ünitenin yapılarındandır.
   * @param {Unite} unite
   * @param {Ders} ders
   * @param {number} asama 0 Keşfet, 1 Alıştır, 2 Ustalaş
   */
  async dersBaslat(unite, ders, asama) {
    this.ders.birak();
    this.dersSonu = null;
    this.panelGoster(true);
    this.g.kartlariYukle?.().then(() => {
      if (this.etkin && this.ekran === 'ders') this.ders.ciz();
    }, () => {});
    const adaylar = await this.uniteSahnesi(unite);
    if (!adaylar) return;
    const istenen = new Set(ders.yapilar);
    // Dersteki sırayla
    const sirali = ders.yapilar.map((id) => adaylar.find((y) => y.id === id)).filter((y) => !!y);
    this.adaylar = /** @type {Yapi[]} */ (sirali);
    if (!this.adaylar.length || !adaylar.some((y) => istenen.has(y.id))) {
      this.yokUnite = this.dersAdi(unite, ders);
      this.ekran = 'yok';
      this.ciz();
      return;
    }
    this.ekran = 'ders';
    this.cizilenEkran = null;
    this.panelGoster(false);
    this.ders.baslat({
      unite: unite.id, ders: ders.id, asama, baslik: this.dersAdi(unite, ders),
      yapilar: this.adaylar, havuz: adaylar.map((y) => y.id),
    });
    this.g.degisti();
  }

  /**
   * Panel ders turunda ve sonuç kartında kalkar.
   * @param {boolean} goster
   */
  panelGoster(goster) {
    if (this.g.kap.hidden === !goster) return;
    this.g.kap.hidden = !goster;
    this.g.dersKatmani.parentElement?.classList.toggle('dersAcik', !goster);
    this.g.degisti();
  }

  /**
   * Ders turunda bir sorunun ilk cevabı: ilerleme (tekrar aralığı) ve puan işlenir.
   * @param {string} yapiId
   * @param {boolean} dogru
   * @param {number} puan
   */
  dersCevabi(yapiId, dogru, puan) {
    this.ilerleme = cevabiIsle(this.ilerleme, yapiId, dogru, Date.now());
    depoYaz(DEPO_ILERLEME, this.ilerleme);
    if (puan) {
      this.oyun = puanEkle(this.oyun, puan, this.bugun());
      this.oyunuYaz();
    }
  }

  /**
   * Ders turu bitti: aşamanın sonucu kaydedilir, sonuç kartı açılır.
   * @param {import('./ders.js').DersTuru} tur
   */
  dersBitti(tur) {
    const ozet = dersOzeti(tur);
    const duzeyOnce = duzeyHesapla(this.oyun.toplam - ozet.puan).duzey;
    /** @type {TurSonucu} */
    const sonuc = { puan: ozet.puan, bonus: 0, gecti: false, ilkGecis: false, sonrakiAcildi: false, duzeyOnce };
    const bulunan = this.yol ? dersBul(this.yol, tur.ders) : null;
    if (bulunan) {
      const s = dersSonucu(this.oyun, bulunan.ders, tur.asama, ozet.dogru, ozet.soru);
      this.oyun = s.oyun;
      sonuc.gecti = s.gecti;
      sonuc.ilkGecis = s.ilkGecis;
      sonuc.sonrakiAcildi = s.ilkGecis;
      if (s.bonus) {
        sonuc.bonus = s.bonus;
        this.oyun = puanEkle(this.oyun, s.bonus, this.bugun());
      }
    }
    this.oyunuYaz();
    this.dersSonu = { tur, sonuc, sure: Date.now() - tur.basla };
    this.ekran = 'dersOzet';
    this.ciz();
  }

  /** Ders turundan ya da sonuç kartından yola dönülür; yarım tur kaydedilmez. */
  derstenCik() {
    this.yolEkrani();
  }

  /**
   * Dersin yolda görünen adı: "Büyük kemikler 1/2".
   * @param {Unite} unite
   * @param {Ders} ders
   */
  dersAdi(unite, ders) {
    return ders.toplam > 1 ? this.g.t('quiz.dersAdi', { ad: this.uniteAdi(unite.ad), n: ders.sira + 1, toplam: ders.toplam }) : this.uniteAdi(unite.ad);
  }

  /** @param {number} i */
  asamaAdi(i) {
    return this.g.t(`quiz.asama.${i}`);
  }

  /** Yarım kalan turu sürdürür: ünite ya da günlük quizse önce sahnesi yeniden kurulur. */
  async devamEt() {
    const ham = /** @type {any} */ (depoOku(DEPO_TUR, null));
    const kaynak = ham?.kaynak;
    if (kaynak?.tur === 'unite' || kaynak?.tur === 'gunluk') {
      const unite = this.unite(kaynak.unite);
      const gecerli = unite && !(kaynak.tur === 'gunluk' && (kaynak.gun !== this.bugun() || gunlukSonucu(this.oyun, kaynak.gun)));
      if (!unite || !gecerli) {
        depoSil(DEPO_TUR);
        this.anaSayfa();
        return;
      }
      const adaylar = await this.uniteSahnesi(unite);
      if (!adaylar) return;
      this.adaylar = adaylar;
    } else if (kaynak?.tur === 'ders') {
      const bulunan = this.yol && typeof kaynak.ders === 'string' ? dersBul(this.yol, kaynak.ders) : null;
      if (!bulunan) {
        depoSil(DEPO_TUR);
        this.anaSayfa();
        return;
      }
      const adaylar = await this.uniteSahnesi(bulunan.unite);
      if (!adaylar) return;
      const istenen = new Set(bulunan.ders.yapilar);
      this.adaylar = adaylar.filter((y) => istenen.has(y.id));
    } else {
      this.adaylar = this.g.adaylar();
    }
    const tur = turOku(ham, new Set(this.kimlikler));
    if (!tur) {
      depoSil(DEPO_TUR);
      this.anaSayfa();
      return;
    }
    this.turuKur(tur, true);
  }

  /**
   * @param {Tur} tur
   * @param {boolean} [devam] Yarım kalan tur mu
   */
  turuKur(tur, devam = false) {
    this.tur = tur;
    this.ekran = 'tur';
    this.bitenTur = null;
    this.sonuc = null;
    this.devam = devam;
    this.tiklanan = null;
    this.oncekiPoz = null;
    depoYaz(DEPO_TUR, tur);
    this.g.gorunum.isaretle(new Map(), false);
    this.soruyaBasla();
    // Önce panel çizilir: kamera, panelin kapattığı alanı hesaba katarak yerleşir.
    this.ciz();
    this.sahneyeBak();
    if (this.cevaplandi()) this.isaretle(false);
  }

  // -------------------------------------------------------------------------
  // Süre
  // -------------------------------------------------------------------------

  sureli() {
    return !!this.tur?.kaynak.sureli;
  }

  /** Süreli turda cevap beklenen soru için sayacı başlatır. */
  soruyaBasla() {
    this.sayaciDurdur();
    if (!this.sureli() || !this.cevapBekliyor()) return;
    this.soruBasi = Date.now();
    this.sayac = setInterval(() => this.sureyiGuncelle(), 200);
  }

  sayaciDurdur() {
    if (this.sayac !== null) clearInterval(this.sayac);
    this.sayac = null;
  }

  /** Kalan süre (saniye). */
  kalan() {
    return Math.max(0, SORU_SURESI - (Date.now() - this.soruBasi) / 1000);
  }

  sureyiGuncelle() {
    const kalan = this.kalan();
    if (this.sureCubugu) this.sureCubugu.style.width = `${(kalan / SORU_SURESI) * 100}%`;
    if (this.sureYazisi) this.sureYazisi.textContent = this.g.t('quiz.kalan', { n: Math.ceil(kalan) });
    if (kalan <= 0) this.cevabiIsle('', null);
  }

  // -------------------------------------------------------------------------
  // Cevap
  // -------------------------------------------------------------------------

  /** Sıradaki soru cevaplanmış mı (cevap gösteriliyor mu). */
  cevaplandi() {
    const soru = this.tur ? gecerliSoru(this.tur) : null;
    return !!soru && soru.cevap !== null;
  }

  /** Cevap beklenirken true: ana modül bu sırada tıklamayı ve üzerine gelmeyi quize yollar. */
  cevapBekliyor() {
    if (this.ekran === 'ders') return this.ders.tiklamaBekliyor();
    return this.ekran === 'tur' && !!this.tur && !turBitti(this.tur) && !this.cevaplandi();
  }

  /**
   * Model üzerinde bir ağa tıklandı.
   * @param {string} ag
   */
  tikla(ag) {
    if (this.ekran === 'ders') {
      this.ders.tikla(ag);
      return;
    }
    if (!this.tur || !this.cevapBekliyor()) return;
    const kayit = this.g.agdan.get(ag);
    const soru = gecerliSoru(this.tur);
    if (!kayit || !soru) return;
    // Sorulan yapının kapsadığı her ağ doğru sayılır: bölümleri ayrı modellenmiş bir
    // kas sorulduğunda (Musculus biceps brachii) başlarından herhangi birine tıklamak
    // doğrudur. Yanlışta cevap, tıklanan ağın kendi yapısıdır.
    const sorulan = this.g.kimlikten.get(soru.yapiId);
    const dogruAg = !!sorulan && this.g.kapsanan(sorulan).includes(ag);
    this.cevabiIsle(dogruAg ? soru.yapiId : kayit.yapi.id, yapiAglari(kayit.yapi, kayit.taraf));
  }

  /**
   * Cevabı tura, ilerlemeye ve puana işler.
   * @param {string} yapiId Tıklanan yapı; süre dolduysa boş dizgi
   * @param {string[] | null} tiklanan Tıklanan ağlar
   */
  cevabiIsle(yapiId, tiklanan) {
    if (!this.tur || !this.cevapBekliyor()) return;
    const kaynak = this.tur.kaynak;
    const kalan = this.kalan();
    this.sayaciDurdur();
    const sonuc = cevapla(this.tur, yapiId, (dogru) => cevapPuani({ dogru, sureli: kaynak.sureli, kalan, gunluk: kaynak.tur === 'gunluk' }));
    if (!sonuc) return;
    this.tur = sonuc.tur;
    this.ilerleme = cevabiIsle(this.ilerleme, sonuc.beklenen, sonuc.dogru, Date.now());
    if (kaynak.tur !== 'gunluk') this.oyun = puanEkle(this.oyun, sonuc.puan, this.bugun());
    depoYaz(DEPO_ILERLEME, this.ilerleme);
    depoYaz(DEPO_TUR, this.tur);
    this.oyunuYaz();
    this.tiklanan = tiklanan;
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
      this.turuBitir(this.tur);
    } else {
      depoYaz(DEPO_TUR, this.tur);
      this.soruyaBasla();
    }
    this.ciz();
  }

  /**
   * Biten turu kaydeder: ünitede geçme ve ilk geçiş puanı, günlük quizde günün sonucu.
   * @param {Tur} tur
   */
  turuBitir(tur) {
    const ozet = turOzeti(tur);
    const k = tur.kaynak;
    const duzeyOnce = duzeyHesapla(this.oyun.toplam - (k.tur === 'gunluk' ? 0 : ozet.puan)).duzey;
    /** @type {TurSonucu} */
    const sonuc = { puan: ozet.puan, bonus: 0, gecti: null, ilkGecis: false, sonrakiAcildi: false, duzeyOnce };
    if (k.tur === 'unite' && k.unite) {
      const acikOnce = this.yol ? uniteDurumlari(this.yol, this.oyun) : null;
      const s = uniteSonucu(this.oyun, k.unite, ozet.dogru, ozet.toplam);
      this.oyun = s.oyun;
      sonuc.gecti = s.gecti;
      sonuc.ilkGecis = s.ilkGecis;
      if (s.ilkGecis) {
        sonuc.bonus = PUAN.uniteGecme;
        this.oyun = puanEkle(this.oyun, PUAN.uniteGecme, this.bugun());
      }
      const sonraki = this.sonrakiUnite(k.unite);
      sonuc.sonrakiAcildi = !!(sonraki && acikOnce && !acikOnce.get(sonraki.id)?.acik && s.gecti);
    } else if (k.tur === 'ders' && k.ders && this.yol && k.asama !== undefined) {
      const bulunan = dersBul(this.yol, k.ders);
      if (bulunan) {
        const s = dersSonucu(this.oyun, bulunan.ders, k.asama, ozet.dogru, ozet.toplam);
        this.oyun = s.oyun;
        sonuc.gecti = s.gecti;
        sonuc.ilkGecis = s.ilkGecis;
        sonuc.sonrakiAcildi = s.ilkGecis;
        if (s.bonus) {
          sonuc.bonus = s.bonus;
          this.oyun = puanEkle(this.oyun, s.bonus, this.bugun());
        }
      }
    } else if (k.tur === 'gunluk' && k.gun) {
      const onceki = gunlukSonucu(this.oyun, k.gun);
      this.oyun = gunluguKaydet(this.oyun, { gun: k.gun, dogru: ozet.dogru, toplam: ozet.toplam, puan: ozet.puan });
      if (!onceki && ozet.puan) this.oyun = puanEkle(this.oyun, ozet.puan, k.gun);
    }
    this.ilerleme = turuKaydet(this.ilerleme, tur, Date.now());
    depoYaz(DEPO_ILERLEME, this.ilerleme);
    this.oyunuYaz();
    depoSil(DEPO_TUR);
    this.sayaciDurdur();
    this.bitenTur = tur;
    this.tur = null;
    this.sonuc = sonuc;
    this.ekran = 'ozet';
  }

  /**
   * Aynı bölümde ünitenin ardından gelen ünite.
   * @param {string} id
   */
  sonrakiUnite(id) {
    const bolum = this.yol?.bolumler.find((b) => b.uniteler.some((u) => u.id === id));
    if (!bolum) return null;
    const i = bolum.uniteler.findIndex((u) => u.id === id);
    return bolum.uniteler[i + 1] ?? null;
  }

  /** Gizlenmiş yapıları gösterir ve serbest turu yeni sahneyle yeniden kurar. */
  tumunuGoster() {
    this.g.tumunuGoster();
    this.serbestBaslat();
  }

  // -------------------------------------------------------------------------
  // Çizim
  // -------------------------------------------------------------------------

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

  /**
   * İlerleme çubuğu.
   * @param {number} oran 0-1
   * @param {string} [sinif]
   */
  cubuk(oran, sinif = '') {
    const ic = el('span', {});
    ic.style.width = `${Math.round(Math.min(1, Math.max(0, oran)) * 100)}%`;
    return el('span', { sinif: `quizCubuk ${sinif}`.trim(), 'aria-hidden': 'true' }, ic);
  }

  /** @param {number} n 0-3 */
  yildizlar(n) {
    const { t } = this.g;
    return el('span', { sinif: 'quizYildiz', role: 'img', 'aria-label': t('quiz.yildiz', { n }) }, '★'.repeat(n), el('span', { sinif: 'bos' }, '★'.repeat(3 - n)));
  }

  /** Turun başlığı: ünitenin adı ya da serbest quiz, günlük quiz. */
  turBasligi() {
    const { t } = this.g;
    const k = this.tur?.kaynak ?? this.bitenTur?.kaynak;
    if (!k) return t('menu.quiz');
    if (k.tur === 'serbest') return t('quiz.serbest');
    if (k.tur === 'ders') {
      const bulunan = this.yol && k.ders ? dersBul(this.yol, k.ders) : null;
      return bulunan ? `${this.dersAdi(bulunan.unite, bulunan.ders)} · ${this.asamaAdi(k.asama ?? 0)}` : '';
    }
    const unite = this.unite(k.unite);
    const ad = unite ? this.uniteAdi(unite.ad) : '';
    return k.tur === 'gunluk' ? `${t('quiz.gunluk')} · ${ad}` : ad;
  }

  cikDugmesi() {
    return el('button', { type: 'button', sinif: 'dugme', onclick: () => this.g.cik() }, this.g.t('quiz.cik'));
  }

  anaDugmesi() {
    return el('button', { type: 'button', sinif: 'dugme', onclick: () => this.anaSayfa() }, this.g.t('quiz.anaSayfa'));
  }

  ciz() {
    this.sureCubugu = null;
    this.sureYazisi = null;
    if (this.ekran === 'ana') this.anaCiz();
    else if (this.ekran === 'yol') this.anaCiz();
    else if (this.ekran === 'hazirlik') this.bitir(el('div', { sinif: 'quiz' }, el('p', { sinif: 'quizEtiket' }, this.g.t('menu.quiz')), el('p', { role: 'status' }, this.g.t('quiz.hazirlaniyor'))));
    else if (this.ekran === 'yok') this.yokCiz();
    else if (this.ekran === 'ozet') this.ozetCiz();
    else if (this.ekran === 'ders') this.ders.ciz();
    else if (this.ekran === 'dersOzet') this.dersOzetCiz();
    else if (this.ekran === 'sinav') this.sinav?.ciz();
    else this.turCiz();
  }

  /** 5 şıklı sınav kipini açar (sinav-arayuz.js ilk girişte indirilir). */
  sinavAc() {
    this.ders.birak();
    this.sayaciDurdur();
    this.belirtec = {};
    this.ekran = 'sinav';
    this.cizilenEkran = null;
    this.g.gorunum.isaretle(new Map(), false);
    this.sinavSozu ??= import('./sinav-arayuz.js').then(({ SinavEkrani }) => {
      const ekran = new SinavEkrani({
        kap: this.g.kap,
        t: this.g.t,
        arayuzDili: this.g.arayuzDili,
        veriAl: async () => (this.g.sinavVerisiYukle ? this.g.sinavVerisiYukle() : { yapilar: [], tablolar: null, isaretDizini: null, hareketDosyasi: null, taslak: false }),
        puanIsle: (kayitlar) => {
          let ekPuan = 0;
          const zaman = Date.now();
          for (const k of kayitlar) {
            this.ilerleme = cevabiIsle(this.ilerleme, k.yapiId, k.dogru, zaman);
            ekPuan += k.puan;
          }
          depoYaz(DEPO_ILERLEME, this.ilerleme);
          if (ekPuan) {
            this.oyun = puanEkle(this.oyun, ekPuan, this.bugun());
            this.oyunuYaz();
          }
        },
        vurgula: (yapiId) => {
          const y = yapiId ? this.g.kimlikten.get(yapiId) : undefined;
          const aglar = y ? this.g.kapsanan(y) : [];
          this.g.gorunum.isaretle(new Map(aglar.map((ag) => [ag, /** @type {const} */ ('secili')])), false);
        },
        kartAdresi: (yapiId) => (this.g.kartAdresi ? this.g.kartAdresi(yapiId) : `#/yapi/${encodeURIComponent(yapiId)}`),
        cik: () => this.anaSayfa(),
        degisti: () => this.g.degisti(),
      });
      this.sinav = ekran;
      return ekran;
    });
    this.bitir(el('div', { sinif: 'quiz' }, el('p', { sinif: 'quizEtiket' }, this.g.t('sinav.baslik')), el('p', { role: 'status' }, this.g.t('quiz.hazirlaniyor'))));
    this.sinavSozu.then(
      (ekran) => {
        if (this.etkin && this.ekran === 'sinav') ekran.ac();
      },
      () => {
        this.sinavSozu = null;
        if (this.etkin && this.ekran === 'sinav') this.anaSayfa();
      },
    );
  }

  /**
   * Paneli doldurur ve odaklanacak düğmeye geçer.
   * @param {HTMLElement} govde
   * @param {HTMLElement | null} [odak]
   */
  bitir(govde, odak = null) {
    // Ana sayfada (yol) ve sınav kipinde panel daha geniş ve uzundur.
    this.g.kap.classList.toggle('quizYolPaneli', this.ekran === 'ana' || this.ekran === 'yol' || this.ekran === 'sinav');
    doldur(this.g.kap, govde);
    const ekranDegisti = this.cizilenEkran !== this.ekran;
    if (ekranDegisti) this.g.kap.scrollTop = 0;
    this.cizilenEkran = this.ekran;
    if (ekranDegisti) odak?.focus({ preventScroll: true });
    this.g.degisti();
  }

  /** Düzey, toplam puan, seri ve günlük hedef; ayarlar (hedef, süreli tur, puan kuralı) açılır bölümde. */
  durumOgesi() {
    const { t } = this.g;
    const gun = this.bugun();
    const d = duzeyHesapla(this.oyun.toplam);
    const b = bugunkuDurum(this.oyun, gun);
    const seri = seriHesapla(this.oyun, gun);
    const hedefSecimi = el('select', {
      'aria-label': t('quiz.hedef'),
      onchange: (/** @type {Event} */ e) => {
        this.oyun = hedefAyarla(this.oyun, Number(/** @type {HTMLSelectElement} */ (e.target).value), this.bugun());
        this.oyunuYaz();
        this.ciz();
      },
    });
    for (const h of HEDEFLER) hedefSecimi.append(el('option', { value: h, selected: h === this.oyun.hedef }, t('quiz.hedefSecenek', { n: h })));
    const sureli = el('input', {
      type: 'checkbox', checked: this.oyun.sureli,
      onchange: (/** @type {Event} */ e) => {
        this.oyun = { ...this.oyun, sureli: /** @type {HTMLInputElement} */ (e.target).checked };
        this.oyunuYaz();
      },
    });
    return el('div', { sinif: 'quizDurum' },
      el('div', { sinif: 'quizDurumSatir' },
        el('p', { sinif: 'quizDuzey' }, t('quiz.duzey', { n: d.duzey })),
        el('p', { sinif: 'soluk kucuk' }, t('quiz.toplamPuan', { n: this.oyun.toplam })),
        el('p', { sinif: seri > 0 ? 'quizSeri var' : 'quizSeri' }, t('quiz.seri', { n: seri }))),
      el('p', { sinif: 'quizBugun' }, b.tamam ? t('quiz.hedefTuttu', { puan: b.puan }) : t('quiz.bugun', { puan: b.puan, hedef: b.hedef })),
      this.cubuk(b.puan / b.hedef, b.tamam ? 'tamam' : ''),
      el('details', { sinif: 'quizAyarlar', open: this.ayarlarAcik, ontoggle: (/** @type {Event} */ e) => { this.ayarlarAcik = /** @type {HTMLDetailsElement} */ (e.target).open; } },
        el('summary', {}, t('quiz.ayarlar')),
        el('p', { sinif: 'soluk kucuk' }, t('quiz.duzeyIlerleme', { bu: d.bu, gereken: d.gereken, n: d.duzey + 1 })),
        this.cubuk(d.bu / d.gereken),
        el('label', { sinif: 'quizHedef soluk kucuk' }, t('quiz.hedef'), ' ', hedefSecimi),
        el('label', { sinif: 'quizSureli' }, sureli, el('span', {}, t('quiz.sureli', { n: SORU_SURESI }))),
        el('p', { sinif: 'soluk kucuk' }, t('quiz.puanKurali', { dogru: PUAN.dogru, k: ASAMA_PUANI[0], a: ASAMA_PUANI[1], u: ASAMA_PUANI[2] }))));
  }

  /**
   * Quizin ana sayfası, EasyAnat'taki yol düzeninde (312): üstte durum şeridi (düzey, puan, seri,
   * günlük hedef), yarım tur, günlük ve serbest quiz düğmeleri, bölüm sekmeleri; altında
   * bölümler sırayla. Her ünite bir kart ("Bunu biliyorum" düğmesiyle) ve altında zikzak dizilmiş
   * ders düğümleridir (317); düğüme basınca dersin kutusu açılır (üç aşama, yapılar, Başla).
   * Ünitenin sonunda kupa durur.
   */
  anaCiz() {
    const { t } = this.g;
    const gun = this.bugun();
    const govde = el('div', { sinif: 'quiz quizYolu' }, this.durumOgesi());
    if (!this.g.girisYapildi?.()) {
      govde.append(el('div', { sinif: 'quizGirisOneri' },
        el('p', {}, t('quiz.girisOneri')),
        el('a', { href: '#/hesap', sinif: 'dugme' }, t('quiz.girisOneriDugme')),
      ));
    }
    /** @type {HTMLElement | null} */
    let odak = null;

    // Yarım kalan tur
    const ham = /** @type {any} */ (depoOku(DEPO_TUR, null));
    if (ham && Array.isArray(ham.sorular)) {
      const k = ham.kaynak;
      const unite = k?.tur === 'unite' || k?.tur === 'gunluk' ? this.unite(k.unite) : null;
      const ders = k?.tur === 'ders' && this.yol && typeof k.ders === 'string' ? dersBul(this.yol, k.ders) : null;
      const ad = k?.tur === 'ders'
        ? (ders ? `${this.dersAdi(ders.unite, ders.ders)} · ${this.asamaAdi(k.asama)}` : null)
        : k?.tur === 'unite' || k?.tur === 'gunluk' ? (unite ? this.uniteAdi(unite.ad) : null) : t('quiz.serbest');
      const bayat = (k?.tur === 'gunluk' && (k.gun !== gun || Boolean(gunlukSonucu(this.oyun, gun))))
        || (k?.tur === 'serbest' && !turOku(ham, new Set(this.g.adaylar().map((y) => y.id))));
      if (bayat) depoSil(DEPO_TUR);
      else if (ad) {
        odak = el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => this.devamEt() }, t('quiz.devamEt'));
        govde.append(el('div', { sinif: 'quizYarim' }, el('p', {}, t('quiz.devamBasligi', { ad })), odak));
      }
    }

    // Günlük ve serbest quiz: yolun dışındaki iki tur
    const gunluk = this.yol ? gunlukUnite(this.yol, gun) : null;
    const bitti = gunlukSonucu(this.oyun, gun);
    const gunlukAlt = bitti
      ? t('quiz.gunlukBitti', { dogru: bitti.dogru, toplam: bitti.toplam, puan: bitti.puan })
      : gunluk ? t('quiz.gunlukAciklama', { ad: this.uniteAdi(gunluk.ad) }) : (this.yolHatasi ? t('quiz.yolHatasi') : t('quiz.hazirlaniyor'));
    govde.append(el('div', { sinif: 'quizTurlar' },
      el('button', { type: 'button', sinif: 'quizTurDugme', disabled: Boolean(bitti) || !gunluk, onclick: () => { if (gunluk) this.uniteBaslat(gunluk, true); } },
        el('span', { sinif: 'quizTurAd' }, t('quiz.gunluk')), el('span', { sinif: 'quizTurAlt' }, gunlukAlt)),
      el('button', { type: 'button', sinif: 'quizTurDugme', onclick: () => this.serbestBaslat() },
        el('span', { sinif: 'quizTurAd' }, t('quiz.serbest')), el('span', { sinif: 'quizTurAlt' }, t('quiz.serbestAciklama'))),
      el('button', { type: 'button', sinif: 'quizTurDugme tamSatir', onclick: () => this.sinavAc() },
        el('span', { sinif: 'quizTurAd' }, t('sinav.baslik')), el('span', { sinif: 'quizTurAlt' }, t('sinav.dugmeAciklama')))));

    if (!this.yol) {
      govde.append(el('p', { role: 'status', sinif: 'soluk' }, this.yolHatasi ? t('quiz.yolHatasi') : t('quiz.hazirlaniyor')));
      govde.append(el('div', { sinif: 'quizEylem' }, this.cikDugmesi()));
      this.bitir(govde, odak);
      return;
    }

    const siradaki = siradakiDers(this.yol, this.oyun);
    const dil = this.g.terimDili();
    const oranYuzde = Math.round(GECME_ORANI * 100);
    /** @type {HTMLElement[]} */
    const bolumOgeleri = [];

    // Bölüm sekmeleri: basınca o bölüme kayılır
    const sekmeler = el('nav', { sinif: 'quizSekmeler', 'aria-label': t('quiz.yol') });
    this.yol.bolumler.forEach((bolum, bi) => {
      const biten = bolum.uniteler.filter((u) => { const o = uniteDersOzeti(u, this.oyun); return o.biten === o.toplam; }).length;
      sekmeler.append(el('button', { type: 'button', onclick: () => bolumOgeleri[bi]?.scrollIntoView({ block: 'start', behavior: 'smooth' }) },
        el('span', { sinif: 'quizSekmeAd' }, this.uniteAdi(bolum.ad)),
        el('span', { sinif: 'quizSekmeAlt' }, t('quiz.uniteSayisi', { gecti: biten, toplam: bolum.uniteler.length }))));
    });
    govde.append(sekmeler, el('p', { sinif: 'soluk kucuk quizYolNotu' }, t('quiz.yolAciklama', { oran: oranYuzde })));

    this.yol.bolumler.forEach((bolum, bi) => {
      const yapiSayisi = new Set(bolum.uniteler.flatMap((u) => u.yapilar)).size;
      const bolumOgesi = el('section', { sinif: 'quizBolumYol' },
        el('header', { sinif: 'quizBolumBas' },
          el('p', { sinif: 'quizUstYazi' }, t('quiz.bolumNo', { n: bi + 1 })),
          el('h2', {}, this.uniteAdi(bolum.ad)),
          el('p', { sinif: 'soluk' }, t('quiz.bolumAlt', { n: bolum.uniteler.length, yapi: yapiSayisi }))));
      bolumOgeleri.push(bolumOgesi);
      bolum.uniteler.forEach((unite, ui) => {
        const ozet = uniteDersOzeti(unite, this.oyun);
        const durumlar = dersDurumlari(unite, this.oyun);
        const uniteDersleri = dersler(unite);
        const bilgi = [t('quiz.dersSayisi', { biten: ozet.biten, toplam: ozet.toplam })];
        if (ozet.tac) bilgi.push(t('quiz.tacSayisi', { n: ozet.tac }));
        bilgi.push(t('quiz.yapiSayisi', { n: unite.yapilar.length }));
        // "Bunu biliyorum": ünitenin hiçbir dersi keşfedilmemişken görünür (EasyAnat'taki gibi).
        const biliyorum = ozet.biten === 0
          ? el('button', {
            type: 'button', sinif: 'quizBiliyorum', 'aria-label': t('quiz.bunuBiliyorumEtiket', { ad: this.uniteAdi(unite.ad) }),
            onclick: () => { this.oyun = bunuBiliyorum(this.oyun, unite); this.oyunuYaz(); this.ciz(); },
          }, t('quiz.bunuBiliyorum'))
          : null;
        bolumOgesi.append(el('div', { sinif: `quizUniteKart${ozet.biten === ozet.toplam ? ' gecti' : ''}` },
          el('div', { sinif: 'quizUniteMetin' },
            el('p', { sinif: 'quizUstYazi' }, t('quiz.uniteNo', { n: ui + 1 })),
            el('h3', {}, this.uniteAdi(unite.ad)),
            el('p', { sinif: 'quizUniteBilgi' }, bilgi.join(' · '))),
          biliyorum));

        uniteDersleri.forEach((ders, di) => {
          const d = durumlar[di];
          const tac = d.asama >= ASAMALAR.length;
          const sirada = siradaki?.id === ders.id;
          const secik = this.acikDers === ders.id;
          // Düğüm zikzak dizilir (orta, sağ, orta, sol); halka geçilen aşamaları gösterir.
          const kayma = ['orta', 'sag', 'orta', 'sol'][di % 4];
          const durumAdi = !d.acik ? t('quiz.dersDurum.kilitli') : tac ? t('quiz.dersDurum.tac') : d.asama ? t('quiz.dersDurum.ilerliyor', { n: d.asama }) : t('quiz.dersDurum.yeni');
          const dugum = el('button', {
            type: 'button',
            sinif: ['quizDugum', d.asama ? 'gecti' : '', tac ? 'tac' : '', !d.acik ? 'kilitli' : '', sirada ? 'sirada' : ''].filter(Boolean).join(' '),
            'aria-expanded': String(secik), 'aria-label': t('quiz.dersDugum', { ad: this.dersAdi(unite, ders), durum: durumAdi }),
            onclick: () => { this.acikDers = secik ? null : ders.id; this.acikAsama = null; this.ciz(); },
          }, simge(tac ? 'tac' : d.acik ? 'yildiz' : 'kilit'));
          dugum.style.setProperty('--halka', String(d.asama / ASAMALAR.length));
          bolumOgesi.append(el('div', { sinif: `quizDugumSira ${kayma}` }, sirada && !secik ? el('span', { sinif: 'quizBalon' }, t('quiz.baslaBalon')) : null, dugum));
          if (sirada && !odak) odak = dugum;
          if (secik) {
            const kutu = this.dersKutusu(unite, ders, d, ui, dil, oranYuzde);
            bolumOgesi.append(kutu.oge);
            odak = kutu.odak ?? dugum;
          }
        });
        const hepsi = ozet.biten === ozet.toplam;
        bolumOgesi.append(el('div', { sinif: 'quizDugumSira orta' },
          el('span', { sinif: hepsi ? 'quizKupa kazanildi' : 'quizKupa', role: 'img', 'aria-label': t(hepsi ? 'quiz.uniteKupaKazanildi' : 'quiz.uniteKupa', { ad: this.uniteAdi(unite.ad) }) }, simge('kupa'))));
      });
      govde.append(bolumOgesi);
    });

    // Ayrıntısı açık dersin sahnede duran yapıları modelde vurgulanır.
    const acik = this.acikDers ? dersBul(this.yol, this.acikDers) : null;
    const vurgu = acik
      ? acik.ders.yapilar.flatMap((id) => { const y = this.g.kimlikten.get(id); return y ? this.g.kapsanan(y) : []; })
      : [];
    this.g.gorunum.isaretle(new Map(vurgu.map((ag) => [ag, /** @type {const} */ ('secili')])), false);

    const genel = genelOzet(this.ilerleme);
    if (genel.tur) govde.append(el('p', { sinif: 'soluk kucuk' }, t('quiz.genel', { dogru: genel.dogru, yanlis: genel.yanlis, tur: genel.tur })));
    govde.append(el('div', { sinif: 'quizEylem' }, this.cikDugmesi()));
    this.bitir(govde, odak);
  }

  /**
   * Düğümün altında açılan ders kutusu (EasyAnat'taki gibi): üst yazı, dersin adı, üç aşama
   * sekmesi (geçilen işaretli, açılmamışı kilitli), aşamanın açıklaması, yapıların adları ve
   * başlatma düğmesi.
   * @param {Unite} unite
   * @param {Ders} ders
   * @param {import('./yol.js').DersDurumu} d
   * @param {number} ui
   * @param {TerimDili} dil
   * @param {number} oranYuzde
   * @returns {{ oge: HTMLElement, odak: HTMLElement | null }}
   */
  dersKutusu(unite, ders, d, ui, dil, oranYuzde) {
    const { t } = this.g;
    const sonAcik = Math.min(d.asama, ASAMALAR.length - 1);
    const secili = this.acikAsama !== null && this.acikAsama <= sonAcik ? this.acikAsama : sonAcik;
    const sekmeler = el('div', { sinif: 'quizAsamalar', role: 'tablist', 'aria-label': this.dersAdi(unite, ders) });
    ASAMALAR.forEach((_, i) => {
      const gecildi = d.asama > i;
      const acilmis = d.acik && i <= d.asama;
      sekmeler.append(el('button', {
        type: 'button', role: 'tab', 'aria-selected': String(i === secili), disabled: !acilmis,
        sinif: `quizAsama${gecildi ? ' gecti' : ''}`,
        onclick: () => { this.acikAsama = i; this.ciz(); },
        onkeydown: (/** @type {KeyboardEvent} */ e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          const aciklar = /** @type {HTMLButtonElement[]} */ ([...sekmeler.querySelectorAll('button:not([disabled])')]);
          const idx = aciklar.indexOf(/** @type {HTMLButtonElement} */ (e.currentTarget));
          if (idx < 0 || aciklar.length < 2) return;
          e.preventDefault();
          const sonraki = aciklar[(idx + (e.key === 'ArrowRight' ? 1 : aciklar.length - 1)) % aciklar.length];
          sonraki.click();
          const yeniSekme = /** @type {HTMLButtonElement[]} */ ([...(this.g.kap.querySelector('.quizAsamalar')?.querySelectorAll('button:not([disabled])') ?? [])])[aciklar.indexOf(sonraki)];
          yeniSekme?.focus({ preventScroll: true });
        },
      }, gecildi ? simge('onay') : null, this.asamaAdi(i)));
    });
    const yapilar = /** @type {Yapi[]} */ (ders.yapilar.map((id) => this.g.kimlikten.get(id)).filter((y) => y !== undefined));
    const cipler = yapilar.map((y) => terimOgesi('span', yapiAdi(y, dil), y.ad[dil] ? dil : 'la', 'quizCip'));
    /** @type {HTMLElement | null} */
    let basla = null;
    /** @type {HTMLElement[]} */
    const metin = [];
    if (!d.acik) {
      metin.push(el('p', { sinif: 'soluk' }, t('quiz.dersKilit', { oran: oranYuzde })));
    } else {
      metin.push(el('p', {}, t(`quiz.asamaMetni.${secili}`)));
      metin.push(el('p', { sinif: 'soluk kucuk' }, t('quiz.asamaGecme', { oran: oranYuzde, puan: ASAMA_PUANI[secili] })));
      const etiket = t(d.asama > secili ? 'quiz.asamaTekrar' : 'quiz.asamaBasla', { asama: this.asamaAdi(secili) });
      basla = el('button', { type: 'button', sinif: 'dugme birincil quizDersBasla', onclick: () => this.dersBaslat(unite, ders, secili) }, etiket);
    }
    const oge = el('div', { sinif: 'quizDers' },
      el('p', { sinif: 'quizUstYazi' }, `${t('quiz.uniteNo', { n: ui + 1 })} · ${t('quiz.dersNo', { n: ders.sira + 1 })}`),
      el('h3', {}, this.dersAdi(unite, ders)),
      d.acik ? sekmeler : null,
      ...metin,
      el('div', { sinif: 'quizCipler' }, ...cipler),
      basla);
    return { oge, odak: basla };
  }

  yokCiz() {
    const { t } = this.g;
    const gizliVar = !this.yokUnite && this.g.gizliVar();
    const govde = el(
      'div',
      { sinif: 'quiz' },
      el('p', { sinif: 'quizEtiket' }, this.yokUnite ?? t('quiz.serbest')),
      el('p', {}, this.yokUnite ? t('quiz.uniteYok') : t('quiz.yok')),
      el(
        'div',
        { sinif: 'quizEylem' },
        gizliVar ? el('button', { type: 'button', sinif: 'dugme', onclick: () => this.tumunuGoster() }, t('quiz.tumunuGoster')) : null,
        this.anaDugmesi(),
        this.cikDugmesi(),
      ),
    );
    this.bitir(govde);
  }

  ozetCiz() {
    const { t } = this.g;
    const tur = this.bitenTur;
    const sonuc = this.sonuc;
    if (!tur || !sonuc) return this.anaSayfa();
    const ozet = turOzeti(tur);
    const k = tur.kaynak;
    const govde = el(
      'div',
      { sinif: 'quiz' },
      el('p', { sinif: 'quizEtiket' }, `${this.turBasligi()} · ${t('quiz.bitti')}`),
      el('h2', { sinif: 'quizPuan' }, t('quiz.puan', { dogru: ozet.dogru, toplam: ozet.toplam })),
      el('p', { sinif: 'quizKazanilan' }, t('quiz.kazanilan', { n: sonuc.puan + sonuc.bonus })),
    );
    if (sonuc.gecti !== null && k.tur === 'ders') {
      const asama = k.asama ?? 0;
      if (sonuc.gecti) {
        govde.append(el('p', { sinif: 'quizSonuc dogru' }, t('quiz.asamaGecti', { asama: this.asamaAdi(asama) })));
        if (sonuc.ilkGecis) govde.append(el('p', { sinif: 'kucuk' }, t('quiz.ilkGecis', { n: sonuc.bonus })));
        if (sonuc.ilkGecis && asama + 1 < ASAMALAR.length) govde.append(el('p', { sinif: 'kucuk' }, t('quiz.sonrakiAsamaAcildi', { asama: this.asamaAdi(asama + 1) })));
        if (sonuc.ilkGecis && asama + 1 === ASAMALAR.length) govde.append(el('p', { sinif: 'quizSonuc dogru' }, t('quiz.tacKazanildi')));
      } else {
        govde.append(el('p', { sinif: 'quizSonuc yanlis' }, t('quiz.uniteKaldi', { oran: Math.round(GECME_ORANI * 100) })));
      }
    } else if (sonuc.gecti !== null) {
      if (sonuc.gecti) {
        govde.append(el('p', { sinif: 'quizSonuc dogru' }, t('quiz.uniteGecti'), ' ', this.yildizlar(yildiz(ozet.dogru / ozet.toplam))));
        if (sonuc.ilkGecis) govde.append(el('p', { sinif: 'kucuk' }, t('quiz.ilkGecis', { n: sonuc.bonus })));
        if (sonuc.sonrakiAcildi) govde.append(el('p', { sinif: 'kucuk' }, t('quiz.sonrakiAcildi')));
      } else {
        govde.append(el('p', { sinif: 'quizSonuc yanlis' }, t('quiz.uniteKaldi', { oran: Math.round(GECME_ORANI * 100) })));
      }
    }
    const duzey = duzeyHesapla(this.oyun.toplam).duzey;
    if (duzey > sonuc.duzeyOnce) govde.append(el('p', { sinif: 'quizSonuc dogru' }, t('quiz.yeniDuzey', { n: duzey })));
    const b = bugunkuDurum(this.oyun, this.bugun());
    govde.append(el('p', { sinif: 'soluk kucuk' }, b.tamam ? t('quiz.hedefTuttu', { puan: b.puan }) : t('quiz.bugun', { puan: b.puan, hedef: b.hedef })));

    if (ozet.yanlislar.length) {
      const liste = el('ul', { sinif: 'quizYanlislar' });
      const dil = this.g.terimDili();
      for (const id of ozet.yanlislar) {
        const yapi = this.g.kimlikten.get(id);
        if (yapi) liste.append(el('li', {}, terimOgesi('span', yapiAdi(yapi, dil), yapi.ad[dil] ? dil : 'la')));
      }
      govde.append(el('h3', {}, t('quiz.yanlislar')), liste);
    } else {
      govde.append(el('p', { sinif: 'quizSonuc dogru' }, t('quiz.hepsiDogru')));
    }

    const eylem = el('div', { sinif: 'quizEylem' });
    /** @type {HTMLElement | null} */
    let odak = null;
    if (k.tur === 'ders') {
      const bulunan = this.yol && k.ders ? dersBul(this.yol, k.ders) : null;
      if (bulunan) {
        const { unite, ders } = bulunan;
        const durum = dersDurumlari(unite, this.oyun)[ders.sira];
        const asama = k.asama ?? 0;
        const sonrakiDers = dersler(unite)[ders.sira + 1];
        if (durum.asama > asama && asama + 1 < ASAMALAR.length) {
          odak = el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => this.dersBaslat(unite, ders, asama + 1) }, t('quiz.devamAsama', { ad: this.dersAdi(unite, ders), asama: this.asamaAdi(asama + 1) }));
        } else if (durum.asama > asama && sonrakiDers) {
          odak = el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => this.dersBaslat(unite, sonrakiDers, 0) }, t('quiz.devamAsama', { ad: this.dersAdi(unite, sonrakiDers), asama: this.asamaAdi(0) }));
        }
        if (odak) eylem.append(odak);
        const tekrar = el('button', { type: 'button', sinif: odak ? 'dugme' : 'dugme birincil', onclick: () => this.dersBaslat(unite, ders, asama) }, t('quiz.asamaTekrar', { asama: this.asamaAdi(asama) }));
        odak ??= tekrar;
        eylem.append(tekrar);
      }
      eylem.append(el('button', { type: 'button', sinif: 'dugme', onclick: () => this.yolEkrani() }, t('quiz.yolaDon')));
    } else if (k.tur === 'unite') {
      const unite = this.unite(k.unite);
      const sonraki = k.unite ? this.sonrakiUnite(k.unite) : null;
      const acik = sonraki && this.yol ? uniteDurumlari(this.yol, this.oyun).get(sonraki.id)?.acik : false;
      if (sonraki && acik) {
        odak = el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => this.uniteBaslat(sonraki, false) }, t('quiz.sonrakiUnite'));
        eylem.append(odak);
      }
      if (unite) {
        const tekrar = el('button', { type: 'button', sinif: odak ? 'dugme' : 'dugme birincil', onclick: () => this.uniteBaslat(unite, false) }, t('quiz.tekrar'));
        odak ??= tekrar;
        eylem.append(tekrar);
      }
      eylem.append(el('button', { type: 'button', sinif: 'dugme', onclick: () => this.yolEkrani() }, t('quiz.yolaDon')));
    } else if (k.tur === 'serbest') {
      odak = el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => this.serbestBaslat() }, t('quiz.yeniTur'));
      eylem.append(odak);
    }
    eylem.append(this.anaDugmesi(), this.cikDugmesi());
    govde.append(eylem);
    this.bitir(govde, odak);
  }

  /**
   * Ders aşamasının sonuç kartı, sahnenin ortasında (EasyAnat'taki düzende): rozet ve başlık,
   * puan, doğruluk ve süre; günlük hedef; tekrar edilecek yapılar (onaylı klinik notlarıyla);
   * devam, yeniden ve yola dönüş düğmeleri.
   */
  dersOzetCiz() {
    const { t } = this.g;
    const d = this.dersSonu;
    const bulunan = d && this.yol ? dersBul(this.yol, d.tur.ders) : null;
    if (!d || !bulunan) return this.anaSayfa();
    const { unite, ders } = bulunan;
    const { tur, sonuc } = d;
    const ozet = dersOzeti(tur);
    const asama = tur.asama;
    const sonAsama = asama + 1 === ASAMALAR.length;
    const durum = dersDurumlari(unite, this.oyun)[ders.sira];

    let baslik;
    /** @type {'yildiz' | 'tac'} */
    let rozet;
    if (!sonuc.gecti) {
      baslik = t('ders.sonuc.kaldi');
      rozet = 'yildiz';
    } else if (sonAsama) {
      baslik = t('ders.sonuc.tac');
      rozet = 'tac';
    } else {
      baslik = t('ders.sonuc.gecti', { asama: this.asamaAdi(asama) });
      rozet = 'yildiz';
    }
    const kart = el('div', { sinif: 'dersKart', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dersKartBaslik' });
    kart.append(
      el('span', { sinif: `dersRozet${sonuc.gecti ? ' gecti' : ''}${rozet === 'tac' ? ' tac' : ''}`, 'aria-hidden': 'true' }, simge(rozet)),
      el('h2', { id: 'dersKartBaslik' }, baslik),
      el('p', { sinif: 'dersKartAlt' }, `${this.dersAdi(unite, ders)} · ${this.asamaAdi(asama)}`),
      el('div', { sinif: 'dersKutular' },
        el('div', { sinif: 'dersKutu puan' }, el('span', {}, t('ders.sonuc.puan')), el('strong', {}, `+${sonuc.puan + sonuc.bonus}`)),
        el('div', { sinif: 'dersKutu' }, el('span', {}, t('ders.sonuc.dogruluk')), el('strong', {}, `${Math.round(ozet.dogruluk * 100)} %`)),
        el('div', { sinif: 'dersKutu' }, el('span', {}, t('ders.sonuc.sure')), el('strong', {}, sureYaz(d.sure)))),
    );
    if (!sonuc.gecti) kart.append(el('p', { sinif: 'dersKartNot' }, t('quiz.uniteKaldi', { oran: Math.round(GECME_ORANI * 100) })));
    else if (sonuc.ilkGecis && !sonAsama) kart.append(el('p', { sinif: 'dersKartNot' }, t('quiz.sonrakiAsamaAcildi', { asama: this.asamaAdi(asama + 1) })));
    const duzey = duzeyHesapla(this.oyun.toplam).duzey;
    if (duzey > sonuc.duzeyOnce) kart.append(el('p', { sinif: 'dersKartNot dogru' }, t('quiz.yeniDuzey', { n: duzey })));

    const b = bugunkuDurum(this.oyun, this.bugun());
    kart.append(el('div', { sinif: 'dersHedef' },
      el('p', {}, el('span', {}, t('ders.sonuc.hedef')), el('span', {}, `${Math.min(b.puan, b.hedef)} / ${b.hedef}`)),
      this.cubuk(b.puan / b.hedef, b.tamam ? 'tamam' : '')));

    if (ozet.yanlislar.length) {
      const liste = el('ul', { sinif: 'dersTekrarListe' });
      for (const id of ozet.yanlislar) {
        const yapi = this.g.kimlikten.get(id);
        if (!yapi) continue;
        liste.append(el('li', {}, this.adOgesi(yapi, 'span', 'dersTekrarAd'), this.ders.klinikKutusu(yapi) ?? ''));
      }
      kart.append(el('h3', {}, t('ders.sonuc.tekrar', { n: ozet.yanlislar.length })), liste);
    }

    const eylem = el('div', { sinif: 'dersKartEylem' });
    /** @type {HTMLElement | null} */
    let odak = null;
    const sonrakiDers = dersler(unite)[ders.sira + 1];
    if (durum.asama > asama && !sonAsama) {
      odak = el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => this.dersBaslat(unite, ders, asama + 1) }, t('quiz.devamAsama', { ad: this.dersAdi(unite, ders), asama: this.asamaAdi(asama + 1) }));
    } else if (durum.asama > asama && sonrakiDers) {
      odak = el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => this.dersBaslat(unite, sonrakiDers, 0) }, t('quiz.devamAsama', { ad: this.dersAdi(unite, sonrakiDers), asama: this.asamaAdi(0) }));
    }
    if (odak) eylem.append(odak);
    const tekrar = el('button', { type: 'button', sinif: odak ? 'dugme' : 'dugme birincil', onclick: () => this.dersBaslat(unite, ders, asama) }, t('quiz.asamaTekrar', { asama: this.asamaAdi(asama) }));
    odak ??= tekrar;
    eylem.append(tekrar, el('button', { type: 'button', sinif: 'dugme', onclick: () => this.yolEkrani() }, t('quiz.yolaDon')));
    kart.append(eylem);
    this.ders.kartGoster(kart);
    odak.focus({ preventScroll: true });
  }

  turCiz() {
    const { t } = this.g;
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
      el('div', { sinif: 'quizUst' }, el('p', { sinif: 'quizEtiket' }, `${this.turBasligi()} · ${t('quiz.baslik')}`), el('p', { sinif: 'quizSayac' }, t('quiz.soru', { n: tur.sira + 1, toplam: tur.sorular.length }))),
      this.adOgesi(yapi, 'h2', 'quizAd'),
      noktalar,
    );

    const serbest = tur.kaynak.tur === 'serbest';
    const gizliVar = serbest && this.g.gizliVar();
    /** @type {HTMLElement | null} */
    let odak = null;
    if (soru.cevap === null) {
      if (this.sureli()) {
        this.sureCubugu = el('span', {});
        this.sureCubugu.style.width = `${(this.kalan() / SORU_SURESI) * 100}%`;
        this.sureYazisi = el('span', { sinif: 'quizKalan' }, t('quiz.kalan', { n: Math.ceil(this.kalan()) }));
        govde.append(el('div', { sinif: 'quizSure' }, el('span', { sinif: 'quizCubuk sure', 'aria-hidden': 'true' }, this.sureCubugu), this.sureYazisi));
      }
      govde.append(el('p', { sinif: 'soluk kucuk' }, this.devam ? `${t('quiz.devam')} ${t('quiz.ipucu')}` : t('quiz.ipucu')));
      if (gizliVar) govde.append(el('p', { sinif: 'soluk kucuk' }, t('quiz.gizliNot')));
      govde.append(el(
        'div',
        { sinif: 'quizEylem' },
        gizliVar ? el('button', { type: 'button', sinif: 'dugme', onclick: () => this.tumunuGoster() }, t('quiz.tumunuGoster')) : null,
        this.anaDugmesi(),
        this.cikDugmesi(),
      ));
    } else {
      const sureDoldu = soru.cevap === '';
      const sonucSatiri = el('p', { sinif: soru.dogru ? 'quizSonuc dogru' : 'quizSonuc yanlis', role: 'status' }, soru.dogru ? t('quiz.dogru') : sureDoldu ? t('quiz.sureDoldu') : t('quiz.yanlis'));
      if (soru.puan) sonucSatiri.append(' ', el('span', { sinif: 'quizKazanilan' }, t('quiz.kazanilan', { n: soru.puan })));
      govde.append(sonucSatiri);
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
      govde.append(el('div', { sinif: 'quizEylem' }, odak, this.anaDugmesi(), this.cikDugmesi()));
    }
    this.bitir(govde, odak);
  }
}
