# Veri şeması

Sayfanın verisi `site/veri/` altında üç dosyada durur. Ayrımın nedeni lisanstır: lisans sınırı dosya sınırıdır (`KARARLAR.md`, 36. karar).

| Dosya | İçerik | Lisans | Şema |
|---|---|---|---|
| `yapilar.json` | Yapının temel bilgisi: kimlik, TA2 kimliği, tür, sistem, bölge, taraf, Latince ve İngilizce ad, model eşlemesi | CC BY-SA 4.0 (Z-Anatomy'den türetilir) | `sema/yapilar.schema.json` |
| `adlar.json` | Türkçe adlar, ad kalıpları, kalıpla kurulmuş Latince ve İngilizce adlar, TA2 satırında olmayan yerleşik eş anlamlılar | © Tüm hakları saklıdır | `sema/adlar.schema.json` |
| `kartlar.json` | Kart metinleri ve kaynakları | © Tüm hakları saklıdır | `sema/kartlar.schema.json` |

Üç dosya yapı kimliğiyle (`id`) birbirine bağlanır; sayfa açılırken birleştirilir (`site/js/veri.js`, `yapilariBirlestir`). Örnek kayıtlar `sema/ornek/` altındadır; şemalar ve örnekler kod sayıldığı için örneklerde yer tutucu metin kullanılır. Alan adları, sahibinin Oyun Tabanlı Kas Öğrenme Simülatörü'ndeki veriyle aynı dildedir; iki veri kümesi kimlikler üzerinden bağlanabilir.

## Üç ayrı durum

Bir yapıda birbirinden bağımsız üç durum vardır (`KARARLAR.md`, 49. karar):

| Durum | Alan | Kim işaretler | Ne demek |
|---|---|---|---|
| Latince ve İngilizce adın denetimi | `yapilar.json` → `denetlendi` | Geliştirme oturumu (üretim betiği) | Ad, FIPAT'ın TA2 belgesindeki satırla karşılaştırıldı |
| Türkçe adın onayı | `adlar.json` → `adlar[].dogrulandi` | Sahibi | Türkçe ad yayınlanabilir |
| Kalıbın onayı | `adlar.json` → `kaliplar[].dogrulandi` | Sahibi | O kalıpla kurulan bütün Latince ve İngilizce adlar yayınlanabilir |
| Kart metninin onayı | `kartlar.json` → `kartlar[].dogrulandi` | Sahibi | Kart metni yayınlanabilir |

Sahibinin onay bayraklarını yalnız sahibi çevirir; onay listesi verirse bayrak onun adına çevrilir.

## yapilar.json

Dosya elle düzenlenmez; `npm run uret` ile `veri-hatti/yapilar/*.csv` tablolarından ve terim tablolarından üretilir (`VERI-HATTI.md`). Her kayıt tek satırdır.

```json
{ "surum": 2, "lisans": "CC BY-SA 4.0", "atif": "...", "yapilar": [] }
```

| Alan | Zorunlu | Açıklama |
|---|---|---|
| `id` | evet | Kimlik. Küçük harf, rakam ve alt çizgi; Latince ada dayanır; taraf içermez. Örnek: `femur`, `levator_scapulae` |
| `ta2` | evet | TA2 kimliği (sayı). TA2'de tekil terimi yoksa `null` |
| `tur` | evet | `kemik`, `kemik-bolumu`, `kikirdak`, `dis`, `eklem`, `bag`, `kas`, `arter`, `ven`, `sinir`, `lenf`, `organ`, `bez`, `bolge`, `grup`, `diger`. `grup`, modeli olmayan üst başlıktır (örnek: Costae verae) |
| `sistem` | evet | `iskelet`, `eklem`, `kas`, `dolasim`, `sinir`, `solunum`, `sindirim`, `urogenital`, `endokrin`, `lenf`, `duyu`, `deri` |
| `bolge`, `altBolge` | hayır | Kısa çizgili bölge adları. Örnek: `alt-ekstremite`, `uyluk` |
| `ust` | hayır | Üst yapının kimliği ya da `null` |
| `taraf` | evet | `cift` (sağ ve sol ayrı ağ) ya da `tek` |
| `ad` | hayır | TA2 terimi: `la` ve `en`. `ta2` boşsa bu alan yoktur (ad kalıpla kurulur ve `adlar.json` içinde durur). İngilizce ad TA2'nin Birleşik Krallık sütunudur |
| `esanlam` | hayır | TA2 satırındaki eş anlamlılar: `la`, `en` listeleri. ABD yazımı farklıysa İngilizce listenin başındadır |
| `model` | hayır | `dosya` (model adı; `site/modeller/<dosya>-hafif.glb` ve `-ayrintili.glb`) ve `aglar` (o dosyadaki ağ adları) |
| `denetlendi` | evet | Ad FIPAT belgesiyle karşılaştırıldıysa `true`. Yalnız TA2 kimliği `veri-hatti/terimler/ta2-fipat.csv` tablosunda bulunan kayıtlarda `true` olur |

## adlar.json

```json
{ "surum": 1, "haklar": "...", "kaliplar": [], "adlar": [] }
```

**Kalıp** (`kaliplar[]`): TA2'de tekil terimi olmayan yapıların adlarının nasıl kurulduğu.

| Alan | Zorunlu | Açıklama |
|---|---|---|
| `id` | evet | Kalıbın kimliği; küçük harf ve kısa çizgi. Örnek: `costa`, `vertebra-thoracica` |
| `ad`, `ornek`, `aciklama` | depoda evet | Başlık, örnek ad ve kalıbın dayandığı TA2 terimi. Onay tablosu içindir; yayın kopyasına çıkmaz |
| `dogrulandi` | evet | Kalıbın sahibince onaylandığını gösterir |

**Ad kaydı** (`adlar[]`):

| Alan | Zorunlu | Açıklama |
|---|---|---|
| `id` | evet | Yapının kimliği (`yapilar.json` içindeki `id`) |
| `tr` | hayır | Türkçe ad |
| `dogrulandi` | evet | Türkçe adın sahibince onaylandığını gösterir |
| `kalip`, `la`, `en` | birlikte | Kalıpla kurulmuş Latince ve İngilizce ad; yalnız `ta2` boş olan yapıda |
| `yakinTa2` | hayır | Kurulmuş adın dayandığı en yakın TA2 teriminin kimliği |
| `kisa` | hayır | Kısa ad (C3, T1, L5) |
| `esanlam` | hayır | `la`, `tr`, `en` listeleri. Latince ve İngilizce olanlar TA2 satırında bulunmayan yerleşik adlardır (Femur, Kneecap) |
| `kitle` | hayır | Hedef kitle etiketleri: `tip`, `dis`, `fzt`. Yoksa yapı bütün kitlelere açıktır |
| `not` | hayır | Düzenleme notu; yayınlanmaz |

## kartlar.json

```json
{ "surum": 1, "haklar": "...", "kartlar": [] }
```

Bölümler Baş-Boyun Anatomi Atlası'ndaki kartlarla aynıdır. Her bölüm `tr` ve isteğe bağlı `en` metni taşır.

| Alan | Bölüm |
|---|---|
| `id` | Yapının kimliği (zorunlu) |
| `kisaca` | Kısaca |
| `konum` | Konum |
| `komsuluk` | Komşuluklar |
| `sinirDamar` | İnnervasyon ve beslenme |
| `gorev` | Görev |
| `kesitte` | Kesitte tanıma |
| `klinik` | Klinik |
| `kaynak` | Dayanılan kaynaklar: `eser` ve `sayfa` |
| `dogrulandi` | Kart metninin sahibince onaylandığını gösterir (zorunlu) |
| `not` | Düzenleme notu; yayınlanmaz |

## Kurallar

- **Yayın görünümü** (`KARARLAR.md`, 48. karar): adı yayınlanabilen her yapı seçilebilir, aranabilir ve quizde sorulabilir. Ad yayınlanabilir sayılır: TA2 terimi denetlenmişse (`denetlendi: true`) ya da kalıbı onaylanmışsa. Öbür yapılar gri bağlam olarak çizilir. Türkçe ad yalnız onaylıysa görünür; değilse terim dili Türkçe seçiliyken Latince ad gösterilir. Taslakların hepsi yalnız `?taslak=1` ile görünür.
- **Yayın kopyası** (42. karar): `veri-hatti/yayin-verisi.mjs` üç dosyayı süzer. Denetlenmemiş adlar, onaylanmamış Türkçe adlar, onaylanmamış kalıpla kurulmuş adlar, onaylanmamış kartlar ve düzenleme notları kopyaya girmez; yapı kaydı ve model eşlemesi kalır.
- Onaylı kartta en az bir `kaynak` bulunur.
- `taraf: "cift"` olan kayıtta `model.aglar` içinde `<id>_sag` ve `<id>_sol` bulunur; tek yapıda ağın adı kimliğin kendisidir.
- Kimlik bir kez verildikten sonra değişmez; ilerleme kayıtları ve bağlantılar kimliğe dayanır.
- `ad.la` TA2'nin terimidir. Yerleşik kullanım farklıysa eş anlamlılarda tutulur (örnek: `ad.la` Os femoris, eş anlamlı Femur) ve aramada, quiz cevaplarında kabul edilir (19 ve 38. kararlar).
- Her kaydın adı bulunur: ya `yapilar.json` içinde TA2 terimi, ya `adlar.json` içinde kalıpla kurulmuş ad. Tabloda karşılığı olmayan ve bir kalıba oturmayan nesneye ad uydurulmaz (47. karar).

## Doğrulama

```bash
npm run dogrula
```

Betik (`veri-hatti/dogrula.mjs`) üç dosyayı şemalarına karşı denetler (bağımlılık gerektirmeyen `veri-hatti/sema-dogrula.mjs` ile), `yapilar.json` dosyasının üretim betiğinin çıktısıyla aynı olduğuna, kimliklere, üst bağlantılara, ağ adlarına, terim tablolarına, model dosyalarına ve boyut bütçesine bakar. Aynı denetimler `npm test` içinde de çalışır.
