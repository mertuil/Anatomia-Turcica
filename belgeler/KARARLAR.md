# Kararlar

Projenin karar günlüğü. Yeni karar en alta, tarihiyle eklenir. Bir karar değişirse eskisi silinmez; yanına "değişti" notu düşülür.

## Verilen kararlar

### 6 Aralık 2026

1. **Ad.** Platformun adı Anatomia Turcica'dır (Latince "Türk anatomisi").
2. **Kapsam.** Tüm vücut. Baş-Boyun Anatomi Atlası'ndan ve sahibinin öbür projelerinden bağımsız bir projedir.
3. **Hedef.** Ücretsiz bir platform. Özellik seti, bilinen etkileşimli 3B anatomi platformlarıyla (örneğin EasyAnat) karşılaştırılabilir olacak. Özellik fikirleri örnek alınır; içerik, veri ve arayüz tasarımı özgündür. *Kesinleşti: bkz. 35.*
4. **Terimler.** Her yapı üç dilde adlandırılır: Latince (TA2), Türkçe, İngilizce.
5. **İçerik.** Metinler özgün yazılır ve kaynak gösterilir; başka bir kaynaktan çeviri ya da aktarma yapılmaz. Yalnız sahibinin onayladığı kayıtlar yayına girer. *Değişti: bkz. 37.*
6. **Sahiplik ve depo.** Sistem sahibine aittir. Kaynak kodu kişisel GitHub hesabındaki bu depoda (`mertuil/Anatomia-Turcica`) durur.
7. **Yayın adresi.** `https://mertocak.com/araclar/3BAtlas/`. *Değişti: bkz. 9 ve 10.*
8. **Geliştirme düzeni.** Kod yerelde, bu depo üzerinde geliştirilir. Planlama ve içerik kararları buraya işlenir.
9. **Yayın biçimi.** Platform bu depodan, GitHub Pages ile bir alt alan adında yayınlanır; Baş-Boyun Anatomi Atlası'ndaki düzen budur. Dosyaları site deposuna kopyalama seçeneği, model dosyaları o depoyu büyüteceği için bırakıldı.
10. **Sitedeki yol.** `mertocak.com/araclar/3b-atlas/`, sitedeki öbür araçlar gibi küçük harfli. Bu adres alt alan adına yönlendirir; ana sayfadaki araç kartı da oraya bağlanır.
11. **Lisans.** Kendi içeriğimizin tamamı korunur: © Mert Ocak, tüm hakları saklıdır. Kart metinleri, quiz içeriği, arayüz metinleri, görseller, veri dosyaları ve kod yazılı izin olmadan çoğaltılamaz ve yeniden yayımlanamaz; platform kişisel çalışma için ücretsiz kullanılır. Z-Anatomy'den türetilen modeller, lisansları gereği CC BY-SA 4.0 ile paylaşılır. Tam metin `LISANSLAR.md` dosyasındadır.
12. **Lisans sınırı dosya sınırıdır.** CC BY-SA kaynaklı veri ile kendi içeriğimiz aynı dosyada karıştırılmaz. Latince ve İngilizce adların kaynağı FIPAT'ın TA2 belgeleridir (tek tek terimler kamu malıdır). Z-Anatomy'nin TA2 tablosu yalnız model nesnelerini eşlemek ve karşılaştırma yapmak için kullanılır. *Değişti: bkz. 36.*
13. **Önceki veri hattı.** Baş-Boyun Anatomi Atlası'nın model hattındaki betikler sahibinin bilgisayarındadır; ilk oturumda bulunur ve buraya uyarlanır.
14. **Alt alan adı.** Platform `https://turcica.mertocak.com` adresinde yayınlanır.

### 6 Aralık 2026, ilk oturum

