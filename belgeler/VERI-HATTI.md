# Veri hattı

Model ve terim verisinin ham kaynaktan yayınlanan dosyalara nasıl dönüştüğünü anlatır. Hat her zaman yeniden çalıştırılabilir olmalıdır: ham dosyalar depoya girmez, onları işleyen adımlar ve betikler girer.

Ham dosyalar depo kökündeki `ham/` klasöründe durur. Betikler bir çalışma kopyasında (git worktree) çalışıyorsa ve orada `ham/` yoksa ana kopyadaki klasörü kullanır; `HAM` ortam değişkeniyle başka bir klasör gösterilebilir.

## Kaynaklar

| Kaynak | Adres | Ne için |
|---|---|---|
| Z-Anatomy, Models-of-human-anatomy | github.com/Z-Anatomy/Models-of-human-anatomy | **Kullanılan kaynak.** Blender şablonu (`Z-Anatomy.zip`) ve TA2 tablosu (`TA2.csv`). Baş-Boyun Anatomi Atlası'nda da bu depo kullanılmıştı |
| Z-Anatomy, The-blend | github.com/Z-Anatomy/The-blend | Aynı şablonun geliştirme deposu; biyomekanik dosyası (`Z-Biomechanics.7z`) buradadır. Şimdilik kullanılmadı |
| TA2 (FIPAT) | fipat.library.dal.ca | Terimlerin resmî kaynağı. Belgeler (Front Matter, Part 2, Part 3, Errata) bu sayfadaki bağlantılardan iner; dosyalar `cdn.dal.ca` üzerinden gelir |

İndirilen sürümler, tarihler ve dosya özetleri `veri-hatti/KAYNAK-SURUM.md` dosyasındadır. Ham dosyaların yeri:

| Klasör | İçerik |
|---|---|
| `ham/z-anatomy/indirilen/` | `Z-Anatomy.zip`, `TA2.csv`, deponun `Readme.md` ve `License.txt` dosyaları, işleme kimliği (`ISLEME.txt`) |
| `ham/z-anatomy/acik/Z-Anatomy/` | Açılmış şablon; model `Startup.blend` dosyasıdır |
| `ham/z-anatomy/envanter/` | Envanter çıktıları (`nesneler.csv`, `nesneler.json`, `koleksiyonlar.txt`) |
| `ham/z-anatomy/disa-aktarim/` | Sıkıştırılmamış modeller (`iskelet.glb` gibi) ve dışa aktarım raporları |
| `ham/ta2/` | FIPAT'ın TA2 belgeleri; okumak için çizilen sayfa ve satır görüntüleri |
| `ham/npm/` | three.js paketi (`three-0.187.0.tgz`) |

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
- Şablon kendi betikleriyle gelir (`__init__.py`, `Anatomy-shortcuts.py`). Bunlar çalıştırılmaz: Blender `--factory-startup --disable-autoexec` ile açılır, yalnız `Startup.blend` okunur.

**TA2 belgeleri (FIPAT).** PDF'ler kopyalamaya karşı korumalıdır: görüntüleme ve yazdırma serbest, metin kopyalama kapalıdır. Koruma kaldırılmaz, metin araçla çekilmez; terimler okunarak geçirilir (aşağıda, terim hattı). İskelet terimleri Part 2'de, Chapter 2: Bones bölümündedir (basılı sayfa numarasıyla s. 22-55). Karşılaştırılan satırlarda sayısal kimlikler Z-Anatomy tablosundaki kimliklerle örtüşür.

**Baş-Boyun Anatomi Atlası'nın betikleri.** Sahibinin bilgisayarında bulunamadı (`~/anatomi_batch` kart ve soru üretim aracıdır). Hat sıfırdan yazıldı (`KARARLAR.md`, 15. karar).

## Model hattı

Komutlar depo kökünde çalıştırılır. Blender 4.4.0 ve Node.js 22 ile denendi.

