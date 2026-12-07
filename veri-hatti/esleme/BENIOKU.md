# Eşleme tabloları

Bu klasördeki tablolar, Z-Anatomy modelindeki nesneleri Anatomia Turcica'nın yapı kimliklerine bağlar. Z-Anatomy'nin nesne adlarını ve TA2 tablosundaki kimlikleri içerdikleri için **CC BY-SA 4.0** ile paylaşılır; depodaki öbür dosyalardan (kendi içeriğimizden) ayrı tutulur.

Atıf: "Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0" ve "BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan". Ayrıntı depo kökündeki `LISANSLAR.md` dosyasındadır.

Her model dosyasının bir tablosu vardır ve tablonun adı model adıyla başlar: `iskelet-esleme.csv`, `site/modeller/iskelet-hafif.glb` ve `iskelet-ayrintili.glb` dosyalarının tablosudur.

| Tablo | Model | Nasıl oluşur |
|---|---|---|
| `iskelet-esleme.csv` | iskelet | İlk dilimde kuruldu; elle düzenlenir |
| `eklem-esleme.csv` | eklem | `node veri-hatti/sistem-tablosu.mjs eklem` (kurallar: `veri-hatti/kurallar/eklem.json`) |
| `kas-esleme.csv` | kas | `node veri-hatti/sistem-tablosu.mjs kas` (kurallar: `veri-hatti/kurallar/kas.json`) |
| `dolasim-esleme.csv` | dolasim | `node veri-hatti/sistem-tablosu.mjs dolasim` (kurallar: `veri-hatti/kurallar/dolasim.json`) |
| `lenf-esleme.csv` | lenf | `node veri-hatti/sistem-tablosu.mjs lenf` (kurallar: `veri-hatti/kurallar/lenf.json`) |
| `sinir-esleme.csv`, `beyin-esleme.csv` | sinir, beyin | `node veri-hatti/sistem-tablosu.mjs sinir` (kurallar: `veri-hatti/kurallar/sinir.json`). Sinir sisteminin iki model dosyası vardır; beyin parçaları kendi dosyasındadır (`belgeler/KARARLAR.md`, 119. karar). Dışarıda bırakılan nesneler, beyin malzemeli olanlar dahil, `sinir-esleme.csv` içindedir |

Betikle üretilen tablolar elle düzeltilmez: değişiklik kural dosyasında yapılır ve tablo yeniden üretilir (`belgeler/VERI-HATTI.md`, terim hattı 1. adım).

## Sütunlar

| Sütun | İçerik |
|---|---|
| `z_anatomy_adi` | Z-Anatomy'deki nesnenin adı, taraf soneki (`.r`, `.l`) olmadan |
| `islem` | `al`: yapı olarak alınır. `birlestir`: aynı kimliği taşıyan birden çok nesne tek ağda toplanır; o kimliğin bütün satırları `birlestir` olur. `disarida`: bu modele alınmaz; gerekçe `not` sütunundadır |
| `yapi_id` | Yapının kimliği (`site/veri/yapilar.json` içindeki `id`) |
| `taraf` | `cift`: sağ ve sol ayrı ağ. `tek`: tek yapı; kaynakta iki yarım olarak modellenmişse iki yarım tek ağda birleşir |
| `z_anatomy_ta2` | Nesnenin bağlandığı TA2 kimliği: Z-Anatomy tablosunda nesnenin adıyla eşleşen kimlik ya da kural dosyasında `esle` ile verilen kimlik (gerekçesi kural dosyasında yazar; yapı olarak alınan satırda `not` sütununa da geçer). Kalıpla adlandırılan kayıtlarda boştur. Yapının kayıttaki TA2 kimliği yapı tablosunda (`veri-hatti/yapilar/`) yazar |
| `not` | Birleştirme, özel eşleme ya da dışarıda bırakma gerekçesi; kaynaktaki eksik yan sonekleri |

`veri-hatti/disa-aktar.py` modeli bu tabloya göre üretir; `npm run dogrula` tablodaki her yapının kaydı olduğunu denetler.

