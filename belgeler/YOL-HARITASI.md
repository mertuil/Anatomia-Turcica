# Yol haritası

Hedef, `HEDEF-OZELLIKLER.md` içindeki listenin tamamıdır. Fazlar aşağıdaki sırayla kurulur ve her fazın sonunda yayınlanabilir bir sürüm kalır. Sıra 6 Aralık 2026'da yenilendi (`KARARLAR.md`, 35. karar). Fazların içeriği sahibinin önceliklerine göre değişebilir; değişiklik `KARARLAR.md` dosyasına yazılır.

| Faz | İçerik | Bitti sayılır |
|---|---|---|
| 0. Kurulum | `site/` iskeleti, depoda three.js, yerel sunucu, boş sahne, veri doğrulama | Bitti |
| 1. İskelet (ilk dilim) | Kemikler ayrı ağlar olarak; seçme, vurgulama, izole etme; üç dilli ad kartı; arama; "Göster" quizi | Bitti (6 Aralık 2026); yayın bekliyor |
| 2. Bütün sistemler ve keşif araçları | Kaslar, eklemler ve bağlar, arterler, venler, sinirler, lenfatikler, organ sistemleri; katman paneli ve saydamlık; sistem ve bölge sahneleri; aramadan yapı ekleme; iki yapıyı karşılaştırma; sahnedeki yapıların listesi; sahne quizi; açık ve koyu görünüm; hata bildirme | Bitti (7 Aralık 2026); yayın bekliyor |
| 3. Kartlar ve kas ayrıntısı | Kemik, kas, damar, sinir, organ ve diş kartları; kas yapışma haritaları; kemik işaretleri | Üst ve alt ekstremite kasları kartlarıyla, en az bir kemik işaretleri ve yapışma alanlarıyla görülebiliyor |
| 4. Quiz | Ünitelere bölünmüş yol, serbest ve süreli mod, günlük quiz, puan, günlük hedef ve seri | Yol baştan sona oynanabiliyor |
| 5. Kesit ve hareket | Üç düzlemde kesit görünümü; eklem hareketleri ve katılan kaslar | Model üç düzlemde kesilebiliyor; en az bir eklem için hareket sahnesi var |
| 6. Görüntüleme | Etiketli BT ve MR; etiketsiz normal incelemeler; gerçek kesitler; görüntüleme quizleri | En az bir bölge için etiketli kesit seti var |
| 7. Levhalar ve voksel | 2B levhalar (keşfet, adlandır, bul); voksel görünümü | En az bir bölgenin levhaları oynanabiliyor |

İçerik işi (Türkçe adların onayı, kart metinleri) bu sıraya koşut yürür.

## 2. fazın iç sırası ve bitiş ölçütleri

Sıra, her adımın sonunda sayfada görülür bir yenilik olacak biçimdedir:

1. **Yeni kararların uygulanması** (`KARARLAR.md`, 36-57): veri dosyalarının ayrılması, adların Z-Anatomy tablosundan alınması ve FIPAT belgesiyle doğrulanması, onay kuralının daralması, sternumun üç bölüme ayrılması, sayfadaki lisans metninin yenilenmesi. Bu adımın sonunda iskelet Latince ve İngilizce adlarıyla seçilebilir.
2. **Sistemler tek tek eklenir:** kaslar; eklemler ve bağlar; arterler ve venler; sinirler; lenfatikler; solunum, sindirim, ürogenital, endokrin ve duyu organları. Katman paneli ikinci sistemle birlikte gelir. Her sistem eklendiğinde sayfa gösterilir.
3. **Keşif araçları:** sistem ve bölge sahneleri, aramadan yapı ekleme, karşılaştırma, sahnedeki yapıların listesi, sahne quizi, açık ve koyu görünüm, hata bildirme.

