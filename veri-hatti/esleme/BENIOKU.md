# Eşleme tabloları

Bu klasördeki tablolar, Z-Anatomy modelindeki nesneleri Anatomia Turcica'nın yapı kimliklerine bağlar. Z-Anatomy'nin nesne adlarını ve TA2 tablosundaki kimlikleri içerdikleri için **CC BY-SA 4.0** ile paylaşılır; depodaki öbür dosyalardan (kendi içeriğimizden) ayrı tutulur.

Atıf: "Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0" ve "BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan". Ayrıntı depo kökündeki `LISANSLAR.md` dosyasındadır.

Her model dosyasının bir tablosu vardır ve tablonun adı model adıyla başlar: `iskelet-esleme.csv`, `site/modeller/iskelet-hafif.glb` ve `iskelet-ayrintili.glb` dosyalarının tablosudur.

## Sütunlar

| Sütun | İçerik |
|---|---|
| `z_anatomy_adi` | Z-Anatomy'deki nesnenin adı, taraf soneki (`.r`, `.l`) olmadan |
| `islem` | `al`: yapı olarak alınır. `birlestir`: aynı kimliği taşıyan satırlar tek ağda toplanır. `disarida`: bu modele alınmaz |
| `yapi_id` | Yapının kimliği (`site/veri/yapilar.json` içindeki `id`) |
| `taraf` | `cift`: sağ ve sol ayrı ağ. `tek`: tek yapı |
| `z_anatomy_ta2` | Z-Anatomy tablosundaki TA2 kimliği. Yapının kayıttaki TA2 kimliği yapı tablosunda (`veri-hatti/yapilar/`) yazar |
| `not` | Birleştirme ya da dışarıda bırakma gerekçesi |

`veri-hatti/disa-aktar.py` modeli bu tabloya göre üretir; `npm run dogrula` tablodaki her yapının kaydı olduğunu denetler.
