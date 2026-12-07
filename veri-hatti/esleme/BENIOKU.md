# Eşleme tabloları

Bu klasördeki tablolar, Z-Anatomy modelindeki nesneleri Anatomia Turcica'nın yapı kimliklerine bağlar. Z-Anatomy'nin nesne adlarını ve TA2 tablosundaki kimlikleri içerdikleri için **CC BY-SA 4.0** ile paylaşılır; depodaki öbür dosyalardan (kendi içeriğimizden) ayrı tutulur.

Atıf: "Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0" ve "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International". Ayrıntı depo kökündeki `LISANSLAR.md` dosyasındadır.

Her model dosyasının bir tablosu vardır ve tablonun adı model adıyla başlar: `iskelet-esleme.csv`, `site/modeller/iskelet-hafif.glb` ve `iskelet-ayrintili.glb` dosyalarının tablosudur.

| Tablo | Model | Nasıl oluşur |
|---|---|---|
| `iskelet-esleme.csv` | iskelet | İlk dilimde kuruldu; elle düzenlenir |
| `eklem-esleme.csv` | eklem | `node veri-hatti/sistem-tablosu.mjs eklem` (kurallar: `veri-hatti/kurallar/eklem.json`) |
| `kas-esleme.csv` | kas | `node veri-hatti/sistem-tablosu.mjs kas` (kurallar: `veri-hatti/kurallar/kas.json`) |
| `dolasim-esleme.csv` | dolasim | `node veri-hatti/sistem-tablosu.mjs dolasim` (kurallar: `veri-hatti/kurallar/dolasim.json`) |
| `lenf-esleme.csv` | lenf | `node veri-hatti/sistem-tablosu.mjs lenf` (kurallar: `veri-hatti/kurallar/lenf.json`) |
| `sinir-esleme.csv`, `beyin-esleme.csv` | sinir, beyin | `node veri-hatti/sistem-tablosu.mjs sinir` (kurallar: `veri-hatti/kurallar/sinir.json`). Sinir sisteminin iki model dosyası vardır; beyin parçaları kendi dosyasındadır (`belgeler/KARARLAR.md`, 119. karar). Dışarıda bırakılan nesneler, beyin malzemeli olanlar dahil, `sinir-esleme.csv` içindedir |
| `solunum-esleme.csv` | solunum | `node veri-hatti/sistem-tablosu.mjs solunum` (kurallar: `veri-hatti/kurallar/solunum.json`). Üç koleksiyondan kurulur (aşağıda) |
| `sindirim-esleme.csv` | sindirim | `node veri-hatti/sistem-tablosu.mjs sindirim` (kurallar: `veri-hatti/kurallar/sindirim.json`) |
| `urogenital-esleme.csv`, `bobrek-nc-esleme.csv` | urogenital, bobrek-nc | `node veri-hatti/sistem-tablosu.mjs urogenital` (kurallar: `veri-hatti/kurallar/urogenital.json`). Böbrek ve Pelvis renalis ticari olmayan lisanslı ayrı model dosyasındadır (`belgeler/KARARLAR.md`, 137. karar) |
| `endokrin-esleme.csv` | endokrin | `node veri-hatti/sistem-tablosu.mjs endokrin` (kurallar: `veri-hatti/kurallar/endokrin.json`) |
| `duyu-esleme.csv` | duyu | `node veri-hatti/sistem-tablosu.mjs duyu` (kurallar: `veri-hatti/kurallar/duyu.json`). İç kulak Z-Anatomy'den alınmaz, IE-Map'ten gelir (175. karar; `belgeler/VERI-HATTI.md`, "Ek kaynaklar"). Dışarıda bırakılan nesneler `duyu-esleme.csv` içindedir |
| `yapisma-esleme.csv` | yapisma | `node veri-hatti/yapisma-tablosu.mjs` (kurallar: `veri-hatti/kurallar/yapisma.json`). Kas yapışma alanlarının tablosudur; sütunları ötekilerden farklıdır (aşağıda) |
| `isaret-esleme.csv` | (yok) | `node veri-hatti/isaret-tablosu.mjs` (kurallar: `veri-hatti/kurallar/isaret.json`). Kemik işaretlerinin tablosudur; işaretlerin ayrı modeli yoktur, noktalar kemiklerin modeline göredir. Sütunları ötekilerden farklıdır (aşağıda) |
| `kas-karti-esleme.csv` | (yok) | `node veri-hatti/kas-kartlari.mjs` (kurallar: `veri-hatti/kurallar/kas-karti.json`). Sahibinin kas simülatöründeki kasları ve sinirleri bizdeki kayıtlara bağlar; Z-Anatomy nesnesi taşımaz. Sütunları ötekilerden farklıdır (aşağıda) |
| `atlas-kart-esleme.csv` | (yok) | `node veri-hatti/atlas-kartlari.mjs` (kurallar: `veri-hatti/kurallar/atlas-kartlari.json`). Baş-Boyun Anatomi Atlası'nın kartlarını bizdeki kayıtlara bağlar (CC BY-SA 4.0, atlasın lisansı); Z-Anatomy nesnesi taşımaz. Sütunları ötekilerden farklıdır (aşağıda) |

