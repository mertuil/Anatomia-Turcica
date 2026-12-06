# Veri hattı

Model ve terim verisinin ham kaynaktan yayınlanan dosyalara nasıl dönüştüğünü anlatır. Hat her zaman yeniden çalıştırılabilir olmalıdır: ham dosyalar depoya girmez, onları işleyen adımlar ve betikler girer.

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
| `ham/z-anatomy/disa-aktarim/` | Sıkıştırılmamış `iskelet.glb` ve dışa aktarım raporu |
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

3. **Eşle.** Her nesne bir yapı kimliğine bağlanır: `veri-hatti/esleme/iskelet-esleme.csv`. Sütunlar: `z_anatomy_adi` (soneksiz nesne adı), `islem` (`al`, `birlestir`, `disarida`), `yapi_id`, `taraf` (`cift`, `tek`), `z_anatomy_ta2` (Z-Anatomy tablosundaki kimlik; yalnız karşılaştırma için), `not`. Dışarıda bırakılan her nesnenin gerekçesi `not` sütununda yazar. Tablo elle düzenlenir; yeni bir sistem eklenirken yeni bir tablo açılır.
4. **Lisans süzgeci.** `LISANSLAR.md` içindeki tabloya göre lisansı belirsiz ya da ticari olmayan parçalar eşleme tablosuna alınmaz. İskelet modelinde böyle parça yoktur.
5. **Dışa aktar.** Eşleme tablosundaki yapılar tek bir GLB'ye yazılır; her yapı ayrı bir ağdır.

   ```bash
   /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --disable-autoexec ham/z-anatomy/acik/Z-Anatomy/Startup.blend --python veri-hatti/disa-aktar.py -- --esleme veri-hatti/esleme/iskelet-esleme.csv --cikti ham/z-anatomy/disa-aktarim/iskelet.glb
   ```

   - Değiştiriciler uygulanır, nesne dönüşümü ağın içine işlenir.
   - Ağ adlarında yalnız küçük harf, rakam ve alt çizgi kullanılır (`femur_sag`, `femur_sol`, `sternum`). three.js, GLB yüklerken düğüm adlarındaki nokta ve boşluk gibi karakterleri değiştirebildiği için ada tek başına güvenilmez; yapı kimliği ve taraf ayrıca düğümün ek bilgisine (glTF `extras`: `yapi`, `taraf`) yazılır.
   - Sağ ve sol aynı ağ verisini paylaşıyorsa sol taraf, sağın ağını orta düzleme göre aynalayan bir düğüm olarak yazılır (110 çift).
   - Malzemeler kaldırılır; kemik, kıkırdak, diş tacı ve diş kökü ayrımı köşe rengi (`COLOR_0`) olarak saklanır.
   - Eksenler: X hastanın solu, Y yukarı, Z ön. Birim metredir; iskelet yaklaşık 1,70 m boyundadır.
   - Çıktının yanına bir rapor yazılır (`iskelet-rapor.json`): 145 yapı, 256 ağ, 678.359 üçgen.
