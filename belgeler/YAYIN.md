# Yayın

## Karar

Platform bu depodan, GitHub Pages ile `https://turcica.mertocak.com` adresinde yayınlanır. Sitedeki `mertocak.com/araclar/3b-atlas/` adresi oraya yönlendirir.

Baş-Boyun Anatomi Atlası aynı yöntemle `atlas.mertocak.com` adresinde yayınlanıyor. Bir fark var: o depoda sayfa depo kökündedir, burada `site/` klasöründedir. Bu yüzden yayın bir iş akışıyla (GitHub Actions) yapılır; depodaki belgeler ve betikler yayına çıkmaz.

## Kurulum (bir kez)

1. **İş akışı.** `.github/workflows/` altına, `site/` klasörünü GitHub Pages'e yükleyen bir iş akışı eklenir. Her işlemede değil, elle ya da sürüm etiketiyle çalışır; böylece yarım kalmış iş yanlışlıkla yayına çıkmaz. İş akışı klasörün kendisini değil, süzülmüş yayın kopyasını yükler (aşağıda "Her yayında", 3. adım). İş akışı henüz yazılmadı; ilk yayın sırasında sahibinin onayıyla eklenir.
2. **Pages ayarı.** Deponun ayarlarında Pages kaynağı olarak "GitHub Actions" seçilir. Bunu sahibi yapar.
3. **Alan adı.** Alan adının DNS panelinde, `turcica` alt alan adı için `mertuil.github.io` adresini gösteren bir CNAME kaydı açılır. Deponun Pages ayarına özel alan adı olarak `turcica.mertocak.com` yazılır ve HTTPS zorunlu kılınır. Bunu sahibi yapar; `atlas.mertocak.com` için yapılanın aynısıdır.
4. **Yönlendirme ve araç kartı.** Site deposunda (`mertuil/mertocak.com`) `araclar/3b-atlas/index.html` adlı küçük bir sayfa alt alan adına yönlendirir. Ana sayfadaki `TOOLS` dizisine kart, `sitemap.xml` dosyasına satır eklenir. Site deposundaki her değişiklik sahibinin onayıyla yapılır.

## Her yayında

1. `site/` yerelde denenir (`http://localhost:8000/site/`); dış istek olmadığı tarayıcının ağ sekmesinden doğrulanır.
2. Veri doğrulaması, sınamalar ve tip denetimi geçer (`npm run dogrula`, `npm test`, `npm run tip`).
3. Yayın kopyası çıkarılır: `node veri-hatti/yayin-verisi.mjs <boş klasör>`. `site/veri/` altındaki dosyalar taslakları da taşıdığı için yayına `site/` klasörünün kendisi çıkmaz. Betik klasörü kopyalar ve kopyadaki üç veri dosyasını süzer: `yapilar.json` içinde FIPAT belgesiyle denetlenmemiş adlar, `adlar.json` içinde onaylanmamış Türkçe adlar, onaylanmamış kalıpla kurulmuş adlar ve düzenleme notları, `kartlar.json` içinde onaylanmamış kartlar kopyaya girmez. Yapı kayıtları ve model eşlemesi kalır; model dosyalarındaki ağ adları süzülmez. Betik depodaki dosyalara ve onay bayraklarına dokunmaz (`KARARLAR.md`, 42. karar).
4. İş akışı çalıştırılır.
5. Canlı adres telefonda ve masaüstünde açılıp denenir.
6. Değişen dosyalar önbelleğe takılmasın diye sürüm, dosya adresine sorgu olarak eklenir (`?v=2` gibi). Sürüm `site/js/ayar.js` içindeki `surum` alanıdır; veri ve model adreslerine oradan eklenir. Veri ya da model değişince bu alan artırılır.

## Sınırlar

- GitHub Pages: yayınlanan site en çok 1 GB olabilir; ayda 100 GB'lık esnek bir bant genişliği sınırı vardır.
- GitHub 100 MiB'den büyük dosyayı kabul etmez.
- Bütçe önerisi: tek bir model dosyası 10 MB'ı, bir fazın yayına eklediği toplam 50 MB'ı geçmesin. Görüntüleme fazındaki veriler (BT, MR) bu bütçeye sığmayacağı için ayrı bir sunucuda tutulabilir; varlıkların taban adresi bu yüzden tek yerden ayarlanır. Görüntüleme setleri (üç set, 26,3 MB) şimdilik depoda durur; `npm run dogrula` görüntüleme dosyalarında tek dosyayı 25 MB, toplamı 100 MB ile sınırlar (`KARARLAR.md`, 229; açık karar 59).

## Sitedeki araç kartı

Ana sayfadaki `TOOLS` dizisinde bir kartın alanları: `tp` (tür ve yıl; tr, en), `tr` ve `en` (başlık), `d` (açıklama; tr, en), `go` (düğme metni; tr, en), `url`, `img`, `lic`. Kart görseli `thumb.jpg` (1200×640) ve paylaşım görseli `og.jpg` (1200×630) site deposunda `araclar/3b-atlas/` altında durur.

## İlk kararlı sürümde

Sürüm numarası ve tarih `README.md` dosyasına yazılır. Atıf dosyası ve arşiv kaydı sahibinin kararına bağlıdır.
