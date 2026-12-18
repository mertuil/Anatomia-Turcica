// @ts-check
// Yapı verisi: yükleme, dosyaların birleştirilmesi, yayın süzgeci ve ad
// yardımcıları. Bu modülde tarayıcıya özgü tek işlev veriYukle'dir; gerisi saf
// mantıktır ve sinama/ altında sınanır.
//
// Veri üç dosyadadır (belgeler/VERI-SEMASI.md):
//   yapilar.json  Yapının temel bilgisi, Latince ve İngilizce adı (CC BY-SA 4.0)
//   adlar.json    Türkçe adlar ve kalıpla kurulmuş adlar (kendi içeriğimiz)
//   kartlar.json  Kart metinleri ve kas kartlarının bilgileri (kendi içeriğimiz)
// Üçü yapı kimliğiyle bağlanır ve sayfada tek bir kayıtta birleştirilir. Açılışta ilk ikisi
// iner; kart dosyası ilk gerektiğinde iner ve kayıtlara sonradan eklenir (kartlariBagla).
// Kart dosyasındaki tablolar (kas terimleri, sinirler) kayıtlara değil kartın çizimine gider
// (KartTablolari).

/**
 * @typedef {'la' | 'tr' | 'en'} TerimDili
 * @typedef {{ tr?: string, en?: string }} IkiDil
 * @typedef {{ eser: string, sayfa?: string }} Kaynak
 * @typedef {{ [bolum in KartBolumu]?: IkiDil } & { kas?: KasBilgisi, kaynak?: Kaynak[], dogrulandi: boolean,
 *             not?: string, ortak?: string }} Kart
 *   ortak: türün ortak metnini taşıyan grup kaydı (347. karar); kart yalnız kemiğe özgü cümleleri taşır
 * @typedef {typeof KART_BOLUMLERI[number]} KartBolumu
 *
 * Kas kartının bilgileri (KARARLAR 158 ve 169; sahibinin kas simülatöründen). Yerlerin "la"
 * yazımı Türkçe arayüzde, "en" yazımı İngilizcede görünür; "aciklama" Türkçe kısa nottur.
 * @typedef {{ la: string, en?: string, kemik?: string, aciklama?: string, enLatinceYok?: true }} KasYeri
 * @typedef {{ id: string, kok?: string, aciklama?: string }} KasSiniri
 * @typedef {{ eklem: string, hareket: string, rol: string, aciklama?: string }} KasHareketi
 * @typedef {{ origo: KasYeri[], insersiyo: KasYeri[], sinir: KasSiniri[], hareket: KasHareketi[] }} KasBilgisi
 * @typedef {Record<string, IkiDil>} KodTablosu
 * @typedef {{ roller: KodTablosu, eklemler: KodTablosu, hareketler: KodTablosu }} KasTerimleri
 * @typedef {{ tam: string, en?: string, yapi?: string }} KasSinirKaydi
 *   tam: tam Latince adı; yapi: bizdeki sinir kaydı (varsa kartta bağlantı olur)
 * @typedef {{ kasTerimleri?: KasTerimleri, sinirler?: Record<string, KasSinirKaydi> }} KartTablolari
 * @typedef {{ dosya: string, aglar: string[] }} ModelEslemesi
 * @typedef {'sag' | 'sol' | 'tek'} Taraf
 */

/**
 * Yapı dosyasındaki kayıt (yapilar.json).
 * @typedef {{
 *   id: string, ta2: number | null, tur: string, sistem: string, bolge?: string, altBolge?: string,
 *   ust?: string | null, taraf: 'cift' | 'tek', ad?: { la: string, en: string },
 *   esanlam?: { la?: string[], en?: string[] }, degisken?: boolean, cinsiyet?: 'erkek' | 'kadin',
 *   model?: ModelEslemesi, agsiz?: boolean, denetlendi: boolean
 * }} TemelYapi
 *   degisken: TA2'nin her bireyde bulunmayan yapı olarak işaretlediği terim (belgede parantez içinde).
 *   cinsiyet: TA2'nin yalnız erkekte (♂) ya da yalnız kadında (♀) bulunan yapı olarak işaretlediği terim.
 *   Modeli olmayan kayıt ya bir başlıktır (tur: grup) ya da bölümleri ayrı modellenmiş bir yapıdır
 *   (Musculus biceps brachii: iki başı ayrı ağdır); ikisi de altındaki kayıtların ağlarını kapsar.
 *   agsiz: yapının hiçbir modelde ağı yoktur; kayıt kartı ve adı için açılmıştır (KARARLAR.md, 174
 *   ve 178). Sahnede gösterilmez, quizde sorulmaz; aramada ve kartta çıkar.
 */

