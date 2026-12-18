// @ts-check
// Sayfanın ayarları. Varlıkların (veri ve model dosyaları) taban adresi yalnız
// burada tanımlanır; modeller ileride başka bir sunucuya taşınırsa yalnız
// modelTabani değişir.

export const AYAR = Object.freeze({
  surum: '0.2.2',
  supabaseAdresi: 'https://griujllywplokwbgprjk.supabase.co',
  supabaseAnahtari: 'sb_publishable_pTMEuDsWlMZYaO3n__By2g_MBaPxsRP',
  /** Veri dosyalarının klasörü: sayfaya göreli yol ya da tam adres. */
  veriTabani: 'veri/',
  /**
   * Açılışta inen veri dosyaları: yapı kayıtları ve adlar. Öbür veri dosyaları ilk gerektiğinde
   * iner. İlk açılış hesabı da yalnız bunları sayar (veri-hatti/acilis.mjs; belgeler/KARARLAR.md, 274).
   */
  acilisVerisi: Object.freeze({ yapilar: 'yapilar.json', adlar: 'adlar.json' }),
  /** Model dosyalarının klasörü: sayfaya göreli yol ya da tam adres. */
  modelTabani: 'modeller/',
  /** İlk açılışta yüklenen ayrıntı düzeyi. Ayrıntılı model isteğe bağlı gelir. */
  ilkDuzey: 'hafif',
  /** Ayrıntı düzeyleri: her model dosyası "<ad>-<düzey>.glb" adıyla durur. */
  duzeyler: Object.freeze(['hafif', 'ayrintili']),
  /**
   * Model dosyaları (sistem başına bir dosya) ve boyutları (bayt). Boyut, katman
   * panelinde ve menüde, dosya indirilmeden önce gösterilir. Modeller yeniden
   * üretilince güncellenir; veri-hatti/dogrula.mjs dosyalarla karşılaştırır.
   */
  modelBoyutu: Object.freeze({
    iskelet: Object.freeze({ hafif: 1040548, ayrintili: 1848904 }),
    eklem: Object.freeze({ hafif: 638756, ayrintili: 1024164 }),
    kas: Object.freeze({ hafif: 2231444, ayrintili: 5834832 }),
    dolasim: Object.freeze({ hafif: 904824, ayrintili: 2175264 }),
    lenf: Object.freeze({ hafif: 301212, ayrintili: 482536 }),
    sinir: Object.freeze({ hafif: 621860, ayrintili: 1418000 }),
    beyin: Object.freeze({ hafif: 638480, ayrintili: 2021576 }),
    solunum: Object.freeze({ hafif: 291956, ayrintili: 506492 }),
    sindirim: Object.freeze({ hafif: 365848, ayrintili: 649364 }),
    urogenital: Object.freeze({ hafif: 47008, ayrintili: 69340 }),
    'bobrek-nc': Object.freeze({ hafif: 33456, ayrintili: 50864 }),
    endokrin: Object.freeze({ hafif: 41912, ayrintili: 63728 }),
    duyu: Object.freeze({ hafif: 159728, ayrintili: 281672 }),
    // Z-Anatomy'de olmayan yapılar, başka açık kaynaklardan (belgeler/KARARLAR.md, 172-176).
    'sindirim-bp3d': Object.freeze({ hafif: 24144, ayrintili: 42464 }),
    'genital-hra': Object.freeze({ hafif: 60920, ayrintili: 111584 }),
    'duyu-bp3d': Object.freeze({ hafif: 90644, ayrintili: 105492 }),
    'kulak-iemap': Object.freeze({ hafif: 110220, ayrintili: 260500 }),
  }),
  /** İlk açılışta yüklenen modeller. Öbür modeller kullanıcı istediğinde (katman panelinden) yüklenir. */
  ilkModeller: Object.freeze(['iskelet']),
  /**
   * Kas yapışma alanları: veri dosyası ve model dosyasının adı ("<model>-<düzey>.glb").
   * İlk açılışta inmez; alan gösterecek bir yapı (kas, kemik, bağ) ilk seçildiğinde gelir
   * (js/yapisma-arayuz.js, belgeler/KARARLAR.md 154).
   */
  yapisma: Object.freeze({ veri: 'yapisma.json', model: 'yapisma' }),
  /**
   * Kemik işaretlerinin veri dosyası. İlk açılışta inmez; işaret gösterecek bir yapı (kemik,
   * kıkırdak, diş) ilk seçildiğinde gelir (js/isaret-arayuz.js, belgeler/KARARLAR.md 164).
   */
  isaret: Object.freeze({ veri: 'isaretler.json' }),
  /**
   * Eklem hareketlerinin açıklıkları (kendi içeriğimiz, kaynak ve sayfasıyla). İlk açılışta inmez;
   * hareket paneli ilk açılınca gelir (js/hareket-arayuz.js, belgeler/KARARLAR.md 201-205).
   */
  /*
   * yayinda: eklem hareketleri içeriği yayında mı. Değilse hareket düğmesi yalnız taslak
   * görünümünde (?taslak=1) çıkar; sinama/hareket.test.mjs bunu verideki onaylarla karşılaştırır
   * (belgeler/KARARLAR.md, 304).
   */
  hareket: Object.freeze({ veri: 'hareketler.json', yayinda: true }),
  /**
   * İlk açılışta inmeyen kod dosyaları (js/ altında): kesit ve hareket araçları panelleri ilk
   * açılınca import() ile yüklenir. veri-hatti/dogrula.mjs ilk açılış ölçüsünde bunları saymaz.
   */
  sonradanInenKod: Object.freeze(['arac-dil.js', 'kesit.js', 'kesit-arayuz.js', 'hareket.js', 'hareket-arayuz.js', 'goruntu.js', 'goruntu-arayuz.js', 'goruntu-dil.js', 'levha.js', 'levha-arayuz.js', 'levha-dil.js', 'voksel.js', 'voksel-arayuz.js', 'goruntu-voksel.js', 'sinav.js', 'sinav-arayuz.js', 'bulut.js', 'hesap-arayuz.js']),
  /**
   * Görüntüleme (6. faz): setlerin listesi ve etiketleri (veri) ile hacim dosyalarının klasörü
   * (taban). Liste ilk kart açılınca (kartlardaki "Kesit görüntüsü" bağlantısı için) ya da ekran
   * ilk açılınca iner; hacim blokları ekran açılınca, gösterilen kesitinki önce olmak üzere iner
   * (belgeler/KARARLAR.md, 229, 274 ve 316).
   */
  goruntu: Object.freeze({ veri: 'goruntuleme.json', taban: 'goruntuleme/' }),
  /** Quiz yolunun dosyası (site/veri/ altında; quize ilk girilince iner). */
  quizYolu: 'quiz-yolu.json',
  /** 2B levhaların listesi (kendi içeriğimiz, site/veri/ altında; levha ekranı ilk açılınca iner). */
  levhalar: 'levhalar.json',
  /**
   * Kart dosyası: kart metinleri, kas kartlarının bilgileri ve tabloları (site/veri/ altında).
   * Açılışta inmez; ilk kart açılınca ya da eklem hareketleri paneli ilk açılınca iner
   * (belgeler/KARARLAR.md, 245).
   */
  kartlar: 'kartlar.json',
  /** İngilizce kart metinleri: yalnızca İngilizce arayüzde (?dil=en) indirilir. */
  kartlarEn: 'kartlar-en.json',
  /** Baş-Boyun Anatomi Atlası'ndan gelen kartlar (site/veri/ altında; kart dosyası gibi ilk kart açılınca iner; 274). */
  atlasKartlari: 'atlas-kartlari.json',
  /** Baş-Boyun Anatomi Atlası İngilizce metinleri: yalnızca İngilizce arayüzde (?dil=en) indirilir. */
  atlasKartlariEn: 'atlas-kartlari-en.json',
  /** Bir quiz turundaki soru sayısı. */
  quizSoruSayisi: 10,
  /**
   * "Göster" quizinde hiç sorulmayan yapılar. Quiz, o an sahnede görünen ve
   * dışarıdan tıklanabilen yapılardan sorar (ölçüm: gorunum.js, erisilebilirler);
   * bu liste ölçümün üstüne elle eklenen dışlamalardır: yanlarındaki kemikler
   * gizlenince görünür olsalar da parmakla seçilemeyecek kadar küçük kalan
   * orta kulak kemikçikleri.
   */
  quizDisi: Object.freeze(['malleus', 'incus', 'stapes']),
  /** Tarayıcıda saklanan anahtarların öneki. */
  depoOneki: 'anatomia-turcica:v1:',
  /**
   * "Hata bildir" bağlantısının açtığı adres (hata-bildir.js): sahibinin seçtiği e-posta
   * adresi (KARARLAR.md, 209). Bir sorun kaydı sayfası da yazılabilir; boş bırakılırsa
   * bağlantı gösterilmez.
   */
  hataBildirimAdresi: 'mailto:mocak@ankara.edu.tr',
  /** Hakkında sayfasındaki yazar bağlantısı (KARARLAR.md, 517). */
  yazarAdresi: 'https://mertocak.com/',
});

/**
 * Taban adresi ile dosya adından tam adres üretir. Sayfa bir alt klasörden
 * yayınlandığında da çalışması için sayfanın kendi adresine göre çözülür.
 * @param {string} taban
 * @param {string} dosya
 * @param {string} [sayfaAdresi]
 */
export function varlikAdresi(taban, dosya, sayfaAdresi = document.baseURI) {
  return new URL(taban + dosya, sayfaAdresi).href;
}

/**
 * Model dosyasının adı: "iskelet" + "hafif" -> "iskelet-hafif.glb".
 * @param {string} dosya
 * @param {string} duzey
 */
export function modelDosyaAdi(dosya, duzey) {
  return `${dosya}-${duzey}.glb`;
}

/**
 * Çizimin (levhanın) küçük resminin model klasörüne göre yolu: "femur-on" -> "levha/femur-on.webp".
 * Resimler modellerden çizildiği için modellerle aynı klasörde durur ve onlarla birlikte taşınır
 * (veri-hatti/levha-resimleri.mjs; belgeler/KARARLAR.md, 339).
 * @param {string} levha
 */
export function levhaResmiAdi(levha) {
  return `levha/${levha}.webp`;
}
