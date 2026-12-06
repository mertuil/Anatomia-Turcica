# Yayın

## Karar

Platform bu depodan, GitHub Pages ile bir alt alan adında yayınlanır. Alt alan adı henüz belirlenmedi; öneri `KARARLAR.md` dosyasındadır. Sitedeki `mertocak.com/araclar/3b-atlas/` adresi alt alan adına yönlendirir.

Baş-Boyun Anatomi Atlası aynı yöntemle `atlas.mertocak.com` adresinde yayınlanıyor. Bir fark var: o depoda sayfa depo kökündedir, burada `site/` klasöründedir. Bu yüzden yayın bir iş akışıyla (GitHub Actions) yapılır; depodaki belgeler ve betikler yayına çıkmaz.

## Kurulum (bir kez)

1. **İş akışı.** `.github/workflows/` altına, `site/` klasörünü GitHub Pages'e yükleyen bir iş akışı eklenir. Her işlemede değil, elle ya da sürüm etiketiyle çalışır; böylece yarım kalmış iş yanlışlıkla yayına çıkmaz.
2. **Pages ayarı.** Deponun ayarlarında Pages kaynağı olarak "GitHub Actions" seçilir. Bunu sahibi yapar.
3. **Alan adı.** Alan adının DNS panelinde, alt alan adı için `mertuil.github.io` adresini gösteren bir CNAME kaydı açılır. Deponun Pages ayarına özel alan adı yazılır ve HTTPS zorunlu kılınır. Bunu sahibi yapar; `atlas.mertocak.com` için yapılanın aynısıdır.
4. **Yönlendirme ve araç kartı.** Site deposunda (`mertuil/mertocak.com`) `araclar/3b-atlas/index.html` adlı küçük bir sayfa alt alan adına yönlendirir. Ana sayfadaki `TOOLS` dizisine kart, `sitemap.xml` dosyasına satır eklenir. Site deposundaki her değişiklik sahibinin onayıyla yapılır.

## Her yayında

1. `site/` yerelde denenir (`http://localhost:8000/site/`); dış istek olmadığı tarayıcının ağ sekmesinden doğrulanır.
2. Veri doğrulaması ve sınamalar geçer; yayın sürümünde yalnız onaylı kayıtlar bulunur.
3. İş akışı çalıştırılır.
4. Canlı adres telefonda ve masaüstünde açılıp denenir.
5. Değişen dosyalar önbelleğe takılmasın diye sürüm, dosya adresine sorgu olarak eklenir (`?v=2` gibi).

## Sınırlar

- GitHub Pages: yayınlanan site en çok 1 GB olabilir; ayda 100 GB'lık esnek bir bant genişliği sınırı vardır.
- GitHub 100 MiB'den büyük dosyayı kabul etmez.
- Bütçe önerisi: tek bir model dosyası 10 MB'ı, bir fazın yayına eklediği toplam 50 MB'ı geçmesin. Görüntüleme fazındaki veriler (BT, MR) bu bütçeye sığmayacağı için ayrı bir sunucuda tutulur; varlıkların taban adresi bu yüzden tek yerden ayarlanır.

## Sitedeki araç kartı

Ana sayfadaki `TOOLS` dizisinde bir kartın alanları: `tp` (tür ve yıl; tr, en), `tr` ve `en` (başlık), `d` (açıklama; tr, en), `go` (düğme metni; tr, en), `url`, `img`, `lic`. Kart görseli `thumb.jpg` (1200×640) ve paylaşım görseli `og.jpg` (1200×630) site deposunda `araclar/3b-atlas/` altında durur.

## İlk kararlı sürümde

Sürüm numarası ve tarih `README.md` dosyasına yazılır. Atıf dosyası ve arşiv kaydı sahibinin kararına bağlıdır.