/**
 * Ad dosyasındaki kayıtlar (adlar.json).
 * @typedef {{
 *   id: string, kalip?: string, la?: string, en?: string, kisa?: string, yakinTa2?: number, tr?: string,
 *   dogrulandi: boolean, esanlam?: { la?: string[], tr?: string[], en?: string[] }, kitle?: string[], not?: string
 * }} AdKaydi
 * @typedef {{ id: string, ad?: string, ornek?: string, aciklama?: string, dogrulandi: boolean }} Kalip
 * @typedef {{ surum: number, haklar: string, kaliplar: Kalip[], adlar: AdKaydi[] }} AdDosyasi
 * @typedef {{ id: string } & Kart} KartKaydi
 * @typedef {{ surum: number, haklar: string, kartlar: KartKaydi[] } & KartTablolari} KartDosyasi
 */

/**
 * Sayfanın kullandığı, üç dosyadan birleştirilmiş kayıt.
 *
 * Üç ayrı durum taşır (belgeler/KARARLAR.md, 49):
 *   adYayinda        Latince ve İngilizce ad yayınlanabilir: FIPAT belgesiyle denetlenmiş TA2 terimi
 *                    ya da sahibinin onayladığı kalıpla kurulmuş ad
 *   trOnayli         Türkçe adı sahibi onaylamış
 *   kart.dogrulandi  Kart metnini sahibi onaylamış
 * @typedef {{
 *   id: string, ta2?: number | null, tur: string, sistem: string, bolge?: string, altBolge?: string,
 *   ust?: string | null, taraf: 'cift' | 'tek',
 *   ad: { la: string, kisa?: string, tr?: string, en?: string },
 *   esanlam?: { la?: string[], tr?: string[], en?: string[] },
 *   model?: ModelEslemesi, kart?: Kart, kalip?: string, yakinTa2?: number, degisken?: boolean,
 *   cinsiyet?: 'erkek' | 'kadin', agsiz?: boolean,
 *   adYayinda: boolean, trOnayli: boolean, kitle?: string[], not?: string
 * }} Yapi
 */

/** @type {TerimDili[]} */
export const TERIM_DILLERI = ['la', 'tr', 'en'];

/**
 * Kartın bölümleri, gösterim sırasıyla. İlk yedisi kartın ilk iskeletidir (168. karar); öbürleri
 * Baş-Boyun Anatomi Atlası'nın bölüm etiketleridir ve yeni kartlarda da kullanılabilir (220. karar).
 * Arayüzdeki adları dil.js'te bolum.<kod>.
 */
export const KART_BOLUMLERI = /** @type {const} */ ([
  'kisaca', 'konum', 'onemliYapilar', 'yapisi', 'bolumleri', 'bolumleriYapisi', 'sinirlari', 'icerigi',
  'kron', 'kokKanal', 'gelisimSurme', 'origo', 'insersiyo', 'innervasyon', 'kokenLif', 'dallari',
  'besledigiAlan', 'seyirAcildigi', 'kanalAcildigi', 'salgiTipi', 'akisYonu', 'drenaj', 'drenajAlani',
  'baglantilar', 'komsuluk', 'sinirDamar', 'beslenme', 'beslenmeLenf', 'gorev', 'kemiklesme', 'varyasyonlar',
  'kesitte', 'kibt', 'klinik', 'kanca', 'farklar',
]);

/**
 * Kart bölümünün başlık anahtarı. "Seyri ve açıldığı yer" venlere uyar; arter ve sinirde
 * bölüm "Seyri ve sonlanması" başlığını alır (341. karar).
 * @param {string} bolum
 * @param {string} tur yapının türü
 * @returns {string}
 */
export function bolumAnahtari(bolum, tur) {
  if (bolum === 'seyirAcildigi' && (tur === 'arter' || tur === 'sinir')) return 'bolum.seyirSonlanma';
  return `bolum.${bolum}`;
}

/**
 * Baş-Boyun Anatomi Atlası'ndan gelen kart (atlas-kartlari.json; CC BY-SA 4.0, ayrı dosyada durur).
 * bolumler atlastaki sırayla gelir; tur, KART_BOLUMLERI'ndeki koddur. ekler: bu platformda karta
 * eklenen bölümler (aynı lisansla). atlasAdi gösterilmez (Türkçe adlar sahibinin onayıyla kesinleşir).
 * @typedef {{ tur: string, tr?: string, en?: string }} AtlasBolumu
 * @typedef {{
 *   id: string, atlas: string, atlasAdi?: { tr?: string, la?: string, en?: string, esanlam?: string[] },
 *   kisaca?: { tr?: string, en?: string }, bolumler: AtlasBolumu[], ekler?: AtlasBolumu[],
 *   kaynak?: { eser: string, sayfa?: string }[], dogrulandi: boolean, not?: string
 * }} AtlasKarti
 * @typedef {{ surum: number, lisans: string, atif: string, kartlar: AtlasKarti[] }} AtlasKartDosyasi
 */

/**
 * Gösterilecek atlas kartları, kayıt kimliğine göre: yayın görünümünde yalnız onaylılar.
 * @param {AtlasKartDosyasi} dosya
 * @param {boolean} taslak
 * @returns {Map<string, AtlasKarti>}
 */
