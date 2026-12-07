# Lisanslar ve atıflar

Anatomia Turcica, lisansları farklı parçalardan oluşan bir derlemedir. Platformun kendi içeriği korunur, kodu CC BY-SA 4.0 ile paylaşılır; üçüncü taraf kaynaklardan türetilen dosyalar o kaynakların lisansını taşır. Bu dosya her parçanın lisansını ve istenen atfı tutar. Depoya yeni bir kaynak girmeden önce buraya yazılır.

**Durum (7 Aralık 2026):** Depoya giren üçüncü taraf kaynakları: Z-Anatomy'den türetilen iskelet, eklem, kas, dolaşım, lenf, sinir, beyin, solunum, sindirim, ürogenital, endokrin ve duyu organları modelleri ile ticari olmayan lisanslı iki ayrı model dosyası, böbrek ve iç kulak (3. bölüm; beyin modeli ve ticari olmayan iki dosya Z-Anatomy'nin başka kaynaklardan uyarladığı parçaları taşır); Z-Anatomy'nin modelinden ve TA2 tablosundan türetilen yapı dosyası, yapı tabloları, eşleme tabloları, kural dosyaları ve terim tabloları ile FIPAT'ın TA2 belgesinden okunarak geçirilen terim tablosu ve dizgi tablosu (4. bölüm); three.js (5. bölüm). İskeletten sonraki bütün modeller iskeletle aynı Z-Anatomy sürümünden türetildi; bu adımlarda depoya yeni bir indirme girmedi. Dolaşım ve lenf terimleri TA2'nin Part 4, sinir sistemi terimleri Part 5 belgesinden okundu; iç organ terimleri Part 3'ten (gırtlak ve burun kıkırdakları ile gırtlağın eklemleri Part 2'den, endokrin bezler Part 4'ten), duyu organı terimleri Part 5'ten okundu (aşağıda, 4. bölüm). İndirilen sürümler ve dosya özetleri `veri-hatti/KAYNAK-SURUM.md` dosyasındadır. Öbür satırlar planlanan kaynaklar içindir; her biri kullanıldığı anda "Değişiklikler" notuyla güncellenir.

## 1. Kendi içeriğimiz ve kodumuz

© 2026 Mert Ocak.

**İçerik: tüm hakları saklıdır.** Kart metinleri, Türkçe adlar, quiz içeriği, görseller, içerik veri dosyaları ve belgeler yazılı izin olmadan çoğaltılamaz, yeniden yayımlanamaz; başka bir uygulamada, kitapta, soru bankasında ya da yapay zekâ eğitim verisinde kullanılamaz. Platform kişisel çalışma için ücretsiz kullanılabilir.

