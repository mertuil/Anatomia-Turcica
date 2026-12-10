# Anatomia Turcica: Claude Code çalışma kuralları

Bu dosya her oturumun başında okunur. Ayrıntılar `belgeler/` altındadır. Bir çelişki görürsen `belgeler/KARARLAR.md` geçerlidir; orada da yoksa sahibine sor.

## Proje

- Tüm vücudu kapsayan, ücretsiz, tarayıcıda çalışan Türkçe 3B anatomi platformu. Terimler üç dilde: Latince (TA2), Türkçe, İngilizce.
- Sahibi Doç. Dr. Mert Ocak (anatomi). Onunla Türkçe ve yalın bir dille konuş; teknik seçimleri kısa gerekçesiyle anlat, teknik terimleri açıkla.
- Yayın adresi: `https://turcica.mertocak.com` (bu depodan, GitHub Pages ile). Sitedeki `mertocak.com/araclar/3b-atlas/` adresi oraya yönlendirir; site ayrı bir depodadır (`mertuil/mertocak.com`).
- Proje kişisel bir çalışmadır. Sahibi istemedikçe belgelere ve sayfaya kurum adı yazılmaz.
- Baş-Boyun Anatomi Atlası (`atlas.mertocak.com`) ayrı bir projedir ve bu depo ondan bağımsızdır. Aynı sahibin çalışması olduğu için oradaki teknik çözümlerden yararlanılabilir.

## Değişmez kurallar

1. **İçerik özgündür.** Başka bir platformdan (EasyAnat, Complete Anatomy, Kenhub ve benzerleri), atlastan ya da ders kitabından metin, soru, görsel ya da veri dosyası alınmaz, çevrilmez, cümle cümle yeniden yazılarak aktarılmaz. Bilgi standart kaynaklardan öğrenilir, cümleler bizimdir. Başka platformların özellik fikirleri örnek alınabilir. Arayüzün düzeni, menüleri ve davranışı sahibinin kararıyla EasyAnat'takine olabildiğince yakındır (`belgeler/KARARLAR.md`, 296). Bu düzen kendi kodumuzla ve kendi içeriğimizle kurulur: EasyAnat'ın kodu, simgeleri, görselleri, model ve veri dosyaları, metinleri ve soruları alınmaz, çevrilmez; ad ve logo bizimdir.
2. **Uydurma yok.** Emin olmadığın anatomik bilgiyi yazma. Latince ve İngilizce adlar kaynak tablodan alınır, FIPAT'ın TA2 belgesiyle karşılaştırılarak doğrulanır ve sahibinin onayını beklemeden yayınlanır. Türkçe adlar, kalıpla kurulmuş adlar ve kart metinleri taslak başlar; yalnız sahibinin onayladıkları yayına girer. Sahibinin onay bayraklarını sen çevirmezsin; onay listesi verirse bayrak onun adına çevrilir.
3. **Kaynak göster.** Kart metni yazarken dayandığın kaynağı ve sayfayı kayda ekle.
4. **Terimler TA2'ye göredir.** Latince ad ve TA2 kimliği kayıtta tutulur. Türkçe adlar ancak sahibinin onayıyla kesinleşir.
5. **Dış istek yok.** Yayınlanan sayfa hiçbir dış sunucuya (CDN, yazı tipi servisi, analitik) istek atmaz. Kitaplıklar ve yazı tipleri depoda tutulur.
6. **Lisans önce gelir.** Yeni bir kaynak (model, veri seti, görüntü, kitaplık) depoya girmeden önce lisansı ve istenen atıf `LISANSLAR.md` dosyasına yazılır. Lisansı belirsiz ya da yeniden dağıtıma izin vermeyen kaynak depoya alınmaz; sahibinin açık kararıyla tanınan istisnalar `belgeler/KARARLAR.md` içinde yazar (beyin modeli: 52. karar). Ticari olmayan (NC) lisanslı parçalar ayrı dosyada tutulur ve işaretlenir. Kendi içeriğimiz (Türkçe adlar, kart metinleri, quiz içeriği, görseller) korunur (tüm hakları saklıdır); kod CC BY-SA 4.0 ile paylaşılır. Lisans sınırı dosya sınırıdır: CC BY-SA lisanslı veri ya da kod ile korumalı içerik aynı dosyada karıştırılmaz, korumalı içerik kod dosyalarına yazılmaz. Latince ve İngilizce adlar ile TA2 kimlikleri Z-Anatomy'nin TA2 tablosundan alınır ve yapının temel bilgisiyle birlikte CC BY-SA 4.0 lisanslı ayrı veri dosyasında tutulur; yazımda FIPAT'ın TA2 belgesi esastır. Türkçe adlar, kart metinleri ve quiz içeriği kendi dosyalarımızda kalır.
7. **Sahibinin onayı olmadan** site deposuna yazılmaz, yayın yapılmaz, lisans metni değiştirilmez, onay bayrağı çevrilmez.
8. **Yapay zekâ kullanımıyla ilgili ifadeler** (belgelerde, sayfada, kartlarda) sahibinin kararıdır. Sormadan ekleme, sormadan çıkarma.

