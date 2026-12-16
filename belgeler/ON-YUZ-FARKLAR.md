# Ön yüz: EasyAnat'la kalan farklar

8. fazın bitiş ölçütü için yazıldı (10 Aralık 2026); 16 Aralık 2026'da kart, görüntüleme, internetsiz çalışma ve sınav güncellemelerine göre yenilendi. Her ekran EasyAnat'taki karşılığıyla yan yana karşılaştırıldı; düzen, menüler ve davranış sahibinin kararıyla ona yakındır (`KARARLAR.md`, 296). Kod, simgeler, metinler, sorular ve modeller bizimdir; bu yüzden görünüş birebir değildir. Aşağıdakiler bilerek bırakılan ya da sonraya kalan farklardır.

## Bütün ekranlar

- **Hesap ve giriş yok.** İlerleme tarayıcıda saklanır. Giriş ayrı bir fazdır; başlamadan önce sahibine plan getirilir (308).
- **İlk açılıştan sonra internetsiz çalışma kuruldu (9. faz, `KARARLAR.md`, 493).** Service Worker (`site/sw.js`) açılışta inen 53 çekirdek dosyayı ve sonrasında açılan modelleri, veri dosyalarını ve kesit görüntülerini önbellekte tutar.
- **Ad ve logo bizimdir;** renkler kendi temamızdır, açık ve koyu görünüm vardır.
- **Telefonda üst çubukta "Hakkında" düğmesi yok;** yer olmadığı için 480 pikselden dar ekranda Diğer menüsüne geçer (314).

## Keşfet

- Kaynak modelde ağı olmayan yapıların bir bölümü eksiktir (`EKSIK-YAPILAR.md`; açık karar 38).
- **368** Türkçe adın tamamı denetlenip yerel olarak onaylanmıştır (`KARARLAR.md`, 497, 500–501, 509; `0` taslak; yayına çıkması gönderim onayını bekler). Kemik, eklem, kas, damar, sinir, lenf, solunum, sindirim, ürogenital, endokrin, duyu organı ve diş kartları Gray's Anatomy 43 ve Moore 10'a göre yazılmış ve yerel olarak onaylanmıştır (**1.487 / 1.487** onaylı yapı kartı + **296 / 296** onaylı baş-boyun atlas kartı; `KARARLAR.md`, 505–506, 516).
- Kartta klinik notlar onaylı kartta notu varsa çıkar; artık 1.250'den fazla onaylı kartta klinik bölümü vardır (`KARARLAR.md`, 505–506).

## Görüntüleme

- 11 açık lisanslı set vardır: 4 BT (boyun-gövde, karın-pelvis, yüz iskeleti KIBT, temporal kemik KIBT), 6 MR (bel omurgası T2, karın, 7T beyin, beyin arterleri MRA, bütün omurga T1, diz DESS) ve Visible Human kadın kadavra kesitleri (BT, MR T1 ve MR T2 füzyonuyla; `KARARLAR.md`, 319–329, 494, 496). Etiketsiz normal eklem incelemeleri henüz yoktur (`HEDEF-OZELLIKLER.md`).
- EasyAnat'taki "Ayrıntılı" düğmesi (akciğer segmentleri gibi ince etiketler) yoktur; setlerimizde ayrıntılı alt-segment etiket katmanı yoktur.
- EasyAnat'ta seçili yapının kutusunda eş adlar ("Also: ...") yazar; bizde eş ad verisi yalnızca arama dizinindedir. Bizde kutuda "Kartı aç" düğmesi de vardır.
- Bizde ayrıca Voksel (3B) ve görüntüleme quizi vardır; "Gerçek kesitler" (BT ve MR T1/T2 füzyonuyla) kuruludur, EasyAnat'taki "Normal exams" ise henüz yoktur (yukarıdaki madde).

## Quiz

- Dersler, üç aşama ve "Bunu biliyorum" kuruldu (317); aşamalar EasyAnat'taki gibi tam ekran oynanır, kendi soru biçimleri ve sonuç kartıyla (318).
- Ad yazmada ekran klavyesi yoktur; telefonun kendi klavyesi açılır.
- Ustalaş'ta ad yazılırken model kendi kendine dönmez.
- Tanıtmadaki not ve "Klinikte" kutusu onaylı kart metinlerinden gelir; artık tüm onaylı kas ve yapı kartlarından beslenir.
- Ders turu yarıda bırakılınca saklanmaz (EasyAnat'taki gibi); bizde ünite, günlük ve serbest turlar sürdürülebilir.
- Rütbe adları (EasyAnat'ta "Med student" gibi) yoktur; bizde düzey numarası vardır (187).
- Türkiye'deki sınavlara (TUS, DUS, komite) dönük 5 şıklı (A–E) çoktan seçmeli soru kipi Çalışma ve Deneme kipleriyle kuruldu (`KARARLAR.md`, 507).

## Diğer

- Çizimler ekranında numaralar telefonda da yapının üstündedir; EasyAnat'ta çizgi ucunda durur (337).
- Diğer menüsünde bizde olup EasyAnat'ta olmayan satırlar vardır: Voksel ve Küp görünümü, Kaynaklar ve lisans, Hata bildir.

## Ölçümler

- İlk açılış (Keşfet, hafif iskelet modeli): 53 dosya, sıkıştırılmadan 3,43 MB; en büyükleri hafif iskelet modeli (1,04 MB), yapı verisi (0,99 MB) ve three.js (0,75 MB). Dış sunucuya istek yok (`KARARLAR.md`, 493 ve 507).
- Sınamalar: 358 sınama geçiyor, tip denetimi ve `npm run dogrula` temiz (`Veri geçerli.`).