export function atlasKartDizini(dosya, taslak) {
  return new Map((dosya.kartlar ?? []).filter((k) => taslak || k.dogrulandi === true).map((k) => [k.id, k]));
}

/**
 * Yayına çıkacak atlas kart dosyası: yalnız onaylı kartlar, düzenleme notu olmadan.
 * @param {AtlasKartDosyasi} dosya
 * @returns {AtlasKartDosyasi}
 */
export function yayinAtlasKartlari(dosya) {
  const kartlar = dosya.kartlar.filter((k) => k.dogrulandi === true).map((k) => {
    const { not: _not, ...gerisi } = k;
    return gerisi;
  });
  return { surum: dosya.surum, lisans: dosya.lisans, atif: dosya.atif, kartlar };
}

/**
 * Yapının verilen dildeki adı. O dilde ad yoksa Latince ad döner.
 * @param {Yapi} yapi
 * @param {TerimDili} dil
 */
export function yapiAdi(yapi, dil) {
  return (yapi.ad[dil] ?? '').trim() || yapi.ad.la;
}

/**
 * Adın gerçekten gösterildiği dil: o dilde ad yoksa Latince (yapiAdi ile aynı kural).
 * @param {Yapi} yapi
 * @param {TerimDili} dil
 * @returns {TerimDili}
 */
export function adinDili(yapi, dil) {
  return (yapi.ad[dil] ?? '').trim() ? dil : 'la';
}

/**
 * Başlığın altındaki Türkçe ad (159. karar). Türkçe arayüzde adlar Latincedir; Türkçe ad
 * varsa başlığın altında çıkar. Yayın görünümünde yalnız sahibinin onayladığı Türkçe ad
 * vardır (yayinGorunumu); taslak görünümünde onaysız taslak da görünür.
 * @param {Yapi} yapi
 * @param {TerimDili} dil Adların dili; Türkçe arayüzde 'la'
 * @returns {string} Yoksa boş
 */
export function altAd(yapi, dil) {
  return dil === 'la' ? (yapi.ad.tr ?? '').trim() : '';
}

/**
 * Yapının o dildeki eş anlamlıları (boşlar atılmış).
 * @param {Yapi} yapi
 * @param {TerimDili} dil
 * @returns {string[]}
 */
export function esanlamlar(yapi, dil) {
  return (yapi.esanlam?.[dil] ?? []).map((s) => s.trim()).filter(Boolean);
}

/**
 * Ağ adından tarafı çıkarır.
 * @param {string} ag
 * @returns {Taraf}
 */
export function agTarafi(ag) {
  if (ag.endsWith('_sag')) return 'sag';
  if (ag.endsWith('_sol')) return 'sol';
  return 'tek';
}

/**
 * Ağ verilen yanda mı: taraf verilmemişse ya da ağ tek bir yapınınsa her zaman.
 * @param {string} ag
 * @param {Taraf | null} [taraf]
 * @returns {boolean}
 */
export function yandaMi(ag, taraf = null) {
  const t = agTarafi(ag);
  return !taraf || t === 'tek' || t === taraf;
}

/**
 * İki listeyi yinelemeden birleştirir; boşsa undefined döner.
 * @param {string[] | undefined} a
 * @param {string[] | undefined} b
 * @returns {string[] | undefined}
 */
function birlesik(a, b) {
  const liste = [...new Set([...(a ?? []), ...(b ?? [])])];
  return liste.length ? liste : undefined;
}

/**
 * Üç dosyayı tek kayıt listesinde birleştirir. Taslaklar dahil her şey kayıtta
 * kalır; yayın görünümüne göre süzme gorunurYapilar'ın işidir.
 *
 * Adı hiçbir dosyada bulunmayan yapı (TA2'de tekil terimi yok, kurulmuş adı da
 * yok) listeye girmez: seçilemez, modeldeki ağı bağlam olarak çizilir.
 * @param {TemelYapi[]} temel yapilar.json içindeki kayıtlar
 * @param {AdDosyasi | null} [adDosyasi]
 * @param {KartKaydi[] | null} [kartlar]
 * @returns {Yapi[]}
 */