Model dosyası ticari olmayan lisanslı olsa da (`-nc`) eşleme tablosu yalnız nesne adlarını ve kimlikleri taşır; öbür tablolar gibi CC BY-SA 4.0 ile paylaşılır.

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
- **Omurlar arası diskler.** TA2 diskleri seviye seviye adlandırmaz. Intervertebral disc C2-C3'ten L5-S1'e kadar 23 nesne kural dosyasındaki `kalip` kuralıyla kayıt olur (`discus_intervertebralis_c2_c3` gibi); `z_anatomy_ta2` boştur, adı `site/veri/adlar.json` içindeki `discus-intervertebralis` kalıbıyla kurulur. Kalıbı sahibi onayladı (`belgeler/KARARLAR.md`, 161. karar).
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

## solunum-esleme.csv

49 satır, hepsi `al`; `birlestir` ve `disarida` yoktur.

- **Üç koleksiyon.** Burun ve gırtlak kıkırdakları kaynakta iskelet ("1:"), gırtlağın eklemleri, bağları ve zarları eklem ("3:") koleksiyonundadır; kural dosyasında `koleksiyon` bir listedir ve tablo bu iki koleksiyondan ve iç organlardan ("8:") kurulur (`belgeler/KARARLAR.md`, 129. karar). Bu yapıların başlıkları (Nasal cartilages, Laryngeal cartilages, Laryngeal joints, Fibro-elastic membrane of larynx) Z-Anatomy tablosunda ikişer terimle eşleşir; kural dosyasında `esle` ile Part 2'deki asıl terimlerine (939, 964, 1649, 1657) bağlandı. Başlıkların ağı olmadığı için tabloda satırları yoktur; yapı tablosunda kayıt olurlar. Gırtlağın eklemleri ve bağları eklem tablosunda kapsam dışıdır (yukarıda).
- **Eğriler.** Bronşlar kaynakta eğridir ve dışa aktarımda ağa çevrilir; trakea ağdır.
- **Tek yanlı bronşlar.** Intermediate bronchus ve Middle lobar bronchus yalnız sağ akciğerde bulunur; kaynakta da yalnız sağ nesneleri vardır. Tabloda `taraf` `tek` yazar; not bunu söyler.
- **Plevra.** Pleura kaynakta Thoracic cavity başlığının altındadır; kural dosyasında `kokler` listesinde bu başlık da vardır. Plevra `ustYapi` ile Systema respiratorium'un altına taşınır (130. karar).

## sindirim-esleme.csv

44 satır: 43 `al`, 1 `disarida`; `birlestir` yoktur.

- **Rektum.** Kaynaktaki Sigmoid colon nesnesi BodyParts3D'nin rektumudur; kural dosyasında `esle` ile Rectum'a (2998) bağlanır, `ustYapi` ile kalın bağırsağın altına taşınır. Colon sigmoideum ağsız kayıttır (`veri-hatti/yapilar/ek.csv`; 180. karar).

