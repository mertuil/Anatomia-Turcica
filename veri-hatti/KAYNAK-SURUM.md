# Kaynak sürümleri

Veri hattının girdileri ve çıktıları. Ham dosyalar depoya girmez (`ham/`); burada hangi sürümün kullanıldığı ve dosyaların özetleri (sha256) tutulur ki hat aynı girdilerle yeniden kurulabilsin. Bir kaynak yeniden indirilince ya da çıktılar yeniden üretilince bu dosya güncellenir.

Son güncelleme: 6 Aralık 2026.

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

İskelet terimleri için yalnız Part 2 kullanıldı.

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
| `ham/z-anatomy/disa-aktarim/iskelet.glb` | 9.572.632 | `b8a66fd9c68c1fdbb4e3b6402db9768debad964f757d18bb1c8abefbf940a9b3` |

Dışa aktarım raporu: 147 yapı, 258 ağ, 678.359 üçgen (paylaşılan ağlar bir kez sayılınca 413.461); 110 çift tek ağdan aynalanır.

## Yayınlanan çıktılar

| Dosya | Boyut (bayt) | sha256 |
|---|---|---|
| `site/modeller/iskelet-hafif.glb` | 1.040.548 | `39e4c2e058266bb6daea58f3df0bac5c92622c743a682517c99de74f19d6d155` |
| `site/modeller/iskelet-ayrintili.glb` | 1.848.904 | `4e251ce96da812b2360562b70e9be61ce5ef95de3036d160a69e4a2f05e3f8d0` |

Model boyutları `site/js/ayar.js` içindeki `modelBoyutu` ile aynı olmalıdır; `npm run dogrula` denetler.