export function yapilariBirlestir(temel, adDosyasi = null, kartlar = null) {
  const adlar = new Map((adDosyasi?.adlar ?? []).map((a) => [a.id, a]));
  const onayliKalip = new Set((adDosyasi?.kaliplar ?? []).filter((k) => k.dogrulandi === true).map((k) => k.id));
  const kartlarDizini = new Map((kartlar ?? []).map((k) => [k.id, k]));
  /** @type {Yapi[]} */
  const sonuc = [];
  for (const t of temel) {
    const a = adlar.get(t.id);
    const kurulmus = !t.ad && !!a?.kalip && !!a.la;
    if (!t.ad && !kurulmus) continue;
    const la = t.ad ? t.ad.la : /** @type {string} */ (a?.la);
    const en = t.ad ? t.ad.en : a?.en;
    const adYayinda = t.ad ? t.denetlendi === true : onayliKalip.has(/** @type {string} */ (a?.kalip));
    const trOnayli = a?.dogrulandi === true && !!a.tr?.trim();

    /** @type {Yapi['ad']} */
    const ad = { la };
    if (a?.kisa) ad.kisa = a.kisa;
    if (a?.tr) ad.tr = a.tr;
    if (en) ad.en = en;

    /** @type {NonNullable<Yapi['esanlam']>} */
    const esanlam = {};
    const esLa = birlesik(t.esanlam?.la, a?.esanlam?.la);
    const esEn = birlesik(t.esanlam?.en, a?.esanlam?.en);
    if (esLa) esanlam.la = esLa;
    if (a?.esanlam?.tr?.length) esanlam.tr = a.esanlam.tr.slice();
    if (esEn) esanlam.en = esEn;

    /** @type {Yapi} */
    const y = { id: t.id, ta2: t.ta2, tur: t.tur, sistem: t.sistem, taraf: t.taraf, ad, adYayinda, trOnayli };
    if (t.bolge) y.bolge = t.bolge;
    if (t.altBolge) y.altBolge = t.altBolge;
    y.ust = t.ust ?? null;
    if (Object.keys(esanlam).length) y.esanlam = esanlam;
    if (t.model) y.model = { dosya: t.model.dosya, aglar: t.model.aglar.slice() };
    if (t.degisken === true) y.degisken = true;
    if (t.cinsiyet) y.cinsiyet = t.cinsiyet;
    if (t.agsiz === true) y.agsiz = true;
    if (kurulmus) {
      y.kalip = a?.kalip;
      if (a?.yakinTa2) y.yakinTa2 = a.yakinTa2;
    }
    if (a?.kitle) y.kitle = a.kitle.slice();
    if (a?.not) y.not = a.not;
    const k = kartlarDizini.get(t.id);
    if (k) {
      const { id: _id, ...kart } = k;
      y.kart = kart;
    }
    sonuc.push(y);
  }
  // TA2 cinsiyet işaretini (♂, ♀) genital sistemde yalnız başlığa basar; rozet başlığın altındaki
  // kayıtlarda da çıksın diye işaret üst zincirden geçer (209. karar).
  const kimlikten = new Map(sonuc.map((y) => [y.id, y]));
  for (const y of sonuc) {
    if (y.cinsiyet) continue;
    const gorulen = new Set([y.id]);
    for (let u = y.ust ? kimlikten.get(y.ust) : undefined; u && !gorulen.has(u.id); u = u.ust ? kimlikten.get(u.ust) : undefined) {
      if (u.cinsiyet) {
        y.cinsiyet = u.cinsiyet;
        break;
      }
      gorulen.add(u.id);
    }
  }
  return sonuc;
}

/**
 * Kaydın yayın görünümündeki hâli: onaylanmamış Türkçe ad, onaylanmamış kart
 * metni ve düzenleme notları çıkarılır. Girdi değişmez.
 * @param {Yapi} yapi
 * @returns {Yapi}
 */
export function yayinGorunumu(yapi) {
  const { not: _not, kart, ...gerisi } = yapi;
  /** @type {Yapi} */
  const y = { ...gerisi, ad: { ...yapi.ad } };
  if (yapi.esanlam) y.esanlam = { ...yapi.esanlam };
  if (!yapi.trOnayli) {
    delete y.ad.tr;
    if (y.esanlam) {
      delete y.esanlam.tr;
      if (!Object.keys(y.esanlam).length) delete y.esanlam;
    }
  }
  if (kart && kart.dogrulandi === true) {
    const { not: _kartNotu, ...yayinKarti } = kart;
    y.kart = yayinKarti;
  }
  return y;
}

/**
 * Yayın süzgeci. Yayın görünümünde yalnız adı yayınlanabilen yapılar görünür
 * ve taslak içerikleri çıkarılmıştır; taslak görünümünde (?taslak=1) bütün
 * kayıtlar olduğu gibi görünür.
 * @param {Yapi[]} yapilar
 * @param {boolean} taslak
 * @returns {Yapi[]}
 */
export function gorunurYapilar(yapilar, taslak) {
  return taslak ? yapilar.slice() : yapilar.filter((y) => y.adYayinda === true).map(yayinGorunumu);
}

/**
 * Kartın içeriği (metin bölümleri ya da kas bilgisi) gösterilebilir mi: kart var, içi dolu
 * ve onaylı (ya da taslak görünümü).
 * @param {Yapi} yapi
 * @param {boolean} taslak
 */
export function kartGorunur(yapi, taslak) {
  if (!yapi.kart) return false;
  const dolu = KART_BOLUMLERI.some((b) => (yapi.kart?.[b]?.tr ?? yapi.kart?.[b]?.en ?? '').trim() !== '') || !!yapi.kart.kas;
  return dolu && (taslak || yapi.kart.dogrulandi === true);
}

