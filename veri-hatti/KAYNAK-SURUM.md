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

Part 2 ve Part 3 sürüm 2.07'dir (16 Ağustos 2021); Errata 2.00'dan 2.07'ye kadar sürümleri sayar. İskelet, eklem ve kas terimleri ile gırtlak ve burun kıkırdaklarının ve gırtlağın eklem, bağ ve zarlarının terimleri Part 2'den okundu; solunum, sindirim ve ürogenital sistemin ve periton yapılarının terimleri ile lenf sistemindeki Tonsilla palatina (2853) Part 3'ten.

Part 1, 4 ve 5'in elde yalnız 2020 tarihli 2.06 sürümü vardır. Bu kopyalar sahibinin elindeki dosyalardan alındı (7 Aralık 2026). Dolaşım, lenf ve endokrin bez terimleri Part 4'ün, sinir sistemi ve duyu organı terimleri Part 5'in bu kopyasından okundu; okunan terimlerden Errata'nın 2.07 sürümünde düzeltilenler düzeltilmiş biçimleriyle yazıldı (aşağıda, Terimler). Part 1 henüz kullanılmadı. Güncel sürümün indirilip indirilmeyeceği açık karardır (`belgeler/KARARLAR.md`, açık karar 22).

| Dosya | Boyut (bayt) | sha256 |
|---|---|---|
| `FIPAT-TA2-Part-1-v2.06.pdf` | 278.019 | `96cfa5ccd2c55e98d7852d49d2c297d0d7f61223ca01d964f97268342775e8d2` |
| `FIPAT-TA2-Part-4-v2.06.pdf` | 1.493.729 | `3e01b6b8b0c85a39354ca6b3bdd68f13a6aea5e8d32117d433c4f81af3ede671` |
| `FIPAT-TA2-Part-5-v2.06.pdf` | 1.366.572 | `b18a5626142479b84eccefe0330dd110f6f6db4e5893557a6cf060a8e84cda21` |

### Sahibinin kas simülatörü

- Depo: `github.com/mertuil/mertocak.com` (yalnız okunur), klasör `araclar/kaslar/veri/`
- İşleme: `38c2c79424d0f35ea54831a9b5fdde673b4f02b2` (26 Kasım 2026, 06:38 UTC; üç dosyayı değiştiren tek işleme). İndirme sırasında deponun ana dalı `f2294b98ba5e4ce0ce27af8fa86d3b70925d10ba` işlemesindeydi; dosyalar o işlemede de aynıydı.
- İndirme tarihi: 7 Aralık 2026
- Lisans: sahibinin kendi içeriği, tüm hakları saklıdır (dosyaların başlığı). Kart dosyasına yalnız onaylı kayıtların bilgileri geçer (`belgeler/KARARLAR.md`, 158 ve 169).

| Dosya | Boyut (bayt) | sha256 |
|---|---|---|
| `kaslar.js` | 190.384 | `4381675e0f242b179abd5fa294e1886aa2acf70ec71c984699e2d09a0ba2d8ee` |
| `sinirler.js` | 21.223 | `76a7c3d7c46cb33fa40b45a7ada52ec2a21da9cfa52713e1def1fd05a4f0fc07` |
| `terimler.js` | 5.261 | `555b84280d38f63ad7481d91f05b028db7132387fe5a5afbd76b14e7c607f219` |

### Baş-Boyun Anatomi Atlası

