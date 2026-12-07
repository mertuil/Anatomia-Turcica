# Kaynak sürümleri

Veri hattının girdileri ve çıktıları. Ham dosyalar depoya girmez (`ham/`); burada hangi sürümün kullanıldığı ve dosyaların özetleri (sha256) tutulur ki hat aynı girdilerle yeniden kurulabilsin. Bir kaynak yeniden indirilince ya da çıktılar yeniden üretilince bu dosya güncellenir.

Son güncelleme: 7 Aralık 2026.

## Girdiler

### Z-Anatomy

- Depo: `github.com/Z-Anatomy/Models-of-human-anatomy`
- İşleme: `d999282f4d96cc2a478b985a2ce0689c022ac9da` (5 Aralık 2026, 23:34 UTC)
- İndirme tarihi: 6 Aralık 2026
- Lisans: CC BY-SA 4.0 (depodaki `License.txt`)

| Dosya | Boyut (bayt) | sha256 |
|---|---|---|
| `Z-Anatomy.zip` | 86.734.957 | `e029688545627bd0214b269e1063143abb580aad72b2c2445d6d8a9a0d9da736` |
| `TA2.csv` | 1.510.396 | `0f9092a328b27dcd15d696d9f9a4087deb229a1aad21b75876657622de835974` |

Model, zip içindeki `Z-Anatomy/Startup.blend` dosyasıdır.

### TA2 (FIPAT)

- Kaynak: `fipat.library.dal.ca` (TA2 sayfasındaki bağlantılar; dosyalar `cdn.dal.ca` üzerinden gelir)
- İndirme tarihi: 6 Aralık 2026
- Lisans: yayının bütünü CC BY-ND 4.0; tek tek terimler kamu malı. Değiştirilmemiş PDF'ler serbestçe kopyalanıp dağıtılabilir; yine de depoya alınmadı.
- Dosya adları indirirken verildi.

| Dosya | Boyut (bayt) | sha256 |
|---|---|---|
| `FIPAT-TA2-Front-Matter.pdf` | 104.589 | `6bf2d784dead22e845796ed6da0d56a60feced6259d454eec4bbe5c5642cd257` |
| `FIPAT-TA2-Part-2.pdf` | 2.646.771 | `d30ce0d578b266ce4c47a6ff911e007a0cc440d65e9acaeb0680ec3eafa2231b` |
| `FIPAT-TA2-Part-3.pdf` | 1.570.264 | `453060564c1fee53a7c392eb1b3d6dbc06b3c150abeb8dfc268f158496a8fecc` |
| `FIPAT-TA2-Errata.pdf` | 478.047 | `bdcd0aba0dc3eee636bed08859f0ceed8b86ef8985de85d9a5013fb11be3c776` |

Part 2 ve Part 3 sürüm 2.07'dir (16 Ağustos 2021); Errata 2.00'dan 2.07'ye kadar sürümleri sayar. İskelet, eklem ve kas terimleri Part 2'den okundu; lenf sistemindeki Tonsilla palatina (2853) Part 3'ten.

Part 1, 4 ve 5'in elde yalnız 2020 tarihli 2.06 sürümü vardır. Bu kopyalar sahibinin elindeki dosyalardan alındı (7 Aralık 2026). Dolaşım ve lenf terimleri Part 4'ün, sinir sistemi terimleri Part 5'in bu kopyasından okundu; okunan terimlerden Errata'nın 2.07 sürümünde düzeltilenler düzeltilmiş biçimleriyle yazıldı (aşağıda, Terimler). Part 1 henüz kullanılmadı. Güncel sürümün indirilip indirilmeyeceği açık karardır (`belgeler/KARARLAR.md`, açık karar 22).