1. **İndir.** `Z-Anatomy.zip` ve `TA2.csv`, `ham/z-anatomy/indirilen/` altına alınır; zip `ham/z-anatomy/acik/` altına açılır. İndirilen sürümün tarihi, işleme kimliği ve dosya özetleri `veri-hatti/KAYNAK-SURUM.md` dosyasına yazılır.
2. **Envanter.** Her nesnenin adı, türü, koleksiyonu, üst nesnesi, üçgen sayısı ve değiştiricileri bir tabloya dökülür. Kaynak dosya değişmez.

   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec ham/z-anatomy/acik/Z-Anatomy/Startup.blend --python veri-hatti/envanter.py -- --cikti ham/z-anatomy/envanter
   ```

3. **Eşle.** Her nesne bir yapı kimliğine bağlanır. Her model dosyasının kendi tablosu vardır ve tablonun adı model adıyla başlar: `veri-hatti/esleme/iskelet-esleme.csv`. Sütunlar: `z_anatomy_adi` (soneksiz nesne adı), `islem` (`al`, `birlestir`, `disarida`), `yapi_id`, `taraf` (`cift`, `tek`), `z_anatomy_ta2` (Z-Anatomy tablosundaki kimlik), `not`. Dışarıda bırakılan her nesnenin gerekçesi `not` sütununda yazar. Yeni bir sistem eklenirken yeni bir tablo açılır.
4. **Lisans süzgeci.** `LISANSLAR.md` içindeki tabloya göre lisansı belirsiz ya da ticari olmayan parçalar eşleme tablosuna alınmaz. İskelet modelinde böyle parça yoktur.
5. **Dışa aktar.** Eşleme tablosundaki yapılar tek bir GLB'ye yazılır; her yapı ayrı bir ağdır.

   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec ham/z-anatomy/acik/Z-Anatomy/Startup.blend --python veri-hatti/disa-aktar.py -- --esleme veri-hatti/esleme/iskelet-esleme.csv --cikti ham/z-anatomy/disa-aktarim/iskelet.glb
   ```

   - Değiştiriciler uygulanır, nesne dönüşümü ağın içine işlenir.
   - Ağ adlarında yalnız küçük harf, rakam ve alt çizgi kullanılır (`femur_sag`, `femur_sol`, `corpus_sterni`). three.js, GLB yüklerken düğüm adlarındaki nokta ve boşluk gibi karakterleri değiştirebildiği için ada tek başına güvenilmez; yapı kimliği ve taraf ayrıca düğümün ek bilgisine (glTF `extras`: `yapi`, `taraf`) yazılır.
   - Sağ ve sol aynı ağ verisini paylaşıyorsa sol taraf, sağın ağını orta düzleme göre aynalayan bir düğüm olarak yazılır (110 çift).
   - Malzemeler kaldırılır; kemik, kıkırdak, diş tacı ve diş kökü ayrımı köşe rengi (`COLOR_0`) olarak saklanır.
   - Eksenler: X hastanın solu, Y yukarı, Z ön. Birim metredir; iskelet yaklaşık 1,70 m boyundadır.
   - Çıktının yanına bir rapor yazılır (`iskelet-rapor.json`): 147 yapı, 258 ağ, 678.359 üçgen.