- Depo: `github.com/mertuil/bas-boyun-anatomi-atlasi`, dosya `index.html` (kartlar `atlas-data` bölümünde)
- İşleme: `ef08b69` (indirildiği sırada deponun ana dalı)
- İndirme tarihi: 7 Aralık 2026
- Lisans: CC BY-SA 4.0. Atıf: Baş-Boyun Anatomi Atlası, Mert Ocak, CC BY-SA 4.0, atlas.mertocak.com, doi:10.5281/zenodo.23773573 (`LISANSLAR.md`)
- Kart sayısı: 324 (296'sı bağlandı; `belgeler/KARARLAR.md`, 221)

| Dosya | sha256 |
|---|---|
| `index.html` | `7d6bffccc2716275249671319ac43abd371be79b42448cc49ab056451c1fd04f` |

### Yazılım

| Araç | Sürüm | Kaynak | Not |
|---|---|---|---|
| three.js | 0.187.0 | `registry.npmjs.org/three/-/three-0.187.0.tgz` | Paket 4.795.351 bayt, sha256 `ff540832ded0cfe919764d24a3d88f3e2a05f23303f876423e4f893841e90728`. Depoya giren dosyalar `site/kitaplik/three/` altındadır |
| gltfpack | 1.3.0 | npm (`package.json`, `package-lock.json`) | Geliştirme aracı; depoya girmez |
| TypeScript | 6.0.3 | npm (`package.json`, `package-lock.json`) | Geliştirme aracı (tip denetimi, `npm run tip`); depoya girmez. JavaScript ile yazılmış son sürümdür; 7 ve sonrası JSDoc'u başka türlü ele aldığı için sürüm sabit tutulur |
| `@types/node` | 22.20.7 | npm (`package.json`, `package-lock.json`) | Geliştirme aracı (betiklerin ve sınamaların tip denetimi için Node.js tanımları); depoya girmez |
| Blender | 4.4.0 | Sahibinin bilgisayarında kurulu | Geliştirme aracı |
| Node.js | 22.14.0 | Sahibinin bilgisayarında kurulu | Sınamalar ve betikler |

## Ek kaynaklar (Z-Anatomy'de olmayan yapılar)

İndirme tarihi 7 Aralık 2026. Lisansların hepsi CC BY 4.0 (`LISANSLAR.md`, 3. bölüm, "Ek kaynaklar"). Hat: `belgeler/VERI-HATTI.md`, "Ek kaynaklar".

- **BodyParts3D 4.0** (DBCLS arşivi, `dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html`). Yanında indirilen `README_e.html` ve `coordinate_system.png` yalnız okumak içindir.
- **HRA 3B referans organları**: `https://cdn.humanatlas.io/digital-objects/ref-organ/<kayıt>/<sürüm>/assets/<dosya>.glb`; kayıtlar: uterus-female v1.2, fallopian-tube-female-left ve -right v1.2, ovary-female-left ve -right v1.3, pelvis-female v1.3, pelvis-male v1.3 (son ikisi yalnız yerleştirmede başvuru; erkek pelvisi kullanılmadı).
- **IE-Map**: `https://gin.g-node.org/SpaceGinny/IEMap/raw/master/data/<ad>.vtk`, 27 dosya.

| Dosya | Boyut (bayt) | sha256 |
|---|---|---|
| `bp3d/isa_BP3D_4.0_obj_99.zip` | 142.717.267 | `ac7d9ab0b3d75b4c75445f0f39e3782f309bbb321d2191f449773107ae504793` |
| `bp3d/partof_BP3D_4.0_obj_99.zip` | 64.785.437 | `1fba9424c85fafa28ccebf939fd4a6b36cce216f51ae5936f790b0419cccee11` |
| `hra/3d-vh-f-fallopian-tube-l.glb` | 336.732 | `34817c498e038b599b338f8a35e6c1b3cbda576255c4f2ecca6d9efdebac6c15` |
| `hra/3d-vh-f-fallopian-tube-r.glb` | 327.504 | `eec911de07307d1a27cfe27c939e3f3562590e5c419e27decaf3b1d7b13ab038` |
| `hra/3d-vh-f-ovary-l.glb` | 9.000 | `defd5cdc4b053b4e92193c5864bab2abae1807864ffde8bde7a7cb57f4736609` |
| `hra/3d-vh-f-ovary-r.glb` | 8.756 | `381df741bf3d2511716e68db3ff70d94c0eda770d28a503af2d9fcb7b65113f8` |
| `hra/3d-vh-f-pelvis.glb` | 1.593.612 | `6ef3436e42b7203afcdfa075e57098e97c4e1aaaec08cfdacf6300ba3d5a551d` |
| `hra/3d-vh-f-uterus.glb` | 980.408 | `41014d2b222c2dbbe8d1cc38206b0099ce76d79659a9fdea9f28b8c7d669b864` |
| `hra/3d-vh-m-pelvis.glb` | 1.348.340 | `5bfd2c34b62a7224796d50002bcdf9ded60ea11485a118351dfd1f19c6853e77` |
| `iemap/ls_Hsapiens_Aa.vtk` | 116.598 | `5cd975d220a083b00974dc4359df1357794a3de55dc655975d7cd9615a5a3b2d` |
| `iemap/ls_Hsapiens_Al.vtk` | 112.230 | `3fe81111311373545defe26581ab3d36de4f222cec4507ce1b8b7429078add7f` |
| `iemap/ls_Hsapiens_Ant_Cup_Duct.vtk` | 24.610 | `37a482a45498a264b266895551d17d5fa5246cdc14af60014e79481cdb687443` |
| `iemap/ls_Hsapiens_Ant_Cup_Ut.vtk` | 21.666 | `5fe309b89c3e249a64eb5d827d2cf0475644be92ff9b8022bde4621c35e873ab` |
| `iemap/ls_Hsapiens_Ant_Cup_Wall.vtk` | 62.005 | `5f57b0f5ee41db82835c4ced34694aeda11d39a8e1a86e5f3a50d393c835eeb6` |
| `iemap/ls_Hsapiens_Ap.vtk` | 83.894 | `6962851bba7fc5a9f80f6a665e5756a09a99ba45eed17208161502578f6e9e21` |
| `iemap/ls_Hsapiens_CCa.vtk` | 184.646 | `175da1356f0f6cb034e4c0f1890013f8de5dbde4d365f65b6be7c31bbe6d3e98` |
| `iemap/ls_Hsapiens_CCp.vtk` | 129.846 | `afe8dbdb018a6bc2be25f091a64724d9f105cbe4d46adc71d0b7633334e01db8` |
| `iemap/ls_Hsapiens_Lat_Cup_Duct.vtk` | 4.863 | `9b7a5cf2b3b207958ace3bc61fed288189ff8527759b374401a5b4c28e13b2d6` |
| `iemap/ls_Hsapiens_Lat_Cup_Ut.vtk` | 3.246 | `56b7214ed10487ea6fa02f085b7741b472f79bbe8c8b3bfd63a1db379b7a702f` |
| `iemap/ls_Hsapiens_Lat_Cup_Wall.vtk` | 58.085 | `b8222225512d485f374c44c6d2dfa19a3e59b002ee310edae9a46f5fe68a28c3` |
| `iemap/ls_Hsapiens_Post_Cup_Duct.vtk` | 15.458 | `21cbeaf689f93c7a792ce1335f81df3ff29064ba70945cffc807e032b2929e6a` |
| `iemap/ls_Hsapiens_Post_Cup_Ut.vtk` | 7.777 | `2f7a6f6dc2b607cb9f90c1d09c7497e6b59b131154badd40102ed8b2a6a639b1` |
| `iemap/ls_Hsapiens_Post_Cup_Wall.vtk` | 46.195 | `73d6da5b61c8cc60ff6ef06dc214de5c1acbcc91900c30687d33acdb274ef3c2` |
| `iemap/ls_Hsapiens_SC.vtk` | 116.374 | `159818fd2d511e7a646955edfcd8495f84060f1b7b502d7c047c30139ece8f64` |
| `iemap/ls_Hsapiens_Sa.vtk` | 278.102 | `e9ceca62d1e0cce89e7daf8d3a76872313ac566eb93222f70790ac1b5c2d0538` |
| `iemap/ls_Hsapiens_Sl.vtk` | 203.846 | `14219b72ab4b9df3f9b9750f89ca7e8b88aad9aa74cf6d111eb800463f02ffaa` |
| `iemap/ls_Hsapiens_Sp.vtk` | 327.495 | `bc71028c27c970180139a44271522788a8d126cec8b92ff5aa991be62f173a8f` |
| `iemap/ls_Hsapiens_UCp.vtk` | 225.750 | `9a1c85a8e81dfee64ab4b48b59cfb0d1e702cd4b6b62a28d9e0056be5a5376b5` |
| `iemap/ls_Hsapiens_utricle.vtk` | 247.526 | `f1afbe3ebbce3b608f2d252db99f209704b95207e9c49c66e64b307bd8cd1309` |
| `iemap/mesh_david_cochlea.vtk` | 437.591 | `23d3e23a770afe047261c133f6b00713c30a6edd28d47004238aa02ba977abc3` |
| `iemap/mesh_david_sacculus.vtk` | 99.238 | `ec8ea3fdc7c1d23f055b82a108e3780df9cb48cafdc1609e83aea95bc4824434` |
| `iemap/segT2_th1.07_Otsu.vtk` | 951.962 | `81abfde4b40ba2791e19769a364e409fe1ddf575c44529a390fc09f60a1258c6` |
| `iemap/seg_coch_inner_cupula.vtk` | 141.686 | `aef4095ea276ece9dc6a6cdaf428d49b25377dc88f10bf5179c0e3f37f3dfb02` |
| `iemap/seg_coch_inner_scala_tympani.vtk` | 669.545 | `f6e991653b075a73972ee65957dc86279a9ff921010d590c30f827779290204d` |
| `iemap/seg_coch_inner_scala_vestibuli.vtk` | 605.929 | `742e3750f14d0e959d62027307a001b7b0cfe30482df8e0e050007f2e05174b5` |
| `iemap/seg_coch_outer_T2.vtk` | 1.408.186 | `e5fc22c5a1859e1fa4ed1e6200819d658eac41ab6d671f7155453c4271788744` |

Ara çıktılar (`ham/eksik-yapilar/disa-aktarim/`, `python3 -I veri-hatti/ek-aktar.py`):

| Dosya | Boyut (bayt) | sha256 |
|---|---|---|
| `ham/eksik-yapilar/disa-aktarim/duyu-bp3d.glb` | 1.087.516 | `b095e4baf1601ddbc4af042034ec607d9b2ad702d47798a627190476242f915e` |
| `ham/eksik-yapilar/disa-aktarim/genital-hra.glb` | 1.590.944 | `7f510d1803833da29171d0fb7da2cea02ffa4ceccaffdd31333bc80fe8433358` |
| `ham/eksik-yapilar/disa-aktarim/kulak-iemap.glb` | 4.572.624 | `a3044532dd93ab16e0431deb546c6dbbfd5b5f785d28e20e7bd36718fdd2703e` |
| `ham/eksik-yapilar/disa-aktarim/sindirim-bp3d.glb` | 274.284 | `dc9ed650ef413539e93bd9d68dc6a211c6c724bffa741c5f636404988bc3b642` |

| Model | Yapı | Ağ | Tekil üçgen | Yerleştirme ölçeği | Ortanca sapma (mm, iki yön) |
|---|---|---|---|---|---|
| sindirim-bp3d | 1 | 1 | 8.172 | 1,014 | 1,48 ve 2,08 |
| duyu-bp3d | 1 | 2 | 22.692 | 1 | 0,00 ve 0,00 |
| genital-hra | 3 | 5 | 48.799 | 0,851 | 4,17 ve 4,02 |
| kulak-iemap | 12 | 24 | 142.364 | 1,029 | 0,25 ve 0,25 |

Sindirim modeli 7 Aralık 2026'da, Sigmoid colon nesnesi Rectum kaydına bağlandıktan sonra (`belgeler/KARARLAR.md`, 180) yeniden dışa aktarıldı; yapışma modeli iki alanın kayda bağlanmasından sonra (184) yeniden üretildi. Kas modeli, Tendon of extensor digitorum longus nesnesi kasın kaydına bağlandıktan sonra (`belgeler/KARARLAR.md`, 209) yeniden dışa aktarıldı.

## Ara çıktı (depoya girmez)

| Dosya | Boyut (bayt) | sha256 |
|---|---|---|
| `ham/z-anatomy/disa-aktarim/iskelet.glb` | 9.573.072 | `dafd7bcb2db96abcf5b0f16997fa04dd7589b310417086ef8d82f74c86a7deda` |
| `ham/z-anatomy/disa-aktarim/eklem.glb` | 4.708.544 | `3307ffd5a6dc07bf81576a1bb62b2f167d9efb5173fc88dc177dc26434a3dce8` |
| `ham/z-anatomy/disa-aktarim/kas.glb` | 30.673.048 | `ce2a4c7289c64d8bb22fc3a3e1c0c80ea8169292b629555123fce59e917c4303` |
| `ham/z-anatomy/disa-aktarim/dolasim.glb` | 10.998.992 | `f8d319115fd702033294882f923513cbf5479d9dd77e96ee25c01f02b9cc613d` |
| `ham/z-anatomy/disa-aktarim/lenf.glb` | 1.923.344 | `c160d38d625d1ffd67d2a5488f1dadd19c97102215828d9aee718443617e825b` |
| `ham/z-anatomy/disa-aktarim/sinir.glb` | 7.950.464 | `7d929269a29a6dbfeca3a2a2f113a0da1fcf963a29f3ca47b948d9398639b421` |
| `ham/z-anatomy/disa-aktarim/beyin.glb` | 11.825.532 | `0c1e4348497d7991524a74e69ef9a858ae32e2337b267398233a81f9b5f8a5ea` |
| `ham/z-anatomy/disa-aktarim/solunum.glb` | 4.667.516 | `ebb69231b8a07d6f4330d3c55d7775694f9db567572e3129d60db7b1e2fb9559` |
| `ham/z-anatomy/disa-aktarim/sindirim.glb` | 6.785.120 | `df2a137e5f207f47db52b6c50c990cc39298eff6353e90d761a600e4c011a885` (kes.py sonrası) |
| `ham/z-anatomy/disa-aktarim/urogenital.glb` | 258.032 | `b5e783cf86f4c2883be294eb668349698bde6b62e27c9789efef3d3ec68d3902` |
| `ham/z-anatomy/disa-aktarim/bobrek-nc.glb` | 191.096 | `b66c3b6945308a51bcf10e0bd5708d967387f424e47e2b4fee5daf2847d8de74` |
| `ham/z-anatomy/disa-aktarim/endokrin.glb` | 263.728 | `8bff1e820f1bc7f9debc6e99189f42d2b33682d691f69d1ce94f11dd6252daa5` |
| `ham/z-anatomy/disa-aktarim/duyu.glb` | 2.685.704 | `ea162c981c3fa9dc26482e2e2925c2db3d21be61b2c03bac091c95cd8373515f` |
| `ham/z-anatomy/envanter/yapisma.json` | 156.344 | `b8e8a2ea84fb85c63ae7c27623071d8306eaee378afe1f45bdec91622f1e2f90` |
| `ham/z-anatomy/disa-aktarim/yapisma.glb` | 1.183.216 | `43ec7d71d8ceb0e6756f98087fb1e2cc5bac454a7204de4a0fcc28ac4b9500f7` |
| `ham/z-anatomy/envanter/isaretler.json` | 1.061.973 | `d71ee155021c9a679376b1dc8ef9bb9d605753c52d97584459b11f31a6084d07` |

Dışa aktarım raporları:

| Model | Yapı | Ağ | Üçgen | Paylaşılan ağlar bir kez sayılınca | Tek ağdan aynalanan çift |
|---|---|---|---|---|---|
| iskelet | 147 | 258 | 678.359 | 413.461 | 110 |
| eklem | 201 | 367 | 297.392 | 196.908 | 151 |
| kas | 334 | 658 | 2.320.171 | 1.231.814 | 321 |
| dolasim | 397 | 650 | 641.460 | 479.812 | 228 |
| lenf | 105 | 158 | 126.338 | 94.754 | 51 |
| sinir | 192 | 363 | 513.650 | 313.739 | 169 |
| beyin | 94 | 154 | 673.054 | 482.853 | 53 |
| solunum | 49 | 56 | 220.659 | 207.429 | 7 |
| sindirim | 44 | 50 | 298.336 | 295.740 | 5 |
| urogenital | 12 | 18 | 13.595 | 10.727 | 5 |
| bobrek-nc | 2 | 4 | 8.016 | 8.016 | 0 |
| endokrin | 7 | 10 | 11.308 | 11.052 | 2 |
| duyu | 16 | 32 | 158.450 | 120.025 | 14 |

İskelet, dışa aktarım betiği genelleştirildikten sonra (6 Aralık 2026) yeniden üretildi: ara dosyanın ikili bölümü ve yayınlanan iki dosya öncekiyle bayt bayt aynıdır; ara dosyanın özeti yalnız içindeki ağ verisi adları değiştiği için farklıdır.

Dolaşım modelinin kaynağı 649 eğri ve 22 ağ nesnesidir; eğriler betiğin varsayılan çözünürlüğüyle ağa çevrildi (`belgeler/VERI-HATTI.md`, model hattı 5. adım). Lenf modelinde eğri yoktur. Lenf dışa aktarımı bir uyarı verdi: `lobus_thymi_sag` sağ yan olarak işaretli, ağının ortası ise x=0,0048'dedir (eşik 0,002; +X hastanın solu). Ağ orta hattı geçer (x -0,0070 ile 0,0166 arası) ve sol lobun (ortası x=0,0239) sağında durur; yanlar ters değildir.

Sinir modelinin kaynağı 246 eğri (sinirler) ve 119 ağ nesnesidir; eğriler betiğin varsayılan çözünürlüğüyle ağa çevrildi. Doku sınıflarının geçtiği ağ sayısı (bir ağ birden çok sınıf taşıyabilir): `sinir` 259, `cekirdek` 60, `beyincik` 31, `bos` 6, `arter` 2, `beyin` 2, `kikirdak` 2, `fasya` 1. Bir nesnenin malzemesi düzeltildi: `Hypoglossal nerve (XII).r` kaynakta kemik malzemesi taşır, `sinir` sınıfına yazıldı (`belgeler/KARARLAR.md`, 124. karar). Dışa aktarım bir uyarı verdi: `nervus_vagus_sag` sağ yan olarak işaretli, ağının ortası ise x=0,0203'tedir. Ağ boyundan karna iner (y 1,576 ile 1,105 arası) ve yemek borusunun arkasından mideye doğru orta hattın soluna geçer (x -0,0290 ile 0,0695 arası); boydaki bölümü sağdadır. Sol vagusun ağı göğüste biter (y 1,346'ya kadar) ve hep soldadır. Yanlar ters değildir. Beyin modelinde ağların çoğu iki sınıf birden taşır (`beyin` ve `beyin-ic` malzemeli yüzler aynı ağda); sınıfların geçtiği ağ sayısı: `beyin` 114, `beyin-ic` 109, `beyaz-cevher` 31. Uyarı yoktur. Beyin modeli 7 Aralık 2026'da yeniden dışa aktarıldı: eşi olmayan iki korteks bölgesi (subsantral bölge, ön oksipital oluk) adsız kayıtlarla modele girdi ve seçilemeyen gri yüzey olarak çizilir (`belgeler/KARARLAR.md`, 209). Sınıfların geçtiği ağ sayısı şimdi `beyin` 118, `beyin-ic` 113, `beyaz-cevher` 31.

