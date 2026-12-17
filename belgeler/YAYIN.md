# Yayın

## Karar

Platform bu depodan, GitHub Pages ile `https://turcica.mertocak.com` adresinde yayınlanır. Sitedeki `mertocak.com/araclar/3b-atlas/` adresi oraya yönlendirir; ağızdan yazımı kolaylaştırmak için `https://anatomi.mertocak.com` alt alan adı da kalıcı (`301`) olarak `https://turcica.mertocak.com` adresine yönlendirilir (`KARARLAR.md`, 518).

Baş-Boyun Anatomi Atlası aynı yöntemle `atlas.mertocak.com` adresinde yayınlanıyor. Bir fark var: o depoda sayfa depo kökündedir, burada `site/` klasöründedir. Bu yüzden yayın bir iş akışıyla (GitHub Actions) yapılır; depodaki belgeler ve betikler yayına çıkmaz.

## Yayın kopyası

Yayına `site/` klasörünün kendisi değil, taslaklardan arındırılmış kopyası çıkar. Betik klasörü kopyalar ve kopyadaki yedi veri dosyasını süzer (`KARARLAR.md`, 42, 224 ve 276):

| Dosya | Kopyaya girmeyen |
|---|---|
| `yapilar.json` | FIPAT belgesiyle denetlenmemiş adlar |
| `adlar.json` | Onaylanmamış Türkçe adlar, onaylanmamış kalıpla kurulmuş adlar, düzenleme notları |
| `kartlar.json` | Onaylanmamış kartlar |
| `atlas-kartlari.json` | Onaylanmamış atlas kartları, düzenleme notları |
| `hareketler.json` | Onaylanmamış eklemlerin hareket açıklıkları |
| `yapisma.json` | Yeri kuşkulu (taslak) yapışma alanları |
| `isaretler.json` | Adı FIPAT belgesiyle denetlenmemiş kemik işaretleri |

Yapı kayıtları ve model eşlemesi kalır; model dosyalarındaki ağ adları süzülmez. Böylece kopyada taslak görünümü (`?taslak=1`) de yalnız onaylı içeriği gösterir. Betik depodaki dosyalara ve onay bayraklarına dokunmaz.

Kopya yerelde de çıkarılıp açılabilir. Depo kökünde:

```bash
rm -rf yayin
node veri-hatti/yayin-verisi.mjs yayin
```

Betik dolu bir klasöre yazmaz; bu yüzden önceki kopya önce silinir. `yayin/` klasörü depoya girmez. Depo kökünde `python3 -m http.server 8000` açıkken kopya `http://localhost:8000/yayin/` adresinde görünür.

## İş akışı

`.github/workflows/yayin.yml` ("Yayın") şunları sırayla yapar: depoyu alır, geliştirme araçlarını kurar (`npm ci`), sınamaları, veri doğrulamasını ve tip denetimini çalıştırır, yayın kopyasını çıkarır ve GitHub Pages'e yükler (`KARARLAR.md`, 277).

- **Yalnız elle çalışır.** main'e birleştirmek yayın yapmaz.
- **Yalnız main'den yükler.** Başka bir dalda başlatılırsa kopya çıkarılıp denetlenir ama yüklenmez.
- **Bir adım başarısız olursa yükleme yapılmaz;** yayındaki sürüm olduğu gibi kalır. Hatanın ayrıntısı Actions sayfasında, o adımın kaydındadır.
- **Kopyada ham dosyalar gerekmez;** iş akışı `ham/` klasörü olmadan çalışır.

## İlk yayın: sahibinin yapacakları

Sıra önemlidir: alan adı GitHub'a DNS kaydından önce yazılır. Tersi yapılırsa, kayıt GitHub'ı gösterirken alan adını başka biri kendi deposuna yazabilir.

İlk yayın 9 Aralık 2026'da bu sırayla yapıldı (`KARARLAR.md`, 295). 2, 3 ve 7. adımlar GitHub'ın arayüzü yerine terminalden de yapılabilir:

```bash
gh api -X POST repos/mertuil/Anatomia-Turcica/pages -f build_type=workflow
gh api -X PUT repos/mertuil/Anatomia-Turcica/pages -f cname=turcica.mertocak.com
gh api -X PUT repos/mertuil/Anatomia-Turcica/pages -F https_enforced=true
```

