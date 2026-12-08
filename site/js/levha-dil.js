// @ts-check
// Levha ekranının arayüz metinleri (7. faz). Ekran isteğe bağlı yüklendiği için metinleri de
// onunla gelir. Metin m('anahtar') ile alınır; iki dilde aynı anahtarların bulunduğunu
// sinama/levha.test.mjs denetler.

/** @type {Readonly<Record<'tr' | 'en', Readonly<Record<string, string>>>>} */
export const LEVHA_METINLERI = Object.freeze({
  tr: Object.freeze({
    baslik: 'Levhalar',
    geri: 'Modele dön',
    giris: 'Modelden sabit bir bakışla çizilen 2B levhalar. Keşfet kipinde yapıların adlarını görün; Bul ve Adlandır kiplerinde kendinizi sınayın.',
    levha: 'Levha',
    kip: 'Kip',
    kesfet: 'Keşfet',
    bul: 'Bul',
    adlandir: 'Adlandır',
    etiketler: 'Adları göster',
    modelIniyor: 'Model iniyor…',
    ciziliyor: 'Levha çiziliyor…',
    cizilemedi: 'Levha çizilemedi. Sayfayı yenileyip yeniden deneyin.',
    secimYok: 'Bir yapının adını görmek için levhada üzerine dokunun.',
    secili: 'Seçili yapı',
    kartAc: 'Kartı aç',
    secimiKaldir: 'Seçimi kaldır',
    yapiSayisi: '{n} yapı',
    soruSayaci: 'Soru {i} / {n}',
    bulSoru: 'Levhada bulun: {ad}',
    adlandirSoru: 'Sarıyla işaretli yapı hangisi?',
    dogru: 'Doğru.',
    yanlisBul: 'Dokunduğunuz yapı: {ad}. Doğrusu yeşille gösterildi.',
    yanlisAdlandir: 'Doğrusu: {ad}.',
    sonraki: 'Sonraki soru',
    gec: 'Geç',
    bitti: 'Tur bitti: {dogru} / {n} doğru.',
    enIyi: 'Bu levhada en iyi sonucunuz: {dogru} / {n}',
    yeniTur: 'Yeni tur',
    soruYok: 'Bu levhada sorulacak kadar yapı görünmüyor.',
    kaynak: 'Levha, bu sayfadaki 3B modelden tarayıcıda çizilir. Görüntü, modelin lisansıyla ({lisans}) paylaşılır. Modelin kaynakları:',
    kaynakAyrinti: 'Ayrıntılar ve yapılan değişiklikler:',
    kaynakBag: 'Kaynaklar ve lisans',
  }),
  en: Object.freeze({
    baslik: 'Plates',
    geri: 'Back to the model',
    giris: '2D plates drawn from the model from a fixed view. See the names in Explore; test yourself in Find and Name.',
    levha: 'Plate',
    kip: 'Mode',
    kesfet: 'Explore',
    bul: 'Find',
    adlandir: 'Name',
    etiketler: 'Show names',
    modelIniyor: 'Downloading the model…',
    ciziliyor: 'Drawing the plate…',
    cizilemedi: 'The plate could not be drawn. Reload the page and try again.',
    secimYok: 'Tap a structure on the plate to see its name.',
    secili: 'Selected structure',
    kartAc: 'Open card',
    secimiKaldir: 'Clear selection',
    yapiSayisi: '{n} structures',
    soruSayaci: 'Question {i} / {n}',
    bulSoru: 'Find on the plate: {ad}',
    adlandirSoru: 'Which structure is marked in yellow?',
    dogru: 'Correct.',
    yanlisBul: 'You tapped: {ad}. The correct one is shown in green.',
    yanlisAdlandir: 'Correct answer: {ad}.',
    sonraki: 'Next question',
    gec: 'Skip',
    bitti: 'Round over: {dogru} / {n} correct.',
    enIyi: 'Your best result on this plate: {dogru} / {n}',
    yeniTur: 'New round',
    soruYok: 'Not enough structures are visible on this plate to ask.',
    kaynak: 'The plate is drawn in the browser from the 3D model on this page. The image is shared under the model\'s licence ({lisans}). Sources of the model:',
    kaynakAyrinti: 'Details and changes made:',
    kaynakBag: 'Sources and licences',
  }),
});

/**
 * @param {'tr' | 'en'} dil
 * @returns {(anahtar: string, d?: Record<string, string | number>) => string}
 */
export function levhaCevirisi(dil) {
  const tablo = LEVHA_METINLERI[dil] ?? LEVHA_METINLERI.tr;
  return (anahtar, d = {}) => (tablo[anahtar] ?? LEVHA_METINLERI.tr[anahtar] ?? anahtar).replace(/\{(\w+)\}/g, (_, k) => String(d[k] ?? `{${k}}`));
}
