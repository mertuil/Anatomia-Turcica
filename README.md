# Anatomia Turcica

Tüm vücudu kapsayan, ücretsiz, Türkçe etkileşimli 3B anatomi platformu. Her yapının adı üç dilde gösterilir: Latince (Terminologia Anatomica), Türkçe ve İngilizce. Tıp, diş hekimliği, fizyoterapi ve sağlık bilimleri öğrencileri için hazırlanıyor.

**Durum:** Geliştirme aşamasında, henüz yayında değil. Yayın adresi https://turcica.mertocak.com olacak. İlk dilim (iskelet sahnesi, üç dilli ad kartı, "Göster" quizi) depoda kuruludur; adlar ve kart metinleri onay beklediği için yayına çıkmadı.

## Hedeflenen içerik

- **3B model:** Kemikler, eklemler, kaslar, damarlar, sinirler ve organlar. Katmanlar açılıp kapatılır; tıklanan yapının adı ve kartı açılır.
- **Üç dilli terimler:** Her yapının Latince, Türkçe ve İngilizce adı. Hangisinin öne çıkacağını kullanıcı seçer.
- **Yapı kartları:** Kısa özet, konum, komşuluklar, damar ve sinirler, görev ve klinik bilgiler. Metinler özgündür ve kaynak gösterilerek yazılır.
- **Quiz:** Adı verilen yapıyı model üzerinde gösterme. İlerleme tarayıcıda saklanır, hesap gerekmez.
- **Sonraki aşamalar:** Kesit görünümü, kemik işaretleri, kas yapışma yerleri, görüntüleme (BT ve MR) ve eklem hareketleri.

Platform eğitim amaçlıdır; tanı ve tedavi kararlarında kullanılamaz.

## Depo düzeni

| Yol | İçerik |
|---|---|
| `site/` | Sayfanın kendisi: kod ve arayüz (`js/`, `css/`), yapı verisi (`veri/`), modeller (`modeller/`), three.js (`kitaplik/`) |
| `sema/` | Veri şemaları ve örnek kayıtlar |
| `veri-hatti/` | Model ve terim verisini üreten betikler, eşleme ve terim tabloları, kullanılan kaynak sürümleri |
| `sinama/` | Sınamalar |
| `belgeler/` | Kararlar, yol haritası, ilk dilim planı, veri şeması, veri hattı, yayın, ad onay tablosu |
| `LISANSLAR.md` | Kaynaklar, lisans yükümlülükleri ve atıflar |

Başlamak için sırayla: [belgeler/KARARLAR.md](belgeler/KARARLAR.md), [belgeler/YOL-HARITASI.md](belgeler/YOL-HARITASI.md), [belgeler/ILK-DILIM.md](belgeler/ILK-DILIM.md).

## Yerelde çalıştırma

Sayfanın derleme adımı yoktur; `site/` klasörü olduğu gibi çalışır. Depo kökünde küçük bir yerel sunucu açılır:

```bash
python3 -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000/site/` açılır. Bu görünüm yayındaki gibidir: yalnız onaylanmış kayıtlar adıyla görünür. Taslakları da görmek için adrese `?taslak=1` eklenir (`http://localhost:8000/site/?taslak=1`). İngilizce arayüz `?dil=en` ile açılır.

Denetimler için Node.js 22 yeterlidir; paket kurmak gerekmez:

```bash
npm test
```

```bash
npm run dogrula
```

İlki sınamaları çalıştırır. İkincisi veri dosyasını şemaya, model dosyalarına ve ilk açılış boyutu sınırına karşı denetler. Modeli yeniden üretmek için gerekenler (Blender, gltfpack) [belgeler/VERI-HATTI.md](belgeler/VERI-HATTI.md) dosyasında yazar.

## Kaynaklar ve lisans

© 2026 Mert Ocak. Platformun kendi içeriği (kart metinleri, Türkçe adlar, quiz içeriği, görseller ve içerik verisi) için tüm haklar saklıdır; platform kişisel çalışma için ücretsiz kullanılabilir. Kod CC BY-SA 4.0 ile paylaşılır.

3B modeller Z-Anatomy ve BodyParts3D'den türetilir ve CC BY-SA 4.0 ile paylaşılır. Latince ve İngilizce terimler Terminologia Anatomica 2'ye dayanır. Her parçanın lisansı ve istenen atıf [LISANSLAR.md](LISANSLAR.md) dosyasındadır.

## Hazırlayan

Doç. Dr. Mert Ocak · [mertocak.com](https://mertocak.com) · ORCID [0000-0001-6832-6208](https://orcid.org/0000-0001-6832-6208)

---

## English

**Anatomia Turcica** is a free, interactive 3D atlas of whole-body human anatomy in Turkish, with every term shown in Latin (Terminologia Anatomica), Turkish and English. It is in development and not yet published. Original content (texts, Turkish terms, quizzes, images and content data) is © 2026 Mert Ocak, all rights reserved; the platform is free for personal study. The code is shared under CC BY-SA 4.0. The 3D models are derived from Z-Anatomy and BodyParts3D and shared under CC BY-SA 4.0; sources, licences and required attributions are listed in [LISANSLAR.md](LISANSLAR.md). For education only; not for diagnosis or treatment.