1. **PR'ı birleştir.** GitHub, elle başlatılan bir iş akışını ancak varsayılan dalda (main) duruyorsa gösterir ve çalıştırır.
2. **Pages kaynağı.** GitHub'da deponun sayfası: **Settings → Pages → Build and deployment → Source** → **GitHub Actions**. GitHub hazır iş akışları önerebilir; hiçbirini seçmeye gerek yok, iş akışı depoda.
3. **Özel alan adı.** Aynı sayfada **Custom domain** kutusuna `turcica.mertocak.com` yazılır, **Save** düğmesine basılır. GitHub alan adını hemen denetler; DNS kaydı açılana kadar uyarı göstermesi olağandır. Yayın iş akışla yapıldığı için depoda `CNAME` dosyası gerekmez; GitHub ayarı kendisi saklar.
4. **DNS kaydı.** `mertocak.com` alan adının DNS panelinde yeni bir CNAME kaydı açılır:
    - Ad (host): `turcica`
    - Değer (hedef): `mertuil.github.io` (deponun adı eklenmez)

    `atlas.mertocak.com` için yapılanın aynısıdır. Kaydın yayıldığı terminalde denetlenebilir; yanıtta `mertuil.github.io` görünmelidir:

    ```bash
    dig turcica.mertocak.com +noall +answer
    ```
5. **`anatomi.mertocak.com` yönlendirmesi (518. karar).** GitHub Pages bir depoda yalnız tek özel alan adına (`turcica.mertocak.com`) izin verdiği için, `mertocak.com` alan adının DNS sağlayıcısı olan **Porkbun** panelindeki **URL Forwarding** bölümünden `anatomi` alt alan adı `https://turcica.mertocak.com` adresine kalıcı (`301 Permanent Redirect`, HTTPS ve yol/karma korunarak) yönlendirilir:
    ```bash
    curl -IL https://anatomi.mertocak.com
    ```
6. **Alan adını hesapta doğrulama (isteğe bağlı).** GitHub'da kişisel **Settings → Pages → Add a domain** ile `mertocak.com` eklenir ve GitHub'ın verdiği TXT kaydı DNS paneline yazılır. Böylece `mertocak.com`'un hiçbir alt alan adı başka bir GitHub hesabınca kullanılamaz. Atlas için daha önce yapıldıysa bu adım atlanır.
7. **Yayın.** Sahibi "yayınla" der; iş akışı main'de başlatılır:
    - GitHub'da **Actions → Yayın → Run workflow**, dal olarak `main` seçilir, **Run workflow** düğmesine basılır;
    - ya da terminalde: `gh workflow run yayin.yml --ref main`, sonra izlemek için `gh run watch`.

    İş akışı birkaç dakika sürer. Bitince sayfa özel alan adında açılır.
8. **HTTPS.** GitHub alan adı için sertifikayı birkaç dakika ile birkaç saat içinde kurar. Sertifika hazır olunca Pages sayfasındaki **Enforce HTTPS** kutusu işaretlenir; işaretlenemiyorsa sertifika henüz hazır değildir.
9. **Yönlendirme ve araç kartı.** Site deposunda (`mertuil/mertocak.com`) `araclar/3b-atlas/index.html` adlı küçük bir sayfa alt alan adına yönlendirir. Ana sayfadaki `TOOLS` dizisine kart, `sitemap.xml` dosyasına satır eklenir. Site deposundaki her değişiklik sahibinin onayıyla yapılır.

## Her yayında

1. `site/` yerelde denenir (`http://localhost:8000/site/`); dış istek olmadığı tarayıcının ağ sekmesinden doğrulanır.
2. Veri doğrulaması, sınamalar ve tip denetimi geçer (`npm run dogrula`, `npm test`, `npm run tip`). İş akışı bunları yeniden çalıştırır.
3. Yayın kopyası yerelde çıkarılıp açılır (yukarıda "Yayın kopyası"). `?taslak=1` eklenince de taslak görünmemelidir.
4. Sahibi "yayınla" der; iş akışı main'de başlatılır (yukarıda 6. adım).
5. Canlı adres telefonda ve masaüstünde açılıp denenir. Ağ sekmesinde yalnız `turcica.mertocak.com` adresine istek gitmelidir.
6. Değişen dosyalar önbelleğe takılmasın diye sürüm, dosya adresine sorgu olarak eklenir (`?v=2` gibi). Sürüm `site/js/ayar.js` içindeki `surum` alanıdır; veri ve model adreslerine oradan eklenir. Veri ya da model değişince bu alan artırılır. GitHub Pages dosyaları tarayıcıda 10 dakika önbellekte tutar; sürümü değişmeyen bir dosyanın yenisi ziyaretçiye en geç 10 dakika sonra ulaşır.

