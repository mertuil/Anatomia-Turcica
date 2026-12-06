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
22. **Model ve terim kaynağı.** Model, Z-Anatomy'nin `Models-of-human-anatomy` deposundaki Blender şablonundan (`Z-Anatomy.zip`) üretilir. Terimler FIPAT'ın TA2 belgelerinden (Part 2, Part 3, Front Matter, Errata) alınır. İndirilen sürümler ve dosya özetleri `veri-hatti/KAYNAK-SURUM.md` dosyasındadır.

Kurulum sırasında alınan teknik kararlar (varsayılan çerçevenin içinde kalır; sahibi değiştirebilir):

23. **TA2 terimleri okunarak geçirilir.** FIPAT'ın PDF'leri kopyalamaya karşı korumalıdır (görüntüleme ve yazdırma serbest). Koruma aşılmaz, metin araçla çekilmez. Sayfa ya da satır görüntülenir, terim okunarak `veri-hatti/terimler/ta2-fipat.csv` tablosuna elle yazılır, sonra yazım yanlışlarını yakalamak için Z-Anatomy'nin tablosuyla karşılaştırılır (`veri-hatti/terim-karsilastir.mjs`). Z-Anatomy tablosundan kendi dosyalarımıza veri aktarılmaz. Yapı kaydındaki Latince ad bu tabloyla birebir aynı olmak zorundadır; `npm run dogrula` bunu denetler.
24. **TA2'de tekil terimi olmayan yapılar.** TA2 bazı yapıları tek tek adlandırmaz: 3-12. kaburgalar, kaburga kıkırdakları, omurların çoğu, parmak kemikleri, el ve ayak tarak kemiklerinin bir bölümü, tek tek dişler (bu modelde 88 yapı). Bu kayıtlarda `ta2` boştur (`null`), kartta "TA2'de tekil terimi yok" yazar ve en yakın TA2 terimi `not` alanında belirtilir. Latince ve İngilizce adları TA2'deki kalıba göre kurulmuştur (örnek: TA2'deki Costa prima ve eş anlamlısı Costa I kalıbından Costa III; First rib kalıbından Third rib). Kurulan adlar taslaktır ve onay bekler.
25. **Üst başlıklar grup kaydıdır.** TA2'de karşılığı olan ama modelde tek bir ağı bulunmayan başlıklar (Costae, Ossa carpi, Columna vertebralis gibi 27 kayıt) `tur: "grup"` ile tutulur; modelleri yoktur. Aramada çıkarlar; seçilince üyeleri birlikte vurgulanır ve kartta üye sayısı yazar. Şemadaki tür listesine `kikirdak`, `dis` ve `grup` eklendi.
26. **Model dosyasının biçimi.** Sistem başına bir model, iki ayrıntı düzeyi: `iskelet-hafif.glb` (1,04 MB; üçgen sayısı yarıya indirilmiş, ilk açılışta yüklenir) ve `iskelet-ayrintili.glb` (1,85 MB; menüden istenince yüklenir). Sağ ve sol eş kemikler dosyada tek ağ olarak durur, sol taraf aynalanarak çizilir; boyut böylece yarıya yakın küçülür. Doku türü (kemik, kıkırdak, diş) köşe rengi olarak saklanır. Konumlar 16 bit tutulur (14 bitte kulak kemikçikleri basamaklı görünüyordu). Yapı kimliği ve taraf, ağ adına ek olarak düğümün ek bilgisinde (glTF `extras`) yazar. Sternumun üç bölümü tek ağda birleştirildi.
27. **Varsayılan terim dili Latincedir.** İlk açılışta adlar Latince (TA2) gösterilir; kullanıcı Türkçe ya da İngilizceye geçer ve seçimi tarayıcıda saklanır. Kart metninin dili terim dilini değil arayüz dilini izler: Türkçe arayüzde Türkçe, `?dil=en` ile İngilizce (yoksa Türkçe).
28. **Onaylanmamış yapı yayın görünümünde.** Kaydı onaylanmamış yapının adı gösterilmez; yapı seçilemez, aranamaz, quizde sorulmaz. Ağı ise iskeletin bütünlüğü bozulmasın diye gri, tıklanamayan bir "bağlam" olarak çizilir. Hiç onaylı kayıt yokken sayfa "Yapı adları onay aşamasında" bandını gösterir. Taslaklar yalnız `?taslak=1` ile görünür.
29. **Yayına süzülmüş kopya çıkar.** `site/veri/yapilar.json` taslak adları, taslak kart metinlerini ve düzenleme notlarını da taşır. `YAYIN.md` "yayın sürümünde yalnız onaylı kayıtlar bulunur" dediği için yayına `site/` klasörünün kendisi değil, `veri-hatti/yayin-verisi.mjs` ile üretilen kopyası çıkar: yapı dosyasında yalnız onaylı kayıtlar ve onaylı kart metinleri kalır, `not` alanı çıkarılır. Betik hiçbir onay bayrağını değiştirmez. Model dosyasındaki ağ adları (Latince temelli yapı kimlikleri) süzülmez. Yayın iş akışı ilk yayın sırasında, sahibinin onayıyla bu betiğe bağlanır.
30. **Model listesi ve boyutları ayarlardadır.** Sayfa hangi model dosyalarını yükleyeceğini veri dosyasından değil `site/js/ayar.js` içindeki `modelBoyutu` listesinden okur; böylece süzülmüş veriyle de model yüklenir. Boyutlar menüde, ayrıntılı model indirilmeden önce gösterilir. Model yeniden üretilince bu sayılar güncellenir; `npm run dogrula` dosyalarla karşılaştırır.
31. **"Göster" quizi.** Bir tur 10 sorudur. Çift yapılarda sağ da sol da doğru sayılır. Cevaptan sonra doğru yapı yeşil, yanlış tıklanan kırmızı gösterilir ve kamera doğru yapıya gider. Soru seçimi ağırlıklıdır: hiç sorulmamış ve yanlış yapılmış yapılar daha sık gelir. Başka yapıların içinde kaldığı için tıklanamayan orta kulak kemikçikleri (malleus, incus, stapes) sorulmaz (`ayar.js`, `quizDisi`). İlerleme ve yarım kalan tur tarayıcıda (`localStorage`) saklanır.
32. **Arama sıralaması.** Tam eşleşme en öndedir. Öbür sonuçlarda seçili terim dilindeki eşleşme öne geçer; eşit durumda verideki anatomik sıra korunur (Costa prima, secunda, III...). Türkçe harfler ve büyük-küçük harf fark yaratmaz ("sakak", "Şakak").
33. **Dokunma toleransı.** Telefonda parmakla ince bir kemiğe (fibula, kaburga) dokunmak zor olduğu için, boşa denk gelen dokunuşta 12 piksele kadar yakındaki yapı seçilir. Farede bu pay 3 pikseldir.
34. **Sınama ve denetim.** `npm test` saf mantığı (arama, quiz, veri süzgeci, dil), şemayı, depodaki gerçek veriyi ve `site/` klasörünün kurallarını (dış adres yok, adresler göreli, alt çizgi ya da noktayla başlayan ad yok) sınar. `npm run dogrula` veri dosyasını şemaya, terim tablosuna, model dosyalarına ve boyut bütçesine karşı denetler. İlk açılışta inen toplamın 5 MB'ı geçmesi hata sayılır (şu an sıkıştırılmamış 3,73 MB).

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