İç organ ve duyu organı modelleri (solunum, sindirim, urogenital, bobrek-nc, endokrin, duyu; o gün ayrıca ic-kulak-nc, sonradan kaldırıldı) 7 Aralık 2026'da aynı kaynak dosyadan dışa aktarıldı; hiçbiri uyarı vermedi. Bu modellerde eğri yalnız solunumdadır: bronşlar kaynakta eğri olarak çizilmiştir ve betiğin varsayılan çözünürlüğüyle ağa çevrildi; trakea ağdır. Doku sınıflarının geçtiği ağ sayısı: solunumda `bronz` 29, `kikirdak` 12, `bag` 8, `akciger` 5, `fasya` 1, `mukoza` 1; sindirimde `bez` 15, `organ` 9, `bagirsak` 8, `mukoza` 8, `bag` 5, `periton` 3, `safra` 2; ürogenitalde `kanal` 7, `bez` 5, `mukoza` 5, `organ` 1; `bobrek-nc` dosyasında `kanal` 2, `organ` 2; endokrinde `bez` 10; duyu organlarında `kornea` 8, `mukoza` 8, `bag` 6, `iris` 4, `bez` 2, `goz` 2, `kikirdak` 2. Malzemesi düzeltilen nesneler (`belgeler/KARARLAR.md`, 138. karar): endokrinde Adenohypophysis, Neurohypophysis ve Pineal gland kaynakta beyin çekirdeklerinin malzemesini taşır, `bez` sınıfına; duyu organlarında Zonular fibres'in iki yanı kaynakta kas malzemesi taşır, `bag` sınıfına yazıldı.

