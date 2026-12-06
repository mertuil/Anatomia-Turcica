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
7. **Yayın adresi.** `https://mertocak.com/araclar/3BAtlas/`. *Değişti: bkz. 9 ve 10.*
8. **Geliştirme düzeni.** Kod yerelde, bu depo üzerinde geliştirilir. Planlama ve içerik kararları buraya işlenir.
9. **Yayın biçimi.** Platform bu depodan, GitHub Pages ile bir alt alan adında yayınlanır; Baş-Boyun Anatomi Atlası'ndaki düzen budur. Dosyaları site deposuna kopyalama seçeneği, model dosyaları o depoyu büyüteceği için bırakıldı.
10. **Sitedeki yol.** `mertocak.com/araclar/3b-atlas/`, sitedeki öbür araçlar gibi küçük harfli. Bu adres alt alan adına yönlendirir; ana sayfadaki araç kartı da oraya bağlanır.
11. **Lisans.** Kendi içeriğimizin tamamı korunur: © Mert Ocak, tüm hakları saklıdır. Kart metinleri, quiz içeriği, arayüz metinleri, görseller, veri dosyaları ve kod yazılı izin olmadan çoğaltılamaz ve yeniden yayımlanamaz; platform kişisel çalışma için ücretsiz kullanılır. Z-Anatomy'den türetilen modeller, lisansları gereği CC BY-SA 4.0 ile paylaşılır. Tam metin `LISANSLAR.md` dosyasındadır.
12. **Lisans sınırı dosya sınırıdır.** CC BY-SA kaynaklı veri ile kendi içeriğimiz aynı dosyada karıştırılmaz. Latince ve İngilizce adların kaynağı FIPAT'ın TA2 belgeleridir (tek tek terimler kamu malıdır). Z-Anatomy'nin TA2 tablosu yalnız model nesnelerini eşlemek ve karşılaştırma yapmak için kullanılır.
13. **Önceki veri hattı.** Baş-Boyun Anatomi Atlası'nın model hattındaki betikler sahibinin bilgisayarındadır; ilk oturumda bulunur ve buraya uyarlanır.
14. **Alt alan adı.** Platform `https://turcica.mertocak.com` adresinde yayınlanır.

## Varsayılan teknik seçimler (ilk oturumda gözden geçirilir)

Aşağıdakiler, sahibinin mevcut atlasındaki ve araçlarındaki düzene uyacak biçimde önerilmiştir.

| Konu | Öneri | Gerekçe |
|---|---|---|
| Yapı | Derleme adımı olmayan statik site (`site/`), sade JavaScript ve ES modülleri | Mevcut atlas ve araçlar böyle çalışıyor; kurulum gerektirmez, yıllar sonra da bozulmaz |
| 3B | three.js, GLB modeller, meshopt sıkıştırma | Baş-boyun atlasında denenmiş yol |
| Kitaplıklar | Depoda tutulur, dış istek yok | Sitedeki araçların kuralı; gizlilik ve kesintisiz çalışma |
| Veri | `site/veri/*.json`, alan adları Türkçe (`dogrulandi`, `ad.la`) | Kas simülatöründeki veriyle aynı dil; kayıtlar elle okunup düzeltilebilir |
| Kimlikler | Latince temelli, küçük harf, alt çizgi (`levator_scapulae`) | Kas simülatöründeki kimliklerle aynı düzen; veriler birbirine bağlanabilir |
| Dil | Arayüz Türkçe, `?dil=en` İngilizce; terim dili ayrı seçilir | Mevcut araçlardaki düzen |
| İlerleme | `localStorage`, hesap yok | Mevcut araçlardaki düzen; kişisel veri toplanmaz |
| Onay | Kayıt için `dogrulandi`, kart metni için ayrı onay | Adlar erken, kart metinleri onaylandıkça yayınlanabilsin |

## Açık kararlar

1. **Başvuru kaynakları.** Kart metinlerinin dayanacağı ana kaynaklar ve karşılaştırma kitabı.
2. **İlk kart seti.** İlk dilimde kartı yazılacak kemiklerin listesi (öneri `ILK-DILIM.md` dosyasında).
3. **Hedef kitle etiketleri.** Kas simülatöründeki `kitle` alanı (`tip`, `dis`, `fzt`) burada da kullanılacak mı, başka kitle eklenecek mi.
4. **TA2 terimi ile yerleşik kullanım ayrıştığında.** Hangisi öne çıkacak? Örnek: TA2'de kemiğin adı Os femoris'tir (1360); Femur ise TA2'de uyluk bölgesinin Latince adıdır (160).
