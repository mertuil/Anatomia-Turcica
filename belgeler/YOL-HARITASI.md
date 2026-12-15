# Yol haritası

Hedef, `HEDEF-OZELLIKLER.md` içindeki listenin tamamıdır. Fazlar aşağıdaki sırayla kurulur ve her fazın sonunda yayınlanabilir bir sürüm kalır. Sıra 6 Aralık 2026'da yenilendi (`KARARLAR.md`, 35. karar). Fazların içeriği sahibinin önceliklerine göre değişebilir; değişiklik `KARARLAR.md` dosyasına yazılır.

| Faz | İçerik | Bitti sayılır |
|---|---|---|
| 0. Kurulum | `site/` iskeleti, depoda three.js, yerel sunucu, boş sahne, veri doğrulama | Bitti |
| 1. İskelet (ilk dilim) | Kemikler ayrı ağlar olarak; seçme, vurgulama, izole etme; üç dilli ad kartı; arama; "Göster" quizi | Bitti (6 Aralık 2026); yayında (9 Aralık 2026) |
| 2. Bütün sistemler ve keşif araçları | Kaslar, eklemler ve bağlar, arterler, venler, sinirler, lenfatikler, organ sistemleri; katman paneli ve saydamlık; sistem ve bölge sahneleri; aramadan yapı ekleme; iki yapıyı karşılaştırma; sahnedeki yapıların listesi; sahne quizi; açık ve koyu görünüm; hata bildirme | Bitti (7 Aralık 2026); yayında (9 Aralık 2026) |
| 3. Kartlar ve kas ayrıntısı | Kemik, kas, damar, sinir, organ ve diş kartları; kas yapışma haritaları; kemik işaretleri | Bitti (7 Aralık 2026); yayında (9 Aralık 2026). Öbür kartların metni sahibinin metinleriyle koşut yürür |
| 4. Quiz | Ünitelere bölünmüş yol, serbest ve süreli mod, günlük quiz, puan, günlük hedef ve seri | Bitti (7 Aralık 2026); yayında (9 Aralık 2026) |
| 5. Kesit ve hareket | Üç düzlemde kesit görünümü; eklem hareketleri ve katılan kaslar | Bitti (7 Aralık 2026); yayında (9 Aralık 2026). Açıklık değerleri sahibinin onayını bekliyor |
| 6. Görüntüleme | Etiketli BT ve MR; etiketsiz normal incelemeler; gerçek kesitler; görüntüleme quizleri | En az bir bölge için etiketli kesit seti var. Bitiş ölçütü sağlandı (7 Aralık 2026): karın ve pelvis için etiketli BT seti, bel omurgası ve karın için etiketli MR setleri, karttan kesite geçiş ve görüntüleme quizi var (`KARARLAR.md`, 227-236). Beyin ve diz MR'ı, etiketsiz incelemeler ve gerçek kesitler sırada |
| 7. Levhalar ve voksel | 2B levhalar (keşfet, adlandır, bul); voksel görünümü | En az bir bölgenin levhaları oynanabiliyor. Bitti (8 Aralık 2026); yayında (9 Aralık 2026). Levha listeleri sahibinin gözden geçirmesini bekliyor |
| Yayın hazırlığı | Elle çalışan yayın iş akışı; taslakların çıkarıldığı yayın kopyası; Pages ve alan adı ayarlarının adımları (`YAYIN.md`) | Bitti. İlk yayın 9 Aralık 2026'da yapıldı (`KARARLAR.md`, 295). Site deposundaki yönlendirme ve araç kartı sahibinin onayını bekliyor |
| 8. Ön yüz | Arayüzün düzeni, menüleri ve davranışı EasyAnat'taki gibi: altta (telefonda) ya da üstte (geniş ekranda) gezinme çubuğu; Keşfet, Görüntüleme, Quiz ve Diğer ekranları; Sistemler paneli; önizleme kesitiyle açılan görüntüleme; yol olarak açılan quiz (`KARARLAR.md`, 296-305) | Bitti (10 Aralık 2026); yayın sahibinin onayını bekler. Bitiş ölçütü: her ekran EasyAnat'la yan yana karşılaştırılmış ve kalan farklar listelenmiş; sınamalar geçiyor; ilk açılış 5 MB'ın altında. Dört ekranı sahibi tek tek onayladı (310-313), eksik özellikler kuruldu (314). Kalan farklar: `ON-YUZ-FARKLAR.md`. İlk açılış 3,1 MB, 304 sınama geçiyor |
| 9. İnternetsiz çalışma | İlk açılıştan sonra sayfanın internetsiz de çalışması | Bitti (15 Aralık 2026; `KARARLAR.md`, 493). Klasik Service Worker (`site/sw.js`) ve `site/js/cevrimdisi.js` kuruldu |