| Dosya | Boyut (bayt) | sha256 |
|---|---|---|
| `FIPAT-TA2-Part-1-v2.06.pdf` | 278.019 | `96cfa5ccd2c55e98d7852d49d2c297d0d7f61223ca01d964f97268342775e8d2` |
| `FIPAT-TA2-Part-4-v2.06.pdf` | 1.493.729 | `3e01b6b8b0c85a39354ca6b3bdd68f13a6aea5e8d32117d433c4f81af3ede671` |
| `FIPAT-TA2-Part-5-v2.06.pdf` | 1.366.572 | `b18a5626142479b84eccefe0330dd110f6f6db4e5893557a6cf060a8e84cda21` |

### Yazılım

| Araç | Sürüm | Kaynak | Not |
|---|---|---|---|
| three.js | 0.187.0 | `registry.npmjs.org/three/-/three-0.187.0.tgz` | Paket 4.795.351 bayt, sha256 `ff540832ded0cfe919764d24a3d88f3e2a05f23303f876423e4f893841e90728`. Depoya giren dosyalar `site/kitaplik/three/` altındadır |
| gltfpack | 1.3.0 | npm (`package.json`, `package-lock.json`) | Geliştirme aracı; depoya girmez |
| TypeScript | 6.0.3 | npm (`package.json`, `package-lock.json`) | Geliştirme aracı (tip denetimi, `npm run tip`); depoya girmez. JavaScript ile yazılmış son sürümdür; 7 ve sonrası JSDoc'u başka türlü ele aldığı için sürüm sabit tutulur |
| `@types/node` | 22.20.7 | npm (`package.json`, `package-lock.json`) | Geliştirme aracı (betiklerin ve sınamaların tip denetimi için Node.js tanımları); depoya girmez |
| Blender | 4.4.0 | Sahibinin bilgisayarında kurulu | Geliştirme aracı |
| Node.js | 22.14.0 | Sahibinin bilgisayarında kurulu | Sınamalar ve betikler |

## Ara çıktı (depoya girmez)

| Dosya | Boyut (bayt) | sha256 |
|---|---|---|
| `ham/z-anatomy/disa-aktarim/iskelet.glb` | 9.573.072 | `dafd7bcb2db96abcf5b0f16997fa04dd7589b310417086ef8d82f74c86a7deda` |
| `ham/z-anatomy/disa-aktarim/eklem.glb` | 4.708.544 | `3307ffd5a6dc07bf81576a1bb62b2f167d9efb5173fc88dc177dc26434a3dce8` |
| `ham/z-anatomy/disa-aktarim/kas.glb` | 30.370.092 | `81c464e3ee5f877aed053d9a1803dcd897238c2e51a4cd8c820d11f7bc5b8e7a` |
| `ham/z-anatomy/disa-aktarim/dolasim.glb` | 10.998.992 | `f8d319115fd702033294882f923513cbf5479d9dd77e96ee25c01f02b9cc613d` |
| `ham/z-anatomy/disa-aktarim/lenf.glb` | 1.923.344 | `c160d38d625d1ffd67d2a5488f1dadd19c97102215828d9aee718443617e825b` |
| `ham/z-anatomy/disa-aktarim/sinir.glb` | 7.950.464 | `7d929269a29a6dbfeca3a2a2f113a0da1fcf963a29f3ca47b948d9398639b421` |
| `ham/z-anatomy/disa-aktarim/beyin.glb` | 11.795.384 | `3f7c8235f96c9471a5cdc82b75b510f0f446564840e31e5249b76f04255b20eb` |

Dışa aktarım raporları:

| Model | Yapı | Ağ | Üçgen | Paylaşılan ağlar bir kez sayılınca | Tek ağdan aynalanan çift |
|---|---|---|---|---|---|
| iskelet | 147 | 258 | 678.359 | 413.461 | 110 |
| eklem | 201 | 367 | 297.392 | 196.908 | 151 |
| kas | 334 | 658 | 2.309.803 | 1.218.270 | 322 |
| dolasim | 397 | 650 | 641.460 | 479.812 | 228 |
| lenf | 105 | 158 | 126.338 | 94.754 | 51 |
| sinir | 192 | 363 | 513.650 | 313.739 | 169 |
| beyin | 92 | 150 | 670.846 | 481.749 | 51 |