/**
 * Kartın ortak metnini taşıyan grup kaydı (347. karar). Tipik omur, costa ve phalanx kartları
 * yalnız kemiğe özgü cümleleri taşır; türün ortak metni üst gruptaki kartta durur ve kartta
 * "Ortak özellikler" başlığıyla gösterilir. Kayıt ortak metne bağlı değilse ya da grubun kartı
 * bu görünümde gösterilemiyorsa (yayında onaysızsa) null döner. Ortak metin tek basamaklıdır:
 * kendisi de ortak metne bağlı bir kart gösterilmez.
 * @param {Yapi} yapi
 * @param {Map<string, Yapi>} kimlikten
 * @param {boolean} taslak
 * @returns {Yapi | null}
 */
export function ortakKartYapisi(yapi, kimlikten, taslak) {
  const id = yapi.kart?.ortak;
  if (!id || id === yapi.id) return null;
  const grup = kimlikten.get(id);
  if (!grup || grup.kart?.ortak) return null;
  return kartGorunur(grup, taslak) ? grup : null;
}

/**
 * Sayfanın kullandığı dizinleri kurar.
 * @param {Yapi[]} yapilar Birleştirilmiş bütün kayıtlar
 * @param {boolean} taslak
 */
export function dizinKur(yapilar, taslak) {
  const gorunur = gorunurYapilar(yapilar, taslak);
  /** @type {Map<string, Yapi>} */
  const kimlikten = new Map(gorunur.map((y) => [y.id, y]));
  /** Modelde karşılığı olan, seçilebilir yapılar */
  const secilebilir = gorunur.filter((y) => y.model && y.model.aglar.length > 0);
  /** @type {Map<string, { yapi: Yapi, taraf: Taraf }>} */
  const agdan = new Map();
  for (const y of secilebilir) {
    for (const ag of y.model?.aglar ?? []) agdan.set(ag, { yapi: y, taraf: agTarafi(ag) });
  }
  return {
    gorunur, kimlikten, secilebilir, agdan, cocuklar: cocukDizini(gorunur),
    toplam: yapilar.length,
    adYayinda: yapilar.filter((y) => y.adYayinda === true).length,
    trOnayli: yapilar.filter((y) => y.trOnayli === true).length,
  };
}

/**
 * Üst başlıktan doğrudan alt kayıtlarına dizin.
 * @param {Yapi[]} yapilar
 * @returns {Map<string, Yapi[]>}
 */
export function cocukDizini(yapilar) {
  /** @type {Map<string, Yapi[]>} */
  const cocuklar = new Map();
  for (const y of yapilar) {
    if (!y.ust) continue;
    const liste = cocuklar.get(y.ust);
    if (liste) liste.push(y);
    else cocuklar.set(y.ust, [y]);
  }
  return cocuklar;
}

/**
 * TA2'de altındaki kayıtları yapının parçası değil, dalı olan türler: arterin altında
 * dalları, venin altında ona açılan venler, sinirin altında dalları, bronşun (hava-yolu)
 * altında lob ve segment bronşları durur. Eklemin altındaki bağlar ya da kasın altındaki
 * başlar ise yapının parçasıdır.
 */
export const DALLANAN_TURLER = Object.freeze(new Set(['arter', 'ven', 'sinir', 'hava-yolu']));

/**
 * Bir kaydın kapsadığı, modelde karşılığı olan yapılar: kendisi (modeli varsa)
 * ve alt kayıtları. Grup kaydı (örnek: Ossa carpi) seçildiğinde bütün üyeleri
 * böyle bulunur. Grup olmayan bir kayıtta dallanan türden (DALLANAN_TURLER),
 * modeli olan bir kayda inince onun altına inilmez: Carotis communis yalnız
 * kendi ağlarını kapsar, dalları ayrı yapılardır; bölümleri ayrı modellenmiş
 * bir damar bölümlerini kapsar, bölümlerinin dallarını kapsamaz.
 * @param {Yapi} yapi
 * @param {Map<string, Yapi[]>} cocuklar
 * @returns {Yapi[]}
 */
export function kapsananYapilar(yapi, cocuklar) {
  /** @type {Yapi[]} */
  const sonuc = [];
  const gorulen = new Set();
  const butunUyeler = yapi.tur === 'grup';
  const yigin = [yapi];
  while (yigin.length) {
    const y = /** @type {Yapi} */ (yigin.pop());
    if (gorulen.has(y.id)) continue;
    gorulen.add(y.id);
    const modelli = Boolean(y.model && y.model.aglar.length > 0);
    if (modelli) sonuc.push(y);
    if (modelli && !butunUyeler && DALLANAN_TURLER.has(y.tur)) continue;
    for (const c of cocuklar.get(y.id) ?? []) yigin.push(c);
  }
  return sonuc;
}

/**
 * Bir kaydın kapsadığı ağlar (grup için üyelerinin ağları).
 * @param {Yapi} yapi
 * @param {Map<string, Yapi[]>} cocuklar
 * @param {Taraf | null} [taraf]
 * @returns {string[]}
 */
