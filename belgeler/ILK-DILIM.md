# İlk dilim: iskelet sahnesi, üç dilli kart, "Göster" quizi

Amaç küçük ama baştan sona çalışan bir sürüm çıkarmaktır: kullanıcı iskeleti döndürür, bir kemiğe tıklar, adını üç dilde ve kartını görür, sonra kısa bir quizle kendini dener. Bu dilim, sonraki bütün fazların üzerine kurulacağı veri düzenini ve görüntüleyiciyi de sınar.

## Adımlar

1. **Kurulum.** `site/index.html`; modüller için `site/js/`, three.js için `site/kitaplik/`, veri için `site/veri/`, modeller için `site/modeller/`. Yerel sunucuyla boş sahne açılır.
2. **Model envanteri.** Z-Anatomy kaynağı `ham/` altına indirilir. İskelet sistemindeki nesnelerin listesi çıkarılır: ad, taraf, üçgen sayısı. Liste TA2 tablosuyla eşleştirilir; eşleşmeyenler rapor edilir. Ayrıntı `VERI-HATTI.md` dosyasındadır.
3. **Dışa aktarım.** Her kemik ayrı bir ağ olarak GLB'ye aktarılır. Ağ adı yapı kimliği ile taraftan oluşur (`femur_sag`, `femur_sol`). İki ayrıntı düzeyi üretilir: telefon için hafif, masaüstü için ayrıntılı. Dosyalar meshopt ile sıkıştırılır.
4. **Terim tablosu.** İskelet terimleri TA2 kimliği, Latince ve İngilizce adlarıyla FIPAT'ın TA2 belgelerinden çıkarılır ve `site/veri/` altına yazılır. Türkçe adlar taslak olarak eklenir ve sahibinin onayı için tek bir tabloda sunulur.
5. **Görüntüleyici.** Döndürme, yakınlaştırma, kaydırma; üzerine gelince ad; tıklayınca seçme ve vurgulama; izole etme, gizleme, geri alma; önden görünüme dönme; üç dilde ada göre arama.
6. **Kart.** Seçilen yapının üç dildeki adı (seçili terim dili büyük, öbür ikisi altında), bölgesi, "Kısaca" özeti, eklem yaptığı kemikler, klinik not ve kaynak. Kart metni onaylı değilse yalnız adlar gösterilir.
7. **"Göster" quizi.** Ad verilir, kullanıcı yapıyı model üzerinde tıklar. On soruluk tur; her cevaptan sonra doğru yapı gösterilir; tur sonunda özet. Sorular seçili terim diline uyar. İlerleme `localStorage` içinde tutulur.
8. **Dil.** Türkçe arayüz, `?dil=en` ile İngilizce arayüz, ayrı bir terim dili seçici.
9. **Telefon.** Dokunma hareketleri, dar ekran düzeni, hafif modelle açılış.
10. **Kaynaklar sayfası.** `LISANSLAR.md` içindeki atıflar sayfada görünür.
11. **Yayın provası.** Sayfa `http://localhost:8000/site/` adresinde, yani bir alt klasörde eksiksiz çalışır.
12. **İlk yayın.** `YAYIN.md` içindeki kurulum yapılır. Alt alan adı kararına bağlıdır.

## Kabul ölçütleri

- [ ] Bütün kemikler ayrı ayrı seçilebiliyor; sağ ve sol ayırt ediliyor.
- [ ] Her kemiğin Latince ve İngilizce adı TA2 kimliğiyle kayıtlı; eşleşmeyen nesne kalmamış ya da listelenmiş.
- [ ] Terim dili değiştirildiğinde etiketler, arama ve quiz birlikte değişiyor.
- [ ] Onaylanmamış kayıt ve onaylanmamış kart metni yayın sürümünde görünmüyor.
- [ ] Sayfa hiçbir dış sunucuya istek atmıyor (tarayıcının ağ sekmesiyle denetlenir).
- [ ] Telefonda ilk açılışta inen toplam veri 5 MB'ı geçmiyor.
- [ ] Sayfa bir alt klasörden açıldığında bütün dosyalar yükleniyor.
- [ ] Quiz ilerlemesi sayfa yenilendiğinde korunuyor.
- [ ] Veri dosyaları şemaya karşı doğrulanıyor; quiz mantığının sınamaları geçiyor.
- [ ] Kaynaklar sayfasında Z-Anatomy ve BodyParts3D atıfları var.

## İlk kart seti (öneri, sahibinin onayına bağlı)

Model bütün kemikleri içerir. Kart metni ilk aşamada şu on dört yapı için yazılır:

clavicula, scapula, humerus, radius, ulna, sternum, os coxae, femur, patella, tibia, fibula, mandibula, os sacrum, atlas

## İlk oturumda sorulacaklar

- Baş-Boyun Anatomi Atlası'nın model hattındaki betikler (Z-Anatomy'den yapı seçme, sıkıştırma, etiket hacmi üretme) sahibinin bilgisayarında duruyor. Hangi klasörde olduklarını sor, bul ve neyin buraya uyarlanabileceğini çıkar.
- Bilgisayarda Blender kurulu mu, hangi sürüm?
- `KARARLAR.md` içindeki açık kararlar; önce alt alan adı.
