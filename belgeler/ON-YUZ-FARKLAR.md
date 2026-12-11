# Ön yüz: EasyAnat'la kalan farklar

8. fazın bitiş ölçütü için yazıldı (10 Aralık 2026). Her ekran EasyAnat'taki karşılığıyla yan yana karşılaştırıldı; düzen, menüler ve davranış sahibinin kararıyla ona yakındır (`KARARLAR.md`, 296). Kod, simgeler, metinler, sorular ve modeller bizimdir; bu yüzden görünüş birebir değildir. Aşağıdakiler bilerek bırakılan ya da sonraya kalan farklardır.

## Bütün ekranlar

- **Hesap ve giriş yok.** İlerleme tarayıcıda saklanır. Giriş ayrı bir fazdır; başlamadan önce sahibine plan getirilir (308).
- **İnternetsiz çalışma yok.** 9. fazdır. "Ana ekrana ekle" var, ama sayfa internetsiz açılmaz (314).
- **Ad ve logo bizimdir;** renkler kendi temamızdır, açık ve koyu görünüm vardır.
- **Telefonda üst çubukta "Hakkında" düğmesi yok;** yer olmadığı için 480 pikselden dar ekranda Diğer menüsüne geçer (314).

## Keşfet

- Kaynak modelde ağı olmayan yapılar eksiktir (`EKSIK-YAPILAR.md`; açık karar 38).
- Kart metinleri ve Türkçe adlar sahibinin onayıyla yayına girer; onaylanmamış kart bölümü gösterilmez. Kemik, damar, sinir, organ ve diş kartları henüz yoktur (`HEDEF-OZELLIKLER.md`).
- Kartta klinik notlar yalnız onaylı kartta, notu varsa çıkar; şu an üç kartta vardır (314).

## Görüntüleme

- Yalnız elimizdeki açık lisanslı BT ve MR setleri vardır; beyin ve diz MR'ı, etiketsiz normal incelemeler ve kadavra kesit fotoğrafları yoktur (`HEDEF-OZELLIKLER.md`).
- EasyAnat'taki "Ayrıntılı" düğmesi (akciğer segmentleri gibi ince etiketler) yoktur; setlerimizde ayrıntılı etiket katmanı yoktur.
- EasyAnat'ta seçili yapının kutusunda eş adlar ("Also: ...") yazar; bizde eş ad verisi olmadığı için yazmaz. Bizde kutuda "Kartı aç" düğmesi de vardır.
- Bizde ayrıca Voksel (3B) ve görüntüleme quizi vardır; EasyAnat'ta "Normal exams" ve "Real sections" vardır, bizde yoktur (yukarıdaki madde).

## Quiz

- Dersler, üç aşama ve "Bunu biliyorum" kuruldu (317); aşamalar EasyAnat'taki gibi tam ekran oynanır, kendi soru biçimleri ve sonuç kartıyla (318).
- Ad yazmada ekran klavyesi yoktur; telefonun kendi klavyesi açılır.
- Ustalaş'ta ad yazılırken model kendi kendine dönmez.
- Tanıtmadaki not ve "Klinikte" kutusu yalnız onaylı kart metninden gelir; bugün onaylı kısa not yoktur, "Klinikte" yalnız üç kasta vardır.
- Ders turu yarıda bırakılınca saklanmaz (EasyAnat'taki gibi); bizde ünite, günlük ve serbest turlar sürdürülebilir.
- Rütbe adları (EasyAnat'ta "Med student" gibi) yoktur; bizde düzey numarası vardır (187).
- Türkiye'deki sınavlara dönük soru biçimleri henüz yoktur.

## Diğer

- Çizim listesinde küçük resimler yoktur: çizimler modelden tarayıcıda çizilir, depoda görüntü dosyası olarak durmaz. Küçük resimleri bir kez çizip depoda tutmak lisans metnini değiştirir; sahibinin kararını bekliyor (313, 337).
- Çizimler ekranında numaralar telefonda da yapının üstündedir; EasyAnat'ta çizgi ucunda durur (337).
- Diğer menüsünde bizde olup EasyAnat'ta olmayan satırlar vardır: Voksel ve Küp görünümü, Kaynaklar ve lisans, Hata bildir.

## Ölçümler

- İlk açılış (Keşfet, hafif iskelet modeli): 46 dosya, sıkıştırılmadan 3,1 MB; en büyükleri hafif iskelet modeli (1,0 MB), yapı verisi (0,7 MB) ve three.js (0,75 MB). Dış sunucuya istek yok.
- Sınamalar: 321 sınama geçiyor, tip denetimi temiz.