**Kod: CC BY-SA 4.0.** Sayfanın kodu (HTML, CSS, JavaScript ve içindeki arayüz metinleri), veri şemaları, sınamalar ve veri hattı betikleri [Creative Commons Atıf-AynıLisanslaPaylaş 4.0 Uluslararası](https://creativecommons.org/licenses/by-sa/4.0/) lisansıyla paylaşılır. Kaynak gösterilerek kullanılabilir ve değiştirilebilir; değiştirilmiş hâli aynı lisansla paylaşılır. İstenen atıf: "Anatomia Turcica, Mert Ocak, CC BY-SA 4.0" ve bu depoya bağlantı. Kodun lisansı içeriği kapsamaz; korumalı içerik kod dosyalarına yazılmaz, veri dosyalarında durur.

Bu bölüm, aşağıda lisansı ayrıca belirtilen üçüncü taraf kaynaklı dosyaları kapsamaz.

## 2. Hangi dosya hangi lisansla

Lisans sınırı dosya sınırıdır: CC BY-SA lisanslı veri ya da kod ile korumalı içeriğimiz aynı dosyada karıştırılmaz.

| Dosyalar | Lisans |
|---|---|
| `site/modeller/`: Z-Anatomy'den türetilen modeller ve bunlardan üretilen görüntüler (adı `-nc` ile biten dosyalar dışında; aşağıda) | CC BY-SA 4.0 |
| `site/modeller/beyin-hafif.glb` ve `beyin-ayrintili.glb`: beyin korteksi ("Brain for Blender", CC BY-SA 3.0) ve beyaz cevher parçaları, Z-Anatomy'den | Z-Anatomy'nin lisansıyla (CC BY-SA 4.0) paylaşılır; beyaz cevher parçalarının özgün kaynağı ve lisansı belirsizdir, sahibinin kararıyla alındı (`belgeler/KARARLAR.md`, 52 ve 55. kararlar; 3. bölüm) |
| `site/modeller/bobrek-nc-hafif.glb` ve `bobrek-nc-ayrintili.glb`: böbrek (Ren, Pelvis renalis), Z-Anatomy'den; Z-Anatomy'ye göre Lissie Cowley'nin "Kidney" modelinden uyarlanmıştır | **Yalnız ticari olmayan kullanım.** Kaynağın lisansı CC BY-NC 4.0; Z-Anatomy ve Cowley atıflarıyla paylaşılır (3. bölüm; `belgeler/KARARLAR.md`, 54. karar) |
| `site/modeller/ic-kulak-nc-hafif.glb` ve `ic-kulak-nc-ayrintili.glb`: iç kulak (Vestibulum, Cochlea), Z-Anatomy'den; Z-Anatomy'ye göre University of Dundee School of Medicine'in "Anatomy of the Inner Ear" modelinden uyarlanmıştır | **Yalnız ticari olmayan kullanım.** CC BY-NC-SA 4.0; Z-Anatomy ve Dundee atıflarıyla paylaşılır (3. bölüm; 54. karar) |
| `site/veri/yapilar.json`: yapıların temel bilgisi (kimlik, TA2 kimliği, tür, sistem, bölge, taraf, model eşlemesi) ile Latince ve İngilizce TA2 adları; Z-Anatomy'nin TA2 tablosundan türetilir | CC BY-SA 4.0 |
| `site/veri/yapisma.json`: kas yapışma alanlarının listesi (alanın ağ adı, bağlı olduğu kas ya da bağ, origo ya da insersiyo, taraf, üzerinde durduğu kemik); Z-Anatomy'nin "2: Muscular insertions" koleksiyonundan türetilir | CC BY-SA 4.0 |
| `site/veri/isaretler.json`: kemik işaretlerinin listesi (TA2 kimliği, Latince ve İngilizce ad, üzerinde durduğu kemik, kemiğin yüzeyindeki noktası ve normali); Z-Anatomy'nin iskelet etiketlerinden ve TA2 tablosundan türetilir | CC BY-SA 4.0 |
| `veri-hatti/` altında, Z-Anatomy'nin modelinden ve TA2 tablosundan türetilen tablolar: eşleme tabloları (`veri-hatti/esleme/`), yapı tabloları (`veri-hatti/yapilar/`), bu tabloları üreten kural dosyaları (`veri-hatti/kurallar/`; Z-Anatomy'nin nesne adlarını ve TA2 kimliklerini içerir), `veri-hatti/terimler/ta2-zanatomy.csv` ve `veri-hatti/terimler/ta2-duzeltme.csv` | CC BY-SA 4.0 |
| `veri-hatti/terimler/ta2-fipat.csv`: FIPAT'ın TA2 belgesinden okunarak geçirilen terimler; `veri-hatti/terimler/ta2-dizgi.csv`: bu belgedeki dizgi hataları ve yayında kullanılan biçim | Tek tek terimler kamu malıdır; atıf 4. bölümdedir |
| `site/kitaplik/`: three.js | MIT |
| Kodumuz: `site/index.html`, `site/css/`, `site/js/`, `sema/`, `sinama/`, `tipler/`, `veri-hatti/` içindeki betikler, `package.json` ve yapılandırma dosyaları | CC BY-SA 4.0 (1. bölüm) |
| İçeriğimiz: `site/veri/adlar.json` (Türkçe adlar, kalıpla kurulmuş adlar), `site/veri/kartlar.json` (kart metinleri), quiz içeriği, `site/gorsel/`, `belgeler/` ile `veri-hatti/` altındaki belgeler (`.md`) ve kökteki belgeler | © Tüm hakları saklıdır |

