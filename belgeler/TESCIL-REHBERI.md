# Tescil, Telif Kanıtı ve Akademik Atıf Rehberi

Platform **tamamen ücretsiz** kalsa da emeğin, markanın ve özgün Türkçe içeriğin izinsiz sahiplenilmesini önlemek için izlenecek somut hukuki ve akademik koruma adımları aşağıdadır (`KARARLAR.md`, 519).

> **Neden patent / faydalı model değil?** 6769 sayılı Sınai Mülkiyet Kanunu uyarınca salt yazılımlar ve bilginin sunum biçimleri patent kapsamı dışındadır (Madde 82/2); faydalı model ise yalnız mekanik/fiziksel ürünlere verilir (Madde 142/3). Buna karşılık **marka**, **telif (FSEK)**, **zaman damgası** ve **akademik DOI** çok daha güçlü ve geçerli koruma sağlar.

---

## 1. TürkPatent Marka Tescili (`Anatomia Turcica` + Logo)

- **Kapsam:** Platform adı (`Anatomia Turcica`) ve özgün amblem (logo) birlikte veya ayrı ayrı tescil ettirilebilir.
- **Önerilen Nice sınıfları:**
  - **Sınıf 9:** İndirilebilir/çevrim içi eğitim yazılımları, bilgisayar uygulamaları
  - **Sınıf 41:** Çevrim içi eğitim hizmetleri, etkileşimli eğitim materyali yayıncılığı
  - **Sınıf 42:** Yazılım geliştirme ve barındırma hizmetleri
- **Hazırlık:** Siyah-beyaz (tek renk) vektör SVG + yüksek çözünürlüklü PNG amblem (`site/gorsel/simge.svg`).

---

## 2. Kriptografik Telif Kanıtı ve Zaman Damgası (5846 sayılı FSEK)

Özgün Türkçe içerikler (`site/veri/kartlar.json`, `adlar.json`, `levhalar.json`, `hareketler.json`, `quiz-yolu.json`) doğduğu anda FSEK kapsamında korunur; kesin tarih delili ve kopya tespiti için şu komut kullanılır:

```bash
node araclar/telif-ozeti.mjs uret
```

Komut depo dışındaki `/Users/mertocak/Documents/anatomia-turcica-kart-hatti/telif-kanit/` klasörüne iki dosya üretir:
1. **`telif-ozeti-YYYY-AA-GG.txt`:** Tüm korumalı dosyaların SHA-256 özetlerini, kayıt sayılarını ve paket özetini içerir. **TÜBİTAK KamuSM Zaman Damgası** uygulamasıyla mühürlemek veya **Kültür ve Turizm Bakanlığı İsteğe Bağlı Kayıt-Tescil** başvurusuna eklemek için doğrudan kullanılır.
2. **`telif-parmak-izi-YYYY-AA-GG.json`:** Tüm kartların 5 sözcüklü kayan pencere (shingle) parmak izi dizinidir. Şüpheli bir site, PDF ya da soru bankası metni kopyaladıysa aşağıdaki komut saniyeler içinde birebir eşleşme yüzdesini ve hangi kartların kopyalandığını raporlar:

```bash
node araclar/telif-ozeti.mjs karsilastir <supheli-dosya>
```

---

## 3. Zenodo DOI ve Akademik Öncelik Kanıtı

Depo kökünde `CITATION.cff` dosyası hazırdır (GitHub sayfasında "Cite this repository" kutusunu ve Zenodo üstverisini otomatik doldurur):

1. [zenodo.org](https://zenodo.org/) üzerinde GitHub hesabıyla oturum açıp `Settings → GitHub` altından `mertuil/Anatomia-Turcica` deposunu etkinleştirin (`v1.0.0` GitHub Release açıldığında kalıcı DOI üretilir).
2. Kararlı sürümün ardından yöntemi ve pedagojik yapıyı anlatan makalenin (*Anatomical Sciences Education*, *Surgical and Radiologic Anatomy* veya *BMC Medical Education*) yöntem bölümünde DOI'ye ve `https://turcica.mertocak.com` adresine atıf verin.