İçerik işi (Türkçe adların onayı, kart metinleri) bu sıraya koşut yürür.

## 2. fazın iç sırası ve bitiş ölçütleri

Sıra, her adımın sonunda sayfada görülür bir yenilik olacak biçimdedir:

1. **Yeni kararların uygulanması** (`KARARLAR.md`, 36-57): veri dosyalarının ayrılması, adların Z-Anatomy tablosundan alınması ve FIPAT belgesiyle doğrulanması, onay kuralının daralması, sternumun üç bölüme ayrılması, sayfadaki lisans metninin yenilenmesi. Bu adımın sonunda iskelet Latince ve İngilizce adlarıyla seçilebilir.
2. **Sistemler tek tek eklenir:** kaslar; eklemler ve bağlar; arterler ve venler; sinirler; lenfatikler; solunum, sindirim, ürogenital, endokrin ve duyu organları. Katman paneli ikinci sistemle birlikte gelir. Her sistem eklendiğinde sayfa gösterilir.
3. **Keşif araçları:** sistem ve bölge sahneleri, aramadan yapı ekleme, karşılaştırma, sahnedeki yapıların listesi, sahne quizi, açık ve koyu görünüm, hata bildirme.

**Durum (7 Aralık 2026):** Üç adım da bitti; 2. faz bitti ve yayın sahibinin onayını bekliyor. 2. adımda kaslar, eklemler ve bağlar, dolaşım, lenf sistemi, sinir sistemi (beyin dahil), solunum, sindirim, ürogenital ve endokrin sistemler ile duyu organları eklendi; katman paneli kaslarla birlikte geldi. Kaynakta modeli olmayan yapılar eksiktir (`KARARLAR.md`, açık karar 38). 3. adımda sistem ve bölge sahneleri, iki yapıyı karşılaştırma, sahnedeki yapıların listesi, açık ve koyu görünüm ve hata bildirme yolu kuruldu (`KARARLAR.md`, 141-151); aramadan yapı ekleme ve sahne quizi 2. adımda gelmişti. Aşağıdaki ölçütler sağlanıyor: telefonda ilk açılış 4,44 MB (sınır 5 MB); bütün modeller birlikte 23,78 MB, en büyük dosya ayrıntılı kas modeli (5,78 MB), yani `YAYIN.md` bütçesinin içinde. Sırada 3. faz var; iç sırası aşağıda.

Faz şu durumda bitmiş sayılır:

- İskelet dahil bütün sistemlerin yapıları sahnede; her yapı Latince ve İngilizce adıyla seçilebiliyor, aranabiliyor ve quizde sorulabiliyor.
- Katman paneliyle sistemler ve alt katmanlar açılıp kapanıyor, saydamlıkları ayarlanıyor.
- Telefonda ilk açılış 5 MB sınırının altında kalıyor; öbür sistemler istendiğinde yükleniyor. `YAYIN.md` içindeki boyut bütçesi aşılıyorsa seçenekleriyle sahibine bildirilmiş.
- Her sistemin adları FIPAT belgesiyle karşılaştırılmış; farklar düzeltme tablosunda (46. karar).
- Kaynağı ya da lisansı ayrı olan parçalar ayrı model dosyalarında ve atıflarıyla alınmış: beyin parçaları (52 ve 55. kararlar), ticari olmayan lisanslı böbrek (54. karar; iç kulak 7 Aralık 2026'da IE-Map'le değiştirildi, 175. karar); Z-Anatomy'de olmayan yapılar kaynak başına ayrı dosyalarda (179. karar). `LISANSLAR.md` 3. bölüm ve "Kaynaklar ve lisans" sayfası buna göre güncel.
- Sınamalar ve veri doğrulaması geçiyor.

