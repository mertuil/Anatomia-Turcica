# Lisanslar ve atıflar

Anatomia Turcica, lisansları farklı parçalardan oluşan bir derlemedir. Platformun kendi içeriği korunur, kodu CC BY-SA 4.0 ile paylaşılır; üçüncü taraf kaynaklardan türetilen dosyalar o kaynakların lisansını taşır. Bu dosya her parçanın lisansını ve istenen atfı tutar. Depoya yeni bir kaynak girmeden önce buraya yazılır.

**Durum (6 Aralık 2026):** Depoya giren üçüncü taraf kaynakları: Z-Anatomy'den türetilen iskelet modeli (3. bölüm); Z-Anatomy'nin TA2 tablosundan türetilen yapı dosyası, yapı tablosu, terim tabloları ve eşleme tablosu ile TA2'den okunarak geçirilen terim tablosu (4. bölüm); three.js (5. bölüm). İndirilen sürümler ve dosya özetleri `veri-hatti/KAYNAK-SURUM.md` dosyasındadır. Öbür satırlar planlanan kaynaklar içindir; her biri kullanıldığı anda "Değişiklikler" notuyla güncellenir.

## 1. Kendi içeriğimiz ve kodumuz

© 2026 Mert Ocak.

**İçerik: tüm hakları saklıdır.** Kart metinleri, Türkçe adlar, quiz içeriği, görseller, içerik veri dosyaları ve belgeler yazılı izin olmadan çoğaltılamaz, yeniden yayımlanamaz; başka bir uygulamada, kitapta, soru bankasında ya da yapay zekâ eğitim verisinde kullanılamaz. Platform kişisel çalışma için ücretsiz kullanılabilir.