15. **Model hattı sıfırdan kurulur.** Baş-Boyun Anatomi Atlası'nın model betikleri (yapı seçme, sıkıştırma, etiket hacmi) sahibinin bilgisayarında bulunamadı: `~/anatomi_batch` kart ve soru üretim aracıdır; atlasın deposunda (`mertuil/bas-boyun-anatomi-atlasi`) yalnız yayınlanan dosyalar vardır. Hat, `VERI-HATTI.md` içindeki adımlarla Blender üzerinde yeniden yazılır. Atlasın sayfasındaki model yükleme düzeni (sıkıştırılmış ana dosya, ilerleme göstergesi) ve yapı kaydı biçimi örnek alınır. *13. kararın sonucudur.*
16. **Başvuru kaynakları.** Baş-Boyun Anatomi Atlası'ndaki set kullanılır. Ana kaynaklar: Standring S, ed. *Gray's Anatomy*, 42. baskı (Elsevier, 2021) ve Moore KL, Dalley AF, Agur AMR. *Clinically Oriented Anatomy* (Wolters Kluwer). Türkçe adlar için: Arıncı K, Elhan A. *Anatomi* (Güneş Kitabevi). Karşılaştırma kitabı: Arifoğlu Y. *Her Yönüyle Anatomi*, 3. baskı (İstanbul Tıp Kitabevleri). Kayda kaynak yazılırken kullanılan baskı ve sayfa belirtilir. Kaynaklardan metin alınmaz; bilgi oradan öğrenilir, cümleler bizimdir.
17. **İlk kart seti.** Kart metni ilk aşamada şu on dört yapı için yazılır: clavicula, scapula, humerus, radius, ulna, sternum, os coxae, femur, patella, tibia, fibula, mandibula, os sacrum, atlas.
18. **Hedef kitle etiketleri.** Kas simülatöründeki üç etiket burada da kullanılır: `tip`, `dis`, `fzt`. Yeni etiket eklenmedi.
19. **Terim önceliği.** TA2 terimi ile yerleşik kullanım ayrıştığında TA2 terimi önde gösterilir; yerleşik ad hemen altında yer alır, aramada ve quiz cevaplarında kabul edilir. Örnek: büyük yazıyla Os femoris, altında Femur. Kayıtta `ad.la` TA2 terimidir, yerleşik ad `esanlam.la` içindedir.
20. **Araçlar ve sürümler.** Model hattı sahibinin bilgisayarında kurulu Blender 4.4.0 ile çalışır. three.js 0.187.0 depoda `site/kitaplik/three/` altında tutulur. Model sıkıştırma için gltfpack 1.3.0 kullanılır; bu bir geliştirme aracıdır, depoya girmez, sürümü `package.json` içinde sabitlenir. Kök klasördeki `package.json` yalnız sınamalar ve veri hattı içindir; sayfanın derleme adımı yoktur.

### 6 Aralık 2026, ilk dilimin kurulması

Sahibinin verdiği kararlar:

21. **İlk modelin kapsamı.** İskelet modeline kemikler, kaburga kıkırdakları ve dişler alınır. Gırtlak ve burun kıkırdakları ile sinüs ve etmoid hücre hacimleri solunum sistemi fazına bırakıldı. Dışarıda kalan nesnelerin listesi ve gerekçeleri `veri-hatti/esleme/iskelet-esleme.csv` dosyasındadır.
22. **Model ve terim kaynağı.** Model, Z-Anatomy'nin `Models-of-human-anatomy` deposundaki Blender şablonundan (`Z-Anatomy.zip`) üretilir. Terimler FIPAT'ın TA2 belgelerinden (Part 2, Part 3, Front Matter, Errata) alınır. İndirilen sürümler ve dosya özetleri `veri-hatti/KAYNAK-SURUM.md` dosyasındadır. *Terim kaynağı değişti: bkz. 36.*

Kurulum sırasında alınan teknik kararlar (varsayılan çerçevenin içinde kalır; sahibi değiştirebilir):