İskelet, dışa aktarım betiği genelleştirildikten sonra (6 Aralık 2026) yeniden üretildi: ara dosyanın ikili bölümü ve yayınlanan iki dosya öncekiyle bayt bayt aynıdır; ara dosyanın özeti yalnız içindeki ağ verisi adları değiştiği için farklıdır.

Dolaşım modelinin kaynağı 649 eğri ve 22 ağ nesnesidir; eğriler betiğin varsayılan çözünürlüğüyle ağa çevrildi (`belgeler/VERI-HATTI.md`, model hattı 5. adım). Lenf modelinde eğri yoktur. Lenf dışa aktarımı bir uyarı verdi: `lobus_thymi_sag` sağ yan olarak işaretli, ağının ortası ise x=0,0048'dedir (eşik 0,002; +X hastanın solu). Ağ orta hattı geçer (x -0,0070 ile 0,0166 arası) ve sol lobun (ortası x=0,0239) sağında durur; yanlar ters değildir.

Sinir modelinin kaynağı 246 eğri (sinirler) ve 119 ağ nesnesidir; eğriler betiğin varsayılan çözünürlüğüyle ağa çevrildi. Doku sınıflarının geçtiği ağ sayısı (bir ağ birden çok sınıf taşıyabilir): `sinir` 259, `cekirdek` 60, `beyincik` 31, `bos` 6, `arter` 2, `beyin` 2, `kikirdak` 2, `fasya` 1. Bir nesnenin malzemesi düzeltildi: `Hypoglossal nerve (XII).r` kaynakta kemik malzemesi taşır, `sinir` sınıfına yazıldı (`belgeler/KARARLAR.md`, 124. karar). Dışa aktarım bir uyarı verdi: `nervus_vagus_sag` sağ yan olarak işaretli, ağının ortası ise x=0,0203'tedir. Ağ boyundan karna iner (y 1,576 ile 1,105 arası) ve yemek borusunun arkasından mideye doğru orta hattın soluna geçer (x -0,0290 ile 0,0695 arası); boydaki bölümü sağdadır. Sol vagusun ağı göğüste biter (y 1,346'ya kadar) ve hep soldadır. Yanlar ters değildir. Beyin modelinde ağların çoğu iki sınıf birden taşır (`beyin` ve `beyin-ic` malzemeli yüzler aynı ağda); sınıfların geçtiği ağ sayısı: `beyin` 114, `beyin-ic` 109, `beyaz-cevher` 31. Uyarı yoktur.

## Yayınlanan çıktılar