## 3. fazın iç sırası ve bitiş ölçütleri

Sıra, 2. fazdaki gibi her adımın sonunda sayfada görülür bir yenilik olacak biçimdedir (`KARARLAR.md`, 152). Önce kaynak modelde hazır duran ve içerik onayı beklemeyen veriler gelir; kart metinleri sahibinin kaynak ve onay kararlarıyla koşut yürür.

1. **Kas yapışma alanları.** Z-Anatomy'nin `2: Muscular insertions` koleksiyonundaki 705 alan (origo ve insersiyo, sağ ve sol; her biri üzerinde durduğu kemiğe bağlı) ayrı bir model dosyasına alınır ve kas kayıtlarına bağlanır. Kas seçilince origo ve insersiyo alanları kemikte iki ayrı renkle görünür; kemik seçilince ona tutunan kaslar listelenir. Kaynaktaki 167 kas adının 144'ü kas eşleme tablosunda birebir vardır; kalanlar (bölümleriyle modellenmiş kaslar, ortak kirişler, kas grupları) kural dosyasıyla bağlanır.
2. **Kemik işaretleri.** İskelet koleksiyonundaki 974 etiket ve işaret çizgileri incelenir; TA2 terimi olan işaretler kemik üzerinde noktalar ve kartta liste olarak gösterilir. Latince ve İngilizce adlar TA2 tablosundan gelir ve FIPAT belgesiyle karşılaştırılır (46. karar); Türkçe adlar onay bekler.
3. **Kart iskeleti.** Kemik, kas, damar, sinir, organ ve diş kartlarının bölümleri kurulur. Veriden çıkan bilgiler hemen görünür: bölge, üst ve alt yapılar, kasın yapışma yerleri, kemiğe tutunan kaslar, kemik işaretleri. Metin bölümleri (özet, innervasyon, fonksiyon, klinik notlar) sahibinin onayladığı metinlerle dolar (49. karar). Terim dili seçimi 159. karara göre değişir: Türkçe seçiliyken başlıkta Latince ad, altında onaylı Türkçe ad görünür; aynı düğme arayüz dilini de değiştirir.
4. **Kas kartlarının içeriği.** Üst ve alt ekstremite kaslarının origo, insersiyo, innervasyon ve fonksiyon bilgisi. Kaynak, sahibinin kararıyla kas simülatöründeki 102 onaylı kayıttır (158. karar): origo, insersiyo, sinir, hareket, klinik ve kaynak bilgisi metni değiştirilmeden korumalı kart dosyasına aktarılır ve onaylı işaretlenir.
5. **Öbür kartların içeriği:** kemik (ilk set 17. kararda), damar, sinir, organ ve diş kartları. İçerik işi olduğu için sıraya koşut yürür.

**Durum (7 Aralık 2026):** İlk dört adım bitti; bitiş ölçütleri karşılandı ve 3. faz yayın için sahibinin onayını bekliyor. 5. adım (öbür kartların metni) sahibinin metinleriyle koşut yürür. Adımların ayrıntısı aşağıdadır.

