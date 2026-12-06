# Kararlar

Projenin karar günlüğü. Yeni karar en alta, tarihiyle eklenir. Bir karar değişirse eskisi silinmez; yanına "değişti" notu düşülür.

## Verilen kararlar

### 6 Aralık 2026

1. **Ad.** Platformun adı Anatomia Turcica'dır (Latince "Türk anatomisi").
2. **Kapsam.** Tüm vücut. Baş-Boyun Anatomi Atlası'ndan ve sahibinin öbür projelerinden bağımsız bir projedir.
3. **Hedef.** Ücretsiz bir platform. Özellik seti, bilinen etkileşimli 3B anatomi platformlarıyla (örneğin EasyAnat) karşılaştırılabilir olacak. Özellik fikirleri örnek alınır; içerik, veri ve arayüz tasarımı özgündür.
4. **Terimler.** Her yapı üç dilde adlandırılır: Latince (TA2), Türkçe, İngilizce.
5. **İçerik.** Metinler özgün yazılır ve kaynak gösterilir; başka bir kaynaktan çeviri ya da aktarma yapılmaz. Yalnız sahibinin onayladığı kayıtlar yayına girer.
6. **Sahiplik ve depo.** Sistem sahibine aittir. Kaynak kodu kişisel GitHub hesabındaki bu depoda (`mertuil/Anatomia-Turcica`) durur.
7. **Yayın adresi.** `https://mertocak.com/araclar/3BAtlas/`.
8. **Geliştirme düzeni.** Kod yerelde, bu depo üzerinde geliştirilir. Planlama ve içerik kararları buraya işlenir.

## Varsayılan teknik seçimler (sahibinin onayını bekliyor)

Aşağıdakiler, sahibinin mevcut atlasındaki ve araçlarındaki düzene uyacak biçimde önerilmiştir. İlk oturumda birlikte gözden geçirilir.

| Konu | Öneri | Gerekçe |
|---|---|---|
| Yapı | Derleme adımı olmayan statik site (`site/`), sade JavaScript ve ES modülleri | Mevcut atlas ve araçlar böyle çalışıyor; kurulum gerektirmez, yıllar sonra da bozulmaz |
| 3B | three.js, GLB modeller, meshopt sıkıştırma | Baş-boyun atlasında denenmiş yol |
| Kitaplıklar | Depoda tutulur, dış istek yok | Sitedeki araçların kuralı; gizlilik ve kesintisiz çalışma |
| Veri | `site/veri/*.json`, alan adları Türkçe (`dogrulandi`, `ad.la`) | Kas simülatöründeki veriyle aynı dil; kayıtlar elle okunup düzeltilebilir |
| Kimlikler | Latince temelli, küçük harf, alt çizgi (`levator_scapulae`) | Kas simülatöründeki kimliklerle aynı; veriler birbirine bağlanabilir |
| Dil | Arayüz Türkçe, `?dil=en` İngilizce; terim dili ayrı seçilir | Mevcut araçlardaki düzen |
| İlerleme | `localStorage`, hesap yok | Mevcut araçlardaki düzen; kişisel veri toplanmaz |
| Onay | Kayıt için `dogrulandi`, kart metni için ayrı onay | Adlar erken, kart metinleri onaylandıkça yayınlanabilsin |

## Açık kararlar

1. **Yayın yolunun yazımı.** Sitedeki öbür araçların yolları küçük harflidir (`gorme-yolu`, `soru-kartlari`, `kaslar`). GitHub Pages büyük-küçük harfe duyarlıdır; `3BAtlas` yerine `3batlas` yazan kişi sayfayı bulamaz. Öneri: `3b-atlas`.
2. **Yayın biçimi.** (A) `site/` içeriği site deposunda `araclar/<yol>/` altına kopyalanır; öbür araçlardaki düzen budur. (B) Bu depo kendi GitHub Pages'inden bir alt alan adıyla yayınlanır; baş-boyun atlasındaki düzen budur. Ayrıntı: `YAYIN.md`.
3. **Kendi içeriğimizin lisansı.** Baş-boyun atlasındaki düzen (kart metinleri ve türetilen modeller CC BY-SA 4.0, kod MIT) ya da araçlardaki düzen (tüm hakları saklıdır, ticari olmayan eğitim kullanımı serbest). Türetilen modeller her durumda CC BY-SA 4.0 olmak zorundadır. Quiz içeriği ayrı tutulabilir.
4. **Başvuru kaynakları.** Kart metinlerinin dayanacağı ana kaynaklar ve karşılaştırma kitabı.
5. **İlk kart seti.** İlk dilimde kartı yazılacak kemiklerin listesi (öneri `ILK-DILIM.md` dosyasında).
6. **Hedef kitle etiketleri.** Kas simülatöründeki `kitle` alanı (`tip`, `dis`, `fzt`) burada da kullanılacak mı, başka kitle eklenecek mi.
7. **Birden çok Latince biçim.** TA2'de iki biçimi olan terimlerde (örneğin Femur ve Os femoris) hangisinin öne çıkacağı.