23. **TA2 terimleri okunarak geçirilir.** FIPAT'ın PDF'leri kopyalamaya karşı korumalıdır (görüntüleme ve yazdırma serbest). Koruma aşılmaz, metin araçla çekilmez. Sayfa ya da satır görüntülenir, terim okunarak `veri-hatti/terimler/ta2-fipat.csv` tablosuna elle yazılır, sonra yazım yanlışlarını yakalamak için Z-Anatomy'nin tablosuyla karşılaştırılır (`veri-hatti/terim-karsilastir.mjs`). Z-Anatomy tablosundan kendi dosyalarımıza veri aktarılmaz. Yapı kaydındaki Latince ad bu tabloyla birebir aynı olmak zorundadır; `npm run dogrula` bunu denetler. *Değişti: bkz. 36 ve 46.*
24. **TA2'de tekil terimi olmayan yapılar.** TA2 bazı yapıları tek tek adlandırmaz: 3-12. kaburgalar, kaburga kıkırdakları, omurların çoğu, parmak kemikleri, el ve ayak tarak kemiklerinin bir bölümü, tek tek dişler (bu modelde 88 yapı). Bu kayıtlarda `ta2` boştur (`null`), kartta "TA2'de tekil terimi yok" yazar ve en yakın TA2 terimi `not` alanında belirtilir. Latince ve İngilizce adları TA2'deki kalıba göre kurulmuştur (örnek: TA2'deki Costa prima ve eş anlamlısı Costa I kalıbından Costa III; First rib kalıbından Third rib). Kurulan adlar taslaktır ve onay bekler. *Onay biçimi: bkz. 47.*
25. **Üst başlıklar grup kaydıdır.** TA2'de karşılığı olan ama modelde tek bir ağı bulunmayan başlıklar (Costae, Ossa carpi, Columna vertebralis gibi 27 kayıt) `tur: "grup"` ile tutulur; modelleri yoktur. Aramada çıkarlar; seçilince üyeleri birlikte vurgulanır ve kartta üye sayısı yazar. Şemadaki tür listesine `kikirdak`, `dis` ve `grup` eklendi. *Kalıcı: bkz. 39.*
26. **Model dosyasının biçimi.** Sistem başına bir model, iki ayrıntı düzeyi: `iskelet-hafif.glb` (1,04 MB; üçgen sayısı yarıya indirilmiş, ilk açılışta yüklenir) ve `iskelet-ayrintili.glb` (1,85 MB; menüden istenince yüklenir). Sağ ve sol eş kemikler dosyada tek ağ olarak durur, sol taraf aynalanarak çizilir; boyut böylece yarıya yakın küçülür. Doku türü (kemik, kıkırdak, diş) köşe rengi olarak saklanır. Konumlar 16 bit tutulur (14 bitte kulak kemikçikleri basamaklı görünüyordu). Yapı kimliği ve taraf, ağ adına ek olarak düğümün ek bilgisinde (glTF `extras`) yazar. Sternumun üç bölümü tek ağda birleştirildi. *Değişti: bkz. 40.*
27. **Varsayılan terim dili Latincedir.** İlk açılışta adlar Latince (TA2) gösterilir; kullanıcı Türkçe ya da İngilizceye geçer ve seçimi tarayıcıda saklanır. Kart metninin dili terim dilini değil arayüz dilini izler: Türkçe arayüzde Türkçe, `?dil=en` ile İngilizce (yoksa Türkçe). *Onaylandı: bkz. 41.*
28. **Onaylanmamış yapı yayın görünümünde.** Kaydı onaylanmamış yapının adı gösterilmez; yapı seçilemez, aranamaz, quizde sorulmaz. Ağı ise iskeletin bütünlüğü bozulmasın diye gri, tıklanamayan bir "bağlam" olarak çizilir. Hiç onaylı kayıt yokken sayfa "Yapı adları onay aşamasında" bandını gösterir. Taslaklar yalnız `?taslak=1` ile görünür. *Değişti: bkz. 37 ve 48.*
29. **Yayına süzülmüş kopya çıkar.** `site/veri/yapilar.json` taslak adları, taslak kart metinlerini ve düzenleme notlarını da taşır. `YAYIN.md` "yayın sürümünde yalnız onaylı kayıtlar bulunur" dediği için yayına `site/` klasörünün kendisi değil, `veri-hatti/yayin-verisi.mjs` ile üretilen kopyası çıkar: yapı dosyasında yalnız onaylı kayıtlar ve onaylı kart metinleri kalır, `not` alanı çıkarılır. Betik hiçbir onay bayrağını değiştirmez. Model dosyasındaki ağ adları (Latince temelli yapı kimlikleri) süzülmez. Yayın iş akışı ilk yayın sırasında, sahibinin onayıyla bu betiğe bağlanır. *Kapsamı değişti: bkz. 42.*
30. **Model listesi ve boyutları ayarlardadır.** Sayfa hangi model dosyalarını yükleyeceğini veri dosyasından değil `site/js/ayar.js` içindeki `modelBoyutu` listesinden okur; böylece süzülmüş veriyle de model yüklenir. Boyutlar menüde, ayrıntılı model indirilmeden önce gösterilir. Model yeniden üretilince bu sayılar güncellenir; `npm run dogrula` dosyalarla karşılaştırır.
31. **"Göster" quizi.** Bir tur 10 sorudur. Çift yapılarda sağ da sol da doğru sayılır. Cevaptan sonra doğru yapı yeşil, yanlış tıklanan kırmızı gösterilir ve kamera doğru yapıya gider. Soru seçimi ağırlıklıdır: hiç sorulmamış ve yanlış yapılmış yapılar daha sık gelir. Başka yapıların içinde kaldığı için tıklanamayan orta kulak kemikçikleri (malleus, incus, stapes) sorulmaz (`ayar.js`, `quizDisi`). İlerleme ve yarım kalan tur tarayıcıda (`localStorage`) saklanır.
32. **Arama sıralaması.** Tam eşleşme en öndedir. Öbür sonuçlarda seçili terim dilindeki eşleşme öne geçer; eşit durumda verideki anatomik sıra korunur (Costa prima, secunda, III...). Türkçe harfler ve büyük-küçük harf fark yaratmaz ("sakak", "Şakak").
33. **Dokunma toleransı.** Telefonda parmakla ince bir kemiğe (fibula, kaburga) dokunmak zor olduğu için, boşa denk gelen dokunuşta 12 piksele kadar yakındaki yapı seçilir. Farede bu pay 3 pikseldir.
34. **Sınama ve denetim.** `npm test` saf mantığı (arama, quiz, veri süzgeci, dil), şemayı, depodaki gerçek veriyi ve `site/` klasörünün kurallarını (dış adres yok, adresler göreli, alt çizgi ya da noktayla başlayan ad yok) sınar. `npm run dogrula` veri dosyasını şemaya, terim tablosuna, model dosyalarına ve boyut bütçesine karşı denetler. İlk açılışta inen toplamın 5 MB'ı geçmesi hata sayılır (şu an sıkıştırılmamış 3,73 MB).