- **Ağız başlığı.** Mouth başlığının ağı yoktur ve tabloda satırı yoktur. Kural dosyasında `esle` ile sindirim sistemindeki terime (Stoma, 2774) bağlanır ve yapı tablosunda kayıt olur; Z-Anatomy tablosu bu adı genel anatomi bölümündeki terimle (119) eşler (130. karar).
- **Periton yapıları.** Lesser omentum, Greater omentum, Mesocolon ve Meso-appendix kaynakta Abdominopelvic cavity başlığının altındadır; kural dosyasında `kokler` listesinde bu başlık da vardır ve yapılar sindirim sistemine alınır (130. karar).
- **Yeri değişen parçalar.** Uvula of palate, Parotid duct, (Accessory parotid gland), Submandibular duct ve Vermiform appendix kaynakta TA2'deki yerlerinden başka bir başlığın altındadır. Tabloda kendi satırlarıyla alınır; TA2'deki yerlerine kural dosyasındaki `ustYapi` ile taşınırlar (131. karar).
- **Dışarıda bırakılan.** Mucosa of stomach: kaynak modelde ağı boş.

## urogenital-esleme.csv ve bobrek-nc-esleme.csv

Ürogenital sistemin nesneleri iki dosyaya dağılır: böbrek ve Pelvis renalis ticari olmayan lisanslı `bobrek-nc` dosyasına, öbürleri `urogenital` dosyasına (kural dosyasında tür kuralının `model` alanı; 137. karar).

- `urogenital-esleme.csv`: 12 satır, hepsi `al`. Kaynakta genital organlardan yalnız erkek genital organları modellenmiştir; kadın genital organlarının başlıklarının ağı yoktur ve tabloya girmez (açık karar 38).
- `bobrek-nc-esleme.csv`: 2 satır, ikisi de `al` ve `cift`: Kidney ve Renal pelvis. Kaynakta sağ ve sol böbrek ayrı ağlardır; biri öbürünün aynası değildir (açık karar 37). Renal pelvis kaynakta böbreğin kardeşidir; `ustYapi` ile böbreğin altına taşınır (131. karar).

## endokrin-esleme.csv

7 satır, hepsi `al`. Hipofizin iki lobu (Adenohypophysis, Neurohypophysis) ve Pineal gland kaynakta beyin çekirdeklerinin malzemesini taşır; dışa aktarım bunlara bez rengini verir (`veri-hatti/disa-aktar.py`, `MALZEME_DUZELTMESI`; 138. karar). Bu düzeltme tabloda iz bırakmaz.

## duyu-esleme.csv

İç kulağın Z-Anatomy'deki parçaları (Vestibule, Cochlea) ticari olmayan lisanslı bir modelden uyarlandığı için alınmaz; yerlerine IE-Map'in labirenti alındı (175 ve 182. kararlar). Önceki `ic-kulak-nc` dosyası ve eşleme tablosu kaldırıldı.

- `duyu-esleme.csv`: 25 satır, 16 `al`, 9 `disarida`. Eye başlığının ağı yoktur ve tabloda satırı yoktur; kural dosyasında `esle` ile Oculus'a (6734) bağlanır (130. karar). Dışarıda bırakılanlar:
  - Equator of eyeball, Meridians of eyeball, External axis of eyeball ve Internal axis of eyeball: kaynak modelde ağları boş.
  - Ciliary body-curve: kaynakta kalınlığı olmayan yardımcı bir eğridir; ağa çevrilince yüzeyi kalmaz. `esle` ile Corpus ciliare'ye (6765) bağlanır, ama kayıt olmaz.
  - Vestibule ve Cochlea: ticari olmayan lisanslı (yukarıda).
  - Anterior segment of eyeball ve Posterior segment of eyeball: bölge hacimleridir. Ön segment içindeki ön oda, mercek ve zonula lifleriyle aynı yeri kaplar; arka segmentin yüzeyi retinanınkiyle çakışır. Birlikte çizilince yüzeyler iç içe geçer. Kayıtları kural dosyasındaki `ustYapi` ile alt yapılarıyla birlikte modelsiz kurulur (136. karar).

## yapisma-esleme.csv