Kas yapışma alanları (`yapisma`) 7 Aralık 2026'da aynı kaynak dosyadan, kendi betiğiyle (`veri-hatti/yapisma-aktar.py`) aktarıldı (`belgeler/VERI-HATTI.md`, "Yapışma alanları"; `belgeler/KARARLAR.md`, 154-157). 8 Aralık 2026'da M. flexor ulnaris carpi'nin ulnar başının alanı dışarıda bırakılarak yeniden aktarıldı (271); öbür alanların ağları ve rapordaki değerleri değişmedi. Kaynaktaki "2: Muscular insertions" koleksiyonunda 705 alan nesnesi vardır. Eşleme tablosunda (`veri-hatti/esleme/yapisma-esleme.csv`) 728 satır durur: 681 alan alındı, kaynakta tek yanı olan 23 alanın öbür yanı aynalandı, 24 alan nesnesi gerekçesiyle dışarıda kaldı. Modelde 704 ağ vardır; bunların 351'i eşinin ağını aynalanarak paylaşır, paylaşılan ağlar bir kez sayılınca 37.809 üçgen eder. Alanlar kemik yüzeyinden 0,6 mm kaldırıldı. İki alanın yüzleri kemiğe doğru çevrildi (`gluteus_medius_muscle_e_sol`, `tibialis_posterior_muscle_o_sag`). Betik, kemiğinden 3 mm'den uzak duran altı alan için (iki yanda) uyarı verdi:

