# Anatomia Turcica: ajan çalışma kuralları

Bu dosya bu depoda çalışan bütün kodlama ajanlarının ortak kurallarıdır ve her oturumun başında okunur. Codex ve Antigravity onu kendiliğinden okur, Claude Code `CLAUDE.md` üzerinden okur. Ayrıntılar `belgeler/` altındadır. Bir çelişki görürsen `belgeler/KARARLAR.md` geçerlidir; orada da yoksa sahibine sor.

## Önce devir: ajanlar sırayla çalışır

Sahibi bu projede Claude Code, Codex ve Antigravity'yi sırayla kullanır; birinin kullanım sınırı dolunca öbürüyle sürdürür. Aynı anda yalnız bir ajan çalışır. Ajanların ortak hafızası depodaki dosyalardır: kalıcı kurallar bu dosyada ve `belgeler/` altında, güncel durum devir defterinde. Aracın kendi belleğine proje bilgisi yazma; öbür ajanlar orayı göremez.

**Devir defteri**, ana klasörün kökündeki `DEVIR.md` dosyasıdır ve depoya girmez. Şu an kimin çalıştığını, sıradaki işi, yarım kalanları ve sahibine sorulacakları tutar; altta kısa bir kayıt vardır. Çalışma kopyasındaysan (worktree) defterin yolunu `node araclar/devir.mjs yol` verir. Eski ayrıntılar aynı yerdeki `DEVIR-ARSIV.md` dosyasındadır; onu yalnız gerektiğinde oku.

Sahibinin kısa sözleri:

- **"devral"** (yeni oturumda "devam" da aynıdır): başlangıç adımlarını yap, sonra defterdeki sıradaki işi sürdür.
- **"devret"**: elindeki adımı işle, defteri güncelle, `node araclar/devir.mjs birak` çalıştır ve dur.

**Başlarken.** Bu adımları yeni oturumda, "devral" ya da "devam" sözünde ve uzun bir aradan sonra yap. Bağlamındaki eski bilgiye güvenme; arada başka bir ajan çalışmış olabilir.

1. `node araclar/devir.mjs durum` çalıştır. Komut dalı, işlenmemiş değişiklikleri, çalışma kopyalarını, son işlemeleri ve defterin başını gösterir.
2. Defterin "Sıradaki iş" ve "Yarım kalanlar" bölümlerini oku.
3. `node araclar/devir.mjs basla <ad>` ile kendini deftere yaz; ad `claude`, `codex` ya da `antigravity` olur. Defterde başka bir ajan etkin görünüyorsa: sahibi "devral" dediyse aynı komutu `--devral` ile çalıştır ve ilk cevabında hangi ajanın ne zamandan beri etkin göründüğünü söyle. Sahibi "devral" demediyse dur ve önce ona sor.

**Çalışırken.** Küçük ve çalışır adımlarla ilerle; her adım bir işleme (commit) olsun. Her işlemeden sonra defterin "Sıradaki iş" bölümünü yeniden yaz ve kayda bir satır ekle: `node araclar/devir.mjs not "<ne yapıldı>"`. Kullanım sınırı her an dolabilir; defter hiçbir zaman bir adımdan fazla geride kalmasın.

**Bırakırken.** İş bitince, sahibi "devret" deyince ya da sınırın dolmak üzere olduğunu görünce yaptığını işle, defteri güncelle ve `node araclar/devir.mjs birak` çalıştır.

**Çakışmamak için:**

- Her ajan kendi önekiyle dal açar: `claude/`, `codex/`, `antigravity/`. Devraldığın iş birleşmemiş bir daldaysa o dalın ucundan kendi dalını aç. Başka bir ajanın dalına işleme ekleme; o dalı yeniden dizme (rebase), zorla gönderme ya da silme.
- Önceki ajandan kalan işlenmemiş değişiklikleri silme; `git stash`, `git reset` ya da `git checkout -- <dosya>` ile geri alma. Defter bu değişiklikleri anlatıyorsa ve sınamalar geçiyorsa kendi dalında "Önceki oturumun yarım işi: ..." başlığıyla işle. Defter anlatmıyorsa dokunma ve sahibine sor.
- `.claude/worktrees/` altındaki ya da başka bir aracın açtığı çalışma kopyalarına yazma, onları silme.
- `belgeler/KARARLAR.md`'ye karar eklerken son numaraya hem kendi dalında hem `origin/main`de bak ve bir fazlasını al.
- Yerel sunucuyu sahibi kendi terminalinde 8000 kapısında açar. Sunucu başlatmadan önce `lsof -nP -iTCP:8000 -sTCP:LISTEN` ile bak; açıksa onu kullan. Kendi açtığın sunucuyu iş bitince kapat.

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