1. adım bitti (`KARARLAR.md`, 154-157). Kaynaktaki 705 alan nesnesinden 677'si alındı, kaynakta tek yanı olan 23 alanın öbür yanı aynalandı, 28'i gerekçesiyle dışarıda kaldı; model 700 alandır ve 167 kayda bağlıdır. Kas seçilince origo kırmızı, insersiyo mavi görünür; kemik seçilince kartta ona tutunan kaslar ve bağlar listelenir. Üst ekstremitede 40 kastan 36'sının, alt ekstremitede 54 kastan 50'sinin alanı var (kas başları ve bölümleriyle birlikte 60 kayıttan 55'inin ve 63 kayıttan 59'unun). Eksikler kaynakta alanı olmayan kaslardır: el ve ayağın bazı küçük kasları (m. abductor pollicis brevis, m. opponens pollicis, mm. lumbricales, mm. interossei palmares ve dorsales pedis, m. quadratus plantae) ve m. adductor brevis; kaynakta bazı insersiyolar da yoktur (m. latissimus dorsi, m. teres major ve m. coracobrachialis'in humerustaki alanları gibi). 57 alanın türü sahibinin onayını bekliyor ve gri görünüyor (açık karar 45). Yapışma verisi ilk açılışta inmiyor; ilk açılış 4,46 MB. Birden çok kemiğe yayılan alanların bütün kemiklerinin kartında listelenmesi sonraki bir iştir (155. karar).

2. adım da bitti (`KARARLAR.md`, 163-166). İskelet koleksiyonundaki 974 etiketten 283'ü kemik işareti olarak alındı; 28 kemikte 526 nokta var (çift kemiklerde sol noktalar aynayla bulundu). İşaretlerin 284 terimi FIPAT belgesinden iki bağımsız okumayla geçirildi, iki okuma her terimde aynıydı; 283 işaretin hepsinin adı denetlenmiş olarak yayında.
- **Gösterim.** Kemik seçilince işaretleri sarı noktalar olarak görünür, kartta kemiğe göre gruplanmış bir liste çıkar. Değişken işaretler (4) ayrı durur.
- **Seçim.** Listeden bir işaret seçilince kamera işaretin bulunduğu yüze döner, adı noktanın yanında yazar. İşaret o yönden başka bir kemiğin arkasında kalıyorsa açıkta kaldığı en yakın yön seçilir.
- **Eksik.** Konumu kaynakta belirsiz olan 265 etiket alınmadı; bunların çoğu kafatası kemiklerinde ve omurlardadır. Bu yüzden işaretlerin çoğu ekstremite kemiklerinde ve os sacrum'dadır. Kafatasının ve omurların işaretlerine nokta bulmak sonraki bir iştir.
- **İndirme.** İşaret verisi ilk açılışta inmiyor; ilk açılış 4,49 MB.

3. adım da bitti (`KARARLAR.md`, 167 ve 168).
- **Dil.** Terim dili seçimi arayüz diliyle birleşti. Üst çubukta tek düğme var: TR ve EN. Türkçe arayüzde başlıkta Latince ad, onaylı Türkçe ad varsa altında görünür; İngilizce arayüzde adlar İngilizcedir. Latince ad kartta ve aramada her zaman kalır. Bugün onaylı Türkçe ad olmadığı için yayında Türkçe ad görünmüyor.
- **Kart.** Bölümlerin sırası her türde aynıdır: adlar, eylemler, künye, veriden çıkan bölümler (işaretler, yapışma yerleri, tutunan kaslar), onaylı kart metni ve kaynakları. Künyeye "Alt yapılar" satırı eklendi: TA2'de yapının altında duran kayıtlar bağlantı olarak listelenir.
- **Sonraki adımlar.** Kasa özgü bölümler 4. adımda, öbür kartların metinleri 5. adımda gelir.
- **İndirme.** İlk açılış 4,50 MB.

4. adım da bitti (`KARARLAR.md`, 169).
- **Kaynak.** Sahibinin kas simülatöründeki 102 onaylı kaydın origo, insersiyo, sinir, hareket, klinik ve kaynak bilgisi metni değiştirilmeden kart dosyasına aktarıldı ve onaylı işaretlendi. Kayıtların 99'u bu depodaki kas kayıtlarına bağlandı. Üç kasın (m. palmaris brevis, m. psoas minor, m. articularis genus) Z-Anatomy modelinde de bizde de kaydı olmadığı için kartı açılmadı (açık karar 46).
- **Kart.** Kas kartında künyeden sonra Origo, İnsersiyo, Sinir ve Hareket bölümleri gelir; etiketler ve gösterim simülatördekini izler. Kasların andığı 40 sinirin 32'si bizdeki sinir kaydına bağlantıdır. Kartlar onaylı olduğu için yayın görünümünde de görünür.
- **İndirme.** Kas bilgisi kart dosyasındadır; ilk açılış 4,61 MB.

Sahibinin bu faz için verdiği iki iş:
- **Türkçe taslaklar.** Yerleşik Türkçe adı olan 179 yapıya taslak yazıldı; Türkçe taslak sayısı 354 oldu (`KARARLAR.md`, 160 ve 170). Taslaklar onay bekler; yalnız taslak görünümünde görünür.
- **Eksik yapılar.** Z-Anatomy'de olmayan yapılar için açık kaynaklar araştırıldı (`KARARLAR.md`, 162 ve 171; rapor: `belgeler/EKSIK-YAPILAR.md`). Ileum, Rectum ve Corona ciliaris (BodyParts3D), kadın iç genital organları ve Caecum (HRA), yarım daire sistemi (IE-Map) ve Ligamentum patellae (SPL diz atlası) için lisansı uygun kaynak var; hiçbiri depoya alınmadı. Canalis analis, dış genital organlar, koku bölgesi ve lenf damarları için uygun kaynak bulunamadı. Hangi kaynakların alınacağı sahibinin kararını bekler (açık karar 47). *Uygulandı (7 Aralık 2026; `KARARLAR.md`, 172-185):* Ileum, Corona ciliaris, kadın iç genital organları (ayrı alt katman) ve IE-Map'in iç kulağı modelde; ticari olmayan lisanslı iç kulak çıkarıldı; Z-Anatomy'nin "Sigmoid colon" ağı Rectum'a bağlandı; Ligamentum patellae, üç kas ve Colon sigmoideum ağsız kayıt olarak kartlarıyla aramada. Caecum açık soru (açık karar 50).

Öbür kartların metni (5. adım) sahibinin metinleriyle koşut yürür.

Faz şu durumda bitmiş sayılır:

- Üst ve alt ekstremite kasları kartlarıyla görülebiliyor; kartlarda yalnız sahibinin onayladığı metinler var.
- Kasların yapışma alanları kemik üzerinde görülüyor; en az bir kemiğin işaretleri noktalar ve liste olarak var.
- Yapışma ve işaret verisi ilk açılışta inmiyor; telefonda ilk açılış 5 MB sınırının altında kalıyor.
- Sınamalar ve veri doğrulaması geçiyor.

## 4. faz: quiz

**Durum (7 Aralık 2026):** Bitti; yayın sahibinin onayını bekler (`KARARLAR.md`, 186-193).

- **Ana sayfa.** Quize girilince düzey, toplam puan, seri ve günlük hedef görünür; altında günlük quiz, quiz yolu ve serbest quiz. Yol ve serbest quiz süreli oynanabilir (soru başına 20 saniye).
- **Yol.** Altı bölüm, 24 ünite (`site/veri/quiz-yolu.json`): iskelet, kaslar, eklemler, damarlar ve sinirler, beyin ve duyu organları, iç organlar (beş ünite 7 Aralık 2026'da eklendi: bağlar, lenf düğümleri, beyin ve beyin sapı, duyu organları, endokrin bezler; `KARARLAR.md`, 209-210). Her ünite kendi hazır sahnesini kurar ve listesindeki yapılardan o sahnede tıklanabilenleri sorar. Bölümün ilk ünitesi açıktır; sıradaki ünite bir öncekini en az %80 doğruyla geçince açılır. 24 ünitenin hepsi yerelde kuruldu; her birinde 7-16 yapı tıklanabiliyor.
- **Günlük quiz.** Tarihten seçilen bir ünite, herkese aynı sorular; günde bir kez, puanlar iki kat.
- **Saklama.** Puan, günlük kayıtlar, ünite sonuçları ve yarım kalan tur tarayıcıda durur; hesap yoktur.
- **İndirme.** Yol dosyası quize ilk girişte iner; ilk açılış değişmedi.

Faz şu durumda bitmiş sayılır:

- Yol baştan sona oynanabiliyor: her ünite kuruluyor, soruları sahnede tıklanabiliyor, geçilince sıradaki açılıyor.
- Serbest ve süreli tur, günlük quiz, puan, düzey, günlük hedef ve seri çalışıyor; sayfa yenilenince kaybolmuyor.
- Sınamalar ve veri doğrulaması geçiyor (yolun her yapısı sahnesinde çiziliyor).

## 5. faz: kesit ve hareket

**Durum (7 Aralık 2026):** Bitti; yayın ve hareket açıklıklarının onayı sahibini bekler (`KARARLAR.md`, 201-208; açık kararlar 55-58).

- **Kesit.** Model transvers, koronal ve sagital düzlemde kesilir; düzlemin yeri sürgüyle değişir, öbür yarı gösterilebilir, kamera kesit yüzüne döndürülebilir. Kesilen yüzler açık renkle görünür.
- **Eklem hareketleri.** Omuz, dirsek, ön kol, el bileği, kalça, diz ve ayak bileği; sağ ve sol. Sürgü ya da "Oynat" ile kemikler eklemin ekseni çevresinde döner. Panelde hareketin açıklığı kaynak ve sayfasıyla, hareketi yapan kaslar rolüyle (kas kartlarından) ve eklemi sağlamlaştıranlar durur; sahnede kas çizgileri kemikle birlikte uzayıp kısalır.
- **İndirme.** Kodu ve verisi panel ilk açılınca iner; ilk açılış 4,70 MB.

Faz şu durumda bitmiş sayılır:

- Model üç düzlemde kesilebiliyor (sağlandı).
- En az bir eklem için hareket sahnesi var (yedi eklem; yayında görünmeleri açıklık değerlerinin onayına bağlı).
- Sınamalar, tip denetimi ve veri doğrulaması geçiyor; ilk açılış 5 MB'ın altında.

## 7. faz: levhalar ve voksel

**Durum (8 Aralık 2026):** Bitti. Yayın ve levha listelerinin gözden geçirilmesi sahibini bekler (`KARARLAR.md`, 246-267; açık kararlar 63-65).

**Yeni levhalar** (`KARARLAR.md`, 269 ve 278-294): Gövde kasları ile femurun, tibia ve fibulanın yandan bakışları eklendi. Kol, bacak ve ayak için arter, ven ve sinir levhaları eklendi. Omuz, el, diz arkası ve boyun kökü için damar ve sinir levhaları eklendi. Baş ve gövde için arter, ven ve sinir levhaları eklendi; bunlar boyun yapılarını da çizer. Kalp ve akciğer damarları için dört levha, v. portae hepatis ve kolları için bir levha eklendi. Levha adları sahibinin isteğiyle düzeltildi (293). Yeni levhaların listeleri sahibinin gözden geçirmesini bekler (açık kararlar 66-70).

- **Levhalar.** Üç bölümde 58 levha: üst ekstremite, alt ekstremite, baş ve gövde. Gövde kasları önden ve arkadan üç katmanda (yüzeyel, orta, derin), bir de yandan çizilir. Kolun, bacağın ve ayağın arterleri, venleri ve sinirleri ayrı levhalardadır; bu levhalarda kemikler soluk çizilir. Omuz, el, diz arkası ve boyun kökü levhalarında bölgenin damarları ve sinirleri birlikte çizilir; boyun kökünde yalnız sağ yan çizilir. Başın arterleri, venleri ve sinirleri yandan (beyin arterleri alttan), gövdeninkiler önden ayrı levhalarda çizilir. Kalbin damarları önden, arkadan ve alttan; akciğer damarları arkadan; v. portae hepatis ve kolları önden çizilir. Levhalar görüntü dosyası değildir; sayfa indirdiği 3B modelden dik izdüşümle çizer. Keşfet kipinde adlar levhanın iki yanına yazılır, dar ekranda numarayla gösterilir. Dokunulan yapının adı ve kartı açılır. Bul ve Adlandır kiplerinde on soruluk tur oynanır; her levha ve kip için en iyi sonuç saklanır.
- **Kemik işareti ve yapışma levhaları.** İki bölümde 28 levha: humerus, radius ve ulna, scapula, femur, tibia ve fibula önden ve arkadan; femur, tibia ve fibula ayrıca yandan; os coxae yandan ve içten. Sorulan öğeler doğrulanmış işaret ve yapışma verisinden gelir. İşaretler noktayla, origo ve insersiyo alanları türün rengiyle çizilir; levhanın altında verinin kaynağı yazar.
- **Küp görünümü.** Araç çubuğundaki düğme, görünen yapıları sahneye hizalı küplerle çizer. Üç küp boyu var; bütün iskelette yaklaşık 26, 13 ve 6,6 mm. Seçim, gizleme, kesit ve saydamlık küplerde de çalışır, küplere tıklanarak yapı seçilir.
- **Levhanın kaynağı.** Levhanın altında çizime giren modellerin atıfları ve görüntünün lisansı yazar; ticari olmayan lisanslı böbrek dosyası levhaya çizilmez (`LISANSLAR.md`, "Modelden çizilen görüntüler").
- **Telefonda numaralar.** Dar ekranda adlar açılınca yapıların üstüne numara yazılır. Birbirine binecek numaralar itilir; yerinden kayan numara yapısına ince bir çizgiyle bağlanır (`KARARLAR.md`, 287).
- **Görüntülemenin voksel sekmesi.** Etiketli BT ve MR setlerinin vokselleri küp olarak 3B çizilir: özgün ya da yaklaşık 3 mm'lik kaba ayrıntı, kesitten kesme ve kesitin gri görüntüsü, yapı gizleme, seçme ve kesite geçiş. Yeni veri getirmez; görüntü setlerin kendi hacimlerinden çizilir.
- **İndirme.** Levha listesi ve üç aracın kodu ilk açılışta inmez. İşaret ve yapışma verisi de levha açılınca iner. İlk açılış 4,65 MB.

Faz şu durumda bitmiş sayılır:

- En az bir bölgenin levhaları keşfet, bul ve adlandır kiplerinde oynanabiliyor. Beş bölümün hepsi oynanabiliyor; 86 levha yerelde çizildi.
- Voksel görünümü gezintide açılıp kapanabiliyor; gizleme, izole etme, seçim ve kesitle birlikte çalışıyor. Görüntüleme setlerinin vokselleri de üç sette 3B çiziliyor.
- Sınamalar, tip denetimi ve veri doğrulaması geçiyor; ilk açılış 5 MB'ın altında.

## Fazlar arası notlar

- **Kas verisi hazır.** Sahibinin Oyun Tabanlı Kas Öğrenme Simülatörü'nde (`mertocak.com/araclar/kaslar/`) üst ve alt ekstremite kaslarının origo, insersiyo, sinir ve hareket kayıtları vardır. Bu depodaki kimlikler aynı düzeni izlediği için 3. fazda bu kayıtlar kas kartlarına bağlanabilir. Sahibi, bu kayıtlardan onayladığı 102'sinin kas kartlarında kullanılmasına karar verdi (`KARARLAR.md`, 158. karar).
- **Kaynak modelde hazır veriler.** Kas yapışma alanları, etiketler, işaret çizgileri ve biyomekanik dosyası için `HEDEF-OZELLIKLER.md` içindeki "Kaynak modelde hazır bulunan veriler" bölümüne bakılır.
- **Beyin modeli.** Sahibinin kararıyla Z-Anatomy'deki beyin parçaları alınır (52. karar). Korteks "Brain for Blender" modellerinden gelir (CC BY-SA 3.0); "White matter" parçalarının kaynağı belirsizdir. Bu parçalar ayrı dosyada tutulur; bir itirazda yerlerine BodyParts3D'nin kendi verisi (CC BY 4.0) konabilir (55. karar).
- **Görüntüleme deneyimi var.** Baş-Boyun Anatomi Atlası'nda modele kayıtlı MR kesitleri ve etiket plakaları üretilmiştir. 6. fazda aynı yöntem bütün vücut için değerlendirilir.
- **Atıf ve arşiv.** İlk kararlı sürümde atıf biçimi belirlenir. Atıf dosyası ve arşiv kaydı sahibinin kararına bağlıdır.
- **Boyut bütçesi.** Her fazda model ve veri boyutu ölçülür. Sınırlar ve taşıma seçeneği `YAYIN.md` dosyasındadır.
- **Terim dili.** Sahibinin kararıyla terim dili seçimindeki Latince ve Türkçe birleşti; Türkçe ve İngilizce ayrımı kaldı. 3. fazın 3. adımında uygulandı (`KARARLAR.md`, 100, 159 ve 167. kararlar). Düğmenin bayrak gibi bir simgeyle gösterilmesi sonraya kaldı.