Kas yapışma alanlarının tablosudur (`belgeler/KARARLAR.md`, 154-157; `belgeler/VERI-HATTI.md`, "Yapışma alanları"). Z-Anatomy'nin "2: Muscular insertions" koleksiyonundaki her alan nesnesi için bir satır vardır; kaynakta tek yanı bulunan alanın öbür yanı için bir satır daha eklenir. Betik (`veri-hatti/yapisma-tablosu.mjs`) tabloyu envanterden ve kurallardan üretir; tablo elle düzeltilmez. Sayfanın verisi (`site/veri/yapisma.json`) yalnız bu tablodan üretilir.

| Sütun | İçerik |
|---|---|
| `z_anatomy_adi` | Kaynaktaki nesnenin adı, yan sonekiyle (`Pronator teres.ol`). `o` origo, `e` insersiyo; ardından sıra numarası, sonra `l` sol, `r` sağ |
| `islem` | `al`: modele ve veriye alınır. `aynala`: kaynakta yalnız bir yanı bulunan alanın öbür yanı; aynı ağın orta düzleme göre aynasıdır. `disarida`: alınmaz; gerekçe `not` sütunundadır |
| `ag` | Modeldeki ağın adı ve verideki alan adı: kas adından üretilir, `_sag` ya da `_sol` ile biter (`biceps_brachii_muscle_e_sag`) |
| `yapi_id` | Bağlanan kayıt ya da kayıtlar (`;` ile ayrılır: ortak kirişler) |
| `tur` | `origo`, `insersiyo`, `tutunma` (bağ: origo ve insersiyo ayrımı yok) ya da `belirsiz` (türü sahibinin onayını bekler; 156. karar ve açık karar 45) |
| `taraf` | `sag` ya da `sol`; adın sonekinden değil alanın konumundan okunur |
| `kemik_id` | Alanın üzerinde durduğu kemiğin kaydı; kaynaktaki üst nesneden, çift kemikte alanın yanından |
| `z_anatomy_kemik` | Kaynaktaki üst nesnenin (kemiğin) adı |
| `not` | Kural notu, tür önerisi ve gerekçesi, ters yan soneki, dışarıda bırakma gerekçesi |
| `yayin` | Boş: alan yayında çizilir. `taslak`: yeri kuşkulu alan; sahibi bakana kadar yalnız taslak görünümünde çizilir (kural dosyasında `taslak` alanı, gerekçesiyle; `belgeler/KARARLAR.md`, 209) |

728 satır: 683 `al`, 23 `aynala`, 22 `disarida`. Alınan 706 alanın türü: 332 origo, 328 insersiyo, 12 tutunma, 34 belirsiz (17 alan, iki yanda; 45 (a) kararıyla 40 alanın türü onaylandı, `belgeler/KARARLAR.md`, 209). 18 satır `taslak`tır. Kaynakta 55 alan nesnesinin yan soneki konumuyla çelişir; yanı konumundan alındı ve `not` sütununda yazar. İki alan kaynakta öbür yanın kemiğine bağlıdır (Popliteus muscle.ol, Rectus abdominis muscle.ol); kemiği konumundan alındı. Dışarıda kalan nesnelerin gerekçeleri 156. kararda özetlenir.

## isaret-esleme.csv

Kemik işaretlerinin tablosudur (`belgeler/KARARLAR.md`, 163-166; `belgeler/VERI-HATTI.md`, "Kemik işaretleri"). Z-Anatomy'nin iskelet koleksiyonundaki her etiket için bir satır vardır. Çift kemikte alınan her işaretin sol noktası için bir satır daha eklenir. Betik (`veri-hatti/isaret-tablosu.mjs`) tabloyu envanterden ve kurallardan üretir; tablo elle düzeltilmez. Sayfanın verisi (`site/veri/isaretler.json`) bu tablodan ve terim tablolarından üretilir.

