# Eksik yapılar için açık kaynaklar

Bu belge, Z-Anatomy'de bulunmayan ya da ayrı seçilemeyen yapılar için yapılan kaynak araştırmasının sonucudur (`KARARLAR.md`, 162 ve 171; açık karar 38). Araştırma 7 Aralık 2026'da yapıldı.

Hiçbir dosya indirilip depoya alınmadı. Hangi kaynağın alınacağına sahibi karar verir (açık karar 47). Alınacak her kaynağın lisansı ve istenen atıf önce `LISANSLAR.md` dosyasına yazılır (`CLAUDE.md`, 6. kural).

Lisanslar kaynakların kendi lisans sayfalarından ya da lisans dosyalarından okundu. Parça listeleri kaynakların dizinlerinden ve üst veri dosyalarından okundu; ağlar indirilip açılmadı. Yeniden bakılıp doğrulanamayan bilgilerin yanında "doğrulanmadı" yazar.


**Sonuç (7 Aralık 2026).** Sahibinin kararları 172-178, uygulanışı 179-185 (`KARARLAR.md`). Alınanlar: BodyParts3D'den Ileum ve Corona ciliaris; HRA'dan Uterus, Tuba uterina ve Ovarium (ayrı, kapalı başlayan alt katman); IE-Map'ten kemik ve zar labirent (ticari olmayan lisanslı iç kulağın yerine). Rectum için BodyParts3D'ye gerek kalmadı: Z-Anatomy'nin "Sigmoid colon" ağının rektum olduğu görüldü (180). Caecum alınmadı (181; açık karar 50). SPL diz atlası ve lenf damarları modeli alınmadı. Ligamentum patellae, m. articularis genus, m. psoas minor, m. palmaris brevis ve Colon sigmoideum ağsız kayıttır. Aşağıdaki tablo araştırma anındaki durumu gösterir.
## Özet

| Yapı | Kaynak | Lisans | Durum |
|---|---|---|---|
| Ileum | BodyParts3D; HRA (ince bağırsak) | CC BY 4.0 | Bulundu |
| Caecum | HRA (kalın bağırsak); BodyParts3D'de ayrı parça yok | CC BY 4.0 | Bulundu |
| Rectum | BodyParts3D; HRA (kalın bağırsak) | CC BY 4.0 | Bulundu |
| Canalis analis | | | Bulunamadı |
| Uterus, Tuba uterina, Ovarium | HRA (Visible Human kadın bedeni) | CC BY 4.0 | Bulundu; erkek bedene yerleştirilmesi karar ister |
| Vagina ve dış genital organlar | | | Bulunamadı |
| Organum olfactorium | | | Bulunamadı |
| Ductus thoracicus ve lenf gövdeleri | UMCG'nin Sketchfab modeli | CC BY-NC-SA | Önerilmez: ticari olmayan şart ve çizimle yapılmış model |
| Yarım daire sistemi (Ductus semicirculares) | IE-Map | CC BY 4.0 | Bulundu |
| Corpus ciliare | BodyParts3D (Corona ciliaris); HRA (göz) | CC BY 4.0 | Bulundu |
| Ligamentum patellae (açık karar 45 c) | SPL diz atlası | 3D Slicer lisansı, B bölümü | Bulundu; lisansı karar ister |
| M. articularis genus, m. psoas minor (açık kararlar 45 c ve 46 b) | | | Bulunamadı |
| M. palmaris brevis (açık karar 46 b) | AnatomyTOOL'un açık modeli olabilir | CC BY-SA | Doğrulanmadı |

## BodyParts3D

