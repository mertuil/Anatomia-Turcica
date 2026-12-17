# Anatomia Turcica

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25319227.svg)](https://doi.org/10.5281/zenodo.25319227)

Tüm vücudu kapsayan, ücretsiz, Türkçe etkileşimli 3B anatomi platformu. Her yapının adı üç dilde gösterilir: Latince (Terminologia Anatomica), Türkçe ve İngilizce. Tıp, diş hekimliği, fizyoterapi ve sağlık bilimleri öğrencileri için hazırlanıyor.

**Durum:** Geliştirme aşamasında. 9 Aralık 2026'dan beri https://turcica.mertocak.com adresinde yayında. Depoda iskelet, eklemler ve bağlar, kaslar, dolaşım (kalp, arterler, venler), lenf sistemi, beyinle birlikte sinir sistemi, solunum, sindirim, ürogenital ve endokrin sistemler ile duyu organları kuruludur; yapılar Latince ve İngilizce adlarıyla seçilebilir. Katman paneli (sistemler, alt katmanlar, saydamlık), üç dilli ad kartı ve sahnedeki yapılardan soran "Göster" quizi çalışır. Hazır sistem ve bölge sahneleri, iki yapıyı karşılaştırma, sahnedeki yapıların listesi, açık ve koyu görünüm ve hata bildirme bağlantısı da kuruludur. Kas seçilince origo ve insersiyo alanları kemik üzerinde görünür; kemiğin kartında ona tutunan kaslar listelenir. Kemik seçilince işaretleri kemik üzerinde noktalar ve kartta liste olarak görünür. Üst ve alt ekstremitenin 99 kasının kartında sahibinin kas simülatöründen gelen origo, insersiyo, sinir ve hareket bilgisi vardır. Türkçe adlar ve öbür kart metinleri onay bekler.

## Hedeflenen içerik

- **3B model:** Kemikler, eklemler, kaslar, damarlar, sinirler ve organlar. Katmanlar açılıp kapatılır; tıklanan yapının adı ve kartı açılır.
- **Üç dilli terimler:** Her yapının Latince, Türkçe ve İngilizce adı. Türkçe arayüzde Latince ad öne çıkar, onaylı Türkçe ad altında durur; İngilizce arayüzde İngilizce ad öne çıkar.
- **Yapı kartları:** Kısa özet, konum, komşuluklar, damar ve sinirler, görev ve klinik bilgiler. Metinler özgündür ve kaynak gösterilerek yazılır.
- **Quiz:** Adı verilen yapıyı model üzerinde gösterme. İlerleme tarayıcıda saklanır, hesap gerekmez.
- **Sonraki aşamalar:** Kesit görünümü, görüntüleme (BT ve MR) ve eklem hareketleri.

Platform eğitim amaçlıdır; tanı ve tedavi kararlarında kullanılamaz.

## Depo düzeni

| Yol | İçerik |
|---|---|
| `site/` | Sayfanın kendisi: kod ve arayüz (`js/`, `css/`), veri (`veri/`: yapılar, adlar, kartlar, kas yapışma alanları, kemik işaretleri), modeller (`modeller/`), three.js (`kitaplik/`) |
| `sema/` | Veri şemaları ve örnek kayıtlar |
| `veri-hatti/` | Model ve terim verisini üreten betikler ve kural dosyaları, yapı, eşleme ve terim tabloları, kullanılan kaynak sürümleri |
| `sinama/` | Sınamalar |
| `tipler/` | Tip denetimi için bildirimler (yalnız geliştirme) |
| `belgeler/` | Kararlar, yol haritası, ilk dilim planı, veri şeması, veri hattı, yayın, ad onay tablosu, eksik yapılar için kaynak raporu |
| `LISANSLAR.md` | Kaynaklar, lisans yükümlülükleri ve atıflar |

Başlamak için sırayla: [belgeler/KARARLAR.md](belgeler/KARARLAR.md), [belgeler/YOL-HARITASI.md](belgeler/YOL-HARITASI.md), [belgeler/ILK-DILIM.md](belgeler/ILK-DILIM.md).

## Yerelde çalıştırma

Sayfanın derleme adımı yoktur; `site/` klasörü olduğu gibi çalışır. Depo kökünde küçük bir yerel sunucu açılır:

```bash
python3 -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000/site/` açılır. Bu görünüm yayındaki gibidir: yapılar Latince ve İngilizce adlarıyla seçilir, Türkçe adlar yalnız onaylıysa görünür. Taslakları da görmek için adrese `?taslak=1` eklenir (`http://localhost:8000/site/?taslak=1`). İngilizce arayüz `?dil=en` ile açılır.

Sınamalar ve veri doğrulaması için Node.js 22 yeterlidir; paket kurmak gerekmez:

```bash
npm test
```

```bash
npm run dogrula
```

İlki sınamaları çalıştırır. İkincisi veri dosyalarını şemalarına, terim tablolarına, model dosyalarına ve ilk açılış boyutu sınırına karşı denetler. Tip denetimi (`npm run tip`) ve modeli yeniden üretmek için gerekenler (`npm install` ile gelen geliştirme araçları, Blender) [belgeler/VERI-HATTI.md](belgeler/VERI-HATTI.md) dosyasında yazar.

## Kaynaklar ve lisans

© 2026 Mert Ocak. Platformun kendi içeriği (kart metinleri, Türkçe adlar, quiz içeriği, görseller ve içerik verisi) için tüm haklar saklıdır; platform kişisel çalışma için ücretsiz kullanılabilir. Kod CC BY-SA 4.0 ile paylaşılır.

3B modeller Z-Anatomy ve BodyParts3D'den türetilir ve CC BY-SA 4.0 ile paylaşılır. Latince ve İngilizce terimler Z-Anatomy'nin TA2 tablosundan alınır ve Terminologia Anatomica 2 belgesiyle karşılaştırılır; yapı verisi de CC BY-SA 4.0 lisanslıdır. Her parçanın lisansı ve istenen atıf [LISANSLAR.md](LISANSLAR.md) dosyasındadır.

## Hazırlayan

Doç. Dr. Mert Ocak · [mertocak.com](https://mertocak.com) · ORCID [0000-0001-6832-6208](https://orcid.org/0000-0001-6832-6208)

---

## English

**Anatomia Turcica** is a free, interactive 3D atlas of whole-body human anatomy in Turkish, with every term shown in Latin (Terminologia Anatomica), Turkish and English. The platform is live at [turcica.mertocak.com](https://turcica.mertocak.com); cite release v0.1.2 (17 December 2026) using DOI [10.5281/zenodo.25319227](https://doi.org/10.5281/zenodo.25319227). Original content (texts, Turkish terms, quizzes, images and content data) is © 2026 Mert Ocak, all rights reserved; the platform is free for personal study. The code is shared under CC BY-SA 4.0. The 3D models are derived from Z-Anatomy and BodyParts3D and shared under CC BY-SA 4.0; sources, licences and required attributions are listed in [LISANSLAR.md](LISANSLAR.md). For education only; not for diagnosis or treatment.