export function kapsananAglar(yapi, cocuklar, taraf = null) {
  return kapsananYapilar(yapi, cocuklar).flatMap((y) => yapiAglari(y, taraf));
}

/**
 * "Göster" quizinde sorulabilecek yapılar: başlık olmayan ve sahnede en az bir ağı
 * tıklanabilen kayıtlar. Bölümleri ayrı modellenmiş yapı (Musculus biceps brachii)
 * bölümlerinden biri tıklanabiliyorsa adaydır; başlıklar (tur: grup) sorulmaz.
 * @param {Yapi[]} gorunur Yayın süzgecinden geçmiş kayıtlar
 * @param {Map<string, Yapi[]>} cocuklar
 * @param {ReadonlySet<string>} tiklanabilir Sahnede tıklanabilen ağların adları
 * @param {ReadonlySet<string>} [disarida] Hiç sorulmayacak yapıların kimlikleri
 * @returns {Yapi[]}
 */
export function quizAdaylari(gorunur, cocuklar, tiklanabilir, disarida = new Set()) {
  return gorunur.filter((y) => y.tur !== 'grup' && !disarida.has(y.id) && kapsananAglar(y, cocuklar).some((a) => tiklanabilir.has(a)));
}

/**
 * Yayına çıkacak yapı dosyası kayıtları: FIPAT belgesiyle denetlenmemiş ad
 * yayınlanmaz (kayıt ve model eşlemesi kalır; ağ bağlam olarak çizilir).
 * @param {TemelYapi[]} temel
 * @returns {TemelYapi[]}
 */
export function yayinYapilari(temel) {
  return temel.map((t) => {
    if (t.denetlendi === true || !t.ad) return { ...t };
    const { ad: _ad, esanlam: _esanlam, ...gerisi } = t;
    return gerisi;
  });
}

/**
 * Yayına çıkacak ad dosyası: onaylanmamış Türkçe adlar, onaylanmamış kalıpla
 * kurulmuş adlar ve düzenleme notları çıkarılır. Geriye bir şey kalmayan kayıt
 * dosyaya girmez. Kalıplardan yalnız onaylı olanların kimliği kalır; kalıbın
 * Türkçe başlığı, örneği ve açıklaması onay tablosu içindir, yayına çıkmaz.
 * Girdi değişmez; hiçbir onay bayrağı çevrilmez.
 * @param {AdDosyasi} dosya
 * @returns {AdDosyasi}
 */
export function yayinAdlari(dosya) {
  const kaliplar = dosya.kaliplar.filter((k) => k.dogrulandi === true).map((k) => ({ id: k.id, dogrulandi: true }));
  const onayliKalip = new Set(kaliplar.map((k) => k.id));
  /** @type {AdKaydi[]} */
  const adlar = [];
  for (const a of dosya.adlar) {
    const trOnayli = a.dogrulandi === true && !!a.tr?.trim();
    // Kalıpla kurulmuş adın eş anlamlıları ve kısa adı kalıbın onayına bağlıdır;
    // TA2 terimi olan yapıdaki yerleşik eş anlamlılar onay beklemez (KARARLAR.md, 38).
    const adYayinda = a.kalip ? onayliKalip.has(a.kalip) : true;
    /** @type {AdKaydi} */
    const k = { id: a.id, dogrulandi: trOnayli };
    if (a.kalip && adYayinda) {
      k.kalip = a.kalip;
      k.la = a.la;
      k.en = a.en;
      if (a.yakinTa2) k.yakinTa2 = a.yakinTa2;
    }
    if (a.kisa && adYayinda) k.kisa = a.kisa;
    if (trOnayli) k.tr = a.tr;
    /** @type {NonNullable<AdKaydi['esanlam']>} */
    const esanlam = {};
    if (adYayinda && a.esanlam?.la?.length) esanlam.la = a.esanlam.la.slice();
    if (trOnayli && a.esanlam?.tr?.length) esanlam.tr = a.esanlam.tr.slice();
    if (adYayinda && a.esanlam?.en?.length) esanlam.en = a.esanlam.en.slice();
    if (Object.keys(esanlam).length) k.esanlam = esanlam;
    if (a.kitle) k.kitle = a.kitle.slice();
    if (Object.keys(k).length > 2) adlar.push(k);
  }
  return { surum: dosya.surum, haklar: dosya.haklar, kaliplar, adlar };
}

/**
 * Yayına çıkacak kart dosyası: yalnız onaylı kartlar, düzenleme notu olmadan. Kas terimleri
 * ve sinir tablosu kas kartlarının çizimi için olduğu gibi kalır.
 * @param {KartDosyasi} dosya
 * @returns {KartDosyasi}
 */
export function yayinKartlari(dosya) {
  const kartlar = dosya.kartlar.filter((k) => k.dogrulandi === true).map((k) => {
    const { not: _not, ...gerisi } = k;
    return gerisi;
  });
  /** @type {KartDosyasi} */
  const sonuc = { surum: dosya.surum, haklar: dosya.haklar, kartlar };
  if (dosya.kasTerimleri) sonuc.kasTerimleri = dosya.kasTerimleri;
  if (dosya.sinirler) sonuc.sinirler = dosya.sinirler;
  return sonuc;
}

