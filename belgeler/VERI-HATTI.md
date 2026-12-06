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
- Baş-Boyun Anatomi Atlası'nın model hattındaki betikler sahibinin bilgisayarındadır. İlk oturumda bulunur; yapı seçme, sıkıştırma ve etiket hacmi adımları buraya uyarlanır.

## Model hattı

1. **İndir.** Kaynak `ham/z-anatomy/` altına alınır. İndirilen sürümün tarihi ve işleme kimliği `veri-hatti/KAYNAK-SURUM.md` dosyasına yazılır.
2. **Envanter.** Blender arka planda çalıştırılır ve her nesne için ad, koleksiyon, üçgen sayısı ve sınır kutusu bir tabloya dökülür. Nesne adlarının TA2 terimleriyle ve sağ-sol ekleriyle ne ölçüde örtüştüğü bu adımda görülür.
3. **Eşle.** Her nesne bir yapı kimliğine ve TA2 kimliğine bağlanır. Otomatik eşleşmeyenler elle karara bağlanmak üzere listelenir.
4. **Lisans süzgeci.** `LISANSLAR.md` içindeki tabloya göre lisansı belirsiz ya da ticari olmayan parçalar işaretlenir; belirsiz olanlar dışarıda bırakılır.
5. **Dışa aktar.** Sistem ya da bölge başına bir GLB üretilir; her yapı ayrı bir ağdır. Ağ adlarında yalnız küçük harf, rakam ve alt çizgi kullanılır (`femur_sag`). three.js, GLB yüklerken düğüm adlarındaki nokta ve boşluk gibi karakterleri değiştirebildiği için ada tek başına güvenilmez; yapı kimliği ve taraf ayrıca özel özellik olarak (glTF `extras`) yazılır.
6. **Sadeleştir ve sıkıştır.** Telefon ve masaüstü için iki ayrıntı düzeyi üretilir, dosyalar meshopt ile sıkıştırılır. Çıktılar `site/modeller/` altına yazılır ve boyutları kaydedilir.
7. **Denetle.** Her yapı kaydının modelde karşılığı, her ağın da bir yapı kaydı olduğu otomatik sınanır.

## Terim hattı

Latince ve İngilizce adların kaynağı FIPAT'ın TA2 belgeleridir; tek tek terimler kamu malı olduğu için bu adlar kendi veri dosyalarımıza girebilir. Z-Anatomy'nin `TA2.csv` tablosu CC BY-SA lisanslıdır ve yalnız iki iş için kullanılır: model nesnelerini TA2 kimliklerine eşlemek ve FIPAT'tan çıkarılan tabloyu karşılaştırmak.

1. FIPAT'ın TA2 belgelerinden (PDF) kimlik, Latince terim ve İngilizce karşılık çıkarılır. Belgedeki sütunlar: Latince terim, Latince eş anlamlı, İngiliz ve Amerikan İngilizcesi, İngilizce eş anlamlı, öbür adlar.
2. Çıkarılan tablo `TA2.csv` ile karşılaştırılır; farklar kaydedilir ve elle karara bağlanır.
3. Türkçe adlar önce taslak olarak yazılır, sonra sahibinin onayına tek bir tablo hâlinde sunulur. Onaylanmayan ad yayınlanmaz.
4. Çıktı `site/veri/` altına yazılır ve şemaya karşı doğrulanır.

6 Aralık 2026'da dört örnek kayıt FIPAT belgesiyle karşılaştırıldı (835, 1129, 1360, 1390) ve kimlikler örtüştü. 1360 için TA2'nin Latince terimi Os femoris'tir.

## Dosyaların lisansı

Z-Anatomy modellerinden türetilen dosyalar ve `TA2.csv` tablosundan türetilen eşleme tabloları CC BY-SA 4.0 ile paylaşılır ve kendi içeriğimizle aynı dosyada bulunmaz. Ayrıntı ve yapılan değişiklikler `LISANSLAR.md` dosyasındadır.
