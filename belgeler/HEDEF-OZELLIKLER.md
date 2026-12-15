# Hedef özellikler

Hedef, EasyAnat'ın sunduğu özelliklerin tamamını karşılayan ve onu Türkçe içerik, kas verisi ve sınav odaklı çalışma ile geçen bir platformdur. Bu liste, EasyAnat'ın 6 Aralık 2026'da incelenen özelliklerine bakılarak ve üzerine eklemeler yapılarak hazırlandı. Özellik fikirleri örnek alınır; metin, veri, görsel ve kod alınmaz. Arayüzün düzeni, menüleri ve davranışı ise sahibinin kararıyla EasyAnat'takine olabildiğince yakındır; bu düzen kendi kodumuzla ve içeriğimizle kurulur (`CLAUDE.md`, 1. kural; `KARARLAR.md`, 296).

İşaretler: `[x]` var, `[ ]` yok. Durum 7 Aralık 2026 itibarıyladır; bir özellik bitince burada işaretlenir. 2. fazda iskelete kaslar, eklemler ve bağlar, dolaşım, lenf sistemi, sinir sistemi (beyin, merkezî ve periferik ayrı alt katmanlarda), solunum, sindirim, ürogenital ve endokrin sistemler ile duyu organları eklendi; yapılar Latince ve İngilizce adlarıyla yayın görünümünde seçilebilir. Katman paneli, aramadan sahneye yapı ekleme ve sahneye özel quiz kuruldu. Keşif araçları da kuruldu: sistem ve bölge sahneleri, iki yapıyı karşılaştırma, sahnedeki yapıların listesi, açık ve koyu görünüm, hata bildirme yolu (`KARARLAR.md`, 141-151). 2. faz bitti; yayın sahibinin onayını bekler. 3. fazda kas yapışma alanları, kemik işaretleri, kart iskeleti ve sahibinin kas simülatöründen gelen kas kartları eklendi; terim dili seçimi arayüz diliyle birleşti (`KARARLAR.md`, 154-157, 163-166, 167, 168 ve 169). Türkçe adlar onay bekler; yerleşik Türkçe adı olan yapıların taslakları onay tablosundadır (170). Kaynakta modeli olmayan yapılar için bulunan açık kaynaklar sahibinin kararını bekler (171).

## 1. 3B keşif

- [x] İskelet sahnesi; döndürme, seçme, vurgulama, izole etme, gizleme, geri alma, önden görünüm
- [x] Üç dilde ad ve arama
- [x] Bütün sistemler: kaslar, eklemler ve bağlar, arterler, venler, sinirler (merkezî ve periferik ayrı), lenfatikler, solunum, sindirim, ürogenital, endokrin, duyu organları (kaynakta modeli olmayan yapılar eksik: lenf damarları, kadın genital organları, ileum, çekum, rektum, anal kanal, koku organı; `KARARLAR.md`, açık karar 38; bulunan açık kaynaklar: `belgeler/EKSIK-YAPILAR.md`)
- [x] Sistem sahneleri ve bölge sahneleri (bölgelere göre kemikler ve kaslar, eklemler, dişler; ayrıca damarlar ve sinirler)
- [x] Sahneye katman ekleme ve çıkarma (damar, sinir, bağ, kas, kemik), klavye kısayollarıyla
- [x] Katman paneli: sistem ve alt katman düğmeleri, katman saydamlığı
- [x] Aramadan sahneye tek yapı ekleme
- [x] İki yapının konumunu karşılaştırma
- [x] Sahnedeki yapıların listesi
- [x] Sahneye özel quiz (o an ekranda olan yapılardan)
- [x] Kesit görünümü: modelin aksiyel, koronal ve sagital düzlemde kesilmesi, düzey kaydırıcısı (`KARARLAR.md`, 202)
- [x] Açık ve koyu görünüm
- [x] Hata bildirme yolu (varsayılan: deponun sorun kayıtları; `KARARLAR.md`, açık karar 16)

## 2. Yapı kartları