**Kod: CC BY-SA 4.0.** Sayfanın kodu (HTML, CSS, JavaScript ve içindeki arayüz metinleri), veri şemaları, sınamalar ve veri hattı betikleri [Creative Commons Atıf-AynıLisanslaPaylaş 4.0 Uluslararası](https://creativecommons.org/licenses/by-sa/4.0/) lisansıyla paylaşılır. Kaynak gösterilerek kullanılabilir ve değiştirilebilir; değiştirilmiş hâli aynı lisansla paylaşılır. İstenen atıf: "Anatomia Turcica, Mert Ocak, CC BY-SA 4.0" ve bu depoya bağlantı. Kodun lisansı içeriği kapsamaz; korumalı içerik kod dosyalarına yazılmaz, veri dosyalarında durur.

Bu bölüm, aşağıda lisansı ayrıca belirtilen üçüncü taraf kaynaklı dosyaları kapsamaz.

## 2. Hangi dosya hangi lisansla

Lisans sınırı dosya sınırıdır: CC BY-SA lisanslı veri ya da kod ile korumalı içeriğimiz aynı dosyada karıştırılmaz.

| Dosyalar | Lisans |
|---|---|
| `site/modeller/`: Z-Anatomy'den türetilen modeller ve bunlardan üretilen görüntüler | CC BY-SA 4.0 |
| `site/veri/yapilar.json`: yapıların temel bilgisi (kimlik, TA2 kimliği, tür, sistem, bölge, taraf, model eşlemesi) ile Latince ve İngilizce TA2 adları; Z-Anatomy'nin TA2 tablosundan türetilir | CC BY-SA 4.0 |
| `veri-hatti/` altında, Z-Anatomy'nin modelinden ve TA2 tablosundan türetilen tablolar: eşleme tabloları (`veri-hatti/esleme/`), yapı tabloları (`veri-hatti/yapilar/`), `veri-hatti/terimler/ta2-zanatomy.csv` ve `veri-hatti/terimler/ta2-duzeltme.csv` | CC BY-SA 4.0 |
| `veri-hatti/terimler/ta2-fipat.csv`: FIPAT'ın TA2 belgesinden okunarak geçirilen terimler | Tek tek terimler kamu malıdır; atıf 4. bölümdedir |
| `site/kitaplik/`: three.js | MIT |
| Kodumuz: `site/index.html`, `site/css/`, `site/js/`, `sema/`, `sinama/`, `tipler/`, `veri-hatti/` içindeki betikler, `package.json` ve yapılandırma dosyaları | CC BY-SA 4.0 (1. bölüm) |
| İçeriğimiz: `site/veri/adlar.json` (Türkçe adlar, kalıpla kurulmuş adlar), `site/veri/kartlar.json` (kart metinleri), quiz içeriği, `site/gorsel/`, `belgeler/` ve kökteki belgeler | © Tüm hakları saklıdır |

## 3. 3B modeller

- **Z-Anatomy**: Gauthier Kervyn ve ark. Kaynak depolar: [The-blend](https://github.com/Z-Anatomy/The-blend) (Blender şablonu) ve [Models-of-human-anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy). Lisans: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). İstenen atıf: "Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0".
- **BodyParts3D**: © The Database Center for Life Science. Z-Anatomy modelleri BodyParts3D'den türetilmiştir. Z-Anatomy'nin istediği atıf: "BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan". Not: DBCLS, veri tabanının kendi lisansını 27 Şubat 2025'te [CC BY 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) olarak güncellemiştir.

**Yükümlülük:** Bu modellerden türetilen her dosya (seçilmiş, sadeleştirilmiş, sıkıştırılmış ya da yeniden adlandırılmış ağlar ile bunlardan üretilen kesit ve etiket görüntüleri) CC BY-SA 4.0 ile paylaşılır ve yukarıdaki atıflar korunur. Yapılan değişiklikler bu dosyada belirtilir.

**Kullanılan sürüm:** `Models-of-human-anatomy` deposundaki `Z-Anatomy.zip` (Blender şablonu), işleme `d999282f4d96cc2a478b985a2ce0689c022ac9da` (5 Aralık 2026). İndirme tarihi 6 Aralık 2026.

**Değişiklikler (iskelet modeli, `site/modeller/iskelet-hafif.glb` ve `iskelet-ayrintili.glb`):**

- Kemikler, kaburga kıkırdakları ve dişler seçildi (eşleme tablosundaki 160 satırın 147'si); gırtlak ve burun kıkırdakları ile sinüs ve etmoid hücre hacimleri alınmadı. Seçim tablosu: `veri-hatti/esleme/iskelet-esleme.csv`.
- Nesneler yeniden adlandırıldı: her yapıya Latince temelli bir kimlik verildi, sağ ve sol `_sag` ve `_sol` ekleriyle ayrıldı.
- Kaynaktaki değiştiriciler (yüzey yumuşatma, ayna, mantıksal kesme) ağlara uygulandı; nesne dönüşümleri ağın içine işlendi.
- Malzemeler kaldırıldı; doku türü (kemik, kıkırdak, diş tacı, diş kökü) köşe rengi olarak yazıldı.
- Sağ ve sol eş ağlar tek ağ olarak saklandı; sol taraf aynalanarak çizilir.
- Ağlar gltfpack ile sıkıştırıldı (meshopt, 16 bit konum). Hafif modelde üçgen sayısı ayrıca yaklaşık yarıya indirildi.
- Etiketler, yazı nesneleri, eğriler ve öbür sistemler bu dosyalarda yoktur.

Bu sürümde aşağıdaki tabloda sayılan, başka kaynaklardan uyarlanmış parçaların hiçbiri kullanılmadı.

Z-Anatomy'nin başka kaynaklardan uyarladığı parçalar vardır. Bunlar kullanılmadan önce tek tek denetlenir:

| Parça | Kaynak | Lisans | Not |
|---|---|---|---|
| Beyin korteksi ("Brainder") | "Brain for Blender", Anderson M. Winkler ([brainder.org](https://brainder.org/brain-for-blender)) | CC BY-SA 3.0 | Z-Anatomy belgelerinde lisans yazmaz; ad ve korteks nesnelerinin Destrieux adları bu kaynağı gösterir. Uyarlamaları CC BY-SA 4.0 ile paylaşılabilir. Atıf: "Brain for Blender, Anderson M. Winkler, brainder.org, CC BY-SA 3.0" |
| Beyaz cevher ("White matter") | Z-Anatomy'ye göre University of Washington; kaynağı bulunamadı | Belirtilmemiş | Sahibinin kararıyla alınır (`belgeler/KARARLAR.md`, 52 ve 55. kararlar); ayrı dosyada tutulur, bir itirazda çıkarılır ya da değiştirilir |
| Kraniyal sinirler ve foramenler | University of Dundee, CAHID | CC BY 4.0 | |
| İç kulak | University of Dundee School of Medicine | CC BY-NC-SA 4.0 | Yalnız ticari olmayan kullanım |
| Böbrek | Lissie Cowley | CC BY-NC 4.0 | Yalnız ticari olmayan kullanım |

Z-Anatomy'deki yapı tanımları Wikipedia'dan (CC BY-SA 3.0) alınmıştır. Bu tanımlar kullanılmaz; kart metinleri özgün yazılır.

**Z-Anatomy'nin lisans belgesi.** Z-Anatomy'nin güncel lisans belgesi ("Z-LICENSE"; bağlantısı proje deposundaki sorun kayıtlarında verilir) BodyParts3D için CC BY 4.0 yazar. Aynı belge, modeli okumak için yapılan bir uygulamanın değiştirilmiş modelle birlikte kodunu da paylaşmasını ister. Bunun bu depodaki karşılığı açık karardır (`belgeler/KARARLAR.md`, açık karar 18).

## 4. Terimler

- **Terminologia Anatomica, 2. baskı (TA2)**: FIPAT. Latince ve İngilizce adların yazımında esas alınan belgedir. Yayının bütünü CC BY-ND 4.0 lisanslıdır; tek tek terimler kamu malıdır. Atıf: FIPAT. Terminologia Anatomica. 2nd ed. FIPAT.library.dal.ca. Federative International Programme for Anatomical Terminology, 2019.
- **Z-Anatomy TA2 tablosu** (`TA2.csv`): CC BY-SA 4.0. Latince ve İngilizce adlar ile TA2 kimlikleri bu tablodan alınır (`belgeler/KARARLAR.md`, 36. karar). Her ad yayına girmeden önce FIPAT'ın belgesiyle karşılaştırılır; iki kaynak ayrıştığında FIPAT'taki yazım geçerlidir (46. karar). Bu tablodan türetilen dosyalar CC BY-SA 4.0 ile paylaşılır ve korumalı içeriğimizle aynı dosyada bulunmaz.

**Depodaki durum:**

- `veri-hatti/yapilar/iskelet.csv` ve `veri-hatti/esleme/iskelet-esleme.csv`: Yapı tablosu ile Z-Anatomy nesne adlarını yapı kimliklerine bağlayan eşleme tablosu. Z-Anatomy'nin nesne adlarından ve tablosundaki TA2 kimliklerinden türetildikleri için CC BY-SA 4.0 ile paylaşılır.
- `veri-hatti/terimler/ta2-zanatomy.csv`: Yapı tablolarında geçen TA2 kimliklerinin Z-Anatomy tablosundaki Latince ve İngilizce adları, yazımı değiştirilmeden (iskelet için 87 terim). CC BY-SA 4.0.
- `veri-hatti/terimler/ta2-fipat.csv`: FIPAT'ın belgesinden okunan satırlar (iskelet için 114 satır: kimlik, Latince terim, Latince eş anlamlı, İngilizce karşılık, farklıysa ABD yazımı, İngilizce eş anlamlı, sayfa). FIPAT'ın PDF'leri kopyalamaya karşı korumalı olduğu için terimler belgeden okunarak elle yazıldı; koruma kaldırılmadı. Kaynak: TA2 Part 2 (Chapter 2: Bones), `fipat.library.dal.ca` üzerinden indirilen belge.
- `veri-hatti/terimler/ta2-duzeltme.csv`: İki kaynak arasındaki farklar (iskelet için 87 ortak terimde 7 fark). Z-Anatomy'nin yazımını içerdiği için CC BY-SA 4.0 ile paylaşılır.
- `site/veri/yapilar.json`: Yapı tablolarından ve terim tablolarından üretilir. FIPAT belgesiyle karşılaştırılmış adlar FIPAT'taki yazımla yer alır; henüz karşılaştırılmamış adlar Z-Anatomy'nin tablosundaki yazımla durur ve yayın kopyasına girmez. CC BY-SA 4.0; dosyanın içinde Z-Anatomy'ye atıf yazar.
- `site/veri/adlar.json`: Türkçe adlar ile TA2'de tekil terimi olmayan yapıların TA2'deki kalıba göre kurulmuş Latince ve İngilizce adları. Kendi içeriğimizdir.
- TA2 belgesinin lisans notu ayrıca şunu söyler: çeviri yayımlama yetkisi IFAA üyesi derneklere verilmiştir; türev sayılabilecek çalışmaların yazarları FIPAT başkanına yazıp izin ister. Bunun bu proje için gerekip gerekmediği açık karardır (`belgeler/KARARLAR.md`, açık kararlar 13).

## 5. Yazılım ve yazı tipleri

- **three.js 0.187.0**: MIT, Copyright © 2010-2026 three.js authors. Depoda `site/kitaplik/three/` altında, lisans metniyle (`LICENSE`) birlikte tutulur. Alınan dosyalar: `build/three.module.js`, `build/three.core.js`, `examples/jsm/controls/OrbitControls.js`, `examples/jsm/loaders/GLTFLoader.js`, `examples/jsm/utils/BufferGeometryUtils.js`, `examples/jsm/utils/SkeletonUtils.js`, `examples/jsm/libs/meshopt_decoder.module.js`. Dosyalar değiştirilmedi; kaynak paket ve özeti `site/kitaplik/three/SURUM.txt` içindedir.
- **meshoptimizer** (`meshopt_decoder.module.js`, three.js paketiyle gelir): MIT, Copyright (C) 2016-2026, by Arseny Kapoulkine.
- **Geliştirme araçları (depoya ve yayına girmez):** gltfpack 1.3.0 (MIT, Arseny Kapoulkine; model sıkıştırma), TypeScript 6.0.3 (Apache-2.0, Microsoft; tip denetimi) ve `@types/node` 22.20.7 (MIT, DefinitelyTyped; Node.js tip tanımları) `package.json` ile kurulur. Blender 4.4.0 (GPL): model hattı sahibinin bilgisayarındaki kurulu Blender ile çalışır.
- **Yazı tipleri**: Depoda tutulur; SIL Open Font License 1.1 lisanslı aileler seçilir ve lisans metinleri yanlarına konur. Şu an depoda yazı tipi dosyası yoktur; sayfa cihazın kendi yazı tiplerini kullanır.

## 6. İleride eklenecek kaynaklar

Görüntüleme veri setleri (BT, MR, gerçek kesitler) ve başka modeller eklenmeden önce şunlar buraya yazılır: kaynak, lisans, yeniden dağıtıma izin verip vermediği, istenen atıf ve yapılan değişiklikler. Yeniden dağıtıma izin vermeyen veri depoya alınmaz.
