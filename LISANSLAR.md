# Lisanslar ve atıflar

Anatomia Turcica, lisansları farklı parçalardan oluşan bir derlemedir. Platformun kendi içeriği korunur; üçüncü taraf kaynaklardan türetilen dosyalar o kaynakların lisansını taşır. Bu dosya her parçanın lisansını ve istenen atfı tutar. Depoya yeni bir kaynak girmeden önce buraya yazılır.

**Durum (6 Aralık 2026):** Depoda henüz üçüncü taraf verisi yoktur. 3., 4. ve 5. bölümler planlanan kaynaklar içindir; her biri kullanıldığı anda "Değişiklikler" notuyla güncellenir.

## 1. Kendi içeriğimiz

© 2026 Mert Ocak. Tüm hakları saklıdır.

Kart metinleri, Türkçe adlar, quiz içeriği, arayüz metinleri, görseller, veri dosyaları, belgeler ve sayfanın kodu yazılı izin olmadan çoğaltılamaz, yeniden yayımlanamaz; başka bir uygulamada, kitapta, soru bankasında ya da yapay zekâ eğitim verisinde kullanılamaz. Platform kişisel çalışma için ücretsiz kullanılabilir.

Bu koruma, aşağıda lisansı ayrıca belirtilen üçüncü taraf kaynaklı dosyaları kapsamaz.

## 2. Hangi dosya hangi lisansla

Lisans sınırı dosya sınırıdır: CC BY-SA kaynaklı veri ile kendi içeriğimiz aynı dosyada karıştırılmaz.

| Dosyalar | Lisans |
|---|---|
| `site/modeller/`: Z-Anatomy'den türetilen modeller ve bunlardan üretilen görüntüler | CC BY-SA 4.0 |
| `veri-hatti/` altında, Z-Anatomy'nin TA2 tablosundan türetilen eşleme tabloları | CC BY-SA 4.0 |
| `site/kitaplik/`: three.js | MIT |
| Geri kalan her şey: `site/` içindeki kod, arayüz ve `site/veri/`; `sema/`; `belgeler/`; `veri-hatti/` içindeki betikler | © Tüm hakları saklıdır |

## 3. 3B modeller

- **Z-Anatomy**: Gauthier Kervyn ve ark. Kaynak depolar: [The-blend](https://github.com/Z-Anatomy/The-blend) (Blender şablonu) ve [Models-of-human-anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy). Lisans: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). İstenen atıf: "Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0".
- **BodyParts3D**: © The Database Center for Life Science. Z-Anatomy modelleri BodyParts3D'den türetilmiştir. Z-Anatomy'nin istediği atıf: "BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan". Not: DBCLS, veri tabanının kendi lisansını 27 Şubat 2025'te [CC BY 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) olarak güncellemiştir.

**Yükümlülük:** Bu modellerden türetilen her dosya (seçilmiş, sadeleştirilmiş, sıkıştırılmış ya da yeniden adlandırılmış ağlar ile bunlardan üretilen kesit ve etiket görüntüleri) CC BY-SA 4.0 ile paylaşılır ve yukarıdaki atıflar korunur. Yapılan değişiklikler bu dosyada belirtilir.

Z-Anatomy'nin başka kaynaklardan uyarladığı parçalar vardır. Bunlar kullanılmadan önce tek tek denetlenir:

| Parça | Kaynak | Lisans | Not |
|---|---|---|---|
| Beyin ve beyaz cevher ("Brainder", "White matter") | University of Washington | Z-Anatomy belgelerinde belirtilmemiş | Lisansı doğrulanmadan kullanılmaz |
| Kraniyal sinirler ve foramenler | University of Dundee, CAHID | CC BY 4.0 | |
| İç kulak | University of Dundee School of Medicine | CC BY-NC-SA 4.0 | Yalnız ticari olmayan kullanım |
| Böbrek | Lissie Cowley | CC BY-NC 4.0 | Yalnız ticari olmayan kullanım |

Z-Anatomy'deki yapı tanımları Wikipedia'dan (CC BY-SA 3.0) alınmıştır. Bu tanımlar kullanılmaz; kart metinleri özgün yazılır.

## 4. Terimler

- **Terminologia Anatomica, 2. baskı (TA2)**: FIPAT. Latince ve İngilizce adların kaynağı budur. Yayının bütünü CC BY-ND 4.0 lisanslıdır; tek tek terimler kamu malıdır. Atıf: FIPAT. Terminologia Anatomica. 2nd ed. FIPAT.library.dal.ca. Federative International Programme for Anatomical Terminology, 2019.
- **Z-Anatomy TA2 tablosu** (`TA2.csv`): CC BY-SA 4.0. Yalnız model nesnelerini TA2 kimliklerine eşlemek ve FIPAT tablosuyla karşılaştırma yapmak için kullanılır. Bundan türetilen eşleme tabloları CC BY-SA 4.0 ile paylaşılır ve `site/veri/` içine karıştırılmaz.

## 5. Yazılım ve yazı tipleri

- **three.js**: MIT. Depoda `site/kitaplik/` altında, lisans metniyle birlikte tutulur.
- **Yazı tipleri**: Depoda tutulur; SIL Open Font License 1.1 lisanslı aileler seçilir ve lisans metinleri yanlarına konur.

## 6. İleride eklenecek kaynaklar

Görüntüleme veri setleri (BT, MR, gerçek kesitler) ve başka modeller eklenmeden önce şunlar buraya yazılır: kaynak, lisans, yeniden dağıtıma izin verip vermediği, istenen atıf ve yapılan değişiklikler. Yeniden dağıtıma izin vermeyen veri depoya alınmaz.
