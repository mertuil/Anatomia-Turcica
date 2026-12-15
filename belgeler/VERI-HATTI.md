# Veri hattı

Model ve terim verisinin ham kaynaktan yayınlanan dosyalara nasıl dönüştüğünü anlatır. Hat her zaman yeniden çalıştırılabilir olmalıdır: ham dosyalar depoya girmez, onları işleyen adımlar ve betikler girer.

Ham dosyalar depo kökündeki `ham/` klasöründe durur. Betikler bir çalışma kopyasında (git worktree) çalışıyorsa ve orada `ham/` yoksa ana kopyadaki klasörü kullanır; `HAM` ortam değişkeniyle başka bir klasör gösterilebilir.

Sistemler (iskelet, eklemler, kaslar ...) tek tek eklenir. Her sistemin kendi yapı tablosu, eşleme tablosu ve model dosyası vardır; iskeletten sonrakilerin bir de kural dosyası. Yeni bir sistem eklenirken izlenen sıra bu belgenin sonundadır ("Yeni bir sistem").

## Kaynaklar

| Kaynak | Adres | Ne için |
|---|---|---|
| Z-Anatomy, Models-of-human-anatomy | github.com/Z-Anatomy/Models-of-human-anatomy | **Kullanılan kaynak.** Blender şablonu (`Z-Anatomy.zip`) ve TA2 tablosu (`TA2.csv`). Baş-Boyun Anatomi Atlası'nda da bu depo kullanılmıştı |
| Z-Anatomy, The-blend | github.com/Z-Anatomy/The-blend | Aynı şablonun geliştirme deposu; biyomekanik dosyası (`Z-Biomechanics.7z`) buradadır. Şimdilik kullanılmadı |
| TA2 (FIPAT) | fipat.library.dal.ca | Terimlerin resmî kaynağı. Belgeler (Front Matter, Part 2, Part 3, Errata) bu sayfadaki bağlantılardan iner; dosyalar `cdn.dal.ca` üzerinden gelir |
| BodyParts3D 4.0 (DBCLS) | dbarchive.biosciencedbc.jp/en/bodyparts3d | Ek kaynak: Ileum, Corona ciliaris ("Ek kaynaklar"). CC BY 4.0 |
| HRA, 3B referans organları (HuBMAP) | cdn.humanatlas.io/digital-objects/ref-organ/ | Ek kaynak: kadın iç genital organları ("Ek kaynaklar"). CC BY 4.0 |
| IE-Map | gin.g-node.org/SpaceGinny/IEMap | Ek kaynak: iç kulak ("Ek kaynaklar"). CC BY 4.0 |
| Sahibinin kas simülatörü | `mertuil/mertocak.com` deposu, `araclar/kaslar/veri/` | Kas kartlarının bilgileri (`KARARLAR.md`, 158 ve 169). Sahibinin kendi içeriğidir (tüm hakları saklıdır); o depo yalnız okunur |
| Baş-Boyun Anatomi Atlası | `mertuil/bas-boyun-anatomi-atlasi` deposu, `index.html` | Baş ve boyun yapılarının atlas kartları ("Atlas kartları"; `KARARLAR.md`, 221). CC BY-SA 4.0 |

FIPAT'tan indirilen Part 2 ve Part 3 belgeleri 2.07 sürümüdür. Errata belgesi sürümleri sayar: 2.00 (6 Ağustos 2019) ile 2.06 (25 Ağustos 2020) arası ve Part II-V'in düzeltildiği 2.07 (16 Ağustos 2021). İskelet, eklem ve kas terimleri Part 2'de, iç organ terimleri Part 3'te, dolaşım ve lenf terimleri Part 4'te, sinir sistemi ve duyu organı terimleri Part 5'tedir. Part 1, Part 4 ve Part 5'in elde yalnız 2020 tarihli 2.06 kopyaları vardır (`ham/ta2/`, adlarında `-v2.06`); Part 4 ve Part 5'in güncel sürümünün indirilip indirilmeyeceği açık karardır (`KARARLAR.md`, açık karar 22). Bu kopyalardan okunan terimlere Errata'nın 2.07 düzeltmeleri işlenir. Errata belgesi sürüm sürüm bölümlere ayrılmıştır: 2.07 düzeltmeleri son bölümdedir (PDF s. 13-25); önceki bölümlerdeki düzeltmeler 2.06 kopyalarında zaten basılıdır.

İndirilen sürümler, tarihler ve dosya özetleri `veri-hatti/KAYNAK-SURUM.md` dosyasındadır. Ham dosyaların yeri:

| Klasör | İçerik |
|---|---|
| `ham/z-anatomy/indirilen/` | `Z-Anatomy.zip`, `TA2.csv`, deponun `Readme.md` ve `License.txt` dosyaları, işleme kimliği (`ISLEME.txt`) |
| `ham/z-anatomy/acik/Z-Anatomy/` | Açılmış şablon; model `Startup.blend` dosyasıdır |
| `ham/z-anatomy/envanter/` | Envanter çıktıları (`nesneler.csv`, `nesneler.json`, `koleksiyonlar.txt`) |
| `ham/z-anatomy/disa-aktarim/` | Sıkıştırılmamış modeller (`iskelet.glb`, `eklem.glb`, `kas.glb`, `dolasim.glb`, `lenf.glb`, `sinir.glb`, `beyin.glb`, `solunum.glb`, `sindirim.glb`, `urogenital.glb`, `bobrek-nc.glb`, `endokrin.glb`, `duyu.glb`) ve dışa aktarım raporları (`iskelet-rapor.json` gibi) |
| `ham/ta2/` | FIPAT'ın TA2 belgeleri; okumak için çizilen sayfa ve satır görüntüleri (`sayfalar/`, `satirlar/`); bölüm bölüm okumalar (`okuma/<bölüm>/`: iki okuyucunun dosyaları, `karar.csv`, `ek.csv`, okuyuculara verilen görüntüler ve ayrışmaya bakılan görüntüler) |
| `ham/eksik-yapilar/` | Ek kaynaklar: indirilenler (`indirilen/bp3d/`, `indirilen/hra/`, `indirilen/iemap/`), Z-Anatomy'deki başvuru ağları (`za-ref/`), sıkıştırılmamış modeller ve raporları (`disa-aktarim/`) |
| `ham/npm/` | three.js paketi (`three-0.187.0.tgz`) |
| `ham/kas-simulator/` | Kas simülatörünün veri dosyaları (`kaslar.js`, `sinirler.js`, `terimler.js`) |

## Kaynaklarda görülenler (6 Aralık 2026)

**`TA2.csv` (Z-Anatomy).** 7.314 veri satırı vardır. Sütunlar: `TA2ID`, `English`, `Latin`, `Français`, `Español`, `Portugues`, `Italiano`, `Parsi`. Türkçe sütun yoktur. Dosyanın biçimi alışılmadık: başında BOM ve boş bir satır bulunur, her satır baştan sona tırnak içindedir, ayırıcı noktalı virgüldür. 16 satır tümüyle boştur. 7.192 satırın kimliği sayıdır (en büyüğü 7228). 105 satır dişler için `906*11` biçiminde, TA2'de bulunmayan ek kimlikler taşır. `veri-hatti/ortak.mjs` içindeki `csvOku` bu biçimi okur.

**Blender dosyası (`Startup.blend`).** 7.184 nesne vardır: 4.569 ağ, 1.660 yazı, 951 eğri. Nesne adları İngilizcedir ve sonekle ayrılır:

