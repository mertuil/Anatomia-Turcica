# Yayın

## Hedef

`https://mertocak.com/araclar/3BAtlas/` (yolun yazımı açık karardır; bkz. `KARARLAR.md`).

Site, `mertuil/mertocak.com` deposundan GitHub Pages ile yayınlanan statik bir sitedir (6 Aralık 2026'da görülen durum). Derleme adımı yoktur; araçlar `araclar/<ad>/` klasörlerinde durur. Depoda `.nojekyll` dosyası olmadığı için GitHub Pages şunları yayınlamaz: `_`, `.` ya da `#` ile başlayan, `~` ile biten dosya ve klasörler; `node_modules` ve `vendor` adlı klasörlerin içindekiler. Dosya adında iki nokta üst üste de kullanılmaz.

## Yayın biçimi (karar bekliyor)

**A. Site deposuna kopyalama.** `site/` klasörünün içeriği site deposunda `araclar/<yol>/` altına kopyalanır ve orada işlenir. Öbür araçlar böyle yayınlanıyor; adres doğrudan `mertocak.com` altında olur. Bedeli: model dosyaları site deposunun geçmişine girer ve her model güncellemesi o depoyu büyütür.

**B. Alt alan adı.** Bu depo kendi GitHub Pages'inden bir alt alan adıyla yayınlanır; Baş-Boyun Anatomi Atlası `atlas.mertocak.com` adresinde böyle yayınlanıyor. `araclar/<yol>/` altına yalnız yönlendiren küçük bir sayfa konur. Site deposu büyümez, güncelleme tek depoda kalır. Bu seçenekte yayınlanacak içerik `site/` klasöründe olduğu için bir yayın dalı ya da iş akışı gerekir.

İki seçenekte de sayfa alt klasörde çalışacak biçimde yazılır ve varlıkların taban adresi tek yerden ayarlanır. Böylece A ile başlayıp sonradan B'ye ya da ayrı bir dosya sunucusuna geçmek kod değişikliği gerektirmez.

## Sınırlar

- GitHub Pages: yayınlanan site en çok 1 GB olabilir; ayda 100 GB'lık esnek bir bant genişliği sınırı vardır. A seçeneğinde bu sınırlar sitenin bütünüyle paylaşılır.
- GitHub 100 MiB'den büyük dosyayı kabul etmez.
- Bütçe önerisi: tek bir model dosyası 10 MB'ı, bir fazın yayına eklediği toplam 50 MB'ı geçmesin. Görüntüleme fazındaki veriler (BT, MR) bu bütçeye sığmayacağı için ayrı bir sunucuda tutulur.

## Yayın adımları (A seçeneği)

Site deposundaki her değişiklik sahibinin onayıyla yapılır.

1. `site/` yerelde bir alt klasörden açılarak son kez denenir; dış istek olmadığı tarayıcının ağ sekmesinden doğrulanır.
2. `site/` içeriği site deposunda `araclar/<yol>/` altına kopyalanır.
3. Araç klasörüne paylaşım görseli `og.jpg` (1200×630) ve kart görseli `thumb.jpg` (1200×640) eklenir.
4. Ana sayfadaki `TOOLS` dizisine kart eklenir. Alanlar: `tp` (tür ve yıl; tr, en), `tr` ve `en` (başlık), `d` (açıklama; tr, en), `go` (düğme metni; tr, en), `url`, `img`, `lic`.
5. `sitemap.xml` dosyasına adres eklenir.
6. Site deposunun `README.md` dosyasındaki Lisans bölümüne aracın lisans satırı eklenir.
7. Değişen dosyalar önbelleğe takılmasın diye sürüm, dosya adresine sorgu olarak eklenir (`?v=2` gibi).
8. Yayından sonra canlı adres telefonda ve masaüstünde açılıp denenir.

## İlk kararlı sürümde

`CITATION.cff` ve Zenodo kaydı hazırlanır; sürüm numarası ve tarih `README.md` dosyasına yazılır.
