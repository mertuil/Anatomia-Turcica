# Veri şeması

Yapı kayıtlarının biçimi. Makinece okunan tanım `sema/yapilar.schema.json`, örnek kayıtlar `sema/ornek/yapilar.ornek.json` dosyasındadır. Alan adları, sahibinin Oyun Tabanlı Kas Öğrenme Simülatörü'ndeki veriyle aynı dildedir; iki veri kümesi kimlikler üzerinden birbirine bağlanabilir.

Yapı dosyaları kendi içeriğimizdir (tüm hakları saklıdır). CC BY-SA kaynaklı veri bu dosyalara karıştırılmaz; Latince ve İngilizce adlar FIPAT'ın TA2 belgelerinden alınır.

## Dosya

```json
{ "surum": 1, "yapilar": [] }
```

## Yapı kaydı

| Alan | Zorunlu | Açıklama |
|---|---|---|
| `id` | evet | Kimlik. Küçük harf, rakam ve alt çizgi; Latince ada dayanır; taraf içermez. Örnek: `femur`, `levator_scapulae` |
| `ta2` | hayır | TA2 kimliği (sayı). TA2'de karşılığı yoksa `null` |
| `tur` | evet | `kemik`, `kemik-bolumu`, `kikirdak`, `dis`, `eklem`, `bag`, `kas`, `arter`, `ven`, `sinir`, `lenf`, `organ`, `bez`, `bolge`, `grup`, `diger`. `grup`, modeli olmayan üst başlıktır (örnek: Costae verae); TA2'nin sınıf terimlerini taşır |
| `sistem` | evet | `iskelet`, `eklem`, `kas`, `dolasim`, `sinir`, `solunum`, `sindirim`, `urogenital`, `endokrin`, `lenf`, `duyu`, `deri` |
| `bolge`, `altBolge` | hayır | Kısa çizgili bölge adları. Örnek: `alt-ekstremite`, `uyluk` |
| `ust` | hayır | Üst yapının kimliği ya da `null` |
| `taraf` | evet | `cift` (sağ ve sol ayrı ağ) ya da `tek` |
| `ad` | evet | `la` (zorunlu), `kisa`, `tr`, `en` |
| `esanlam` | hayır | Dile göre eş anlamlılar: `la`, `tr`, `en` listeleri. Aramada ve quiz cevaplarında kabul edilir |
| `model` | hayır | `dosya` (GLB'nin adı) ve `aglar` (o dosyadaki ağ adları) |
| `kart` | hayır | Kart metinleri ve kartın kendi onayı |
| `kitle` | hayır | Hedef kitle etiketleri. Kas simülatöründe kullanılanlar: `tip`, `dis`, `fzt` |
| `kaynak` | hayır | Dayanılan kaynaklar: `eser` ve `sayfa` |
| `dogrulandi` | evet | Adların, türün ve model eşlemesinin sahibince onaylandığını gösterir |
| `not` | hayır | Düzenleme notu; yayınlanmaz |

## Kart

Bölümler Baş-Boyun Anatomi Atlası'ndaki kartlarla aynıdır. Her bölüm `tr` ve isteğe bağlı `en` metni taşır.

| Alan | Bölüm |
|---|---|
| `kisaca` | Kısaca |
| `konum` | Konum |
| `komsuluk` | Komşuluklar |
| `sinirDamar` | İnnervasyon ve beslenme |
| `gorev` | Görev |
| `kesitte` | Kesitte tanıma |
| `klinik` | Klinik |
| `dogrulandi` | Kart metninin sahibince onaylandığını gösterir (zorunlu) |

## Kurallar

- İki ayrı onay vardır. `dogrulandi` adlar ve model eşlemesi içindir; `kart.dogrulandi` kart metni içindir. Böylece adlar erken yayınlanır, kartlar onaylandıkça eklenir.
- Yayın sürümü yalnız `dogrulandi: true` olan kayıtları kullanır. Kart metni ayrıca `kart.dogrulandi: true` ise gösterilir. Taslaklar yalnız geliştirme görünümünde (`?taslak=1`) görünür.
- `kart.dogrulandi: true` olan kayıtta en az bir `kaynak` bulunur.
- `taraf: "cift"` olan kayıtta `model.aglar` içinde `_sag` ve `_sol` ile biten en az birer ağ bulunur.
- Kimlik bir kez verildikten sonra değişmez; ilerleme kayıtları ve bağlantılar kimliğe dayanır.
- `ad.la` TA2'nin terimidir. Yerleşik kullanım farklıysa `esanlam.la` içinde tutulur (örnek: `ad.la` Os femoris, `esanlam.la` Femur). Hangisinin öne çıkacağı açık karardır.

## Doğrulama

Şema JSON Schema 2020-12 ile yazılmıştır. Örnek dosya şu komutla denenir (Python `jsonschema` paketi gerekir):

```bash
python3 -c "import json, jsonschema; s = json.load(open('sema/yapilar.schema.json')); d = json.load(open('sema/ornek/yapilar.ornek.json')); jsonschema.Draft202012Validator(s).validate(d); print('gecerli')"
```

İlk dilimde bu denetim, depoda bağımlılık gerektirmeyen bir betiğe taşınır ve her veri değişikliğinde çalıştırılır.