- **Ne.** Japonya'daki Database Center for Life Science'ın (DBCLS) üç boyutlu anatomi veri tabanı. Z-Anatomy'nin modelleri de buradan türetilmiştir. Tek bir erkek bedenine dayanır (TARO adlı Japon erkek modeli).
- **İndirme.** Release 4.0, OBJ biçiminde. İki arşiv var: "is-a" (136 MB) ve "part-of" (62 MB). Adres: https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/
- **Lisans.** CC BY 4.0. Lisans sayfası (https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) "Last updated: 2025/02/27" tarihini taşır.
- **İstenen atıf.** "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International". Makale: Mitsuhashi N. ve ark. BodyParts3D: 3D structure database for anatomical concepts. Nucleic Acids Research, 2009. doi:10.1093/nar/gkn613
- **İşimize yarayanlar.**
  - Ileum: "part-of" listesinde 32 parça (FJ2574-FJ2605).
  - Rectum: FJ2571.
  - Corona ciliaris: sağ FJ1338, sol FJ1287; yalnız "is-a" arşivinde.
  - Caecum ayrı bir parça değildir. Ileum parçalarından FJ2599 ileoçekal bölge olarak geçer; ağına bakılmalı.
  - Böbrekler: sağ FJ3147, sol FJ3145 (açık karar 37'deki karşılaştırma için).
- **Olmayanlar.** Canalis analis, kadın genital organları, iç kulak, lenf damarları, regio olfactoria.
- **Yerleştirme.** Z-Anatomy BodyParts3D'den türetilmiş olsa da iki modelin koordinatları arasındaki dönüşümü yazan bir belge bulunamadı. Parçalar, iki modelde de bulunan kemiklerden (örneğin os coxae ve os sacrum) hesaplanan bir dönüşümle yerine oturtulur. Bir üçüncü tarafın karşılaştırmasına göre Z-Anatomy'nin BodyParts3D'den yeniden örülmüş kemikleri (os frontale, os sphenoidale), ağırlık merkezleri çakıştırılınca ortanca 2 mm içinde örtüşür ("Öbür bulgular" bölümü). Bu, yerleştirmenin yapılabileceğini gösterir.

## HRA (Human Reference Atlas)

- **Ne.** HuBMAP programının insan referans atlası (https://humanatlas.io). Organlar Visible Human projesinin kadın ve erkek bedenlerine dayanır ve o bedenlerde milimetre ölçüsüyle yerleştirilmiştir. Dosyalar GLB biçimindedir.
- **Lisans.** CC BY 4.0. Her organ kaydının kendi DOI'si vardır; atıf bu DOI ile verilir.
- **İşimize yarayanlar.** Bakılan kayıtlar ve DOI'leri (iki yanlı organlarda sol yanın kaydına bakıldı):
  - Uterus (kadın, v1.2; doi:10.48539/HBM627.VTKD.892): fundus, corpus, ön ve arka duvar, alt segment ve tuba uterina'nın karın ağzı ayrı nesnelerdir.
  - Tuba uterina (kadın, sol, v1.2; doi:10.48539/HBM529.KBQT.896): infundibulum, fimbriae, ampulla ve isthmus ayrı nesnelerdir.
  - Ovarium (kadın, sol, v1.3; doi:10.48539/HBM695.KCXS.294).
  - Kalın bağırsak (erkek, v1.3; doi:10.48539/HBM487.ZKSN.693. Kadın, v1.3; doi:10.48539/HBM682.RSXX.965): caecum, appendix vermiformis ve rectum ayrı nesnelerdir; canalis analis yoktur. Kaynağın kendi notuna göre kadın kalın bağırsağı doğrudan görüntülemeye dayanmaz.
  - İnce bağırsak (erkek, v1.2; doi:10.48539/HBM789.XTDK.794. Kadın, v1.2; doi:10.48539/HBM784.FBXB.245): ileum ve ileumun son bölümü ayrı nesnelerdir.
  - Göz (kadın, sol, v1.3; doi:10.48539/HBM525.TRWD.376): corpus ciliare, m. ciliaris, processus ciliares ve Schlemm kanalı ayrı nesnelerdir.
- **Yerleştirme.** Her organ kendi bedenindedir; modelimize elle ya da ortak noktalarla oturtulur. Kadın organlarını erkek bedenimize koymak gerçekte olmayan bir birleşim olur. Nasıl gösterileceği sahibinin kararıdır (açık karar 47 b).

## IE-Map

- **Ne.** 63 sağlıklı kişinin 126 iç kulağının MR görüntülerinden kurulmuş iç kulak atlası ve şablonu. Adres: https://gin.g-node.org/SpaceGinny/IEMap
- **Lisans.** CC BY 4.0 (deponun lisans dosyası).
- **İstenen atıf.** Ahmadi SA, Raiser TM, Rühl RM, Flanagin V, zu Eulenburg P. IE-Map: a novel in-vivo atlas and template of the human inner ear. Scientific Reports 11, 3293 (2021). doi:10.1038/s41598-021-82716-0. Yarım daire sisteminin ağları David ve ark.'nın verisinden alınıp şablona oturtulmuştur (CC BY 4.0); depo bu kaynağı da anar: David R, Stoessel A, Berthoz A, Spoor F, Bennequin D. Assessing morphology and function of the semicircular duct system: introducing new in-situ visualization and software toolbox. Scientific Reports (2016). doi:10.1038/srep32772
- **İçerik.** Deponun `data` klasöründe 27 yüzey ağı (VTK) var. 20'si David ve ark.'nın yarım daire sistemi ağlarıdır: dosya adlarına göre üç kanalcık, ampullalar, crus commune, utriculus ve kupulalar. Öbürleri David'in cochlea ve sacculus ağları ile IE-Map'in kendi MR bölütlemesinden beş ağdır (labirentin tamamı ve cochlea'nın skalaları). Parça adları dosya adlarından okundu; ağlar açılıp bakılmadı.
- **Anatomik not.** David ve ark.'nın ağları zar labirentin Ductus semicirculares'idir, kemik labirentin Canales semicirculares'i değil. Z-Anatomy'deki yarım daire etiketlerinin hangisine karşılık geldiğine eşleme sırasında bakılır.
- **Yerleştirme.** Ağlar IE-Map'in şablon uzayındadır; modelimizde os temporale'nin içine elle oturtulur.
- **Ek kazanç.** Bugünkü iç kulak (Vestibulum, Cochlea) ticari olmayan lisanslıdır (Dundee, CC BY-NC-SA 4.0; `ic-kulak-nc` dosyaları). IE-Map'in labirent ağları onun yerine geçebilir; o zaman iç kulak için ticari olmayan şart kalkar (açık karar 47 d).
- **Öbür iç kulak kaynakları.** OpenEar ve Wimmer ve ark.'nın (2019) verisi de CC BY lisanslıdır; ama dosyaları büyüktür ya da yarım daire kanallarını ayrı ağ olarak vermez (doğrulanmadı).

## SPL diz atlası

- **Ne.** Brigham and Women's Hospital'daki Surgical Planning Laboratory'nin (SPL) bir kişinin diz MR'ından yaptığı atlas; Open Anatomy Project'te yayımlanır. Ligamentum patellae ayrı bir yapı ve ayrı bir ağdır ("patellar ligament").
- **Adres.** https://www.openanatomy.org/atlas-pages/atlas-spl-knee.html; indirme: https://www.openanatomy.org/atlases/nac/knee-2016-09.zip
- **Lisans.** 3D Slicer lisansının B bölümü (https://github.com/Slicer/Slicer/blob/main/License.txt). Bir Creative Commons lisansı değildir. Ücretsiz kullanma, çoğaltma, türev yapma ve dağıtma izni verir; ticari kullanımı da kapsar. Şartları:
  - lisans metninin tamamı, belirli bir giriş cümlesiyle, her kopyada ve kullanıcı belgelerinde yer alır;
  - atıflar ve telif notları korunur;
  - değiştirilmiş sürüm, değiştirildiği belirtilerek işaretlenir;
  - yazılım ve veri araştırma içindir, klinik kullanım önerilmez;
  - Brigham'ın ve katkıcıların adı ürünü tanıtmak için kullanılmaz;
  - kullanan, doğabilecek taleplere karşı Brigham'ı ve katkıcıları korumayı (tazmin) üstlenir.
- **Değerlendirme.** Yeniden dağıtıma izin verir. Lisans sınırı dosya sınırı olduğu için (`CLAUDE.md`, 6. kural) ayrı bir model dosyasında, kendi lisans metniyle durur. Tazmin maddesi sahibine bir yükümlülük getirir. Alınıp alınmayacağı sahibinin kararıdır (açık karar 47 c).
- **Yerleştirme.** Atlas başka bir kişinin dizidir; bağ, modelimizdeki patella ile tuberositas tibiae arasına elle oturtulur.

## Lenf damarları

Ductus thoracicus ve lenf gövdeleri için bulunan tek model UMCG'nin Sketchfab'da paylaştığı modeldir (CC BY-NC-SA). Görüntülemeye değil, bir çizere dayanır (doğrulanmadı). Ticari olmayan parçalar ayrı dosyada tutulabilir (`CLAUDE.md`, 6. kural); ama çizimle yapılmış bir modelin yeri ve biçimi denetlenemez. Önerilmez (açık karar 47 e).

## Bulunamayanlar

- Canalis analis, vagina ve dış genital organlar, organum olfactorium, m. articularis genus ve m. psoas minor için lisansı uygun bir model bulunamadı. Bunlar için açık karar 38'in ikinci sorusu (eksikliği söyleyen not) geçerli kalır.
- M. palmaris brevis: AnatomyTOOL'un açık 3B modelinde (CC BY-SA) bulunabileceğine dair bir iz var; doğrulanmadı.
- Z-Anatomy'nin kadın modeli: Z-Anatomy'nin sahibi 2 Kasım 2026'da, kadın modelinin destek aradığı başlıca öneriler arasında olduğunu, şu an üzerinde çalışılmadığını ve destek bulununca başlayabileceğini yazdı (Z-Anatomy/Models-of-human-anatomy, 4 numaralı sorun kaydı).

## Öbür bulgular

Z-Anatomy'nin model deposundaki 7 numaralı sorun kaydı (18 Ağustos 2026), Z-Anatomy'den türetilmiş başka bir açık projeden (Open Science Foundation'ın OpenTwin görüntüleyicisi) gelir. Z-Anatomy henüz yanıt vermedi. Aşağıdakiler o kaydın iddialarıdır; bizce doğrulanmadı.

- **Beyaz cevherin atfı.** Z-Anatomy'nin "White matter, University of Washington" atfı yanlıştır. Z-Anatomy'deki telencephalon beyaz cevheri çifti, Brainder'ın "Brain for Blender" modelindeki gri ve beyaz cevher sınır yüzeyidir (CC BY-SA 3.0); Brainder'ın sahibi Anderson M. Winkler bunu yazılı olarak doğrulamıştır. Bu nesne bizim beyin dosyamızda Substantia alba telencephali (TA2 5573) olarak duruyor. İddia doğruysa bu parçanın kaynağı ve lisansı belli olur (52 ve 55. kararlar; `LISANSLAR.md`, 3. bölüm). Lisans metni sahibinin onayı olmadan değiştirilmez (açık karar 48).
- **Böbrek.** Z-Anatomy'nin böbreği, ağırlık merkezleri çakıştırılınca BodyParts3D'nin böbreğinden ortanca yaklaşık 15 mm uzaktadır; Pelvis renalis'in BodyParts3D'de karşılığı yoktur. Kayıt bunu, böbreğin Cowley'nin modelinden geldiğini söyleyen atıfla uyumlu bulur. Açık karar 37'deki karşılaştırma da büyük olasılıkla bu sonucu verir: ticari olmayan şart kalır.
- **İç kulak ve kemikçikler.** BodyParts3D'de kulak kemikçikleri, cochlea, vestibulum ve pelvis renalis yoktur; TARO'nun 2 mm çözünürlüklü MR görüntüleri bunları vermez. Z-Anatomy'deki bu parçalar başka bir kaynaktan ya da Z-Anatomy'nin kendi çalışmasından gelir.
- **BodyParts3D'nin lisansı.** Kayıt, türev çalışmaların hangi BodyParts3D lisansını yazacağını Z-Anatomy'ye sorar (açık karar 20). DBCLS'in lisans sayfası CC BY 4.0'ı 27 Şubat 2025'ten beri geçerli lisans olarak gösterir.

## Öneri

Öncelik sırasıyla:

1. **BodyParts3D'den Rectum, Ileum ve Corona ciliaris.** Lisans uygun; Z-Anatomy ile aynı kökten geldikleri için yerine oturtmak en kolay olanlardır. Caecum için önce FJ2599'a bakılır; ayrı bir caecum çıkmazsa HRA'nın caecum'u alınır.
2. **HRA'dan kadın iç genital organları** (Uterus, Tuba uterina, Ovarium). En büyük eksiği kapatır. Erkek bedene nasıl konacakları önce karara bağlanmalıdır.
3. **IE-Map'ten yarım daire sistemi.** Kanalcıklar ayrı seçilebilir olur; labirent ağları ticari olmayan iç kulağın yerine de geçebilir.
4. **SPL diz atlasından Ligamentum patellae**, sahibi lisansını kabul ederse.

Lenf damarları için model önerilmez. Bulunamayanlar için eksikliği söyleyen not düşünülebilir (açık karar 38).

## Alınırsa nasıl alınır

- Kaynağın lisansı ve istenen atıf önce `LISANSLAR.md` dosyasına ve sayfadaki "Kaynaklar ve lisans" bölümüne yazılır.
- Ham dosyalar `ham/` altına iner ve depoya girmez. Dönüştürme betiği `veri-hatti/` altında durur; adımlar `belgeler/VERI-HATTI.md`, sürümler ve dosya özetleri `veri-hatti/KAYNAK-SURUM.md` içine yazılır.
- CC BY 4.0 lisanslı parçalar CC BY-SA 4.0 lisanslı model dosyalarıyla birleştirilebilir; yine de atıfları ayrı kalsın diye her kaynak kendi model dosyasında tutulur. Slicer lisanslı parça ve ticari olmayan parçalar zaten ayrı dosyada durmak zorundadır.
- Yerleştirme ortak kemiklerden hesaplanan dönüşümle yapılır ve sayfada gözle denetlenir. Yeni yapılar yapı dosyasına TA2 kimlikleriyle girer; Latince ve İngilizce adlar Z-Anatomy'nin TA2 tablosundan alınır ve FIPAT belgesiyle karşılaştırılır.

## Paranasal sinüsler (açık karar 39)

Sahibinin kararıyla Z-Anatomy'deki sinüs hacimleri şimdilik alınmıyor (açık karar 39; 21. karar). Dört sinüs için (Sinus maxillaris, Sinus frontalis, Sinus sphenoidalis, Cellulae ethmoidales) lisansı uygun başka bir açık kaynak arandı. Araştırma 7 Aralık 2026'da yapıldı. Hiçbir model ya da görüntü indirilmedi; yalnız küçük dizin ve üst veri dosyalarına bakıldı.

Hatırlatma: Z-Anatomy'de alın, sfenoid ve etmoid hücrelerin hacimleri kemikleri oyan yardımcı nesnelerdir; Sinus maxillaris'in nesnesi hiç yoktur (açık karar 39).

### Özet

| Kaynak | Lisans | Sinüsler | Sağ-sol ayrı | Beden | Durum |
|---|---|---|---|---|---|
| BodyParts3D | CC BY 4.0 | Yok | | | Bulunamadı |
| HRA | CC BY 4.0 | Yok | | | Bulunamadı |
| SPL baş-boyun atlası | 3D Slicer lisansı, B bölümü | Yok | | | Bulunamadı |
| NIH 3D, "Upper respiratory airways cast" | CC BY 4.0 | Dördü (adına ve açıklamasına göre) | Tek döküm | Gerçek BT; cinsiyet yazmaz | Bulundu; parçalara ayrılması gerekir |
| Sketchfab, "Nasal cavity with paranasal sinuses" (valchanov) | CC BY 4.0 | Dördü (adına göre; doğrulanmadı) | Doğrulanmadı | Gerçek BT; kadın, 20'li yaşların sonu | Bulundu; kadın bedeni |
| Sketchfab, "Nasal Cavities // Paranasa Sinuses" (Luke Ledbetter) | CC BY 4.0 | Doğrulanmadı | Doğrulanmadı | Kaynağı yazmaz | Açıklaması yok; önerilmez |
| NasalSeg (Zenodo) | CC BY 4.0 | Yalnız Sinus maxillaris | Evet | 130 gerçek BT (74 erkek, 56 kadın) | Bulundu; voksel etiketi, ağ yok |
| TotalSegmentator + Visible Human erkek BT'si | Apache-2.0 (araç); NLM koşulları (görüntü) | Sinus maxillaris ve frontalis | Doğrulanmadı | Gerçek BT; erkek | Üretilebilir; kendi işimiz olur |
| PARASIDE | Apache-2.0 (kod ve ağırlıklar) | Dördü; hava ve yumuşak doku ayrı | Evet | MR girer; elle etiketler yayımlanmamış (doğrulanmadı) | Uygun MR yok; önerilmez |
| Sketchfab, "Paranasal Sinuses" (Anatomary) | CC BY-NC 4.0 | Dördü (etiketlerine göre) | Doğrulanmadı | Çizim; BodyParts3D'den türetildiğini yazar | Ticari olmayan; önerilmez |
| Sketchfab, "Sinuses" (SBCVL_UCSF) | CC BY-NC 4.0 | Doğrulanmadı | Doğrulanmadı | Çizim; Anatomography tabanlı | Ticari olmayan; önerilmez |
| CT-SCOPE (Zenodo) | CC BY-NC 4.0 | Sinüs çevresindeki kemikler; hava boşluğu değil | | 40 gerçek BT | Uygun değil |
| ToothFairy3 | CC BY-NC-SA | Yalnız Sinus maxillaris | Doğrulanmadı | KIBT (CBCT) | Ticari olmayan; kayıt ister; önerilmez |

### Bulunamayanlar

- **BodyParts3D.** Release 4.0'ın parça listelerinde ("is-a" ve "part-of", `*_parts_list_e.txt` ve `*_element_parts.txt`) hiçbir paranasal sinüs yoktur. "Sinus" geçen kayıtlar yalnız Sinus coronarius'tur; "ethmoid" geçenler os ethmoideum ve Nn. ethmoidales'tir. Maxilla yalnız kemik olarak vardır (sağ FJ3375, sol FJ3269).
- **HRA.** Başvuru organları listesinde (apps.humanatlas.io API'si, 81 kayıt) burun ya da sinüs organı yoktur. Erkek "mouth" modelinin nesne adlarına bakıldı: tükürük bezleri, dil, damak, dişler ve mandibula vardır, sinüs yoktur.
- **SPL baş-boyun atlası** (Open Anatomy; https://www.openanatomy.org/atlas-pages/atlas-spl-head-and-neck.html). Atlasın yapı dosyasındaki (`atlasStructure.json`) 67 adda sinüs yoktur; kafa tek bir "skull" yapısıdır.
- **Embodi3D.** Site otomatik isteği reddetti (403); sinüs modeli olup olmadığı ve lisansı doğrulanmadı.
- **MorphoSource.** Arama motorlarıyla insan sinüsü için kayıt bulunamadı; sitenin kendi aramasına bakılmadı (doğrulanmadı).

### NIH 3D: "Upper respiratory airways cast"

- **Adres.** https://3d.nih.gov/entries/3DPX-002305/2 (yükleyen: nevitdilmen).
- **Lisans.** Kaydın sayfasında CC-BY rozeti, CC BY 4.0'a bağlantılı.
- **İstenen atıf.** CC BY 4.0'ın genel şartı: yazar, başlık, kaynak ve lisans. Sayfada ayrıca istenen bir atıf metni görülmedi.
- **İçerik.** Çok kesitli BT'den (MDCT) yapılmış üst solunum yolu dökümü. Açıklamaya göre burun boşluğu, hipofarinks, Sinus maxillaris, frontalis, sphenoidalis ve Cellulae ethmoidales'i içerir. Sağ Sinus maxillaris'in arkasında bir retansiyon kistinin izi görülür. Dosya biçimi, boyutu ve hastanın cinsiyeti ile yaşı sayfada yazmaz.
- **Değerlendirme.** Tek bir döküm olarak görünür; sinüsler büyük olasılıkla ayrı parça değildir (doğrulanmadı). Kullanılacaksa her sinüs ve iki yan elle ayrılır; burun boşluğu ve farinks çıkarılır. Kistin izi sağlıklı anatomi değildir.

### Sketchfab: "Nasal cavity with paranasal sinuses"

- **Adres.** https://sketchfab.com/3d-models/1f0a6a13466941018f777e0370173c6c (yükleyen: valchanov, 2 Aralık 2018).
- **Lisans.** CC BY 4.0 (Sketchfab'ın model kaydında). İndirilebilir.
- **İçerik.** Açıklamaya göre 20'li yaşlarının sonundaki bir kadının BT'sinden yapılmış burun boşluğu ve paranasal sinüsler; 3B baskıya hazırlanmış. Yaklaşık 909 bin üçgen. Hangi sinüslerin ayrı nesne olduğu, sağ ve solun ayrılıp ayrılmadığı doğrulanmadı (model açılmadı).
- **Değerlendirme.** Gerçek görüntüye dayanır ve dört sinüsü de içerdiği anlaşılır; ama kadın bedenidir ve baskı için kalınlık verilmiş bir kabuk olabilir (doğrulanmadı).

### NasalSeg

- **Adres.** https://zenodo.org/records/13893419 (tek arşiv, 224 MB) ve https://zenodo.org/records/12177181 (etiketler ayrı arşivde, 8 MB; görüntüler dört arşivde, her biri yaklaşık 1,1 GB).
- **Lisans.** Zenodo kaydında CC BY 4.0. Makalenin kendisi CC BY-NC-ND 4.0'dır; bu yalnız makale metnine uygulanır.
- **İstenen atıf.** Zhang Y. ve ark. NasalSeg: A Dataset for Automatic Segmentation of Nasal Cavity and Paranasal Sinuses from 3D CT Images. Scientific Data, 2024. doi:10.1038/s41597-024-04176-1. Veri: doi:10.5281/zenodo.13893419 (ilk yazar Zenodo kaydından; makalenin künyesi ayrıca doğrulanmadı).
- **İçerik.** Huashan Hastanesi'nden (Şanghay) 130 hastanın baş BT'si; 74 erkek, 56 kadın, 24-82 yaş. Kesit aralığı 1,5 mm, düzlem içi 0,586 mm. Etiketler: 1 sağ Sinus maxillaris, 2 sol Sinus maxillaris, 3 sağ burun boşluğu, 4 sol burun boşluğu, 5 nazofarinks. Alın, sfenoid ve etmoid sinüs etiketi yoktur. Etiketler voksel hacmidir; ağ yoktur. Her hastanın cinsiyeti makalede ayrı verilmez (doğrulanmadı).
- **Değerlendirme.** Yalnız Sinus maxillaris'i karşılar; Z-Anatomy'de nesnesi olmayan tek sinüs de odur. Bir erkek hastanın etiketinden yüzey ağı çıkarılır (marching cubes) ve maxilla'nın içine yerleştirilir.

### TotalSegmentator ve Visible Human

- **TotalSegmentator** (https://github.com/wasserth/TotalSegmentator). BT'den bölütleme yapan bir araç; veri değil. `craniofacial_structures` görevi `sinus_maxillary` ve `sinus_frontal` sınıflarını verir; `teeth` görevi `left_maxillary_sinus` ve `right_maxillary_sinus` verir. Sfenoid ve etmoid sınıfı yoktur. README'ye göre iki görev de "Openly available for any usage (Apache-2.0 license)" başlığı altındadır. `teeth` görevi ToothFairy3 verisiyle eğitilmiştir; o veri CC BY-NC-SA'dır. README aracın çıktılarının lisansından söz etmez.
- **Visible Human erkek BT'si** (NLM). Bütün bedenin 1 mm aralıklı BT'si vardır. 2019'dan beri lisans sözleşmesi yerine NLM'nin genel koşulları geçerlidir: kaynak "Courtesy of the U.S. National Library of Medicine" diye anılır, NLM'nin onayladığı ima edilmez, veri güncel değilse bu belirtilir. Koşulların Visible Human için de geçerli olduğu, NLM'nin indirme sayfasındaki bağlantıdan çıkarıldı; ayrıca doğrulanmadı.
- **Değerlendirme.** Aracı Visible Human erkek BT'sine uygulamak gerçek bir erkek bedeninden alın ve maksiller sinüsü verir. Çıktı bizim üretimimiz olur. Sfenoid ve etmoid için bir şey vermez. HRA'nın erkek organları da bu bedene dayanır; ama bizim modelimiz bu beden değildir.

### PARASIDE

- **Adres.** https://github.com/Hendrik-code/paraside; makale: Möller H. ve ark., arXiv:2501.14514 (2025).
- **Lisans.** Kod Apache-2.0 (deponun lisans dosyası). Model ağırlıkları v1.0.0 sürümünde (761 MB).
- **İçerik.** T1 ağırlıklı MR'dan 16 yapı çıkarır: dört sinüs, iki yanda, hava ve yumuşak doku ayrı. Eğitim verisi SHIP çalışmasındandır ve açık değildir. Makale elle yapılan etiketlerin yayımlandığını söyler, ama bağlantı gizlenmiştir; depoda etiket bulunamadı (doğrulanmadı).
- **Değerlendirme.** Dört sinüsü de ayrı veren tek araçtır, ama MR ister. Visible Human erkeğinin baş MR'ı 4 mm aralıklıdır, bu iş için kaba kalır. Önerilmez.

### Ticari olmayan ya da uygun olmayan kaynaklar

- **Anatomary, "Paranasal Sinuses"** (https://sketchfab.com/3d-models/7910c473f85f4562b590297bff050976). CC BY-NC 4.0. Etiketlerine göre dört sinüs ve ductus nasolacrimalis. Açıklamaya göre BodyParts3D dosyalarından Blender'da yapılmıştır; BodyParts3D'de sinüs olmadığı için hacimlerin elle çizildiği anlaşılır (doğrulanmadı). BodyParts3D'nin eski "CC BY-SA 2.1 Japan" lisansından türeyip NC lisansla paylaşılması lisans zinciri bakımından da şüphelidir.
- **SBCVL_UCSF, "Sinuses"** (https://sketchfab.com/3d-models/409c3850b9c740da87f17fef69fee50d). CC BY-NC 4.0. Anatomography (BodyParts3D) tabanlı ağlardan elle yontulmuş; 2 milyon üçgen.
- **CT-SCOPE** (https://zenodo.org/records/15085103). Data in Brief makalesine göre CC BY-NC 4.0; Zenodo kaydı erişimi kısıtlı gösterir. Etiketler sinüslerin hava boşluğu değil, çevresindeki kemiklerdir.
- **ToothFairy3** (https://toothfairy3.grand-challenge.org/dataset/). CC BY-NC-SA; indirmek için kayıt gerekir. KIBT verisi; yalnız Sinus maxillaris.
- **UCLAHeadNeck, "Sphenoethmoid Air Cell"** (CC BY 4.0). Yalnız bir Onodi hücresi (varyasyon); işimize yaramaz.

Ticari olmayan parçalar ayrı dosyada tutulabilir (`CLAUDE.md`, 6. kural), ama bu modeller ya çizimdir ya da bizim BodyParts3D kökümüzle aynı çizimden yontulmuştur; ticari olmayan şartı üstlenmeye değmez.

### Yerleştirme

Bulunan kaynakların hiçbiri bizim bedenimizde (Z-Anatomy ve BodyParts3D'nin TARO erkek modeli) değildir. Her biri kafatasımıza ortak noktalarla (os frontale, os sphenoidale, maxilla, os ethmoideum) oturtulur. Sinüslerin biçimi kişiden kişiye çok değişir: başka bir kişinin sinüsü, sert dönüşüm ve ölçekle yerleştirilse bile kemiklerimizin içine tam oturmaz; kemiğin dışına taşabilir. Bu en çok alın sinüsünde görülür. Kemiğin içinde kalmasını sağlamak için esnek bir uyarlama (deformasyon) ya da kemik yüzeyinde kırpma gerekir; bu, kaynağın değiştirilmiş sürümü olur ve öyle işaretlenir. Z-Anatomy'nin os frontale ve os sphenoidale ağlarında sinüs oyukları varsa yabancı bir sinüs o oyuklarla çakışmaz (oyukların ağda kalıp kalmadığı doğrulanmadı). Sinus maxillaris'in Z-Anatomy'de nesnesi olmadığı için maxilla'nın içinde böyle bir çakışma beklenmez.

### Lisans notu

CC BY 4.0 lisanslı bir parça alınırsa kendi model dosyasında, kendi atfıyla durur (`EKSIK-YAPILAR.md`, "Alınırsa nasıl alınır"). Visible Human'dan üretilen bir ağ NLM koşullarındaki atıf cümlesini taşır. Alınacak her kaynağın lisansı önce `LISANSLAR.md` dosyasına yazılır.

### Öneri (uygunluk sırasıyla)

Dört sinüsü birden, sağ ve sol ayrı, bizim bedenimizde ve uygun lisansla veren bir kaynak bulunamadı. Sıralama:

1. **Sinus maxillaris için NasalSeg** (CC BY 4.0). Gerçek görüntü, sağ ve sol ayrı, erkek hasta seçilebilir. Z-Anatomy'de hiç olmayan tek sinüsü kapatır; maxilla'nın içinde Z-Anatomy oyuğuyla çakışma beklenmez. Yalnız etiket arşivi (8 MB) yeter, görüntüler gerekmez. Erkek hastayı seçmek için her hastanın cinsiyeti bilinmeli; veri bunu vermiyorsa görüntü üst verisinden bakılır (doğrulanmadı).
2. **Dört sinüs için NIH 3D'nin üst solunum yolu dökümü** (CC BY 4.0). Tek kaynaktan dört sinüs; ama tek parça, ayrıştırılması elle iş ister ve sağ maksiller sinüste kist izi vardır. Önce dosya açılıp parça yapısı görülmeli.
3. **Sketchfab'daki valchanov modeli** (CC BY 4.0). Gerçek BT, dört sinüs; ama kadın bedeni ve parça yapısı bilinmiyor. 2. seçenek uygun çıkmazsa yedek.
4. **TotalSegmentator ile Visible Human erkeği.** Yalnız alın ve maksiller sinüs; kendi üretimimiz olur. Sfenoid ve etmoid için yine başka kaynak gerekir. NasalSeg yeterliyse gerekmez.

Önerilmeyenler: PARASIDE (MR ister, etiketleri yok), ticari olmayan dört kaynak (Anatomary, SBCVL_UCSF, CT-SCOPE, ToothFairy3) ve kaynağı belirsiz Ledbetter modeli.

Sahibine sorular:

- (a) Yalnız Sinus maxillaris'in NasalSeg'den alınması yeterli mi, yoksa dört sinüs birlikte mi gelmeli?
- (b) Başka bir kişinin sinüslerinin kafatasımıza esnek uyarlamayla oturtulması kabul edilir mi? Edilmezse yabancı kaynaklar sinüsleri kemiğe tam oturtamaz.
- (c) Hava boşluğunun nasıl gösterileceği (saydam hacim mi) 39. kararın asıl sorusudur; hangi kaynak seçilirse seçilsin bu karar gerekir.