| Sütun | İçerik |
|---|---|
| `z_anatomy_adi` | Kaynaktaki etiketin adı, sonekiyle: `.t` sağdaki ya da tek yapının, `.s` soldakinin, `.g` grup başlığının etiketi. Adı tamamen parantez içindeyse yapı her bireyde bulunmaz |
| `islem` | `al`: veriye alınır. `aynala`: çift kemikte alınan işaretin sol noktası; sağdaki noktanın orta düzleme göre aynasına sol kemiğin yüzeyinde en yakın noktadır. `disarida`: alınmaz; gerekçe `not` sütunundadır |
| `isaret_id` | Verideki işaretin kimliği |
| `ta2` | TA2 kimliği (Z-Anatomy'nin TA2 tablosundan, etiketin adıyla) |
| `kemik` | İşaretin üzerinde durduğu kemiğin kaydı (etiketin üst nesnesinden) |
| `taraf` | `sag`, `sol` ya da `tek` |
| `yontem` | `al` satırında noktanın nasıl bulunduğu. `uc`: çizginin işaret eden ucuna en yakın yüzey noktası. `etiket`: çizginin ucu uzak olduğu için etiketin ucuna en yakın yüzey noktası |
| `uzaklik_mm` | Seçilen ucun kemik yüzeyine uzaklığı (milimetre); kural dosyasındaki `esikMm`'yi (5 mm) aşmaz |
| `konum` | Noktanın konumu (metre, glTF düzeni: Y yukarı; boşlukla ayrılmış üç sayı) |
| `normal` | Noktadaki birim yüzey normali (aynı düzende) |
| `not` | Dışarıda bırakma gerekçesi ya da kural notu |

1.217 satır: 283 `al`, 243 `aynala`, 691 `disarida`. Dışarıda kalanların gerekçeleri: 343 sol etiket, 265 konumu belirsiz etiket (çizginin ucu da etiket de kemikten 5 mm'den uzak), 63 grup başlığının etiketi, 18 kendi kaydı olan yapının etiketi, 2 üst nesnesinin kaydı olmayan etiket.

## kas-karti-esleme.csv

Kas kartlarının tablosudur (`belgeler/KARARLAR.md`, 158 ve 169; `belgeler/VERI-HATTI.md`, "Kas kartları"). Sahibinin kas simülatöründeki her kas ve kasların andığı her sinir için bir satır vardır. Betik (`veri-hatti/kas-kartlari.mjs`) tabloyu simülatörün dosyalarından, kurallardan ve yapı dosyasından üretir; tablo elle düzeltilmez. Tablo simülatörün metnini taşımaz, yalnız kimlikleri, bizdeki kaydın TA2 kimliğini ve Latince adını, eşlemenin gerekçesini taşır. Kartların metni korumalı kart dosyasındadır (`site/veri/kartlar.json`).

| Sütun | İçerik |
|---|---|
| `tur` | `kas` ya da `sinir` |
| `simulator_id` | Simülatördeki kimlik |
| `yapi_id` | Bizdeki kayıt; boşsa karşılığı yok |
| `yontem` | `ayni-kimlik`: kimlik bizdeki kas kaydının kimliğiyle aynı. `ad`: Latince ad bizdeki kaydın Latince adıyla aynı sözcüklerden oluşur. `esanlam`: TA2 eş anlamlısıyla aynı sözcüklerden oluşur. `elle`: kural dosyasında yazılı. `kaydi-yok`: bizde karşılığı yok; kasın kartı açılmaz, sinir kartta simülatördeki adıyla yazılır |
| `ta2` | Bizdeki kaydın TA2 kimliği |
| `yapi_la` | Bizdeki kaydın Latince adı |
| `not` | Kural dosyasındaki gerekçe |

142 satır: 102 kas (67 `ayni-kimlik`, 27 `ad`, 4 `esanlam`, 1 `elle`, 3 `kaydi-yok`) ve 40 sinir (32 `ad`, 8 `kaydi-yok`).

## atlas-kart-esleme.csv

Atlasın her kartı için bir satır.

| Sütun | İçerik |
|---|---|
| `atlas_kimlik` | Kartın atlastaki anahtarı |
| `atlas_la` | Kartın atlastaki Latince adı |
| `islem` | `al` (kart bir kayda bağlandı) ya da `disarida` |
| `yapi_id` | Bağlandığı kaydın kimliği (`disarida` satırında boş) |
| `yontem` | `ad`, `esanlam`, `kalip`, `kimlik` ya da `elle` (`belgeler/VERI-HATTI.md`, "Atlas kartları") |
| `not` | Elle eşlemenin ya da dışarıda bırakmanın gerekçesi |