- Oturuma başlarken `belgeler/HEDEF-OZELLIKLER.md` ve `belgeler/YOL-HARITASI.md` dosyalarını oku. Hedef o listenin tamamıdır; fazlar yol haritasındaki sırayla kurulur. `belgeler/KARARLAR.md` çok uzundur (360 KB'tan fazla): baştan sona okuma, işinle ilgili yerlerini ara (`grep`); en yeni kararlar "Varsayılan teknik seçimler" başlığından hemen öncedir.
- Sahibine yalnız içerik, lisans ve yayınla ilgili konuları sor. Bir soru bir parçayı kilitliyorsa o parçayı atla, geri kalanla ilerle; soruları faz sonundaki özetle birlikte sor.
- Her fazın sonunda sayfayı yerelde göster ve kısa özet ver; sonra sıradaki faza geç.
- Küçük ve çalışır adımlarla ilerle. Her adımdan sonra sayfayı yerelde aç ve gözünle doğrula: depo kökünde `python3 -m http.server 8000`, sonra `http://localhost:8000/site/`.
- Yeni bir karar çıktığında `belgeler/KARARLAR.md` dosyasına tarihle ekle.
- Ham indirmeler ve Blender dosyaları `ham/` altında durur ve depoya girmez. Nasıl üretildikleri `belgeler/VERI-HATTI.md` dosyasında yazar; hat yeniden kurulabilir olmalıdır.
- İş bitince üç şeyi kısaca yaz: ne yapıldı, nasıl denendi, sırada ne var.

## Git, gönderme ve yayın

- Depo (`mertuil/Anatomia-Turcica`) herkese açıktır. Gönderilen (push) her dosya, taslaklar dahil, herkesçe okunur. İşlemeyi (commit) göndermeden ayrı tut; göndermeden önce sahibine neyin gideceğini söyle ve onayını al.
- Bu Mac'te git kimliği ayarlı değildir ve kalıcı olarak ayarlanmaz. İşlemeyi şu kimlikle yap: `git -c user.name='Mert Ocak' -c user.email='205894051+mertuil@users.noreply.github.com' commit ...`. Böylece özel e-posta ya da kurum adresi geçmişe girmez.
- İşleme mesajı Türkçedir: "Konu: ayrıntı" biçiminde başlık, 72 sütunda kırılmış gövde, karar numarası parantez içinde. Mesaja ve PR metnine imza ya da atıf satırı (Co-Authored-By ve benzeri) yazılmaz; içeriğin nasıl üretildiği de yazılmaz.
- Düz `git push` kimlik bilgisi bulamaz. Şöyle gönder: `git -c credential.helper= -c credential.helper='!gh auth git-credential' push origin <dal>` (`gh`, sahibinin hesabıyla oturum açmıştır).
- `main`in geçmişi düzdür. Dal `origin/main`in ucundan çıkıyorsa ileri sarılır: `git push origin <dal>:main`, zorlamasız. Çıkmıyorsa birleşik hâli yerelde sına (`npm test`, `npm run tip`, `npm run dogrula`), sonra `gh pr merge <n> --rebase --match-head-commit <uç>`. Zorla gönderme ve geçmişi yeniden yazma yalnız sahibinin açık talimatıyla yapılır. PR açma onayı birleştirme onayı sayılmaz.
- `main`e birleştirmek siteyi yayınlamaz. Yayın, sahibinin onayıyla `gh workflow run yayin.yml --ref main` komutuyla elle başlar. Canlı dosyayı denetlerken Pages önbelleğini sorgu ekiyle atla: `curl "https://turcica.mertocak.com/js/dil.js?d=$(date +%s)"`.
- İş akışı dosyasına (`.github/workflows/`) dokunan bir dal ancak `gh` jetonunda `workflow` izni varsa gönderilebilir; `gh auth status` ile bak. İzin yoksa sahibine söyle; izni o verir.
- Çalışma kopyasında `node_modules` yoktur: `npm ci` çalıştır ya da ana klasördeki `node_modules`'e bağ (symlink) kur. Tip denetimi için `npx tsc` değil `npm run tip` kullan; `npx tsc` ilgisiz bir paketi indirir.
- `ham/` depoya girmez ve ana klasördedir. Çalışma kopyasında ürettiğin ham dosyaları ve TA2 okumalarını (`ham/ta2/okuma/<bölüm>/`) ana klasördeki `ham/` altına al; birleştirmeden önce eksik kalmadığını denetle.
- Bir ekranı EasyAnat'a benzetirken sahibine yan yana görüntüyle birlikte düğme düğme bir davranış listesi ver: EasyAnat'ta ne oluyor, bizde ne oluyor. İçerik gerektiren farkları ayrı işaretle; onlar sahibinin onayını bekler.