- [x] Ad kartı (üç dil, bölge, üst ve alt yapılar; `KARARLAR.md`, 168)
- [ ] Kemik kartı: özet, eklemler, klinik notlar, kaynaklar
- [x] Kemik işaretleri: kemik üzerinde etiketli noktalar ve listesi; varyantlar ayrı gösterilir (28 kemikte 283 işaret, çoğu ekstremite kemiklerinde ve os sacrum'da; kafatasının ve omurların işaretlerinin çoğu kaynakta konumu belirsiz olduğu için henüz yok: `KARARLAR.md`, 163-166)
- [x] Kas kartı: origo, insersiyo, innervasyon, fonksiyon, klinik (üst ve alt ekstremitenin 99 kasında, sahibinin kas simülatöründen; öbür kasların kartı yok: `KARARLAR.md`, 158 ve 169)
- [ ] Damar, sinir ve organ kartları
- [ ] Diş kartı: numaralandırma, sürme yaşı, morfoloji
- [x] Karttan ilgili görüntüleme kesitine geçiş (`KARARLAR.md`, 232)

## 3. Kaslar: yapışma ve hareket

- [x] Yapışma haritaları: kemik üzerinde origo ve insersiyo alanları; kemiğin kartında ona tutunan kaslar ve bağlar (kaynakta alanı olmayan birkaç kas eksik; 57 alanın türü onay bekliyor: `KARARLAR.md`, 154-157 ve açık karar 45)
- [x] Eklem hareketleri: omuz, dirsek, el bileği, kalça, diz, ayak bileği; hareket türü, açı kaydırıcısı, katılan kaslar (`KARARLAR.md`, 203-206; açıklık değerleri onay bekliyor)

## 4. Görüntüleme

- [x] Etiketli BT: bölgeler, üç düzlem, pencere seçenekleri, renkli etiket katmanı, kesitteki yapıların listesi, yapı arama (`KARARLAR.md`, 227-234; şimdilik bir bölge: karın ve pelvis)
- [ ] Etiketli MR: beyin, omurga, diz (omurga kuruldu: bel omurgası sagital T2; ayrıca karın MR; `KARARLAR.md`, 235-236. Beyin ve diz için veri setinde ayrıntılı etiket yok)
- [ ] Etiketsiz normal incelemeler (eklem bölgeleri)
- [ ] Gerçek kesitler (kadavra kesit fotoğrafları) ve BT, MR ile üst üste gösterim (kuruldu: Visible Human kadın, üç düzlem, BT füzyonu ve kemik etiketleri; `KARARLAR.md`, 325. MR füzyonu bekliyor)

## 5. Quiz

- [x] "Göster": ad verilir, yapı modelde tıklanır; tur, özet, ilerleme
- [x] Yol: bölümlere ve ünitelere ayrılmış, kolaydan zora
- [x] Serbest ve süreli mod
- [x] Günlük quiz
- [x] Puan, günlük hedef, seri, düzeyler
- [x] Görüntüleme quizleri (etiketli BT; `KARARLAR.md`, 233)
- [x] 2B levhalar: keşfet, adlandır, bul (`KARARLAR.md`, 246-252, 261-267 ve 278-294; beş bölümde 86 levha: kemik, kas, damar ve sinir levhaları, kemik işaretleri, kas yapışma yerleri)

## 6. Diğer

- [x] Türkçe ve İngilizce arayüz, tek dil düğmesiyle; Türkçe arayüzde Latince ad ve altında onaylı Türkçe ad, İngilizce arayüzde İngilizce ad (`KARARLAR.md`, 159 ve 167)
- [x] Telefon düzeni
- [x] Voksel (küp) görünümü (`KARARLAR.md`, 253-254; görüntüleme setlerinin vokselleri: 257-260)

## 7. Bizi öne geçirecekler

- [ ] Onaylı Türkçe adlar ve Türkçe kartlar
- [x] Kas kartlarında onaylı origo, insersiyo, sinir ve hareket verisi (sahibinin kas simülatöründen; `KARARLAR.md`, 169)
- [ ] Türkiye'deki sınavlara dönük soru biçimleri
- [x] İlk açılıştan sonra internetsiz çalışma (`KARARLAR.md`, 493)
- [ ] Diş ve baş-boyun ayrıntısı

## Kaynak modelde hazır bulunan veriler

Z-Anatomy envanterinden (`VERI-HATTI.md`):

- Bütün sistemler: 4.569 ağ, sistemlere göre numaralı koleksiyonlarda.
- Kas yapışma alanları: `2: Muscular insertions` koleksiyonu (`.ol`, `.or`, `.el`, `.er` sonekli ağlar). Yapışma haritalarının hammaddesidir.
- Etiketler ve işaret çizgileri: `.t`, `.s`, `.j`, `.i` sonekli nesneler. Kemik işaretleri için başlangıç verisi olabilir; incelenecek.
- Biyomekanik dosyası: The-blend deposundaki `Z-Biomechanics.7z`. Hareket aşaması için incelenecek.

## Sıra

Fazların ayrıntısı ve bitiş ölçütleri `YOL-HARITASI.md` dosyasındadır.

1. İskelet dilimi (bitti).
2. Bütün sistemler ve keşif araçları: 1. bölümün tamamı, kesit görünümü dışında (bitti).
3. Kartlar ve kas ayrıntısı: kas kartları, yapışma haritaları, kemik işaretleri.
4. Quiz yolu, günlük quiz, puanlama (bitti).
5. Kesit görünümü ve hareketler.
6. Görüntüleme.
7. Levhalar ve voksel görünümü (bitti).

İçerik işi (Türkçe adların onayı, kart metinleri) bu sıraya koşut yürür.

## Ölçek için iki kural değişikliği (sahibi 6 Aralık 2026'da onayladı)

Kararlar `KARARLAR.md` içinde 36 ve 37 numaradadır; nasıl uygulanacakları 46-49. kararlardadır. Aşağıdaki metin onaylanan önerinin kendisidir.

İskelet diliminde 114 terim FIPAT belgesinden okunarak elle geçirildi ve 172 kaydın hiçbiri henüz onaylanmadığı için yayın görünümünde hiçbir yapı seçilemiyor. Bütün vücutta binlerce yapı olacağı için bu iki kural işi kilitler.

**A. Adların kaynağı ve dosya ayrımı.** Latince ve İngilizce adlar ile TA2 kimlikleri, Z-Anatomy'nin TA2 tablosundan ve nesne adlarından otomatik alınır. Bunlar, yapının temel bilgisiyle birlikte (kimlik, tür, sistem, bölge, taraf, model eşlemesi) CC BY-SA 4.0 lisanslı ayrı bir veri dosyasında tutulur. Kendi içeriğimiz (Türkçe adlar, kart metinleri, quiz içeriği) ayrı dosyalarda, tüm hakları saklı olarak kalır ve yapı kimliğiyle bağlanır. "Lisans sınırı dosya sınırıdır" kuralı korunur; değişen yalnız Latince ve İngilizce adların kaynağıdır (12. ve 23. kararlar). FIPAT belgesiyle karşılaştırma örnekleme yoluyla sürer.

**B. Onayın kapsamı.** Latince ve İngilizce adlar ile model eşlemesi kaynak tablodan geldiği için onay beklemeden yayınlanır. Türkçe adlar ve kart metinleri yalnız sahibi onayladıkça görünür (2. kural ile 28. karar buna göre daralır). Yanlış eşleşmeler için sayfada hata bildirme yolu bulunur.

**Onaydan sonra eklenen güvence.** Z-Anatomy'nin tablosu denetlendi ve içinde yazım hataları bulundu (örnek: "Muculi capitis", "Arteria lympanica inferior", 50 satırda aksanlı Latince). Bu yüzden A'daki "örnekleme yoluyla karşılaştırma" yeterli değildir: her sistemin adları yayına girmeden önce FIPAT belgesiyle terim terim karşılaştırılır. Denetimi geliştirme oturumu yapar; sahibinin vaktini almaz (`KARARLAR.md`, 46. karar). Z-Anatomy'nin kendi eklediği adlar (tek tek kaburga, omur, diş, parmak kemiği) alınmaz; bu yapıların adları TA2 kalıbına göre kurulur ve sahibinin kalıp onayını bekler (47. karar).