1. **Başvuru kaynakları.** Kart metinlerinin dayanacağı ana kaynaklar ve karşılaştırma kitabı. *Karara bağlandı: bkz. 16.*
2. **İlk kart seti.** İlk dilimde kartı yazılacak kemiklerin listesi (öneri `ILK-DILIM.md` dosyasında). *Karara bağlandı: bkz. 17.*
3. **Hedef kitle etiketleri.** Kas simülatöründeki `kitle` alanı (`tip`, `dis`, `fzt`) burada da kullanılacak mı, başka kitle eklenecek mi. *Karara bağlandı: bkz. 18.*
4. **TA2 terimi ile yerleşik kullanım ayrıştığında.** Hangisi öne çıkacak? Örnek: TA2'de kemiğin adı Os femoris'tir (1360); Femur ise TA2'de uyluk bölgesinin Latince adıdır (160). *Karara bağlandı: bkz. 19.*

İlk dilim kurulurken çıkan, sahibinin kararını bekleyenler:

5. **Adların onayı.** 172 kaydın Türkçe adı ve 88 yapının kurulmuş Latince ve İngilizce adı taslaktır. Hepsi tek tabloda: `belgeler/AD-ONAY-TABLOSU.md`. Onaylanan kayıtlarda `dogrulandi` bayrağını sahibi çevirir (ya da onay listesini verir, bayrak onun adına çevrilir).
6. **TA2'de olmayan eş anlamlılar.** On iki kayda, TA2'nin o satırında bulunmayan yerleşik adlar arama için eş anlamlı olarak eklendi: Latince Femur ve Talus; İngilizce Upper jaw, Lower jaw, Cheekbone, Tailbone, Breastbone, Shoulder blade, Collarbone, Kneecap, Shin bone, Heel bone. Hangileri olduğu kayıtların `not` alanında yazar. Kalsınlar mı?
7. **`grup` türü.** Üst başlıkların grup kaydı olarak tutulması ve aramada çıkması (25. karar) kalıcı olsun mu?
8. **Sternum.** Tek ağ olarak kalsın mı, yoksa manubrium, corpus ve processus xiphoideus ayrı seçilebilsin mi? Kaynak modelde üç ayrı nesnedir.
9. **Onaylanmamış ağların çizimi.** Yayın görünümünde gri bağlam olarak çizilmeleri (28. karar) uygun mu, yoksa onaylanana kadar hiç çizilmesinler mi?
10. **Varsayılan terim dili.** İlk açılışta Latince mi (27. karar), Türkçe mi?
11. **Yayın kopyası.** Taslakların yayınlanan veri dosyasından çıkarılması (29. karar) ve model dosyasındaki ağ adlarının olduğu gibi kalması uygun mu?
12. **Sayfadaki lisans metni.** "Kaynaklar ve lisans" sayfasında kendi içeriğimiz için 11. karardaki kısa metin kullanıldı. `LISANSLAR.md` 1. bölümdeki daha uzun paragraf (başka uygulamada, kitapta, soru bankasında ya da yapay zekâ eğitim verisinde kullanım yasağını da sayar) sayfaya da yazılsın mı? İngilizce arayüzdeki lisans metni çeviridir; gözden geçirilmelidir.
13. **FIPAT'a bildirim.** TA2 belgesinin lisans notuna göre tek tek terimler kamu malıdır; yayının bütünü CC BY-ND 4.0'dır; çeviri yayımlama yetkisi IFAA üyesi derneklere verilmiştir; türev sayılabilecek çalışmaların yazarlarından FIPAT başkanına yazıp izin istemeleri beklenir. Ön sözde ayrıca başka dillerdeki karşılık listelerinin İngilizce değil Latince terimlere dayanması gerektiği yazar. Depodaki terim tablosu (114 satır) ve Türkçe karşılıklar için FIPAT'a yazılıp yazılmayacağı sahibinin kararıdır.
14. **Kart metinleri.** On dört kemiğin kart metni (17. karar) henüz yazılmadı. Kural gereği her bilgiye kaynak ve sayfa yazılacağı için, 16. karardaki kitapların ilgili sayfalarına (ya da sahibinin kendi notlarına) ihtiyaç vardır.
15. **Tip denetimi aracı.** Kod JSDoc ve `// @ts-check` ile yazıldı; düzenleyicide denetlenir. Komut satırından toplu denetim için TypeScript'in geliştirme aracı olarak eklenmesi (indirme gerektirir, yayına girmez) istenir mi?