| Dosya | Boyut (bayt) | sha256 |
|---|---|---|
| `site/modeller/iskelet-hafif.glb` | 1.040.548 | `39e4c2e058266bb6daea58f3df0bac5c92622c743a682517c99de74f19d6d155` |
| `site/modeller/iskelet-ayrintili.glb` | 1.848.904 | `4e251ce96da812b2360562b70e9be61ce5ef95de3036d160a69e4a2f05e3f8d0` |
| `site/modeller/eklem-hafif.glb` | 638.756 | `791ed47bd68545b2836c780d4d5e9b756063424b61028093e9be032adaa34cb4` |
| `site/modeller/eklem-ayrintili.glb` | 1.024.164 | `8c3fe5350b37f63820e46becf9c3d3d2c1274d85b29cfffacf7284a5911e6671` |
| `site/modeller/kas-hafif.glb` | 2.216.156 | `3263f5607de6a88e08ab62963109358dc14521c4399f7f7a813b00346ea5727a` |
| `site/modeller/kas-ayrintili.glb` | 5.778.760 | `bcc285a48a2f4b0820d8576a12c8a8a05646d7582bfdc8d2327bcefe42a1d208` |
| `site/modeller/dolasim-hafif.glb` | 904.824 | `132d68a241d549a7cebbe1a95e5af99b87514ad499fb80dcf577319b7e4a0d29` |
| `site/modeller/dolasim-ayrintili.glb` | 2.175.264 | `3b19a16288682d1564dad0806409e6ffd7d746562638cedefcc46080a2994fa4` |
| `site/modeller/lenf-hafif.glb` | 301.212 | `a6a834186c25ef2c63144f9eeee33438118f08eaf5f199316a131439ef2c0bd0` |
| `site/modeller/lenf-ayrintili.glb` | 482.536 | `7aa8cc51cd514d2e52750d4d68b0fba4103c4477a7c6599d7ffccdbb2f80c373` |
| `site/modeller/sinir-hafif.glb` | 621.860 | `e0091773bc6ec285055def93996bc5902d0d7b86b523f9990181d7b3f5c03db9` |
| `site/modeller/sinir-ayrintili.glb` | 1.418.000 | `94c8dfab7a04e27be64124b51cfbe8af6107ed41eee043b0375e517b7796680c` |
| `site/modeller/beyin-hafif.glb` | 635.052 | `16a310e28e211c729823e8a708bf9be76ddf295f1873a8c9f6bea7e6a1155b31` |
| `site/modeller/beyin-ayrintili.glb` | 2.013.312 | `c8d29786d7f88a819696f75ca6aa11787da01e1a62e858773f13b2979d69ee53` |

Model boyutları `site/js/ayar.js` içindeki `modelBoyutu` ile aynı olmalıdır; `npm run dogrula` denetler.

## Terimler

Latince ve İngilizce adlar FIPAT'ın TA2 belgesinden satır satır okunarak `veri-hatti/terimler/ta2-fipat.csv` tablosuna yazıldı (`belgeler/VERI-HATTI.md`, terim hattı): iskelet, eklem ve kas terimleri Part 2'den (sürüm 2.07), dolaşım ve lenf terimleri Part 4'ten, sinir sistemi terimleri Part 5'ten (ikisi de sürüm 2.06, aşağıdaki Errata düzeltmeleriyle), Tonsilla palatina (2853) Part 3'ten (sürüm 2.07). Tablonun `bolum` sütunu satırın okunduğu bölümü verir. Aşağıdaki sistemlerin yapı tablolarındaki her TA2 kimliği bu tabloda bulunur; biri dışında hepsi Z-Anatomy'nin tablosunda (`ta2-zanatomy.csv`) da vardır. İstisna Arteria media cerebri'dir (4509): Z-Anatomy'nin tablosu bu terimi yalnız bölümleriyle, yıldızlı kimliklerle verir (4509*1-4509*3: M1, M2, M3). Yıldızlı kimlikler alınmadığı için adı yalnız FIPAT tablosundan gelir.

| Sistem | Yapı kaydı | TA2 terimi | Z-Anatomy yazımından farklı (`ta2-duzeltme.csv`) | Belgenin dizgi hatası (`ta2-dizgi.csv`) |
|---|---|---|---|---|
| iskelet | 175 | 87 | 4 terimde 7 satır (parantez 6, yazım 1) | yok |
| eklem | 252 | 229 | 6 terimde 8 satır (yazım 8) | 1 satır |
| kas | 444 | 444 | 29 terimde 32 satır (yazım 26, eş anlamlı 4, parantez 2) | 7 satır |
| dolasim | 422 | 422 | 44 terimde 45 satır (yazım 37, eş anlamlı 6, parantez 2) | 2 satır |
| lenf | 148 | 148 | 26 terimde 27 satır (yazım 26, eş anlamlı 1) | 2 satır |
| sinir (sinir ve beyin modelleri) | 350 | 350 | 18 terimde 30 satır (parantez 24, yazım 6) | 1 satır |