6. **Sadeleştir ve sıkıştır.** gltfpack ile iki ayrıntı düzeyi üretilir (`npm install` gltfpack'i kurar).

   ```bash
   bash veri-hatti/sikistir.sh iskelet 0.5
   ```

   İlk değer model adı, ikincisi hafif düzeyde bırakılacak üçgen oranıdır.

   - `site/modeller/iskelet-ayrintili.glb`: sadeleştirme yok, 1,85 MB.
   - `site/modeller/iskelet-hafif.glb`: üçgen sayısı yarıya indirilmiş, 1,04 MB. İlk açılışta bu yüklenir.
   - Seçenekler: adlı düğümler ve ek bilgi korunur (`-kn -ke`), meshopt sıkıştırması (`-cc`), 16 bit konum (`-vp 16`; 14 bitte kulak kemikçikleri basamaklı görünüyordu), hafif modelde `-si 0.5`.
   - Dosya boyutu değişince `site/js/ayar.js` içindeki `modelBoyutu` ve `veri-hatti/KAYNAK-SURUM.md` güncellenir.
7. **Denetle.** Her yapı kaydının modelde karşılığı, her ağın da bir yapı kaydı olduğu sınanır (hafif ve ayrıntılı dosyada ayrı ayrı).

   ```bash
   npm run dogrula
   ```

## Terim ve yapı verisi hattı

Latince ve İngilizce adlar ile TA2 kimlikleri Z-Anatomy'nin TA2 tablosundan alınır. Bir sistemin adları yayına girmeden önce FIPAT'ın TA2 belgesiyle terim terim karşılaştırılır; iki kaynak ayrıştığında FIPAT'taki yazım geçerlidir (`KARARLAR.md`, 36 ve 46. kararlar). Yapı dosyası (`site/veri/yapilar.json`) tablolardan üretilir ve elle düzenlenmez.

| Dosya | İçerik | Nasıl oluşur |
|---|---|---|
| `veri-hatti/yapilar/<sistem>.csv` | Yapı tablosu: `id`, `ta2`, `tur`, `sistem`, `bolge`, `alt_bolge`, `ust`, `taraf`, `model` | Eşleme tablosundan yola çıkılarak yazılır |
| `veri-hatti/terimler/ta2-zanatomy.csv` | Z-Anatomy tablosundaki yazım: `ta2`, `la`, `en` | `node veri-hatti/zanatomy-terimler.mjs` |
| `veri-hatti/terimler/ta2-fipat.csv` | FIPAT belgesinden okunan terimler: `ta2`, `la`, `la_esanlam`, `en`, `en_us`, `en_esanlam`, `diger`, `sayfa` | Okunarak yazılır |
| `veri-hatti/terimler/ta2-duzeltme.csv` | Düzeltme tablosu: iki kaynak arasındaki farklar | `npm run terim` |
| `site/veri/yapilar.json` | Yayınlanan yapı dosyası (CC BY-SA 4.0) | `npm run uret` |

1. **Yapı tablosu.** Her sistem için bir tablo açılır (`veri-hatti/yapilar/iskelet.csv` gibi). Satır sırası dosyadaki anatomik sıradır. `model` sütunu yapının ağlarının durduğu model dosyasının adıdır; grup başlıklarında boştur. Ağ adları kimlikten türetilir (`<id>_sag`, `<id>_sol`; tek yapıda `<id>`).
2. **Z-Anatomy terimleri.** Tablolarda geçen TA2 kimliklerinin adları Z-Anatomy'nin tablosundan, yazımı değiştirilmeden çıkarılır. Yıldızlı kimlikler (`906*11` gibi) TA2 terimi olmadığı için alınmaz.

   ```bash
   node veri-hatti/zanatomy-terimler.mjs
   ```

3. **FIPAT belgesinden oku.** Gereken sayfa ya da satır görüntüye çevrilir ve okunur. Betikler yalnız çizer; metin çıkarmaz, korumayı kaldırmaz (macOS, PDFKit). İlki sayfayı, ikincisi TA2 kimliğine göre yalnız o satırı çizer:

   ```bash
   swift veri-hatti/ta2-sayfa.swift ham/ta2/FIPAT-TA2-Part-2.pdf ham/ta2/sayfalar/p2 1 10
   ```

   ```bash
   swift veri-hatti/ta2-satir.swift ham/ta2/FIPAT-TA2-Part-2.pdf ham/ta2/satirlar/kemik 1360 1390 1031-1070
   ```

4. **Yaz.** Okunan terimler `veri-hatti/terimler/ta2-fipat.csv` tablosuna geçirilir. Birden çok eş anlamlı noktalı virgülle ayrılır. `en` belgenin Birleşik Krallık İngilizcesi sütunudur (Z-Anatomy'nin tablosu da onu izler); `en_us` yalnız ABD yazımı farklıysa doldurulur ve yayında eş anlamlı olarak kabul edilir.
5. **Karşılaştır.** Düzeltme tablosu üretilir. Her fark FIPAT belgesine yeniden bakılarak doğrulanır; okuma yanlışı çıkarsa FIPAT tablosu düzeltilir. Fark türleri: `parantez` (Z-Anatomy ada parantez eklemiş), `harf` (büyük-küçük harf, boşluk, kısa çizgi), `esanlamli` (Z-Anatomy satırdaki eş anlamlıyı yazmış), `yazim` (yazım ya da terim farkı).

   ```bash
   npm run terim
   ```

6. **Üret.** Yapı dosyası yeniden yazılır. TA2 kimliği FIPAT tablosunda bulunan yapının adı ve eş anlamlıları oradan alınır ve kayıt denetlenmiş sayılır (`denetlendi: true`). Kimliği henüz FIPAT tablosunda olmayan yapının adı Z-Anatomy'nin tablosundan gelir (eklenen parantez atılır) ve denetlenmemiş kalır; yalnız taslak görünümünde (`?taslak=1`) görünür.

   ```bash
   npm run uret
   ```

7. **TA2'de tekil terimi olmayan yapılar.** Yapı tablosunda `ta2` boş bırakılır. Ad, TA2'deki kalıba göre kurulur ve kendi içerik dosyamızda durur (`site/veri/adlar.json`: `kalip`, `la`, `en`, `yakinTa2`). Kalıbı sahibi onaylar (`KARARLAR.md`, 47 ve 51. kararlar). Tabloda karşılığı olmayan ve bir kalıba oturmayan nesneye ad uydurulmaz; listesi sahibine sorulur.
8. **Türkçe adlar.** `site/veri/adlar.json` içine taslak olarak yazılır, sonra sahibinin onayına tek bir tablo hâlinde sunulur. Onaylanmayan ad yayınlanmaz.

   ```bash
   npm run ad-tablosu
   ```

   Çıktı `belgeler/AD-ONAY-TABLOSU.md` dosyasıdır.

## Kitaplık

three.js'in depodaki kopyası (`site/kitaplik/three/`) npm paketinden çıkarılır; elle değiştirilmez. Sürüm betiğin içindedir.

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

Kod, JSDoc ve `// @ts-check` ile yazılır; toplu tip denetimi TypeScript'le yapılır (yalnız geliştirme aracıdır, yayına girmez). three.js depoda kaynak olarak durduğu için kitaplığın adları `tipler/three.d.ts` içinde "any" olarak bildirilir; bu dosya `node veri-hatti/three-tipleri.mjs` ile üretilir.

```bash
npm run tip
```

Yayına `site/` klasörünün kendisi değil, taslaklardan arındırılmış kopyası çıkar (`KARARLAR.md`, 42. karar): denetlenmemiş adlar, onaylanmamış Türkçe adlar, onaylanmamış kart metinleri ve düzenleme notları kopyaya girmez. Kopya boş bir klasöre üretilir:

```bash
node veri-hatti/yayin-verisi.mjs /tmp/anatomia-turcica-yayin
```

## Dosyaların lisansı

Z-Anatomy modellerinden türetilen dosyalar ile `TA2.csv` tablosundan türetilen tablolar (eşleme tabloları, yapı tabloları, terim tabloları ve yapı dosyası) CC BY-SA 4.0 ile paylaşılır ve kendi içeriğimizle aynı dosyada bulunmaz. Betikler de CC BY-SA 4.0 lisanslıdır (`KARARLAR.md`, 56. karar). Ayrıntı ve yapılan değişiklikler `LISANSLAR.md` dosyasındadır.