## 3. 3B modeller

- **Z-Anatomy**: Gauthier Kervyn ve ark. Kaynak depolar: [The-blend](https://github.com/Z-Anatomy/The-blend) (Blender şablonu) ve [Models-of-human-anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy). Lisans: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). İstenen atıf: "Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0".
- **BodyParts3D**: © The Database Center for Life Science. Z-Anatomy modelleri BodyParts3D'den türetilmiştir. Z-Anatomy'nin istediği atıf: "BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan". Not: DBCLS, veri tabanının kendi lisansını 27 Şubat 2025'te [CC BY 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) olarak güncellemiştir.

**Yükümlülük:** Bu modellerden türetilen her dosya (seçilmiş, sadeleştirilmiş, sıkıştırılmış ya da yeniden adlandırılmış ağlar ile bunlardan üretilen kesit ve etiket görüntüleri) CC BY-SA 4.0 ile paylaşılır ve yukarıdaki atıflar korunur. Yapılan değişiklikler bu dosyada belirtilir.

**Kullanılan sürüm:** `Models-of-human-anatomy` deposundaki `Z-Anatomy.zip` (Blender şablonu), işleme `d999282f4d96cc2a478b985a2ce0689c022ac9da` (5 Aralık 2026). İndirme tarihi 6 Aralık 2026.

**Değişiklikler (bütün modeller: `site/modeller/` altında `iskelet-`, `eklem-`, `kas-`, `yapisma-`, `dolasim-`, `lenf-`, `sinir-`, `beyin-`, `solunum-`, `sindirim-`, `urogenital-`, `endokrin-`, `duyu-`, `bobrek-nc-` ve `ic-kulak-nc-` ile başlayan hafif ve ayrıntılı dosyalar):**

- İskelet modeli için kemikler, kaburga kıkırdakları ve dişler; eklem modeli için eklem kapsülleri, bağlar, zarlar, eklem diskleri, menisküsler, eklem dudakları ve corpus adiposum infrapatellare; kas modeli için kaslar, tendonlar, fasyalar, bursalar ve tendon kılıfları; dolaşım modeli için kalbin odacıkları, papiller kasları ve kapak yaprakçıkları, arterler ve venler; lenf modeli için lenf düğümleri ve lenfoid organlar (Thymus, Splen, Tonsilla palatina); sinir modeli için beyin sapı, beyincik, omurilik, beynin iç yapıları ve boşlukları, beyin ve omurilik zarları ile sinirler; beyin modeli için kaynakta ayrı malzemeyle ayırt edilen beyin parçaları (beyin korteksi, beyaz cevher yolları, komissürler, beyin sapı ve omuriliğin bazı parçaları); solunum modeli için burun ve gırtlak kıkırdakları, gırtlağın eklemi, bağları ve zarları, burun boşluğunun mukozası, epiglottis, soluk borusu, bronş ağacı (ana, lob ve segment bronşları), akciğer lobları ve plevra; sindirim modeli için dil, diş eti, yumuşak damak, tükürük bezleri ve kanalları, yutağın bölümleri, yemek borusu, mide, ince ve kalın bağırsağın modellenmiş bölümleri, karaciğer ve segmentleri, safra kesesi ve safra yolu, pankreas ve kanalları, periton yapıları (omentumlar, mezokolon, mezoappendiks); ürogenital model için üreter, mesane, üretra ve erkek genital organları; endokrin model için hipofizin iki lobu, epifiz, tiroid, paratiroidler ve böbreküstü bezleri; duyu organları modeli için göz küresinin katmanları ve içerikleri, gözyaşı aygıtı, göz küresinin asıcı bağı, kulak zarı ve östaki borusu; ayrı dosyalarda böbrek (`bobrek-nc`) ve iç kulak (`ic-kulak-nc`) seçildi. Öbür yapılar bu sürüme alınmadı (örneğin sinüs ve etmoid hücre hacimleri ile göz küresinin ön ve arka segmentini gösteren iki bölge hacmi; ikincileri içlerindeki yapılarla aynı yeri kaplar). Seçim tabloları: `veri-hatti/esleme/` altında her model için bir tablo.
- Nesneler yeniden adlandırıldı: her yapıya Latince temelli bir kimlik verildi, sağ ve sol `_sag` ve `_sol` ekleriyle ayrıldı.
- Kaynaktaki değiştiriciler (yüzey yumuşatma, ayna, mantıksal kesme) ağlara uygulandı; nesne dönüşümleri ağın içine işlendi.
- Orta hatta iki yarım olarak modellenmiş birkaç yapı tek yapı olarak birleştirildi.
- Omurlar arası disklerin seviye seviye modellenmiş çekirdekleri (nucleus pulposus) tek yapı olarak birleştirildi.
- Kaynakta sağ ve sol adı ters verilmiş bir bağın (Ligamentum temporomandibulare laterale) adları, konumuna göre düzeltildi.
- Kaynakta eğri olarak çizilmiş damarlar, sinirler ve bronşlar ağa çevrildi; eğrilerin çözünürlüğü (boyunca ve kesitte) düşürüldü.
- Beyin korteksi kaynakta Destrieux atlasının bölgelerine ayrılmıştır. TA2'de birebir terimi olan bölgeler o terimle alındı; terimi olmayanlar içinde durdukları en küçük TA2 yapısında birleştirildi (örneğin Gyrus cinguli'nin dört bölümü). TA2'de karşılığı bulunamayan iki bölge bu sürüme alınmadı.
- Kaynakta sağ ve sol adıyla iki ayrı yapı olarak verilen damarlar ve timus lobları (örneğin Arteria carotis communis, Lobus thymi), TA2'deki tek terimin iki yanı olarak alındı.
- Arteria media cerebri'nin TA2'de ayrı terimi olmayan bölümleri ve dalları, TA2'deki kayıtlarında birleştirildi.
- Kaynakta başka bir başlığın altına konmuş parçalar TA2'deki yerine bağlandı: bir kapak yaprakçığı (Cuspis posterior valvae atrioventricularis sinistrae), Uvula palatina, tükürük bezlerinin kanalları ve Glandula parotidea accessoria, Appendix vermiformis, Pelvis renalis ve Pleura.
- Kaynakta iskelet ve eklem koleksiyonlarında duran burun ve gırtlak kıkırdakları ile gırtlağın eklemi, bağları ve zarları solunum modeline alındı ve TA2'deki yerlerine (Nasus, Larynx) bağlandı.
- Malzemeler kaldırıldı; doku türü (kemik, kıkırdak, diş, bağ, eklem kapsülü, kas, tendon, fasya, bursa, arter, ven, lenf düğümü, sinir, beyin dokusu, organ, bez, mukoza ve benzerleri) köşe rengi olarak yazıldı. Kaynakta başka bir dokunun malzemesini taşıyan nesneler kendi dokusunun rengini aldı: bir sinir (Nervus hypoglossus) sinir, hipofizin iki lobu ve epifiz bez, zonula lifleri bağ rengini.
- Sağ ve sol eş ağlar tek ağ olarak saklandı; sol taraf aynalanarak çizilir.
- Ağlar gltfpack ile sıkıştırıldı (meshopt, 16 bit konum). Hafif modellerde üçgen sayısı ayrıca azaltıldı: iskelette, eklemlerde, lenf, ürogenital ve endokrin modellerinde ve ticari olmayan lisanslı iki dosyada yaklaşık yarıya; kaslarda, damarlarda, sinirlerde, beyin, solunum, sindirim ve duyu organları modellerinde yaklaşık dörtte bire. Solunum, sindirim ve duyu organları modellerinin ayrıntılı düzeyinde de üçgenlerin yarısı kaldı. Sinir ve beyin modellerinde komşu parçaların ortak kenarları sadeleştirmede yerinde tutuldu.
- Yapışma modeli (`yapisma-hafif.glb`, `yapisma-ayrintili.glb`) için "2: Muscular insertions" koleksiyonundaki kas yapışma alanları seçildi (`belgeler/KARARLAR.md`, 154-157). Alanların kalınlık ve yüzey yumuşatma değiştiricileri uygulanmadı (yalnız yumuşatılmış kıkırdakların üzerindeki alanlarda yumuşatma uygulandı); alanlar kemik yüzeyinden 0,6 mm dışarı kaydırıldı ve yüzleri kemiğinkiyle aynı yöne çevrildi. Kaynakta yan soneki ters verilmiş alanlar konumlarına göre adlandırıldı; kaynakta yalnız bir yanı bulunan 23 alanın öbür yanı, sağ alanın orta düzleme göre aynasıyla eklendi. Kaynakta kemiği, bağlı olduğu kas ya da bölümü kuşkulu görünen alanlar ile karşılığı olan kaydı bulunmayanlar bu sürüme alınmadı; liste ve gerekçeler `veri-hatti/esleme/yapisma-esleme.csv` dosyasındadır.
- Etiketler, yazı nesneleri ve öbür sistemler bu dosyalarda yoktur. Eğriler yalnız dolaşım, sinir ve solunum modellerinde, ağa çevrilmiş olarak bulunur.