### 6 Aralık 2026, hedefin kesinleşmesi ve ölçek kuralları

Sahibinin verdiği kararlar:

35. **Hedef ve sıra.** Hedef, `HEDEF-OZELLIKLER.md` içindeki listenin tamamıdır: EasyAnat'ın incelenen özelliklerinin hepsi ve üzerine eklenenler. Fazlar `YOL-HARITASI.md` içindeki yenilenmiş sırayla kurulur. *3. kararı kesinleştirir.*
36. **Adların kaynağı ve dosya ayrımı.** Latince ve İngilizce adlar ile TA2 kimlikleri Z-Anatomy'nin TA2 tablosundan (`TA2.csv`) ve model nesnelerinin adlarından otomatik alınır. Bu adlar, yapının temel bilgisiyle birlikte (kimlik, tür, sistem, bölge, taraf, model eşlemesi) CC BY-SA 4.0 lisanslı ayrı bir veri dosyasında tutulur ve Z-Anatomy'ye atıf yapılır. Kendi içeriğimiz (Türkçe adlar, kart metinleri, quiz içeriği) ayrı dosyalarda, tüm hakları saklı olarak kalır ve yapı kimliğiyle bağlanır. "Lisans sınırı dosya sınırıdır" kuralı sürer. `LISANSLAR.md` içindeki dosya tablosu (2. bölüm) ve terim bölümü (4. bölüm) dosyalar ayrılırken buna göre güncellenir; kendi içeriğimizin lisans metni (1. bölüm) değişmez. *12., 22. ve 23. kararları değiştirir.*
37. **Onayın kapsamı.** Latince ve İngilizce adlar ile model eşlemesi sahibinin onayını beklemeden yayınlanır; yapı bu adlarla seçilir, aranır ve quizde sorulur. Türkçe adlar ve kart metinleri taslak olarak yazılır ve yalnız sahibi onayladıkça görünür. Yanlış eşleşmeler için sayfada bir hata bildirme yolu bulunur. Nasıl uygulanacağı 46-49. kararlardadır. *5. ve 28. kararları değiştirir.*
38. **Eş anlamlılar.** TA2'nin o satırında bulunmayan yerleşik adlar (Femur, Talus, Kneecap, Collarbone gibi) arama için eş anlamlı olarak kalır.
39. **Grup kayıtları.** Üst başlıkların grup kaydı olarak tutulması ve aramada çıkması (25. karar) kalıcıdır.
40. **Sternum.** Manubrium sterni, corpus sterni ve processus xiphoideus ayrı seçilebilir; model buna göre yeniden üretilir. *26. kararın son cümlesini değiştirir.*
41. **Varsayılan terim dili** Latince kalır (27. karar).
42. **Yayın kopyası.** Taslaklar (onaylanmamış Türkçe adlar, onaylanmamış kart metinleri, düzenleme notları) yayınlanan veri dosyasından çıkarılır; model dosyasındaki ağ adları olduğu gibi kalır. *29. kararın kapsamını 37. karara göre değiştirir.*
43. **Sayfadaki lisans metni.** `LISANSLAR.md` 1. bölümündeki uzun paragraf "Kaynaklar ve lisans" sayfasına da yazılır. İngilizce çevirisi sahibinin gözden geçirmesini bekler.
44. **Tip denetimi aracı.** TypeScript yalnız geliştirme aracı olarak eklenir (komut satırından toplu denetim). Yayına girmez; sayfanın derleme adımı yine yoktur.
45. **Çalışma düzeni.** Küçük teknik kararları geliştirme oturumu kendisi verir ve bu dosyaya yazar. Sahibine yalnız içerik, lisans ve yayınla ilgili konular sorulur. Her fazın sonunda sayfa yerelde gösterilir ve kısa bir özet verilir; sonra sıradaki faza geçilir.