## Teknik çerçeve

Bunlar varsayılanlardır. Küçük teknik kararları kendin ver ve `belgeler/KARARLAR.md` dosyasına tarihle yaz. Bu çerçevenin kendisini değiştirmek gerekirse önce sahibine gerekçesini anlat.

- **Derleme adımı yok.** `site/` klasörü olduğu gibi yayınlanır. Sade JavaScript (ES modülleri) ve import map; three.js `site/kitaplik/` altında depoda durur.
- **Alt klasörde çalışır.** Bütün adresler görelidir. Sayfa içi gezinme `?` ve `#` ile yapılır; sunucu kuralına dayanılmaz. `site/` içinde alt çizgi ya da noktayla başlayan dosya ve klasör adı kullanılmaz (bazı yayın yöntemleri bunları atlar).
- **Veri ayrı durur.** Yapılar ve terimler `site/veri/*.json` içinde, şemaları `sema/` altındadır. Modeller `site/modeller/*.glb`. Varlıkların taban adresi tek bir yerden ayarlanır ki ileride modeller başka bir sunucuya taşınabilsin.
- **Adlandırma.** Veri alan adları ve kod tanımlayıcıları, sahibinin öbür araçlarındaki gibi Türkçe ve ASCII'dir: `dogrulandi`, `ad.la`, `bolge`. Yapı kimlikleri küçük harf, Latince temelli ve alt çizgilidir: `femur`, `levator_scapulae`.
- **Dil.** Arayüz Türkçedir; dil düğmesi (TR, EN) ya da `?dil=en` İngilizce arayüzü açar ve seçim tarayıcıda saklanır. Adların dili arayüz dilini izler: Türkçe arayüzde başlıkta Latince ad, sahibinin onayladığı Türkçe ad varsa altında; İngilizce arayüzde İngilizce ad. Latince ad kartta ve aramada her zaman kalır (`belgeler/KARARLAR.md`, 159 ve 167).
- **Hesap yok.** İlerleme `localStorage` içinde tutulur.
- **Telefon önceliklidir.** İlk açılışta hafif model yüklenir; ayrıntılı model isteğe bağlı gelir.
- **Denetim.** Tip denetimi için JSDoc ve `// @ts-check`; saf mantık (quiz, veri doğrulama) için `node --test`. Veri dosyaları şemaya karşı doğrulanır. Komut satırından toplu tip denetimi için TypeScript yalnız geliştirme aracıdır; yayına girmez.

## Çalışma biçimi

- Oturuma başlarken `belgeler/KARARLAR.md`, `belgeler/HEDEF-OZELLIKLER.md` ve `belgeler/YOL-HARITASI.md` dosyalarını oku. Hedef o listenin tamamıdır; fazlar yol haritasındaki sırayla kurulur.
- Sahibine yalnız içerik, lisans ve yayınla ilgili konuları sor. Bir soru bir parçayı kilitliyorsa o parçayı atla, geri kalanla ilerle; soruları faz sonundaki özetle birlikte sor.
- Her fazın sonunda sayfayı yerelde göster ve kısa özet ver; sonra sıradaki faza geç.
- Küçük ve çalışır adımlarla ilerle. Her adımdan sonra sayfayı yerelde aç ve gözünle doğrula: depo kökünde `python3 -m http.server 8000`, sonra `http://localhost:8000/site/`.
- Yeni bir karar çıktığında `belgeler/KARARLAR.md` dosyasına tarihle ekle.
- Ham indirmeler ve Blender dosyaları `ham/` altında durur ve depoya girmez. Nasıl üretildikleri `belgeler/VERI-HATTI.md` dosyasında yazar; hat yeniden kurulabilir olmalıdır.
- İş bitince üç şeyi kısaca yaz: ne yapıldı, nasıl denendi, sırada ne var.
