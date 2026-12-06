# Yol haritası

Sıra kolaydan zora doğrudur ve her fazın sonunda yayınlanabilir bir sürüm kalır. Fazların içeriği sahibinin önceliklerine göre değişebilir; değişiklik `KARARLAR.md` dosyasına yazılır.

| Faz | İçerik | Bitti sayılır |
|---|---|---|
| 0. Kurulum | `site/` iskeleti, depoda three.js, yerel sunucu, boş sahne, veri doğrulama | Sayfa yerelde ve bir alt klasörden açılıyor |
| 1. İskelet (ilk dilim) | Kemikler ayrı ağlar olarak; seçme, vurgulama, izole etme; üç dilli ad ve kart; arama; "Göster" quizi | `ILK-DILIM.md` içindeki ölçütler sağlanıyor; beta olarak yayında |
| 2. Kaslar | Kas modelleri; origo, insersiyo, sinir ve hareket alanlı kartlar; bölge sahneleri; kemik saydamlığı | Üst ve alt ekstremite kasları kartlarıyla yayında |
| 3. Damar, sinir, organ | Arterler, venler, sinirler, lenfatikler, organ sistemleri; katman paneli; sahneye yapı ekleme; iki yapıyı karşılaştırma | Bütün sistemler katman olarak açılıp kapanıyor |
| 4. Kesit ve ayrıntı | Üç düzlemde kesit görünümü; kemik işaretleri; kas yapışma alanları | Bir kemikte işaretler ve yapışma alanları görülebiliyor |
| 5. Quiz yolu | Ünitelere bölünmüş yol, süreli ve serbest mod, günlük quiz, ilerleme göstergeleri | Yol baştan sona oynanabiliyor |
| 6. Görüntüleme | Etiketli BT ve MR kesitleri; gerçek kesitler | En az bir bölge için etiketli kesit seti yayında |
| 7. Hareket | Eklem hareketleri ve katılan kaslar | En az bir eklem için hareket sahnesi yayında |

## Fazlar arası notlar

- **Kas verisi hazır.** Sahibinin Oyun Tabanlı Kas Öğrenme Simülatörü'nde (`mertocak.com/araclar/kaslar/`) üst ve alt ekstremite kaslarının origo, insersiyo, sinir ve hareket kayıtları vardır. Bu depodaki kimlikler aynı düzeni izlediği için 2. fazda bu kayıtlar kas kartlarına bağlanabilir. Kullanılıp kullanılmayacağı ve lisansı sahibinin kararıdır.
- **Görüntüleme deneyimi var.** Baş-Boyun Anatomi Atlası'nda modele kayıtlı MR kesitleri ve etiket plakaları üretilmiştir. 6. fazda aynı yöntem bütün vücut için değerlendirilir.
- **Atıf ve arşiv.** İlk kararlı sürümde atıf biçimi belirlenir. Atıf dosyası ve arşiv kaydı sahibinin kararına bağlıdır.
- **Boyut bütçesi.** Her fazda model ve veri boyutu ölçülür. Sınırlar ve taşıma seçeneği `YAYIN.md` dosyasındadır.