/**
 * Bir yapının belirli taraftaki ağları. Taraf verilmezse bütün ağları.
 * @param {Yapi} yapi
 * @param {Taraf | null} [taraf]
 * @returns {string[]}
 */
export function yapiAglari(yapi, taraf = null) {
  const aglar = yapi.model?.aglar ?? [];
  if (!taraf || taraf === 'tek') return aglar.slice();
  return aglar.filter((a) => agTarafi(a) === taraf);
}

/**
 * Üst başlık zinciri: en yakından en uzağa. Görünmeyen başlıkta durur.
 * @param {Yapi} yapi
 * @param {Map<string, Yapi>} kimlikten
 * @returns {Yapi[]}
 */
export function ustZinciri(yapi, kimlikten) {
  /** @type {Yapi[]} */
  const zincir = [];
  const gorulen = new Set([yapi.id]);
  let ust = yapi.ust ? kimlikten.get(yapi.ust) : undefined;
  while (ust && !gorulen.has(ust.id)) {
    zincir.push(ust);
    gorulen.add(ust.id);
    ust = ust.ust ? kimlikten.get(ust.ust) : undefined;
  }
  return zincir;
}

/**
 * Bir JSON dosyasını indirir. Sayfadaki bütün veri indirmeleri bu işlevden geçer
 * (sinama/site.test.mjs).
 * @param {string} adres
 * @returns {Promise<any>}
 */
export async function jsonIndir(adres) {
  const yanit = await fetch(adres);
  if (!yanit.ok) throw new Error(`Veri yüklenemedi (${yanit.status}): ${adres}`);
  return yanit.json();
}

/**
 * Açılışta gereken iki veri dosyasını (yapilar.json, adlar.json) indirir ve birleştirir. Kart
 * dosyası (kartlar.json) burada inmez: ilk gerektiğinde indirilir ve kartlariBagla ile kayıtlara
 * eklenir (belgeler/KARARLAR.md, 245).
 * @param {{ yapilar: string, adlar: string }} adresler
 * @returns {Promise<{ temel: TemelYapi[], yapilar: Yapi[], adDosyasi: AdDosyasi }>} temel: yapı
 *   dosyasındaki kayıtlar (adı yayınlanmayanlar dahil; katmanlar bunlardan kurulur); yapilar:
 *   birleştirilmiş kayıtlar (kartsız); adDosyasi: ad dosyası (kalıplı işaret adları için, 334)
 */
export async function veriYukle(adresler) {
  const [yapiDosyasi, adDosyasi] = await Promise.all([jsonIndir(adresler.yapilar), jsonIndir(adresler.adlar)]);
  if (!yapiDosyasi || !Array.isArray(yapiDosyasi.yapilar)) throw new Error('Yapı dosyası beklenen biçimde değil');
  if (!adDosyasi || !Array.isArray(adDosyasi.adlar) || !Array.isArray(adDosyasi.kaliplar)) throw new Error('Ad dosyası beklenen biçimde değil');
  return { temel: yapiDosyasi.yapilar, yapilar: yapilariBirlestir(yapiDosyasi.yapilar, adDosyasi), adDosyasi };
}

/**
 * Sonradan inen kart dosyasının kartlarını gösterilen kayıtlara ekler (kayıtlar yerinde
 * değişir) ve kas kartlarının tablolarını döndürür. Sonuç, kartlar açılışta birleştirilmiş
 * olsaydı dizinKur'un vereceği kartla aynıdır: yayın görünümünde yalnız onaylı kartlar,
 * düzenleme notu olmadan; taslak görünümünde hepsi (yayinGorunumu; sinama/veri.test.mjs).
 * @param {Iterable<Yapi>} yapilar dizinKur'un gösterdiği kayıtlar (dizin.gorunur)
 * @param {KartDosyasi} dosya
 * @param {boolean} taslak
 * @returns {KartTablolari}
 */
export function kartlariBagla(yapilar, dosya, taslak) {
  if (!dosya || !Array.isArray(dosya.kartlar)) throw new Error('Kart dosyası beklenen biçimde değil');
  const kartlar = new Map(dosya.kartlar.map((k) => [k.id, k]));
  for (const y of yapilar) {
    const k = kartlar.get(y.id);
    if (!k) continue;
    const { id: _id, ...kart } = k;
    if (taslak) y.kart = kart;
    else if (kart.dogrulandi === true) {
      const { not: _not, ...yayinKarti } = kart;
      y.kart = yayinKarti;
    }
  }
  return { kasTerimleri: dosya.kasTerimleri, sinirler: dosya.sinirler };
}

/**
 * İngilizce kart metinlerini (kartlar-en.json) yapılar üzerindeki kartlara bağlar.
 * @param {Iterable<Yapi>} yapilar
 * @param {{ kartlar?: Record<string, Record<string, string>> } | null | undefined} enDosya
 */
