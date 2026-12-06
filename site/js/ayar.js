// @ts-check
// Sayfanın ayarları. Varlıkların (veri ve model dosyaları) taban adresi yalnız
// burada tanımlanır; modeller ileride başka bir sunucuya taşınırsa yalnız
// modelTabani değişir.

export const AYAR = Object.freeze({
  surum: '0.1.0',
  /** Veri dosyalarının klasörü: sayfaya göreli yol ya da tam adres. */
  veriTabani: 'veri/',
  /** Model dosyalarının klasörü: sayfaya göreli yol ya da tam adres. */
  modelTabani: 'modeller/',
  /** İlk açılışta yüklenen ayrıntı düzeyi. Ayrıntılı model isteğe bağlı gelir. */
  ilkDuzey: 'hafif',
  /** Ayrıntı düzeyleri: her model dosyası "<ad>-<düzey>.glb" adıyla durur. */
  duzeyler: Object.freeze(['hafif', 'ayrintili']),
  /**
   * Model dosyalarının boyutu (bayt). Menüde, ayrıntılı modeli indirmeden önce
   * gösterilir. Modeller yeniden üretilince güncellenir; veri-hatti/dogrula.mjs
   * dosyalarla karşılaştırır.
   */
  modelBoyutu: Object.freeze({ iskelet: Object.freeze({ hafif: 1040548, ayrintili: 1848904 }) }),
  /** İlk açılışta yüklenen modeller. Öbür modeller kullanıcı istediğinde (katman panelinden) yüklenir. */
  ilkModeller: Object.freeze(['iskelet']),
  /** Bir quiz turundaki soru sayısı. */
  quizSoruSayisi: 10,
  /**
   * "Göster" quizinde sorulmayan yapılar: başka yapıların içinde kaldığı için
   * model üzerinde tıklanamayanlar (orta kulak kemikçikleri).
   */
  quizDisi: Object.freeze(['malleus', 'incus', 'stapes']),
  /** Tarayıcıda saklanan anahtarların öneki. */
  depoOneki: 'anatomia-turcica:v1:',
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