**Okumalar.** Eklemlerde 229, dolaşımda 422 terimin her satırı iki bağımsız okumayla geçirildi; iki okuma her terimde aynıydı. Lenfte 148 terimin 147'si iki okumayla geçirildi (146'sı Part 4'ten, 2853 Part 3'ten) ve iki okuma her terimde aynıydı. Kalan başlık satırı 5150 (Organa lymphoidea primaria) sonradan gerekti ve tek okuyucuyla görüntüden okundu (okuma klasöründeki `ek.csv`; `belgeler/VERI-HATTI.md`, terim hattı 3. adım). Part 4 okumasında 5151 (Medullae rubrae ossium) da okundu; hiçbir kayda bağlı değildir. Sinir sisteminde 350 terimin her satırı Part 5'ten iki bağımsız okumayla geçirildi; iki okuma yalnız 5491'deki kesme işaretinde ayrıştı ve görüntüye bakılarak belgedeki kıvrık biçimle (’) karara bağlandı (`belgeler/KARARLAR.md`, 121. karar).

**Errata 2.07 düzeltmeleri.** Errata belgesi sürüm sürüm bölümlere ayrılmıştır; her bölüm Part I-V başlıklarıyla düzeltmeleri sayar. 2.07 düzeltmeleri son bölümdedir (PDF s. 13-25: Part II s. 13, Part III s. 16, Part IV s. 17, Part V s. 22). Önceki bölümlerdeki (PDF s. 2-12) düzeltmeler 2.06 kopyalarında zaten basılıdır: okunan terimlerden bu bölümlerde geçenler (4044, 4147, 4366, 4369, 4461, 4463, 5149, 5207, 5338, 5475, 5476, 6114, 6578) tabloyla karşılaştırıldı ve hepsi düzeltilmiş biçimleriyle uyuştu. Part 4 ve 5'in elimizdeki kopyaları 2.06 sürümü olduğu için, okunan terimlerden Errata belgesinin 2.07 sürümünde düzelttikleri, okuma klasöründeki `karar.csv` dosyasına Errata'nın sayfasıyla yazıldı ve `ta2-fipat.csv` tablosuna düzeltilmiş biçimleriyle geçti. Okuma klasörü depoya girmediği için liste burada tutulur:

| TA2 | Alan | 2.06'da basılan | 2.07 düzeltmesi | Errata (PDF sayfası) |
|---|---|---|---|---|
| 4130 | Latince | Arterieae cardiacae | Arteriae cardiacae | 18 |
| 4656 | Latince ve İngilizce | Arteria recurrens ulnaris; Ulnar recurrent artery | Parantez içine alındı: (Arteria recurrens ulnaris), (Ulnar recurrent artery); kayıt `degisken` oldu | 18 |
| 5026 | Latince | Venae gluteae interiores | Venae gluteae inferiores | 19 |
| 5191 | İngilizce eş anlamlı | yok | Lymphatic nodes eklendi | 21 |
| 5205 | Latince ve İngilizce | Nodi intraglandulares; Intraglandular nodes | Nodi parotidei intraglandulares; Intraglandular parotid nodes | 21 |
| 5273 | İngilizce (Birleşik Krallık) | Retroaortic nodes | Retro-aortic nodes; ABD yazımı Retroaortic nodes kalır | 21 |
| 5304 | Latince | Nodi superiores centrales | Nodi mesenterici superiores centrales | 21 |
| 5309 | Latince | Nodi mesenterici superiories paracolici | Nodi mesenterici superiores paracolici | 22 |
| 5983 | İngilizce eş anlamlı | Mylencephalon | Myelencephalon | 23 |

FIPAT tablosunda hiçbir yapı kaydına bağlı olmayan satırlar da vardır: Systema skeletale, Musculi gibi başlıklar ve modele alınmayan yapılar (lenfte Medullae rubrae ossium, 5151).
