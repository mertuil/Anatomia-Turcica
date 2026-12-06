# Veri hattı

Model ve terim verisinin ham kaynaktan yayınlanan dosyalara nasıl dönüştüğünü anlatır. Hat her zaman yeniden çalıştırılabilir olmalıdır: ham dosyalar depoya girmez, onları işleyen adımlar ve betikler girer.

## Kaynaklar

| Kaynak | Adres | Ne için |
|---|---|---|
| Z-Anatomy, The-blend | github.com/Z-Anatomy/The-blend | Blender şablonu (`Z-Anatomy.zip`), TA2 tablosu (`TA2.csv`), biyomekanik dosyası (`Z-Biomechanics.7z`) |
| Z-Anatomy, Models-of-human-anatomy | github.com/Z-Anatomy/Models-of-human-anatomy | Dışa aktarılmış modeller. Baş-Boyun Anatomi Atlası'nda bu depo kullanılmıştı |
| TA2 (FIPAT) | fipat.library.dal.ca | Terimlerin resmî kaynağı; tablo bununla karşılaştırılır |

6 Aralık 2026'da görülen durum:

- The-blend deposu güncelleniyor; son işleme 6 Aralık 2026 tarihlidir.
- `TA2.csv` içinde 7.314 veri satırı vardır. Sütunlar: `TA2ID`, `English`, `Latin`, `Français`, `Español`, `Portugues`, `Italiano`, `Parsi`. Türkçe sütun yoktur.
- Dosyanın biçimi alışılmadık: başında BOM ve boş bir satır bulunur, her satır baştan sona tırnak içindedir, ayırıcı noktalı virgüldür. 16 satır tümüyle boştur. 7.192 satırın kimliği sayıdır (en büyüğü 7228). 105 satır dişler için `906*11` biçiminde, TA2'de bulunmayan ek kimlikler taşır.
- Sayısal kimlikler, denenen beş örnekte FIPAT'ın TA2 numaralarıyla örtüşmüştür (374, 444, 3874, 5626, 7017).
- Blender dosyasındaki nesne adlarının düzeni henüz incelenmedi.

## Model hattı

1. **İndir.** Kaynak `ham/z-anatomy/` altına alınır. İndirilen sürümün tarihi ve işleme kimliği `veri-hatti/KAYNAK-SURUM.md` dosyasına yazılır.
2. **Envanter.** Blender arka planda çalıştırılır ve her nesne için ad, koleksiyon, üçgen sayısı ve sınır kutusu bir tabloya dökülür. Nesne adlarının TA2 terimleriyle ve sağ-sol ekleriyle ne ölçüde örtüştüğü bu adımda görülür.
3. **Eşle.** Her nesne bir yapı kimliğine ve TA2 kimliğine bağlanır. Otomatik eşleşmeyenler elle karara bağlanmak üzere listelenir.
4. **Lisans süzgeci.** `LISANSLAR.md` içindeki tabloya göre lisansı belirsiz ya da ticari olmayan parçalar işaretlenir; belirsiz olanlar dışarıda bırakılır.
5. **Dışa aktar.** Sistem ya da bölge başına bir GLB üretilir; her yapı ayrı bir ağdır. Ağ adlarında yalnız küçük harf, rakam ve alt çizgi kullanılır (`femur_sag`). three.js, GLB yüklerken düğüm adlarındaki nokta ve boşluk gibi karakterleri değiştirebildiği için ada tek başına güvenilmez; yapı kimliği ve taraf ayrıca özel özellik olarak (glTF `extras`) yazılır.
6. **Sadeleştir ve sıkıştır.** Telefon ve masaüstü için iki ayrıntı düzeyi üretilir, dosyalar meshopt ile sıkıştırılır. Çıktılar `site/modeller/` altına yazılır ve boyutları kaydedilir.
7. **Denetle.** Her yapı kaydının modelde karşılığı, her ağın da bir yapı kaydı olduğu otomatik sınanır.

## Terim hattı

1. `TA2.csv` yukarıdaki biçim özellikleri dikkate alınarak ayrıştırılır; `TA2ID`, Latince ve İngilizce sütunları alınır.
2. Tablo, FIPAT'ın TA2 belgeleriyle örnekleme yoluyla karşılaştırılır; farklar kaydedilir.
3. Türkçe sütun eklenir. Türkçe adlar önce taslak olarak yazılır, sonra sahibinin onayına tek bir tablo hâlinde sunulur. Onaylanmayan ad yayınlanmaz.
4. Çıktı `site/veri/` altına yazılır ve şemaya karşı doğrulanır.

## Türetilen dosyaların lisansı

Z-Anatomy modellerinden ve TA2 tablosundan türetilen her dosya CC BY-SA 4.0 ile paylaşılır. Yapılan değişiklikler `LISANSLAR.md` dosyasına yazılır.