6. **Sadeleştir ve sıkıştır.** gltfpack ile iki ayrıntı düzeyi üretilir (`npm install` gltfpack'i kurar).

   ```bash
   bash veri-hatti/sikistir.sh
   ```

   - `site/modeller/iskelet-ayrintili.glb`: sadeleştirme yok, 1,85 MB.
   - `site/modeller/iskelet-hafif.glb`: üçgen sayısı yarıya indirilmiş, 1,04 MB. İlk açılışta bu yüklenir.
   - Seçenekler: adlı düğümler ve ek bilgi korunur (`-kn -ke`), meshopt sıkıştırması (`-cc`), 16 bit konum (`-vp 16`; 14 bitte kulak kemikçikleri basamaklı görünüyordu), hafif modelde `-si 0.5`.
   - Dosya boyutu değişince `site/js/ayar.js` içindeki `modelBoyutu` ve `veri-hatti/KAYNAK-SURUM.md` güncellenir.
7. **Denetle.** Her yapı kaydının modelde karşılığı, her ağın da bir yapı kaydı olduğu sınanır (hafif ve ayrıntılı dosyada ayrı ayrı).

   ```bash
   npm run dogrula
   ```

## Terim hattı

Latince ve İngilizce adların kaynağı FIPAT'ın TA2 belgeleridir; tek tek terimler kamu malı olduğu için bu adlar kendi veri dosyalarımıza girebilir. Z-Anatomy'nin `TA2.csv` tablosu CC BY-SA lisanslıdır ve yalnız iki iş için kullanılır: model nesnelerini TA2 kimliklerine eşlemek ve elle geçirilen tabloyu karşılaştırmak.

1. **Oku.** Gereken sayfa ya da satır görüntüye çevrilir ve okunur. Betikler yalnız çizer; metin çıkarmaz (macOS, PDFKit).

   ```bash
   swift veri-hatti/ta2-sayfa.swift ham/ta2/FIPAT-TA2-Part-2.pdf ham/ta2/sayfalar/p2 1 10
   ```

   Buradaki sayılar PDF'in sıra numarasıdır; sayfanın altında basılı numaradan farklı olabilir. İkinci betik TA2 kimliğine göre satırı bulup yalnız o satırı çizer:

   ```bash
   swift veri-hatti/ta2-satir.swift ham/ta2/FIPAT-TA2-Part-2.pdf ham/ta2/satirlar/kemik 1360 1390 1031-1070
   ```

2. **Yaz.** Okunan terimler `veri-hatti/terimler/ta2-fipat.csv` tablosuna elle geçirilir. Sütunlar: `ta2`, `la`, `la_esanlam`, `en`, `en_esanlam`, `diger`, `sayfa`. Birden çok eş anlamlı noktalı virgülle ayrılır. Tabloda şu an iskelet için gereken 114 satır vardır.
3. **Karşılaştır.** Tablo, yazım yanlışlarını yakalamak için Z-Anatomy'nin tablosuyla karşılaştırılır. Her fark FIPAT belgesine yeniden bakılarak karara bağlanır; Z-Anatomy bazı adları değiştirdiği için her fark yanlış değildir. Z-Anatomy tablosundan kendi dosyalarımıza veri aktarılmaz.

   ```bash
   node veri-hatti/terim-karsilastir.mjs
   ```

4. **Yapı dosyası.** `site/veri/yapilar.json` bir kez `veri-hatti/yapilar-baslat.mjs` ile üretildi. Artık asıl kaynak bu dosyadır: düzeltmeler ve onaylar orada yapılır, betik var olan dosyanın üzerine yazmaz. Yeni yapı eklenirken kayıt elle yazılır; Latince ad terim tablosundaki satırla birebir aynı olmalıdır (`npm run dogrula` denetler).
5. **TA2'de tekil terimi olmayan yapılar.** Kayıtta `ta2` boş bırakılır; ad TA2'deki kalıba göre kurulur ve hangi terime dayandığı `not` alanına yazılır (`KARARLAR.md`, 24. karar).
6. **Türkçe adlar.** Önce taslak olarak yazılır, sonra sahibinin onayına tek bir tablo hâlinde sunulur. Tablo veri dosyasından üretilir:

   ```bash
   node veri-hatti/ad-tablosu.mjs
   ```

   Çıktı `belgeler/AD-ONAY-TABLOSU.md` dosyasıdır. Onaylanmayan ad yayınlanmaz.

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

Yayına `site/` klasörünün kendisi değil, yalnız onaylı kayıtları taşıyan kopyası çıkar (`KARARLAR.md`, 29. karar). Kopya boş bir klasöre üretilir:

```bash
node veri-hatti/yayin-verisi.mjs /tmp/anatomia-turcica-yayin
```

## Dosyaların lisansı

Z-Anatomy modellerinden türetilen dosyalar ve `TA2.csv` tablosundan türetilen eşleme tabloları CC BY-SA 4.0 ile paylaşılır ve kendi içeriğimizle aynı dosyada bulunmaz. Ayrıntı ve yapılan değişiklikler `LISANSLAR.md` dosyasındadır.