## Sorun çıkarsa

- **"Branch "main" is not allowed to deploy to github-pages due to environment protection rules."** Deponun **Settings → Environments → github-pages** sayfasında, yükleme yapabilecek dallar listesine `main` eklenir.
- **Sınama, doğrulama ya da tip denetimi adımı başarısız.** Yükleme yapılmamıştır; yayındaki sürüm değişmez. Hata giderilip main'e alınır, iş akışı yeniden başlatılır.
- **Alan adı denetimi geçmiyor** (Pages sayfasında "DNS check unsuccessful"). DNS kaydının yayılması zaman alabilir; `dig` komutuyla kayıt denetlenir, sonra Pages sayfasında alan adı yeniden kaydedilir.
- **Sertifika gelmiyor** (**Enforce HTTPS** kutusu işaretlenemiyor; `gh api repos/mertuil/Anatomia-Turcica/pages` yanıtında `https_certificate` boş). Alan adı DNS kaydından önce yazıldıysa GitHub sertifikayı kendiliğinden istemeyebilir; aynı adı yeniden kaydetmek de yetmeyebilir. DNS kaydı çözülüyorsa alan adı kaldırılır ve hemen yeniden eklenir; sertifika birkaç dakikada gelir. İlk yayında böyle oldu: 40 dakika gelmeyen sertifika, yeniden eklemeden bir dakika sonra geldi. GitHub'ın alan adı denetimi (DNS, CAA kaydı, HTTPS'e uygunluk) `gh api repos/mertuil/Anatomia-Turcica/pages/health` ile okunur. Sertifika yeni geldiyse bir sunucu birkaç dakika eski sertifikayı (`*.github.io`) gösterebilir ve tarayıcı gizlilik hatası verir; birkaç dakika sonra düzelir.
- **Önceki sürüme dönmek.** main'deki değişiklik geri alınır (`git revert`) ve iş akışı yeniden başlatılır.

## Sınırlar

- GitHub Pages: yayınlanan site en çok 1 GB olabilir; ayda 100 GB'lık esnek bir bant genişliği sınırı vardır. Yayın kopyası bugün 58 MB'tır (109 dosya); ilk açılışta 3,12 MB iner.
- GitHub 100 MiB'den büyük dosyayı kabul etmez.
- Bütçe önerisi: tek bir model dosyası 10 MB'ı, bir fazın yayına eklediği toplam 50 MB'ı geçmesin. Görüntüleme fazındaki veriler (BT, MR) bu bütçeye sığmayacağı için ayrı bir sunucuda tutulabilir; varlıkların taban adresi bu yüzden tek yerden ayarlanır. Görüntüleme setleri (üç set, 25,7 MB; 282 blok dosyası, 316) şimdilik depoda durur; `npm run dogrula` görüntüleme dosyalarında tek dosyayı 25 MB, toplamı 100 MB ile sınırlar (`KARARLAR.md`, 229; açık karar 59).

## Sitedeki araç kartı

Ana sayfadaki `TOOLS` dizisinde bir kartın alanları: `tp` (tür ve yıl; tr, en), `tr` ve `en` (başlık), `d` (açıklama; tr, en), `go` (düğme metni; tr, en), `url`, `img`, `lic`. Kart görseli `thumb.jpg` (1200×640) ve paylaşım görseli `og.jpg` (1200×630) site deposunda `araclar/3b-atlas/` altında durur.

## İlk kararlı sürümde

Sürüm numarası ve tarih `README.md` dosyasına yazılır. Atıf dosyası ve arşiv kaydı sahibinin kararına bağlıdır.
