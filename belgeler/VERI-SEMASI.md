# Veri şeması

Sayfanın verisi `site/veri/` altında altı dosyada durur. Ayrımın nedeni lisanstır: lisans sınırı dosya sınırıdır (`KARARLAR.md`, 36. karar). Son üç dosya (kas yapışma alanları, kemik işaretleri ve quiz yolu) ilk açılışta inmez, ilk gerektiğinde iner (154, 164 ve 188. kararlar). Kart dosyası (`kartlar.json`) da ilk açılışta inmez: ilk kart açılınca ya da eklem hareketleri paneli ilk açılınca iner (245. karar).

| Dosya | İçerik | Lisans | Şema |
|---|---|---|---|
| `yapilar.json` | Yapının temel bilgisi: kimlik, TA2 kimliği, tür, sistem, bölge, taraf, Latince ve İngilizce ad, model eşlemesi | CC BY-SA 4.0 (Z-Anatomy'den türetilir) | `sema/yapilar.schema.json` |
| `adlar.json` | Türkçe adlar, ad kalıpları, kalıpla kurulmuş Latince ve İngilizce adlar, TA2 satırında olmayan yerleşik eş anlamlılar | © Tüm hakları saklıdır | `sema/adlar.schema.json` |
| `kartlar.json` | Kart metinleri, kas kartlarının bilgileri (origo, insersiyo, sinir, hareket) ve kaynakları | © Tüm hakları saklıdır | `sema/kartlar.schema.json` |
| `yapisma.json` | Kas yapışma alanları: alanın ağ adı, bağlı olduğu kayıtlar, tür (origo, insersiyo, tutunma, belirsiz), taraf, üzerinde durduğu kemik | CC BY-SA 4.0 (Z-Anatomy'den türetilir) | `sema/yapisma.schema.json` |
| `isaretler.json` | Kemik işaretleri: TA2 kimliği, Latince ve İngilizce ad, üzerinde durduğu kemik, kemiğin yüzeyindeki noktası ya da noktaları | CC BY-SA 4.0 (Z-Anatomy'den türetilir) | `sema/isaretler.schema.json` |
| `quiz-yolu.json` | Quiz yolunun bölümleri ve üniteleri: ünitenin adı, sahnesi ve sorulabilecek yapıları | © Tüm hakları saklıdır | `sema/quiz-yolu.schema.json` |
| `levhalar.json` | 2B levhaların bölümleri ve levhaları: levhanın adı, katalogdaki sistemleri, çizdiği sahne, bakış yönü ve isteğe bağlı olarak etiketlenecek yapıları ve çizilecek alt katmanları; işaret ve yapışma levhalarında türü ve çizilecek kemikleri | © Tüm hakları saklıdır | `sema/levhalar.schema.json` |

İlk üç dosya yapı kimliğiyle (`id`) birbirine bağlanır; sayfa açılırken birleştirilir (`site/js/veri.js`, `yapilariBirlestir`). Yapışma ve işaret dosyaları da kayıtlara kimlikle bağlanır (`yapilar`, `kemik`). Örnek kayıtlar `sema/ornek/` altındadır; şemalar ve örnekler kod sayıldığı için örneklerde yer tutucu metin kullanılır. Alan adları, sahibinin Oyun Tabanlı Kas Öğrenme Simülatörü'ndeki veriyle aynı dildedir; iki veri kümesi kimlikler üzerinden bağlanabilir.

## Üç ayrı durum

Bir yapıda birbirinden bağımsız üç durum vardır (`KARARLAR.md`, 49. karar):

| Durum | Alan | Kim işaretler | Ne demek |
|---|---|---|---|
| Latince ve İngilizce adın denetimi | `yapilar.json` → `denetlendi` | Geliştirme oturumu (üretim betiği) | Ad, FIPAT'ın TA2 belgesindeki satırla karşılaştırıldı |
| Türkçe adın onayı | `adlar.json` → `adlar[].dogrulandi` | Sahibi | Türkçe ad yayınlanabilir |
| Kalıbın onayı | `adlar.json` → `kaliplar[].dogrulandi` | Sahibi | O kalıpla kurulan bütün Latince ve İngilizce adlar yayınlanabilir |
| Kart metninin onayı | `kartlar.json` → `kartlar[].dogrulandi` | Sahibi | Kart metni yayınlanabilir |

Sahibinin onay bayraklarını yalnız sahibi çevirir; onay listesi verirse bayrak onun adına çevrilir.

## yapilar.json

Dosya elle düzenlenmez; `npm run uret` ile `veri-hatti/yapilar/*.csv` tablolarından ve terim tablolarından üretilir (`VERI-HATTI.md`). Her kayıt tek satırdır.

```json
{ "surum": 2, "lisans": "CC BY-SA 4.0", "atif": "...", "yapilar": [] }
```

| Alan | Zorunlu | Açıklama |
|---|---|---|
| `id` | evet | Kimlik. Küçük harf, rakam ve alt çizgi; Latince ada dayanır; taraf içermez. Örnek: `femur`, `levator_scapulae` |
| `ta2` | evet | TA2 kimliği (sayı). TA2'de tekil terimi yoksa `null` |
| `tur` | evet | Aşağıdaki tür tablosundaki değerlerden biri |
| `sistem` | evet | `iskelet`, `eklem`, `kas`, `dolasim`, `sinir`, `solunum`, `sindirim`, `urogenital`, `endokrin`, `lenf`, `duyu`, `deri` |
| `bolge`, `altBolge` | hayır | Küçük harf, rakam ve kısa çizgiden oluşan bölge adları. Örnek: `alt-ekstremite`, `uyluk`, `dirsek`. Her bölge adının iki dildeki etiketi `site/js/dil.js` içindedir (`bolge.dirsek` gibi) |
| `ust` | hayır | Üst yapının kimliği ya da `null` |
| `taraf` | evet | `cift` (sağda ve solda ayrı yapı; modeli varsa sağ ve sol ayrı ağ) ya da `tek` |
| `ekle` | İsteğe bağlı. Sahnenin bölgesi dışından levhaya eklenen yapıların kimlikleri. Sistemleri sahnede açık olmalıdır (damar ve sinir sahnesinde dolaşım ve sinir); `yalniz` verilmişse orada da yazılır, `taraf` onları da sınırlar. `npm run dogrula` sahnede zaten bulunan yapıyı kabul etmez. Örnek: baş arterleri levhasında `"ekle": ["carotis_communis", "carotis_externa"]` (289. karar) |
| `ad` | hayır | TA2 terimi: `la` ve `en`. `ta2` boşsa bu alan yoktur (ad kalıpla kurulur ve `adlar.json` içinde durur). İngilizce ad TA2'nin Birleşik Krallık sütunudur |
| `esanlam` | hayır | TA2 satırındaki eş anlamlılar: `la`, `en` listeleri. ABD yazımı farklıysa İngilizce listenin başındadır |
| `degisken` | hayır | Yalnız `true` olarak yazılır: yapı her bireyde bulunmaz. TA2 böyle yapıların terimini parantez içinde verir (FIPAT'ta "(Musculus opponens digiti minimi pedis)"); üretim betiği parantezi atar ve bu alanı yazar. Kartta "Her bireyde bulunmaz" rozeti görünür |
| `agsiz` | hayır | Yalnız `true` olarak yazılır: yapının hiçbir modelde ağı yoktur; kayıt kartı ve adı için açılmıştır (`KARARLAR.md`, 183). Yapı tablosunda `model` sütunu `yok` olan satırdan gelir. `model` ile birlikte olmaz. Sahnede gösterilmez, quizde sorulmaz |
| `model` | hayır | `dosya` (model adı; `site/modeller/<dosya>-hafif.glb` ve `-ayrintili.glb`) ve `aglar` (o dosyadaki ağ adları) |
| `denetlendi` | evet | Ad FIPAT belgesiyle karşılaştırıldıysa `true`. Yalnız TA2 kimliği `veri-hatti/terimler/ta2-fipat.csv` tablosunda bulunan kayıtlarda `true` olur |

**Türler.** Şemadaki liste (`sema/yapilar.schema.json`) budur; arayüzdeki adları `site/js/dil.js` içindedir (`tur.<değer>`).

| Değer | Ne |
|---|---|
| `kemik`, `kemik-bolumu` | Kemik; ayrı seçilen kemik parçası (Manubrium sterni) |
| `kikirdak` | Kıkırdak; eklemlerde eklem diskleri, omurlar arası diskler, menisküsler ve eklem dudakları (labrum) |
| `dis` | Diş |
| `eklem` | Eklem. Ağı çoğunlukla eklem kapsülüdür, çünkü TA2'de bu eklemlerin kapsülü için ayrı terim yoktur; Symphysis pubica gibi eklemlerde ağ eklemin kendisidir |
| `bag` | Bağ |
| `zar` | Kemikler arası zarlar ile interkostal ve obturator zarları (Membrana interossea antebrachii); sinir sisteminde beyin ve omurilik zarları (Falx cerebri, Dura spinalis) ve TA2'de pia mater'in altında sayılan Plexus chorioideus; iç organlarda plevra, periton yapıları (Omentum majus), gırtlağın zarları ve Membrana tympanica |
| `kas`, `kas-bolumu` | Kas; kasın ayrı modellenmiş bölümü ya da başı (Caput longum musculi bicipitis brachii) |
| `tendon` | Tendon, aponevroz (Galea aponeurotica) |
| `fasya` | Fasya |
| `bursa`, `tendon-kilifi` | Bursa; tendon kılıfı |
| `arter`, `ven`, `sinir` | Arter, ven, sinir. Dallanan türlerdir: alt kayıtları damarın ya da sinirin parçası değil, dallarıdır (`KARARLAR.md`, 109 ve 123. kararlar) |
| `hava-yolu` | Trakea ve bronşlar. Dallanan türdür: bir bronşun altındaki lob ve segment bronşları ayrı yapıdır (`KARARLAR.md`, 132. karar) |
| `lenf` | Lenf düğümü ya da adı olan düğüm öbeği (Nodi axillares) |
| `organ`, `organ-bolumu` | Organ (Cor, Splen, Encephalon, Hepar, Ren); organın ayrı modellenmiş bölümü (kalbin odacıkları ve kapak yaprakçıkları, timusun lobları, beynin ve omuriliğin bölümleri, akciğer lobları, karaciğer segmentleri, göz küresinin katmanları) |
| `bez` | Bez (tükürük bezleri, prostat, endokrin bezler, Glandula lacrimalis) |
| `bolge` | Sonraki sistemler için ayrılmış |
| `grup` | Modeli olmayan üst başlık (Costae verae, Musculi capitis) |
| `diger` | Başka türe oturmayan yapı (Nucleus pulposus, Corpus adiposum infrapatellare); arayüzde "Yapı" |

**Modeli olmayan kayıtlar.** İki türlüdür. `grup`, birkaç yapıyı bir araya toplayan üst başlıktır. Öbürü kendi türünü taşıyan bütün bir yapıdır: yapının kendisi kaynakta tek ağ olarak yoktur, parçaları ayrı modellenmiştir (Musculus biceps brachii ve iki başı; Discus intervertebralis ve seviye seviye diskler). İkisinde de kayıt seçilince altındaki modelli kayıtların hepsi birlikte vurgulanır. Kartta `grup` için yapı sayısı, bütün yapı için bölüm sayısı yazar; aramada "Grup" rozeti yalnız `grup` kayıtlarında görünür.

**Katmanlar türden türer.** Katman panelindeki sistemler `sistem` alanından, alt katmanlar `tur` alanından ya da kaydın hangi kaydın altında durduğundan (`ust` zinciri) çıkar; veride ayrı bir katman alanı yoktur (`site/js/katman.js`, `ALT_KATMANLAR`). "altında" sütunu, kaydın kendisinin ya da üst kayıtlarından birinin o kayıt olması gerektiğini söyler. Bir kayda iki tanım uyarsa dar olan kazanır: önce tür ve "altında" koşulunu birlikte taşıyan, sonra yalnız "altında" koşullu, en son yalnız türe bakan tanım (`KARARLAR.md`, 134. karar). "Yerine" yazan alt katman açıkken o kaydın ağı çizilmez (135. karar):

| Sistem | Alt katman | Türler | Sistem açılınca |
|---|---|---|---|
| İskelet | Kemikler | `kemik`, `kemik-bolumu` | açık |
| İskelet | Kıkırdaklar | `kikirdak` | açık |
| İskelet | Dişler | `dis` | açık |
| Eklemler | Eklem kapsülleri | `eklem` | açık |
| Eklemler | Bağlar ve zarlar | `bag`, `zar` | açık |
| Eklemler | Diskler, menisküsler, dudaklar | `kikirdak` | açık |
| Kaslar | Kaslar ve tendonlar | `kas`, `kas-bolumu`, `tendon` | açık |
| Kaslar | Fasyalar | `fasya` | kapalı |
| Kaslar | Bursalar ve tendon kılıfları | `bursa`, `tendon-kilifi` | kapalı |
| Dolaşım | Kalp | `organ`, `organ-bolumu` | açık |
| Dolaşım | Arterler | `arter` | açık |
| Dolaşım | Venler | `ven` | açık |
| Lenf | Lenfoid organlar | `organ`, `organ-bolumu` | açık |
| Lenf | Lenf düğümleri | `lenf` | açık |
| Sinir sistemi | Beyin ve omurilik | `organ`, `organ-bolumu` | açık |
| Sinir sistemi | Sinirler | `sinir` | açık |
| Sinir sistemi | Beyin ve omurilik zarları | `zar` | kapalı |
| Solunum | Hava yolları ve akciğerler | `organ`, `organ-bolumu`, `hava-yolu` | açık |
| Solunum | Kıkırdaklar, eklemler ve bağlar | `kikirdak`, `eklem`, `bag`, `zar` | açık |
| Solunum | Plevra | altında: `pleura` | kapalı |
| Sindirim | Ağız, yutak ve sindirim kanalı | `organ`, `organ-bolumu`, `bez` | açık |
| Sindirim | Karaciğer, safra yolları ve pankreas | altında: `hepar`, `vesica_biliaris`, `ductus_biliares_extrahepatici`, `pancreas` | açık |
| Sindirim | Karaciğer segmentleri | `organ-bolumu`, altında: `hepar`; yerine: `hepar` | kapalı |
| Sindirim | Periton | altında: `cavitas_abdominopelvica` | kapalı |
| Ürogenital | İdrar organları | altında: `systema_urinarium` | açık |
| Ürogenital | Genital organlar | altında: `systemata_genitalia` | açık |
| Duyu organları | Göz | altında: `oculus` | açık |
| Duyu organları | Kulak | altında: `auris` | açık |

Endokrin sistemin alt katmanı yoktur. Tabloda olmayan bir tür, sisteminin "Diğer" alt katmanına düşer (eklemlerde `diger` türündeki iki yapı). Birkaç fasya, kasın kirişi gibi çalıştığı için türünden ayrılıp kaslarla gösterilir (`ALT_KATMAN_AYRIKSILARI`): Tractus iliotibialis, Linea alba, Ligamentum inguinale, Retinaculum mediale patellae ve Retinaculum laterale patellae. Öbür sistemlerin alt katmanları sistem eklendikçe bu tabloya yazılır.

## adlar.json

```json
{ "surum": 1, "haklar": "...", "kaliplar": [], "adlar": [] }
```

**Kalıp** (`kaliplar[]`): TA2'de tekil terimi olmayan yapıların adlarının nasıl kurulduğu.

| Alan | Zorunlu | Açıklama |
|---|---|---|
| `id` | evet | Kalıbın kimliği; küçük harf ve kısa çizgi. Örnek: `costa`, `vertebra-thoracica`, `discus-intervertebralis` |
| `ad`, `ornek`, `aciklama` | depoda evet | Başlık, örnek ad ve kalıbın dayandığı TA2 terimi. Onay tablosu içindir; yayın kopyasına çıkmaz |
| `dogrulandi` | evet | Kalıbın sahibince onaylandığını gösterir |

**Ad kaydı** (`adlar[]`):

| Alan | Zorunlu | Açıklama |
|---|---|---|
| `id` | evet | Yapının kimliği (`yapilar.json` içindeki `id`) |
| `tr` | hayır | Türkçe ad |
| `dogrulandi` | evet | Türkçe adın sahibince onaylandığını gösterir |
| `kalip`, `la`, `en` | birlikte | Kalıpla kurulmuş Latince ve İngilizce ad; yalnız `ta2` boş olan yapıda |
| `yakinTa2` | hayır | Kurulmuş adın dayandığı en yakın TA2 teriminin kimliği |
| `kisa` | hayır | Kısa ad (C3, T1, L5) |
| `esanlam` | hayır | `la`, `tr`, `en` listeleri. Latince ve İngilizce olanlar TA2 satırında bulunmayan yerleşik adlardır (Femur, Kneecap) |
| `kitle` | hayır | Hedef kitle etiketleri: `tip`, `dis`, `fzt`. Yoksa yapı bütün kitlelere açıktır |
| `not` | hayır | Düzenleme notu; yayınlanmaz |

## kartlar.json

```json
{ "surum": 2, "haklar": "...", "kasTerimleri": {}, "sinirler": {}, "kartlar": [] }
```

Dosya ilk açılışta inmez. Sayfa onu ilk kart açılınca ya da eklem hareketleri paneli ilk açılınca indirir ve kartları gösterilen kayıtlara ekler (`site/js/veri.js`, `kartlariBagla`; 245. karar). İnene kadar kartta "Kart metni yükleniyor…" notu durur. Arama, quiz ve liste kart dosyasına bakmaz.

Metin bölümleri Baş-Boyun Anatomi Atlası'ndaki kartlarla aynıdır. Her bölüm `tr` ve isteğe bağlı `en` metni taşır; İngilizce arayüzde İngilizcesi yoksa Türkçesi görünür (27. karar). Kas kartlarında bunlara kasın bilgileri (`kas`) eklenir (158 ve 169. kararlar). Sürüm 2 kas bilgisini ve iki tabloyu getirdi.

| Alan | Bölüm |
|---|---|
| `id` | Yapının kimliği (zorunlu) |
| `kisaca` | Kısaca |
| `konum` | Konum |
| `komsuluk` | Komşuluklar |
| `sinirDamar` | İnnervasyon ve beslenme |
| `gorev` | Görev |
| `kemiklesme` | Kemikleşme: kemikleşme merkezleri ve zamanı (yalnız kemik kartı) |
| `kesitte` | Kesitte tanıma |
| `klinik` | Klinik |
| öbür bölüm kodları | Atlas kartlarındaki bölümler (`onemliYapilar`, `dallari`, `kron` gibi; tam liste ve sıra `site/js/veri.js`, `KART_BOLUMLERI`; 222. karar) |
| `kas` | Kas kartının bilgileri (aşağıda) |
| `kaynak` | Dayanılan kaynaklar: `eser` ve `sayfa` |
| `dogrulandi` | Kart metninin sahibince onaylandığını gösterir (zorunlu) |
| `not` | Düzenleme notu; yayınlanmaz |
| `ortak` | Türün ortak metnini taşıyan grup kaydı (347. karar). Tipik omur, costa ve phalanx kartları yalnız kemiğe özgü cümleleri taşır; ortak metin bu kaydın kartındadır ve kartta, kemiğin kendi metni ve kaynaklarından sonra "Ortak özellikler" başlığıyla gösterilir. Kayıt yapının üst zincirinde durur ve kendi kartı ortak metne bağlı olmaz (`veri-hatti/dogrula.mjs`) |

**Kas bilgisi.** Sahibinin kas simülatöründeki onaylı kayıtlardan `veri-hatti/kas-kartlari.mjs` ile üretilir; metin değiştirilmez, elle düzenlenmez (`VERI-HATTI.md`, "Kas kartları"). Dört alanın her biri en az bir değer taşır:

| Alan | Değer |
|---|---|
| `kas.origo`, `kas.insersiyo` | `la`: Latince yazımı, Türkçe arayüzde görünür (Türkçe bağlaç ve kısa açıklama taşıyabilir); `en`: İngilizce yazımı; `kemik`: yerin bulunduğu kemiğin adı (gösterilmez); `aciklama` |
| `kas.sinir` | `id`: sinir tablosundaki kimlik; `kok`: kök değeri (C5–C6 gibi); `aciklama` |
| `kas.hareket` | `eklem`, `hareket`, `rol`: kodlar (adları `kasTerimleri` tablosunda); `aciklama` |

`aciklama` değerin yanında görünen kısa nottur, yalnız Türkçedir ve yayınlanır. Simülatördeki adı `not`'tur; kart düzeyindeki yayınlanmayan `not` ile karışmasın diye bu adla taşınır.

**Tablolar.** Kas kartlarının çizimi için iki tablo dosyanın kökünde durur:

| Alan | İçerik |
|---|---|
| `kasTerimleri` | `roller`, `eklemler`, `hareketler`: koddan `tr` ve `en` adına (yalnız kullanılan kodlar) |
| `sinirler` | Simülatördeki sinir kimliğinden `tam` (tam Latince adı), `en` ve `yapi` alanlarına. `yapi` bizdeki sinir kaydıdır; varsa kartta o kaydın bağlantısı olur, yoksa sinir simülatördeki adıyla yazılır |

## atlas-kartlari.json

```json
{ "surum": 1, "lisans": "CC BY-SA 4.0", "atif": "...", "kartlar": [] }
```

Baş-Boyun Anatomi Atlası'nın kartları (221-226. kararlar). Atlasın lisansıyla paylaşılır; kendi içeriğimiz bu dosyaya yazılmaz. `veri-hatti/atlas-kartlari.mjs` üretir (`VERI-HATTI.md`, "Atlas kartları"). Şema: `sema/atlas-kartlari.schema.json`.

| Alan | İçerik |
|---|---|
| `id` | Bağlandığı kaydın kimliği (zorunlu, tekil) |
| `atlas` | Kartın atlastaki anahtarı (zorunlu) |
| `atlasAdi` | Kartın atlastaki adları (`tr`, `la`, `en`, `esanlam`); sayfada ad olarak kullanılmaz |
| `kisaca` | Kısaca (`tr`, isteğe bağlı `en`) |
| `bolumler` | Atlastaki bölümler, atlastaki sırasıyla: `tur` (bölüm kodu), `tr`, isteğe bağlı `en` (zorunlu) |
| `ekler` | Bu platformda sahibinin onayıyla eklenen bölümler; biçimi `bolumler` gibi |
| `kaynak` | Cümlelerin karşılaştırıldığı kitap sayfaları: `eser` ve `sayfa`; kartta "Karşılaştırılan kaynaklar" başlığıyla çıkar (238. karar) |
| `dogrulandi` | Kartın sahibince onaylandığını gösterir (zorunlu); atlastan gelen kart taslak başlar |
| `not` | Düzenleme notu; yayınlanmaz |

Atlas kartı olan yapıya `kartlar.json`'da metin yazılmaz (223. karar). `dogrulandi`, `ekler`, `kaynak` ve `not` betik yeniden çalıştığında korunur.

## yapisma.json

Dosya elle düzenlenmez; `node veri-hatti/yapisma-tablosu.mjs` ile `veri-hatti/esleme/yapisma-esleme.csv` tablosundan üretilir (`VERI-HATTI.md`, "Yapışma alanları"). Her alan tek satırdır ve alanlar ağ adına göre sıralıdır.

```json
{
  "surum": 1,
  "lisans": "CC BY-SA 4.0",
  "atif": "...",
  "alanlar": [
    { "ag": "biceps_brachii_muscle_e_sag", "yapilar": ["biceps_brachii"], "tur": "insersiyo", "taraf": "sag", "kemik": "radius" }
  ]
}
```

| Alan | İçerik |
|---|---|
| `ag` | Modeldeki ağın adı (`modeller/yapisma-<düzey>.glb`, düğümün ek bilgisindeki `alan`); `_sag` ya da `_sol` ile biter |
| `yapilar` | Alanın bağlı olduğu kayıtlar: kas, kas bölümü, tendon ya da bağ. Ortak kirişte birden çok kayıt |
| `tur` | `origo`, `insersiyo`, `tutunma` (bağ) ya da `belirsiz` (türü sahibinin onayını bekler; `KARARLAR.md`, 156. karar ve açık karar 45) |
| `taraf` | `sag` ya da `sol` |
| `kemik` | Alanın üzerinde durduğu kemiğin kaydı (kaynaktaki üst nesne). Alan komşu kemiklere de yayılabilir; kayıtta yalnız biri yazar (155. karar) |
| `taslak` | Yalnız `true` olabilir: alanın yeri kuşkuludur ve alan yalnız taslak görünümünde çıkar (209. karar). Yayın kopyasına girmez (276. karar) |

## isaretler.json

Dosya elle düzenlenmez; `node veri-hatti/isaret-tablosu.mjs` ile `veri-hatti/esleme/isaret-esleme.csv` tablosundan ve terim tablolarından üretilir (`VERI-HATTI.md`, "Kemik işaretleri"). İşaretler TA2 kimliğine göre sıralıdır.

```json
{
  "surum": 1,
  "lisans": "CC BY-SA 4.0",
  "atif": "...",
  "isaretler": [
    {
      "id": "trochanter_major", "ta2": 1362, "kemik": "femur",
      "ad": { "la": "Trochanter major", "en": "Greater trochanter" },
      "denetlendi": true,
      "noktalar": [
        { "taraf": "sag", "konum": [-0.1, 0.9, 0], "normal": [-1, 0, 0] },
        { "taraf": "sol", "konum": [0.1, 0.9, 0], "normal": [1, 0, 0] }
      ]
    }
  ]
}
```

| Alan | İçerik |
|---|---|
| `id` | İşaretin kimliği; yapı kimlikleriyle aynı kuralla Latince addan türer ve hiçbir yapı kimliğiyle çakışmaz |
| `ta2` | TA2 kimliği; bir yapı kaydının TA2 kimliği olamaz |
| `kemik` | Üzerinde durduğu kemiğin kaydı (kaynakta etiketin üst nesnesi). Kayıt iskeletin bir kemiği, kıkırdak ya da diştir; modeli vardır |
| `ad` | `la` ve `en`: TA2 terimi (yapı adlarındaki kurallarla; `KARARLAR.md`, 46. karar) |
| `esanlam` | İsteğe bağlı: `la` ve `en` eş anlamlıları |
| `degisken` | İsteğe bağlı, `true`: yapı her bireyde bulunmaz (TA2'de terim parantez içindedir); kartta ayrı listelenir, modelde halka olarak çizilir |
| `cinsiyet` | İsteğe bağlı: `erkek` ya da `kadin`; terim yalnız bir cinsiyete aitse |
| `denetlendi` | Ad FIPAT belgesiyle denetlendi mi; `false` ise işaret yalnız taslak görünümünde çıkar ve yayın kopyasına girmez (276. karar) |
| `noktalar` | Bir ya da iki nokta. `taraf`: çift kemikte `sag` ve `sol`, tek kemikte `tek`. `konum`: kemiğin yüzeyindeki nokta (metre, modellerle aynı düzen). `normal`: o noktadaki birim yüzey normali |

## quiz-yolu.json

Elle düzenlenir. Bölümler ve üniteler yoldaki sırayla durur; ünitenin yapıları kolaydan zora sıralıdır (188. karar).

```json
{
  "surum": 1,
  "haklar": "Tüm hakları saklıdır (LISANSLAR.md, 1. bölüm).",
  "bolumler": [
    {
      "id": "iskelet", "ad": { "tr": "İskelet", "en": "Skeleton" },
      "uniteler": [
        { "id": "buyuk-kemikler", "ad": { "tr": "Büyük kemikler", "en": "Major bones" }, "sahne": "sistem/iskelet", "yapilar": ["femur", "humerus", "tibia", "fibula"] }
      ]
    }
  ]
}
```

| Alan | İçerik |
|---|---|
| `id` | Bölümün ya da ünitenin kimliği: küçük harf, rakam ve tire. Ünitenin kimliği ilerleme kaydında kullanılır; değişirse o ünitenin sonucu kaybolur |
| `ad` | `tr` ve `en`: arayüz diline göre gösterilen ad |
| `sahne` | Ünitenin kurduğu hazır sahne, adresteki yazımıyla (`#/sahne/` sonrası): `sistem/kas`, `bolge/el/kemik/sag` |
| `yapilar` | Sorulabilecek yapıların kimlikleri (en az 4). Her biri adı yayında, sorulabilir (grup, ağsız ya da quiz dışı değil) ve o sahnede çizilen bir kayıt olmalıdır; `npm run dogrula` denetler. Sahnede başka yapıların altında kalıp tıklanamayan yapı sorulmaz |

## levhalar.json

Elle düzenlenir; kendi içeriğimizdir (tüm hakları saklıdır). Levhalar sayfada tarayıcıda, sayfanın indirdiği 3B modelden çizilir. Dosya yalnız hangi sahnenin hangi yönden çizileceğini ve hangi yapıların etiketleneceğini söyler (246-249, 278, 282, 283 ve 286. kararlar). Damar ve sinir levhalarında hangi alt katmanların çizileceğini de söyler; bu sahnede kemikler soluk bağlam olarak çizilir (281. karar). Kemik işareti ve yapışma levhalarında levhanın türünü ve çizilecek kemikleri söyler; sorulan öğeler işaret ve yapışma verisinden gelir (261-264 ve 279. kararlar). Levha ekranı ilk açılınca iner. Şeması `sema/levhalar.schema.json`, örneği `sema/ornek/levhalar.ornek.json`.

```json
{
  "surum": 1,
  "haklar": "Tüm hakları saklıdır (LISANSLAR.md, 1. bölüm).",
  "bolumler": [
    {
      "id": "ust-ekstremite", "ad": { "tr": "Üst ekstremite", "en": "Upper limb" },
      "levhalar": [
        { "id": "ust-ekstremite-kemikleri-on", "ad": { "tr": "Üst ekstremite kemikleri, önden", "en": "Bones of the upper limb, anterior view" }, "sistem": ["kemik"], "sahne": "bolge/ust-ekstremite/kemik/sag", "yon": "on" }
      ]
    }
  ]
}
```

| Alan | İçerik |
|---|---|
| `id` | Bölümün ya da levhanın kimliği: küçük harf, rakam ve tire. Levhanın kimliği adreste (`#/levha/<id>`) ve en iyi sonucun kaydında kullanılır |
| `ad` | `tr` ve `en`: arayüz diline göre gösterilen ad |
| `sistem` | Levhanın katalogda listelendiği sistemler: `kemik`, `kas`, `arter`, `ven`, `sinir` (en az biri, yinelenmeden). İlki levhanın asıl sistemidir; levha adresten açılınca katalog onu gösterir. Katalog önce sisteme, sonra bölüme göre dizilir; bölümler bölgedir (EasyAnat'taki gibi; 337. karar). İşaret levhaları `kemik`, yapışma levhaları `kas`; damar ve sinir levhalarında içerdikleri sistemler |
| `sahne` | Levhanın çizdiği hazır sahne, adresteki yazımıyla (`#/sahne/` sonrası): `bolge/el/kemik/sag`. Taraflı bölgelerde tek taraf çizilir |
| `yon` | Kameranın durduğu yan: `on`, `arka`, `sag`, `sol`, `ust`, `alt`. Çizim ortografiktir (derinlikle küçülme yoktur) |
| `taraf` | İsteğe bağlı. `sag` ya da `sol`. Levhada çift yapıların yalnız bu yanı çizilir; tek yapılar (omurlar) çizilir. Taraf seçilemeyen bölgenin sahnesi içindir; taraf seçilebilen bölgede taraf sahnenin adresinde yazılır ve `npm run dogrula` bu alanı orada kabul etmez. Örnek: boyun kökü levhasında `{ "sahne": "bolge/boyun/damar-sinir", "taraf": "sag" }` (286. karar) |
| `yapilar` | İsteğe bağlı. Etiketlenecek ve sorulacak yapıların kimlikleri (en az 4). Her biri adı yayında, sorulabilir ve levhada çizilen bir kayıt olmalı ve etiket seçkisinde kalmalıdır: bölümü olduğu bir yapı levhada etiketlenmez; bütün ağları kapsadığı başka adaylarda kalan bir yapı da etiketlenmez (`npm run dogrula`; 248 ve 280. kararlar). Liste yalnız etiketleri ve soruları sınırlar; öbür sorulabilir yapılar çizilir ve dokununca adlarıyla tanınır. Verilmezse levhada yeterince görünen bütün sorulabilir yapılar etiketlenir |
| `gizli` | İsteğe bağlı. Bu levhada hiç çizilmeyen yapıların kimlikleri. Kapsadıkları kayıtlarla (bölümleri, grubun üyeleri) birlikte çıkarlar; arter, ven ve sinirin dalları ayrı yapıdır, gövdeyle birlikte çıkmaz (281. karar). Her biri sahnede çizilen bir kayıt olmalıdır. Örnekler: üstten bakılan ayak levhasında ayak sırtını örten tibia ve fibula; gövde kaslarının orta ve derin katman levhalarında üstteki kaslar (278. karar); bacak damar ve sinir levhalarında bel omurları (282. karar) |
| `kadrajDisi` | İsteğe bağlı. Çizilen ama levhanın çerçevesini belirlemeyen yapıların kimlikleri. Çerçeve öbür yapılara göre kurulur, uzun kenarının %12'si kadar genişletilir; bu yapılar kenarda kesilir. Her biri levhada çizilen bir kayıt olmalıdır. Örnekler: el levhalarında radius ve ulna; omuz levhalarında humerus ve kola inen sinirler (283. karar) |
| `tur` | İsteğe bağlı. `isaret` ya da `yapisma`. Verilirse yapılar etiketlenmez; levhada çizilen kemiklerin işaretleri (`isaretler.json`) ya da origo ve insersiyo alanları (`yapisma.json`) etiketlenir ve sorulur. Bu levhada `yalniz` zorunludur, `yapilar` verilmez. `npm run dogrula` çizilen kemiklerde en az 4 işaret ya da alan olduğuna bakar (262. karar) |
| `yalniz` | İsteğe bağlı. Levhada yalnız çizilecek kayıtların kimlikleri; kapsadıkları kayıtlarla birlikte çizilir, sahnenin öbür yapıları çizilmez. Saydam sistem (damar ve sinir sahnesinde iskelet) soluk bağlam olarak yine çizilir. Her biri levhada çizilen bir kayıt olmalıdır. Örnekler: `{ "tur": "isaret", "yalniz": ["radius", "ulna"] }`; omuz, el ve diz arkası levhalarında çizilecek damarlar ve sinirler (283. karar) |
| `katmanlar` | İsteğe bağlı. Levhada çizilecek alt katmanlar, `sistem/alt` yazımıyla: `dolasim/arter`, `dolasim/ven`, `sinir/sinir`. Verilirse sahnenin opak sistemlerinden yalnız bu alt katmanların yapıları çizilir, etiketlenir ve sorulur; saydam sistem soluk bağlam olarak yine çizilir. Her alt katman var olmalı ve sahnede çizilmelidir; `yapilar` listesindeki her yapı süzgeçten geçmelidir (`npm run dogrula`; 281. karar). Örnek: `{ "sahne": "bolge/ust-ekstremite/damar-sinir/sag", "katmanlar": ["dolasim/arter"] }` |

## hareketler.json

Elle düzenlenir; kendi içeriğimizdir (tüm hakları saklıdır). Hareket sahnesindeki eklemlerin hareket açıklıkları, her değerin kaynağı ve sayfasıyla (203. karar). Dosya ilk açılışta inmez; hareket paneli ilk açılınca iner. Şeması `sema/hareketler.schema.json`.

```json
{
  "surum": 1,
  "haklar": "Tüm hakları saklıdır (LISANSLAR.md, 1. bölüm).",
  "eklemler": [
    {
      "id": "diz", "dogrulandi": false,
      "hareketler": [
        { "hareket": "fleksiyon", "aci": 120, "not": { "tr": "…", "en": "…" }, "kaynak": { "eser": "Gray's Anatomy, 43. baskı (2026)", "sayfa": "1502" } },
        { "hareket": "ekstansiyon", "aci": 10, "aralik": "5–10", "kaynak": { "eser": "Gray's Anatomy, 43. baskı (2026)", "sayfa": "1502" } }
      ]
    }
  ]
}
```

| Alan | İçerik |
|---|---|
| `id` | Eklemin kimliği; kas kartlarındaki eklem kimliğidir (`kartlar.json`, `kasTerimleri.eklemler`) ve `site/js/hareket.js` içindeki tariflerden birine karşılık gelir |
| `dogrulandi` | Sahibinin onayı. Onaysız eklemin sahnesi yalnız taslak görünümünde görünür ve eklem yayın kopyasına girmez (276. karar). Yalnız sahibi çevirir |
| `hareket` | Hareketin kimliği (`kasTerimleri.hareketler`); eklem tarifindeki bir eksenin artı ya da eksi ucu olmalıdır |
| `aci` | Anatomik duruştan derece (1-180); sürgünün o yöndeki ucu |
| `aralik` | Kaynak bir aralık veriyorsa yazıldığı gibi; `aci` aralığın üst ucudur |
| `not` | İsteğe bağlı açıklama, Türkçe ve İngilizce |
| `kaynak` | Eser ve sayfa |

## goruntuleme.json

`veri-hatti/goruntu-hazirla.py` üretir; elle düzenlenmez. Görüntüleme setlerinin listesi ve etiketleri (`KARARLAR.md`, 227-234). Görüntü ve etiket hacimleri kesit bloklarına bölünmüş dosyalarda (`site/goruntuleme/<set>/`) durur; kaynaklarının lisansını taşır. Bu dosya CC BY-SA 4.0'dır. İlk açılışta inmez; sayfa onu ilk kart ya da görüntüleme ekranı açılınca indirir (274. karar). Şeması `sema/goruntuleme.schema.json`.

```json
{
  "surum": 1,
  "lisans": "…",
  "setler": [
    {
      "ad": "bt-karin-pelvis", "tur": "BT", "bolge": "karin-pelvis",
      "baslik": { "tr": "Karın ve pelvis BT", "en": "Abdomen and pelvis CT" },
      "inceleme": "s0108", "boyut": [288, 255, 293], "aralik": [1.5, 1.5, 1.5],
      "kodlama": [[0, -1000], [80, -200], [230, 300], [255, 1800]],
      "dosyalar": { "blok": 4, "bloklar": [{ "dosya": "bt-karin-pelvis/blok-000.u8.gz", "bayt": 412345 }, …] },
      "kaynak": { "ad": { "tr": "…", "en": "…" }, "yazar": { "tr": "…", "en": "…" }, "adres": "https://doi.org/…", "lisans": "CC BY 4.0", "degisiklik": { "tr": "…", "en": "…" } },
      "etiketler": [
        { "no": 1, "sinif": "kidney_left", "yapi": "ren", "taraf": "sol", "kategori": "organ", "renk": "#c46a4f",
          "merkez": [190, 170, 120], "kutu": [170, 140, 90, 215, 200, 150], "voksel": 52000 }
      ]
    }
  ]
}
```

| Alan | İçerik |
|---|---|
| `boyut` | Hacmin x, y, z boyutu (voksel). x hastanın sağından soluna, y önden arkaya, z yukarıdan aşağıya; dosyada z-y-x sırasıyla durur |
| `aralik` | Voksel aralığı (mm) |
| `kodlama` | 8 bitlik kodun HU karşılığı: (kod, HU) kırılma noktaları, aralarında doğrusal |
| `dosyalar` | Hacmin aksiyel kesit blokları: bir bloktaki kesit sayısı (`blok`) ve gzip'li blok dosyaları (taban adresine göre) ile bayt boyutları. Her blok dosyasında önce görüntünün, sonra etiketin o kesitleri durur (316. karar) |
| `kaynak` | Setin kaynağı: adı, yazarı ve değişiklik notu iki dilli (`tr`, `en`; ekrandaki kaynak satırı arayüz dilini izler), adres ve lisans |
| `etiketler[].no` | Etiket hacmindeki değer (1-255) |
| `etiketler[].sinif` | Veri setindeki sınıf adı |
| `etiketler[].yapi`, `taraf`, `ekYapilar` | Bağlandığı yapı kaydı; ek yapılar aramada da bulunur, etiketin adı onlarla birlikte yazılır ("Medulla spinalis / Cauda equina") |
| `etiketler[].yaklasik` | Sınıf yapıdan biraz farklı bir bölgeyi kapsar; ekranda not çıkar, quizde soru olmaz |
| `etiketler[].sorulmaz` | Tek tek omur ya da kaburga: quizde ne soru ne seçenek olur (239. karar) |
| `etiketler[].yer`, `etiketler[].kesim` | Etiketin üzerinde durduğu yapı ve onun medial ya da lateral bölümü (`medialis`, `lateralis`); TA2'de bölgeye özgü terimi olmayan eklem kıkırdağı gibi etiketlerin adı bunlarla yazılır (320. karar) |
| `kaynak.not` | Ek atıflar ve kaynağın istediği teşekkür ya da uyarı; kaynak satırının altında yazar |
| `olcekBilinmiyor` | `true` ise kaynak voksel boyunu vermez; `aralik` eş yönlü bir varsayımdır (oranlar doğrudur) ve sayfa bu sette mm yazmaz (321. karar) |
| `pencere` | Setin ilk açılan penceresi (`yumusak`, `kemik`, ...); yoksa türün ilk penceresi (321. karar) |
| `ekSetler` | Kaydı kendi klasöründeki `set.json` dosyasında duran setlerin yolları (`site/goruntuleme/` altına göre). Ticari olmayan lisanslı setler böyle ayrı durur; dosya `{ "surum", "lisans", "set" }` biçimindedir ve `set` yukarıdaki set kaydıdır (320. karar). Sayfa listeyi indirince bunları da indirir |
| `etiketler[].merkez`, `kutu`, `voksel` | Görünür vokselin ortancası, sınır kutusu ve sayısı |

## Kurallar

- **Yayın görünümü** (`KARARLAR.md`, 48. karar): adı yayınlanabilen her yapı seçilebilir, aranabilir ve quizde sorulabilir. Ad yayınlanabilir sayılır: TA2 terimi denetlenmişse (`denetlendi: true`) ya da kalıbı onaylanmışsa. Öbür yapılar gri bağlam olarak çizilir. Türkçe ad yalnız onaylıysa görünür. Türkçe arayüzde başlıkta her zaman Latince ad durur, onaylı Türkçe ad varsa altında çıkar (159 ve 167. kararlar). Taslakların hepsi yalnız `?taslak=1` ile görünür.
- **Yayın kopyası** (42, 224 ve 276. kararlar): `veri-hatti/yayin-verisi.mjs` yedi dosyayı süzer. Denetlenmemiş adlar, onaylanmamış Türkçe adlar, onaylanmamış kalıpla kurulmuş adlar, onaylanmamış kartlar ve atlas kartları, düzenleme notları, onaylanmamış eklemlerin hareket açıklıkları, yeri kuşkulu yapışma alanları ve adı denetlenmemiş kemik işaretleri kopyaya girmez; yapı kaydı, model eşlemesi ve kart dosyasının tabloları kalır. Böylece yayın kopyasında taslak görünümü (`?taslak=1`) de yalnız onaylı içeriği gösterir.
- Onaylı kartta en az bir `kaynak` bulunur.
- `taraf: "cift"` olan ve modeli bulunan kayıtta `model.aglar` içinde `<id>_sag` ve `<id>_sol` bulunur; tek yapıda ağın adı kimliğin kendisidir.
- Kimlik Latince addan türer; terim FIPAT tablosundaysa oradaki addan (`VERI-HATTI.md`, terim hattı 1. adım). Bu yüzden kimlik, ad FIPAT belgesiyle denetlenince kesinleşir. Kesinleştikten sonra değişmez; ilerleme kayıtları ve bağlantılar kimliğe dayanır.
- `ad.la` TA2'nin terimidir. Yerleşik kullanım farklıysa eş anlamlılarda tutulur (örnek: `ad.la` Os femoris, eş anlamlı Femur) ve aramada, quiz cevaplarında kabul edilir (19 ve 38. kararlar).
- Her kaydın adı bulunur: ya `yapilar.json` içinde TA2 terimi, ya `adlar.json` içinde kalıpla kurulmuş ad. Tabloda karşılığı olmayan ve bir kalıba oturmayan nesneye ad uydurulmaz (47. karar).

## Doğrulama

```bash
npm run dogrula
```

Betik (`veri-hatti/dogrula.mjs`) beş dosyayı şemalarına karşı denetler (bağımlılık gerektirmeyen `veri-hatti/sema-dogrula.mjs` ile), `yapilar.json` dosyasının üretim betiğinin çıktısıyla aynı olduğuna, kimliklere, üst bağlantılara, ağ adlarına, terim tablolarına, model dosyalarına ve boyut bütçesine bakar. Yapışma dosyasının eşleme tablosundan yeniden üretilen hâliyle aynı olduğunu, kayıtlarını ve kemiklerini, modeldeki alanlarla aynı olduğunu da denetler. İşaret dosyasında da tablodan yeniden üretilen hâliyle aynı olduğuna, kimliklere, kemiklere, noktaların yanına ve normallerine, denetlenmiş adların terim tablosuyla aynı olduğuna bakar. Kas kartlarında kartın bir kas kaydında durduğunu, andığı sinirlerin ve hareket kodlarının tablolarda bulunduğunu, sinir tablosunun bağlandığı kayıtların sinir olduğunu ve kart dosyasının kas kartı eşleme tablosuyla uyuştuğunu denetler. Simülatör dosyaları depoda olmadığı için kas kartlarının simülatörle aynı olduğu burada değil, üretim betiğinde denetlenir. Aynı denetimler `npm test` içinde de çalışır.
