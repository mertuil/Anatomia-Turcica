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