Aşağıdaki tabloda sayılan, başka kaynaklardan uyarlanmış parçalardan beyin korteksi ve beyaz cevher parçaları beyin modelindedir (`beyin-hafif.glb`, `beyin-ayrintili.glb`; `belgeler/KARARLAR.md`, 52, 55 ve 119. kararlar). Kraniyal sinirlerin bir bölümü, Z-Anatomy'ye göre, Dundee'nin modelinden uyarlanmıştır; Z-Anatomy hangi nesneler olduğunu yazmadığı için bu atıf sinir modelinin atıflarıyla birlikte verilir (`sinir-hafif.glb`, `sinir-ayrintili.glb`). İç kulak (Vestibulum, Cochlea) ve böbrek (Ren, Pelvis renalis) parçaları ticari olmayan lisanslı ayrı dosyalardadır: `ic-kulak-nc-hafif.glb` ve `ic-kulak-nc-ayrintili.glb`, `bobrek-nc-hafif.glb` ve `bobrek-nc-ayrintili.glb` (`belgeler/KARARLAR.md`, 54. karar). Bu dosyalar yalnız ticari olmayan kullanıma açıktır; "Kaynaklar ve lisans" sayfası bunu atıflarıyla birlikte söyler. Z-Anatomy, böbreği Cowley'nin modelinden mi uyarladığını, yoksa onu yalnız başvuru olarak mı kullandığını yazmaz ("used as reference/included and adapted"); böbrek bu yüzden ticari olmayan şartla tutulur (açık karar 37).

