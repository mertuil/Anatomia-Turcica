// @ts-check
// Kesit ve eklem hareketi (5. faz) ile küp görünümü (7. faz) panellerinin arayüz metinleri. dil.js ilk açılışta iner;
// bu paneller isteğe bağlı yüklendiği için metinleri de onlarla birlikte gelir (belgeler/
// KARARLAR.md, 201). Panellerde metin m('anahtar') ile alınır; anahtarların iki dilde aynı
// olduğunu ve kullanıldığını sinama/arac-dil.test.mjs denetler.

/** @type {Readonly<Record<'tr' | 'en', Readonly<Record<string, string>>>>} */
export const ARAC_METINLERI = Object.freeze({
  tr: Object.freeze({
    'kesit.baslik': 'Kesit',
    'kesit.duzlem': 'Düzlem',
    'kesit.transvers': 'Transvers',
    'kesit.koronal': 'Koronal',
    'kesit.sagital': 'Sagital',
    'kesit.seviye': 'Düzlemin yeri',
    'kesit.ters': 'Öbür yarıyı göster',
    'kesit.bak': 'Kesit yüzüne bak',
    'kesit.kaldir': 'Kesiti kaldır',
    'kesit.aciklama': 'Model seçilen düzlemle kesilir; kesilen yüzler açık renkle görünür. Kesit, panel kapansa da kaldırılana kadar kalır.',
    'kesit.bos': 'Sahnede kesilecek yapı yok.',
    'kesit.kapat': 'Kesit panelini kapat',

    'hareket.baslik': 'Eklem hareketleri',
    'hareket.kapat': 'Hareket panelini kapat',
    'hareket.eklem': 'Eklem',
    'hareket.taraf': 'Taraf',
    'hareket.sag': 'Sağ',
    'hareket.sol': 'Sol',
    'hareket.eksen': 'Hareket',
    'hareket.aci': 'Açı',
    'hareket.oynat': 'Oynat',
    'hareket.durdur': 'Durdur',
    'hareket.sifirla': 'Anatomik duruşa dön',
    'hareket.bak': 'Ekleme bak',
    'hareket.notr': 'Anatomik duruş',
    'hareket.simdi': '{hareket}: {aci}',
    'hareket.aciklik': 'Hareket açıklığı',
    'hareket.aralik': 'kaynakta {aralik}°',
    'hareket.kaynak': 'Kaynak: {eser}, s. {sayfa}',
    'hareket.taslak': 'Taslak: açıklık değerleri onay bekliyor.',
    'hareket.kaslar': 'Katılan kaslar',
    'hareket.kasYok': 'Bu hareket için kas kaydı yok.',
    'hareket.stabilizasyon': 'Eklemi sağlamlaştıranlar',
    'hareket.kasAciklama': 'Çizgiler kasın origo ve insersiyo alanlarının ortalarını birleştirir. Bir kasa dokununca alanları gösterilir.',
    'hareket.yukleniyor': 'Hareket verisi yükleniyor',
    'hareket.hata': 'Hareket verisi yüklenemedi.',
    'hareket.eklemYok': 'Onaylanmış hareket sahnesi henüz yok.',
    'hareket.kemikYok': 'Bu eklemin kemikleri sahnede bulunamadı.',
    'hareket.yaklasikDiz': 'Patella, diz açısının yarısı kadar döndürülür; bu yalnız görsel bir yaklaşıktır.',
    'hareket.yaklasikOmuz': 'Yalnız glenohumeral eklem hareket eder; skapula ve klavikula yerinde kalır.',
    'hareket.yaklasikElBilegi': 'El bileği kemikleri ve el tek parça olarak döner.',
    'voksel.baslik': 'Küp görünümü',
    'voksel.boyut': 'Küp boyu',
    'voksel.kaba': 'Kaba',
    'voksel.orta': 'Orta',
    'voksel.ince': 'İnce',
    'voksel.goster': 'Küplerle göster',
    'voksel.kaldir': 'Küpleri kaldır',
    'voksel.hesaplaniyor': 'Küpler kuruluyor…',
    'voksel.bilgi': 'Küp kenarı {mm} mm; {n} küp.',
    'voksel.bos': 'Sahnede küplere çevrilecek yapı yok.',
    'voksel.aciklama': 'Görünen yapılar sahneye hizalı küplerle çizilir. Küp küçüldükçe ayrıntı artar; BT ve MR görüntüleri de böyle küplerden (voksel) oluşur. Yapılara yine dokunulabilir. Küpler, panel kapansa da kaldırılana kadar kalır.',
    'voksel.kapat': 'Küp panelini kapat',
  }),
  en: Object.freeze({
    'kesit.baslik': 'Section',
    'kesit.duzlem': 'Plane',
    'kesit.transvers': 'Transverse',
    'kesit.koronal': 'Coronal',
    'kesit.sagital': 'Sagittal',
    'kesit.seviye': 'Plane position',
    'kesit.ters': 'Show the other half',
    'kesit.bak': 'Look at the cut face',
    'kesit.kaldir': 'Remove section',
    'kesit.aciklama': 'The model is cut by the chosen plane; cut faces appear in a light colour. The section stays until it is removed, even when the panel is closed.',
    'kesit.bos': 'There is nothing in the scene to cut.',
    'kesit.kapat': 'Close the section panel',

    'hareket.baslik': 'Joint movements',
    'hareket.kapat': 'Close the movement panel',
    'hareket.eklem': 'Joint',
    'hareket.taraf': 'Side',
    'hareket.sag': 'Right',
    'hareket.sol': 'Left',
    'hareket.eksen': 'Movement',
    'hareket.aci': 'Angle',
    'hareket.oynat': 'Play',
    'hareket.durdur': 'Pause',
    'hareket.sifirla': 'Back to anatomical position',
    'hareket.bak': 'Look at the joint',
    'hareket.notr': 'Anatomical position',
    'hareket.simdi': '{hareket}: {aci}',
    'hareket.aciklik': 'Range of motion',
    'hareket.aralik': '{aralik}° in the source',
    'hareket.kaynak': 'Source: {eser}, p. {sayfa}',
    'hareket.taslak': 'Draft: the range values await approval.',
    'hareket.kaslar': 'Muscles involved',
    'hareket.kasYok': 'No muscle record for this movement.',
    'hareket.stabilizasyon': 'Stabilisers of the joint',
    'hareket.kasAciklama': 'Lines join the centres of a muscle’s origin and insertion areas. Tap a muscle to show its areas.',
    'hareket.yukleniyor': 'Loading movement data',
    'hareket.hata': 'Movement data could not be loaded.',
    'hareket.eklemYok': 'No approved movement scene yet.',
    'hareket.kemikYok': 'The bones of this joint were not found in the scene.',
    'hareket.yaklasikDiz': 'The patella turns through half the knee angle; this is only a visual approximation.',
    'hareket.yaklasikOmuz': 'Only the glenohumeral joint moves; the scapula and clavicle stay in place.',
    'hareket.yaklasikElBilegi': 'The carpal bones and the hand turn as one piece.',
    'voksel.baslik': 'Voxel view',
    'voksel.boyut': 'Cube size',
    'voksel.kaba': 'Coarse',
    'voksel.orta': 'Medium',
    'voksel.ince': 'Fine',
    'voksel.goster': 'Show as cubes',
    'voksel.kaldir': 'Remove cubes',
    'voksel.hesaplaniyor': 'Building the cubes…',
    'voksel.bilgi': 'Cube edge {mm} mm; {n} cubes.',
    'voksel.bos': 'There is nothing in the scene to turn into cubes.',
    'voksel.aciklama': 'Visible structures are drawn with cubes aligned to the scene. Smaller cubes show more detail; CT and MR images are made of such cubes (voxels) too. Structures can still be tapped. The cubes stay until they are removed, even when the panel is closed.',
    'voksel.kapat': 'Close the voxel panel',
  }),
});

/**
 * Araç metni işlevi: anahtarı arayüz dilinde verir, yer tutucuları doldurur.
 * @param {'tr' | 'en'} dil
 * @returns {(anahtar: string, degiskenler?: Record<string, string | number>) => string}
 */
export function aracCevirisi(dil) {
  const sozluk = ARAC_METINLERI[dil] ?? ARAC_METINLERI.tr;
  return (anahtar, degiskenler = {}) => {
    const kalip = sozluk[anahtar] ?? ARAC_METINLERI.tr[anahtar] ?? anahtar;
    return kalip.replace(/\{(\w+)\}/g, (_, ad) => String(degiskenler[ad] ?? `{${ad}}`));
  };
}