## kas-esleme.csv

344 satır: 334 `al`, 10 `disarida`; `birlestir` yoktur.

- **Orta hat yapıları.** Beş yapı kaynakta sağ ve sol iki yarım olarak modellenmiştir; kural dosyasında `tekYapi` listesindedir. Tabloda `taraf` `tek` yazar ve not "Orta hat yapısı: kaynaktaki iki yarım tek ağda birleştirildi" der: Epicranial aponeurosis (`galea_aponeurotica`), Orbicularis oris muscle (`orbicularis_oris`), External anal sphincter (`sphincter_externus_ani`), Superficial investing cervical fascia (`fascia_investiens_superficialis_colli`), Investing abdominal fascia (`fascia_investiens_abdominis`).
- **Kimlik kayması.** Üç tendon kılıfı teriminin numaraları Z-Anatomy tablosunda yer değiştirmiştir: extensor digitorum ile extensor indicis kılıfı tabloda 2581, FIPAT belgesinde 2580; extensor pollicis longus kılıfı tabloda 2580, belgede 2579; extensor digiti minimi manus kılıfı tabloda 2579, belgede 2581. Üç nesne de kural dosyasında `esle` ile belgedeki kimliğe bağlandı (`belgeler/KARARLAR.md`, 72. karar). Modele yalnız ilki girer; öbür ikisinin kaynakta ağı boştur.
- **Dışarıda bırakılanlar.**
  - Superior tarsus ve Inferior tarsus: göz kapağının yapısıdır; duyu organları modeline alınır.
  - Yedi tendon kılıfının kaynak modelde ağı boştur: Intertubercular tendon sheath ile flexor pollicis longus, flexor carpi radialis, extensor pollicis longus, extensor digiti minimi manus, extensor carpi ulnaris ve extensor hallucis longus kaslarının tendon kılıfları.
  - Tendon of extensor digitorum longus: Z-Anatomy tablosunda karşılığı yok; sahibine sorulacak.

## eklem-esleme.csv

231 satır: 200 `al`, 23 `birlestir`, 8 `disarida`.

- **Eklem kapsülleri.** TA2'de bu eklemlerin kapsülü için ayrı terim yoktur. Kapsül nesnesi (Articular capsule of hip joint gibi; 16 satır) kural dosyasında `esle` ile eklemin kendi TA2 terimine bağlanır ve eklem kaydının ağı olur. Not: "Eklem kapsülü. TA2'de bu eklemin kapsülü için ayrı terim yok; ağ eklemin kendi kaydına bağlandı".
- **Omurlar arası diskler.** TA2 diskleri seviye seviye adlandırmaz. Intervertebral disc C2-C3'ten L5-S1'e kadar 23 nesne kural dosyasındaki `kalip` kuralıyla kayıt olur (`discus_intervertebralis_c2_c3` gibi); `z_anatomy_ta2` boştur, adı `site/veri/adlar.json` içindeki `discus-intervertebralis` kalıbıyla kurulur. Kalıp sahibinin onayını bekler (`belgeler/KARARLAR.md`, açık karar 26).
- **`birlestir`.** 23 satırın hepsi Nucleus pulposus'tur: kaynakta seviye seviye ayrı nesnelerdir (Nucleus pulposus C2-C3 ... L5-S1), TA2'de tek terimdir (1686). Hepsi `nucleus_pulposus` kaydında, tek ağda toplanır.
- **Özel eşleme.** Sacrococcygeal symphysis nesnesinin adı tablodaki terimle aynı değildir; `esle` ile 1688'e (Junctura sacrococcygea) bağlandı.
- **Yan sonekleri.** İki satırda kaynakta bir yanın soneki eksiktir (Intra-articular ligament of head of rib, Ulnopisiform ligament); not bunu söyler. Lateral temporomandibular ligament'in yan sonekleri kaynakta ters verilmiştir; tabloda bir iz bırakmaz, dışa aktarım nesnelerin konumuna bakarak düzeltir.
- **Dışarıda bırakılanlar.**
  - Intertransverse ligaments ve Zona orbicularis: kaynak modelde ağı boş.
  - Triradiate cartilage: erişkinde kemikleşmiş büyüme kıkırdağıdır; erişkin iskeletinde gösterilmez (açık karar 23).
  - Menisküslerin dört tibia bağı (Anterior ve Posterior meniscotibial ligament; lateral ve medial menisküs): TA2'deki Ligamentum meniscotibiale laterale (1901) ve mediale (1902) terimleriyle aynı yapı oldukları kesin değil (açık karar 24).
  - Frenula capsulae: TA2'de karşılığı yok (açık karar 25).