| Alan | Kemik (kaynaktaki üst nesne) | Uzaklık (ortanca, mm) | Durum |
|---|---|---|---|
| `abductor_pollicis_longus_o` | Radius | 3,6 | alan radius, ulna ve aradaki membrana interossea üzerindedir; alındı |
| `diaphragm_o` | 10. kaburganın kıkırdağı | 75,6 | alan kaburga kenarı boyunca 7-10. kaburga kıkırdaklarının iç yüzündedir, üst nesne yalnız biridir; alındı |
| `extensor_hallucis_longus_o` | Fibula | 4,1 | alan fibula'nın yanında membrana interossea üzerindedir; alındı |
| `external_abdominal_oblique_muscle_o5` | Os coxae | 17,0 | alanın çoğu kemik yüzeyinden uzaktadır; türü onay bekliyor (açık karar 45) |
| `internal_abdominal_oblique_muscle_o1` | 10. kaburganın kıkırdağı | 6,3 | alan 8-10. kaburga kıkırdaklarının üzerindedir; türü onay bekliyor (açık karar 45) |
| `tibialis_posterior_muscle_o` | Tibia | 8,2 | alan tibia, fibula ve aradaki membrana interossea üzerindedir; alındı |

Durum sütunu 7 Aralık 2026'da ölçüldü: alanın her köşesinin en yakın kemik yüzeyi (iskelet modeli) ve zar yüzeyi (eklem modeli) ham dışa aktarımlardan bulundu, 2 mm içindeki köşeler sayıldı. Birden çok kemiğe yayılan alanlar, bağlı oldukları tek kemiğin (kaynaktaki üst nesne) kartında listelenir (`belgeler/KARARLAR.md`, 155).

Kemik işaretleri 7 Aralık 2026'da aynı kaynak dosyadan, kendi betiğiyle (`veri-hatti/isaret-aktar.py`) döküldü (`belgeler/VERI-HATTI.md`, "Kemik işaretleri"; `belgeler/KARARLAR.md`, 163-166).
- **Kaynak.** İskelet koleksiyonunda ("1:" ile başlayan) 974 etiket vardır:
  - 568'i sağdaki ya da tek yapının (`.t`);
  - 343'ü soldakinin (`.s`); hepsi başlangıç noktasında durur;
  - 63'ü grup başlığının (`.g`).