Bu kararların uygulanışı (Z-Anatomy tablosunun denetiminden çıkan kurallar; sahibi değiştirebilir):

46. **Tablodan alınan adlar FIPAT belgesiyle doğrulanır.** Z-Anatomy'nin tablosu 6 Aralık 2026'da denetlendi (7.192 TA2 satırı). FIPAT'tan okunan 114 iskelet teriminin 108'i tabloda Latince birebir aynıdır; kalanlar Z-Anatomy'nin eklediği parantezler ("Atlas (C1)", "Ossicula auditus (part of skeletal system)"), bir yazım hatası ("Ossa membri superiori") ve tabloda bulunmayan iki satırdır (911, 1140). Tablonun genelinde yazım hataları vardır: 50 satırda aksanlı harf ("Rami pariétales arteriae pericallosae", "Venae portâtes hypophysiales") ve kaba bir taramada en az yirmi sözcük hatası ("Muculi capitis", "Arteria lympanica inferior", "Trucus encephali"). Bu yüzden tablo ilk kaynaktır, son söz FIPAT belgesindedir: bir sistemin adları yayına girmeden önce terim terim FIPAT'ın TA2 belgesiyle ve Errata belgesiyle karşılaştırılır. Yöntem 23. karardaki gibidir (sayfa görüntüsünden okuma; koruma aşılmaz). Farklar bir düzeltme tablosunda tutulur ve FIPAT'taki yazım geçerlidir; Z-Anatomy'nin eklediği parantezler atılır. Bu denetimi geliştirme oturumu yapar, sahibinin onayı gerekmez. Denetimden geçmemiş adlar yalnız taslak görünümünde (`?taslak=1`) görünür. `veri-hatti/terimler/ta2-fipat.csv` doğrulanmış terimlerin tablosu olarak büyür. *36. karardaki tablodan almayı ve `HEDEF-OZELLIKLER.md` içindeki "örnekleme yoluyla karşılaştırma"yı bu yönde sıkılaştırır.*
47. **Kurulmuş adlar.** Tablodaki yıldızlı kimlikler (`1106*3` gibi 105 satır) TA2 terimi değil, Z-Anatomy'nin kendi eklediği adlardır ve Latinceleri bozuktur ("Sexta costa", "Cartilago costae tertiae costae", "Desn molaris tertius inferioris"); bu satırlardan Latince ad alınmaz. TA2'de tekil terimi olmayan yapıların adları 24. karardaki gibi TA2 kalıbına göre kurulur ve `ta2: null` ile işaretlenir. Kurulmuş adlar kaynak belgeden gelmediği için 37. kararın dışındadır ve sahibinin onayını bekler. Onay kalıp düzeyindedir: sahibi bir kalıbı (örnek: Costa III-XII) onaylayınca o kalıpla kurulan adların hepsi onaylanmış sayılır. Tabloda karşılığı olmayan ve bir kalıba da oturmayan nesnelere ad uydurulmaz; listesi çıkarılır ve sahibine sorulur.
48. **Yayın görünümü.** Adı yayınlanabilen her yapı (FIPAT'la doğrulanmış ya da kalıbı onaylanmış) seçilebilir. Adı henüz yayınlanamayan yapılar 28. karardaki gibi gri bağlam olarak çizilir. Terim dili Türkçe seçiliyken Türkçe adı onaylanmamış yapıda Latince ad gösterilir.
49. **Onay ve denetim durumları ayrı tutulur.** Bir yapıda üç ayrı durum vardır: Latince ve İngilizce adın FIPAT denetimi (geliştirme oturumu işaretler), Türkçe adın ya da kurulmuş adın onayı (sahibi verir), kart metninin onayı (sahibi verir). Sahibinin onay bayraklarını yalnız sahibi çevirir ya da verdiği onay listesine göre onun adına çevrilir. Alan adları `VERI-SEMASI.md` içinde belirlenir.
50. **Güncellenecek belgeler.** Bu kararlar uygulanırken `VERI-SEMASI.md`, `VERI-HATTI.md`, `YAYIN.md`, `LISANSLAR.md` (2. ve 4. bölüm) ve `AD-ONAY-TABLOSU.md` buna göre yenilenir.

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
| Onay | Kayıt için `dogrulandi`, kart metni için ayrı onay. *Değişti: bkz. 37 ve 49.* | Adlar erken, kart metinleri onaylandıkça yayınlanabilsin |

## Açık kararlar

1. **Başvuru kaynakları.** Kart metinlerinin dayanacağı ana kaynaklar ve karşılaştırma kitabı. *Karara bağlandı: bkz. 16.*
2. **İlk kart seti.** İlk dilimde kartı yazılacak kemiklerin listesi (öneri `ILK-DILIM.md` dosyasında). *Karara bağlandı: bkz. 17.*
3. **Hedef kitle etiketleri.** Kas simülatöründeki `kitle` alanı (`tip`, `dis`, `fzt`) burada da kullanılacak mı, başka kitle eklenecek mi. *Karara bağlandı: bkz. 18.*
4. **TA2 terimi ile yerleşik kullanım ayrıştığında.** Hangisi öne çıkacak? Örnek: TA2'de kemiğin adı Os femoris'tir (1360); Femur ise TA2'de uyluk bölgesinin Latince adıdır (160). *Karara bağlandı: bkz. 19.*

İlk dilim kurulurken çıkan, sahibinin kararını bekleyenler:

5. **Adların onayı.** 172 kaydın Türkçe adı ve 88 yapının kurulmuş Latince ve İngilizce adı taslaktır. Hepsi tek tabloda: `belgeler/AD-ONAY-TABLOSU.md`. Onaylanan kayıtlarda `dogrulandi` bayrağını sahibi çevirir (ya da onay listesini verir, bayrak onun adına çevrilir). *Kapsamı değişti (37, 46, 47): TA2'deki Latince ve İngilizce adlar sahibinin onayını beklemez. Onay bekleyenler 172 kaydın Türkçe adı ile kalıpla kurulmuş 88 addır. Kurulmuş adlar on kalıptadır ve kalıp olarak onaylanabilir: dişler (14; Dens incisivus medialis superior), boyun omurları (3; Vertebra cervicalis III-V), göğüs omurları (11; Vertebra thoracica II-XII), bel omurları (5; Vertebra lumbalis I-V), kaburgalar (10; Costa III-XII), kaburga kıkırdakları (10; Cartilago costalis I-X), el tarak kemikleri (4; Os primum metacarpi), ayak tarak kemikleri (3; Os secundum metatarsi), el parmak kemikleri (14; Phalanx proximalis pollicis, Phalanx media digiti III manus), ayak parmak kemikleri (14; Phalanx proximalis hallucis, Phalanx distalis digiti V pedis).*
6. **TA2'de olmayan eş anlamlılar.** On iki kayda, TA2'nin o satırında bulunmayan yerleşik adlar arama için eş anlamlı olarak eklendi: Latince Femur ve Talus; İngilizce Upper jaw, Lower jaw, Cheekbone, Tailbone, Breastbone, Shoulder blade, Collarbone, Kneecap, Shin bone, Heel bone. Hangileri olduğu kayıtların `not` alanında yazar. Kalsınlar mı? *Karara bağlandı: bkz. 38.*
7. **`grup` türü.** Üst başlıkların grup kaydı olarak tutulması ve aramada çıkması (25. karar) kalıcı olsun mu? *Karara bağlandı: bkz. 39.*
8. **Sternum.** Tek ağ olarak kalsın mı, yoksa manubrium, corpus ve processus xiphoideus ayrı seçilebilsin mi? Kaynak modelde üç ayrı nesnedir. *Karara bağlandı: bkz. 40.*
9. **Onaylanmamış ağların çizimi.** Yayın görünümünde gri bağlam olarak çizilmeleri (28. karar) uygun mu, yoksa onaylanana kadar hiç çizilmesinler mi? *Kapsamı daraldı: bkz. 37 ve 48. Gri bağlam yalnız adı henüz yayınlanamayan yapılar için sürüyor.*
10. **Varsayılan terim dili.** İlk açılışta Latince mi (27. karar), Türkçe mi? *Karara bağlandı: bkz. 41.*
11. **Yayın kopyası.** Taslakların yayınlanan veri dosyasından çıkarılması (29. karar) ve model dosyasındaki ağ adlarının olduğu gibi kalması uygun mu? *Karara bağlandı: bkz. 42.*
12. **Sayfadaki lisans metni.** "Kaynaklar ve lisans" sayfasında kendi içeriğimiz için 11. karardaki kısa metin kullanıldı. `LISANSLAR.md` 1. bölümdeki daha uzun paragraf (başka uygulamada, kitapta, soru bankasında ya da yapay zekâ eğitim verisinde kullanım yasağını da sayar) sayfaya da yazılsın mı? İngilizce arayüzdeki lisans metni çeviridir; gözden geçirilmelidir. *Karara bağlandı: bkz. 43. İngilizce çeviri gözden geçirilmeyi bekliyor.*
13. **FIPAT'a bildirim.** TA2 belgesinin lisans notuna göre tek tek terimler kamu malıdır; yayının bütünü CC BY-ND 4.0'dır; çeviri yayımlama yetkisi IFAA üyesi derneklere verilmiştir; türev sayılabilecek çalışmaların yazarlarından FIPAT başkanına yazıp izin istemeleri beklenir. Ön sözde ayrıca başka dillerdeki karşılık listelerinin İngilizce değil Latince terimlere dayanması gerektiği yazar. Depodaki terim tablosu (114 satır) ve Türkçe karşılıklar için FIPAT'a yazılıp yazılmayacağı sahibinin kararıdır.
14. **Kart metinleri.** On dört kemiğin kart metni (17. karar) henüz yazılmadı. Kural gereği her bilgiye kaynak ve sayfa yazılacağı için, 16. karardaki kitapların ilgili sayfalarına (ya da sahibinin kendi notlarına) ihtiyaç vardır.
15. **Tip denetimi aracı.** Kod JSDoc ve `// @ts-check` ile yazıldı; düzenleyicide denetlenir. Komut satırından toplu denetim için TypeScript'in geliştirme aracı olarak eklenmesi (indirme gerektirir, yayına girmez) istenir mi? *Karara bağlandı: bkz. 44.*

Hedef kesinleşirken çıkan, sahibinin kararını bekleyenler:

16. **Hata bildirme yolu.** Sayfadaki "hata bildir" bağlantısı (37. karar) nereye açılsın: bu deponun sorun kayıtlarına mı (GitHub hesabı ister), bir e-posta adresine mi, bir forma mı? Sayfa kendisi hiçbir yere veri göndermez; bağlantı kullanıcı tıklayınca açılır.
17. **Ayrı lisanslı parçalar.** Z-Anatomy'deki iç kulak (CC BY-NC-SA 4.0) ve böbrek (CC BY-NC 4.0) parçaları yalnız ticari olmayan kullanıma açıktır. Platform ücretsiz olduğu için kullanılabilirler; bu parçaları taşıyan dosyalar ayrı tutulur ve aynı şartı taşır. Alınsınlar mı? Beyin ve beyaz cevher parçalarının lisansı Z-Anatomy belgelerinde yazmaz; doğrulanana kadar alınmaz (`LISANSLAR.md`, 3. bölüm).