Z-Anatomy'nin başka kaynaklardan uyarladığı parçalar vardır. Bunlar kullanılmadan önce tek tek denetlenir:

| Parça | Kaynak | Lisans | Not |
|---|---|---|---|
| Beyin korteksi ("Brainder") | "Brain for Blender", Anderson M. Winkler ([brainder.org](https://brainder.org/brain-for-blender)) | CC BY-SA 3.0 | Z-Anatomy belgelerinde lisans yazmaz; ad ve korteks nesnelerinin Destrieux adları bu kaynağı gösterir. Uyarlamaları CC BY-SA 4.0 ile paylaşılabilir. Atıf: "Brain for Blender, Anderson M. Winkler, brainder.org, CC BY-SA 3.0". Z-Anatomy'nin istediği atıf: "Brainder" and "White matter" from the University of Washington. Beyin modelinde kullanıldı |
| Beyaz cevher ("White matter") | Z-Anatomy'ye göre University of Washington; kaynağı bulunamadı | Belirtilmemiş | Sahibinin kararıyla alındı (`belgeler/KARARLAR.md`, 52 ve 55. kararlar); beyin modelinde, ayrı dosyada tutulur, bir itirazda çıkarılır ya da değiştirilir. Atıf korteksle aynıdır |
| Kraniyal sinirler ve foramenler | University of Dundee, CAHID | CC BY 4.0 | Z-Anatomy'nin istediği atıf: "Cranial Nerves and Foramina - by University of Dundee, CAHID - CC-BY 4.0". Hangi nesneler olduğu kaynakta yazmaz; atıf sinir modeliyle birlikte verilir |
| İç kulak | University of Dundee School of Medicine | CC BY-NC-SA 4.0 | Yalnız ticari olmayan kullanım. Z-Anatomy'nin istediği atıf: "Anatomy of the Inner Ear - by University of Dundee School of Medicine - CC-BY-NC-SA 4.0". `ic-kulak-nc` dosyalarında kullanıldı |
| Böbrek | Lissie Cowley | CC BY-NC 4.0 | Yalnız ticari olmayan kullanım. Z-Anatomy'nin istediği atıf: "Kidney - by Lissie Cowley - CC-BY-NC 4.0". `bobrek-nc` dosyalarında kullanıldı |

Z-Anatomy'deki yapı tanımları Wikipedia'dan (CC BY-SA 3.0) alınmıştır. Bu tanımlar kullanılmaz; kart metinleri özgün yazılır.

**Z-Anatomy'nin lisans belgesi.** Z-Anatomy'nin güncel lisans belgesi ("Z-LICENSE"; bağlantısı proje deposundaki sorun kayıtlarında verilir) BodyParts3D için CC BY 4.0 yazar. Aynı belge, modeli okumak için yapılan bir uygulamanın değiştirilmiş modelle birlikte kodunu da paylaşmasını ister. Bu yüzden bu deponun kodu da CC BY-SA 4.0 ile paylaşılır (1. bölüm; `belgeler/KARARLAR.md`, 56. karar).

## 4. Terimler

- **Terminologia Anatomica, 2. baskı (TA2)**: FIPAT. Latince ve İngilizce adların yazımında esas alınan belgedir. Yayının bütünü CC BY-ND 4.0 lisanslıdır; tek tek terimler kamu malıdır. Atıf: FIPAT. Terminologia Anatomica. 2nd ed. FIPAT.library.dal.ca. Federative International Programme for Anatomical Terminology, 2019.
- **Z-Anatomy TA2 tablosu** (`TA2.csv`): CC BY-SA 4.0. Latince ve İngilizce adlar ile TA2 kimlikleri bu tablodan alınır (`belgeler/KARARLAR.md`, 36. karar). Her ad yayına girmeden önce FIPAT'ın belgesiyle karşılaştırılır; iki kaynak ayrıştığında FIPAT'taki yazım geçerlidir (46. karar). Bu tablodan türetilen dosyalar CC BY-SA 4.0 ile paylaşılır ve korumalı içeriğimizle aynı dosyada bulunmaz.

**Depodaki durum:**

- `veri-hatti/yapilar/` ve `veri-hatti/esleme/`: Her sistemin (iskelet, eklem, kas, dolaşım, lenf, sinir, solunum, sindirim, ürogenital, endokrin, duyu organları) yapı tablosu ile her model dosyasının, Z-Anatomy nesne adlarını yapı kimliklerine bağlayan eşleme tablosu (sinir sisteminin iki model dosyası vardır: sinir ve beyin; ürogenital sistem ve duyu organları ticari olmayan lisanslı birer dosya daha kullanır: bobrek-nc ve ic-kulak-nc). İskelet dışındaki tablolar `veri-hatti/kurallar/` altındaki kural dosyalarından betikle üretilir. Z-Anatomy'nin nesne adlarından ve tablosundaki TA2 kimliklerinden türetildikleri için hepsi CC BY-SA 4.0 ile paylaşılır.
- `veri-hatti/terimler/ta2-zanatomy.csv`: Yapı tablolarında geçen TA2 kimliklerinin Z-Anatomy tablosundaki Latince ve İngilizce adları, yazımı değiştirilmeden. CC BY-SA 4.0.
- `veri-hatti/terimler/ta2-fipat.csv`: FIPAT'ın belgesinden okunan satırlar (kimlik, Latince terim, Latince eş anlamlı, İngilizce karşılık, farklıysa ABD yazımı, İngilizce eş anlamlı, öbür ilgili terimler, bölüm, sayfa). FIPAT'ın PDF'leri kopyalamaya karşı korumalı olduğu için terimler satırların görüntüsünden okunarak yazıldı; koruma kaldırılmadı, belgeden araçla metin çıkarılmadı. Kaslardan başlayarak her satırı iki ayrı okuyucu birbirinden bağımsız okur ve iki okuma karşılaştırılır (`belgeler/KARARLAR.md`, 69. karar; yönerge `veri-hatti/terimler/OKUMA-YONERGESI.md`). Kaynak: iskelet, eklem, kas ve kemik işaretleri için TA2 Part 2 (sürüm 2.07), `fipat.library.dal.ca` üzerinden indirilen belge; dolaşım ve lenf için Part 4'ün, sinir sistemi için Part 5'in sahibinin dosyalarından alınan 2.06 sürümü, Errata belgesinin (sürüm 2.07) okunan terimlerdeki düzeltmeleriyle; Tonsilla palatina ve iç organlar için Part 3 (sürüm 2.07); iç organlardan gırtlak ve burun kıkırdakları ile gırtlağın eklemleri için Part 2 (sürüm 2.07), endokrin bezler için Part 4'ün 2.06 sürümü; duyu organları için Part 5'in 2.06 sürümü. Lenfteki bir başlık satırı (5150), iç organlarda bir satır (2774, Stoma) ve duyu organlarında bir satır (6765, Corpus ciliare) sonradan gerekti ve tek okuyucuyla okundu. Sürümler, Errata düzeltmelerinin listesi ve dosya özetleri `veri-hatti/KAYNAK-SURUM.md` içindedir.
- `veri-hatti/terimler/ta2-dizgi.csv`: FIPAT belgesinin kendi dizgi hataları; belgede basılan biçim ile yayında kullanılan biçim yan yana durur (70. karar).
- `veri-hatti/terimler/ta2-duzeltme.csv`: İki kaynak arasındaki farklar. Z-Anatomy'nin yazımını içerdiği için CC BY-SA 4.0 ile paylaşılır.
- `site/veri/yapilar.json`: Yapı tablolarından ve terim tablolarından üretilir. FIPAT belgesiyle karşılaştırılmış adlar FIPAT'taki yazımla yer alır; henüz karşılaştırılmamış adlar Z-Anatomy'nin tablosundaki yazımla durur, sayfada yalnız taslak görünümünde (`?taslak=1`) gösterilir ve yayın kopyasına girmez. CC BY-SA 4.0; dosyanın içinde Z-Anatomy'ye atıf yazar.
- `site/veri/yapisma.json`: Kas yapışma alanlarının listesi; `veri-hatti/esleme/yapisma-esleme.csv` tablosundan üretilir. Tablo, Z-Anatomy'nin "2: Muscular insertions" koleksiyonundaki nesne adlarını kayıtlara bağlar (kurallar: `veri-hatti/kurallar/yapisma.json`). Origo ya da insersiyo bilgisi kaynaktaki nesne adından gelir; kaynakta kendisiyle çelişen ya da standart tanımla uyuşmayan alanlarda türü sahibinin onayına kadar "onay bekliyor" olarak durur. CC BY-SA 4.0; dosyanın içinde Z-Anatomy'ye atıf yazar.
- `site/veri/isaretler.json`: Kemik işaretlerinin listesi; `veri-hatti/esleme/isaret-esleme.csv` tablosundan ve terim tablolarından üretilir (`belgeler/KARARLAR.md`, 163-166). Tablo, Z-Anatomy'nin iskelet koleksiyonundaki etiketleri (metin nesneleri ve işaret çizgileri) TA2 kimliklerine ve kemiklerin kayıtlarına bağlar (kurallar: `veri-hatti/kurallar/isaret.json`). Değişiklikler:
  - Her işaretin noktası, çizginin işaret eden ucuna (o uç uzaksa etiketin ucuna) en yakın kemik yüzeyi noktasıdır.
  - Kaynakta sol etiketlerin konumu kullanılamadığı için sol nokta, sağdaki noktanın orta düzleme göre aynasına sol kemiğin yüzeyinde en yakın noktadır.
  - Konumu kemiğin yüzeyinden 5 mm'den uzak kalan etiketler alınmadı; liste ve gerekçeler tablodadır.

  Adlar `yapilar.json` dosyasındaki kurallarla yazılır. CC BY-SA 4.0; dosyanın içinde Z-Anatomy'ye atıf yazar.
- `site/veri/adlar.json`: Türkçe adlar ile TA2'de tekil terimi olmayan yapıların TA2'deki kalıba göre kurulmuş Latince ve İngilizce adları. Kendi içeriğimizdir.
- TA2 belgesinin lisans notu ayrıca şunu söyler: çeviri yayımlama yetkisi IFAA üyesi derneklere verilmiştir; türev sayılabilecek çalışmaların yazarları FIPAT başkanına yazıp izin ister. Bunun bu proje için gerekip gerekmediği açık karardır (`belgeler/KARARLAR.md`, açık karar 13).

**Terim sayıları** (her yapı tablosundaki TA2 kimlikleri; dosya özetleri ve sürümler `veri-hatti/KAYNAK-SURUM.md` dosyasındadır):

| Sistem | TA2 terimi | FIPAT tablosunda | Z-Anatomy yazımından farklı | Belgenin dizgi hatası |
|---|---|---|---|---|
| İskelet | 87 | 87 | 4 terimde 7 satır | yok |
| Eklemler | 229 | 229 | 6 terimde 8 satır | 1 satır |
| Kaslar | 444 | 444 | 29 terimde 32 satır | 7 satır |
| Dolaşım | 422 | 422 | 44 terimde 45 satır | 2 satır |
| Lenf | 148 | 148 | 26 terimde 27 satır | 2 satır |
| Sinir sistemi (sinir ve beyin modelleri) | 350 | 350 | 18 terimde 30 satır | 1 satır |
| Solunum | 65 | 65 | 23 terimde 44 satır | yok |
| Sindirim | 56 | 56 | 9 terimde 17 satır | yok |
| Ürogenital (ürogenital ve bobrek-nc modelleri) | 20 | 20 | yok | yok |
| Endokrin | 10 | 10 | yok | yok |
| Duyu organları (duyu ve ic-kulak-nc modelleri) | 28 | 28 | yok | yok |

## 5. Yazılım ve yazı tipleri

- **three.js 0.187.0**: MIT, Copyright © 2010-2026 three.js authors. Depoda `site/kitaplik/three/` altında, lisans metniyle (`LICENSE`) birlikte tutulur. Alınan dosyalar: `build/three.module.js`, `build/three.core.js`, `examples/jsm/controls/OrbitControls.js`, `examples/jsm/loaders/GLTFLoader.js`, `examples/jsm/utils/BufferGeometryUtils.js`, `examples/jsm/utils/SkeletonUtils.js`, `examples/jsm/libs/meshopt_decoder.module.js`. Dosyalar değiştirilmedi; kaynak paket ve özeti `site/kitaplik/three/SURUM.txt` içindedir.
- **meshoptimizer** (`meshopt_decoder.module.js`, three.js paketiyle gelir): MIT, Copyright (C) 2016-2026, by Arseny Kapoulkine.
- **Geliştirme araçları (depoya ve yayına girmez):** gltfpack 1.3.0 (MIT, Arseny Kapoulkine; model sıkıştırma), TypeScript 6.0.3 (Apache-2.0, Microsoft; tip denetimi) ve `@types/node` 22.20.7 (MIT, DefinitelyTyped; Node.js tip tanımları) `package.json` ile kurulur. Blender 4.4.0 (GPL): model hattı sahibinin bilgisayarındaki kurulu Blender ile çalışır.
- **Yazı tipleri**: Depoda tutulur; SIL Open Font License 1.1 lisanslı aileler seçilir ve lisans metinleri yanlarına konur. Şu an depoda yazı tipi dosyası yoktur; sayfa cihazın kendi yazı tiplerini kullanır.

## 6. İleride eklenecek kaynaklar

Görüntüleme veri setleri (BT, MR, gerçek kesitler) ve başka modeller eklenmeden önce şunlar buraya yazılır: kaynak, lisans, yeniden dağıtıma izin verip vermediği, istenen atıf ve yapılan değişiklikler. Yeniden dağıtıma izin vermeyen veri depoya alınmaz.