- **Eşleme tablosu.** `veri-hatti/esleme/isaret-esleme.csv` 1.217 satırdır:
  - 283 etiket alındı. 250'sinin noktası çizginin işaret eden ucundan, 33'ününki etiketin ucundan bulundu; uzaklıkların ortancası 0 mm, en büyüğü 4,9 mm'dir.
  - Çift kemiklerdeki 243 işaretin sol noktası aynayla eklendi.
  - 691 etiket gerekçesiyle dışarıda kaldı. Gerekçeler: 343'ü sol etiket; 265'inin konumu belirsiz (çizginin ucu da etiket de kemik yüzeyine 5 mm'den uzak); 63'ü grup başlığının etiketi; 18'i yapının kendi etiketi; 2'sinin üst nesnesinin kaydı yok.
- **Konumu belirsiz etiketler.** En çok şu kemiklerdedir: os sphenoideum 36, os frontale 23, os occipitale 21, vertebra L3 17, talus 16, os parietale 15, mandibula 13, atlas 11, 6. kaburga 11, clavicula 10.

## Yayınlanan çıktılar

| Dosya | Boyut (bayt) | sha256 |
|---|---|---|
| `site/modeller/iskelet-hafif.glb` | 1.040.548 | `39e4c2e058266bb6daea58f3df0bac5c92622c743a682517c99de74f19d6d155` |
| `site/modeller/iskelet-ayrintili.glb` | 1.848.904 | `4e251ce96da812b2360562b70e9be61ce5ef95de3036d160a69e4a2f05e3f8d0` |
| `site/modeller/eklem-hafif.glb` | 638.756 | `791ed47bd68545b2836c780d4d5e9b756063424b61028093e9be032adaa34cb4` |
| `site/modeller/eklem-ayrintili.glb` | 1.024.164 | `8c3fe5350b37f63820e46becf9c3d3d2c1274d85b29cfffacf7284a5911e6671` |
| `site/modeller/kas-hafif.glb` | 2.231.444 | `8e44b09f85cf0c80ad7b60ee319a0f1f498ad3f89133d661c38d712b7d85a842` |
| `site/modeller/kas-ayrintili.glb` | 5.834.832 | `886429467fe94fe75b30257bb9376eee91c91b4f47745c2e2dd03abe18a4bb74` |
| `site/modeller/dolasim-hafif.glb` | 904.824 | `132d68a241d549a7cebbe1a95e5af99b87514ad499fb80dcf577319b7e4a0d29` |
| `site/modeller/dolasim-ayrintili.glb` | 2.175.264 | `3b19a16288682d1564dad0806409e6ffd7d746562638cedefcc46080a2994fa4` |
| `site/modeller/lenf-hafif.glb` | 301.212 | `a6a834186c25ef2c63144f9eeee33438118f08eaf5f199316a131439ef2c0bd0` |
| `site/modeller/lenf-ayrintili.glb` | 482.536 | `7aa8cc51cd514d2e52750d4d68b0fba4103c4477a7c6599d7ffccdbb2f80c373` |
| `site/modeller/sinir-hafif.glb` | 621.860 | `e0091773bc6ec285055def93996bc5902d0d7b86b523f9990181d7b3f5c03db9` |
| `site/modeller/sinir-ayrintili.glb` | 1.418.000 | `94c8dfab7a04e27be64124b51cfbe8af6107ed41eee043b0375e517b7796680c` |
| `site/modeller/beyin-hafif.glb` | 638.480 | `58a8bbd3923cc102f7aaf8ad612242daa1aa75ebf2e5957c52a07c79863aaebf` |
| `site/modeller/beyin-ayrintili.glb` | 2.021.576 | `d2101f0d94323fb4e4938ac16b78c0ebca439d9b315e9a3d4825c7a70414a4bb` |
| `site/modeller/solunum-hafif.glb` | 291.956 | `359da461dff247b6e2343065719044a1fd1a7b4e90c7e3e60336601f1e8b5364` |
| `site/modeller/solunum-ayrintili.glb` | 506.492 | `1c098e5894d67ee24be342446eead679f5ae9ece2d5a828667b3aed3dce6620d` |
| `site/modeller/sindirim-hafif.glb` | 365.848 | `2519d16e5fa2594ec9f8c8514dcf9a8e9e7d37018122daa92ecdc3194874a206` |
| `site/modeller/sindirim-ayrintili.glb` | 649.364 | `c8c7df2d4e84e1d68b50325b54288c1369446a86e5a3eb12fe840e7c876d27ca` |
| `site/modeller/urogenital-hafif.glb` | 47.008 | `0bec0f612816cf979b2bdeef2cfd429373ace0ee76138d8708399bfcc59a9a88` |
| `site/modeller/urogenital-ayrintili.glb` | 69.340 | `3595a84b3e5772a25b53d262de4e51cf216dad450e8167ce73f4db55107792ff` |
| `site/modeller/bobrek-nc-hafif.glb` | 33.456 | `6ad2aa0c1a0c112adb405b7efa8d99c0585b64d52f5e5809e3b8149b7d385c7f` |
| `site/modeller/bobrek-nc-ayrintili.glb` | 50.864 | `a78a8f3551f02107335fcdb93afd4acf562fdb1739ff16aa3fb225cc8d57d373` |
| `site/modeller/endokrin-hafif.glb` | 41.912 | `e024084cea42ee21c76b8e563ba53b105736f6a2a4605ab1b8ba5a3eb9c93436` |
| `site/modeller/endokrin-ayrintili.glb` | 63.728 | `c957068c2d8050ed33ccf3683c0cb878ad268052d78889c52873c53dc00f7a7c` |
| `site/modeller/duyu-hafif.glb` | 159.728 | `eec60d1fe1537ef8295c381ab86163c7edc34823ee0e0fddab102851d3746c98` |
| `site/modeller/duyu-ayrintili.glb` | 281.672 | `b141254503951ee65e0ae9e3ad9db329174eff0fe012bc94226bf6e1f99da56d` |
| `site/modeller/yapisma-hafif.glb` | 519.124 | `bbc6ae078771973571c0763679f986d7d90c419fd197256e69945f3430a01f7a` |
| `site/modeller/yapisma-ayrintili.glb` | 519.124 | `bbc6ae078771973571c0763679f986d7d90c419fd197256e69945f3430a01f7a` |
| `site/modeller/sindirim-bp3d-hafif.glb` | 24.144 | `caef8a6c559e422cb0751ee7484500a6ad56c36df1182d844673c5b5274170bd` |
| `site/modeller/sindirim-bp3d-ayrintili.glb` | 42.464 | `c40aa00b3a77db7c3a0f5da37d69dcd1907d9f91f9e204c964a31e4dd65a1703` |
| `site/modeller/duyu-bp3d-hafif.glb` | 90.644 | `d516d07cf8d0f11ceef6db2ab2a7c7dd52598a3b87e68eb2c29513aecd0bcdf9` |
| `site/modeller/duyu-bp3d-ayrintili.glb` | 105.492 | `85cc9307fbc24072026999a3785c679132b3e67201f8244b10a06aa6b028e369` |
| `site/modeller/genital-hra-hafif.glb` | 60.920 | `baa2cff7ec669b75f0b7fffb7daf86cd9da6b263cdae2d66775e697f4ac711d8` |
| `site/modeller/genital-hra-ayrintili.glb` | 111.584 | `535442a2d1592e9f11210f488bdbb3e49753e16b48471ce09a738e75c904a7fa` |
| `site/modeller/kulak-iemap-hafif.glb` | 110.220 | `4a5a4029b443372b9a9ad77c7e7e07f110a322df8b122d63664f7ba3dd8b2b89` |
| `site/modeller/kulak-iemap-ayrintili.glb` | 260.500 | `2390f11ff6bfcecc79806f081f4ec144c93ec6372be250910f66986aab65cbf2` |
| `site/veri/yapisma.json` | 94.924 | `a0ac3a0d1975b554a06c5e89929aeebdcc416ce7eabec906495c3caa74ac348b` |
| `site/veri/isaretler.json` | 92.895 | `548fc1bc908b795b5d9f9052a6f705ef641eaecc608231d3221df1084ea17623` |
| `site/veri/kartlar.json` | 103.863 | `67048b22736df4e7564bc8d7ce98fdb407b3c9b61b5f9ed235b2574ed03837f6` |

`bobrek-nc` ile başlayan dosyalar ticari olmayan lisanslı parçaları taşır (`LISANSLAR.md`, 2. ve 3. bölüm). Adı `-bp3d`, `-hra` ve `-iemap` ile biten dosyalar ek kaynaklardandır (CC BY 4.0; aşağıda "Ek kaynaklar"). Önceki `ic-kulak-nc` dosyaları 7 Aralık 2026'da kaldırıldı (`belgeler/KARARLAR.md`, 175).

Kart dosyasının kas kartları simülatör dosyalarından üretilir (`veri-hatti/kas-kartlari.mjs`); dosyada elle yazılan kart da durabileceği için özeti yalnız bu üretimin anındaki hâlini gösterir.

Model boyutları `site/js/ayar.js` içindeki `modelBoyutu` ile aynı olmalıdır; `npm run dogrula` denetler.

Yapışma modelinin iki düzeyi aynı dosyadır: alan ağları sadeleştirilmedi (yarıya indirmek dosyayı yalnız 519 KB'tan 455 KB'a düşürüyordu ve alanların kenarını bozuyordu). Sayfa düzey değişince alanları yeniden indirmez; `npm run dogrula` iki dosyanın aynı olduğunu denetler (`belgeler/KARARLAR.md`, 154).

## Terimler

Latince ve İngilizce adlar FIPAT'ın TA2 belgesinden satır satır okunarak `veri-hatti/terimler/ta2-fipat.csv` tablosuna yazıldı (`belgeler/VERI-HATTI.md`, terim hattı): iskelet, eklem ve kas terimleri ile gırtlak ve burun kıkırdaklarının ve gırtlağın eklem, bağ ve zarlarının terimleri Part 2'den, solunum, sindirim ve ürogenital sistemin ve periton yapılarının terimleri ile Tonsilla palatina (2853) Part 3'ten (ikisi de sürüm 2.07); dolaşım, lenf ve endokrin bez terimleri Part 4'ten, sinir sistemi ve duyu organı terimleri Part 5'ten (ikisi de sürüm 2.06, aşağıdaki Errata düzeltmeleriyle). Tablonun `bolum` sütunu satırın okunduğu bölümü verir. Aşağıdaki sistemlerin yapı tablolarındaki her TA2 kimliği bu tabloda bulunur; ikisi dışında hepsi Z-Anatomy'nin tablosunda (`ta2-zanatomy.csv`) da vardır. Arteria media cerebri'yi (4509) Z-Anatomy'nin tablosu yalnız bölümleriyle, yıldızlı kimliklerle verir (4509*1-4509*3: M1, M2, M3); yıldızlı kimlikler alınmadı. Stoma (2774) Z-Anatomy'nin tablosunda yoktur; tablo ağzı (Mouth, Stoma) yalnız genel anatomi bölümündeki kimlikle (119) verir (`belgeler/KARARLAR.md`, 130. karar). Bu iki terimin adı yalnız FIPAT tablosundan gelir.

| Sistem | Yapı kaydı | TA2 terimi | Z-Anatomy yazımından farklı (`ta2-duzeltme.csv`) | Belgenin dizgi hatası (`ta2-dizgi.csv`) |
|---|---|---|---|---|
| iskelet | 175 | 87 | 4 terimde 7 satır (parantez 6, yazım 1) | yok |
| eklem | 252 | 229 | 6 terimde 8 satır (yazım 8) | 1 satır |
| kas | 448 | 448 | 29 terimde 32 satır (yazım 26, eş anlamlı 4, parantez 2) | 7 satır |
| dolasim | 422 | 422 | 44 terimde 45 satır (yazım 37, eş anlamlı 6, parantez 2) | 2 satır |
| lenf | 148 | 148 | 26 terimde 27 satır (yazım 26, eş anlamlı 1) | 2 satır |
| sinir (sinir ve beyin modelleri) | 350 | 350 | 18 terimde 30 satır (parantez 24, yazım 6) | 1 satır |
| solunum | 65 | 65 | 23 terimde 44 satır (parantez 33, yazım 11) | yok |
| sindirim | 58 | 58 | 9 terimde 17 satır (parantez 16, yazım 1) | yok |
| urogenital (urogenital, bobrek-nc ve genital-hra modelleri) | 25 | 25 | yok | yok |
| endokrin | 10 | 10 | yok | yok |
| duyu (duyu, duyu-bp3d ve kulak-iemap modelleri) | 44 | 44 | yok | yok |

**Eksik yapıların terimleri** (7 Aralık 2026): 38 terim (Part 2'den 4, Part 3'ten 8, Part 5'ten 26) iki bağımsız okumayla geçirildi; iki okuma 40 satırın hepsinde aynıydı (okumalar `ham/ta2/okuma/eksik-p2`, `eksik-p3`, `eksik-p5`). Part 5 için Errata 2.07 (PDF sayfaları 22-25) tarandı; bu kimliklerin hiçbiri düzeltilmemiş.

**Okumalar.** Eklemlerde 229, dolaşımda 422 terimin her satırı iki bağımsız okumayla geçirildi; iki okuma her terimde aynıydı. Lenfte 148 terimin 147'si iki okumayla geçirildi (146'sı Part 4'ten, 2853 Part 3'ten) ve iki okuma her terimde aynıydı. Kalan başlık satırı 5150 (Organa lymphoidea primaria) sonradan gerekti ve tek okuyucuyla görüntüden okundu (okuma klasöründeki `ek.csv`; `belgeler/VERI-HATTI.md`, terim hattı 3. adım). Part 4 okumasında 5151 (Medullae rubrae ossium) da okundu; hiçbir kayda bağlı değildir. Sinir sisteminde 350 terimin her satırı Part 5'ten iki bağımsız okumayla geçirildi; iki okuma yalnız 5491'deki kesme işaretinde ayrıştı ve görüntüye bakılarak belgedeki kıvrık biçimle (’) karara bağlandı (`belgeler/KARARLAR.md`, 121. karar). İç organlarda ve duyu organlarında 183 terimin her satırı iki bağımsız okumayla geçirildi (Part 2'den 20, Part 3'ten 124, Part 4'ten 10, Part 5'ten 29); iki okuma her terimde aynıydı. Stoma (2774, Part 3) ve Corpus ciliare (6765, Part 5) sonradan gerekti ve tek okuyucuyla görüntüden okundu (okuma klasörlerindeki `ek.csv`). Okunan terimlerden altısı hiçbir yapı kaydına bağlı değildir (aşağıda). Okuma dosyaları `ham/ta2/okuma/ic-organ/` altındadır (`belgeler/KARARLAR.md`, 140. karar).

**Errata 2.07 düzeltmeleri.** Errata belgesi sürüm sürüm bölümlere ayrılmıştır; her bölüm Part I-V başlıklarıyla düzeltmeleri sayar. 2.07 düzeltmeleri son bölümdedir (PDF s. 13-25: Part II s. 13, Part III s. 16, Part IV s. 17, Part V s. 22). Önceki bölümlerdeki (PDF s. 2-12) düzeltmeler 2.06 kopyalarında zaten basılıdır: dolaşım, lenf ve sinir sistemi terimlerinden bu bölümlerde geçenler (4044, 4147, 4366, 4369, 4461, 4463, 5149, 5207, 5338, 5475, 5476, 6114, 6578) tabloyla karşılaştırıldı ve hepsi düzeltilmiş biçimleriyle uyuştu. Part 4 ve 5'in elimizdeki kopyaları 2.06 sürümü olduğu için, okunan terimlerden Errata belgesinin 2.07 sürümünde düzelttikleri, okuma klasöründeki `karar.csv` dosyasına Errata'nın sayfasıyla yazıldı ve `ta2-fipat.csv` tablosuna düzeltilmiş biçimleriyle geçti. Okuma klasörü depoya girmediği için liste burada tutulur:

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

Part 4 ve 5'ten okunan endokrin bez ve duyu organı terimlerinin hiçbiri Errata'nın 2.07 bölümünde düzeltilmemiştir; bu terimler için tabloya satır eklenmedi.

FIPAT tablosunda hiçbir yapı kaydına bağlı olmayan satırlar da vardır: Systema skeletale, Musculi gibi başlıklar; modele alınmayan yapılar (lenfte Medullae rubrae ossium, 5151; duyu organlarında kaynakta boş başlık olan Organum olfactorium, 6730, ve nesnesi dışarıda kalan Corpus ciliare, 6765) ve Part 3'ün solunum bölümünde iskelet ya da eklem bölümüne gönderen dört başlık (3136, 3187, 3188, 3199; `belgeler/KARARLAR.md`, 129. karar).