export function kartlarEnBagla(yapilar, enDosya) {
  const sozluk = enDosya?.kartlar;
  if (!sozluk || typeof sozluk !== 'object') return;
  for (const y of yapilar) {
    if (!y.kart) continue;
    const metinler = sozluk[y.id];
    if (!metinler) continue;
    for (const bolum of KART_BOLUMLERI) {
      const en = metinler[bolum];
      if (typeof en !== 'string' || !en.trim()) continue;
      const mevcut = y.kart[bolum];
      y.kart[bolum] = mevcut ? { ...mevcut, en } : { en };
    }
  }
}

/**
 * Baş-Boyun Atlası İngilizce kart metinlerini (atlas-kartlari-en.json) dizindeki kartlara bağlar.
 * @param {Map<string, AtlasKarti>} atlasMap
 * @param {{ kartlar?: Record<string, { kisaca?: string, bolumler?: string[], ekler?: string[] }> } | null | undefined} enDosya
 */
export function atlasEnBagla(atlasMap, enDosya) {
  const sozluk = enDosya?.kartlar;
  if (!sozluk || typeof sozluk !== 'object') return;
  for (const [id, k] of atlasMap) {
    const enK = sozluk[id];
    if (!enK) continue;
    if (typeof enK.kisaca === 'string' && enK.kisaca.trim()) {
      k.kisaca = { ...(k.kisaca ?? {}), en: enK.kisaca };
    }
    if (Array.isArray(enK.bolumler)) {
      k.bolumler = k.bolumler.map((b, i) => (
        typeof enK.bolumler?.[i] === 'string' && enK.bolumler[i].trim()
          ? { ...b, en: enK.bolumler[i] }
          : b
      ));
    }
    if (Array.isArray(k.ekler) && Array.isArray(enK.ekler)) {
      k.ekler = k.ekler.map((b, i) => (
        typeof enK.ekler?.[i] === 'string' && enK.ekler[i].trim()
          ? { ...b, en: enK.ekler[i] }
          : b
      ));
    }
  }
}

const KISALTMA_SONU = /\b(?:M|Mm|N|Nn|A|Aa|V|Vv|R|Rr|Lig|Ligg|Art|Artt|Proc|For|Gl|Gll|Gangl|Fasc|Tr|Sulc|Can|Inc|Tub|vb|ör|bkz|yakl|ort|s|p|fig|no|[A-ZÇĞİÖŞÜ]|\d+)\.$/i;

/**
 * Klinik önemi kısaltma noktalarını bölmeden en fazla iki cümle ve azami karakter sınırında özetler.
 * @param {string | undefined} metin
 * @param {number} [azami]
 * @returns {string | undefined}
 */
export function klinikOzetle(metin, azami = 260) {
  const temiz = metin?.trim();
  if (!temiz) return undefined;
  const cumleler = [];
  let bas = 0;
  for (let i = 0; i < temiz.length; i++) {
    const ch = temiz[i];
    if ((ch === '.' || ch === '!' || ch === '?') && (i + 1 === temiz.length || /\s/.test(temiz[i + 1]))) {
      const parca = temiz.slice(bas, i + 1);
      if (ch === '.' && KISALTMA_SONU.test(parca)) continue;
      cumleler.push(parca.trim());
      while (i + 1 < temiz.length && /\s/.test(temiz[i + 1])) i++;
      bas = i + 1;
      if (cumleler.length === 2) break;
    }
  }
  if (cumleler.length < 2 && bas < temiz.length) {
    const kalan = temiz.slice(bas).trim();
    if (kalan) cumleler.push(kalan);
  }
  const ozet = cumleler.join(' ').trim();
  if (ozet.length <= azami) return ozet;
  const sinir = azami - 3;
  const bosluk = ozet.lastIndexOf(' ', sinir);
  const kesim = bosluk > Math.floor(sinir / 2) ? bosluk : sinir;
  return `${ozet.slice(0, kesim).trimEnd()}…`;
}

/**
 * Görüntüleme hacmini (gzip) ilerleme bildirerek indirir ve açar (tarayıcının DecompressionStream'i;
 * goruntu-arayuz.js). Adres ayarlardaki görüntü tabanından gelir.
 * @param {string} adres
 * @param {(inen: number) => void} ilerleme
 */
export async function gzIndir(adres, ilerleme) {
  const yanit = await fetch(adres);
  if (!yanit.ok || !yanit.body) throw new Error(`${adres}: ${yanit.status}`);
  const okuyucu = yanit.body.getReader();
  /** @type {BlobPart[]} */
  const parcalar = [];
  let inen = 0;
  for (;;) {
    const { done, value } = await okuyucu.read();
    if (done) break;
    parcalar.push(/** @type {Uint8Array<ArrayBuffer>} */ (value));
    inen += value.length;
    ilerleme(inen);
  }
  const acik = new Blob(parcalar).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(acik).arrayBuffer());
}
