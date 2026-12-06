# Anatomia Turcica: Claude Code çalışma kuralları

Bu dosya her oturumun başında okunur. Ayrıntılar `belgeler/` altındadır. Bir çelişki görürsen `belgeler/KARARLAR.md` geçerlidir; orada da yoksa sahibine sor.

## Proje

- Tüm vücudu kapsayan, ücretsiz, tarayıcıda çalışan Türkçe 3B anatomi platformu. Terimler üç dilde: Latince (TA2), Türkçe, İngilizce.
- Sahibi Doç. Dr. Mert Ocak (anatomi). Onunla Türkçe ve yalın bir dille konuş; teknik seçimleri kısa gerekçesiyle anlat, teknik terimleri açıkla.
- Yayın: bu depodan, GitHub Pages ile bir alt alan adında (adı `belgeler/KARARLAR.md` içinde). Sitedeki `mertocak.com/araclar/3b-atlas/` adresi oraya yönlendirir; site ayrı bir depodadır (`mertuil/mertocak.com`).
- Proje kişisel bir çalışmadır. Sahibi istemedikçe belgelere ve sayfaya kurum adı yazılmaz.
- Baş-Boyun Anatomi Atlası (`atlas.mertocak.com`) ayrı bir projedir ve bu depo ondan bağımsızdır. Aynı sahibin çalışması olduğu için oradaki teknik çözümlerden yararlanılabilir.

## Değişmez kurallar

1. **İçerik özgündür.** Başka bir platformdan (EasyAnat, Complete Anatomy, Kenhub ve benzerleri), atlastan ya da ders kitabından metin, soru, görsel ya da veri dosyası alınmaz, çevrilmez, cümle cümle yeniden yazılarak aktarılmaz. Bilgi standart kaynaklardan öğrenilir, cümleler bizimdir. Başka platformların özellik fikirleri örnek alınabilir; arayüz tasarımları kopyalanmaz.
2. **Uydurma yok.** Emin olmadığın anatomik bilgiyi yazma. Yazdığın her kayıt `dogrulandi: false` ile başlar; yalnız sahibinin onayladığı kayıtlar `dogrulandi: true` olur ve yayına girer. Onay bayrağını sen çevirmezsin.
3. **Kaynak göster.** Kart metni yazarken dayandığın kaynağı ve sayfayı kayda ekle.
4. **Terimler TA2'ye göredir.** Latince ad ve TA2 kimliği kayıtta tutulur. Türkçe adlar ancak sahibinin onayıyla kesinleşir.
5. **Dış istek yok.** Yayınlanan sayfa hiçbir dış sunucuya (CDN, yazı tipi servisi, analitik) istek atmaz. Kitaplıklar ve yazı tipleri depoda tutulur.
6. **Lisans önce gelir.** Yeni bir kaynak (model, veri seti, görüntü, kitaplık) depoya girmeden önce lisansı ve istenen atıf `LISANSLAR.md` dosyasına yazılır. Lisansı belirsiz ya da yeniden dağıtıma izin vermeyen kaynak depoya alınmaz. Ticari olmayan (NC) lisanslı parçalar ayrıca işaretlenir. Kendi içeriğimiz korunur (tüm hakları saklıdır) ve lisans sınırı dosya sınırıdır: CC BY-SA kaynaklı veri ile kendi içeriğimiz aynı dosyada karıştırılmaz. Latince ve İngilizce adlar FIPAT'ın TA2 belgelerinden alınır.
7. **Sahibinin onayı olmadan** site deposuna yazılmaz, yayın yapılmaz, lisans metni değiştirilmez, `dogrulandi` bayrağı çevrilmez.
8. **Yapay zekâ kullanımıyla ilgili ifadeler** (belgelerde, sayfada, kartlarda) sahibinin kararıdır. Sormadan ekleme, sormadan çıkarma.

## Teknik çerçeve

Bunlar varsayılanlardır. Değiştirmek gerekirse önce sahibine gerekçesini anlat, sonra `belgeler/KARARLAR.md` dosyasına tarihle yaz.

- **Derleme adımı yok.** `site/` klasörü olduğu gibi yayınlanır. Sade JavaScript (ES modülleri) ve import map; three.js `site/kitaplik/` altında depoda durur.
- **Alt klasörde çalışır.** Bütün adresler görelidir. Sayfa içi gezinme `?` ve `#` ile yapılır; sunucu kuralına dayanılmaz. `site/` içinde alt çizgi ya da noktayla başlayan dosya ve klasör adı kullanılmaz (bazı yayın yöntemleri bunları atlar).
- **Veri ayrı durur.** Yapılar ve terimler `site/veri/*.json` içinde, şemaları `sema/` altındadır. Modeller `site/modeller/*.glb`. Varlıkların taban adresi tek bir yerden ayarlanır ki ileride modeller başka bir sunucuya taşınabilsin.
- **Adlandırma.** Veri alan adları ve kod tanımlayıcıları, sahibinin öbür araçlarındaki gibi Türkçe ve ASCII'dir: `dogrulandi`, `ad.la`, `bolge`. Yapı kimlikleri küçük harf, Latince temelli ve alt çizgilidir: `femur`, `levator_scapulae`.
- **Dil.** Arayüz Türkçedir; `?dil=en` İngilizce arayüzü açar. Terim dili (la, tr, en) kullanıcının seçimidir ve tarayıcıda saklanır.
- **Hesap yok.** İlerleme `localStorage` içinde tutulur.
- **Telefon önceliklidir.** İlk açılışta hafif model yüklenir; ayrıntılı model isteğe bağlı gelir.
- **Denetim.** Tip denetimi için JSDoc ve `// @ts-check`; saf mantık (quiz, veri doğrulama) için `node --test`. Veri dosyaları şemaya karşı doğrulanır.

## Çalışma biçimi

- Oturuma başlarken `belgeler/KARARLAR.md` ile üzerinde çalışılan fazın belgesini oku.
- Küçük ve çalışır adımlarla ilerle. Her adımdan sonra sayfayı yerelde aç ve gözünle doğrula: depo kökünde `python3 -m http.server 8000`, sonra `http://localhost:8000/site/`.
- Yeni bir karar çıktığında `belgeler/KARARLAR.md` dosyasına tarihle ekle.
- Ham indirmeler ve Blender dosyaları `ham/` altında durur ve depoya girmez. Nasıl üretildikleri `belgeler/VERI-HATTI.md` dosyasında yazar; hat yeniden kurulabilir olmalıdır.
- İş bitince üç şeyi kısaca yaz: ne yapıldı, nasıl denendi, sırada ne var.