- **Kapsam dışı.** Gırtlağın eklemleri ve bağları solunum sistemine bırakıldı; kulak kemikçiklerinin eklemlerinin kaynakta ağı yoktur. İkisi de kural dosyasında `disKokler` ile kapsam dışıdır ve bu tabloya hiç girmez.

## dolasim-esleme.csv

420 satır: 398 `al`, 19 `birlestir`, 3 `disarida`. Satırlar yan soneki olmadan yazıldığı için bir satır iki yanın nesnelerini birlikte sayabilir.

- **Eğriler.** Damarların çoğu kaynakta eğridir; dışa aktarımda ağa çevrilir (`belgeler/VERI-HATTI.md`, model hattı 5. adım).
- **Adında yan yazan nesneler.** Yedi damarın sağı ve solu kaynakta ayrı adlı iki nesnedir ("Right renal artery", "Left renal artery"); kural dosyasındaki `yanAdi` ile TA2'deki tek terimin iki yanı olur (`belgeler/KARARLAR.md`, 104. karar).
- **`birlestir`.** Arteria media cerebri'nin bölümleri ve dalları kapsandıkları TA2 kaydında toplanır (105. karar); Vena cava inferior ve Vena inferior ventriculi sinistri kaynakta ikişer nesnedir, tek ağda birleşir.
- **Dışarıda bırakılanlar.** Kaynakta adı olmayan iki satır (Arteria canalis pterygoidei ve Sinus coronarius altındaki eğriler) ve TA2'de ayrı terimi olmayan Artery of central sulcus (açık karar 28).

## lenf-esleme.csv

109 satır: 106 `al`, 3 `disarida`. Timusun lobları `yanAdi` ile Lobus thymi'nin iki yanıdır (115. karar). Dışarıda kalan üç satırın (Median sacral nodes, Medial lacunar node, Intermediate lacunar node) kaynak modelde ağı boştur.

## sinir-esleme.csv ve beyin-esleme.csv

Sinir sisteminin nesneleri iki dosyaya dağılır: malzemesi `Brain`, `Brain-Inner` ya da `White matter` olanlar `beyin`, öbürleri `sinir` dosyasına (119. karar).

- `sinir-esleme.csv`: 197 satır, 192 `al`, 5 `disarida`. Sinirler kaynakta eğridir ve ağa çevrilir. Dışarıda bırakılanlar: Destrieux atlasının TA2'de karşılığı olmayan iki bölgesi (Anterior occipital sulcus; Insula (Subcentral gyrus and ant. and post. sulci); açık karar 30), Intermediomedial nucleus (açık karar 31), ağı boş olan Nucleus of solitary tract ve Canalis centralis ağını kıvıran yardımcı eğri (Central canal').
- `beyin-esleme.csv`: 100 satır, 86 `al`, 14 `birlestir`. Destrieux atlasının birden çok bölgesi tek TA2 terimine düşer ve tek ağda birleşir: Gyrus cinguli 4 satır; Sulcus precentralis, Gyri occipitales laterales ve Sulcus collateralis ikişer satır (kural dosyasında `esle`; 120. karar); Gyri orbitales ve Sulci orbitales ikişer satır (Z-Anatomy bu bölgeleri kendisi Orbital gyri ve Orbital sulci adıyla verir).