| Sonek | Tür | Sayı | Ne |
|---|---|---|---|
| `.r`, `.l` | ağ, eğri | 1.367 ve 1.362 | Sağ ve sol yapı |
| (soneksiz) | ağ, eğri | 758 | Tek (orta hat) yapılar |
| `.j`, `.i` | üçgensiz ağ | 1.228 ve 344 | Etiketlerin işaret çizgileri (adları yazı nesneleriyle eşleşir) |
| `.t`, `.s` | yazı | 786 ve 343 | Etiket yazıları |
| `.g` | yazı (11'i ağ) | 532 | Grup başlıkları |
| `.ol`, `.or`, `.el`, `.er` | ağ | 136, 133, 97, 89 | Kas yapışma yerleri (`2: Muscular insertions` koleksiyonu; sol ve sağ) |

- Koleksiyonlar sistemlere göre numaralıdır (`1: Skeletal system`, `2: Muscular insertions`, `3: Joints`, ... `9: Regions of human body`). Bir nesne birden çok koleksiyonda bulunabilir; bu yüzden seçim koleksiyona göre değil, eşleme tablosundaki nesne adına göre yapılır.
- Ağların yarıdan çoğunda uygulanmamış değiştirici vardır (yüzey yumuşatma, kalınlık verme, kanca). 1.332 ağ eksi ölçekle aynalanmış durur: sol taraftaki nesnelerin çoğu, sağdaki ağ verisini aynalayarak kullanır. İskelette 111 çiftin 110'u böyledir.
- Kemik parçaları da ayrı nesnedir (sternumun üç bölümü gibi); sinüsler ve etmoid hücreler, kemiği oymak için kullanılan hacim nesneleridir.
- Birkaç nesnenin yan soneki eksik ya da ters verilmiştir. Eksik sonekte soneksiz nesne eksik yanı doldurur. Ters sonekte dışa aktarım nesnenin konumuna bakar: eklemlerde Lateral temporomandibular ligament'in `.l` nesnesi hastanın sağındadır (model hattı, 5. adım).
- Kas malzemeleri doku türüne göre değil hareket türüne göre adlandırılmıştır ("abductor", "flexion", "masticator" gibi); dışa aktarım bunları kas sınıfına bağlar.
- Gırtlağın eklemleri ve bağları `3: Joints`, gırtlak ve burun kıkırdakları `1: Skeletal system` koleksiyonundadır; solunum sistemi bunları da alır (`KARARLAR.md`, 129. karar). Kulak kemikçiklerinin eklemleri yalnız bir başlıktır; ağları yoktur.
- Bazı başlıklar boştur, altlarında ağ yoktur: Ileum, Caecum, Rectum, Anal canal, kadın genital organlarının başlıkları, Olfactory organ ve Paranasal sinuses. Yarım daire kanallarının yalnız etiketi vardır; ağları Vestibule ağının içindedir. Corpus ciliare yalnız bir eğridir (`KARARLAR.md`, açık kararlar 38 ve 39).
- Bazı yapılar iki kez modellenmiştir: karaciğer hem bütün olarak hem de sekiz segmentiyle; göz küresinin ön ve arka segmenti içlerindeki yapıları saran hacimlerdir. İkisi birlikte çizilince yüzeyler iç içe geçer (`KARARLAR.md`, 135 ve 136. kararlar).
- Şablon kendi betikleriyle gelir (`__init__.py`, `Anatomy-shortcuts.py`). Bunlar çalıştırılmaz: Blender `--factory-startup --disable-autoexec` ile açılır, yalnız `Startup.blend` okunur.

**TA2 belgeleri (FIPAT).** PDF'ler kopyalamaya karşı korumalıdır: görüntüleme ve yazdırma serbest, metin kopyalama kapalıdır. Koruma kaldırılmaz, metin araçla çekilmez; terimler okunarak geçirilir (aşağıda, terim hattı). İskelet terimleri Part 2'de, Chapter 2: Bones bölümündedir (basılı sayfa numarasıyla s. 22-55); eklem ve kas terimleri de Part 2'dedir. Dolaşım ve lenf terimleri Part 4'te, sinir sistemi terimleri Part 5'tedir (5363-6617). İç organ terimleri Part 3'tedir; Part 3 gırtlak ve burun kıkırdaklarını ve gırtlağın eklemlerini yalnız anar, terimleri için Part 2'ye gönderir. Endokrin bezler Part 4'te (3852-3874), duyu organları Part 5'tedir (6730 ve sonrası). Karşılaştırılan satırların hemen hepsinde sayısal kimlikler Z-Anatomy tablosundaki kimliklerle örtüşür; üç tendon kılıfı teriminin (2579-2581) numaraları Z-Anatomy tablosunda yer değiştirmiştir (`KARARLAR.md`, 72. karar). TA2, her bireyde bulunmayan yapıların terimini parantez içinde verir (Front Matter, User Guide).

**Baş-Boyun Anatomi Atlası'nın betikleri.** Sahibinin bilgisayarında bulunamadı (`~/anatomi_batch` kart ve soru üretim aracıdır). Hat sıfırdan yazıldı (`KARARLAR.md`, 15. karar).

## Model hattı

Komutlar depo kökünde çalıştırılır. Blender 4.4.0 ve Node.js 22 ile denendi.

1. **İndir.** `Z-Anatomy.zip` ve `TA2.csv`, `ham/z-anatomy/indirilen/` altına alınır; zip `ham/z-anatomy/acik/` altına açılır. İndirilen sürümün tarihi, işleme kimliği ve dosya özetleri `veri-hatti/KAYNAK-SURUM.md` dosyasına yazılır.
2. **Envanter.** Her nesnenin adı, türü, koleksiyonu, üst nesnesi, üçgen sayısı ve değiştiricileri bir tabloya dökülür. Kaynak dosya değişmez.

   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec ham/z-anatomy/acik/Z-Anatomy/Startup.blend --python veri-hatti/envanter.py -- --cikti ham/z-anatomy/envanter
   ```

3. **Eşle.** Her nesne bir yapı kimliğine bağlanır. Her model dosyasının kendi eşleme tablosu vardır ve tablonun adı model adıyla başlar: `veri-hatti/esleme/<model>-esleme.csv`. Sütunlar ve işlemler (`al`, `birlestir`, `disarida`) `veri-hatti/esleme/BENIOKU.md` dosyasındadır; dışarıda bırakılan her nesnenin gerekçesi `not` sütununda yazar. İskeletin eşleme tablosu ilk dilimde, kural dosyalarından önce kuruldu ve elle düzenlenir. Öbür sistemlerin tabloları, yapı tablosuyla birlikte kural dosyasından üretilir (terim hattı, 1. adım); elle düzeltilmez, kural değiştirilip yeniden üretilir. Bir sistemin birden çok model dosyası olabilir: sinir sisteminin yapıları `sinir` ve `beyin` dosyalarına, ürogenital sistemin yapıları `urogenital` ve `bobrek-nc` dosyalarına, duyu organlarının Z-Anatomy'den gelen yapıları `duyu` dosyasındadır (ek kaynaklardan gelenler için "Ek kaynaklar"); her dosyanın kendi eşleme tablosu vardır.
4. **Lisans süzgeci.** `LISANSLAR.md` içindeki tabloya bakılır. Lisansı belirsiz (beyin parçaları) ya da ticari olmayan (iç kulak, böbrek) parçalar ayrı model dosyalarında, dolayısıyla ayrı eşleme tablolarında tutulur (`KARARLAR.md`, 52, 54 ve 55. kararlar). İskelet, eklem, kas, dolaşım, lenf, solunum, sindirim ve endokrin modellerinde böyle parça yoktur. Sinir sisteminde malzemesi `Brain`, `Brain-Inner` ya da `White matter` olan nesneler kural dosyasıyla `beyin` dosyasına ayrılır (`KARARLAR.md`, 119. karar). Ürogenital sistemde Kidney ve Renal pelvis `bobrek-nc` dosyasına ayrılır; bu dosya yalnız ticari olmayan kullanıma açıktır ve adları `-nc` ile biter (`KARARLAR.md`, 137. karar).
5. **Dışa aktar.** Eşleme tablosundaki `al` ve `birlestir` satırları tek bir GLB'ye yazılır; her yapı ayrı bir ağdır.

   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec ham/z-anatomy/acik/Z-Anatomy/Startup.blend --python veri-hatti/disa-aktar.py -- --esleme veri-hatti/esleme/kas-esleme.csv --cikti ham/z-anatomy/disa-aktarim/kas.glb --varsayilan kas
   ```

   Model başına seçenekler:

   | Model | `--esleme` | `--cikti` | `--varsayilan` |
   |---|---|---|---|
   | iskelet | `veri-hatti/esleme/iskelet-esleme.csv` | `ham/z-anatomy/disa-aktarim/iskelet.glb` | verilmez (`kemik`) |
   | eklem | `veri-hatti/esleme/eklem-esleme.csv` | `ham/z-anatomy/disa-aktarim/eklem.glb` | `bag` |
   | kas | `veri-hatti/esleme/kas-esleme.csv` | `ham/z-anatomy/disa-aktarim/kas.glb` | `kas` |
   | dolasim | `veri-hatti/esleme/dolasim-esleme.csv` | `ham/z-anatomy/disa-aktarim/dolasim.glb` | `kalp` |
   | lenf | `veri-hatti/esleme/lenf-esleme.csv` | `ham/z-anatomy/disa-aktarim/lenf.glb` | `lenf` |
   | sinir | `veri-hatti/esleme/sinir-esleme.csv` | `ham/z-anatomy/disa-aktarim/sinir.glb` | `sinir` |
   | beyin | `veri-hatti/esleme/beyin-esleme.csv` | `ham/z-anatomy/disa-aktarim/beyin.glb` | `beyin` |
   | solunum | `veri-hatti/esleme/solunum-esleme.csv` | `ham/z-anatomy/disa-aktarim/solunum.glb` | `organ` |
   | sindirim | `veri-hatti/esleme/sindirim-esleme.csv` | `ham/z-anatomy/disa-aktarim/sindirim.glb` | `organ` |
   | urogenital | `veri-hatti/esleme/urogenital-esleme.csv` | `ham/z-anatomy/disa-aktarim/urogenital.glb` | `organ` |
   | bobrek-nc | `veri-hatti/esleme/bobrek-nc-esleme.csv` | `ham/z-anatomy/disa-aktarim/bobrek-nc.glb` | `organ` |
   | endokrin | `veri-hatti/esleme/endokrin-esleme.csv` | `ham/z-anatomy/disa-aktarim/endokrin.glb` | `bez` |
   | duyu | `veri-hatti/esleme/duyu-esleme.csv` | `ham/z-anatomy/disa-aktarim/duyu.glb` | `organ` |

   - `--varsayilan`, malzemesi tanınmayan ya da malzemesiz yüzlerin doku sınıfıdır; verilmezse `kemik` alınır.
   - Eğri nesneler ağa çevrilmeden önce kopyalarında çözünürlükleri düşürülür: `--egri-cozunurluk` (eğri boyunca ara nokta; varsayılan 3, kaynakta 12) ve `--egri-kesit` (kesitin çözünürlüğü; varsayılan 1, kaynakta 4). Eğri nesneler dolaşım (damarlar), sinir (sinirler) ve solunum (bronşlar) modellerindedir; üçü de varsayılan çözünürlükle ağa çevrildi.
   - Değiştiriciler uygulanır, nesne dönüşümü ağın içine işlenir.
   - Ağ adlarında yalnız küçük harf, rakam ve alt çizgi kullanılır (`femur_sag`, `femur_sol`, `corpus_sterni`). three.js, GLB yüklerken düğüm adlarındaki nokta ve boşluk gibi karakterleri değiştirebildiği için ada tek başına güvenilmez; yapı kimliği ve taraf ayrıca düğümün ek bilgisine (glTF `extras`: `yapi`, `taraf`) yazılır. Blender nesne adlarını 63 baytta kestiği için daha uzun ağ adları ek bilgiye `ag` alanı olarak da yazılır (kas modelinde 6 ağ).
   - Sağ ve sol aynı ağ verisini paylaşıyorsa sol taraf, sağın ağını orta düzleme göre aynalayan bir düğüm olarak yazılır.
   - Çift yapının iki nesnesi açıkça ters taraftaysa (sağ diye adlandırılan nesne hastanın solunda, sol diye adlandırılan sağında) ikisi yer değiştirir.
   - Tarafı `tek` olan yapının bütün nesneleri tek ağda toplanır; kaynakta orta hatta iki yarım olarak modellenmiş yapılar böyle birleşir. `birlestir` satırlarının nesneleri de aynı kimliğin tek ağında toplanır.
   - Malzemeler kaldırılır. Doku sınıfı her yüzün malzeme adından çıkarılır (`disa-aktar.py`, `MALZEME_SINIFI`; bir ağın yüzleri birden çok sınıfta olabilir) ve köşe rengi (`COLOR_0`) olarak saklanır. Sayfa kendi malzemesini kullanır, doku ayrımını bu renkten alır. Renkler bizim paletimizdir (`SINIF_RENGI`). Kullanılan sınıflar:

     | Sınıf | Renk (sRGB) | Doku |
     |---|---|---|
     | `kemik` | 232, 222, 200 | Kemik |
     | `kikirdak` | 170, 198, 214 | Kıkırdak |
     | `dis`, `dis-koku`, `dentin` | 246, 244, 236; 226, 208, 166; 228, 204, 156 | Diş tacı, diş kökü, dentin |
     | `kas` | 168, 70, 62 | Kas |
     | `tendon` | 218, 224, 228 | Tendon; kemikten ayrılsın diye soğuk beyaz (kemik sıcak krem) |
     | `bag` | 206, 218, 214 | Bağ |
     | `fasya` | 176, 196, 204 | Fasya |
     | `bursa` | 84, 164, 180 | Bursa |
     | `kapsul` | 164, 150, 204 | Eklem kapsülü |
     | `yag` | 234, 204, 124 | Yağ dokusu |
     | `arter`, `ven` | 196, 52, 48; 58, 88, 182 | Arter, ven |
     | `pulmoner-arter`, `pulmoner-ven` | 88, 110, 190; 204, 84, 84 | Akciğer arterleri (oksijeni az kan, mavimsi) ve venleri (kırmızımsı) |
     | `lenf` | 124, 174, 112 | Lenf düğümü, lenfoid doku |
     | `bez` | 212, 160, 96 | Bez dokusu (timus lobları, tükürük bezleri, pankreas, endokrin bezler, prostat) |
     | `organ` | 176, 98, 86 | Organ (dalak, karaciğer, böbrek, mesane) |
     | `akciger`, `bronz` | 218, 152, 150; 204, 196, 186 | Akciğer lobları; trakea ve bronşlar |
     | `mukoza` | 202, 112, 122 | Mukoza (burun boşluğu, ağız, yutak, yemek borusu, gözyaşı yolları) |
     | `bagirsak` | 212, 150, 140 | Mide ve bağırsaklar |
     | `safra` | 112, 142, 76 | Safra kesesi ve safra yolu |
     | `periton` | 228, 190, 152 | Omentumlar ve mezokolon |
     | `kanal` | 212, 212, 202 | Kanallar (üreter, üretra, ductus deferens, pelvis renalis) |
     | `goz`, `kornea`, `iris` | 236, 236, 230; 198, 218, 228; 92, 72, 52 | Sklera; kornea, ön oda, mercek ve camsı cisim; iris ve retina |
     | `sinir` | 226, 196, 84 | Sinir |
     | `beyin`, `beyin-ic` | 222, 178, 162; 230, 198, 176 | Beyin korteksi; beynin iç yüzündeki parçalar |
     | `beyaz-cevher` | 238, 234, 224 | Beyaz cevher yolları |
     | `beyincik` | 204, 152, 132 | Beyincik |
     | `cekirdek` | 188, 122, 92 | Çekirdekler |
     | `bos` | 132, 198, 212 | Beyin omurilik sıvısı boşlukları (ventriküller) |

     Paletteki öbür sınıflar (`kalp`, `deri`, `tirnak` gibi) sonraki sistemler için hazırdır.
   - Kaynakta yanlış malzeme taşıyan nesnenin sınıfı adıyla düzeltilir (`MALZEME_DUZELTMESI`). Örnekler: Hypoglossal nerve (XII) kaynakta kemik malzemesi taşır, `sinir` sınıfına yazılır; hipofizin iki lobu ve Pineal gland beyin çekirdeklerinin malzemesini taşır, `bez` sınıfına; Zonular fibres kas malzemesi taşır, `bag` sınıfına yazılır. Düzeltilen nesneler raporda `malzemesi_duzeltilen` alanındadır (`KARARLAR.md`, 124 ve 138. kararlar).
   - Eksenler: X hastanın solu, Y yukarı, Z ön. Birim metredir; iskelet yaklaşık 1,70 m boyundadır.
   - Çıktının yanına bir rapor yazılır (`kas.glb` için `kas-rapor.json`): yapı, ağ ve üçgen sayıları, doku sınıfları, tanınmayan malzemeler, ek bilgiye yazılan uzun adlar (`adi_ek_bilgide`), yan soneki ters bulunup düzeltilen nesneler (`yan_soneki_ters`) ve uyarılar. Sayılar `veri-hatti/KAYNAK-SURUM.md` dosyasındadır.
6. **Sadeleştir ve sıkıştır.** gltfpack ile iki ayrıntı düzeyi üretilir (`npm install` gltfpack'i kurar).

   ```bash
   bash veri-hatti/sikistir.sh kas 0.25
   ```

   İlk değer model adı, ikincisi hafif düzeyde bırakılacak üçgen oranı, üçüncüsü ayrıntılı düzeyinkidir; verilmezlerse 0.5 ve 1 (sadeleştirme yok) alınır. Dördüncü değer `kenar` verilirse sadeleştirmede ağların açık kenarlarındaki köşeler yerinde kalır (gltfpack `-slb`): birbirine kenarından değen parçalar (beyin korteksinin bölgeleri, beyin sapının bölümleri) arasında yarık açılmaz (`KARARLAR.md`, 125. karar). Kullanılan komutlar:

   | Model | Komut |
   |---|---|
   | iskelet | `bash veri-hatti/sikistir.sh iskelet 0.5` |
   | eklem | `bash veri-hatti/sikistir.sh eklem 0.5 1` |
   | kas | `bash veri-hatti/sikistir.sh kas 0.25` |
   | dolasim | `bash veri-hatti/sikistir.sh dolasim 0.25 1` |
   | lenf | `bash veri-hatti/sikistir.sh lenf 0.5 1` |
   | sinir | `bash veri-hatti/sikistir.sh sinir 0.25 1 kenar` |
   | beyin | `bash veri-hatti/sikistir.sh beyin 0.25 1 kenar` |
   | solunum | `bash veri-hatti/sikistir.sh solunum 0.25 0.5` |
   | sindirim | `bash veri-hatti/sikistir.sh sindirim 0.25 0.5` |
   | urogenital | `bash veri-hatti/sikistir.sh urogenital 0.5 1` |
   | bobrek-nc | `bash veri-hatti/sikistir.sh bobrek-nc 0.5 1` |
   | endokrin | `bash veri-hatti/sikistir.sh endokrin 0.5 1` |
   | duyu | `bash veri-hatti/sikistir.sh duyu 0.25 0.5` |
   | sindirim-bp3d | `bash veri-hatti/sikistir.sh sindirim-bp3d 0.5 1` ("Ek kaynaklar") |
   | duyu-bp3d | `bash veri-hatti/sikistir.sh duyu-bp3d 0.25 0.5` |
   | genital-hra | `bash veri-hatti/sikistir.sh genital-hra 0.25 0.5` |
   | kulak-iemap | `bash veri-hatti/sikistir.sh kulak-iemap 0.15 0.4` |

   - `site/modeller/<model>-ayrintili.glb`: menüden istenince yüklenen düzey. Çoğu modelde sadeleştirilmez; solunum, sindirim ve duyu organları modellerinin dışa aktarılan ağları çok üçgen taşıdığı için bu düzeyde de üçgenlerin yarısı bırakılır (`KARARLAR.md`, 139. karar).
   - `site/modeller/<model>-hafif.glb`: telefonda ve ilk açılışta kullanılan düzey. İskelette, eklemlerde, lenf, ürogenital ve endokrin modellerinde ve ticari olmayan böbrek dosyasında üçgenlerin yarısı; kaslarda, dolaşımda, sinirde, beyinde, solunumda, sindirimde ve duyu organlarında dörtte biri bırakılır: bu modeller çok üçgen taşır ve hafif dosya telefonda küçük kalmalıdır (`KARARLAR.md`, 79. karar).
   - Seçenekler: adlı düğümler ve ek bilgi korunur (`-kn -ke`), meshopt sıkıştırması (`-cc`), 16 bit konum (`-vp 16`; 14 bitte kulak kemikçikleri basamaklı görünüyordu), hafif modelde `-si <oran>`, `kenar` verilince ayrıca `-slb`.
   - Betik iki dosyanın boyutunu ve özetini yazar. Dosya boyutu değişince `site/js/ayar.js` içindeki `modelBoyutu` ve `veri-hatti/KAYNAK-SURUM.md` güncellenir.
7. **Denetle.** Her yapı kaydının modelde karşılığı, her ağın da bir yapı kaydı olduğu sınanır (hafif ve ayrıntılı dosyada ayrı ayrı). Boyut bütçesi de denetlenir: ilk açılışta inen toplam (sıkıştırılmamış) 5 MB'ı geçerse hata, tek bir model dosyası 10 MB'ı geçerse uyarı verilir (`belgeler/YAYIN.md`). Toplam, sayfanın açılışta istediği dosyalardan hesaplanır (`veri-hatti/acilis.mjs`; `KARARLAR.md`, 274).

   ```bash
   npm run dogrula
   ```

## Ek kaynaklar

Z-Anatomy'de ağı olmayan yapılar başka açık kaynaklardan alınır (`KARARLAR.md`, 172-185). Her kaynak ayrı bir model dosyasına gider ve o kaynağın lisansını taşır; lisanslar ve atıflar `LISANSLAR.md` 3. bölümde, indirilen dosyaların özetleri `veri-hatti/KAYNAK-SURUM.md` içindedir.

| Model | Kaynak | Yapılar | Başvuru yapıları (Z-Anatomy) |
|---|---|---|---|
| `sindirim-bp3d` | BodyParts3D 4.0, `isa_BP3D_4.0_obj_99.zip` (FJ2574-FJ2605) | Ileum | Hip bone.r, Hip bone.l, Sacrum (BodyParts3D'de FJ3152, FJ3288, FJ3393) |
| `duyu-bp3d` | BodyParts3D 4.0 (FJ1338) | Corona ciliaris | Iris.r, Lens.r (FJ1348, FJ1356) |
| `genital-hra` | HRA: uterus-female v1.2, fallopian-tube-female-left/right v1.2, ovary-female-left/right v1.3; başvuru için pelvis-female v1.3 | Uterus, Tuba uterina, Ovarium | Hip bone.r, Hip bone.l, Sacrum (HRA kadın pelvisinin kalça kemikleri ve sacrum'u) |
| `kulak-iemap` | IE-Map, `data/*.vtk` | Cochlea, Vestibulum, zar labirentin 10 parçası | Vestibule.r, Cochlea.r (IE-Map'in kemik labirent bölütlemesi) |

1. **İndir.** Dosyalar `ham/eksik-yapilar/indirilen/<kaynak>/` altına iner. BodyParts3D: DBCLS arşivinden `isa_BP3D_4.0_obj_99.zip` ve `partof_BP3D_4.0_obj_99.zip`; kullanılan OBJ dosyaları `indirilen/bp3d/obj/` altına açılır. HRA: `https://cdn.humanatlas.io/digital-objects/ref-organ/<kayıt>/<sürüm>/assets/<dosya>.glb`. IE-Map: `https://gin.g-node.org/SpaceGinny/IEMap/raw/master/data/<ad>.vtk`.
2. **Başvuru ağları.** Kurallardaki `hedef` nesnelerinin Z-Anatomy ağları, değiştiricileri uygulanmış olarak yazılır:

   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec ham/z-anatomy/acik/Z-Anatomy/Startup.blend --python veri-hatti/ek-referans.py
   ```

3. **Oturt ve dışa aktar.** `veri-hatti/kurallar/ek-modeller.json` her kaynağın birimini ve eksenini, her modelin yerleştirme parçalarını ve yapılarını (kaynak parçaları, taraf, doku sınıfı) yazar. Betik yalnız Python ve numpy kullanır; Blender gerekmez:

   ```bash
   python3 -I veri-hatti/ek-aktar.py            # bütün modeller
   python3 -I veri-hatti/ek-aktar.py kulak-iemap
   ```

   - Yerleştirme: kaynağın `kaynak` parçaları ile Z-Anatomy'nin `hedef` ağları arasında yinelemeli en yakın nokta (iki yönlü, en uzak %10 nokta dışarıda; `olcek` doğruysa benzerlik, değilse katı dönüşüm; rastgele seçimler sabit tohumla). `coklu_baslangic` birkaç başlangıç yönünü dener. Ortanca sapma rapora yazılır.
   - Bir yapının birden çok parçası tek ağda birleşir; `cikar` ve `cikar_mesafe`, başka bir parçaya bu mesafeden yakın yüzleri atar (vestibulum = kemik labirent − cochlea). `cift-ayna` yapılarda sol yan aynadır; `cift` yapılarda iki yanın kendi ağı vardır.
   - Çıktı: `ham/eksik-yapilar/disa-aktarim/<model>.glb` ve `<model>-rapor.json`. GLB'nin düzeni Z-Anatomy modelleriyle aynıdır (düğüm adları, ek bilgi, köşe rengi).
4. **Kayıtlar.** Bu yapıların kayıtları elle tutulan `veri-hatti/yapilar/ek.csv` tablosundadır; `model` sütunu model dosyasının adıdır. Ağı hiçbir modelde olmayan yapılar için `model` sütununa `yok` yazılır (ağsız kayıt, `KARARLAR.md` 183). Terimler `veri-hatti/terimler/ta2-fipat.csv` tablosuna FIPAT okumasıyla girer.
5. **Sıkıştır.** `bash veri-hatti/sikistir.sh <model> <hafif> <ayrıntılı>` (oranlar "Model hattı" tablosunda). Betik girdiyi önce `ham/z-anatomy/disa-aktarim/`, yoksa `ham/eksik-yapilar/disa-aktarim/` altında arar.

## Kesim

Z-Anatomy'de kendi ağı olmayan, ama komşu yapının ağının içinde kalan yapılar o ağdan kesilerek ayrılır (`KARARLAR.md`, 195 ve 200). Şimdilik tek kesim vardır: Colon ascendens ağının alt ucu Caecum olur. Kural `veri-hatti/kurallar/kesim.json` içindedir (model, kaynak ağ, yeni yapı, eşik yüksekliği). Betik dışa aktarmadan (5. adım) sonra, sıkıştırmadan (6. adım) önce çalışır ve `ham/z-anatomy/disa-aktarim/<model>.glb` dosyasını yerinde değiştirir; yeni düğüm zaten varsa atlar. Yalnız Python ve numpy gerekir:

```bash
python3 -I veri-hatti/kes.py
bash veri-hatti/sikistir.sh sindirim 0.25 0.5
```

Yeni yapının kaydı `veri-hatti/yapilar/ek.csv` tablosundadır; `model` sütunu kesilen ağın modelidir.

## Yapışma alanları

Kas yapışma alanları (Z-Anatomy'nin "2: Muscular insertions" koleksiyonu) kendi betikleriyle ayrı bir model dosyasına ve ayrı bir veri dosyasına alınır (`KARARLAR.md`, 154-157). Kaynakta her alan ayrı bir nesnedir; adı "<kasın İngilizce adı>.o[n]l|r" (origo) ya da ".e[n]l|r" (insersiyo) biçimindedir ve alan üzerinde durduğu kemiğe bağlıdır. Komutlar depo kökünde çalıştırılır; ham dosyalar ana kopyadaki `ham/` altındadır.

1. **Envanter.** Her alanın adı, üst nesnesi (kemik), malzemeleri, dünya uzayındaki x ortası (yanı konumundan okumak için) ve ağ verisini paylaştığı nesneler dökülür:

   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec ham/z-anatomy/acik/Z-Anatomy/Startup.blend --python veri-hatti/yapisma-aktar.py -- --incele ham/z-anatomy/envanter/yapisma.json
   ```

2. **Tablo ve veri.** Betik envanteri, kural dosyasını (`veri-hatti/kurallar/yapisma.json`), eşleme tablolarını ve yapı dosyasını okur; eşleme tablosunu (`veri-hatti/esleme/yapisma-esleme.csv`) ve sayfanın verisini (`site/veri/yapisma.json`) yazar. `--rapor` dosya yazmadan özeti ve uyarıları gösterir.

   ```bash
   node veri-hatti/yapisma-tablosu.mjs
   ```

   Kas adı kas eşleme tablosundan, bulunmazsa kural dosyasından kayda bağlanır; yan konumdan, kemik eşleme tablolarından, tür addan okunur. Kural dosyasında kas adına (`kokler`) ya da tek bir alana (`alanlar`) kural yazılır: bağlanacak kayıt ya da kayıtlar (`yapi`), tür (`tur`), türü sahibinin onayını bekleyen alanın önerisi (`onay`), dışarıda bırakma gerekçesi (`disarida`). Tablo elle düzeltilmez; kural değiştirilip yeniden üretilir. Tablonun sütunları `veri-hatti/esleme/BENIOKU.md` dosyasındadır.

3. **Dışa aktar.** Tablodaki `al` ve `aynala` satırları tek bir GLB'ye yazılır:

   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec ham/z-anatomy/acik/Z-Anatomy/Startup.blend --python veri-hatti/yapisma-aktar.py -- --esleme veri-hatti/esleme/yapisma-esleme.csv --cikti ham/z-anatomy/disa-aktarim/yapisma.glb
   ```

   - Kaynakta her alanda kalınlık (Solidify) ve yüzey yumuşatma (Subdivision) değiştiricileri vardır; uygulanmaz. Alanın kendi ağı kemiğin yüzeyinden kopyalanmıştır ve yüzeyin üstünde durur; değiştiricisiz ağ yaklaşık on kat küçüktür. Yumuşatılmış kıkırdakların üzerindeki alanlarda yalnız yumuşatma uygulanır ki alan kıkırdağın yüzeyinde kalsın.
   - Alanın yüzleri kemiğinkiyle aynı yöne çevrilir ve alan kemikten 0,6 mm dışarı kaydırılır (`KALDIRMA`); sayfa hafif düzeyde sadeleştirilmiş kemiği çizer ve alan onun altında kalmamalıdır.
   - Sağ ve sol aynı ağı paylaşıyorsa sol, sağın ağını orta düzleme göre aynalayan bir düğümdür; `aynala` satırı da böyle yazılır.
   - Düğümün adı ve ek bilgisindeki `alan` tablodaki ağ adıdır; sayfa alanı bu ek bilgiden tanır.
   - Çıktının yanına bir rapor yazılır (`yapisma-rapor.json`): her alanın üçgen sayısı, aynalı olup olmadığı ve kemiğine uzaklığı (köşelerin ortancası); yüzü çevrilen alanlar ve kemiğinden 3 mm'den uzak duran alanlar için uyarılar. Sayılar ve uyarıların incelenmesi `veri-hatti/KAYNAK-SURUM.md` dosyasındadır.

4. **Sıkıştır.** Alanlar sadeleştirilmez; iki düzey aynı dosyadır (154. karar):

   ```bash
   bash veri-hatti/sikistir.sh yapisma 1 1
   ```

5. **Denetle.** `npm run dogrula` veri dosyasının tablodan yeniden üretilen hâliyle aynı olduğunu, kayıtları ve kemikleri, modeldeki alanlarla verideki alanların aynı olduğunu ve iki düzeyin aynı dosya olduğunu denetler. Yapışma dosyaları ilk açılış hesabına girmez; sayfa onları ilk gerektiğinde indirir.

## Kemik işaretleri

Kemik işaretleri Z-Anatomy'nin iskelet etiketlerinden ayrı bir veri dosyasına alınır (`KARARLAR.md`, 163-166). Ayrı bir model yoktur: her işaret, kemiğin yüzeyinde bir nokta (çift kemikte iki yanda birer nokta) ve o noktadaki yüzey normalidir. Koordinatlar modellerle aynı düzendedir. Komutlar depo kökünde çalıştırılır; ham dosyalar ana kopyadaki `ham/` altındadır.

1. **Envanter.** Her etiketin adı, üst kemiği ve çizgisinin iki ucu dökülür. Her uç için kemiğin yüzeyine en yakın nokta, o noktadaki normal ve uzaklık da yazılır. Sol etiketlerin kaynaktaki konumu kullanılamadığı için betik, sağ kemiğin etiketinde uçların orta düzleme göre aynasını sol kemiğin yüzeyine de indirir:

   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec ham/z-anatomy/acik/Z-Anatomy/Startup.blend --python veri-hatti/isaret-aktar.py -- --cikti ham/z-anatomy/envanter/isaretler.json
   ```

2. **Tablo ve veri.** Betik envanteri, kural dosyasını (`veri-hatti/kurallar/isaret.json`), Z-Anatomy'nin TA2 tablosunu, eşleme tablolarını ve yapı dosyasını okur. Eşleme tablosunu (`veri-hatti/esleme/isaret-esleme.csv`) ve sayfanın verisini (`site/veri/isaretler.json`) yazar. `--rapor` dosya yazmadan özeti ve uyarıları gösterir.

   ```bash
   node veri-hatti/isaret-tablosu.mjs
   ```

   - Etiketin adı TA2 kimliğine bağlanır; adın tamamı parantez içindeyse işaret "değişken" yazılır.
   - Nokta, çizginin işaret eden ucuna en yakın yüzey noktasıdır ("uc"). O uç yüzeye `esikMm`'den (5 mm) uzaksa etiketin ucuna en yakın yüzey noktası alınır ("etiket"). İkisi de uzaksa etiket dışarıda kalır.
   - Sol etiketler, grup başlıklarının etiketleri ve kendi kaydı olan yapıların etiketleri dışarıda kalır.
   - Kural dosyasında tek bir etiket gerekçesiyle dışarıda bırakılabilir (`disarida`).
   - Tablo elle düzeltilmez; kural değiştirilip yeniden üretilir. Tablonun sütunları `veri-hatti/esleme/BENIOKU.md` dosyasındadır.

3. **Adlar.** Latince ve İngilizce adlar ile eş anlamlılar yapı adlarındaki gibi terim tablolarından gelir (aşağıda, "Terim ve yapı verisi hattı"). İşaretlerin terimleri FIPAT belgesinden iki bağımsız okumayla okunur; okumalar `ham/ta2/okuma/isaret/` klasöründedir. Satırlar `fipat-birlestir.mjs` ile tabloya işlenip farklar `npm run terim` ile üretildikten sonra, sayfanın verisi tablodan yeniden yazılır. Bunun için `ham/` gerekmez:

   ```bash
   node veri-hatti/isaret-tablosu.mjs --veri
   ```

   Adı FIPAT belgesiyle denetlenmemiş işaret yalnız taslak görünümünde çıkar.

   Elle konan noktalar ve kemiklerin renkli bölgeleri `veri-hatti/kurallar/isaret-elle.json` dosyasındadır (332). Noktalar `veri-hatti/isaret-araci/` aracında (yerel sunucuda `http://localhost:8000/veri-hatti/isaret-araci/`; tarayıcı konsolunda `A` nesnesiyle) modelin yüzeyine tıklanarak seçilir; araç konumu ve normali glTF düzeninde verir. Dosya değişince aynı komutla veri yeniden yazılır.

4. **Denetle.** `npm run dogrula` (12. denetim) şunlara bakar:
   - veri dosyası tablodan yeniden üretilen hâliyle aynı mı;
   - kimlikler ve TA2 kimlikleri tek mi, yapı kayıtlarıyla çakışıyor mu;
   - kemikler ve modelleri var mı;
   - noktaların yanı kemiğin yanıyla uyuşuyor mu;
   - normaller birim uzunlukta mı;
   - denetlenmiş adlar terim tablosuyla aynı mı.

   İşaret dosyası ilk açılış hesabına girmez; sayfa onu ilk gerektiğinde indirir.

## Kas kartları

Kas kartlarının bilgileri (origo, insersiyo, sinir, hareket, klinik not ve kaynak) sahibinin kas simülatöründeki onaylı kayıtlardan gelir (`KARARLAR.md`, 158 ve 169). Metin değiştirilmez; simülatörün oyun alanları (setler, bulmacalar, kurallar, yanılgılar) alınmaz. Komutlar depo kökünde çalıştırılır.

1. **İndir.** Üç veri dosyası simülatörün deposundan, işleme kimliğiyle, yalnız okunarak indirilir ve `ham/kas-simulator/` altına konur. İşleme kimliği ve dosya özetleri `veri-hatti/KAYNAK-SURUM.md` dosyasına yazılır:

   ```bash
   for f in kaslar sinirler terimler; do gh api -H 'Accept: application/vnd.github.raw' "repos/mertuil/mertocak.com/contents/araclar/kaslar/veri/$f.js?ref=<işleme>" > ham/kas-simulator/$f.js; done
   ```

2. **Kartlar.** Betik simülatör dosyalarını, kural dosyasını (`veri-hatti/kurallar/kas-karti.json`), yapı dosyasını ve var olan kart dosyasını okur. Eşleme tablosunu (`veri-hatti/esleme/kas-karti-esleme.csv`) ve kart dosyasını (`site/veri/kartlar.json`) yazar. `--rapor` dosya yazmadan özeti ve uyarıları gösterir.

   ```bash
   node veri-hatti/kas-kartlari.mjs
   ```

   - Kural dosyasının `enLatinceGizli` alanı, simülatör kimliğine göre (`origo:0` gibi) içinde Türkçe sözcük kalan Latince yer adlarını sayar; bu yerlerin Latince adı İngilizce arayüzde gösterilmez (veride `enLatinceYok`; `belgeler/KARARLAR.md`, 209). Kullanılmayan bir anahtar uyarı, olmayan bir yer hata verir.
   - Simülatördeki kas bizdeki kayda kimlikle, yoksa Latince adıyla, o da yoksa TA2 eş anlamlısıyla bağlanır; adlar sözcük sözcük karşılaştırılır ("musculus" sayılmaz, sıra önemsizdir). Kendiliğinden bağlanamayan kas kural dosyasına yazılır (`kas`); bizde kaydı olmayan kasın kartı açılmaz.
   - Kasların andığı sinirler de tam Latince adlarıyla bizdeki sinir kayıtlarına bağlanır. Bağlanan sinir kartta o kaydın bağlantısı olur; bağlanamayan simülatördeki adıyla yazılır.
   - Hareketlerin eklem, hareket ve rol kodlarının adları ile sinirlerin adları kart dosyasının kökündeki tablolara (`kasTerimleri`, `sinirler`) geçer.
   - Kas bilgisi taşımayan kartlara dokunulmaz. Bir kasın kaydında elle yazılmış alanlar taşıyan bir kart varsa betik onu ezmez, durur.
   - Kart dosyası ve tablo elle düzeltilmez; kural değiştirilip yeniden üretilir. Tablonun sütunları `veri-hatti/esleme/BENIOKU.md` dosyasındadır.

3. **Denetle.** `npm run dogrula` (13. denetim) kartların kas kayıtlarında durduğuna, andıkları sinirlerin ve kodların tablolarda bulunduğuna, sinir bağlantılarının sinir kayıtlarına gittiğine ve kart dosyasının eşleme tablosuyla uyuştuğuna bakar. Simülatör dosyaları depoda olmadığı için kartların simülatörle aynı olduğu yalnız betik yeniden çalıştırılınca görülür: betik aynı girdilerle aynı dosyayı üretir.

   Kart dosyası (kas kartları ve öbür kart metinleri; yaklaşık 0,3 MB) ilk açılış bütçesine sayılmaz: sayfa onu ilk kart açılınca ya da eklem hareketleri paneli ilk açılınca indirir (245. karar; `veri-hatti/dogrula.mjs`, `SONRADAN_INEN_VERI`). Yayın kopyasına yalnız onaylı kartlar, notları olmadan girer.

## Atlas kartları

Baş ve boyun yapılarının bir kısmının kart metni sahibinin Baş-Boyun Anatomi Atlası'ndan gelir (`KARARLAR.md`, 221-226). Kartlar atlasın lisansıyla (CC BY-SA 4.0) ayrı dosyada durur. Metin değiştirilmez; bölüm etiketleri koda çevrilir. Komutlar depo kökünde çalıştırılır.

1. **İndir.** Atlasın deposundaki (`github.com/mertuil/bas-boyun-anatomi-atlasi`) `index.html` dosyası, işleme kimliğiyle, `ham/bas-boyun-atlasi/index.html` yoluna konur. Kartlar sayfanın `atlas-data` bölümündedir. İşleme kimliği ve dosya özeti `veri-hatti/KAYNAK-SURUM.md` dosyasına yazılır:

   ```bash
   gh api -H 'Accept: application/vnd.github.raw' "repos/mertuil/bas-boyun-anatomi-atlasi/contents/index.html?ref=<işleme>" > ham/bas-boyun-atlasi/index.html
   ```

2. **Kartlar.** Betik atlasın sayfasını, kural dosyasını (`veri-hatti/kurallar/atlas-kartlari.json`), yapı dosyasını ve var olan kart dosyasını okur. Eşleme tablosunu (`veri-hatti/esleme/atlas-kart-esleme.csv`) ve kart dosyasını (`site/veri/atlas-kartlari.json`) yazar. `--rapor` dosya yazmadan özeti gösterir, `--liste` dışarıda kalan kartları da sayar, `--kaynak <dosya>` başka bir `index.html` okur.

   ```bash
   node veri-hatti/atlas-kartlari.mjs
   ```

   - Kart kayda Latince adla bağlanır: kaydın Latince adı, Latince eş anlamlısı, TA2 yazım kalıbı, Latince adın kimlik biçimi; bağlanamayan kart kural dosyasına yazılır (`elle` ya da gerekçesiyle `disarida`). Kuralda olmayan ve bağlanamayan kart tabloya "sahibine sorulacak" notuyla girer.
   - Bir kayda iki kart düşerse ya da kartta kural dosyasında kodu olmayan bir bölüm etiketi varsa betik durur.
   - Sahibinin onay bayrağı (`dogrulandi`), eklenen bölümler (`ekler`), kaynaklar ve not, betik yeniden çalıştığında var olan dosyadan korunur. Kartın atlastan gelen metni elle düzeltilmez; düzeltme atlasta yapılır ve kart yeniden aktarılır.

3. **Denetle.** `npm run dogrula` (15. denetim) her kartın kaydı olduğuna, kimliklerin tekil olduğuna, kart dosyasının eşleme tablosuyla uyuştuğuna, atlas kartı olan yapıya `kartlar.json`'da metin yazılmadığına ve onaylı kartın kaynağı olduğuna bakar.

   Atlas kart dosyası (yaklaşık 0,7 MB) ilk açılışta inmez; sayfa onu ilk kart açılınca indirir (`KARARLAR.md`, 274). Yayın kopyasına yalnız onaylı kartlar, notları olmadan girer.

## Çizimlerin küçük resimleri

Çizimler ekranının kataloğundaki küçük resimler (`site/modeller/levha/<çizim>.webp`) çizimlerin kendisinden üretilir (`KARARLAR.md`, 339). Çizimler sayfada, tarayıcıda çizilir; resimler için aynı çizim kodu başsız Chrome'da çalıştırılır. Gerekenler: Node.js 22 ve Google Chrome (yeri `CHROME` ortam değişkeniyle verilebilir). Betik `site/` klasörünü kendi küçük sunucusuyla yalnız bu bilgisayara sunar; dışarıya istek atılmaz.

```bash
node veri-hatti/levha-resimleri.mjs
```

- Her çizim yeni bir sayfada, masaüstü boyunda (1440 × 900, iki kat yoğun ekran) Keşfet kipinde açılır. Çizim hazır olunca tuvalinden boş kenarlar kesilir; resim, uzun kenarı 144 pikseli geçmeyecek biçimde yarıya yarıya küçültülür ve WebP (kalite 0,82) olarak yazılır. Adlar, çizgiler ve işaret noktaları ayrı katmandadır; resme girmez.
- Kimlik verilirse yalnız o çizimler yeniden çizilir (`node veri-hatti/levha-resimleri.mjs femur-isaretleri-on`). Kimlik verilmezse bütün çizimler çizilir ve listede olmayan eski resimler silinir.
- Betik sonunda çizimlere giren modellerin atıflarını sayar. Yeni bir atıf çıkarsa `LISANSLAR.md` güncellenir (3. bölüm, "Modelden çizilen görüntüler").
- Çizim listesi (`site/veri/levhalar.json`), modeller ya da çizim kodu değişince betik yeniden çalıştırılır. `npm test` her çizimin resmi olduğuna, fazlası olmadığına, resimlerin WebP olduğuna ve 20 KB'ı geçmediğine bakar.

## Görüntüleme

Etiketli kesit setleri herkese açık araştırma verisinden üretilir (`KARARLAR.md`, 227-236). BT için TotalSegmentator v2.0.1, MR için TotalSegmentator MRI v3.0.0 kullanılır; MR arşivi: `https://zenodo.org/api/records/22688334/files/TotalsegmentatorMRI_dataset_v300.zip/content` (15,2 GB; md5 `33622489fbea62de33410031fd7cbf61`), üyeleri `Totalsegmentator_dataset_v300/` klasörü altındadır. MR'da yalnız `source` sütunu `usb` olan incelemeler alınır. Lisans ve atıf `LISANSLAR.md` 6. bölümdedir. Ham dosyalar `ham/goruntuleme/` altında durur ve depoya girmez. Komutlar depo kökünde çalıştırılır; Python 3 ve numpy gerekir.

1. **Arşivin listesi.** TotalSegmentator v2.0.1 tek bir zip arşividir (23,6 GB; md5 `fe250e5718e0a3b5df4c4ea9d58a62fe`). Betik arşivin sonundaki merkez dizini aralıklı isteklerle okur ve üyelerin listesini yazar:

   ```bash
   python3 -I veri-hatti/goruntu-indir.py liste https://zenodo.org/api/records/10047292/files/Totalsegmentator_dataset_v201.zip/content ham/goruntuleme/ts-liste.tsv
   ```

2. **İncelemeyi al.** Veri setinin tablosu (`meta.csv`: yaş, cinsiyet, inceleme türü, patoloji) ve seçilen inceleme (görüntü ve `segmentations/` altındaki sınıf maskeleri) arşivden çıkarılır:

   ```bash
   python3 -I veri-hatti/goruntu-indir.py al <adres> '^meta\.csv$' ham/goruntuleme/ts
   python3 -I veri-hatti/goruntu-indir.py al <adres> '^s0108/' ham/goruntuleme/ts
   ```

3. **Seti hazırla.** Set bilgisi (`veri-hatti/kurallar/goruntu-setleri/<ad>.json`: tür, bölge, başlık, inceleme, kaynak ve atıf) ve eşleme kuralı (`veri-hatti/kurallar/goruntu-etiketleri.json`) okunur. Betik hacmi sayfanın eksenlerine çevirir (x hastanın sağından soluna, y önden arkaya, z yukarıdan aşağıya; yalnız köşegen yönelimli hacimler), vücut dışındaki havayı kırpar, BT değerlerini 8 bite kodlar, eşlenen maskeleri tek etiket hacminde birleştirir ve hacmi 4'er aksiyel kesitlik bloklara bölerek `site/goruntuleme/<ad>/blok-NNN.u8.gz` dosyalarını yazar (her blokta önce görüntünün, sonra etiketin o kesitleri; eski blok dosyaları silinir; 316. karar). `site/veri/goruntuleme.json` içinde o setin kaydını (boyut, voksel aralığı, kodlama tablosu, dosyalar, kaynak, etiketler: yapı, taraf, renk, merkez, kutu, voksel sayısı) yeniler; öbür setler korunur. Eşlemesi olmayan sınıfları sayar; bunlar kural dosyasına (`esleme` ya da gerekçesiyle `alinmayan`) yazılır.

   ```bash
   python3 -I veri-hatti/goruntu-hazirla.py ham/goruntuleme/ts/s0108 bt-karin-pelvis veri-hatti/kurallar/goruntu-setleri/bt-karin-pelvis.json
   python3 -I veri-hatti/goruntu-hazirla.py ham/goruntuleme/ts/s0918 bt-govde veri-hatti/kurallar/goruntu-setleri/bt-govde.json
   python3 -I veri-hatti/goruntu-hazirla.py ham/goruntuleme/tsmr/Totalsegmentator_dataset_v300/s0100 mr-bel-omurgasi veri-hatti/kurallar/goruntu-setleri/mr-bel-omurgasi.json
   python3 -I veri-hatti/goruntu-hazirla.py ham/goruntuleme/tsmr/Totalsegmentator_dataset_v300/s0167 mr-karin veri-hatti/kurallar/goruntu-setleri/mr-karin.json
   ```

   Set bilgisindeki `tur` MR ise görüntü `mri.nii.gz`'den okunur ve sinyal yüzdeliklere göre kodlanır. Boş maske dosyaları atlanır.

4. **Denetle.** `npm run dogrula` (16. denetim) blok dosyalarının varlığına, sayısına, boyutuna ve açılınca beklenen uzunlukta olduğuna, sınırlara (tek dosya 25 MB, toplam 700 MB; 322. karar), etiket numaralarının tekilliğine, yapı kayıtlarının varlığına, merkezlerin hacmin içinde olduğuna, her etiketin voksel sayısının etiket hacmiyle uyuştuğuna ve kullanılmayan dosya kalmadığına bakar. `sinama/goruntu.test.mjs` organların yönünü (karaciğer hastanın sağında, aorta omurun önünde) ve quizin soru kurabildiğini sınar.

### Diz MR (OAIZIB-CM)

Kaynak: OAIZIB-CM (Zenodo 14934086, sürüm 1.0, CC BY-NC 4.0; Hugging Face `YongchengYAO/OAIZIB-CM` aynı dosyalardır). Osteoarthritis Initiative'in 3T DESS diz MR'ları; 507 diz (eğitim 404, test 103), beş etiket (femur, femur kıkırdağı, tibia, medial ve lateral tibia kıkırdağı). Lisans ve OAI'nin koşulları doğrulanmadan depoya bir şey girmez. OAI'nin NDA sayfasına göre sekans: sagital 3D DESS, su uyarımlı (TE 4,7 ms, TR 16,3 ms, 25°); seçilen dosyanın başlığı ve voksel boyutu buna ve Ambellan ve ark. 2019'a karşı denetlenecek.

1. **İndir.** `sh veri-hatti/oaizib-indir.sh` bilgi (`info.zip`), etiketler ve test görüntülerini (`imagesTs.zip`, 2,5 GB) `ham/oaizib-cm/indirilen/` altına indirir ve md5 ile denetler. Eğitim görüntüleri (10 GB) yalnız test kümesinde uygun diz çıkmazsa: `IMAGESTR=1 sh veri-hatti/oaizib-indir.sh`.
2. **Diz seç.** `info.zip` içindeki `subInfo_test.xlsx` ve `subInfo_train.xlsx` her diz için OAI kimliğini, Kellgren-Lawrence derecesini (`KLGrade`), cinsiyeti, yaşı ve BKİ'yi verir (birkaç satırda sütunlar kaymıştır). Radyografik osteoartriti olmayan (KL 0), görüntüsü temiz ve beş etiketi tam bir diz seçilir; test kümesinde 21 KL 0 diz vardır. Şablon görüntü (CLAIR-Knee-103R) inceleme olarak kullanılmaz.
3. **Seçilen diz: `oaizib_416`** (test kümesi; OAI kimliği ve öbür bilgiler `subInfo_test.xlsx` içinde: erkek, 55 yaş, KL 0). Test kümesindeki 21 KL 0 dizin hepsinde beş etiket tamdır (femur kıkırdağı tek parça, tibia kıkırdağı medial ve lateral iki parça). Kıkırdağı en kalın altı aday (408, 413, 414, 416, 417, 418) sagital ve koronal kesitlerde karşılaştırıldı; 416 kıkırdak hacmi yüksek (femur kıkırdağı yaklaşık 19,5 ml) ve kesitleri en temiz olandır (408'in kıkırdağı daha kalın ama koronal kesiti gürültülü). Karşılaştırma betiği tek seferliktir, sonuçlar burada yazılıdır.
4. **Doğrulanan bilgiler.** Hacim 160 × 384 × 384 voksel, voksel 0,70 × 0,365 × 0,365 mm (sagital kesit kalınlığı 0,70 mm; izotropik değil, görüntüleyici `aralik` ile doğru ölçekle çizer). Başlıkta TE 4,7 ms ve TR 16,32 ms (zaman alanı) yazar; OAI'nin sagital 3D DESS değerleriyle aynıdır. Dizi eksenleri hasta eksenlerinden yaklaşık 3° sapar.
5. **Sağ-sol.** Bilgi dosyasına göre 507 dizin hepsi sağ dizdir; etiket 4 medial, 5 lateral tibia kıkırdağıdır. Anatomi bunu doğrular: 5 numaralı etiketin bulunduğu tarafta fibula başı ve proksimal tibiofibular eklem görünür. Başlıktaki yön (RAS, +x hastanın sağı) lateral tarafı hastanın sağına koyar; sağ diz için doğrudur, çevirme gerekmez.
6. **Ek etiketler (TotalSegmentator 2.x, `ham/araclar/ts-venv`).** Yalnız açık görevler kullanılır (KARARLAR.md, 319). Açık MR görevi `total_mr` diz bölgesinde yalnız femuru tanır; femur zaten etiketli olduğu için çalıştırılmadı. Dizdeki öbür yapıları tanıyan görevler lisans ister: `appendicular_bones_mr` (patella, tibia, fibula) ve `thigh_shoulder_muscles_mr` (quadriceps femoris, sartorius, uyluğun medial ve arka bölmeleri). Bu yüzden menisküs, çapraz ve yan bağlar, kaslar, damarlar (a. ve v. poplitea) ve sinirler (n. tibialis, n. fibularis communis) açık görevle üretilemez; set beş etiketle hazırlanır. Kullanım istatistiği gönderilmesin diye araç ayrı bir ayar klasörüyle (`TOTALSEG_HOME_DIR=ham/araclar/ts-ev`, `send_usage_stats: false`) çalıştırılır.
7. **Hattın girdisine çevir.** OAIZIB-CM etiketleri tek hacimde durur; betik görüntüyü `mri.nii.gz` olarak kopyalar ve her etiketi `segmentations/<sınıf>_right.nii.gz` dosyasına ayırır (TotalSegmentator'ın klasör düzeni):

   ```bash
   python3 -I veri-hatti/oaizib-ayir.py ham/oaizib-cm/acilan/ts/imagesTs/oaizib_416_0000.nii.gz ham/oaizib-cm/acilan/ts/labelsTs/oaizib_416.nii.gz ham/oaizib-cm/hazir/oaizib_416
   ```

8. **Hazırla.** Görüntüleme hattının öbür setlerle aynı betiği çalışır. Set bilgisinde `"ayriKayit": true` yazdığı için setin kaydı `site/veri/goruntuleme.json` yerine set klasöründeki `set.json` dosyasına yazılır; listeye yalnız o dosyanın yolu (`ekSetler`) girer. Böylece ticari olmayan lisanslı veriden türeyen her şey (görüntü, etiket, etiketlerin merkezi ve kutusu) ayrı klasörde kalır.

   ```bash
   python3 -I veri-hatti/goruntu-hazirla.py ham/oaizib-cm/hazir/oaizib_416 mr-diz-nc veri-hatti/kurallar/goruntu-setleri/mr-diz-nc.json
   ```

   Çıktı: `site/goruntuleme/mr-diz-nc/` (96 blok, 19,8 MB; kırpılacak hava yoktur, hacim olduğu gibi kalır) ve `set.json`. Kıkırdak etiketleri TA2'deki genel terime (Cartilago articularis, TA2 382) bağlanır; etiketin `yer` alanı üzerinde durduğu kemiği, `kesim` alanı medial ya da lateral bölümünü söyler ve ad bunlarla yazılır ("Cartilago articularis · Tibia, medial"). Üç kıkırdak etiketi aynı yapı kaydına bağlı olduğu için quizde sorulmaz.



### Yüz iskeleti KIBT (STS-Tooth)

Kaynak: STS-Tooth (Zenodo 10597292, CC BY 4.0). Arşiv tek bir zip dosyasının 15 parçaya bölünmüş hâlidir (31,8 GB). `veri-hatti/sts-indir.py` dizini son parçanın sonundan okur ve yalnız istenen dosyaları aralıklı isteklerle indirir (CRC denetimli); arşivin tamamı inmez:

```bash
python3 -I veri-hatti/sts-indir.py ham/sts-tooth/indirilen SD-Tooth/STS-3D-Tooth/Integrity/Labeled/Image/Integrity_L_001.nii.gz SD-Tooth/STS-3D-Tooth/Integrity/Labeled/Mask/Integrity_L_001.nii.gz
```

1. **İçerik.** `STS-3D-Tooth/Integrity/Labeled` altında 10 tam KIBT ve maskesi; `Unlabeled` altında 231 KIBT; `ROI` altında dişe göre kırpılmış 22 etiketli, 108 etiketsiz hacim. Hacimler 512 × 512 × 400, float32, değerler 0-1 arasına ölçekli (HU yok). Başlıktaki voksel boyutu 1 mm'dir ama gerçek değer değildir; makale de çekim değerlerini vermez. Maske tek sınıftır (bütün dişler).
2. **Otomatik etiketler (deneme, `Integrity_L_001`).** TotalSegmentator modelleri HU bekler; görüntü HU ≈ 4000 × değer − 1000 ile çevrildi (hava 0 → −1000, yumuşak doku ≈ 0,26 → 40) ve modellerin yeniden örneklemesi için voksel 0,3125 mm sayıldı (512 vokselde 16 cm'lik görüntü alanı varsayımı; yalnız modeli çalıştırmak içindir, sitede ölçek olarak yazılmaz). `craniofacial_structures` mandibula, kafatası, üst ve alt dişler ve maksiller sinüsü; `teeth` 31 dişi tek tek (FDI numaralarıyla), alt ve üst çeneyi, iki canalis mandibulae'yi, iki maksiller sinüsü ve farinksi verdi. Otomatik dişlerin birleşimi elle çizilmiş maskeyle Dice 0,88 tutar.
3. **Araç notu.** TotalSegmentator 2.x'te `teeth` görevi kırpma modelini çağırırken aygıt adını kaybeder (`convert_device_to_string` dizgi aygıt adında `None` döner). `ham/araclar/ts-venv` içindeki kurulumda işlevin sonuna `return device` eklendi. Model ağırlıkları `ham/araclar/ts-ev` altındadır (`TOTALSEG_HOME_DIR`, istatistik gönderilmez).
4. **HU benzeri görüntü ve görevler.**

   ```bash
   D=ham/sts-tooth
   python3 -I veri-hatti/sts-ayir.py hu $D/indirilen/SD-Tooth/STS-3D-Tooth/Integrity/Labeled/Image/Integrity_L_001.nii.gz $D/deneme/L001-hu.nii.gz
   export TOTALSEG_HOME_DIR=$PWD/ham/araclar/ts-ev
   ham/araclar/ts-venv/bin/TotalSegmentator -i $D/deneme/L001-hu.nii.gz -o $D/deneme/kranyofasiyal --task craniofacial_structures --device mps
   ham/araclar/ts-venv/bin/TotalSegmentator -i $D/deneme/L001-hu.nii.gz -o $D/deneme/disler --task teeth --device mps
   ```
5. **Etiketler ve yüz.** `sts-ayir.py ayir` her dişi pulpasıyla birleştirir (FDI çeyreğinden çene ve taraf), mandibulayı ve sinüsü `craniofacial_structures`'tan, üst çeneyi, kanalları ve farinksi `teeth`'ten alır; üst çeneyi ve sinüsü karşılıklı dişlerin ortalarından geçen orta düzlemden ikiye ayırır, etiketleri üst üste bindirmez ve yüzün önünü keser (321. karar). Bu incelemede orta düzlem 15 diş çiftinden bulundu; 18 ve 28 numaralı dişlerden yalnız 18 var.

   ```bash
   python3 -I veri-hatti/sts-ayir.py ayir $D/deneme/L001-hu.nii.gz $D/deneme/kranyofasiyal $D/deneme/disler $D/hazir-L001
   python3 -I veri-hatti/goruntu-hazirla.py $D/hazir-L001 bt-yuz-iskeleti veri-hatti/kurallar/goruntu-setleri/bt-yuz-iskeleti.json
   ```
6. **Sonuç.** 509 × 391 × 400 voksel, 40 etiket, 100 blok, 53,7 MB. Sağ-sol başlıktaki yöne göredir (sütun 0 hastanın sağı); görüntüde bunu doğrulayan bir işaret yoktur.
### Kulak KIBT (OpenEar)

Kaynak: OpenEar (Zenodo 1473724, CC BY 4.0). Her örnek ayrı bir zip arşividir (3,9-14 GB). `goruntu-indir.py` arşivin dizinini uzaktan okur ve yalnız istenen üyeleri indirir:

```bash
A=https://zenodo.org/api/records/1473724/files/ZETA.zip/content
python3 -I veri-hatti/goruntu-indir.py liste $A ham/openear/zeta-liste.tsv
python3 -I veri-hatti/goruntu-indir.py al $A '^(05_Registred_Slicer_Volumes/CBCT_(Unembedded|Embedded)\.nrrd|06_Segmentation/Segmentation\.seg\.nrrd|07_3D_Models/Bone\.nrrd|05_Registred_Slicer_Volumes/Accuracy Analysis/Volumetric Error Zeta\.txt)$' ham/openear/zeta
```

1. **İçerik.** `05_Registred_Slicer_Volumes/CBCT_Unembedded.nrrd` kayıtlı KIBT hacmidir (668 × 587 × 625, 0,125 mm, LPS). `06_Segmentation/Segmentation.seg.nrrd` 13 katmanlı segmentasyondur (RAS, aynı adım, tam sayı vokselle kaymış ızgara). Ham mikro-kesit fotoğrafları (03) ve PLY modelleri (07) indirilmez.
2. **Eksenler ve etiketler.** `openear-ayir.py` iki ızgarayı başlıklardan hizalar, katmanları tek etiket hacmine yazar, yer işaretlerinden yaklaşık anatomik eksenleri kurar (323. karar), görüntüyü doğrusal, etiketleri en yakın komşuyla 0,2 mm'ye yeniden örnekler ve kemiğin çevresine kırpar. "Sinus Dura" katmanı alınmaz.

   ```bash
   python3 -I veri-hatti/openear-ayir.py ham/openear/zeta ham/openear/hazir-zeta
   python3 -I veri-hatti/goruntu-hazirla.py ham/openear/hazir-zeta bt-temporal-kemik veri-hatti/kurallar/goruntu-setleri/bt-temporal-kemik.json
   ```
3. **Sonuç.** 302 × 447 × 380 voksel, 12 etiket, 95 blok, 20,3 MB. Örnek sağ temporal kemiktir; bütün etiketler sağ taraf adıyla yazılır.
### Beyin MR, 7T (Lüsebrink 2021)

Kaynak: OpenNeuro ds003563 (CC0). Dosyalar OpenNeuro'nun S3 kovasından tek tek iner; dosya adındaki `+` `%2B` yazılır. `derivatives/sub-yv98/250um/averages` altındaki dosyalar aslında `back-to-back/averages` altındaki 0,7 mm'lik ortalamalardır (GraphQL `files { urls }` sorgusu gerçek adresi verir).

```bash
B=https://s3.amazonaws.com/openneuro.org/ds003563
F=derivatives/sub-yv98/longitudinal_T1w/FreeSurfer/sub-yv98_ses-4496_run-01_T1w_biasCorrected/mri
D=ham/lusebrink
curl -o $D/t1-700-ort-denoised.nii.gz "$B/derivatives/sub-yv98/back-to-back/averages/sub-yv98_ses-4496_run-01%2B02%2B03%2B04_offline_reconstruction_denoised-BM4D-manual_T1w_biasCorrected.nii.gz"
curl -o $D/sub-yv98_ses-4496_run-01_T1w_biasCorrected.nii.gz "$B/derivatives/sub-yv98/longitudinal_T1w/biasfield/ses-4496/anat/sub-yv98_ses-4496_run-01_T1w_biasCorrected.nii.gz"
curl -o $D/fs-aparc+aseg.mgz "$B/$F/aparc%2Baseg.mgz"
python3 -I veri-hatti/lusebrink-ayir.py $D $D/hazir
python3 -I veri-hatti/goruntu-hazirla.py $D/hazir mr-beyin-7t veri-hatti/kurallar/goruntu-setleri/mr-beyin-7t.json
```

`lusebrink-ayir.py` ortalamayı run-01'in ızgarasına bağlar, FreeSurfer etiketlerini dünya koordinatıyla taşır, beynin 5 mm çevresi dışını siler, hacmi eksenlere hizalı ızgaraya yeniden örnekler ve atlas bölgelerini birleştirerek sınıf maskelerini yazar (324. karar). Sonuç: 210 × 265 × 206 voksel, 76 etiket, 52 blok, 4,6 MB.

### Bütün omurga MR (whole-spine)

Kaynak: OpenNeuro ds005616, sürüm 1.1.6 (CC0). Dosyaların sürüm kimlikli adresleri OpenNeuro'nun GraphQL arayüzünden (`https://openneuro.org/crn/graphql`, `snapshot(datasetId, tag) { files(tree) { filename size urls } }`) alınır; düz S3 adresi 404 verir. `ham/whole-spine/` altına inenler: `sub-amuAL/anat/sub-amuAL_T1w.nii.gz` (103 MB) ve `derivatives/labels/sub-amuAL/anat/` altından `sub-amuAL_T1w_label-spine_dseg.nii.gz`, `sub-amuAL_T1w_label-SC_seg.nii.gz` (açıklama dosyalarıyla).

```bash
python3 -I veri-hatti/omurga-ayir.py ham/whole-spine sub-amuAL ham/whole-spine/hazir
python3 -I veri-hatti/goruntu-hazirla.py ham/whole-spine/hazir mr-omurga veri-hatti/kurallar/goruntu-setleri/mr-omurga.json
```

Betik yüzü siler, parlaklığı kesit kesit eşitler ve omur ve disk numaralarını düzeylere çevirir. Sonuç: 173 × 270 × 700 voksel, 45 etiket, 175 blok, 13 MB (328 ve 329. kararlar).

### Beyin arterleri MRA (TopBrain)

Kaynak: Zenodo 16878417 (opendata.swiss "BY ASK"). Sürüm tek bir 1,96 GB'lık zip dosyasıdır; gerekli dosyalar zipin içindekiler dizininden yerleri bulunarak HTTP aralık istekleriyle tek tek çekilir (`License.txt`, `README.txt`, etiket haritaları, `topcow_mr_008_0000.nii.gz`, `labelsTr_topbrain_mr/topcow_mr_008.nii.gz`); çekilenler `ham/topbrain/` altına konur.

```bash
python3 -I veri-hatti/topbrain-ayir.py ham/topbrain/topcow_mr_008_0000.nii.gz ham/topbrain/etiket/topcow_mr_008.nii.gz ham/topbrain/hazir
python3 -I veri-hatti/goruntu-hazirla.py ham/topbrain/hazir mr-beyin-arter-nc veri-hatti/kurallar/goruntu-setleri/mr-beyin-arter-nc.json
```

Sonuç: 268 × 293 × 184 voksel, 30 etiket, 46 blok, 7,7 MB (327. karar).

### Gerçek kesitler (Visible Human kadın)

Kaynaklar `veri-hatti/vh-indir.sh` ile `ham/vh-kadin/` altına iner: BoneHub'dan (Hugging Face) kadın BT'si (`02_Female.nii.gz`, Denver Üniversitesi'nin hizalı BT'si) ve 11 kemik segmentasyonu (`*.seg.nrrd`); NLM'den kesit fotoğraflarının PNG kopyası (`nlm-png/`, her dördüncü kesit, bölge klasörleriyle `liste.tsv`).

```bash
python3 -I veri-hatti/vh-kesit-hazirla.py uyum     # kesit başına iki aşamalı çok-özellikli hizalama + aykırı-dirençli düzleştirme -> ham/vh-kadin/hizalama.json
python3 -I veri-hatti/vh-kesit-hazirla.py duzlestir # blok içi z kilidi (--z-oto ile otomatik) ve aykırısız alt-piksel düzgünleştirme
python3 -I veri-hatti/vh-kesit-hazirla.py bt        # fotoğraf kesitlerinde BT -> ham/vh-kadin/hazir/ct.nii.gz
python3 -I veri-hatti/vh-kesit-hazirla.py etiket    # kemik etiketleri -> ham/vh-kadin/hazir/segmentations/
ham/araclar/ts-venv/bin/TotalSegmentator -i ham/vh-kadin/hazir/ct.nii.gz -o ham/vh-kadin/ts-total --task total --device mps
python3 -I veri-hatti/vh-kesit-hazirla.py ts        # TotalSegmentator'ın kemik dışı sınıfları aynı klasöre, liste hazir/otomatik.json
python3 -I veri-hatti/vh-kesit-hazirla.py foto      # site/goruntuleme/vh-kadin-kesit/{a,k,s}/NNNN.webp, set bilgisinde foto alanı
python3 -I veri-hatti/goruntu-hazirla.py ham/vh-kadin/hazir vh-kadin-kesit veri-hatti/kurallar/goruntu-setleri/vh-kadin-kesit.json
```

Set bilgisinde `kirpmaYok` vardır: hacim fotoğrafların ızgarasında kalır, kırpılmaz. Hizalama (`vh-kesit-hazirla.py`) `exact_zoom` (`ndimage.affine_transform`) ile ölçek kaymasını, `reduce(K)` + `Image.AFFINE` yarım piksel merkez farkını ve sarı numara etiketleri ile boş ara kesitlerin (`avf1493a..1497a`) yol açtığı sıçramaları önleyen iki aşamalı blok-çapalı çok-özellikli eşleme (siluet Dice + yağ ilintisi + gradyan ilintisi) kullanır (366. karar); `foto_yaz()` ise boş ve kısmen testere izli 12 kesiti komşularından doğrusal ara değerleyip kesitin kendi BT maskesiyle kırparak koronal/sagital siyah şeritleri giderir (494. karar). Organ, damar ve kas etiketleri TotalSegmentator'ın açık `total` göreviyle (2.18, `ham/araclar/ts-venv`) aynı BT'den üretilir; BT fotoğraflarla hizalı olduğu için etiketler fotoğraflara da oturur. Kemik sınıfları alınmaz; `goruntu-hazirla.py` `otomatik.json`'daki sınıfları önce yazar (kemikler üstlerine biner) ve kayıtlarını `otomatik` diye işaretler (342). Yöntem ve sonuç 325, 366 ve 494. kararlarda. Sonuç: 336 × 260 × 1297 voksel, 143 etiket, 325 blok, 41,6 MB; fotoğraflar 58,8 MB.

#### MR füzyonu denemesi (NLM 1993)

MR dosyaları NLM'nin `Female-Images/radiological/mri` klasöründen (`m_vfNNNN.t1.Z`, `.t2.Z`; `gzip -dc` ile açılır) ve başlıkları `radiological/mriHeaders` klasöründen (`.txt`) `ham/vh-kadin/mr/z/` ve `ham/vh-kadin/mr/bas/` altına iner. Betik SimpleITK istemez; numpy ve scipy yeter. Yumuşak doku ağırlıklı parçalı doğrusal BT eşlemesi (`ct_harita`), bacak/kol kütle merkezli dönme eksenleri, eşli T1/T2 geometrilerinde T1 dönüşüm kilidi, ayrı serilerde sıkı düzenli bağımsız T2 ince ayarı, tam çözünürlüklü `18.t1`/`19.t2` ayak istasyonu hizalaması ve anatomik kemik uzaklığı/kenar rampalı yumuşak istasyon harmanlama kullanılır (367 ve 494. kararlar).

```bash
python3 -I veri-hatti/vh-mr-hizala.py oku     # seriler.json, seri-*.npy
python3 -I veri-hatti/vh-mr-hizala.py hizala  # T1 ve T2 istasyonları + ayaklar + yanlar -> mr-hiza.json
python3 -I veri-hatti/vh-mr-hizala.py kollar  # kol maskesi, T1 ve T2 kol dönüşümleri
python3 -I veri-hatti/vh-mr-hizala.py yaz     # yumuşak harmanlı T1 ve T2 -> ham/vh-kadin/hazir-mr/{t1,t2}.npy
python3 -I veri-hatti/vh-mr-hizala.py bak     # denetim görüntüleri -> ham/vh-kadin/mr/bak-*.png
python3 -I veri-hatti/vh-mr-hizala.py webp    # site/goruntuleme/vh-kadin-kesit/mr-{t1,t2}/{a,k,s}/NNNN.webp + ekGoruntuler
```

Sonuç ve uygulama 326, 367, 494 ve 496. kararlarda: `mr-t1` (`10,53 MB`) ve `mr-t2` (`10,65 MB`) `ekGoruntuler` olarak gerçek kesitler ekranının füzyon çubuğunda yayındadır.

## Terim ve yapı verisi hattı

Latince ve İngilizce adlar ile TA2 kimlikleri Z-Anatomy'nin TA2 tablosundan alınır. Bir sistemin adları yayına girmeden önce FIPAT'ın TA2 belgesiyle terim terim karşılaştırılır; iki kaynak ayrıştığında FIPAT'taki yazım geçerlidir (`KARARLAR.md`, 36 ve 46. kararlar). Yapı dosyası (`site/veri/yapilar.json`) tablolardan üretilir ve elle düzenlenmez.

| Dosya | İçerik | Nasıl oluşur |
|---|---|---|
| `veri-hatti/kurallar/<sistem>.json` | Sistemin kuralları: kapsam, türler, bölgeler, özel eşlemeler, dışarıda bırakılanlar | Elle yazılır |
| `veri-hatti/yapilar/<sistem>.csv` | Yapı tablosu: `id`, `ta2`, `tur`, `sistem`, `bolge`, `alt_bolge`, `ust`, `taraf`, `model` | `node veri-hatti/sistem-tablosu.mjs <sistem>`; iskelette elle düzenlenir |
| `veri-hatti/esleme/<model>-esleme.csv` | Model nesnelerinin yapı kimliklerine eşlenmesi (`veri-hatti/esleme/BENIOKU.md`) | Aynı betik; iskelette elle düzenlenir |
| `veri-hatti/terimler/ta2-zanatomy.csv` | Z-Anatomy tablosundaki yazım: `ta2`, `la`, `en` | `node veri-hatti/zanatomy-terimler.mjs` |
| `veri-hatti/terimler/ta2-fipat.csv` | FIPAT belgesinde basıldığı gibi terimler: `ta2`, `la`, `la_esanlam`, `en`, `en_us`, `en_esanlam`, `diger`, `bolum`, `sayfa` | İki bağımsız okumadan `node veri-hatti/fipat-birlestir.mjs` |
| `veri-hatti/terimler/ta2-dizgi.csv` | FIPAT belgesindeki dizgi hataları ve yayında kullanılan biçim: `ta2`, `alan`, `belgede`, `yayinda`, `gerekce` | Elle yazılır |
| `veri-hatti/terimler/ta2-duzeltme.csv` | Düzeltme tablosu: iki kaynak arasındaki farklar (`ta2`, `alan`, `zanatomy`, `fipat`, `fark`) | `npm run terim` |
| `site/veri/yapilar.json` | Yayınlanan yapı dosyası (CC BY-SA 4.0) | `npm run uret` |

1. **Kurallar ve tablolar.** Bir sistemin kuralları `veri-hatti/kurallar/<sistem>.json` dosyasındadır. Betik Z-Anatomy'nin envanterini ve TA2 tablosunu okur; sistemin yapı tablosunu ve modelinin eşleme tablosunu yazar:

   ```bash
   node veri-hatti/sistem-tablosu.mjs kas
   ```

   `--rapor` dosya yazmadan özeti ve uyarıları gösterir. `--eksik`, FIPAT tablosunda henüz bulunmayan TA2 kimliklerini (okunacak satırları) sıralar. Son satır, FIPAT tablosunda olmayan terimlerin ve kalıpla adlandırılan kayıtların sayısını verir. Hata varsa (kimlik çakışması, çözülemeyen yan soneki, bulunamayan alt kayıt) tablolar yazılmaz.

   Betik şöyle çalışır. Z-Anatomy'de her nesnenin adı, TA2 tablosundaki İngilizce terimdir; nesneler başlık nesnelerine (`.g` sonekli) bağlıdır ve başlıkların adları da TA2 terimidir. Betik bu ağacı izler: nesneyi ve başlıklarını TA2 kimliğine eşler, türü ve bölgeyi kurallardan çıkarır. Yapı kimliği Latince addan üretilir: terim FIPAT tablosundaysa oradaki addan, değilse Z-Anatomy'nin adından. Parantezler ve baştaki "Musculus " atılır, harfler ASCII küçük harfe çevrilir, boşluklar alt çizgi olur. Bu yüzden FIPAT okuması tabloya işlendikten sonra tablolar yeniden üretilir; bir kimlik değişirse ağ adları da değiştiği için model yeniden dışa aktarılır. Satırlar TA2 kimliği sırasıyla dizilir; omur seviyesiyle adlandırılmış nesneler (Intervertebral disc T10-T11 gibi) yukarıdan aşağı sıralanır. Altında modeli olan hiçbir kayıt bulunmayan başlıklar atılır. Tabloda karşılığı olmayan nesneye ad uydurulmaz; eşleme tablosuna `disarida` olarak yazılır.

   Kural dosyasının alanları (ayrıntı betiğin başındaki açıklamadadır):

   | Alan | Ne için |
   |---|---|
   | `sistem`, `model` | Kayıtların sistemi ve varsayılan model dosyası |
   | `koleksiyon` | Z-Anatomy'deki koleksiyonun adının başı (`"3:"` gibi); sistem birden çok koleksiyondan kuruluyorsa liste (solunum: `["8:", "1:", "3:"]`; `KARARLAR.md`, 129. karar) |
   | `kokler`, `disKokler` | Yalnız altı alınan ya da altı alınmayan başlıklar (eklemlerde gırtlağın eklemleri ve kulak kemikçiklerinin eklemleri dışarıdadır) |
   | `ustKok` | Ağacın tepesindeki kaydın başka bir tablodaki üstü |
   | `grupTuru`, `tur` | Başlıkların ve nesnelerin türü. Sıralı kurallardır, ilk uyan geçerlidir; koşullar TA2 kimliği, Latince ya da İngilizce ad, malzeme, üst kaydın türü, nesne türü (ağ ya da eğri) ve nesnenin kaynakta altında durduğu başlıktır (`altinda`). Kural türün yanında model dosyasını da verebilir (sinirde beyin parçaları `beyin`, ürogenitalde böbrek `bobrek-nc` dosyasına); bir yapının nesneleri iki dosyaya düşerse betik hata verir |
   | `tekYapi` | Kaynakta iki yarım (sağ, sol) olarak modellenmiş orta hat yapıları; tek yapı sayılır |
   | `ortaHat` | Orta hatta tek olan, sağ ve sol bölümleri ayrı kayıtta duran organlar (Thymus, Encephalon gibi); altında çift kayıt olsa da tek kalır (`KARARLAR.md`, 115. karar) |
   | `yanAdi` | Kaynakta sağı ve solu adında yan yazan iki nesne olan, TA2'de ise tek terimi olan yapılar ("Left renal artery" gibi): nesneye yan sonekli ad verilir, iki yan tek kayıtta birleşir (`KARARLAR.md`, 104. karar) |
   | `bolge` | TA2 kimliğinden bölgeye ya da "bölge/alt bölge"ye; en yakın üst başlık geçerlidir |
   | `esle` | Adı tablodaki terimle birebir aynı olmayan nesnenin TA2 kimliği ve gerekçesi. Aynı terime bağlanan nesneler tek ağda birleşir; başlığının terimine bağlanan nesne başlık kaydının ağı olur (eklem kapsülü eklemin kaydına) |
   | `disarida` | Dışarıda bırakılan nesne ve gerekçesi |
   | `kimlik` | Çakışan kimlikleri ayırmak için TA2 kimliğinden yapı kimliğine |
   | `kalip` | TA2'de tekil terimi olmayan sıralı yapılar: nesne adına uyan düzenli ifade, yapı kimliği, tür ve `adlar.json` içindeki kalıbın kimliği. Kayıt TA2 kimliği olmadan açılır (7. adım). Kalıp kimliği verilmezse kayıt adsız kalır ve seçilemeyen gri bağlam yüzeyi olarak çizilir; `neden` gerekçeyi eşleme tablosuna yazar, `ust` kaydın bağlanacağı yapıyı verir (sinirde eşi olmayan iki korteks bölgesi; `KARARLAR.md`, 209) |
   | `ustYapi` | Kaynakta yalnız parçaları modellenmiş yapının kendi kaydı (Musculus biceps brachii, Discus intervertebralis gibi): modelsiz açılır; sayılan alt kayıtlar ve verilen kalıbın kayıtları ona bağlanır. `ust` ile kayıt (nesneyle açılmış olsa da) başka bir kaydın altına taşınır (Thymus, Lobulus parietalis inferior; `KARARLAR.md`, 114 ve 127. kararlar). Yalnız `ta2` ve `ust` verilirse alt kayıt sayılmaz, var olan kayıt taşınır (Uvula palatina, Appendix vermiformis; 131. karar). Göz küresinin segmentleri gibi, ağı dışarıda bırakılan bir hacmin kaydı da sayılan alt kayıtlarıyla modelsiz kurulur (136. karar) |

   İskeletin tabloları bu betikten önce kuruldu; iskeletin kural dosyası yoktur ve tabloları elle düzenlenir.
2. **Z-Anatomy terimleri.** Yapı tablolarında geçen TA2 kimliklerinin adları Z-Anatomy'nin tablosundan, yazımı değiştirilmeden çıkarılır. Yıldızlı kimlikler (`906*11` gibi) TA2 terimi olmadığı için alınmaz. Yeni bir yapı tablosu eklenince yeniden çalıştırılır.

   ```bash
   node veri-hatti/zanatomy-terimler.mjs
   ```

3. **FIPAT belgesinden oku.** Okunacak kimlikler 1. adımdaki `--eksik` ile bulunur. Satırlar görüntüye çevrilir; aynı görüntüleri iki okuyucu birbirinden bağımsız okur ve iki okuma alan alan karşılaştırılır (`KARARLAR.md`, 69. karar). Okuyuculara verilen yönerge ve birleştirmenin ayrıntısı `veri-hatti/terimler/OKUMA-YONERGESI.md` dosyasındadır. Çizim betikleri metin çıkarmaz, korumayı kaldırmaz (macOS, PDFKit). İlki sayfayı, ikincisi TA2 kimliğine göre yalnız o satırı çizer:

   ```bash
   swift veri-hatti/ta2-sayfa.swift ham/ta2/FIPAT-TA2-Part-2.pdf ham/ta2/sayfalar/p2 1 10
   ```

   ```bash
   swift veri-hatti/ta2-satir.swift ham/ta2/FIPAT-TA2-Part-2.pdf ham/ta2/satirlar/kemik 1360 1390 1031-1070
   ```

   Belgenin 2.06 kopyasından okunan bölümlerde (Part 4 ve 5) Errata'nın 2.07 bölümüne de bakılır: okunan kimliklerden orada geçenlerin düzeltmesi `karar.csv` dosyasına Errata'nın sayfasıyla yazılır ve `veri-hatti/KAYNAK-SURUM.md` içindeki listeye eklenir (`KARARLAR.md`, 103. karar).

   Okumalar `ham/ta2/okuma/<bölüm>/` klasöründe durur ve depoya girmez (`A-1.csv`, `B-1.csv` ...); okuyuculara verilen görüntüler ile ayrışmaya ya da ek satıra bakılırken kullanılan görüntüler de oradadır. Çalışma kopyasında (git worktree) çalışılırken ana kopyadaki `ham/` kullanılır; okumalar oturumla silinebilecek geçici bir klasörde bırakılmaz (`KARARLAR.md`, 153. karar). Ayrışan her alan görüntüye yeniden bakılarak karara bağlanır ve okuma klasöründeki `karar.csv` dosyasına yazılır; sonradan gereken tek tük satır `ek.csv` dosyasına girer. Karara bağlanmamış ayrışma kalmayınca satırlar tabloya işlenir:

   ```bash
   node veri-hatti/fipat-birlestir.mjs <okuma klasörü> --bolum 2 --pdf ham/ta2/FIPAT-TA2-Part-2.pdf --yaz
   ```

4. **Yaz.** Uzlaşılan satırlar `veri-hatti/terimler/ta2-fipat.csv` tablosuna geçer. Tablo belgede basılanı tutar; belgenin dizgi hataları da olduğu gibi kalır ve yayına girerken düzeltilir (5. ve 6. adım). Birden çok eş anlamlı noktalı virgülle ayrılır. `en` belgenin Birleşik Krallık İngilizcesi sütunudur (Z-Anatomy'nin tablosu da onu izler); `en_us` yalnız ABD yazımı farklıysa doldurulur ve yayında eş anlamlı olarak kabul edilir. `bolum` belgenin bölümü (Part), `sayfa` o bölümün PDF'indeki sayfa sırasıdır.
5. **Karşılaştır.** Düzeltme tablosu üretilir. Her fark FIPAT belgesine yeniden bakılarak doğrulanır; okuma yanlışı çıkarsa FIPAT tablosu düzeltilir. Fark türleri: `parantez` (Z-Anatomy ada parantez eklemiş), `harf` (büyük-küçük harf, boşluk, kısa çizgi), `esanlamli` (Z-Anatomy satırdaki eş anlamlıyı yazmış), `yazim` (yazım ya da terim farkı).

   ```bash
   npm run terim
   ```

   - `yazim` farklarının her biri ayrıca kimlik kayması için gözden geçirilir. Z-Anatomy'nin tablosunda terim başka bir numarada duruyorsa nesne kural dosyasında `esle` ile FIPAT'taki kimliğe bağlanır ve gerekçe nota yazılır (`KARARLAR.md`, 72. karar).
   - Belgenin kendi dizgi hatası (`intermusclar` gibi) `veri-hatti/terimler/ta2-dizgi.csv` tablosuna yazılır: `belgede` basılan biçim, `yayinda` yayında kullanılacak biçimdir. Doğrusu belgeden çıkarılamıyorsa `yayinda` boş kalır; o yazım alandan atılır ve yayına girmez (`KARARLAR.md`, 70. karar).
6. **Üret.** Yapı dosyası yeniden yazılır. TA2 kimliği FIPAT tablosunda bulunan yapının adı ve eş anlamlıları oradan alınır, dizgi tablosu uygulanır ve kayıt denetlenmiş sayılır (`denetlendi: true`). FIPAT'ta Latince terimi tümüyle parantez içinde olan yapı her bireyde bulunmaz: parantezler atılır ve kayda `degisken: true` yazılır (`KARARLAR.md`, 71. karar). Kimliği henüz FIPAT tablosunda olmayan yapının adı Z-Anatomy'nin tablosundan gelir (eklenen parantez atılır) ve denetlenmemiş kalır; yalnız taslak görünümünde (`?taslak=1`) görünür. Betik `veri-hatti/yapilar/` altındaki tabloları kendisi bulur; sistemlerin sırası `veri-hatti/yapilar-uret.mjs` içindeki `SIRA` listesindedir.

   ```bash
   npm run uret
   ```

7. **TA2'de tekil terimi olmayan yapılar.** Yapı tablosunda `ta2` boş kalır. Ad, TA2'deki kalıba göre kurulur ve kendi içerik dosyamızda durur (`site/veri/adlar.json`: `kalip`, `la`, `en`, `yakinTa2`); bu kayıtları hiçbir betik yazmaz. Kalıbı sahibi onaylar (`KARARLAR.md`, 47 ve 51. kararlar). İskelette bu kayıtlar elle düzenlenen yapı tablosunda durur; eklemlerden başlayarak onları kural dosyasındaki `kalip` kuralları açar (omurlar arası diskler, `KARARLAR.md`, 94. karar). Tabloda karşılığı olmayan ve bir kalıba oturmayan nesneye ad uydurulmaz; listesi sahibine sorulur.
8. **Türkçe adlar.** `site/veri/adlar.json` içine taslak olarak yazılır, sonra sahibinin onayına tek bir tablo hâlinde sunulur. Onaylanmayan ad yayınlanmaz. Eklem, kas, dolaşım, lenf, sinir sistemi, iç organ ve duyu organı kayıtlarına henüz taslak Türkçe ad yazılmadı. Türkçe adlar kalıpla üretilmez; taslak yalnız yerleşik Türkçe adı olan yapılara yazılır (`KARARLAR.md`, 160. karar).

   ```bash
   npm run ad-tablosu
   ```

   Çıktı `belgeler/AD-ONAY-TABLOSU.md` dosyasıdır.

## Yeni bir sistem

Kaslardan bu yana her sistem şu adımlarla eklendi:

1. Kural dosyası yazılır (`veri-hatti/kurallar/<sistem>.json`). `node veri-hatti/sistem-tablosu.mjs <sistem> --rapor` uyarı vermeyene kadar kurallar düzeltilir: birden çok terimle eşleşen nesne `esle` ile, çakışan kimlik `kimlik` ile çözülür.
2. Tablolar `--rapor` olmadan yazılır. `disarida` satırlarının gerekçelerine bakılır; sahibine sorulacak olanlar `KARARLAR.md` içindeki açık kararlara yazılır.
3. Z-Anatomy terimleri çıkarılır: `node veri-hatti/zanatomy-terimler.mjs`.
4. Okunacak kimlikler `--eksik` ile listelenir; satırlar çizilir, iki bağımsız okuma yapılır ve birleştirilir (`veri-hatti/terimler/OKUMA-YONERGESI.md`). 2.06 kopyasından okunan bölümlerde Errata'nın 2.07 düzeltmelerine bakılır.
5. Tablolar yeniden üretilir; değişen kimliklere `git diff` ile bakılır.
6. Farklar üretilir ve tek tek doğrulanır (`npm run terim`); dizgi hataları `ta2-dizgi.csv` tablosuna yazılır.
7. Model dışa aktarılır ve sıkıştırılır (model hattı, 5. ve 6. adım); `site/js/ayar.js` içindeki `modelBoyutu` güncellenir. Yeni model ilk açılışta yüklenmez (`ilkModeller` yalnız iskelettir).
8. Sayfa tarafı: sistemin alt katmanları `site/js/katman.js` içindeki `ALT_KATMANLAR` listesine yazılır (tanımlanmayan türler "Diğer" alt katmanına düşer). Alt katman türle, kaynaktaki bir kaydın altında durmakla (`altinda`) ya da ikisiyle tanımlanır; bütün bir ağın yerini alan bölümler (karaciğer segmentleri) `yerine` ile yazılır (`KARARLAR.md`, 134 ve 135. kararlar). Tür, bölge ve alt katman etiketleri iki dilde `site/js/dil.js` dosyasına, "Kaynaklar ve lisans" sayfasındaki değişiklik listesi iki dilde `site/js/kaynaklar.js` dosyasına eklenir. Yeni bir tür gerekirse `sema/yapilar.schema.json` ve `belgeler/VERI-SEMASI.md` güncellenir. Sınamadaki sistem listesi (`sinama/veri-dosyasi.test.mjs`) genişletilir.
9. Yapı dosyası üretilir ve denetlenir: `npm run uret`, `npm test`, `npm run dogrula`, `npm run tip`.
10. Belgeler güncellenir: `veri-hatti/KAYNAK-SURUM.md` (dosya boyutları, özetler, rapor özeti), `LISANSLAR.md` (2, 3 ve 4. bölüm; 1. bölüm değişmez), `belgeler/KARARLAR.md`. Türkçe ad taslağı yazıldıysa `npm run ad-tablosu` çalıştırılır.

## Kitaplık

three.js'in depodaki kopyası (`site/kitaplik/three/`) npm paketinden çıkarılır ve betik dosyaları terser ile küçültülür (`KARARLAR.md`, 275); elle değiştirilmez. Sürüm betiğin içindedir; terser'in sürümü `package.json`'da sabittir. Betikten önce `npm ci`, ardından `node veri-hatti/three-tipleri.mjs` çalıştırılır.

```bash
bash veri-hatti/kitaplik-guncelle.sh
```

## Sınama ve yayın kopyası

```bash
npm test
```

```bash
npm run dogrula
```

Kod, JSDoc ve `// @ts-check` ile yazılır; toplu tip denetimi TypeScript'le yapılır (yalnız geliştirme aracıdır, yayına girmez). three.js depoda tür bildirimi olmadan (küçültülmüş betik olarak) durduğu için kitaplığın adları `tipler/three.d.ts` içinde "any" olarak bildirilir; bu dosya `node veri-hatti/three-tipleri.mjs` ile üretilir.

```bash
npm run tip
```

Yayına `site/` klasörünün kendisi değil, taslaklardan arındırılmış kopyası çıkar (`KARARLAR.md`, 42 ve 276. kararlar): denetlenmemiş adlar, onaylanmamış Türkçe adlar, onaylanmamış kart metinleri ve atlas kartları, düzenleme notları, onaylanmamış eklemlerin açıklıkları, yeri kuşkulu yapışma alanları ve adı denetlenmemiş kemik işaretleri kopyaya girmez. Kopya boş bir klasöre üretilir; depo kökündeki `yayin/` klasörü depoya girmez:

```bash
node veri-hatti/yayin-verisi.mjs yayin
```

Yayını GitHub'daki "Yayın" iş akışı yapar (`.github/workflows/yayin.yml`): sınamalardan sonra kopyayı aynı komutla çıkarır ve GitHub Pages'e yükler. Yalnız elle çalışır; adımları `belgeler/YAYIN.md` dosyasındadır.

## Dosyaların lisansı

Z-Anatomy modellerinden türetilen dosyalar ile Z-Anatomy'nin modelinden ve `TA2.csv` tablosundan türetilen tablolar (kural dosyaları, eşleme tabloları, yapı tabloları, Z-Anatomy terim tablosu, düzeltme tablosu ve yapı dosyası) CC BY-SA 4.0 ile paylaşılır ve kendi içeriğimizle aynı dosyada bulunmaz. Kas simülatörünün metinleri yalnız korumalı kart dosyasına (`site/veri/kartlar.json`) geçer; kas kartı betiği, kural dosyası ve eşleme tablosu yalnız kimlik ve gerekçe taşır. Atlas kartları atlasın lisansıyla (CC BY-SA 4.0) ayrı dosyada durur (`site/veri/atlas-kartlari.json`); atlas kart betiği, kural dosyası ve eşleme tablosu da CC BY-SA 4.0 lisanslıdır. Görüntüleme setlerinin görüntü ve etiket dosyaları (`site/goruntuleme/`) kaynaklarının lisansıyla (TotalSegmentator: CC BY 4.0), set listesi ve eşleme kuralları CC BY-SA 4.0 ile paylaşılır. Betikler de CC BY-SA 4.0 lisanslıdır (`KARARLAR.md`, 56. karar). FIPAT'tan okunan terimlerin her biri tek tek kamu malıdır. `belgeler/` ve `veri-hatti/` altındaki belgeler (`.md`) korumalıdır. Ayrıntı ve yapılan değişiklikler `LISANSLAR.md` dosyasındadır.