**Durum (7 Aralık 2026):** Üç adım da bitti; 2. faz bitti ve yayın sahibinin onayını bekliyor. 2. adımda kaslar, eklemler ve bağlar, dolaşım, lenf sistemi, sinir sistemi (beyin dahil), solunum, sindirim, ürogenital ve endokrin sistemler ile duyu organları eklendi; katman paneli kaslarla birlikte geldi. Kaynakta modeli olmayan yapılar eksiktir (`KARARLAR.md`, açık karar 38). 3. adımda sistem ve bölge sahneleri, iki yapıyı karşılaştırma, sahnedeki yapıların listesi, açık ve koyu görünüm ve hata bildirme yolu kuruldu (`KARARLAR.md`, 141-151); aramadan yapı ekleme ve sahne quizi 2. adımda gelmişti. Aşağıdaki ölçütler sağlanıyor: telefonda ilk açılış 4,44 MB (sınır 5 MB); bütün modeller birlikte 23,78 MB, en büyük dosya ayrıntılı kas modeli (5,78 MB), yani `YAYIN.md` bütçesinin içinde. Sırada 3. faz, kartlar ve kas ayrıntısı var.

Faz şu durumda bitmiş sayılır:

- İskelet dahil bütün sistemlerin yapıları sahnede; her yapı Latince ve İngilizce adıyla seçilebiliyor, aranabiliyor ve quizde sorulabiliyor.
- Katman paneliyle sistemler ve alt katmanlar açılıp kapanıyor, saydamlıkları ayarlanıyor.
- Telefonda ilk açılış 5 MB sınırının altında kalıyor; öbür sistemler istendiğinde yükleniyor. `YAYIN.md` içindeki boyut bütçesi aşılıyorsa seçenekleriyle sahibine bildirilmiş.
- Her sistemin adları FIPAT belgesiyle karşılaştırılmış; farklar düzeltme tablosunda (46. karar).
- Kaynağı ya da lisansı ayrı olan parçalar ayrı model dosyalarında ve atıflarıyla alınmış: beyin parçaları (52 ve 55. kararlar), ticari olmayan lisanslı iç kulak ve böbrek (54. karar). `LISANSLAR.md` 3. bölüm ve "Kaynaklar ve lisans" sayfası buna göre güncel.
- Sınamalar ve veri doğrulaması geçiyor.

## Fazlar arası notlar

- **Kas verisi hazır.** Sahibinin Oyun Tabanlı Kas Öğrenme Simülatörü'nde (`mertocak.com/araclar/kaslar/`) üst ve alt ekstremite kaslarının origo, insersiyo, sinir ve hareket kayıtları vardır. Bu depodaki kimlikler aynı düzeni izlediği için 3. fazda bu kayıtlar kas kartlarına bağlanabilir. Kullanılıp kullanılmayacağı ve lisansı sahibinin kararıdır.
- **Kaynak modelde hazır veriler.** Kas yapışma alanları, etiketler, işaret çizgileri ve biyomekanik dosyası için `HEDEF-OZELLIKLER.md` içindeki "Kaynak modelde hazır bulunan veriler" bölümüne bakılır.
- **Beyin modeli.** Sahibinin kararıyla Z-Anatomy'deki beyin parçaları alınır (52. karar). Korteks "Brain for Blender" modellerinden gelir (CC BY-SA 3.0); "White matter" parçalarının kaynağı belirsizdir. Bu parçalar ayrı dosyada tutulur; bir itirazda yerlerine BodyParts3D'nin kendi verisi (CC BY 4.0) konabilir (55. karar).
- **Görüntüleme deneyimi var.** Baş-Boyun Anatomi Atlası'nda modele kayıtlı MR kesitleri ve etiket plakaları üretilmiştir. 6. fazda aynı yöntem bütün vücut için değerlendirilir.
- **Atıf ve arşiv.** İlk kararlı sürümde atıf biçimi belirlenir. Atıf dosyası ve arşiv kaydı sahibinin kararına bağlıdır.
- **Boyut bütçesi.** Her fazda model ve veri boyutu ölçülür. Sınırlar ve taşıma seçeneği `YAYIN.md` dosyasındadır.
- **Terim dili.** Sahibinin kararıyla terim dili seçimindeki Latince ve Türkçe birleşecek, Türkçe ve İngilizce ayrımı kalacak ve düğme bayrak gibi bir simgeyle gösterilecek; acelesi yok, uygulanışı sonraya kaldı (`KARARLAR.md`, 100. karar).
