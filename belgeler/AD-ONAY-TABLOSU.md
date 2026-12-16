# Ad onay tablosu

Bu dosya `npm run ad-tablosu` ile `site/veri/yapilar.json` ve `site/veri/adlar.json` dosyalarından üretilir; elle düzenlenmez. Düzeltmeler veri dosyalarında yapılır, tablo yeniden üretilir.

**Durum:** 2014 kayıt (1762 yapı, 252 grup başlığı).

- Latince ve İngilizce ad: 1901 kayıt FIPAT'ın TA2 belgesiyle denetlendi, 0 kayıt denetlenmedi, 113 kayıt kalıpla kuruldu.
- Türkçe ad: 368 onaylı, 0 taslak, 1646 kayıtta henüz yok.
- Adı olmayan kayıt: 2 (`baglam_sulcus_occipitalis_anterior`, `baglam_regio_subcentralis`).

## Neye bakılacak

1. **Türkçe ad.** "Durum" sütununda "Türkçe onaylı" yazmayan bütün Türkçe adlar taslaktır ve yayına çıkmaz. Yanlış ya da tercih edilmeyen ad düzeltilir.
2. **Kalıpla kurulmuş adlar.** "Durum" sütununda "kalıp" yazan yapıların TA2'de tekil terimi yoktur; adları, yanındaki TA2 terimine sıra ya da konum eklenerek kurulmuştur. Kalıplar aşağıdaki tablodadır; onaylı bir kalıpla kurulan Latince ve İngilizce adlar yayındadır.
3. **Kalıpların İngilizce adları.** Kalıpla kurulan İngilizce ad, aynı sıranın yalın karşılığıdır (Third rib, Fourth lumbar vertebra). Latince kalıpla birlikte yayına girer; gözden geçirmeniz için bu tabloda durur (KARARLAR.md, 53).
4. **Eş anlamlılar.** Aramada kabul edilen öbür adlar. "TA2 satırında olmayan eş anlamlı" yazanlar TA2'nin o satırında yoktur; yerleşik kullanım olarak eklenmiştir (KARARLAR.md, 38).
5. **Kısa ad.** Omurlarda C1, T1, L1 gibi kısa adlar eş anlamlılar sütununun başında yazar.

Kalıpla kurulmamış Latince ve İngilizce adlar Z-Anatomy'nin TA2 tablosundan alınır ve FIPAT'ın TA2 belgesindeki satırla karşılaştırılır; yazımda FIPAT esastır. Bu adlar onay beklemez (KARARLAR.md, 36, 37 ve 46). Okunan satırlar ve sayfaları `veri-hatti/terimler/ta2-fipat.csv` dosyasındadır.

Onay için kimlikleri (ikinci sütun) ya da bölüm adını söylemek yeterlidir: "Kafatası bölümü onaylı, `os_zygomaticum` Türkçesi şöyle olsun" gibi.

## Kalıplar

| Kalıp | Başlık | Örnek | Nasıl kuruldu | Ad sayısı | Durum |
|---|---|---|---|---|---|
| `dens` | Dişler | Dens incisivus medialis superior; Dens premolaris primus inferior | Ad, TA2'nin diş türü terimine (906 Dens incisivus, 907 Dens caninus, 909 Dens premolaris, 910 Dens molaris, 911 Dens molaris tertius) dişin sırası ve çenesi eklenerek kuruldu. | 16 | onaylı |
| `vertebra-cervicalis` | Boyun omurları | Vertebra cervicalis III (C3) | Ad, TA2'deki 1055 Vertebra cervicalis VI (eş anlamlısı Vertebra C6) örneğine göre kuruldu. | 3 | onaylı |
| `vertebra-thoracica` | Göğüs omurları | Vertebra thoracica II (T2) | Ad, TA2'deki 1063 Vertebra thoracica prima (eş anlamlısı Vertebra thoracica I; İngilizce First thoracic vertebra, Vertebra T1) örneğine göre kuruldu. | 11 | onaylı |
| `vertebra-lumbalis` | Bel omurları | Vertebra lumbalis I (L1) | Ad, TA2'deki 1067 Vertebrae lumbales (eş anlamlıları Vertebrae lumbales I-V, Vertebrae L1-L5) ile 1063 Vertebra thoracica prima örneğine göre kuruldu. | 5 | onaylı |
| `costa` | Kaburgalar | Costa III | Ad, TA2'deki 1107 Costa prima (eş anlamlısı Costa I; İngilizce First rib, Rib 1) örneğine göre kuruldu. | 10 | onaylı |
| `cartilago-costalis` | Kaburga kıkırdakları | Cartilago costalis I | Ad, TA2'nin 1140 Cartilago costalis terimine kaburganın sırası eklenerek kuruldu (sıra yazımı 1107 Costa prima satırındaki Costa I örneğine göre). | 10 | onaylı |
| `os-metacarpi` | El tarak kemikleri | Os primum metacarpi | Ad, TA2'deki 1269 Os tertium metacarpi (eş anlamlısı Os III metacarpi; İngilizce Third metacarpal bone, Metacarpal 3) örneğine göre kuruldu. | 4 | onaylı |
| `phalanx-manus` | El parmak kemikleri | Phalanx proximalis pollicis; Phalanx media digiti III manus | Ad, TA2'nin 1277 Phalanx proximalis manus, 1278 Phalanx media manus ve 1279 Phalanx distalis manus terimlerine parmağın adı ya da sırası eklenerek kuruldu. | 14 | onaylı |
| `os-metatarsi` | Ayak tarak kemikleri | Os secundum metatarsi | Ad, TA2'deki 1500 Os primum metatarsi (eş anlamlısı Os I metatarsi; İngilizce First metatarsal bone) örneğine göre kuruldu. | 3 | onaylı |
| `phalanx-pedis` | Ayak parmak kemikleri | Phalanx proximalis hallucis; Phalanx distalis digiti V pedis | Ad, TA2'nin 1510 Phalanx proximalis pedis, 1511 Phalanx media pedis ve 1512 Phalanx distalis pedis terimlerine parmağın adı ya da sırası eklenerek kuruldu. | 14 | onaylı |
| `discus-intervertebralis` | Omurlar arası diskler | Discus intervertebralis C2-C3; Discus intervertebralis L5-S1 | Ad, TA2'nin 1684 Discus intervertebralis terimine diskin üstündeki ve altındaki omurun kısa adı eklenerek kuruldu. Kısa adlar TA2'deki Vertebra C6 (1055) ve Vertebrae L1-L5 (1067) eş anlamlılarının yazımına göre; sakrumun ilk omuru S1 olarak yazıldı. | 23 | onaylı |
| `incisura-costalis` | Göğüs kemiğinin kostal çentikleri (tek tek) | Incisura costalis III (Third costal notch) | Ad, TA2'nin 1136 Incisurae costales teriminin tekiline (Incisura costalis) çentiğe oturan kaburga kıkırdağının sırası eklenerek kuruldu; sıra yazımı Cartilago costalis kalıbındaki gibidir (1107 Costa prima satırındaki Costa I örneği). İngilizce ad Second costal cartilage örneğine göre. Gövdedeki II-VII. çentikler; I. çentik manubriumdadır. | 6 | onaylı |

## Kafatası (Cranium)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1 | `cranium` | Grup | 406 | Cranium | Cranium | Kafatası | EN: Skull | Türkçe onaylı |
| 2 | `os_frontale` | Kemik | 520 | Os frontale | Frontal bone | Alın kemiği | TR: Frontal kemik | Türkçe onaylı |
| 3 | `os_parietale` | Kemik, çift | 504 | Os parietale | Parietal bone | Yan kafa kemiği | TR: Parietal kemik; Duvar kemiği | Türkçe onaylı |
| 4 | `os_occipitale` | Kemik | 552 | Os occipitale | Occipital bone | Artkafa kemiği | TR: Oksipital kemik | Türkçe onaylı |
| 5 | `os_temporale` | Kemik, çift | 641 | Os temporale | Temporal bone | Şakak kemiği | TR: Temporal kemik | Türkçe onaylı |
| 6 | `os_sphenoideum` | Kemik | 584 | Os sphenoideum | Sphenoid bone | Sfenoid kemik | LA: Os sphenoidale · EN: Sphenoid; Sphenoidal bone · TR: Kama kemiği | Türkçe onaylı |
| 7 | `os_ethmoideum` | Kemik | 721 | Os ethmoideum | Ethmoid bone | Etmoid kemik | LA: Os ethmoidale · EN: Ethmoid; Ethmoidal bone · TR: Kalbur kemiği | Türkçe onaylı |
| 8 | `concha_nasalis_inferior` | Kemik, çift | 740 | Concha nasalis inferior | Inferior nasal concha bone | Alt burun konkası | EN: Inferior nasal turbinate | Türkçe onaylı |
| 9 | `os_lacrimale` | Kemik, çift | 744 | Os lacrimale | Lacrimal bone | Gözyaşı kemiği |  | Türkçe onaylı |
| 10 | `os_nasale` | Kemik, çift | 748 | Os nasale | Nasal bone | Burun kemiği |  | Türkçe onaylı |
| 11 | `vomer` | Kemik | 751 | Vomer | Vomer | Saban kemiği |  | Türkçe onaylı |
| 12 | `maxilla` | Kemik, çift | 756 | Maxilla | Maxilla | Üst çene kemiği | EN: Upper jaw · TR: Maksilla | TA2 satırında olmayan eş anlamlı: Upper jaw; Türkçe onaylı |
| 13 | `os_palatinum` | Kemik, çift | 798 | Os palatinum | Palatine bone | Damak kemiği |  | Türkçe onaylı |
| 14 | `os_zygomaticum` | Kemik, çift | 818 | Os zygomaticum | Zygomatic bone | Elmacık kemiği | EN: Zygoma; Malar bone; Cheekbone · TR: Zigomatik kemik | TA2 satırında olmayan eş anlamlı: Cheekbone; Türkçe onaylı |
| 15 | `mandibula` | Kemik | 835 | Mandibula | Mandible | Alt çene kemiği | EN: Lower jaw | TA2 satırında olmayan eş anlamlı: Lower jaw; Türkçe onaylı |
| 16 | `canalis_mandibulae` | Kemik bölümü, çift | 867 | Canalis mandibulae | Mandibular canal |  | LA: Canalis alveolaris inferior · EN: Inferior alveolar canal |  |

## Dil kemiği (Os hyoideum)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 17 | `os_hyoideum` | Kemik | 876 | Os hyoideum | Hyoid bone | Dil kemiği | TR: Hiyoid kemik | Türkçe onaylı |

## Kulak kemikçikleri (Ossicula auditus)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 18 | `ossicula_auditus` | Grup | 880 | Ossicula auditus | Auditory ossicles | Kulak kemikçikleri | LA: Ossicula auditoria; Ossicula auditiva | Türkçe onaylı |
| 19 | `malleus` | Kemik, çift | 881 | Malleus | Malleus | Çekiç kemiği |  | Türkçe onaylı |
| 20 | `incus` | Kemik, çift | 888 | Incus | Incus | Örs kemiği |  | Türkçe onaylı |
| 21 | `stapes` | Kemik, çift | 895 | Stapes | Stapes | Üzengi kemiği |  | Türkçe onaylı |

## Dişler (Dentes)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 22 | `dentes` | Grup | 901 | Dentes | Teeth | Dişler |  | Türkçe onaylı |
| 23 | `dens_incisivus_medialis_superior` | Diş, çift |  | Dens incisivus medialis superior | Upper central incisor | Üst orta kesici diş |  | kalıp: dens (en yakın terim: TA2 906 Dens incisivus); Türkçe onaylı |
| 24 | `dens_incisivus_lateralis_superior` | Diş, çift |  | Dens incisivus lateralis superior | Upper lateral incisor | Üst yan kesici diş |  | kalıp: dens (en yakın terim: TA2 906 Dens incisivus); Türkçe onaylı |
| 25 | `dens_caninus_superior` | Diş, çift |  | Dens caninus superior | Upper canine | Üst köpek dişi |  | kalıp: dens (en yakın terim: TA2 907 Dens caninus); Türkçe onaylı |
| 26 | `dens_premolaris_primus_superior` | Diş, çift |  | Dens premolaris primus superior | Upper first premolar | Üst birinci küçük azı dişi |  | kalıp: dens (en yakın terim: TA2 909 Dens premolaris); Türkçe onaylı |
| 27 | `dens_premolaris_secundus_superior` | Diş, çift |  | Dens premolaris secundus superior | Upper second premolar | Üst ikinci küçük azı dişi |  | kalıp: dens (en yakın terim: TA2 909 Dens premolaris); Türkçe onaylı |
| 28 | `dens_molaris_primus_superior` | Diş, çift |  | Dens molaris primus superior | Upper first molar | Üst birinci büyük azı dişi |  | kalıp: dens (en yakın terim: TA2 910 Dens molaris); Türkçe onaylı |
| 29 | `dens_molaris_secundus_superior` | Diş, çift |  | Dens molaris secundus superior | Upper second molar | Üst ikinci büyük azı dişi |  | kalıp: dens (en yakın terim: TA2 910 Dens molaris); Türkçe onaylı |
| 30 | `dens_molaris_tertius_superior` | Diş, çift |  | Dens molaris tertius superior | Upper third molar | Üst üçüncü büyük azı dişi |  | kalıp: dens (en yakın terim: TA2 911 Dens molaris tertius); Türkçe onaylı |
| 31 | `dens_incisivus_medialis_inferior` | Diş, çift |  | Dens incisivus medialis inferior | Lower central incisor | Alt orta kesici diş |  | kalıp: dens (en yakın terim: TA2 906 Dens incisivus); Türkçe onaylı |
| 32 | `dens_incisivus_lateralis_inferior` | Diş, çift |  | Dens incisivus lateralis inferior | Lower lateral incisor | Alt yan kesici diş |  | kalıp: dens (en yakın terim: TA2 906 Dens incisivus); Türkçe onaylı |
| 33 | `dens_caninus_inferior` | Diş, çift |  | Dens caninus inferior | Lower canine | Alt köpek dişi |  | kalıp: dens (en yakın terim: TA2 907 Dens caninus); Türkçe onaylı |
| 34 | `dens_premolaris_primus_inferior` | Diş, çift |  | Dens premolaris primus inferior | Lower first premolar | Alt birinci küçük azı dişi |  | kalıp: dens (en yakın terim: TA2 909 Dens premolaris); Türkçe onaylı |
| 35 | `dens_premolaris_secundus_inferior` | Diş, çift |  | Dens premolaris secundus inferior | Lower second premolar | Alt ikinci küçük azı dişi |  | kalıp: dens (en yakın terim: TA2 909 Dens premolaris); Türkçe onaylı |
| 36 | `dens_molaris_primus_inferior` | Diş, çift |  | Dens molaris primus inferior | Lower first molar | Alt birinci büyük azı dişi |  | kalıp: dens (en yakın terim: TA2 910 Dens molaris); Türkçe onaylı |
| 37 | `dens_molaris_secundus_inferior` | Diş, çift |  | Dens molaris secundus inferior | Lower second molar | Alt ikinci büyük azı dişi |  | kalıp: dens (en yakın terim: TA2 910 Dens molaris); Türkçe onaylı |
| 38 | `dens_molaris_tertius_inferior` | Diş, çift |  | Dens molaris tertius inferior | Lower third molar | Alt üçüncü büyük azı dişi |  | kalıp: dens (en yakın terim: TA2 911 Dens molaris tertius); Türkçe onaylı |

## Omurga (Columna vertebralis)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 39 | `columna_vertebralis` | Grup | 1001 | Columna vertebralis | Vertebral column | Omurga |  | Türkçe onaylı |
| 40 | `vertebrae_cervicales` | Grup | 1031 | Vertebrae cervicales | Cervical vertebrae | Boyun omurları | LA: Vertebrae cervicales I-VII; Vertebrae C1-C7 · EN: Vertebrae C1-C7 | Türkçe onaylı |
| 41 | `vertebrae_thoracicae` | Grup | 1058 | Vertebrae thoracicae | Thoracic vertebrae | Göğüs omurları | LA: Vertebrae thoracicae I-XII; Vertebrae T1-T12 · EN: Vertebrae T1-T12 · TR: Sırt omurları | Türkçe onaylı |
| 42 | `vertebrae_lumbales` | Grup | 1067 | Vertebrae lumbales | Lumbar vertebrae | Bel omurları | LA: Vertebrae lumbales I-V; Vertebrae L1-L5 · EN: Vertebrae L1-L5 | Türkçe onaylı |
| 43 | `atlas` | Kemik | 1038 | Atlas | Atlas | Atlas | C1 · LA: Vertebra cervicalis I; Vertebra C1 · EN: Vertebra C1 · TR: 1. boyun omuru | Türkçe onaylı |
| 44 | `axis` | Kemik | 1050 | Axis | Axis | Aksis | C2 · LA: Vertebra cervicalis II; Vertebra C2 · EN: Vertebra C2 · TR: 2. boyun omuru | Türkçe onaylı |
| 45 | `vertebra_c3` | Kemik |  | Vertebra cervicalis III | Third cervical vertebra | 3. boyun omuru | C3 · LA: Vertebra C3 · EN: Vertebra C3 | kalıp: vertebra-cervicalis (en yakın terim: TA2 1032 Vertebra cervicalis); Türkçe onaylı |
| 46 | `vertebra_c4` | Kemik |  | Vertebra cervicalis IV | Fourth cervical vertebra | 4. boyun omuru | C4 · LA: Vertebra C4 · EN: Vertebra C4 | kalıp: vertebra-cervicalis (en yakın terim: TA2 1032 Vertebra cervicalis); Türkçe onaylı |
| 47 | `vertebra_c5` | Kemik |  | Vertebra cervicalis V | Fifth cervical vertebra | 5. boyun omuru | C5 · LA: Vertebra C5 · EN: Vertebra C5 | kalıp: vertebra-cervicalis (en yakın terim: TA2 1032 Vertebra cervicalis); Türkçe onaylı |
| 48 | `vertebra_c6` | Kemik | 1055 | Vertebra cervicalis VI | Vertebra C6 | 6. boyun omuru | C6 · LA: Vertebra C6 | Türkçe onaylı |
| 49 | `vertebra_c7` | Kemik | 1057 | Vertebra prominens | Vertebra prominens | 7. boyun omuru | C7 · LA: Vertebra cervicalis VII; Vertebra C7 · EN: Vertebra C7 | Türkçe onaylı |
| 50 | `vertebra_t1` | Kemik | 1063 | Vertebra thoracica prima | First thoracic vertebra | 1. göğüs omuru | T1 · LA: Vertebra thoracica I · EN: Vertebra T1 · TR: 1. sırt omuru | Türkçe onaylı |
| 51 | `vertebra_t2` | Kemik |  | Vertebra thoracica II | Second thoracic vertebra | 2. göğüs omuru | T2 · LA: Vertebra T2 · EN: Vertebra T2 · TR: 2. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica); Türkçe onaylı |
| 52 | `vertebra_t3` | Kemik |  | Vertebra thoracica III | Third thoracic vertebra | 3. göğüs omuru | T3 · LA: Vertebra T3 · EN: Vertebra T3 · TR: 3. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica); Türkçe onaylı |
| 53 | `vertebra_t4` | Kemik |  | Vertebra thoracica IV | Fourth thoracic vertebra | 4. göğüs omuru | T4 · LA: Vertebra T4 · EN: Vertebra T4 · TR: 4. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica); Türkçe onaylı |
| 54 | `vertebra_t5` | Kemik |  | Vertebra thoracica V | Fifth thoracic vertebra | 5. göğüs omuru | T5 · LA: Vertebra T5 · EN: Vertebra T5 · TR: 5. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica); Türkçe onaylı |
| 55 | `vertebra_t6` | Kemik |  | Vertebra thoracica VI | Sixth thoracic vertebra | 6. göğüs omuru | T6 · LA: Vertebra T6 · EN: Vertebra T6 · TR: 6. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica); Türkçe onaylı |
| 56 | `vertebra_t7` | Kemik |  | Vertebra thoracica VII | Seventh thoracic vertebra | 7. göğüs omuru | T7 · LA: Vertebra T7 · EN: Vertebra T7 · TR: 7. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica); Türkçe onaylı |
| 57 | `vertebra_t8` | Kemik |  | Vertebra thoracica VIII | Eighth thoracic vertebra | 8. göğüs omuru | T8 · LA: Vertebra T8 · EN: Vertebra T8 · TR: 8. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica); Türkçe onaylı |
| 58 | `vertebra_t9` | Kemik |  | Vertebra thoracica IX | Ninth thoracic vertebra | 9. göğüs omuru | T9 · LA: Vertebra T9 · EN: Vertebra T9 · TR: 9. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica); Türkçe onaylı |
| 59 | `vertebra_t10` | Kemik |  | Vertebra thoracica X | Tenth thoracic vertebra | 10. göğüs omuru | T10 · LA: Vertebra T10 · EN: Vertebra T10 · TR: 10. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica); Türkçe onaylı |
| 60 | `vertebra_t11` | Kemik |  | Vertebra thoracica XI | Eleventh thoracic vertebra | 11. göğüs omuru | T11 · LA: Vertebra T11 · EN: Vertebra T11 · TR: 11. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica); Türkçe onaylı |
| 61 | `vertebra_t12` | Kemik |  | Vertebra thoracica XII | Twelfth thoracic vertebra | 12. göğüs omuru | T12 · LA: Vertebra T12 · EN: Vertebra T12 · TR: 12. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica); Türkçe onaylı |
| 62 | `vertebra_l1` | Kemik |  | Vertebra lumbalis I | First lumbar vertebra | 1. bel omuru | L1 · LA: Vertebra L1 · EN: Vertebra L1 | kalıp: vertebra-lumbalis (en yakın terim: TA2 1068 Vertebra lumbalis); Türkçe onaylı |
| 63 | `vertebra_l2` | Kemik |  | Vertebra lumbalis II | Second lumbar vertebra | 2. bel omuru | L2 · LA: Vertebra L2 · EN: Vertebra L2 | kalıp: vertebra-lumbalis (en yakın terim: TA2 1068 Vertebra lumbalis); Türkçe onaylı |
| 64 | `vertebra_l3` | Kemik |  | Vertebra lumbalis III | Third lumbar vertebra | 3. bel omuru | L3 · LA: Vertebra L3 · EN: Vertebra L3 | kalıp: vertebra-lumbalis (en yakın terim: TA2 1068 Vertebra lumbalis); Türkçe onaylı |
| 65 | `vertebra_l4` | Kemik |  | Vertebra lumbalis IV | Fourth lumbar vertebra | 4. bel omuru | L4 · LA: Vertebra L4 · EN: Vertebra L4 | kalıp: vertebra-lumbalis (en yakın terim: TA2 1068 Vertebra lumbalis); Türkçe onaylı |
| 66 | `vertebra_l5` | Kemik |  | Vertebra lumbalis V | Fifth lumbar vertebra | 5. bel omuru | L5 · LA: Vertebra L5 · EN: Vertebra L5 | kalıp: vertebra-lumbalis (en yakın terim: TA2 1068 Vertebra lumbalis); Türkçe onaylı |
| 67 | `os_sacrum` | Kemik | 1071 | Os sacrum | Sacrum | Sağrı kemiği | LA: Os sacrale · EN: Sacral bone · TR: Sakrum | Türkçe onaylı |
| 68 | `os_coccygis` | Kemik | 1092 | Os coccygis | Coccyx | Kuyruk sokumu kemiği | LA: Coccyx · EN: Coccygeal bone; Tailbone · TR: Koksiks; Kuyruk kemiği | TA2 satırında olmayan eş anlamlı: Tailbone; Türkçe onaylı |

## Göğüs kafesi iskeleti (Skeleton thoracis)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 69 | `skeleton_thoracis` | Grup | 1096 | Skeleton thoracis | Thoracic skeleton | Göğüs kafesi iskeleti | LA: Cavea thoracis · EN: Thoracic cage; Rib cage | Türkçe onaylı |
| 70 | `costae` | Grup | 1105 | Costae | Ribs | Kaburgalar | LA: Costae I-XII · EN: Ribs 1-12 | Türkçe onaylı |
| 71 | `costae_verae` | Grup | 1106 | Costae verae | True ribs | Gerçek kaburgalar | LA: Costae I-VII · EN: Ribs 1-7 | Türkçe onaylı |
| 72 | `costae_spuriae` | Grup | 1113 | Costae spuriae | False ribs | Yalancı kaburgalar | LA: Costae VIII-XII · EN: Ribs 8-12 | Türkçe onaylı |
| 73 | `costae_fluctuantes` | Grup | 1114 | Costae fluctuantes | Floating ribs | Yüzen kaburgalar | LA: Costae XI-XII · EN: Ribs 11-12 | Türkçe onaylı |
| 74 | `cartilagines_costales` | Grup | 1139 | Cartilagines costales | Costal cartilages | Kaburga kıkırdakları |  | Türkçe onaylı |
| 75 | `costa_1` | Kemik, çift | 1107 | Costa prima | First rib | 1. kaburga | LA: Costa I · EN: Rib 1 | Türkçe onaylı |
| 76 | `costa_2` | Kemik, çift | 1111 | Costa secunda | Second rib | 2. kaburga | LA: Costa II · EN: Rib 2 | Türkçe onaylı |
| 77 | `costa_3` | Kemik, çift |  | Costa III | Third rib | 3. kaburga | EN: Rib 3 | kalıp: costa (en yakın terim: TA2 1118 Costa); Türkçe onaylı |
| 78 | `costa_4` | Kemik, çift |  | Costa IV | Fourth rib | 4. kaburga | EN: Rib 4 | kalıp: costa (en yakın terim: TA2 1118 Costa); Türkçe onaylı |
| 79 | `costa_5` | Kemik, çift |  | Costa V | Fifth rib | 5. kaburga | EN: Rib 5 | kalıp: costa (en yakın terim: TA2 1118 Costa); Türkçe onaylı |
| 80 | `costa_6` | Kemik, çift |  | Costa VI | Sixth rib | 6. kaburga | EN: Rib 6 | kalıp: costa (en yakın terim: TA2 1118 Costa); Türkçe onaylı |
| 81 | `costa_7` | Kemik, çift |  | Costa VII | Seventh rib | 7. kaburga | EN: Rib 7 | kalıp: costa (en yakın terim: TA2 1118 Costa); Türkçe onaylı |
| 82 | `costa_8` | Kemik, çift |  | Costa VIII | Eighth rib | 8. kaburga | EN: Rib 8 | kalıp: costa (en yakın terim: TA2 1118 Costa); Türkçe onaylı |
| 83 | `costa_9` | Kemik, çift |  | Costa IX | Ninth rib | 9. kaburga | EN: Rib 9 | kalıp: costa (en yakın terim: TA2 1118 Costa); Türkçe onaylı |
| 84 | `costa_10` | Kemik, çift |  | Costa X | Tenth rib | 10. kaburga | EN: Rib 10 | kalıp: costa (en yakın terim: TA2 1118 Costa); Türkçe onaylı |
| 85 | `costa_11` | Kemik, çift |  | Costa XI | Eleventh rib | 11. kaburga | EN: Rib 11 | kalıp: costa (en yakın terim: TA2 1118 Costa); Türkçe onaylı |
| 86 | `costa_12` | Kemik, çift |  | Costa XII | Twelfth rib | 12. kaburga | EN: Rib 12 | kalıp: costa (en yakın terim: TA2 1118 Costa); Türkçe onaylı |
| 87 | `sternum` | Grup | 1129 | Sternum | Sternum | Göğüs kemiği | EN: Breastbone | TA2 satırında olmayan eş anlamlı: Breastbone; Türkçe onaylı |
| 88 | `manubrium_sterni` | Kemik bölümü | 1130 | Manubrium sterni | Manubrium of sternum | Göğüs kemiği sapı |  | Türkçe onaylı |
| 89 | `corpus_sterni` | Kemik bölümü | 1134 | Corpus sterni | Body of sternum | Göğüs kemiği gövdesi |  | Türkçe onaylı |
| 90 | `processus_xiphoideus` | Kemik bölümü | 1135 | Processus xiphoideus | Xiphoid process | Ksifoid çıkıntı | TR: Hançersi çıkıntı | Türkçe onaylı |
| 91 | `cartilago_costalis_1` | Kıkırdak, çift |  | Cartilago costalis I | First costal cartilage | 1. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis); Türkçe onaylı |
| 92 | `cartilago_costalis_2` | Kıkırdak, çift |  | Cartilago costalis II | Second costal cartilage | 2. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis); Türkçe onaylı |
| 93 | `cartilago_costalis_3` | Kıkırdak, çift |  | Cartilago costalis III | Third costal cartilage | 3. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis); Türkçe onaylı |
| 94 | `cartilago_costalis_4` | Kıkırdak, çift |  | Cartilago costalis IV | Fourth costal cartilage | 4. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis); Türkçe onaylı |
| 95 | `cartilago_costalis_5` | Kıkırdak, çift |  | Cartilago costalis V | Fifth costal cartilage | 5. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis); Türkçe onaylı |
| 96 | `cartilago_costalis_6` | Kıkırdak, çift |  | Cartilago costalis VI | Sixth costal cartilage | 6. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis); Türkçe onaylı |
| 97 | `cartilago_costalis_7` | Kıkırdak, çift |  | Cartilago costalis VII | Seventh costal cartilage | 7. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis); Türkçe onaylı |
| 98 | `cartilago_costalis_8` | Kıkırdak, çift |  | Cartilago costalis VIII | Eighth costal cartilage | 8. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis); Türkçe onaylı |
| 99 | `cartilago_costalis_9` | Kıkırdak, çift |  | Cartilago costalis IX | Ninth costal cartilage | 9. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis); Türkçe onaylı |
| 100 | `cartilago_costalis_10` | Kıkırdak, çift |  | Cartilago costalis X | Tenth costal cartilage | 10. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis); Türkçe onaylı |

## Üst ekstremite kemikleri (Ossa membri superioris)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 101 | `ossa_membri_superioris` | Grup | 1141 | Ossa membri superioris | Bones of upper limb | Üst ekstremite kemikleri |  | Türkçe onaylı |
| 102 | `ossa_cinguli_pectoralis` | Grup | 1142 | Ossa cinguli pectoralis | Bones of pectoral girdle | Omuz kuşağı kemikleri | LA: Ossa cinguli membrorum superiorum · EN: Bones of shoulder girdle; Bones of upper limb girdle | Türkçe onaylı |
| 103 | `ossa_partis_liberae_membri_superioris` | Grup | 1179 | Ossa partis liberae membri superioris | Bones of free part of upper limb | Serbest üst ekstremite kemikleri | LA: Ossa membri superioris liberi | Türkçe onaylı |
| 104 | `ossa_manus` | Grup | 1248 | Ossa manus | Bones of hand | El kemikleri |  | Türkçe onaylı |
| 105 | `ossa_carpi` | Grup | 1249 | Ossa carpi | Carpal bones | El bileği kemikleri | LA: Ossa carpea | Türkçe onaylı |
| 106 | `ossa_metacarpi` | Grup | 1264 | Ossa metacarpi | Metacarpal bones | El tarak kemikleri | LA: Ossa metacarpea I - V · EN: Metacarpals 1-5 | Türkçe onaylı |
| 107 | `phalanges_manus` | Grup | 1271 | Phalanges manus | Phalanges of hand | El parmak kemikleri | LA: Ossa digitorum manus · EN: Phalangeal bones of hand | Türkçe onaylı |
| 108 | `scapula` | Kemik, çift | 1143 | Scapula | Scapula | Kürek kemiği | EN: Shoulder blade · TR: Skapula | TA2 satırında olmayan eş anlamlı: Shoulder blade; Türkçe onaylı |
| 109 | `clavicula` | Kemik, çift | 1168 | Clavicula | Clavicle | Köprücük kemiği | EN: Collarbone · TR: Klavikula | TA2 satırında olmayan eş anlamlı: Collarbone; Türkçe onaylı |
| 110 | `humerus` | Kemik, çift | 1180 | Humerus | Humerus | Kol kemiği | LA: Os humeri · TR: Pazı kemiği | Türkçe onaylı |
| 111 | `radius` | Kemik, çift | 1210 | Radius | Radius | Döner kemik |  | Türkçe onaylı |
| 112 | `ulna` | Kemik, çift | 1230 | Ulna | Ulna | Dirsek kemiği |  | Türkçe onaylı |
| 113 | `os_scaphoideum` | Kemik, çift | 1250 | Os scaphoideum | Scaphoid bone | Skafoid kemik | TR: Sandal kemik | Türkçe onaylı |
| 114 | `os_lunatum` | Kemik, çift | 1252 | Os lunatum | Lunate bone | Lunat kemik | TR: Yarım ay kemik | Türkçe onaylı |
| 115 | `os_triquetrum` | Kemik, çift | 1253 | Os triquetrum | Triquetrum bone | Trikuetrum kemiği | TR: Piramit kemik; Üç köşe kemik | Türkçe onaylı |
| 116 | `os_pisiforme` | Kemik, çift | 1254 | Os pisiforme | Pisiform bone | Pisiform kemik | TR: Bezelye kemik | Türkçe onaylı |
| 117 | `os_trapezium` | Kemik, çift | 1255 | Os trapezium | Trapezium bone | Trapezium kemiği | TR: Trapezyum kemiği; Yamuk kemik | Türkçe onaylı |
| 118 | `os_trapezoideum` | Kemik, çift | 1257 | Os trapezoideum | Trapezoid bone | Trapezoid kemik | TR: Yamuksu kemik | Türkçe onaylı |
| 119 | `os_capitatum` | Kemik, çift | 1258 | Os capitatum | Capitate bone | Kapitat kemik | TR: Başlı kemik | Türkçe onaylı |
| 120 | `os_hamatum` | Kemik, çift | 1259 | Os hamatum | Hamate bone | Hamat kemik | TR: Çengel kemik | Türkçe onaylı |
| 121 | `os_metacarpi_1` | Kemik, çift |  | Os primum metacarpi | First metacarpal bone | 1. el tarak kemiği | LA: Os I metacarpi · EN: Metacarpal 1 | kalıp: os-metacarpi (en yakın terim: TA2 1265 Os metacarpi); Türkçe onaylı |
| 122 | `os_metacarpi_2` | Kemik, çift |  | Os secundum metacarpi | Second metacarpal bone | 2. el tarak kemiği | LA: Os II metacarpi · EN: Metacarpal 2 | kalıp: os-metacarpi (en yakın terim: TA2 1265 Os metacarpi); Türkçe onaylı |
| 123 | `os_metacarpi_3` | Kemik, çift | 1269 | Os tertium metacarpi | Third metacarpal bone | 3. el tarak kemiği | LA: Os III metacarpi · EN: Metacarpal 3 | Türkçe onaylı |
| 124 | `os_metacarpi_4` | Kemik, çift |  | Os quartum metacarpi | Fourth metacarpal bone | 4. el tarak kemiği | LA: Os IV metacarpi · EN: Metacarpal 4 | kalıp: os-metacarpi (en yakın terim: TA2 1265 Os metacarpi); Türkçe onaylı |
| 125 | `os_metacarpi_5` | Kemik, çift |  | Os quintum metacarpi | Fifth metacarpal bone | 5. el tarak kemiği | LA: Os V metacarpi · EN: Metacarpal 5 | kalıp: os-metacarpi (en yakın terim: TA2 1265 Os metacarpi); Türkçe onaylı |
| 126 | `phalanx_proximalis_manus_1` | Kemik, çift |  | Phalanx proximalis pollicis | Proximal phalanx of thumb | El başparmağının proksimal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1277 Phalanx proximalis manus); Türkçe onaylı |
| 127 | `phalanx_proximalis_manus_2` | Kemik, çift |  | Phalanx proximalis digiti II manus | Proximal phalanx of second digit of hand | Elin 2. parmağının proksimal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1277 Phalanx proximalis manus); Türkçe onaylı |
| 128 | `phalanx_proximalis_manus_3` | Kemik, çift |  | Phalanx proximalis digiti III manus | Proximal phalanx of third digit of hand | Elin 3. parmağının proksimal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1277 Phalanx proximalis manus); Türkçe onaylı |
| 129 | `phalanx_proximalis_manus_4` | Kemik, çift |  | Phalanx proximalis digiti IV manus | Proximal phalanx of fourth digit of hand | Elin 4. parmağının proksimal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1277 Phalanx proximalis manus); Türkçe onaylı |
| 130 | `phalanx_proximalis_manus_5` | Kemik, çift |  | Phalanx proximalis digiti V manus | Proximal phalanx of fifth digit of hand | Elin 5. parmağının proksimal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1277 Phalanx proximalis manus); Türkçe onaylı |
| 131 | `phalanx_media_manus_2` | Kemik, çift |  | Phalanx media digiti II manus | Middle phalanx of second digit of hand | Elin 2. parmağının orta falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1278 Phalanx media manus); Türkçe onaylı |
| 132 | `phalanx_media_manus_3` | Kemik, çift |  | Phalanx media digiti III manus | Middle phalanx of third digit of hand | Elin 3. parmağının orta falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1278 Phalanx media manus); Türkçe onaylı |
| 133 | `phalanx_media_manus_4` | Kemik, çift |  | Phalanx media digiti IV manus | Middle phalanx of fourth digit of hand | Elin 4. parmağının orta falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1278 Phalanx media manus); Türkçe onaylı |
| 134 | `phalanx_media_manus_5` | Kemik, çift |  | Phalanx media digiti V manus | Middle phalanx of fifth digit of hand | Elin 5. parmağının orta falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1278 Phalanx media manus); Türkçe onaylı |
| 135 | `phalanx_distalis_manus_1` | Kemik, çift |  | Phalanx distalis pollicis | Distal phalanx of thumb | El başparmağının distal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1279 Phalanx distalis manus); Türkçe onaylı |
| 136 | `phalanx_distalis_manus_2` | Kemik, çift |  | Phalanx distalis digiti II manus | Distal phalanx of second digit of hand | Elin 2. parmağının distal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1279 Phalanx distalis manus); Türkçe onaylı |
| 137 | `phalanx_distalis_manus_3` | Kemik, çift |  | Phalanx distalis digiti III manus | Distal phalanx of third digit of hand | Elin 3. parmağının distal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1279 Phalanx distalis manus); Türkçe onaylı |
| 138 | `phalanx_distalis_manus_4` | Kemik, çift |  | Phalanx distalis digiti IV manus | Distal phalanx of fourth digit of hand | Elin 4. parmağının distal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1279 Phalanx distalis manus); Türkçe onaylı |
| 139 | `phalanx_distalis_manus_5` | Kemik, çift |  | Phalanx distalis digiti V manus | Distal phalanx of fifth digit of hand | Elin 5. parmağının distal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1279 Phalanx distalis manus); Türkçe onaylı |

## Alt ekstremite kemikleri (Ossa membri inferioris)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 140 | `ossa_membri_inferioris` | Grup | 1305 | Ossa membri inferioris | Bones of lower limb | Alt ekstremite kemikleri |  | Türkçe onaylı |
| 141 | `ossa_cinguli_pelvici` | Grup | 1306 | Ossa cinguli pelvici | Bones of pelvic girdle | Kalça kuşağı kemikleri | LA: Ossa cinguli membrorum inferiorum · EN: Bones of lower limb girdle | Türkçe onaylı |
| 142 | `ossa_partis_liberae_membri_inferioris` | Grup | 1359 | Ossa partis liberae membri inferioris | Bones of free part of lower limb | Serbest alt ekstremite kemikleri | LA: Ossa membri inferioris liberi | Türkçe onaylı |
| 143 | `ossa_pedis` | Grup | 1446 | Ossa pedis | Bones of foot | Ayak kemikleri |  | Türkçe onaylı |
| 144 | `ossa_tarsi` | Grup | 1447 | Ossa tarsi | Tarsal bones | Ayak bileği kemikleri | LA: Ossa tarsea | Türkçe onaylı |
| 145 | `ossa_metatarsi` | Grup | 1495 | Ossa metatarsi | Metatarsal bones | Ayak tarak kemikleri | LA: Ossa metatarsea I - V · EN: Metatarsals 1-5 | Türkçe onaylı |
| 146 | `phalanges_pedis` | Grup | 1504 | Phalanges pedis | Phalanges of foot | Ayak parmak kemikleri | LA: Ossa digitorum pedis · EN: Phalangeal bones of foot | Türkçe onaylı |
| 147 | `os_coxae` | Kemik, çift | 1307 | Os coxae | Hip bone | Kalça kemiği | EN: Coxal bone | Türkçe onaylı |
| 148 | `femur` | Kemik, çift | 1360 | Os femoris | Femur | Uyluk kemiği | LA: Femur · EN: Thigh bone | TA2 satırında olmayan eş anlamlı: Femur; Türkçe onaylı |
| 149 | `patella` | Kemik, çift | 1390 | Patella | Patella | Diz kapağı kemiği | EN: Knee bone; Kneecap | TA2 satırında olmayan eş anlamlı: Kneecap; Türkçe onaylı |
| 150 | `tibia` | Kemik, çift | 1397 | Tibia | Tibia | Kaval kemiği | EN: Shin bone | TA2 satırında olmayan eş anlamlı: Shin bone; Türkçe onaylı |

## Cartilago articularis

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 151 | `cartilago_articularis` | Kıkırdak, çift | 382 | Cartilago articularis | Articular cartilage |  |  |  |

## Alt ekstremite kemikleri (Ossa membri inferioris)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 152 | `fibula` | Kemik, çift | 1427 | Fibula | Fibula | Kamış kemiği |  | Türkçe onaylı |
| 153 | `talus` | Kemik, çift | 1448 | Os tali | Talus | Aşık kemiği | LA: Talus · EN: Astragalus | TA2 satırında olmayan eş anlamlı: Talus; Türkçe onaylı |
| 154 | `calcaneus` | Kemik, çift | 1468 | Calcaneus | Calcaneus | Topuk kemiği | LA: Os calcaneum; Os calcis · EN: Calcaneal bone; Heel bone · TR: Kalkaneus | TA2 satırında olmayan eş anlamlı: Heel bone; Türkçe onaylı |
| 155 | `os_naviculare` | Kemik, çift | 1484 | Os naviculare | Navicular bone | Naviküler kemik | TR: Kayık kemik | Türkçe onaylı |
| 156 | `os_cuneiforme_mediale` | Kemik, çift | 1486 | Os cuneiforme mediale | Medial cuneiform bone | Medial küneiform kemik | EN: First cuneiform; Cuneiform 1 · TR: İç kamamsı kemik | Türkçe onaylı |
| 157 | `os_cuneiforme_intermedium` | Kemik, çift | 1487 | Os cuneiforme intermedium | Intermediate cuneiform bone | Orta küneiform kemik | EN: Second cuneiform; Cuneiform 2; Middle cuneiform bone · TR: Orta kamamsı kemik | Türkçe onaylı |
| 158 | `os_cuneiforme_laterale` | Kemik, çift | 1488 | Os cuneiforme laterale | Lateral cuneiform bone | Lateral küneiform kemik | EN: Third cuneiform; Cuneiform 3 · TR: Dış kamamsı kemik | Türkçe onaylı |
| 159 | `os_cuboideum` | Kemik, çift | 1489 | Os cuboideum | Cuboid bone | Küboid kemik | TR: Küp kemik | Türkçe onaylı |
| 160 | `os_metatarsi_1` | Kemik, çift | 1500 | Os primum metatarsi | First metatarsal bone | 1. ayak tarak kemiği | LA: Os I metatarsi | Türkçe onaylı |
| 161 | `os_metatarsi_2` | Kemik, çift |  | Os secundum metatarsi | Second metatarsal bone | 2. ayak tarak kemiği | LA: Os II metatarsi | kalıp: os-metatarsi (en yakın terim: TA2 1496 Os metatarsi); Türkçe onaylı |
| 162 | `os_metatarsi_3` | Kemik, çift |  | Os tertium metatarsi | Third metatarsal bone | 3. ayak tarak kemiği | LA: Os III metatarsi | kalıp: os-metatarsi (en yakın terim: TA2 1496 Os metatarsi); Türkçe onaylı |
| 163 | `os_metatarsi_4` | Kemik, çift |  | Os quartum metatarsi | Fourth metatarsal bone | 4. ayak tarak kemiği | LA: Os IV metatarsi | kalıp: os-metatarsi (en yakın terim: TA2 1496 Os metatarsi); Türkçe onaylı |
| 164 | `os_metatarsi_5` | Kemik, çift | 1502 | Os quintum metatarsi | Fifth metatarsal bone | 5. ayak tarak kemiği | LA: Os V metatarsi | Türkçe onaylı |
| 165 | `phalanx_proximalis_pedis_1` | Kemik, çift |  | Phalanx proximalis hallucis | Proximal phalanx of great toe | Ayak başparmağının proksimal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1510 Phalanx proximalis pedis); Türkçe onaylı |
| 166 | `phalanx_proximalis_pedis_2` | Kemik, çift |  | Phalanx proximalis digiti II pedis | Proximal phalanx of second toe | Ayağın 2. parmağının proksimal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1510 Phalanx proximalis pedis); Türkçe onaylı |
| 167 | `phalanx_proximalis_pedis_3` | Kemik, çift |  | Phalanx proximalis digiti III pedis | Proximal phalanx of third toe | Ayağın 3. parmağının proksimal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1510 Phalanx proximalis pedis); Türkçe onaylı |
| 168 | `phalanx_proximalis_pedis_4` | Kemik, çift |  | Phalanx proximalis digiti IV pedis | Proximal phalanx of fourth toe | Ayağın 4. parmağının proksimal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1510 Phalanx proximalis pedis); Türkçe onaylı |
| 169 | `phalanx_proximalis_pedis_5` | Kemik, çift |  | Phalanx proximalis digiti V pedis | Proximal phalanx of fifth toe | Ayağın 5. parmağının proksimal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1510 Phalanx proximalis pedis); Türkçe onaylı |
| 170 | `phalanx_media_pedis_2` | Kemik, çift |  | Phalanx media digiti II pedis | Middle phalanx of second toe | Ayağın 2. parmağının orta falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1511 Phalanx media pedis); Türkçe onaylı |
| 171 | `phalanx_media_pedis_3` | Kemik, çift |  | Phalanx media digiti III pedis | Middle phalanx of third toe | Ayağın 3. parmağının orta falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1511 Phalanx media pedis); Türkçe onaylı |
| 172 | `phalanx_media_pedis_4` | Kemik, çift |  | Phalanx media digiti IV pedis | Middle phalanx of fourth toe | Ayağın 4. parmağının orta falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1511 Phalanx media pedis); Türkçe onaylı |
| 173 | `phalanx_media_pedis_5` | Kemik, çift |  | Phalanx media digiti V pedis | Middle phalanx of fifth toe | Ayağın 5. parmağının orta falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1511 Phalanx media pedis); Türkçe onaylı |
| 174 | `phalanx_distalis_pedis_1` | Kemik, çift |  | Phalanx distalis hallucis | Distal phalanx of great toe | Ayak başparmağının distal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1512 Phalanx distalis pedis); Türkçe onaylı |
| 175 | `phalanx_distalis_pedis_2` | Kemik, çift |  | Phalanx distalis digiti II pedis | Distal phalanx of second toe | Ayağın 2. parmağının distal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1512 Phalanx distalis pedis); Türkçe onaylı |
| 176 | `phalanx_distalis_pedis_3` | Kemik, çift |  | Phalanx distalis digiti III pedis | Distal phalanx of third toe | Ayağın 3. parmağının distal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1512 Phalanx distalis pedis); Türkçe onaylı |
| 177 | `phalanx_distalis_pedis_4` | Kemik, çift |  | Phalanx distalis digiti IV pedis | Distal phalanx of fourth toe | Ayağın 4. parmağının distal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1512 Phalanx distalis pedis); Türkçe onaylı |
| 178 | `phalanx_distalis_pedis_5` | Kemik, çift |  | Phalanx distalis digiti V pedis | Distal phalanx of fifth toe | Ayağın 5. parmağının distal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1512 Phalanx distalis pedis); Türkçe onaylı |
| 179 | `ossa_sesamoidea_pedis` | Kemik, çift | 1514 | Ossa sesamoidea pedis | Sesamoid bones of foot | Ayağın sesamoid kemikleri |  | Türkçe onaylı |

## Eklemler (Juncturae)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 180 | `juncturae` | Grup | 1515 | Juncturae | Joints | Eklemler | LA: Juncturae ossium · EN: Bony joints | Türkçe onaylı |
| 181 | `juncturae_cranii` | Grup | 1563 | Juncturae cranii | Joints of skull | Kafatası eklemleri |  | Türkçe onaylı |
| 182 | `juncturae_fibrosae_cranii` | Grup | 1564 | Juncturae fibrosae cranii | Cranial fibrous joints |  |  |  |
| 183 | `syndesmoses_cranii` | Grup | 1565 | Syndesmoses cranii | Cranial syndesmoses |  |  |  |
| 184 | `ligamentum_pterygospinale` | Bağ, çift | 1566 | Ligamentum pterygospinale | Pterygospinous ligament |  |  |  |
| 185 | `ligamentum_stylohyoideum` | Bağ, çift | 1567 | Ligamentum stylohyoideum | Stylohyoid ligament |  |  |  |
| 186 | `ligamentum_sphenomandibulare` | Bağ, çift | 1568 | Ligamentum sphenomandibulare | Sphenomandibular ligament |  |  |  |
| 187 | `ligamentum_stylomandibulare` | Bağ, çift | 1569 | Ligamentum stylomandibulare | Stylomandibular ligament |  |  |  |
| 188 | `articulatio_temporomandibularis` | Eklem, çift | 1622 | Articulatio temporomandibularis | Temporomandibular joint | Çene eklemi | TR: Temporomandibular eklem | Türkçe onaylı |
| 189 | `discus_articulationis_temporomandibularis` | Kıkırdak, çift | 1623 | Discus articulationis temporomandibularis | Articular disc of temporomandibular joint |  | LA: Discus articularis temporomandibularis |  |
| 190 | `ligamentum_temporomandibulare_laterale` | Bağ, çift | 1624 | Ligamentum temporomandibulare laterale | Lateral temporomandibular ligament |  | LA: Ligamentum laterale articulationis temporomandibularis · EN: Lateral ligament of temporomandibular joint |  |
| 191 | `juncturae_columnae_vertebralis` | Grup | 1670 | Juncturae columnae vertebralis | Joints of vertebral column | Omurga eklemleri | EN: Vertebral joints | Türkçe onaylı |
| 192 | `juncturae_fibrosae_columnae_vertebralis` | Grup | 1671 | Juncturae fibrosae columnae vertebralis | Fibrous joints of vertebral column |  |  |  |
| 193 | `ligamenta_interspinalia` | Bağ | 1674 | Ligamenta interspinalia | Interspinous ligaments |  |  |  |
| 194 | `ligamenta_flava` | Bağ | 1675 | Ligamenta flava | Ligamenta flava |  |  |  |
| 195 | `ligamentum_supraspinale` | Bağ | 1677 | Ligamentum supraspinale | Supraspinous ligament |  |  |  |
| 196 | `ligamentum_nuchae` | Bağ | 1678 | Ligamentum nuchae | Nuchal ligament |  |  |  |
| 197 | `ligamentum_longitudinale_anterius` | Bağ | 1679 | Ligamentum longitudinale anterius | Anterior longitudinal ligament |  |  |  |
| 198 | `ligamentum_longitudinale_posterius` | Bağ | 1680 | Ligamentum longitudinale posterius | Posterior longitudinal ligament |  |  |  |
| 199 | `ligamentum_intercornuale` | Bağ, çift | 1681 | Ligamentum intercornuale | Intercornual ligament |  |  |  |
| 200 | `juncturae_cartilagineae_columnae_vertebralis` | Grup | 1682 | Juncturae cartilagineae columnae vertebralis | Cartilaginous joints of vertebral column |  |  |  |
| 201 | `symphysis_intervertebralis` | Eklem | 1683 | Symphysis intervertebralis | Intervertebral symphysis |  |  |  |
| 202 | `discus_intervertebralis` | Kıkırdak | 1684 | Discus intervertebralis | Intervertebral disc |  |  |  |
| 203 | `nucleus_pulposus` | Yapı | 1686 | Nucleus pulposus | Nucleus pulposus |  |  |  |
| 204 | `junctura_sacrococcygea` | Eklem | 1688 | Junctura sacrococcygea | Sacrococcygeal joint |  |  |  |
| 205 | `discus_intervertebralis_c2_c3` | Kıkırdak |  | Discus intervertebralis C2-C3 | Intervertebral disc C2-C3 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 206 | `discus_intervertebralis_c3_c4` | Kıkırdak |  | Discus intervertebralis C3-C4 | Intervertebral disc C3-C4 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 207 | `discus_intervertebralis_c4_c5` | Kıkırdak |  | Discus intervertebralis C4-C5 | Intervertebral disc C4-C5 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 208 | `discus_intervertebralis_c5_c6` | Kıkırdak |  | Discus intervertebralis C5-C6 | Intervertebral disc C5-C6 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 209 | `discus_intervertebralis_c6_c7` | Kıkırdak |  | Discus intervertebralis C6-C7 | Intervertebral disc C6-C7 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 210 | `discus_intervertebralis_c7_t1` | Kıkırdak |  | Discus intervertebralis C7-T1 | Intervertebral disc C7-T1 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 211 | `discus_intervertebralis_t1_t2` | Kıkırdak |  | Discus intervertebralis T1-T2 | Intervertebral disc T1-T2 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 212 | `discus_intervertebralis_t2_t3` | Kıkırdak |  | Discus intervertebralis T2-T3 | Intervertebral disc T2-T3 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 213 | `discus_intervertebralis_t3_t4` | Kıkırdak |  | Discus intervertebralis T3-T4 | Intervertebral disc T3-T4 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 214 | `discus_intervertebralis_t4_t5` | Kıkırdak |  | Discus intervertebralis T4-T5 | Intervertebral disc T4-T5 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 215 | `discus_intervertebralis_t5_t6` | Kıkırdak |  | Discus intervertebralis T5-T6 | Intervertebral disc T5-T6 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 216 | `discus_intervertebralis_t6_t7` | Kıkırdak |  | Discus intervertebralis T6-T7 | Intervertebral disc T6-T7 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 217 | `discus_intervertebralis_t7_t8` | Kıkırdak |  | Discus intervertebralis T7-T8 | Intervertebral disc T7-T8 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 218 | `discus_intervertebralis_t8_t9` | Kıkırdak |  | Discus intervertebralis T8-T9 | Intervertebral disc T8-T9 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 219 | `discus_intervertebralis_t9_t10` | Kıkırdak |  | Discus intervertebralis T9-T10 | Intervertebral disc T9-T10 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 220 | `discus_intervertebralis_t10_t11` | Kıkırdak |  | Discus intervertebralis T10-T11 | Intervertebral disc T10-T11 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 221 | `discus_intervertebralis_t11_t12` | Kıkırdak |  | Discus intervertebralis T11-T12 | Intervertebral disc T11-T12 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 222 | `discus_intervertebralis_t12_l1` | Kıkırdak |  | Discus intervertebralis T12-L1 | Intervertebral disc T12-L1 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 223 | `discus_intervertebralis_l1_l2` | Kıkırdak |  | Discus intervertebralis L1-L2 | Intervertebral disc L1-L2 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 224 | `discus_intervertebralis_l2_l3` | Kıkırdak |  | Discus intervertebralis L2-L3 | Intervertebral disc L2-L3 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 225 | `discus_intervertebralis_l3_l4` | Kıkırdak |  | Discus intervertebralis L3-L4 | Intervertebral disc L3-L4 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 226 | `discus_intervertebralis_l4_l5` | Kıkırdak |  | Discus intervertebralis L4-L5 | Intervertebral disc L4-L5 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 227 | `discus_intervertebralis_l5_s1` | Kıkırdak |  | Discus intervertebralis L5-S1 | Intervertebral disc L5-S1 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis) |
| 228 | `juncturae_thoracis` | Grup | 1708 | Juncturae thoracis | Thoracic joints |  |  |  |
| 229 | `juncturae_fibrosae_thoracis` | Grup | 1709 | Juncturae fibrosae thoracis | Fibrous joints of thorax |  |  |  |
| 230 | `membrana_intercostalis_externa` | Zar, çift | 1710 | Membrana intercostalis externa | External intercostal membrane |  |  |  |
| 231 | `membrana_intercostalis_interna` | Zar, çift | 1711 | Membrana intercostalis interna | Internal intercostal membrane |  |  |  |
| 232 | `articulationes_thoracis` | Grup | 1719 | Articulationes thoracis | Synovial joints of thorax |  | LA: Juncturae synoviales thoracis |  |
| 233 | `articulationes_costovertebrales` | Grup | 1720 | Articulationes costovertebrales | Costovertebral joints |  |  |  |
| 234 | `articulatio_capitis_costae` | Eklem, çift | 1721 | Articulatio capitis costae | Joint of head of rib |  |  |  |
| 235 | `ligamentum_radiatum_capitis_costae` | Bağ, çift | 1722 | Ligamentum radiatum capitis costae | Radiate ligament of head of rib |  | LA: Ligamentum capitis costae radiatum |  |
| 236 | `ligamentum_intraarticulare_capitis_costae` | Bağ, çift | 1723 | Ligamentum intraarticulare capitis costae | Intraarticular ligament of head of rib |  | LA: Ligamentum capitis costae intraarticulare · EN: Intra-articular ligament of head of rib |  |
| 237 | `articulatio_costotransversaria` | Eklem, çift | 1724 | Articulatio costotransversaria | Costotransverse joint |  |  |  |
| 238 | `ligamentum_costotransversarium` | Bağ, çift | 1725 | Ligamentum costotransversarium | Costotransverse ligament |  |  |  |
| 239 | `juncturae_membri_superioris` | Grup | 1737 | Juncturae membri superioris | Joints of upper limb | Üst ekstremite eklemleri |  | Türkçe onaylı |
| 240 | `juncturae_cinguli_pectoralis` | Grup | 1738 | Juncturae cinguli pectoralis | Joints of pectoral girdle |  | LA: Juncturae cinguli membrorum superiorum · EN: Joints of shoulder girdle |  |
| 241 | `juncturae_fibrosae_cinguli_pectoralis` | Grup | 1739 | Juncturae fibrosae cinguli pectoralis | Fibrous joints of pectoral girdle |  | LA: Juncturae fibrosae cinguli membrorum superiorum · EN: Fibrous joints of shoulder girdle |  |
| 242 | `ligamentum_coracoacromiale` | Bağ, çift | 1740 | Ligamentum coracoacromiale | Coracoacromial ligament |  | EN: Coraco-acromial ligament |  |
| 243 | `ligamentum_transversum_superius_scapulae` | Bağ, çift | 1741 | Ligamentum transversum superius scapulae | Superior transverse scapular ligament |  | LA: Ligamentum transversum scapulae superius |  |
| 244 | `ligamentum_transversum_inferius_scapulae` | Bağ, çift | 1742 | Ligamentum transversum inferius scapulae | Inferior transverse scapular ligament |  | LA: Ligamentum transversum scapulae inferius |  |
| 245 | `articulationes_cinguli_pectoralis` | Grup | 1743 | Articulationes cinguli pectoralis | Synovial joints of pectoral girdle |  | LA: Juncturae synoviales cinguli pectoralis · EN: Synovial joints of upper limb girdle; Synovial joints of shoulder girdle |  |
| 246 | `articulatio_acromioclavicularis` | Eklem, çift | 1744 | Articulatio acromioclavicularis | Acromioclavicular joint |  |  |  |
| 247 | `ligamentum_acromioclaviculare` | Bağ, çift | 1745 | Ligamentum acromioclaviculare | Acromioclavicular ligament |  |  |  |
| 248 | `discus_articulationis_acromioclavicularis` | Kıkırdak, çift | 1746 | Discus articulationis acromioclavicularis | Articular disc of acromioclavicular joint |  | LA: Discus articularis acromioclavicularis |  |
| 249 | `ligamentum_coracoclaviculare` | Bağ, çift | 1747 | Ligamentum coracoclaviculare | Coracoclavicular ligament |  |  |  |
| 250 | `ligamentum_trapezoideum` | Bağ, çift | 1748 | Ligamentum trapezoideum | Trapezoid ligament |  |  |  |
| 251 | `ligamentum_conoideum` | Bağ, çift | 1749 | Ligamentum conoideum | Conoid ligament |  |  |  |
| 252 | `articulatio_sternoclavicularis` | Eklem, çift | 1750 | Articulatio sternoclavicularis | Sternoclavicular joint |  |  |  |
| 253 | `discus_articulationis_sternoclavicularis` | Kıkırdak, çift | 1751 | Discus articulationis sternoclavicularis | Articular disc of sternoclavicular joint |  | LA: Discus articularis sternoclavicularis |  |
| 254 | `ligamentum_sternoclaviculare_anterius` | Bağ, çift | 1754 | Ligamentum sternoclaviculare anterius | Anterior sternoclavicular ligament |  |  |  |
| 255 | `ligamentum_sternoclaviculare_posterius` | Bağ, çift | 1755 | Ligamentum sternoclaviculare posterius | Posterior sternoclavicular ligament |  |  |  |
| 256 | `ligamentum_costoclaviculare` | Bağ, çift | 1756 | Ligamentum costoclaviculare | Costoclavicular ligament |  |  |  |
| 257 | `ligamentum_interclaviculare` | Bağ, çift | 1757 | Ligamentum interclaviculare | Interclavicular ligament |  |  |  |
| 258 | `juncturae_partis_liberae_membri_superioris` | Grup | 1758 | Juncturae partis liberae membri superioris | Joints of free upper limb |  | LA: Juncturae membri superioris liberi |  |
| 259 | `juncturae_fibrosae_partis_liberae_membri_superioris` | Grup | 1759 | Juncturae fibrosae partis liberae membri superioris | Fibrous joints of free upper limb |  | LA: Juncturae fibrosae membri superioris liberi |  |
| 260 | `syndesmoses_radioulnares` | Eklem, çift | 1760 | Syndesmoses radioulnares | Radioulnar syndesmoses |  | EN: Radio-ulnar syndesmoses |  |
| 261 | `membrana_interossea_antebrachii` | Zar, çift | 1761 | Membrana interossea antebrachii | Interosseous membrane of forearm |  |  |  |
| 262 | `chorda_obliqua` | Bağ, çift | 1762 | Chorda obliqua | Oblique cord |  |  |  |
| 263 | `articulationes_partis_liberae_membri_superioris` | Grup | 1763 | Articulationes partis liberae membri superioris | Synovial joints of free upper limb |  | LA: Juncturae synoviales partis liberae membri superioris |  |
| 264 | `articulatio_glenohumeralis` | Eklem, çift | 1764 | Articulatio glenohumeralis | Glenohumeral joint | Omuz eklemi | LA: Articulatio humeri · EN: Shoulder joint | Türkçe onaylı |
| 265 | `labrum_glenoideum` | Kıkırdak, çift | 1765 | Labrum glenoideum | Glenoid labrum |  | LA: Labrum glenoidale |  |
| 266 | `ligamenta_glenohumeralia` | Grup | 1766 | Ligamenta glenohumeralia | Glenohumeral ligaments |  | EN: Glenohumeral bands |  |
| 267 | `ligamentum_glenohumerale_superius` | Bağ, çift | 1767 | Ligamentum glenohumerale superius | Superior glenohumeral ligament |  | EN: Superior glenohumeral band |  |
| 268 | `ligamentum_glenohumerale_medium` | Bağ, çift | 1768 | Ligamentum glenohumerale medium | Middle glenohumeral ligament |  | EN: Middle glenohumeral band |  |
| 269 | `ligamentum_glenohumerale_inferius` | Bağ, çift | 1769 | Ligamentum glenohumerale inferius | Inferior glenohumeral ligament |  | EN: Inferior glenohumeral band |  |
| 270 | `ligamentum_coracohumerale` | Bağ, çift | 1770 | Ligamentum coracohumerale | Coracohumeral ligament |  |  |  |
| 271 | `ligamentum_transversum_humeri` | Bağ, çift | 1771 | Ligamentum transversum humeri | Transverse humeral ligament |  |  |  |
| 272 | `articulatio_cubiti` | Eklem, çift | 1772 | Articulatio cubiti | Elbow joint | Dirsek eklemi |  | Türkçe onaylı |
| 273 | `ligamentum_collaterale_ulnare_cubiti` | Bağ, çift | 1776 | Ligamentum collaterale ulnare cubiti | Ulnar collateral ligament |  |  |  |
| 274 | `ligamentum_collaterale_radiale_cubiti` | Bağ, çift | 1777 | Ligamentum collaterale radiale cubiti | Radial collateral ligament |  |  |  |
| 275 | `ligamentum_anulare_radii` | Bağ, çift | 1778 | Ligamentum anulare radii | Annular ligament of radius |  | EN: Anular ligament of radius |  |
| 276 | `ligamentum_quadratum` | Bağ, çift | 1779 | Ligamentum quadratum | Quadrate ligament |  |  |  |
| 277 | `articulatio_radioulnaris_distalis` | Eklem, çift | 1781 | Articulatio radioulnaris distalis | Distal radioulnar joint |  | EN: Distal radio-ulnar joint |  |
| 278 | `discus_articulationis_radioulnaris_distalis` | Kıkırdak, çift | 1782 | Discus articulationis radioulnaris distalis | Articular disc of distal radioulnar joint |  | LA: Discus articularis radioulnaris · EN: Articular disc of distal radio-ulnar joint |  |
| 279 | `ligamentum_radioulnare_dorsale` | Bağ, çift | 1784 | Ligamentum radioulnare dorsale | Dorsal radioulnar ligament |  | EN: Dorsal radio-ulnar ligament |  |
| 280 | `ligamentum_radioulnare_palmare` | Bağ, çift | 1785 | Ligamentum radioulnare palmare | Palmar radioulnar ligament |  | EN: Palmar radio-ulnar ligament |  |
| 281 | `articulatio_radiocarpea` | Eklem, çift | 1786 | Articulatio radiocarpea | Radiocarpal joint | El bileği eklemi | LA: Articulatio radiocarpalis · EN: Wrist joint | Türkçe onaylı |
| 282 | `ligamentum_radiocarpeum_dorsale` | Bağ, çift | 1787 | Ligamentum radiocarpeum dorsale | Dorsal radiocarpal ligament |  | LA: Ligamentum radiocarpale dorsale · EN: Dorsal radiotriquetral ligament |  |
| 283 | `ligamentum_radioscaphocapitatum` | Bağ, çift | 1789 | Ligamentum radioscaphocapitatum | Radioscaphocapitate ligament |  |  |  |
| 284 | `ligamentum_radiocapitatum` | Bağ, çift | 1790 | Ligamentum radiocapitatum | Radiocapitate ligament |  |  |  |
| 285 | `ligamentum_ulnocapitatum` | Bağ, çift | 1796 | Ligamentum ulnocapitatum | Ulnocapitate ligament |  |  |  |
| 286 | `ligamentum_ulnolunatum` | Bağ, çift | 1797 | Ligamentum ulnolunatum | Ulnolunate ligament |  |  |  |
| 287 | `ligamentum_ulnotriquetrum` | Bağ, çift | 1798 | Ligamentum ulnotriquetrum | Ulnotriquetral ligament |  |  |  |
| 288 | `ligamentum_ulnopisiforme` | Bağ, çift | 1799 | Ligamentum ulnopisiforme | Ulnopisiform ligament |  |  |  |
| 289 | `ligamentum_collaterale_ulnare_carpi` | Bağ, çift | 1800 | Ligamentum collaterale ulnare carpi | Ulnar collateral ligament of wrist joint |  | EN: Ulnotriquetral ligament |  |
| 290 | `ligamentum_collaterale_radiale_carpi` | Bağ, çift | 1801 | Ligamentum collaterale radiale carpi | Radial collateral ligament of wrist joint |  |  |  |
| 291 | `articulationes_manus` | Grup | 1802 | Articulationes manus | Joints of hand | El eklemleri |  | Türkçe onaylı |
| 292 | `articulationes_intercarpeae` | Eklem, çift | 1803 | Articulationes intercarpeae | Intercarpal joints |  | LA: Articulationes intercarpales; Articulationes carpi · EN: Carpal joints |  |
| 293 | `ligamentum_ulnocarpeum_dorsale` | Bağ, çift | 1794 | Ligamentum ulnocarpeum dorsale | Dorsal ulnocarpal ligament |  | LA: Ligamentum ulnocarpale dorsale |  |
| 294 | `ligamentum_radiatum_carpi` | Bağ, çift | 1805 | Ligamentum radiatum carpi | Radiate carpal ligament |  |  |  |
| 295 | `ligamenta_intercarpea_dorsalia` | Bağ, çift | 1806 | Ligamenta intercarpea dorsalia | Dorsal intercarpal ligaments |  | LA: Ligamenta intercarpalia dorsalia |  |
| 296 | `ligamentum_scaphotriquetrum_dorsale` | Bağ, çift | 1807 | Ligamentum scaphotriquetrum dorsale | Dorsal scaphotriquetral ligament |  |  |  |
| 297 | `ligamentum_scaphotrapeziotrapezoideum` | Bağ, çift | 1809 | Ligamentum scaphotrapeziotrapezoideum | Scaphotrapeziotrapezoidal ligament |  |  |  |
| 298 | `ligamentum_scaphocapitatum` | Bağ, çift | 1810 | Ligamentum scaphocapitatum | Scaphocapitate ligament |  |  |  |
| 299 | `ligamentum_scaphotriquetrum_palmare` | Bağ, çift | 1811 | Ligamentum scaphotriquetrum palmare | Palmar scaphotriquetral ligament |  |  |  |
| 300 | `ligamentum_triquetrocapitatum` | Bağ, çift | 1812 | Ligamentum triquetrocapitatum | Triquetrocapitate ligament |  |  |  |
| 301 | `ligamentum_triquetrohamatum` | Bağ, çift | 1813 | Ligamentum triquetrohamatum | Triquetrohamate ligament |  |  |  |
| 302 | `ligamentum_pisotriquetrum` | Bağ, çift | 1814 | Ligamentum pisotriquetrum | Pisotriquetral ligament |  |  |  |
| 303 | `ligamentum_capitohamatum_palmare` | Bağ, çift | 1815 | Ligamentum capitohamatum palmare | Palmar capitohamate ligament |  |  |  |
| 304 | `ligamentum_trapezoideocapitatum_palmare` | Bağ, çift | 1816 | Ligamentum trapezoideocapitatum palmare | Palmar trapezoideocapitate ligament |  | LA: Ligamentum trapezocapitatum palmare · EN: Palmar trapezocapitate ligament |  |
| 305 | `ligamentum_lunotriquetrum_palmare` | Bağ, çift | 1817 | Ligamentum lunotriquetrum palmare | Palmar lunotriquetral ligament |  |  |  |
| 306 | `ligamentum_scapholunatum_interosseum` | Bağ, çift | 1819 | Ligamentum scapholunatum interosseum | Scapholunate interosseous ligament |  |  |  |
| 307 | `ligamentum_trapeziotrapezoideum_interosseum` | Bağ, çift | 1820 | Ligamentum trapeziotrapezoideum interosseum | Trapeziotrapezoidal interosseous ligament |  |  |  |
| 308 | `ligamentum_capitohamatum_interosseum` | Bağ, çift | 1821 | Ligamentum capitohamatum interosseum | Capitohamate interosseous ligament |  |  |  |
| 309 | `ligamentum_trapezoideocapitatum_interosseum` | Bağ, çift | 1822 | Ligamentum trapezoideocapitatum interosseum | Trapezoideocapitate interosseous ligament |  | LA: Ligamentum trapezocapitatum interosseum · EN: Trapezocapitate interosseous ligament |  |
| 310 | `ligamentum_lunotriquetrum_interosseum` | Bağ, çift | 1823 | Ligamentum lunotriquetrum interosseum | Lunotriquetral interosseous ligament |  |  |  |
| 311 | `ligamentum_pisohamatum` | Bağ, çift | 1825 | Ligamentum pisohamatum | Pisohamate ligament |  |  |  |
| 312 | `ligamentum_pisometacarpeum` | Bağ, çift | 1826 | Ligamentum pisometacarpeum | Pisometacarpal ligament |  | LA: Ligamentum pisometacarpale |  |
| 313 | `articulationes_carpometacarpeae` | Eklem, çift | 1827 | Articulationes carpometacarpeae | Carpometacarpal joints |  | LA: Articulationes carpometacarpales |  |
| 314 | `ligamenta_carpometacarpea_dorsalia` | Bağ, çift | 1828 | Ligamenta carpometacarpea dorsalia | Dorsal carpometacarpal ligaments |  | LA: Ligamenta carpometacarpalia dorsalia |  |
| 315 | `ligamenta_carpometacarpea_palmaria` | Bağ, çift | 1829 | Ligamenta carpometacarpea palmaria | Palmar carpometacarpal ligaments |  | LA: Ligamenta carpometacarpalia palmaria |  |
| 316 | `articulationes_intermetacarpeae` | Eklem, çift | 1831 | Articulationes intermetacarpeae | Intermetacarpal joints |  | LA: Articulationes intermetacarpales |  |
| 317 | `ligamenta_metacarpea_dorsalia` | Bağ, çift | 1832 | Ligamenta metacarpea dorsalia | Dorsal metacarpal ligaments |  | LA: Ligamenta metacarpalia dorsalia |  |
| 318 | `ligamenta_metacarpea_palmaria` | Bağ, çift | 1833 | Ligamenta metacarpea palmaria | Palmar metacarpal ligaments |  | LA: Ligamenta metacarpalia palmaria |  |
| 319 | `ligamenta_metacarpea_interossea` | Bağ, çift | 1834 | Ligamenta metacarpea interossea | Interosseous metacarpal ligaments |  | LA: Ligamenta metacarpalia interossea |  |
| 320 | `articulationes_metacarpophalangeae` | Eklem, çift | 1835 | Articulationes metacarpophalangeae | Metacarpophalangeal joints |  |  |  |
| 321 | `ligamenta_metacarpophalangea_collateralia` | Bağ, çift | 1836 | Ligamenta metacarpophalangea collateralia | Collateral metacarpophalangeal ligaments |  |  |  |
| 322 | `ligamentum_metacarpeum_transversum_profundum` | Bağ, çift | 1838 | Ligamentum metacarpeum transversum profundum | Deep transverse metacarpal ligament |  | LA: Ligamentum metacarpale transversum profundum |  |
| 323 | `articulationes_interphalangeae_manus` | Eklem, çift | 1839 | Articulationes interphalangeae manus | Interphalangeal joints of hand |  |  |  |
| 324 | `articulationes_interphalangeae_proximales_manus` | Eklem, çift | 1840 | Articulationes interphalangeae proximales manus | Proximal interphalangeal joints of hand |  |  |  |
| 325 | `articulationes_interphalangeae_distales_manus` | Eklem, çift | 1841 | Articulationes interphalangeae distales manus | Distal interphalangeal joints of hand |  |  |  |
| 326 | `ligamenta_interphalangea_collateralia_manus` | Bağ, çift | 1843 | Ligamenta interphalangea collateralia manus | Collateral interphalangeal ligaments of hand |  |  |  |
| 327 | `ligamenta_interphalangea_palmaria` | Bağ, çift | 1844 | Ligamenta interphalangea palmaria | Palmar interphalangeal ligaments |  |  |  |
| 328 | `juncturae_membri_inferioris` | Grup | 1845 | Juncturae membri inferioris | Joints of lower limb | Alt ekstremite eklemleri |  | Türkçe onaylı |
| 329 | `juncturae_cinguli_pelvici` | Grup | 1846 | Juncturae cinguli pelvici | Joints of pelvic girdle |  | LA: Juncturae cinguli membrorum inferiorum |  |
| 330 | `juncturae_fibrosae_cinguli_pelvici` | Grup | 1847 | Juncturae fibrosae cinguli pelvici | Fibrous joints of pelvic girdle |  | LA: Juncturae fibrosae cinguli membrorum inferiorum |  |
| 331 | `membrana_obturatoria` | Zar, çift | 1848 | Membrana obturatoria | Obturator membrane |  |  |  |
| 332 | `ligamentum_sacrotuberale` | Bağ, çift | 1850 | Ligamentum sacrotuberale | Sacrotuberous ligament |  | EN: Sacrotuberal ligament |  |
| 333 | `ligamentum_sacrospinale` | Bağ, çift | 1852 | Ligamentum sacrospinale | Sacrospinous ligament |  | EN: Sacrospinal ligament |  |
| 334 | `ligamentum_iliolumbale` | Bağ, çift | 1853 | Ligamentum iliolumbale | Iliolumbar ligament |  |  |  |
| 335 | `juncturae_cartilagineae_cinguli_pelvici` | Grup | 1854 | Juncturae cartilagineae cinguli pelvici | Cartilaginous joints of pelvic girdle |  | LA: Juncturae cartilagineae cinguli membrorum inferiorum |  |
| 336 | `symphysis_pubica` | Eklem | 1855 | Symphysis pubica | Pubic symphysis |  |  |  |
| 337 | `discus_interpubicus` | Kıkırdak | 1856 | Discus interpubicus | Interpubic disc |  | LA: Fibrocartilago interpubica · EN: Interpubic fibrocartilage |  |
| 338 | `ligamentum_pubicum_superius` | Bağ | 1857 | Ligamentum pubicum superius | Superior pubic ligament |  |  |  |
| 339 | `ligamentum_pubicum_inferius` | Bağ | 1858 | Ligamentum pubicum inferius | Inferior pubic ligament |  | EN: Arcuate pubic ligament |  |
| 340 | `articulationes_cinguli_pelvici` | Grup | 1860 | Articulationes cinguli pelvici | Synovial joints of pelvic girdle |  | LA: Juncturae synoviales cinguli pelvici |  |
| 341 | `articulatio_sacroiliaca` | Eklem, çift | 1861 | Articulatio sacroiliaca | Sacroiliac joint | Sakroiliak eklem | EN: Sacro-iliac joint | Türkçe onaylı |
| 342 | `ligamentum_sacroiliacum_anterius` | Bağ, çift | 1862 | Ligamentum sacroiliacum anterius | Anterior sacroiliac ligament |  | EN: Anterior sacro-iliac ligament |  |
| 343 | `ligamentum_sacroiliacum_interosseum` | Bağ, çift | 1863 | Ligamentum sacroiliacum interosseum | Interosseous sacroiliac ligament |  | EN: Interosseous sacro-iliac ligament |  |
| 344 | `ligamentum_sacroiliacum_posterius` | Bağ, çift | 1864 | Ligamentum sacroiliacum posterius | Posterior sacroiliac ligament |  | EN: Posterior sacro-iliac ligament |  |
| 345 | `juncturae_partis_liberae_membri_inferioris` | Grup | 1865 | Juncturae partis liberae membri inferioris | Joints of free lower limb |  | LA: Juncturae membri inferioris liberi |  |
| 346 | `juncturae_fibrosae_partis_liberae_membri_inferioris` | Grup | 1866 | Juncturae fibrosae partis liberae membri inferioris | Fibrous joints of free lower limb |  | LA: Juncturae fibrosae membri inferioris liberi |  |
| 347 | `membrana_interossea_cruris` | Zar, çift | 1867 | Membrana interossea cruris | Interosseous membrane of leg |  | LA: Junctura tibiofibularis intermedia · EN: Middle tibiofibular joint |  |
| 348 | `syndesmosis_tibiofibularis` | Eklem, çift | 1868 | Syndesmosis tibiofibularis | Tibiofibular syndesmosis |  | LA: Junctura tibiofibularis inferior · EN: Inferior tibiofibular joint |  |
| 349 | `ligamentum_tibiofibulare_anterius` | Bağ, çift | 1869 | Ligamentum tibiofibulare anterius | Anterior tibiofibular ligament |  |  |  |
| 350 | `ligamentum_tibiofibulare_posterius` | Bağ, çift | 1870 | Ligamentum tibiofibulare posterius | Posterior tibiofibular ligament |  |  |  |
| 351 | `ligamentum_tibiofibulare_transversum` | Bağ, çift | 1871 | Ligamentum tibiofibulare transversum | Transverse tibiofibular ligament |  |  |  |
| 352 | `articulationes_partis_liberae_membri_inferioris` | Grup | 1872 | Articulationes partis liberae membri inferioris | Synovial joints of free lower limb |  | LA: Juncturae synoviales partis liberae membri inferioris |  |
| 353 | `articulatio_coxae` | Eklem, çift | 1873 | Articulatio coxae | Hip joint | Kalça eklemi | LA: Articulatio coxofemoralis | Türkçe onaylı |
| 354 | `ligamentum_iliofemorale` | Bağ, çift | 1875 | Ligamentum iliofemorale | Iliofemoral ligament |  |  |  |
| 355 | `pars_transversa_ligamenti_iliofemoralis` | Bağ, çift | 1876 | Pars transversa ligamenti iliofemoralis | Transverse part of iliofemoral ligament |  |  |  |
| 356 | `pars_descendens_ligamenti_iliofemoralis` | Bağ, çift | 1877 | Pars descendens ligamenti iliofemoralis | Descending part of iliofemoral ligament |  |  |  |
| 357 | `ligamentum_ischiofemorale` | Bağ, çift | 1878 | Ligamentum ischiofemorale | Ischiofemoral ligament |  |  |  |
| 358 | `ligamentum_pubofemorale` | Bağ, çift | 1879 | Ligamentum pubofemorale | Pubofemoral ligament |  |  |  |
| 359 | `labrum_acetabuli` | Kıkırdak, çift | 1880 | Labrum acetabuli | Acetabular labrum |  | EN: Glenoid labrum of hip |  |
| 360 | `ligamentum_transversum_acetabuli` | Bağ, çift | 1881 | Ligamentum transversum acetabuli | Transverse acetabular ligament |  |  |  |
| 361 | `ligamentum_capitis_femoris` | Bağ, çift | 1882 | Ligamentum capitis femoris | Ligament of head of femur |  | LA: Ligamentum capitis ossis femoris · EN: Ligamentum teres of femur |  |
| 362 | `articulatio_genus` | Eklem, çift | 1883 | Articulatio genus | Knee joint | Diz eklemi |  | Türkçe onaylı |
| 363 | `meniscus_lateralis` | Kıkırdak, çift | 1885 | Meniscus lateralis | Lateral meniscus | Lateral menisküs | TR: Dış menisküs | Türkçe onaylı |
| 364 | `meniscus_medialis` | Kıkırdak, çift | 1888 | Meniscus medialis | Medial meniscus | Medial menisküs | TR: İç menisküs | Türkçe onaylı |
| 365 | `ligamentum_transversum_genus` | Bağ, çift | 1889 | Ligamentum transversum genus | Transverse ligament of knee |  | EN: Transverse genicular ligament |  |
| 366 | `ligamentum_cruciatum_anterius` | Bağ, çift | 1890 | Ligamentum cruciatum anterius | Anterior cruciate ligament | Ön çapraz bağ |  | Türkçe onaylı |
| 367 | `ligamentum_cruciatum_posterius` | Bağ, çift | 1891 | Ligamentum cruciatum posterius | Posterior cruciate ligament | Arka çapraz bağ |  | Türkçe onaylı |
| 368 | `ligamentum_collaterale_fibulare` | Bağ, çift | 1895 | Ligamentum collaterale fibulare | Fibular collateral ligament |  | EN: Lateral collateral ligament of knee |  |
| 369 | `ligamentum_collaterale_tibiale` | Bağ, çift | 1896 | Ligamentum collaterale tibiale | Tibial collateral ligament |  | EN: Medial collateral ligament of knee |  |
| 370 | `pars_superficialis_ligamenti_collateralis_tibialis` | Bağ, çift | 1897 | Pars superficialis ligamenti collateralis tibialis | Superficial part of tibial collateral ligament |  | EN: Superficial part of medial collateral ligament of knee |  |
| 371 | `pars_profunda_ligamenti_collateralis_tibialis` | Bağ, çift | 1898 | Pars profunda ligamenti collateralis tibialis | Deep part of tibial collateral ligament |  | EN: Deep part of medial collateral ligament of knee |  |
| 372 | `ligamentum_popliteum_obliquum` | Bağ, çift | 1899 | Ligamentum popliteum obliquum | Oblique popliteal ligament |  |  |  |
| 373 | `ligamentum_popliteum_arcuatum` | Bağ, çift | 1900 | Ligamentum popliteum arcuatum | Arcuate popliteal ligament |  |  |  |
| 374 | `ligamentum_meniscopatellare` | Bağ, çift | 1904 | Ligamentum meniscopatellare | Meniscopatellar ligament |  |  |  |
| 375 | `ligamentum_popliteofibulare` | Bağ, çift | 1906 | Ligamentum popliteofibulare | Popliteofibular ligament |  |  |  |
| 376 | `corpus_adiposum_infrapatellare` | Yapı, çift | 1908 | Corpus adiposum infrapatellare | Infrapatellar fat pad |  |  |  |
| 377 | `articulatio_tibiofibularis` | Eklem, çift | 1909 | Articulatio tibiofibularis | Superior tibiofibular joint |  | LA: Junctura tibiofibularis superior |  |
| 378 | `ligamentum_anterius_capitis_fibulae` | Bağ, çift | 1910 | Ligamentum anterius capitis fibulae | Anterior ligament of fibular head |  |  |  |
| 379 | `ligamentum_posterius_capitis_fibulae` | Bağ, çift | 1911 | Ligamentum posterius capitis fibulae | Posterior ligament of fibular head |  |  |  |
| 380 | `articulatio_talocruralis` | Eklem, çift | 1912 | Articulatio talocruralis | Ankle joint | Ayak bileği eklemi |  | Türkçe onaylı |
| 381 | `ligamentum_collaterale_mediale_articulationis_talocruralis` | Bağ, çift | 1913 | Ligamentum collaterale mediale articulationis talocruralis | Medial collateral ligament of ankle |  | LA: Ligamentum deltoideum · EN: Deltoid ligament |  |
| 382 | `ligamentum_tibionaviculare` | Bağ, çift | 1914 | Ligamentum tibionaviculare | Tibionavicular ligament |  | LA: Pars tibionavicularis · EN: Tibionavicular part |  |
| 383 | `ligamentum_calcaneotibiale` | Bağ, çift | 1915 | Ligamentum calcaneotibiale | Tibiocalcaneal ligament |  | LA: Pars tibiocalcanea · EN: Tibiocalcaneal part |  |
| 384 | `ligamentum_talotibiale_posterius` | Bağ, çift | 1917 | Ligamentum talotibiale posterius | Posterior tibiotalar ligament |  | LA: Pars tibiotalaris posterior · EN: Posterior tibiotalar part |  |
| 385 | `ligamentum_collaterale_laterale_articulationis_talocruralis` | Bağ, çift | 1918 | Ligamentum collaterale laterale articulationis talocruralis | Lateral collateral ligament of ankle |  |  |  |
| 386 | `ligamentum_talofibulare_anterius` | Bağ, çift | 1919 | Ligamentum talofibulare anterius | Anterior talofibular ligament |  |  |  |
| 387 | `ligamentum_talofibulare_posterius` | Bağ, çift | 1920 | Ligamentum talofibulare posterius | Posterior talofibular ligament |  |  |  |
| 388 | `ligamentum_calcaneofibulare` | Bağ, çift | 1921 | Ligamentum calcaneofibulare | Calcaneofibular ligament |  |  |  |
| 389 | `articulationes_pedis` | Grup | 1922 | Articulationes pedis | Joints of foot | Ayak eklemleri |  | Türkçe onaylı |
| 390 | `articulationes_intertarseae` | Eklem, çift | 1923 | Articulationes intertarseae | Intertarsal joints |  | LA: Articulationes intertarsales; Articulationes tarsi · EN: Tarsal joints |  |
| 391 | `ligamentum_talocalcaneum_laterale` | Bağ, çift | 1925 | Ligamentum talocalcaneum laterale | Lateral talocalcaneal ligament |  |  |  |
| 392 | `ligamentum_talocalcaneum_mediale` | Bağ, çift | 1926 | Ligamentum talocalcaneum mediale | Medial talocalcaneal ligament |  |  |  |
| 393 | `ligamentum_talocalcaneum_posterius` | Bağ, çift | 1927 | Ligamentum talocalcaneum posterius | Posterior talocalcaneal ligament |  |  |  |
| 394 | `ligamentum_talocalcaneum_interosseum` | Bağ, çift | 1928 | Ligamentum talocalcaneum interosseum | Talocalcaneal interosseous ligament |  |  |  |
| 395 | `ligamentum_talocalcaneum_anterius` | Bağ, çift | 1929 | Ligamentum talocalcaneum anterius | Anterior talocalcaneal ligament |  | LA: Ligamentum cervicale · EN: Cervical ligament |  |
| 396 | `ligamentum_calcaneonaviculare` | Bağ, çift | 1932 | Ligamentum calcaneonaviculare | Calcaneonavicular ligament |  |  |  |
| 397 | `ligamentum_calcaneocuboideum` | Bağ, çift | 1933 | Ligamentum calcaneocuboideum | Calcaneocuboid ligament |  |  |  |
| 398 | `ligamentum_plantare_longum` | Bağ, çift | 1934 | Ligamentum plantare longum | Long plantar ligament |  |  |  |
| 399 | `ligamentum_talonaviculare` | Bağ, çift | 1936 | Ligamentum talonaviculare | Talonavicular ligament |  |  |  |
| 400 | `ligamentum_calcaneonaviculare_plantare` | Bağ, çift | 1937 | Ligamentum calcaneonaviculare plantare | Plantar calcaneonavicular ligament |  | EN: Spring ligament |  |
| 401 | `ligamentum_calcaneocuboideum_dorsale` | Bağ, çift | 1939 | Ligamentum calcaneocuboideum dorsale | Dorsal calcaneocuboid ligament |  |  |  |
| 402 | `ligamentum_calcaneocuboideum_plantare` | Bağ, çift | 1940 | Ligamentum calcaneocuboideum plantare | Plantar calcaneocuboid ligament |  | EN: Short plantar ligament |  |
| 403 | `ligamenta_cuneonavicularia_dorsalia` | Bağ, çift | 1942 | Ligamenta cuneonavicularia dorsalia | Dorsal cuneonavicular ligaments |  |  |  |
| 404 | `ligamenta_cuneonavicularia_plantaria` | Bağ, çift | 1943 | Ligamenta cuneonavicularia plantaria | Plantar cuneonavicular ligaments |  |  |  |
| 405 | `ligamentum_cuneocuboideum_interosseum` | Bağ, çift | 1945 | Ligamentum cuneocuboideum interosseum | Cuneocuboid interosseous ligament |  |  |  |
| 406 | `ligamentum_cuneocuboideum_dorsale` | Bağ, çift | 1946 | Ligamentum cuneocuboideum dorsale | Dorsal cuneocuboid ligament |  |  |  |
| 407 | `ligamentum_cuneocuboideum_plantare` | Bağ, çift | 1947 | Ligamentum cuneocuboideum plantare | Plantar cuneocuboid ligament |  |  |  |
| 408 | `ligamentum_cuboideonaviculare_dorsale` | Bağ, çift | 1949 | Ligamentum cuboideonaviculare dorsale | Dorsal cuboideonavicular ligament |  |  |  |
| 409 | `ligamentum_cuboideonaviculare_plantare` | Bağ, çift | 1950 | Ligamentum cuboideonaviculare plantare | Plantar cuboideonavicular ligament |  |  |  |
| 410 | `ligamenta_intercuneiformia_interossea` | Bağ, çift | 1952 | Ligamenta intercuneiformia interossea | Intercuneiform interosseous ligaments |  |  |  |
| 411 | `ligamenta_intercuneiformia_dorsalia` | Bağ, çift | 1953 | Ligamenta intercuneiformia dorsalia | Dorsal intercuneiform ligaments |  |  |  |
| 412 | `ligamenta_intercuneiformia_plantaria` | Bağ, çift | 1954 | Ligamenta intercuneiformia plantaria | Plantar intercuneiform ligaments |  |  |  |
| 413 | `articulationes_tarsometatarseae` | Eklem, çift | 1955 | Articulationes tarsometatarseae | Tarsometatarsal joints |  | LA: Articulationes tarsometatarsales |  |
| 414 | `ligamenta_tarsometatarsea_dorsalia` | Bağ, çift | 1956 | Ligamenta tarsometatarsea dorsalia | Dorsal tarsometatarsal ligaments |  | LA: Ligamenta tarsometatarsalia dorsalia |  |
| 415 | `ligamenta_tarsometatarsea_plantaria` | Bağ, çift | 1957 | Ligamenta tarsometatarsea plantaria | Plantar tarsometatarsal ligaments |  | LA: Ligamenta tarsometatarsalia plantaria |  |
| 416 | `ligamenta_cuneometatarsea_interossea` | Bağ, çift | 1958 | Ligamenta cuneometatarsea interossea | Cuneometatarsal interosseous ligaments |  | LA: Ligamenta cuneometatarsalia interossea |  |
| 417 | `articulationes_intermetatarseae` | Eklem, çift | 1959 | Articulationes intermetatarseae | Intermetatarsal joints |  | LA: Articulationes intermetatarsales |  |
| 418 | `ligamenta_metatarsea_interossea` | Bağ, çift | 1960 | Ligamenta metatarsea interossea | Metatarsal interosseous ligaments |  | LA: Ligamenta metatarsalia interossea |  |
| 419 | `ligamenta_metatarsea_dorsalia` | Bağ, çift | 1961 | Ligamenta metatarsea dorsalia | Dorsal metatarsal ligaments |  | LA: Ligamenta metatarsalia dorsalia |  |
| 420 | `ligamenta_metatarsea_plantaria` | Bağ, çift | 1962 | Ligamenta metatarsea plantaria | Plantar metatarsal ligaments |  | LA: Ligamenta metatarsalia plantaria |  |
| 421 | `ligamentum_intersesamoideum` | Bağ, çift | 1963 | Ligamentum intersesamoideum | Intersesamoid ligament |  |  |  |
| 422 | `articulationes_metatarsophalangeae` | Eklem, çift | 1964 | Articulationes metatarsophalangeae | Metatarsophalangeal joints |  |  |  |
| 423 | `ligamenta_metatarsophalangea_collateralia` | Bağ, çift | 1965 | Ligamenta metatarsophalangea collateralia | Collateral metatarsophalangeal ligaments |  |  |  |
| 424 | `ligamenta_metatarsophalangea_plantaria` | Bağ, çift | 1966 | Ligamenta metatarsophalangea plantaria | Plantar metatarsophalangeal ligaments |  |  |  |
| 425 | `ligamentum_metatarseum_transversum_profundum` | Bağ, çift | 1967 | Ligamentum metatarseum transversum profundum | Deep transverse metatarsal ligament |  | LA: Ligamentum metatarsale transversum profundum |  |
| 426 | `articulationes_interphalangeae_pedis` | Eklem, çift | 1968 | Articulationes interphalangeae pedis | Interphalangeal joints of foot |  |  |  |
| 427 | `articulationes_interphalangeae_proximales_pedis` | Eklem, çift | 1969 | Articulationes interphalangeae proximales pedis | Proximal interphalangeal joints of foot |  |  |  |
| 428 | `articulationes_interphalangeae_distales_pedis` | Eklem, çift | 1970 | Articulationes interphalangeae distales pedis | Distal interphalangeal joints of foot |  |  |  |
| 429 | `articulatio_interphalangea_hallucis` | Eklem, çift | 1971 | Articulatio interphalangea hallucis | Interphalangeal joint of great toe |  |  |  |
| 430 | `ligamenta_interphalangea_collateralia_pedis` | Bağ, çift | 1972 | Ligamenta interphalangea collateralia pedis | Collateral interphalangeal ligaments of foot |  |  |  |
| 431 | `ligamenta_interphalangea_plantaria` | Bağ, çift | 1973 | Ligamenta interphalangea plantaria | Plantar interphalangeal ligaments |  |  |  |

## Systema musculare

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 432 | `systema_musculare` | Grup | 1974 | Systema musculare | Muscular system |  |  |  |
| 433 | `pars_cranialis_systematis_muscularis` | Grup | 2039 | Pars cranialis systematis muscularis | Cranial part of muscular system |  |  |  |
| 434 | `musculi_capitis` | Grup | 2040 | Musculi capitis | Muscles of head |  |  |  |
| 435 | `musculi_externi_bulbi_oculi` | Grup | 2041 | Musculi externi bulbi oculi | Extraocular muscles |  | EN: Extra-ocular muscles; Extrinsic muscles of eyeball |  |
| 436 | `rectus_superior` | Kas, çift | 2042 | Musculus rectus superior | Superior rectus muscle |  |  |  |
| 437 | `rectus_inferior` | Kas, çift | 2043 | Musculus rectus inferior | Inferior rectus muscle |  |  |  |
| 438 | `rectus_medialis` | Kas, çift | 2044 | Musculus rectus medialis | Medial rectus muscle |  |  |  |
| 439 | `rectus_lateralis_bulbi_oculi` | Kas, çift | 2045 | Musculus rectus lateralis bulbi oculi | Lateral rectus muscle |  | LA: Musculus rectus lateralis |  |
| 440 | `anulus_tendineus_communis` | Tendon, çift | 2047 | Anulus tendineus communis | Common tendinous ring |  | EN: Common anular tendon |  |
| 441 | `obliquus_superior_bulbi_oculi` | Kas, çift | 2048 | Musculus obliquus superior bulbi oculi | Superior oblique muscle |  | LA: Musculus obliquus superior |  |
| 442 | `trochlea_musculi_obliqui_superioris` | Tendon, çift | 2049 | Trochlea musculi obliqui superioris | Trochlea of superior oblique muscle |  |  |  |
| 443 | `obliquus_inferior_bulbi_oculi` | Kas, çift | 2051 | Musculus obliquus inferior bulbi oculi | Inferior oblique muscle |  | LA: Musculus obliquus inferior |  |
| 444 | `levator_palpebrae_superioris` | Kas, çift | 2052 | Levator palpebrae superioris | Levator palpebrae superioris |  | LA: Musculus levator palpebrae superioris · EN: Levator palpebrae superioris muscle |  |
| 445 | `musculi_superficiales_capitis` | Grup | 2053 | Musculi superficiales capitis | Superficial muscles of head |  |  |  |
| 446 | `epicranius` | Kas, çift | 2054 | Musculus epicranius | Epicranius muscle |  |  |  |
| 447 | `frontalis` | Kas, çift | 2056 | Musculus frontalis | Frontalis muscle |  | LA: Venter frontalis musculi occipitofrontalis; Venter frontalis musculi epicranii · EN: Frontal belly of occipitofrontalis muscle; Frontal belly of epicranius muscle |  |
| 448 | `occipitalis` | Kas, çift | 2057 | Musculus occipitalis | Occipitalis muscle |  | LA: Venter occipitalis musculi occipitofrontalis; Venter occipitalis musculi epicranii · EN: Occipital belly of occipitofrontalis muscle; Occipital belly of epicranius muscle |  |
| 449 | `temporoparietalis` | Kas, çift | 2058 | Musculus temporoparietalis | Temporoparietalis muscle |  |  |  |
| 450 | `galea_aponeurotica` | Tendon | 2059 | Galea aponeurotica | Epicranial aponeurosis |  | LA: Aponeurosis epicranialis |  |
| 451 | `musculi_faciales` | Grup | 2060 | Musculi faciales | Facial muscles |  | LA: Musculi faciei |  |
| 452 | `procerus` | Kas, çift | 2061 | Musculus procerus | Procerus muscle |  |  |  |
| 453 | `nasalis` | Kas, çift | 2062 | Musculus nasalis | Nasalis muscle |  |  |  |
| 454 | `depressor_septi_nasi` | Kas, çift | 2065 | Depressor septi nasi | Depressor septi nasi |  | LA: Musculus depressor septi nasi · EN: Depressor septi nasi muscle |  |
| 455 | `orbicularis_oculi` | Kas, çift | 2066 | Musculus orbicularis oculi | Orbicularis oculi muscle |  |  |  |
| 456 | `pars_palpebralis_musculi_orbicularis_oculi` | Kas bölümü, çift | 2067 | Pars palpebralis musculi orbicularis oculi | Palpebral part of orbicularis oculi |  |  |  |
| 457 | `pars_orbitalis_musculi_orbicularis_oculi` | Kas bölümü, çift | 2070 | Pars orbitalis musculi orbicularis oculi | Orbital part of orbicularis oculi |  |  |  |
| 458 | `corrugator_supercilii` | Kas, çift | 2071 | Corrugator supercilii | Corrugator supercilii |  | LA: Musculus corrugator supercilii · EN: Corrugator supercilii muscle |  |
| 459 | `orbicularis_oris` | Kas | 2073 | Musculus orbicularis oris | Orbicularis oris muscle |  |  |  |
| 460 | `depressor_anguli_oris` | Kas, çift | 2076 | Depressor anguli oris | Depressor anguli oris |  | LA: Musculus depressor anguli oris · EN: Depressor anguli oris muscle |  |
| 461 | `risorius` | Kas, çift | 2078 | Musculus risorius | Risorius muscle |  |  |  |
| 462 | `zygomaticus_major` | Kas, çift | 2079 | Musculus zygomaticus major | Zygomaticus major muscle |  |  |  |
| 463 | `zygomaticus_minor` | Kas, çift | 2080 | Musculus zygomaticus minor | Zygomaticus minor muscle |  |  |  |
| 464 | `levator_labii_superioris` | Kas, çift | 2081 | Levator labii superioris | Levator labii superioris |  | LA: Musculus levator labii superioris · EN: Levator labii superioris muscle |  |
| 465 | `levator_nasolabialis` | Kas, çift | 2082 | Levator nasolabialis | Levator nasolabialis |  | LA: Musculus levator nasolabialis; Musculus levator labii superioris alaeque nasi · EN: Levator nasolabialis muscle; Levator labii superioris alaeque nasi muscle |  |
| 466 | `depressor_labii_inferioris` | Kas, çift | 2083 | Depressor labii inferioris | Depressor labii inferioris |  | LA: Musculus depressor labii inferioris · EN: Depressor labii inferioris muscle; Quadratus labii inferioris muscle |  |
| 467 | `levator_anguli_oris` | Kas, çift | 2084 | Levator anguli oris | Levator anguli oris |  | LA: Musculus levator anguli oris · EN: Levator anguli oris muscle |  |
| 468 | `bucinator` | Kas, çift | 2086 | Bucinator | Bucinator |  | LA: Musculus bucinator; Musculus buccinator · EN: Bucinator muscle; Buccinator muscle |  |
| 469 | `mentalis` | Kas, çift | 2087 | Musculus mentalis | Mentalis muscle |  |  |  |
| 470 | `musculi_masticatorii` | Grup | 2104 | Musculi masticatorii | Masticatory muscles |  | EN: Muscles of mastication |  |
| 471 | `masseter` | Kas, çift | 2105 | Masseter | Masseter |  | LA: Musculus masseter · EN: Masseter muscle |  |
| 472 | `pars_superficialis_masseteris` | Kas bölümü, çift | 2106 | Pars superficialis masseteris | Superficial part of masseter |  |  |  |
| 473 | `pars_profunda_masseteris` | Kas bölümü, çift | 2107 | Pars profunda masseteris | Deep part of masseter |  |  |  |
| 474 | `temporalis` | Kas, çift | 2108 | Musculus temporalis | Temporalis muscle |  | EN: Temporal muscle |  |
| 475 | `pterygoideus_lateralis` | Kas, çift | 2109 | Musculus pterygoideus lateralis | Lateral pterygoid muscle |  |  |  |
| 476 | `caput_superius_musculi_pterygoidei_lateralis` | Kas bölümü, çift | 2110 | Caput superius musculi pterygoidei lateralis | Superior head of lateral pterygoid muscle |  | EN: Upper head of lateral pterygoid muscle; Sphenomeniscus muscle |  |
| 477 | `caput_inferius_musculi_pterygoidei_lateralis` | Kas bölümü, çift | 2111 | Caput inferius musculi pterygoidei lateralis | Inferior head of lateral pterygoid muscle |  | EN: Lower head of lateral pterygoid muscle |  |
| 478 | `pterygoideus_medialis` | Kas, çift | 2113 | Musculus pterygoideus medialis | Medial pterygoid muscle |  |  |  |
| 479 | `musculi_linguae` | Grup | 2116 | Musculi linguae | Muscles of tongue |  |  |  |
| 480 | `genioglossus` | Kas, çift | 2117 | Musculus genioglossus | Genioglossus muscle |  |  |  |
| 481 | `hyoglossus` | Kas, çift | 2118 | Musculus hyoglossus | Hyoglossus muscle |  |  |  |
| 482 | `musculi_palati_mollis` | Grup | 2126 | Musculi palati mollis | Muscles of soft palate |  | LA: Musculi palati mollis et faucium |  |
| 483 | `palatopharyngeus` | Kas, çift | 2132 | Musculus palatopharyngeus | Palatopharyngeus muscle |  |  |  |
| 484 | `pars_cervicalis_systematis_muscularis` | Grup | 2145 | Pars cervicalis systematis muscularis | Cervical part of muscular system |  |  |  |
| 485 | `musculi_colli` | Grup | 2146 | Musculi colli | Muscles of neck |  | LA: Musculi cervicales |  |
| 486 | `platysma` | Kas, çift | 2147 | Platysma | Platysma |  | EN: Platysma muscle |  |
| 487 | `longus_colli` | Kas, çift | 2148 | Musculus longus colli | Longus colli muscle |  | LA: Musculus longus cervicis · EN: Longus cervicis muscle |  |
| 488 | `longus_capitis` | Kas, çift | 2149 | Musculus longus capitis | Longus capitis muscle |  |  |  |
| 489 | `rectus_anterior_capitis` | Kas, çift | 2150 | Musculus rectus anterior capitis | Rectus anterior capitis muscle |  | LA: Musculus rectus capitis anterior · EN: Rectus capitis anterior muscle |  |
| 490 | `rectus_lateralis_capitis` | Kas, çift | 2151 | Musculus rectus lateralis capitis | Rectus lateralis capitis muscle |  | LA: Musculus rectus capitis lateralis · EN: Rectus capitis lateralis muscle |  |
| 491 | `scalenus_anterior` | Kas, çift | 2152 | Musculus scalenus anterior | Scalenus anterior muscle |  | EN: Anterior scalene muscle |  |
| 492 | `scalenus_medius` | Kas, çift | 2153 | Musculus scalenus medius | Scalenus medius muscle |  | EN: Middle scalene muscle |  |
| 493 | `scalenus_posterior` | Kas, çift | 2154 | Musculus scalenus posterior | Scalenus posterior muscle |  | EN: Posterior scalene muscle |  |
| 494 | `sternocleidomastoideus` | Kas, çift | 2156 | Musculus sternocleidomastoideus | Sternocleidomastoid muscle |  |  |  |
| 495 | `musculi_suprahyoidei` | Grup | 2159 | Musculi suprahyoidei | Suprahyoid muscles |  |  |  |
| 496 | `digastricus` | Kas, çift | 2160 | Musculus digastricus | Digastric muscle |  |  |  |
| 497 | `venter_anterior_musculi_digastrici` | Kas bölümü, çift | 2161 | Venter anterior musculi digastrici | Anterior belly of digastric muscle |  |  |  |
| 498 | `tendo_intermedius_musculi_digastrici` | Tendon, çift | 2162 | Tendo intermedius musculi digastrici | Intermediate tendon of digastric muscle |  |  |  |
| 499 | `venter_posterior_musculi_digastrici` | Kas bölümü, çift | 2163 | Venter posterior musculi digastrici | Posterior belly of digastric muscle |  |  |  |
| 500 | `stylohyoideus` | Kas, çift | 2164 | Musculus stylohyoideus | Stylohyoid muscle |  |  |  |
| 501 | `mylohyoideus` | Kas, çift | 2165 | Musculus mylohyoideus | Mylohyoid muscle |  |  |  |
| 502 | `geniohyoideus` | Kas, çift | 2166 | Musculus geniohyoideus | Geniohyoid muscle |  |  |  |
| 503 | `musculi_infrahyoidei` | Grup | 2167 | Musculi infrahyoidei | Infrahyoid muscles |  | EN: Strap muscles |  |
| 504 | `sternohyoideus` | Kas, çift | 2168 | Musculus sternohyoideus | Sternohyoid muscle |  |  |  |
| 505 | `omohyoideus` | Kas, çift | 2169 | Musculus omohyoideus | Omohyoid muscle |  |  |  |
| 506 | `sternothyreoideus` | Kas, çift | 2173 | Musculus sternothyreoideus | Sternothyroid muscle |  | LA: Musculus sternothyroideus |  |
| 507 | `thyreohyoideus` | Kas, çift | 2174 | Musculus thyreohyoideus | Thyrohyoid muscle |  | LA: Musculus thyrohyoideus |  |
| 508 | `musculi_pharyngis` | Grup | 2176 | Musculi pharyngis | Pharyngeal muscles |  | LA: Tunica muscularis pharyngis · EN: Muscle layer of pharynx |  |
| 509 | `constrictor_superior_pharyngis` | Kas, çift | 2179 | Constrictor superior pharyngis | Superior pharyngeal constrictor |  | LA: Musculus constrictor superior pharyngis · EN: Superior constrictor muscle of pharynx |  |
| 510 | `constrictor_medius_pharyngis` | Kas, çift | 2184 | Constrictor medius pharyngis | Middle pharyngeal constrictor |  | LA: Musculus constrictor medius pharyngis · EN: Middle constrictor muscle of pharynx |  |
| 511 | `constrictor_inferior_pharyngis` | Kas, çift | 2187 | Constrictor inferior pharyngis | Inferior pharyngeal constrictor |  | LA: Musculus constrictor inferior pharyngis · EN: Inferior constrictor muscle of pharynx |  |
| 512 | `stylopharyngeus` | Kas, çift | 2190 | Musculus stylopharyngeus | Stylopharyngeus muscle |  |  |  |
| 513 | `musculi_laryngis` | Grup | 2192 | Musculi laryngis | Laryngeal muscles |  |  |  |
| 514 | `cricothyreoideus` | Kas, çift | 2193 | Musculus cricothyreoideus | Cricothyroid muscle |  | LA: Musculus cricothyroideus |  |
| 515 | `pars_recta_musculi_cricothyreoidei` | Kas bölümü, çift | 2194 | Pars recta musculi cricothyreoidei | Straight part of cricothyroid muscle |  |  |  |
| 516 | `pars_obliqua_musculi_cricothyreoidei` | Kas bölümü, çift | 2195 | Pars obliqua musculi cricothyreoidei | Oblique part of cricothyroid muscle |  |  |  |
| 517 | `cricoarytenoideus_posterior` | Kas, çift | 2196 | Musculus cricoarytenoideus posterior | Posterior cricoarytenoid muscle |  | EN: Posterior crico-arytenoid muscle |  |
| 518 | `cricoarytenoideus_lateralis` | Kas, çift | 2198 | Musculus cricoarytenoideus lateralis | Lateral cricoarytenoid muscle |  | EN: Lateral crico-arytenoid muscle |  |
| 519 | `thyreoarytenoideus` | Kas, çift | 2199 | Musculus thyreoarytenoideus | Thyroarytenoid muscle |  | LA: Musculus thyroarytenoideus · EN: Thyro-arytenoid muscle |  |
| 520 | `pars_externa_musculi_thyreoarytenoidei` | Kas bölümü, çift | 2200 | Pars externa musculi thyreoarytenoidei | External part of thyroarytenoid muscle |  | EN: External part of thyro-arytenoid muscle; Lateral part of thyroarytenoid muscle |  |
| 521 | `pars_thyreoepiglottica_musculi_thyreoarytenoidei` | Kas bölümü, çift | 2201 | Pars thyreoepiglottica musculi thyreoarytenoidei | Thyroepiglottic part of thyroarytenoid muscle |  | LA: Pars thyroepiglottica musculi thyroarytenoidei · EN: Thyro-epiglottic part of thyro-arytenoid muscle |  |
| 522 | `pars_aryepiglottica_musculi_arytenoidei_obliqui` | Kas bölümü, çift | 2204 | Pars aryepiglottica musculi arytenoidei obliqui | Aryepiglottic part of oblique arytenoid muscle |  | EN: Ary-epiglottic part of oblique arytenoid muscle |  |
| 523 | `arytenoideus_transversus` | Kas | 2205 | Musculus arytenoideus transversus | Transverse arytenoid muscle |  |  |  |
| 524 | `pars_dorsalis_systematis_muscularis` | Grup | 2224 | Pars dorsalis systematis muscularis | Dorsal part of muscular system |  |  |  |
| 525 | `musculi_hypaxiales_dorsi` | Grup | 2225 | Musculi hypaxiales dorsi | Hypaxial muscles of back |  |  |  |
| 526 | `trapezius` | Kas, çift | 2226 | Musculus trapezius | Trapezius muscle |  |  |  |
| 527 | `pars_descendens_musculi_trapezii` | Kas bölümü, çift | 2227 | Pars descendens musculi trapezii | Descending part of trapezius muscle |  | EN: Superior part of trapezius muscle |  |
| 528 | `pars_transversa_musculi_trapezii` | Kas bölümü, çift | 2228 | Pars transversa musculi trapezii | Transverse part of trapezius muscle |  | EN: Middle part of trapezius muscle |  |
| 529 | `pars_ascendens_musculi_trapezii` | Kas bölümü, çift | 2229 | Pars ascendens musculi trapezii | Ascending part of trapezius muscle |  | EN: Inferior part of trapezius muscle |  |
| 530 | `latissimus_dorsi` | Kas, çift | 2231 | Musculus latissimus dorsi | Latissimus dorsi muscle |  |  |  |
| 531 | `rhomboideus_major` | Kas, çift | 2232 | Musculus rhomboideus major | Rhomboid major muscle |  |  |  |
| 532 | `rhomboideus_minor` | Kas, çift | 2233 | Musculus rhomboideus minor | Rhomboid minor muscle |  |  |  |
| 533 | `levator_scapulae` | Kas, çift | 2234 | Levator scapulae | Levator scapulae |  | LA: Musculus levator scapulae · EN: Levator scapulae muscle |  |
| 534 | `serratus_posterior_inferior` | Kas, çift | 2235 | Musculus serratus posterior inferior | Serratus posterior inferior muscle |  |  |  |
| 535 | `serratus_posterior_superior` | Kas, çift | 2236 | Musculus serratus posterior superior | Serratus posterior superior muscle |  |  |  |
| 536 | `partes_dorsales_musculorum_intertransversariorum_lateralium_lumborum` | Kas, çift | 2240 | Partes dorsales musculorum intertransversariorum lateralium lumborum | Dorsal parts of lateral intertransversarii lumborum muscles |  | EN: Posterior parts of lateral intertransversarii lumborum muscles |  |
| 537 | `partes_ventrales_musculorum_intertransversariorum_lateralium_lumborum` | Kas, çift | 2241 | Partes ventrales musculorum intertransversariorum lateralium lumborum | Ventral parts of lateral intertransversarii lumborum muscles |  | EN: Anterior parts of lateral intertransversarii lumborum muscles |  |
| 538 | `musculi_epaxiales` | Grup | 2247 | Musculi epaxiales | Epaxial muscles |  | LA: Musculi dorsi proprii · EN: Muscles of back proper; Deep back muscles; True back muscles |  |
| 539 | `musculi_suboccipitales` | Grup | 2248 | Musculi suboccipitales | Suboccipital muscles |  |  |  |
| 540 | `rectus_posterior_major_capitis` | Kas, çift | 2249 | Musculus rectus posterior major capitis | Rectus posterior major capitis muscle |  | LA: Musculus rectus capitis posterior major · EN: Rectus capitis posterior major muscle |  |
| 541 | `rectus_posterior_minor_capitis` | Kas, çift | 2250 | Musculus rectus posterior minor capitis | Rectus posterior minor capitis muscle |  | LA: Musculus rectus capitis posterior minor · EN: Rectus capitis posterior minor muscle |  |
| 542 | `obliquus_superior_capitis` | Kas, çift | 2251 | Musculus obliquus superior capitis | Obliquus superior capitis muscle |  | LA: Musculus obliquus capitis superior · EN: Obliquus capitis superior muscle |  |
| 543 | `obliquus_inferior_capitis` | Kas, çift | 2252 | Musculus obliquus inferior capitis | Obliquus inferior capitis muscle |  | LA: Musculus obliquus capitis inferior · EN: Obliquus capitis inferior muscle |  |
| 544 | `erector_spinae` | Kas, çift | 2254 | Erector spinae | Erector spinae |  | LA: Musculus erector spinae · EN: Erector spinae muscle; Sacrospinalis muscle |  |
| 545 | `musculi_iliocostales` | Grup | 2257 | Musculi iliocostales | Iliocostalis muscles |  | LA: Musculus iliocostalis · EN: Iliocostalis muscle |  |
| 546 | `iliocostalis_lumborum` | Kas, çift | 2258 | Musculus iliocostalis lumborum | Iliocostalis lumborum muscle |  | LA: Divisio lateralis erectoris spinae lumborum · EN: Lateral division of lumbar erector spinae |  |
| 547 | `iliocostalis_thoracis` | Kas, çift | 2260 | Musculus iliocostalis thoracis | Iliocostalis thoracis muscle |  |  |  |
| 548 | `iliocostalis_colli` | Kas, çift | 2261 | Musculus iliocostalis colli | Iliocostalis colli muscle |  | LA: Musculus iliocostalis cervicis · EN: Iliocostalis cervicis muscle |  |
| 549 | `musculi_longissimi` | Grup | 2262 | Musculi longissimi | Longissimus muscles |  | LA: Musculus longissimus · EN: Longissimus muscle |  |
| 550 | `longissimus_thoracis` | Kas, çift | 2263 | Musculus longissimus thoracis | Longissimus thoracis muscle |  |  |  |
| 551 | `longissimus_colli` | Kas, çift | 2265 | Musculus longissimus colli | Longissimus colli muscle |  | LA: Musculus longissimus cervicis · EN: Longissimus cervicis muscle |  |
| 552 | `longissimus_capitis` | Kas, çift | 2266 | Musculus longissimus capitis | Longissimus capitis muscle |  |  |  |
| 553 | `musculi_spinales` | Grup | 2267 | Musculi spinales | Spinalis muscles |  | LA: Musculus spinalis · EN: Spinalis muscle |  |
| 554 | `spinalis_thoracis` | Kas, çift | 2268 | Musculus spinalis thoracis | Spinalis thoracis muscle |  |  |  |
| 555 | `spinalis_colli` | Kas, çift | 2269 | Musculus spinalis colli | Spinalis colli muscle |  | LA: Musculus spinalis cervicis · EN: Spinalis cervicis muscle |  |
| 556 | `spinalis_capitis` | Kas, çift | 2270 | Musculus spinalis capitis | Spinalis capitis muscle |  |  |  |
| 557 | `musculi_spinotransversales` | Grup | 2271 | Musculi spinotransversales | Spinotransversales muscles |  |  |  |
| 558 | `musculi_splenii` | Grup | 2272 | Musculi splenii | Splenius muscles |  | LA: Musculus splenius · EN: Splenius muscle |  |
| 559 | `splenius_capitis` | Kas, çift | 2273 | Musculus splenius capitis | Splenius capitis muscle |  |  |  |
| 560 | `splenius_colli` | Kas, çift | 2274 | Musculus splenius colli | Splenius colli muscle |  | LA: Musculus splenius cervicis · EN: Splenius cervicis muscle |  |
| 561 | `musculi_transversospinales` | Grup | 2275 | Musculi transversospinales | Transversospinal muscles |  | EN: Transversospinales muscles |  |
| 562 | `musculi_multifidi` | Grup | 2276 | Musculi multifidi | Multifidus muscles |  | LA: Musculus multifidus · EN: Multifidus muscle |  |
| 563 | `multifidus_lumborum` | Kas, çift | 2277 | Musculus multifidus lumborum | Multifidus lumborum muscle |  |  |  |
| 564 | `multifidus_thoracis` | Kas, çift | 2278 | Musculus multifidus thoracis | Multifidus thoracis muscle |  |  |  |
| 565 | `multifidus_colli` | Kas, çift | 2279 | Musculus multifidus colli | Multifidus colli muscle |  | LA: Musculus multifidus cervicis · EN: Multifidus cervicis muscle |  |
| 566 | `musculi_semispinales` | Grup | 2280 | Musculi semispinales | Semispinalis muscles |  | LA: Musculus semispinalis · EN: Semispinalis muscle |  |
| 567 | `semispinalis_thoracis` | Kas, çift | 2281 | Musculus semispinalis thoracis | Semispinalis thoracis muscle |  |  |  |
| 568 | `semispinalis_colli` | Kas, çift | 2282 | Musculus semispinalis colli | Semispinalis colli muscle |  | LA: Musculus semispinalis cervicis · EN: Semispinalis cervicis muscle |  |
| 569 | `rotatores` | Kas, çift | 2284 | Rotatores | Rotatores |  | LA: Musculi rotatores · EN: Rotator muscles |  |
| 570 | `musculi_interspinales` | Grup | 2290 | Musculi interspinales | Interspinales muscles |  |  |  |
| 571 | `musculi_interspinales_lumborum` | Kas, çift | 2291 | Musculi interspinales lumborum | Interspinales lumborum muscles |  |  |  |
| 572 | `musculi_interspinales_thoracis` | Kas, çift | 2292 | Musculi interspinales thoracis | Interspinales thoracis muscles |  |  |  |
| 573 | `musculi_interspinales_colli` | Kas, çift | 2293 | Musculi interspinales colli | Interspinales colli muscles |  | LA: Musculi interspinales cervicis · EN: Interspinales cervicis muscles |  |
| 574 | `pars_thoracica_systematis_muscularis` | Grup | 2298 | Pars thoracica systematis muscularis | Thoracic part of muscular system |  |  |  |
| 575 | `musculi_thoracis` | Grup | 2299 | Musculi thoracis | Muscles of thorax |  |  |  |
| 576 | `pectoralis_major` | Kas, çift | 2301 | Musculus pectoralis major | Pectoralis major muscle |  |  |  |
| 577 | `pars_clavicularis_musculi_pectoralis_majoris` | Kas bölümü, çift | 2302 | Pars clavicularis musculi pectoralis majoris | Clavicular head of pectoralis major muscle |  |  |  |
| 578 | `pars_sternocostalis_musculi_pectoralis_majoris` | Kas bölümü, çift | 2303 | Pars sternocostalis musculi pectoralis majoris | Sternocostal head of pectoralis major muscle |  |  |  |
| 579 | `pars_abdominalis_musculi_pectoralis_majoris` | Kas bölümü, çift | 2304 | Pars abdominalis musculi pectoralis majoris | Abdominal part of pectoralis major muscle |  |  |  |
| 580 | `pectoralis_minor` | Kas, çift | 2305 | Musculus pectoralis minor | Pectoralis minor muscle |  |  |  |
| 581 | `subclavius` | Kas, çift | 2306 | Musculus subclavius | Subclavius muscle |  |  |  |
| 582 | `serratus_anterior` | Kas, çift | 2307 | Musculus serratus anterior | Serratus anterior muscle |  |  |  |
| 583 | `levatores_costarum` | Grup | 2308 | Levatores costarum | Levatores costarum |  | LA: Musculi levatores costarum · EN: Levatores costarum muscles; Levator costae muscles |  |
| 584 | `levatores_longi_costarum` | Kas, çift | 2309 | Levatores longi costarum | Levatores longi costarum |  | LA: Musculi levatores costarum longi · EN: Levatores costarum longi muscles |  |
| 585 | `levatores_breves_costarum` | Kas, çift | 2310 | Levatores breves costarum | Levatores breves costarum |  | LA: Musculi levatores costarum breves · EN: Levatores costarum breves muscles |  |
| 586 | `musculi_intercostales_externi` | Kas, çift | 2311 | Musculi intercostales externi | External intercostal muscles |  |  |  |
| 587 | `musculi_intercostales_interni` | Kas, çift | 2312 | Musculi intercostales interni | Internal intercostal muscles |  |  |  |
| 588 | `musculi_intercostales_intimi` | Kas, çift | 2313 | Musculi intercostales intimi | Innermost intercostal muscles |  |  |  |
| 589 | `transversus_thoracis` | Kas, çift | 2315 | Musculus transversus thoracis | Transversus thoracis muscle |  |  |  |
| 590 | `diaphragma` | Kas | 2327 | Diaphragma | Diaphragm | Diyafram | LA: Diaphragma thoracicum · EN: Thoracic diaphragm | Türkçe onaylı |
| 591 | `pars_abdominalis_systematis_muscularis` | Grup | 2355 | Pars abdominalis systematis muscularis | Abdominal part of muscular system |  |  |  |
| 592 | `musculi_abdominis` | Grup | 2356 | Musculi abdominis | Muscles of abdomen |  |  |  |
| 593 | `rectus_abdominis` | Kas, çift | 2357 | Musculus rectus abdominis | Rectus abdominis muscle |  |  |  |
| 594 | `pyramidalis` | Kas, çift | 2363 | Musculus pyramidalis | Pyramidalis muscle |  |  |  |
| 595 | `obliquus_externus_abdominis` | Kas, çift | 2364 | Musculus obliquus externus abdominis | External abdominal oblique muscle |  | EN: External oblique muscle |  |
| 596 | `ligamentum_inguinale` | Fasya, çift | 2365 | Ligamentum inguinale | Inguinal ligament |  | LA: Arcus inguinalis |  |
| 597 | `obliquus_internus_abdominis` | Kas, çift | 2373 | Musculus obliquus internus abdominis | Internal abdominal oblique muscle |  | EN: Internal oblique muscle |  |
| 598 | `transversus_abdominis` | Kas, çift | 2375 | Musculus transversus abdominis | Transversus abdominis muscle |  | EN: Transverse abdominal muscle |  |
| 599 | `linea_alba` | Fasya | 2377 | Linea alba | Linea alba |  |  |  |
| 600 | `quadratus_lumborum` | Kas, çift | 2382 | Musculus quadratus lumborum | Quadratus lumborum muscle |  |  |  |
| 601 | `pars_pelvica_systematis_muscularis` | Grup | 2396 | Pars pelvica systematis muscularis | Pelvic part of muscular system |  |  |  |
| 602 | `musculi_pelvis` | Grup | 2397 | Musculi pelvis | Muscles of pelvis |  |  |  |
| 603 | `diaphragma_pelvis` | Grup | 2402 | Diaphragma pelvis | Pelvic diaphragm |  | EN: Pelvic floor |  |
| 604 | `levator_ani` | Kas, çift | 2403 | Levator ani | Levator ani |  | LA: Musculus levator ani · EN: Levator ani muscle |  |
| 605 | `iliococcygeus` | Kas, çift | 2404 | Musculus iliococcygeus | Iliococcygeus muscle |  |  |  |
| 606 | `pubococcygeus` | Kas, çift | 2405 | Musculus pubococcygeus | Pubococcygeus muscle |  |  |  |
| 607 | `puboanalis` | Kas, çift | 2406 | Musculus puboanalis | Puboanalis muscle |  | LA: Musculus puborectalis · EN: Pubo-analis muscle; Puborectalis muscle |  |
| 608 | `arcus_tendineus_levatoris_ani` | Tendon, çift | 2434 | Arcus tendineus levatoris ani | Tendinous arch of levator ani |  | EN: Tendinous arch of levator ani muscle |  |
| 609 | `coccygeus` | Kas, çift | 2412 | Musculus coccygeus | Coccygeus muscle |  | LA: Musculus ischiococcygeus · EN: Ischiococcygeus muscle |  |
| 610 | `musculi_perinei` | Grup | 2413 | Musculi perinei | Perineal muscles |  |  |  |
| 611 | `sphincter_externus_ani` | Kas | 2426 | Sphincter externus ani | External anal sphincter |  | LA: Musculus sphincter ani externus · EN: External anal sphincter muscle |  |
| 612 | `systema_musculare_membri_superioris` | Grup | 2449 | Systema musculare membri superioris | Muscular system of upper limb |  |  |  |
| 613 | `musculi_membri_superioris` | Grup | 2450 | Musculi membri superioris | Muscles of upper limb |  |  |  |
| 614 | `musculi_scapulohumerales` | Grup | 2451 | Musculi scapulohumerales | Scapulohumeral muscles |  |  |  |
| 615 | `deltoideus` | Kas, çift | 2452 | Musculus deltoideus | Deltoid muscle |  |  |  |
| 616 | `pars_clavicularis_musculi_deltoidei` | Kas bölümü, çift | 2453 | Pars clavicularis musculi deltoidei | Clavicular part of deltoid muscle |  |  |  |
| 617 | `pars_acromialis_musculi_deltoidei` | Kas bölümü, çift | 2454 | Pars acromialis musculi deltoidei | Acromial part of deltoid muscle |  |  |  |
| 618 | `pars_spinalis_scapularis_musculi_deltoidei` | Kas bölümü, çift | 2455 | Pars spinalis scapularis musculi deltoidei | Scapular spinal part of deltoid muscle |  | LA: Pars spinalis musculi deltoidei · EN: Spinal part of deltoid muscle |  |
| 619 | `musculi_cuffiae_musculotendineae` | Grup | 2456 | Musculi cuffiae musculotendineae | Rotator cuff muscles |  | LA: Musculi manicae rotatoriae |  |
| 620 | `supraspinatus` | Kas, çift | 2457 | Musculus supraspinatus | Supraspinatus muscle |  |  |  |
| 621 | `infraspinatus` | Kas, çift | 2458 | Musculus infraspinatus | Infraspinatus muscle |  |  |  |
| 622 | `teres_minor` | Kas, çift | 2459 | Musculus teres minor | Teres minor muscle |  |  |  |
| 623 | `subscapularis` | Kas, çift | 2460 | Musculus subscapularis | Subscapularis muscle |  |  |  |
| 624 | `teres_major` | Kas, çift | 2462 | Musculus teres major | Teres major muscle |  |  |  |
| 625 | `compartimentum_anterius_brachii` | Grup | 2463 | Compartimentum anterius brachii | Anterior compartment of arm |  | LA: Compartimentum flexorium brachii · EN: Flexor compartment of arm |  |
| 626 | `biceps_brachii` | Kas, çift | 2464 | Musculus biceps brachii | Biceps brachii muscle |  |  |  |
| 627 | `caput_longum_musculi_bicipitis_brachii` | Kas bölümü, çift | 2465 | Caput longum musculi bicipitis brachii | Long head of biceps brachii |  |  |  |
| 628 | `caput_breve_musculi_bicipitis_brachii` | Kas bölümü, çift | 2466 | Caput breve musculi bicipitis brachii | Short head of biceps brachii |  |  |  |
| 629 | `coracobrachialis` | Kas, çift | 2468 | Musculus coracobrachialis | Coracobrachialis muscle |  |  |  |
| 630 | `brachialis` | Kas, çift | 2469 | Musculus brachialis | Brachialis muscle |  |  |  |
| 631 | `compartimentum_posterius_brachii` | Grup | 2470 | Compartimentum posterius brachii | Posterior compartment of arm |  | LA: Compartimentum extensorium brachii · EN: Extensor compartment of arm |  |
| 632 | `triceps_brachii` | Kas, çift | 2471 | Musculus triceps brachii | Triceps brachii muscle |  |  |  |
| 633 | `caput_longum_musculi_tricipitis_brachii` | Kas bölümü, çift | 2472 | Caput longum musculi tricipitis brachii | Long head of triceps brachii |  |  |  |
| 634 | `caput_laterale_musculi_tricipitis_brachii` | Kas bölümü, çift | 2473 | Caput laterale musculi tricipitis brachii | Lateral head of triceps brachii |  |  |  |
| 635 | `caput_mediale_musculi_tricipitis_brachii` | Kas bölümü, çift | 2474 | Caput mediale musculi tricipitis brachii | Medial head of triceps brachii |  | LA: Caput profundum musculi tricipitis brachii · EN: Deep head of triceps brachii |  |
| 636 | `compartimentum_anterius_antebrachii` | Grup | 2476 | Compartimentum anterius antebrachii | Anterior compartment of forearm |  | LA: Compartimentum flexorium antebrachii · EN: Flexor compartment of forearm |  |
| 637 | `pars_superficialis_compartimenti_anterioris_antebrachii` | Grup | 2477 | Pars superficialis compartimenti anterioris antebrachii | Superficial part of anterior compartment of forearm |  |  |  |
| 638 | `pronator_teres` | Kas, çift | 2478 | Pronator teres | Pronator teres |  | LA: Musculus pronator teres · EN: Pronator teres muscle |  |
| 639 | `caput_superficiale_pronatoris_teretis` | Kas bölümü, çift | 2479 | Caput superficiale pronatoris teretis | Superficial head of pronator teres |  | LA: Caput humerale pronatoris teretis · EN: Humeral head of pronator teres |  |
| 640 | `caput_profundum_pronatoris_teretis` | Kas bölümü, çift | 2480 | Caput profundum pronatoris teretis | Deep head of pronator teres |  | LA: Caput ulnare pronatoris teretis · EN: Ulnar head of pronator teres |  |
| 641 | `flexor_radialis_carpi` | Kas, çift | 2481 | Flexor radialis carpi | Flexor carpi radialis |  | LA: Musculus flexor carpi radialis · EN: Flexor carpi radialis muscle |  |
| 642 | `palmaris_longus` | Kas, çift | 2482 | Musculus palmaris longus | Palmaris longus muscle |  |  |  |
| 643 | `flexor_ulnaris_carpi` | Kas, çift | 2483 | Flexor ulnaris carpi | Flexor carpi ulnaris |  | LA: Musculus flexor carpi ulnaris · EN: Flexor carpi ulnaris muscle |  |
| 644 | `caput_humerale_flexoris_ulnaris_carpi` | Kas bölümü, çift | 2484 | Caput humerale flexoris ulnaris carpi | Humeral head of flexor carpi ulnaris |  |  |  |
| 645 | `caput_ulnare_flexoris_ulnaris_carpi` | Kas bölümü, çift | 2485 | Caput ulnare flexoris ulnaris carpi | Ulnar head of flexor carpi ulnaris |  |  |  |
| 646 | `flexor_superficialis_digitorum` | Kas, çift | 2486 | Flexor superficialis digitorum | Flexor digitorum superficialis |  | LA: Musculus flexor digitorum superficialis · EN: Flexor digitorum superficialis muscle; Flexor digitorum sublimis |  |
| 647 | `caput_humeroulnare_flexoris_superficialis_digitorum` | Kas bölümü, çift | 2487 | Caput humeroulnare flexoris superficialis digitorum | Humeroulnar head of flexor digitorum superficialis |  | EN: Humero-ulnar head of flexor digitorum superficialis |  |
| 648 | `caput_radiale_flexoris_superficialis_digitorum` | Kas bölümü, çift | 2488 | Caput radiale flexoris superficialis digitorum | Radial head of flexor digitorum superficialis |  |  |  |
| 649 | `pars_profunda_compartimenti_anterioris_antebrachii` | Grup | 2490 | Pars profunda compartimenti anterioris antebrachii | Deep part of anterior compartment of forearm |  |  |  |
| 650 | `flexor_profundus_digitorum` | Kas, çift | 2491 | Flexor profundus digitorum | Flexor digitorum profundus |  | LA: Musculus flexor digitorum profundus · EN: Flexor digitorum profundus muscle |  |
| 651 | `flexor_longus_pollicis` | Kas, çift | 2492 | Flexor longus pollicis | Flexor pollicis longus |  | LA: Musculus flexor pollicis longus · EN: Flexor pollicis longus muscle |  |
| 652 | `pronator_quadratus` | Kas, çift | 2493 | Pronator quadratus | Pronator quadratus |  | LA: Musculus pronator quadratus · EN: Pronator quadratus muscle |  |
| 653 | `compartimentum_posterius_antebrachii` | Grup | 2494 | Compartimentum posterius antebrachii | Posterior compartment of forearm |  | LA: Compartimentum extensorium antebrachii · EN: Extensor compartment of forearm |  |
| 654 | `pars_superficialis_compartimenti_posterioris_antebrachii` | Grup | 2495 | Pars superficialis compartimenti posterioris antebrachii | Superficial part of posterior compartment of forearm |  |  |  |
| 655 | `brachioradialis` | Kas, çift | 2496 | Musculus brachioradialis | Brachioradialis muscle |  |  |  |
| 656 | `extensor_radialis_longus_carpi` | Kas, çift | 2497 | Extensor radialis longus carpi | Extensor carpi radialis longus |  | LA: Musculus extensor carpi radialis longus · EN: Extensor carpi radialis longus muscle |  |
| 657 | `extensor_radialis_brevis_carpi` | Kas, çift | 2499 | Extensor radialis brevis carpi | Extensor carpi radialis brevis |  | LA: Musculus extensor carpi radialis brevis · EN: Extensor carpi radialis brevis muscle |  |
| 658 | `extensor_digitorum` | Kas, çift | 2500 | Extensor digitorum | Extensor digitorum |  | LA: Musculus extensor digitorum · EN: Extensor digitorum muscle |  |
| 659 | `extensor_digiti_minimi` | Kas, çift | 2506 | Extensor digiti minimi | Extensor digiti minimi |  | LA: Musculus extensor digiti minimi · EN: Extensor digiti minimi muscle |  |
| 660 | `extensor_ulnaris_carpi` | Kas, çift | 2507 | Extensor ulnaris carpi | Extensor carpi ulnaris |  | LA: Musculus extensor carpi ulnaris · EN: Extensor carpi ulnaris muscle |  |
| 661 | `caput_humerale_extensoris_ulnaris_carpi` | Kas bölümü, çift | 2508 | Caput humerale extensoris ulnaris carpi | Humeral head of extensor carpi ulnaris |  |  |  |
| 662 | `caput_ulnare_extensoris_ulnaris_carpi` | Kas bölümü, çift | 2509 | Caput ulnare extensoris ulnaris carpi | Ulnar head of extensor carpi ulnaris |  |  |  |
| 663 | `anconeus` | Kas, çift | 2510 | Musculus anconeus | Anconeus muscle |  |  |  |
| 664 | `pars_profunda_compartimenti_posterioris_antebrachii` | Grup | 2511 | Pars profunda compartimenti posterioris antebrachii | Deep part of posterior compartment of forearm |  |  |  |
| 665 | `supinator` | Kas, çift | 2512 | Supinator | Supinator |  | LA: Musculus supinator · EN: Supinator muscle |  |
| 666 | `extensor_indicis` | Kas, çift | 2515 | Extensor indicis | Extensor indicis |  | LA: Musculus extensor indicis · EN: Extensor indicis muscle |  |
| 667 | `extensor_longus_pollicis` | Kas, çift | 2516 | Extensor longus pollicis | Extensor pollicis longus |  | LA: Musculus extensor pollicis longus · EN: Extensor pollicis longus muscle |  |
| 668 | `abductor_longus_pollicis` | Kas, çift | 2517 | Abductor longus pollicis | Abductor pollicis longus |  | LA: Musculus abductor pollicis longus · EN: Abductor pollicis longus muscle |  |
| 669 | `extensor_brevis_pollicis` | Kas, çift | 2518 | Extensor brevis pollicis | Extensor pollicis brevis |  | LA: Musculus extensor pollicis brevis · EN: Extensor pollicis brevis muscle |  |
| 670 | `musculi_manus` | Grup | 2519 | Musculi manus | Muscles of hand |  |  |  |
| 671 | `abductor_brevis_pollicis` | Kas, çift | 2521 | Abductor brevis pollicis | Abductor pollicis brevis |  | LA: Musculus abductor pollicis brevis · EN: Abductor pollicis brevis muscle |  |
| 672 | `flexor_brevis_pollicis` | Kas, çift | 2522 | Flexor brevis pollicis | Flexor pollicis brevis |  | LA: Musculus flexor pollicis brevis · EN: Flexor pollicis brevis muscle |  |
| 673 | `caput_superficiale_flexoris_brevis_pollicis` | Kas bölümü, çift | 2523 | Caput superficiale flexoris brevis pollicis | Superficial head of flexor pollicis brevis |  |  |  |
| 674 | `caput_profundum_flexoris_brevis_pollicis` | Kas bölümü, çift | 2524 | Caput profundum flexoris brevis pollicis | Deep head of flexor pollicis brevis |  |  |  |
| 675 | `opponens_pollicis` | Kas, çift | 2525 | Musculus opponens pollicis | Opponens pollicis muscle |  |  |  |
| 676 | `adductor_pollicis` | Kas, çift | 2526 | Adductor pollicis | Adductor pollicis |  | LA: Musculus adductor pollicis · EN: Adductor pollicis muscle |  |
| 677 | `caput_obliquum_adductoris_pollicis` | Kas bölümü, çift | 2527 | Caput obliquum adductoris pollicis | Oblique head of adductor pollicis |  |  |  |
| 678 | `caput_transversum_adductoris_pollicis` | Kas bölümü, çift | 2528 | Caput transversum adductoris pollicis | Transverse head of adductor pollicis |  |  |  |
| 679 | `abductor_digiti_minimi_manus` | Kas, çift | 2529 | Abductor digiti minimi manus | Abductor digiti minimi of hand |  | LA: Musculus abductor digiti minimi manus · EN: Abductor digiti minimi muscle of hand |  |
| 680 | `flexor_digiti_minimi_manus` | Kas, çift | 2530 | Flexor digiti minimi manus | Flexor digiti minimi of hand |  | LA: Musculus flexor digiti minimi brevis manus · EN: Flexor digiti minimi brevis muscle of hand |  |
| 681 | `opponens_digiti_minimi_manus` | Kas, çift | 2531 | Musculus opponens digiti minimi manus | Opponens digiti minimi muscle of hand |  |  |  |
| 682 | `musculi_lumbricales_manus` | Kas, çift | 2532 | Musculi lumbricales manus | Lumbrical muscles of hand |  | LA: Musculi lumbricales I-IV manus · EN: Lumbricals of hand; Lumbrical muscles 1-4 of hand |  |
| 683 | `musculi_interossei_dorsales_manus` | Kas, çift | 2533 | Musculi interossei dorsales manus | Dorsal interossei muscles of hand |  | LA: Musculi interossei dorsales I-IV manus · EN: Dorsal interossei muscles 1-4 of hand |  |
| 684 | `musculi_interossei_palmares` | Kas, çift | 2534 | Musculi interossei palmares | Palmar interossei muscles |  | LA: Musculi interossei palmares I-III · EN: Palmar interossei muscles 1-3 |  |
| 685 | `bursae_membri_superioris` | Grup | 2554 | Bursae membri superioris | Bursae of upper limb |  |  |  |
| 686 | `bursa_subtendinea_musculi_trapezii` | Bursa, çift | 2555 | Bursa subtendinea musculi trapezii | Subtendinous bursa of trapezius muscle |  |  |  |
| 687 | `bursa_subcutanea_acromialis` | Bursa, çift | 2556 | Bursa subcutanea acromialis | Subcutaneous acromial bursa |  |  |  |
| 688 | `bursa_subacromialis` | Bursa, çift | 2557 | Bursa subacromialis | Subacromial bursa |  |  |  |
| 689 | `bursa_subdeltoidea` | Bursa, çift | 2558 | Bursa subdeltoidea | Subdeltoid bursa |  |  |  |
| 690 | `bursa_musculi_coracobrachialis` | Bursa, çift | 2559 | Bursa musculi coracobrachialis | Coracobrachial bursa |  |  |  |
| 691 | `bursa_subtendinea_musculi_infraspinati` | Bursa, çift | 2560 | Bursa subtendinea musculi infraspinati | Subtendinous bursa of infraspinatus muscle |  |  |  |
| 692 | `bursa_subtendinea_musculi_teretis_majoris` | Bursa, çift | 2562 | Bursa subtendinea musculi teretis majoris | Subtendinous bursa of teres major muscle |  |  |  |
| 693 | `bursa_subtendinea_musculi_tricipitis_brachii` | Bursa, çift | 2566 | Bursa subtendinea musculi tricipitis brachii | Subtendinous bursa of triceps brachii muscle |  |  |  |
| 694 | `bursa_bicipitoradialis` | Bursa, çift | 2567 | Bursa bicipitoradialis | Bicipitoradial bursa |  |  |  |
| 695 | `vaginae_tendinum_membri_superioris` | Grup | 2569 | Vaginae tendinum membri superioris | Tendon sheaths of upper limb |  |  |  |
| 696 | `vaginae_carpeae_tendinum` | Grup | 2571 | Vaginae carpeae tendinum | Carpal tendon sheaths |  | LA: Vaginae tendinum carpales |  |
| 697 | `vaginae_carpeae_palmares_tendinum` | Grup | 2572 | Vaginae carpeae palmares tendinum | Palmar carpal tendon sheaths |  | LA: Vaginae tendinum carpales palmares |  |
| 698 | `vagina_communis_tendinum_flexorum` | Tendon kılıfı, çift | 2575 | Vagina communis tendinum flexorum | Common flexor tendon sheath |  | LA: Vagina communis tendinum musculorum flexorum · EN: Ulnar bursa |  |
| 699 | `vaginae_carpeae_dorsales_tendinum` | Grup | 2576 | Vaginae carpeae dorsales tendinum | Dorsal carpal tendon sheaths |  | LA: Vaginae tendinum carpales dorsales |  |
| 700 | `vagina_tendinum_abductoris_longi_et_extensoris_brevis_pollicis` | Tendon kılıfı, çift | 2577 | Vagina tendinum abductoris longi et extensoris brevis pollicis | Tendon sheath of abductor pollicis longus and extensor pollicis brevis |  | LA: Vagina tendinum musculorum abductoris pollicis longi et extensoris pollicis brevis · EN: Tendon sheath of abductor pollicis longus and extensor pollicis brevis muscles |  |
| 701 | `vagina_tendinum_extensorum_radialium_carpi` | Tendon kılıfı, çift | 2578 | Vagina tendinum extensorum radialium carpi | Tendon sheath of extensors carpi radialis |  | LA: Vagina tendinum musculorum extensorum carpi radialium · EN: Tendon sheath of extensor carpi radialis muscles |  |
| 702 | `vagina_tendinum_extensoris_digitorum_et_extensoris_indicis` | Tendon kılıfı, çift | 2580 | Vagina tendinum extensoris digitorum et extensoris indicis | Tendon sheath of extensor digitorum and extensor indicis |  | LA: Vagina tendinum musculorum extensoris digitorum et extensoris indicis · EN: Tendon sheath of extensor digitorum and extensor indicis muscles |  |
| 703 | `vaginae_tendinum_digitorum_manus` | Grup | 2583 | Vaginae tendinum digitorum manus | Tendon sheaths of digits of hand |  |  |  |
| 704 | `pars_cruciformis_vaginae_fibrosae_digiti_manus` | Fasya, çift | 2586 | Pars cruciformis vaginae fibrosae digiti manus | Cruciform part of fibrous sheath of digit of hand |  | LA: Pars cruciformis I-III · EN: Cruciform part 1-3; C band 1-3 |  |
| 705 | `vaginae_synoviales_digitorum_manus` | Tendon kılıfı, çift | 2587 | Vaginae synoviales digitorum manus | Synovial sheaths of digits of hand |  | LA: Vaginae synoviales tendinum digitorum manus |  |
| 706 | `systema_musculare_membri_inferioris` | Grup | 2591 | Systema musculare membri inferioris | Muscular system of lower limb |  |  |  |
| 707 | `musculi_membri_inferioris` | Grup | 2592 | Musculi membri inferioris | Muscles of lower limb |  |  |  |
| 708 | `iliopsoas` | Kas, çift | 2593 | Iliopsoas | Iliopsoas muscle |  | LA: Musculus iliopsoae |  |
| 709 | `iliacus` | Kas, çift | 2594 | Musculus iliacus | Iliacus muscle |  |  |  |
| 710 | `psoas_major` | Kas, çift | 2595 | Psoas major | Psoas major |  | LA: Musculus major psoae · EN: Psoas major muscle |  |
| 711 | `musculi_glutei_superficiales` | Grup | 2597 | Musculi glutei superficiales | Superficial gluteal muscles |  |  |  |
| 712 | `gluteus_maximus` | Kas, çift | 2598 | Musculus gluteus maximus | Gluteus maximus muscle |  |  |  |
| 713 | `gluteus_medius` | Kas, çift | 2599 | Musculus gluteus medius | Gluteus medius muscle |  |  |  |
| 714 | `gluteus_minimus` | Kas, çift | 2600 | Musculus gluteus minimus | Gluteus minimus muscle |  |  |  |
| 715 | `tensor_fasciae_latae` | Kas, çift | 2602 | Tensor fasciae latae | Tensor fasciae latae |  | LA: Musculus tensor fasciae latae · EN: Tensor fasciae latae muscle; Tensor of fascia lata |  |

## Fasciae

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 716 | `tractus_iliotibialis` | Fasya, çift | 2690 | Tractus iliotibialis | Iliotibial tract |  | EN: Iliotibial band |  |

## Systema musculare

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 717 | `musculi_glutei_profundi` | Grup | 2603 | Musculi glutei profundi | Deep gluteal muscles |  | LA: Rotatores laterales femoris · EN: Lateral rotators of thigh |  |
| 718 | `piriformis` | Kas, çift | 2604 | Musculus piriformis | Piriformis muscle |  |  |  |
| 719 | `obturator_internus` | Kas, çift | 2605 | Obturator internus | Obturator internus |  | LA: Musculus obturatorius internus · EN: Obturator internus muscle |  |
| 720 | `gemellus_superior` | Kas, çift | 2606 | Musculus gemellus superior | Superior gemellus muscle |  | EN: Gemellus superior muscle |  |
| 721 | `gemellus_inferior` | Kas, çift | 2607 | Musculus gemellus inferior | Inferior gemellus muscle |  | EN: Gemellus inferior muscle |  |
| 722 | `quadratus_femoris` | Kas, çift | 2608 | Musculus quadratus femoris | Quadratus femoris muscle |  |  |  |
| 723 | `compartimentum_anterius_femoris` | Grup | 2609 | Compartimentum anterius femoris | Anterior compartment of thigh |  | LA: Compartimentum extensorium femoris · EN: Extensor compartment of thigh |  |
| 724 | `sartorius` | Kas, çift | 2610 | Musculus sartorius | Sartorius muscle |  |  |  |
| 725 | `quadriceps_femoris` | Kas, çift | 2613 | Musculus quadriceps femoris | Quadriceps femoris muscle |  |  |  |
| 726 | `rectus_femoris` | Kas, çift | 2614 | Musculus rectus femoris | Rectus femoris muscle |  |  |  |
| 727 | `vastus_lateralis` | Kas, çift | 2618 | Musculus vastus lateralis | Vastus lateralis muscle |  |  |  |
| 728 | `vastus_intermedius` | Kas, çift | 2619 | Musculus vastus intermedius | Vastus intermedius muscle |  |  |  |
| 729 | `vastus_medialis` | Kas, çift | 2620 | Musculus vastus medialis | Vastus medialis muscle |  |  |  |
| 730 | `retinaculum_mediale_patellae` | Fasya, çift | 2623 | Retinaculum mediale patellae | Medial patellar retinaculum |  |  |  |
| 731 | `retinaculum_laterale_patellae` | Fasya, çift | 2624 | Retinaculum laterale patellae | Lateral patellar retinaculum |  |  |  |
| 732 | `compartimentum_mediale_femoris` | Grup | 2626 | Compartimentum mediale femoris | Medial compartment of thigh |  | LA: Compartimentum adductorium femoris · EN: Adductor compartment of thigh |  |
| 733 | `pectineus` | Kas, çift | 2627 | Musculus pectineus | Pectineus muscle |  |  |  |
| 734 | `adductor_longus` | Kas, çift | 2628 | Adductor longus | Adductor longus |  | LA: Musculus adductor longus · EN: Adductor longus muscle |  |
| 735 | `adductor_brevis` | Kas, çift | 2629 | Adductor brevis | Adductor brevis |  | LA: Musculus adductor brevis · EN: Adductor brevis muscle |  |
| 736 | `adductor_magnus` | Kas, çift | 2630 | Adductor magnus | Adductor magnus |  | LA: Musculus adductor magnus · EN: Adductor magnus muscle |  |
| 737 | `adductor_minimus` | Kas bölümü, çift | 2632 | Adductor minimus | Adductor minimus |  | LA: Musculus adductor minimus · EN: Adductor minimus muscle |  |
| 738 | `gracilis` | Kas, çift | 2635 | Musculus gracilis | Gracilis muscle |  |  |  |
| 739 | `obturator_externus` | Kas, çift | 2636 | Obturator externus | Obturator externus |  | LA: Musculus obturatorius externus · EN: Obturator externus muscle |  |
| 740 | `compartimentum_posterius_femoris` | Grup | 2637 | Compartimentum posterius femoris | Posterior compartment of thigh |  | LA: Compartimentum flexorium femoris · EN: Flexor compartment of thigh |  |
| 741 | `biceps_femoris` | Kas, çift | 2638 | Musculus biceps femoris | Biceps femoris muscle |  |  |  |
| 742 | `caput_longum_musculi_bicipitis_femoris` | Kas bölümü, çift | 2639 | Caput longum musculi bicipitis femoris | Long head of biceps femoris |  |  |  |
| 743 | `caput_breve_musculi_bicipitis_femoris` | Kas bölümü, çift | 2640 | Caput breve musculi bicipitis femoris | Short head of biceps femoris |  |  |  |
| 744 | `semitendinosus` | Kas, çift | 2641 | Musculus semitendinosus | Semitendinosus muscle |  |  |  |
| 745 | `semimembranosus` | Kas, çift | 2642 | Musculus semimembranosus | Semimembranosus muscle |  |  |  |
| 746 | `compartimentum_anterius_cruris` | Grup | 2643 | Compartimentum anterius cruris | Anterior compartment of leg |  | LA: Compartimentum extensorium cruris · EN: Extensor compartment of leg |  |
| 747 | `tibialis_anterior` | Kas, çift | 2644 | Musculus tibialis anterior | Tibialis anterior muscle |  |  |  |
| 748 | `extensor_longus_digitorum` | Kas, çift | 2645 | Extensor longus digitorum | Extensor digitorum longus |  | LA: Musculus extensor digitorum longus · EN: Extensor digitorum longus muscle |  |
| 749 | `fibularis_tertius` | Kas, çift | 2649 | Musculus fibularis tertius | Fibularis tertius muscle |  |  |  |
| 750 | `extensor_longus_hallucis` | Kas, çift | 2650 | Extensor longus hallucis | Extensor hallucis longus |  | LA: Musculus extensor hallucis longus · EN: Extensor hallucis longus muscle |  |
| 751 | `compartimentum_laterale_cruris` | Grup | 2651 | Compartimentum laterale cruris | Lateral compartment of leg |  | LA: Compartimentum fibulare cruris · EN: Fibular compartment of leg |  |
| 752 | `fibularis_longus` | Kas, çift | 2652 | Musculus fibularis longus | Fibularis longus muscle |  |  |  |
| 753 | `fibularis_brevis` | Kas, çift | 2653 | Musculus fibularis brevis | Fibularis brevis muscle |  |  |  |
| 754 | `compartimentum_posterius_cruris` | Grup | 2654 | Compartimentum posterius cruris | Posterior compartment of leg |  | LA: Compartimentum flexorium cruris · EN: Flexor compartment of leg |  |
| 755 | `pars_superficialis_compartimenti_posterioris_cruris` | Grup | 2655 | Pars superficialis compartimenti posterioris cruris | Superficial part of posterior compartment of leg |  | LA: Pars gastrocnemialis; Pars tricipitalis |  |
| 756 | `triceps_surae` | Kas, çift | 2656 | Musculus triceps surae | Triceps surae muscle |  |  |  |
| 757 | `gastrocnemius` | Kas, çift | 2657 | Musculus gastrocnemius | Gastrocnemius muscle |  |  |  |
| 758 | `caput_laterale_musculi_gastrocnemii` | Kas bölümü, çift | 2658 | Caput laterale musculi gastrocnemii | Lateral head of gastrocnemius |  |  |  |
| 759 | `caput_mediale_musculi_gastrocnemii` | Kas bölümü, çift | 2659 | Caput mediale musculi gastrocnemii | Medial head of gastrocnemius |  |  |  |
| 760 | `soleus` | Kas, çift | 2660 | Musculus soleus | Soleus muscle |  |  |  |
| 761 | `tendo_calcaneus` | Tendon, çift | 2662 | Tendo calcaneus | Calcaneal tendon |  |  |  |
| 762 | `plantaris` | Kas, çift | 2663 | Musculus plantaris | Plantaris muscle |  |  |  |
| 763 | `pars_profunda_compartimenti_posterioris_cruris` | Grup | 2664 | Pars profunda compartimenti posterioris cruris | Deep part of posterior compartment of leg |  | LA: Pars solealis |  |
| 764 | `popliteus` | Kas, çift | 2665 | Musculus popliteus | Popliteus muscle |  |  |  |
| 765 | `tibialis_posterior` | Kas, çift | 2666 | Musculus tibialis posterior | Tibialis posterior muscle |  |  |  |
| 766 | `flexor_longus_digitorum` | Kas, çift | 2667 | Flexor longus digitorum | Flexor digitorum longus |  | LA: Musculus flexor digitorum longus · EN: Flexor digitorum longus muscle |  |
| 767 | `flexor_longus_hallucis` | Kas, çift | 2668 | Flexor longus hallucis | Flexor hallucis longus |  | LA: Musculus flexor hallucis longus · EN: Flexor hallucis longus muscle |  |
| 768 | `musculi_pedis` | Grup | 2669 | Musculi pedis | Muscles of foot |  |  |  |
| 769 | `extensor_brevis_hallucis` | Kas, çift | 2670 | Extensor brevis hallucis | Extensor hallucis brevis |  | LA: Musculus extensor hallucis brevis · EN: Extensor hallucis brevis muscle |  |
| 770 | `extensor_brevis_digitorum` | Kas, çift | 2671 | Extensor brevis digitorum | Extensor digitorum brevis |  | LA: Musculus extensor digitorum brevis · EN: Extensor digitorum brevis muscle |  |
| 771 | `abductor_hallucis` | Kas, çift | 2672 | Abductor hallucis | Abductor hallucis |  | LA: Musculus abductor hallucis · EN: Abductor hallucis muscle |  |
| 772 | `flexor_brevis_hallucis` | Kas, çift | 2673 | Flexor brevis hallucis | Flexor hallucis brevis |  | LA: Musculus flexor hallucis brevis · EN: Flexor hallucis brevis muscle |  |
| 773 | `caput_mediale_flexoris_brevis_hallucis` | Kas bölümü, çift | 2674 | Caput mediale flexoris brevis hallucis | Medial head of flexor hallucis brevis |  |  |  |
| 774 | `caput_laterale_flexoris_brevis_hallucis` | Kas bölümü, çift | 2675 | Caput laterale flexoris brevis hallucis | Lateral head of flexor hallucis brevis |  |  |  |
| 775 | `adductor_hallucis` | Kas, çift | 2676 | Adductor hallucis | Adductor hallucis |  | LA: Musculus adductor hallucis · EN: Adductor hallucis muscle |  |
| 776 | `caput_obliquum_adductoris_hallucis` | Kas bölümü, çift | 2677 | Caput obliquum adductoris hallucis | Oblique head of adductor hallucis |  |  |  |
| 777 | `caput_transversum_adductoris_hallucis` | Kas bölümü, çift | 2678 | Caput transversum adductoris hallucis | Transverse head of adductor hallucis |  |  |  |
| 778 | `abductor_digiti_minimi_pedis` | Kas, çift | 2679 | Abductor digiti minimi pedis | Abductor digiti minimi of foot |  | LA: Musculus abductor digiti minimi pedis · EN: Abductor digiti minimi muscle of foot |  |
| 779 | `opponens_digiti_minimi_pedis` | Kas, çift | 2681 | Musculus opponens digiti minimi pedis | Opponens digiti minimi muscle of foot |  |  |  |
| 780 | `flexor_digiti_minimi_pedis` | Kas, çift | 2682 | Flexor digiti minimi pedis | Flexor digiti minimi of foot |  | LA: Musculus flexor digiti minimi brevis pedis · EN: Flexor digiti minimi brevis muscle of foot |  |
| 781 | `flexor_brevis_digitorum` | Kas, çift | 2683 | Flexor brevis digitorum | Flexor digitorum brevis |  | LA: Musculus flexor digitorum brevis · EN: Flexor digitorum brevis muscle |  |
| 782 | `quadratus_plantae` | Kas, çift | 2684 | Musculus quadratus plantae | Quadratus plantae muscle |  | LA: Flexor accessorius · EN: Flexor accessorius muscle |  |
| 783 | `musculi_lumbricales_pedis` | Kas, çift | 2685 | Musculi lumbricales pedis | Lumbrical muscles of foot |  | LA: Musculi lumbricales I-IV pedis · EN: Lumbricals of foot; Lumbrical muscles 1-4 of foot |  |
| 784 | `musculi_interossei_dorsales_pedis` | Kas, çift | 2686 | Musculi interossei dorsales pedis | Dorsal interossei muscles of foot |  | LA: Musculi interossei dorsales I-IV pedis · EN: Dorsal interossei muscles 1-4 of foot |  |
| 785 | `musculi_interossei_plantares` | Kas, çift | 2687 | Musculi interossei plantares | Plantar interossei muscles |  | LA: Musculi interossei plantares I-III · EN: Plantar interossei muscles 1-3 |  |
| 786 | `bursae_membri_inferioris` | Grup | 2722 | Bursae membri inferioris | Bursae of lower limb |  |  |  |
| 787 | `bursa_subcutanea_trochanterica` | Bursa, çift | 2723 | Bursa subcutanea trochanterica | Subcutaneous trochanteric bursa |  |  |  |
| 788 | `bursa_trochanterica_musculi_glutei_maximi` | Bursa, çift | 2724 | Bursa trochanterica musculi glutei maximi | Trochanteric bursa of gluteus maximus muscle |  |  |  |
| 789 | `bursae_trochantericae_musculi_glutei_medii` | Bursa, çift | 2725 | Bursae trochantericae musculi glutei medii | Trochanteric bursae of gluteus medius muscle |  |  |  |
| 790 | `bursa_trochanterica_musculi_glutei_minimi` | Bursa, çift | 2726 | Bursa trochanterica musculi glutei minimi | Trochanteric bursa of gluteus minimus muscle |  |  |  |
| 791 | `bursa_musculi_piriformis` | Bursa, çift | 2727 | Bursa musculi piriformis | Bursa of piriformis muscle |  |  |  |
| 792 | `bursa_ischiadica_obturatoris_interni` | Bursa, çift | 2728 | Bursa ischiadica obturatoris interni | Sciatic bursa of obturator internus |  | LA: Bursa ischiadica musculi obturatorii interni · EN: Sciatic bursa of obturator internus muscle |  |
| 793 | `bursa_subtendinea_obturatoris_interni` | Bursa, çift | 2729 | Bursa subtendinea obturatoris interni | Subtendinous bursa of obturator internus |  | LA: Bursa subtendinea musculi obturatorii interni · EN: Subtendinous bursa of obturator internus muscle |  |
| 794 | `bursae_intermusculares_gluteae` | Bursa, çift | 2730 | Bursae intermusculares gluteae | Intermuscular gluteal bursae |  | LA: Bursae intermusculares musculorum gluteorum |  |
| 795 | `bursa_ischiadica_musculi_glutei_maximi` | Bursa, çift | 2731 | Bursa ischiadica musculi glutei maximi | Sciatic bursa of gluteus maximus muscle |  |  |  |
| 796 | `bursa_iliopectinea` | Bursa, çift | 2732 | Bursa iliopectinea | Iliopectineal bursa |  |  |  |
| 797 | `bursa_subtendinea_iliaca` | Bursa, çift | 2733 | Bursa subtendinea iliaca | Subtendinous bursa of iliacus muscle |  | EN: Subtendinous bursa of iliopsoas |  |
| 798 | `bursa_superior_musculi_bicipitis_femoris` | Bursa, çift | 2734 | Bursa superior musculi bicipitis femoris | Superior bursa of biceps femoris muscle |  |  |  |
| 799 | `bursa_subcutanea_prepatellaris` | Bursa, çift | 2735 | Bursa subcutanea prepatellaris | Subcutaneous prepatellar bursa |  | LA: Bursa subcutanea praepatellaris |  |
| 800 | `bursa_subfascialis_prepatellaris` | Bursa, çift | 2736 | Bursa subfascialis prepatellaris | Subfascial prepatellar bursa |  | LA: Bursa subfascialis praepatellaris |  |
| 801 | `bursa_subtendinea_prepatellaris` | Bursa, çift | 2737 | Bursa subtendinea prepatellaris | Subtendinous prepatellar bursa |  | LA: Bursa subtendinea praepatellaris |  |
| 802 | `bursa_suprapatellaris` | Bursa, çift | 2738 | Bursa suprapatellaris | Suprapatellar bursa |  |  |  |
| 803 | `bursa_subcutanea_infrapatellaris` | Bursa, çift | 2739 | Bursa subcutanea infrapatellaris | Subcutaneous infrapatellar bursa |  |  |  |
| 804 | `bursa_infrapatellaris_profunda` | Bursa, çift | 2740 | Bursa infrapatellaris profunda | Deep infrapatellar bursa |  |  |  |
| 805 | `bursa_subcutanea_tuberositatis_tibiae` | Bursa, çift | 2741 | Bursa subcutanea tuberositatis tibiae | Subcutaneous bursa of tuberosity of tibia |  |  |  |
| 806 | `bursa_subtendinea_musculi_sartorii` | Bursa, çift | 2742 | Bursa subtendinea musculi sartorii | Subtendinous bursa of sartorius muscle |  |  |  |
| 807 | `bursa_anserina` | Bursa, çift | 2743 | Bursa anserina | Anserine bursa |  |  |  |
| 808 | `bursa_subtendinea_inferior_musculi_bicipitis_femoris` | Bursa, çift | 2744 | Bursa subtendinea inferior musculi bicipitis femoris | Inferior subtendinous bursa of biceps femoris muscle |  |  |  |
| 809 | `bursa_subtendinea_lateralis_musculi_gastrocnemii` | Bursa, çift | 2746 | Bursa subtendinea lateralis musculi gastrocnemii | Lateral subtendinous bursa of gastrocnemius muscle |  |  |  |
| 810 | `bursa_subtendinea_medialis_musculi_gastrocnemii` | Bursa, çift | 2747 | Bursa subtendinea medialis musculi gastrocnemii | Medial subtendinous bursa of gastrocnemius muscle |  |  |  |
| 811 | `bursa_musculi_semimembranosi` | Bursa, çift | 2748 | Bursa musculi semimembranosi | Semimembranosus bursa |  |  |  |
| 812 | `bursa_subcutanea_malleoli_lateralis` | Bursa, çift | 2749 | Bursa subcutanea malleoli lateralis | Subcutaneous bursa of lateral malleolus |  |  |  |
| 813 | `bursa_subcutanea_malleoli_medialis` | Bursa, çift | 2750 | Bursa subcutanea malleoli medialis | Subcutaneous bursa of medial malleolus |  |  |  |
| 814 | `bursa_subtendinea_musculi_tibialis_anterioris` | Bursa, çift | 2751 | Bursa subtendinea musculi tibialis anterioris | Subtendinous bursa of tibialis anterior |  |  |  |
| 815 | `bursa_subcutanea_calcanea` | Bursa, çift | 2752 | Bursa subcutanea calcanea | Subcutaneous calcaneal bursa |  |  |  |
| 816 | `bursa_subtendinea_calcanea` | Bursa, çift | 2753 | Bursa subtendinea calcanea | Subtendinous calcaneal bursa |  | LA: Bursa tendinis calcanei · EN: Bursa of calcaneal tendon; Bursa of tendo calcaneus; Retrocalcaneal bursa |  |
| 817 | `vaginae_tendinum_membri_inferioris` | Grup | 2754 | Vaginae tendinum membri inferioris | Tendon sheaths of lower limb |  |  |  |
| 818 | `vaginae_tarseae_anteriores_tendinum` | Grup | 2755 | Vaginae tarseae anteriores tendinum | Anterior tarsal tendon sheaths |  | LA: Vaginae tendinum tarsales anteriores |  |
| 819 | `vagina_tendinis_musculi_tibialis_anterioris` | Tendon kılıfı, çift | 2756 | Vagina tendinis musculi tibialis anterioris | Tendon sheath of tibialis anterior muscle |  |  |  |
| 820 | `vagina_tendinum_extensoris_longi_digitorum` | Tendon kılıfı, çift | 2758 | Vagina tendinum extensoris longi digitorum | Tendon sheath of extensor digitorum longus |  | LA: Vagina tendinum musculi extensoris digitorum longi · EN: Tendon sheath of extensor digitorum longus muscle |  |
| 821 | `vaginae_tarseae_tibiales_tendinum` | Grup | 2759 | Vaginae tarseae tibiales tendinum | Tibial tarsal tendon sheaths |  | LA: Vaginae tendinum tarsales tibiales |  |
| 822 | `vagina_tendinum_flexoris_longi_digitorum` | Tendon kılıfı, çift | 2760 | Vagina tendinum flexoris longi digitorum | Tendon sheath of flexor digitorum longus |  | LA: Vagina tendinum musculi flexoris digitorum longi · EN: Tendon sheath of flexor digitorum longus muscle |  |
| 823 | `vagina_tendinis_musculi_tibialis_posterioris` | Tendon kılıfı, çift | 2761 | Vagina tendinis musculi tibialis posterioris | Tendon sheath of tibialis posterior muscle |  |  |  |
| 824 | `vagina_tendinis_flexoris_longi_hallucis` | Tendon kılıfı, çift | 2762 | Vagina tendinis flexoris longi hallucis | Tendon sheath of flexor hallucis longus |  | LA: Vagina tendinis musculi flexoris hallucis longi · EN: Tendon sheath of flexor hallucis longus muscle |  |
| 825 | `vaginae_tarseae_fibulares_tendinum` | Grup | 2763 | Vaginae tarseae fibulares tendinum | Fibular tarsal tendon sheaths |  | LA: Vaginae tendinum tarsales fibulares |  |
| 826 | `vagina_communis_tendinum_musculorum_fibularium` | Tendon kılıfı, çift | 2764 | Vagina communis tendinum musculorum fibularium | Common tendon sheath of fibularis muscles |  | LA: Vagina communis tendinum musculorum peroneorum · EN: Common tendon sheath of peroneus muscles |  |
| 827 | `vagina_plantaris_tendinis_musculi_fibularis_longi` | Tendon kılıfı, çift | 2765 | Vagina plantaris tendinis musculi fibularis longi | Plantar tendon sheath of fibularis longus muscle |  | LA: Vagina plantaris tendinis musculi peronei longi · EN: Plantar tendon sheath of peroneus longus muscle |  |

## Fasciae

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 828 | `fasciae` | Grup | 2015 | Fasciae | Fasciae |  | EN: Fascia |  |
| 829 | `fasciae_capitis` | Grup | 2135 | Fasciae capitis | Fasciae of head |  | EN: Fascia of head |  |
| 830 | `fascia_masseterica` | Fasya, çift | 2136 | Fascia masseterica | Masseteric fascia |  |  |  |
| 831 | `lamina_superficialis_fasciae_temporalis` | Fasya, çift | 2139 | Lamina superficialis fasciae temporalis | Superficial layer of temporal fascia |  |  |  |
| 832 | `fasciae_cervicales` | Grup | 2206 | Fasciae cervicales | Cervical fasciae |  | LA: Fasciae colli · EN: Cervical fascia; Fasciae of neck; Deep cervical fascia; Fascia of neck |  |
| 833 | `fascia_investiens_superficialis_colli` | Fasya | 2207 | Fascia investiens superficialis colli | Superficial investing cervical fascia |  | LA: Lamina superficialis fasciae cervicalis · EN: Investing layer of cervical fascia; Superficial layer of deep cervical fascia |  |
| 834 | `fascia_thoracolumbalis` | Grup | 2242 | Fascia thoracolumbalis | Thoracolumbar fascia |  | EN: Lumbodorsal fascia |  |
| 835 | `lamina_posterior_fasciae_thoracolumbaris` | Fasya, çift | 2243 | Lamina posterior fasciae thoracolumbaris | Posterior layer of thoracolumbar fascia |  | LA: Lamina superficialis · EN: Superficial layer of thoracolumbar fascia |  |
| 836 | `lamina_media_fasciae_thoracolumbaris` | Fasya, çift | 2245 | Lamina media fasciae thoracolumbaris | Middle layer of thoracolumbar fascia |  | EN: Intermediate layer of thoracolumbar fascia |  |
| 837 | `lamina_anterior_fasciae_thoracolumbaris` | Fasya, çift | 2246 | Lamina anterior fasciae thoracolumbaris | Anterior layer of thoracolumbar fascia |  | LA: Lamina profunda; Fascia musculi quadrati lumborum · EN: Deep layer of thoracolumbar fascia; Quadratus lumborum fascia |  |
| 838 | `fasciae_thoracis` | Grup | 2316 | Fasciae thoracis | Fasciae of thorax |  | LA: Fasciae thoracicae · EN: Fascia of thorax |  |
| 839 | `fascia_pectoralis` | Fasya, çift | 2317 | Fascia pectoralis | Pectoral fascia |  |  |  |
| 840 | `fascia_clavipectoralis` | Fasya, çift | 2318 | Fascia clavipectoralis | Clavipectoral fascia |  |  |  |
| 841 | `fasciae_abdominis` | Grup | 2383 | Fasciae abdominis | Fasciae of abdomen |  | LA: Fasciae abdominales · EN: Fascia of abdomen; Abdominal fasciae; Abdominal fascia |  |
| 842 | `fascia_investiens_abdominis` | Fasya | 2384 | Fascia investiens abdominis | Investing abdominal fascia |  | LA: Fascia investiens superficialis abdominis · EN: Superficial investing abdominal fascia |  |
| 843 | `fascia_endoabdominalis` | Grup | 2385 | Fascia endoabdominalis | Endoabdominal fascia |  | LA: Fascia parietalis abdominis; Fascia investiens profunda abdominis · EN: Endo-abdominal fascia; Parietal abdominal fascia; Deep investing abdominal fascia |  |
| 844 | `fascia_iliopsoae` | Fasya, çift | 2386 | Fascia iliopsoae | Iliopsoas fascia |  | LA: Fascia iliopsoica |  |
| 845 | `fascia_transversalis` | Fasya | 2389 | Fascia transversalis | Transversalis fascia |  |  |  |
| 846 | `fascia_diaphragmatica` | Fasya | 2394 | Fascia diaphragmatica | Diaphragmatic fascia |  | LA: Fascia inferior diaphragmatis · EN: Inferior diaphragmatic fascia |  |
| 847 | `fasciae_membri_superioris` | Grup | 2536 | Fasciae membri superioris | Fasciae of upper limb |  | EN: Fascia of upper limb |  |
| 848 | `fascia_deltoidea` | Fasya, çift | 2540 | Fascia deltoidea | Deltoid fascia |  |  |  |
| 849 | `fascia_brachii` | Fasya, çift | 2541 | Fascia brachii | Brachial fascia |  |  |  |
| 850 | `septum_intermusculare_mediale_brachii` | Fasya, çift | 2542 | Septum intermusculare mediale brachii | Medial intermuscular septum of arm |  |  |  |
| 851 | `septum_intermusculare_laterale_brachii` | Fasya, çift | 2543 | Septum intermusculare laterale brachii | Lateral intermuscular septum of arm |  |  |  |
| 852 | `fascia_antebrachii` | Fasya, çift | 2544 | Fascia antebrachii | Antebrachial fascia |  |  |  |
| 853 | `retinaculum_extensorium_carpi` | Fasya, çift | 2546 | Retinaculum extensorium carpi | Extensor retinaculum of wrist |  | EN: Dorsal carpal ligament |  |
| 854 | `fascia_dorsalis_manus` | Fasya, çift | 2547 | Fascia dorsalis manus | Dorsal fascia of hand |  |  |  |
| 855 | `ligamentum_metacarpeum_transversum_superficiale` | Fasya, çift | 2548 | Ligamentum metacarpeum transversum superficiale | Superficial transverse metacarpal ligament |  | LA: Ligamentum metacarpale transversum superficiale |  |
| 856 | `aponeurosis_palmaris` | Fasya, çift | 2549 | Aponeurosis palmaris | Palmar aponeurosis |  |  |  |
| 857 | `retinaculum_flexorium_carpi` | Fasya, çift | 2550 | Retinaculum flexorium carpi | Flexor retinaculum of wrist |  | LA: Ligamentum transversum carpi; Ligamentum carpeum transversum; Ligamentum carpale transversum · EN: Transverse carpal ligament |  |
| 858 | `fasciae_membri_inferioris` | Grup | 2688 | Fasciae membri inferioris | Fasciae of lower limb |  | EN: Fascia of lower limb |  |
| 859 | `fascia_musculi_piriformis` | Fasya, çift | 2437 | Fascia musculi piriformis | Piriformis fascia |  |  |  |
| 860 | `fascia_lata` | Fasya, çift | 2689 | Fascia lata | Fascia lata |  |  |  |
| 861 | `septum_intermusculare_laterale_femoris` | Fasya, çift | 2691 | Septum intermusculare laterale femoris | Lateral femoral intermuscular septum |  |  |  |
| 862 | `septum_intermusculare_mediale_femoris` | Fasya, çift | 2692 | Septum intermusculare mediale femoris | Medial femoral intermuscular septum |  |  |  |
| 863 | `arcus_iliopectineus` | Fasya, çift | 2695 | Arcus iliopectineus | Iliopectineal arch |  | EN: Iliopectineal ligament |  |
| 864 | `fascia_poplitea` | Fasya, çift | 2707 | Fascia poplitea | Popliteal fascia |  |  |  |
| 865 | `fascia_cruris` | Fasya, çift | 2708 | Fascia cruris | Crural fascia |  | EN: Deep fascia of leg |  |
| 866 | `septum_intermusculare_anterius_cruris` | Fasya, çift | 2709 | Septum intermusculare anterius cruris | Anterior intermuscular septum of leg |  | EN: Anterior crural intermuscular septum |  |
| 867 | `septum_intermusculare_posterius_cruris` | Fasya, çift | 2710 | Septum intermusculare posterius cruris | Posterior intermuscular septum of leg |  | EN: Posterior crural intermuscular septum |  |
| 868 | `septum_intermusculare_transversum_cruris` | Fasya, çift | 2711 | Septum intermusculare transversum cruris | Transverse intermuscular septum of leg |  | EN: Transverse crural intermuscular septum |  |
| 869 | `retinaculum_extensorium_superius_tali` | Fasya, çift | 2712 | Retinaculum extensorium superius tali | Superior extensor retinaculum of ankle |  | LA: Retinaculum superius musculorum extensorum · EN: Transverse crural ligament |  |
| 870 | `retinaculum_extensorium_inferius_tali` | Fasya, çift | 2713 | Retinaculum extensorium inferius tali | Inferior extensor retinaculum of ankle |  | LA: Retinaculum inferius musculorum extensorum · EN: Cruciate crural ligament |  |
| 871 | `retinaculum_flexorium_tali` | Fasya, çift | 2714 | Retinaculum flexorium tali | Flexor retinaculum of ankle |  | LA: Retinaculum flexorum; Retinaculum musculorum flexorum · EN: Laciniate ligament |  |
| 872 | `retinaculum_fibulare_superius` | Fasya, çift | 2715 | Retinaculum fibulare superius | Superior fibular retinaculum |  | LA: Retinaculum superius musculorum fibularium; Retinaculum superius musculorum peroneorum · EN: Superior peroneal retinaculum |  |
| 873 | `retinaculum_fibulare_inferius` | Fasya, çift | 2716 | Retinaculum fibulare inferius | Inferior fibular retinaculum |  | LA: Retinaculum inferius musculorum fibularium; Retinaculum inferius musculorum peroneorum · EN: Inferior peroneal retinaculum |  |
| 874 | `aponeurosis_plantaris` | Fasya, çift | 2718 | Aponeurosis plantaris | Plantar aponeurosis |  |  |  |
| 875 | `ligamentum_metatarseum_transversum_superficiale` | Fasya, çift | 2721 | Ligamentum metatarseum transversum superficiale | Superficial transverse metatarsal ligament |  | LA: Ligamentum metatarsale transversum superficiale |  |

## Kalp (Cor)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 876 | `cor` | Organ | 3932 | Cor | Heart | Kalp |  | Türkçe onaylı |
| 877 | `complexus_valvularis_cordis` | Grup | 3973 | Complexus valvularis cordis | Valvular complex of heart | Kalp kapakları |  | Türkçe onaylı |
| 878 | `valva_atrioventricularis_dextra` | Organ bölümü | 3982 | Valva atrioventricularis dextra | Right atrioventricular valve | Triküspit kapak | LA: Valva tricuspidalis · EN: Tricuspid valve · TR: Sağ atriyoventriküler kapak | Türkçe onaylı |
| 879 | `cuspis_inferior_valvae_atrioventricularis_dextrae` | Organ bölümü | 3985 | Cuspis inferior valvae atrioventricularis dextrae | Inferior leaflet of right atrioventricular valve |  | LA: Cuspis posterior valvae atrioventricularis dextrae · EN: Posterior leaflet of right atrioventricular valve; Posterior cusp of right atrioventricular valve |  |
| 880 | `cuspis_septalis_valvae_atrioventricularis_dextrae` | Organ bölümü | 3986 | Cuspis septalis valvae atrioventricularis dextrae | Septal leaflet of right atrioventricular valve |  | EN: Septal cusp of right atrioventricular valve |  |
| 881 | `cuspis_posterior_valvae_atrioventricularis_sinistrae` | Organ bölümü | 3990 | Cuspis posterior valvae atrioventricularis sinistrae | Posterior leaflet of left atrioventricular valve |  | LA: Cuspis muralis valvae atrioventricularis sinistrae · EN: Mural leaflet of left atrioventricular valve; Posterior cusp of left atrioventricular valve |  |
| 882 | `valva_atrioventricularis_sinistra` | Grup | 3987 | Valva atrioventricularis sinistra | Left atrioventricular valve | Mitral kapak | LA: Valva mitralis · EN: Mitral valve · TR: Sol atriyoventriküler kapak | Türkçe onaylı |
| 883 | `radix_aortae` | Organ bölümü | 3992 | Radix aortae | Root of aorta | Aort kökü | LA: Bulbus aortae · EN: Aortic bulb | Türkçe onaylı |
| 884 | `valva_aortae` | Organ bölümü | 3993 | Valva aortae | Aortic valve | Aort kapağı |  | Türkçe onaylı |
| 885 | `valvula_coronaria_dextra` | Organ bölümü | 3995 | Valvula coronaria dextra | Right coronary leaflet |  | LA: Valvula semilunaris dextra valvae aortae · EN: Right semilunar leaflet of aortic valve |  |
| 886 | `valvula_coronaria_sinistra` | Organ bölümü | 3996 | Valvula coronaria sinistra | Left coronary leaflet |  | LA: Valvula semilunaris sinistra valvae aortae · EN: Left semilunar leaflet of aortic valve |  |
| 887 | `valvula_noncoronaria` | Organ bölümü | 3997 | Valvula noncoronaria | Noncoronary leaflet |  | LA: Valvula semilunaris posterior valvae aortae · EN: Non-coronary leaflet; Posterior semilunar leaflet of aortic valve; Nonadjacent leaflet of aortic valve |  |
| 888 | `radix_trunci_pulmonalis` | Organ bölümü | 4007 | Radix trunci pulmonalis | Root of pulmonary trunk |  |  |  |
| 889 | `valva_trunci_pulmonalis` | Organ bölümü | 4008 | Valva trunci pulmonalis | Pulmonary valve | Pulmoner kapak | EN: Valve of pulmonary trunk | Türkçe onaylı |
| 890 | `valvula_semilunaris_dextra_valvae_trunci_pulmonalis` | Organ bölümü | 4010 | Valvula semilunaris dextra valvae trunci pulmonalis | Right semilunar leaflet of pulmonary valve |  | LA: Valvula adjacens dextra valvae trunci pulmonalis · EN: Right adjacent leaflet of pulmonary valve; Right semilunar cusp of pulmonary valve |  |
| 891 | `valvula_semilunaris_sinistra_valvae_trunci_pulmonalis` | Organ bölümü | 4011 | Valvula semilunaris sinistra valvae trunci pulmonalis | Left semilunar leaflet of pulmonary valve |  | LA: Valvula adjacens sinistra valvae trunci pulmonalis · EN: Left adjacent leaflet of pulmonary valve; Left semilunar cusp of pulmonary valve |  |
| 892 | `valvula_semilunaris_anterior_valvae_trunci_pulmonalis` | Organ bölümü | 4012 | Valvula semilunaris anterior valvae trunci pulmonalis | Anterior semilunar leaflet of pulmonary valve |  | LA: Valvula nonadjacens valvae trunci pulmonalis · EN: Non-adjacent leaflet of pulmonary valve; Anterior semilunar cusp of pulmonary valve |  |
| 893 | `atrium_dextrum` | Organ bölümü | 4022 | Atrium dextrum | Right atrium | Sağ kulakçık | TR: Sağ atriyum | Türkçe onaylı |
| 894 | `ventriculus_dexter` | Organ bölümü | 4038 | Ventriculus dexter | Right ventricle | Sağ karıncık | TR: Sağ ventrikül | Türkçe onaylı |
| 895 | `papillaris_anterior_ventriculi_dextri` | Organ bölümü | 4044 | Musculus papillaris anterior ventriculi dextri | Anterior papillary muscle of right ventricle |  |  |  |
| 896 | `papillaris_inferior_ventriculi_dextri` | Organ bölümü | 4045 | Musculus papillaris inferior ventriculi dextri | Inferior papillary muscle of right ventricle |  | LA: Musculus papillaris posterior ventriculi dextri · EN: Posterior papillary muscle of right ventricle |  |
| 897 | `papillaris_septalis_ventriculi_dextri` | Organ bölümü | 4046 | Musculus papillaris septalis ventriculi dextri | Septal papillary muscle of right ventricle |  |  |  |
| 898 | `atrium_sinistrum` | Organ bölümü | 4054 | Atrium sinistrum | Left atrium | Sol kulakçık | TR: Sol atriyum | Türkçe onaylı |
| 899 | `ventriculus_sinister` | Organ bölümü | 4062 | Ventriculus sinister | Left ventricle | Sol karıncık | TR: Sol ventrikül | Türkçe onaylı |
| 900 | `papillaris_inferior_ventriculi_sinistri` | Organ bölümü | 4068 | Musculus papillaris inferior ventriculi sinistri | Inferior papillary muscle of left ventricle |  | LA: Musculus papillaris posterior ventriculi sinistri · EN: Posterior papillary muscle of left ventricle |  |

## Arteriae pulmonales

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 901 | `arteriae_pulmonales` | Grup | 4074 | Arteriae pulmonales | Pulmonary arteries |  |  |  |
| 902 | `truncus_pulmonalis` | Arter | 4075 | Truncus pulmonalis | Pulmonary trunk |  |  |  |
| 903 | `bifurcatio_trunci_pulmonalis` | Arter | 4076 | Bifurcatio trunci pulmonalis | Bifurcation of pulmonary trunk |  |  |  |
| 904 | `arteria_pulmonalis_dextra` | Arter | 4077 | Arteria pulmonalis dextra | Right pulmonary artery |  |  |  |
| 905 | `arteria_lobaris_superior_pulmonis_dextri` | Arter | 4078 | Arteria lobaris superior pulmonis dextri | Superior lobar artery of right lung |  |  |  |
| 906 | `arteria_segmentalis_apicalis_pulmonis_dextri` | Arter | 4079 | Arteria segmentalis apicalis pulmonis dextri | Apical segmental artery of right lung |  |  |  |
| 907 | `arteria_segmentalis_anterior_pulmonis_dextri` | Arter | 4080 | Arteria segmentalis anterior pulmonis dextri | Anterior segmental artery of right lung |  |  |  |
| 908 | `arteria_segmentalis_posterior_pulmonis_dextri` | Arter | 4081 | Arteria segmentalis posterior pulmonis dextri | Posterior segmental artery of right lung |  |  |  |
| 909 | `arteria_lobaris_media_pulmonis_dextri` | Arter | 4082 | Arteria lobaris media pulmonis dextri | Middle lobar artery of right lung |  |  |  |
| 910 | `arteria_segmentalis_medialis_pulmonis_dextri` | Arter | 4083 | Arteria segmentalis medialis pulmonis dextri | Medial segmental artery of right lung |  |  |  |
| 911 | `arteria_segmentalis_lateralis_pulmonis_dextri` | Arter | 4084 | Arteria segmentalis lateralis pulmonis dextri | Lateral segmental artery of right lung |  |  |  |
| 912 | `arteria_lobaris_inferior_pulmonis_dextri` | Arter | 4085 | Arteria lobaris inferior pulmonis dextri | Inferior lobar artery of right lung |  |  |  |
| 913 | `arteria_segmentalis_superior_pulmonis_dextri` | Arter | 4086 | Arteria segmentalis superior pulmonis dextri | Superior segmental artery of right lung |  |  |  |
| 914 | `arteria_segmentalis_basalis_anterior_pulmonis_dextri` | Arter | 4087 | Arteria segmentalis basalis anterior pulmonis dextri | Anterior basal segmental artery of right lung |  |  |  |
| 915 | `arteria_segmentalis_basalis_lateralis_pulmonis_dextri` | Arter | 4088 | Arteria segmentalis basalis lateralis pulmonis dextri | Lateral basal segmental artery of right lung |  |  |  |
| 916 | `arteria_segmentalis_basalis_medialis_pulmonis_dextri` | Arter | 4089 | Arteria segmentalis basalis medialis pulmonis dextri | Medial basal segmental artery of right lung |  |  |  |
| 917 | `arteria_segmentalis_basalis_posterior_pulmonis_dextri` | Arter | 4090 | Arteria segmentalis basalis posterior pulmonis dextri | Posterior basal segmental artery of right lung |  |  |  |
| 918 | `arteria_pulmonalis_sinistra` | Arter | 4091 | Arteria pulmonalis sinistra | Left pulmonary artery |  |  |  |
| 919 | `arteria_lobaris_superior_pulmonis_sinistri` | Arter | 4094 | Arteria lobaris superior pulmonis sinistri | Superior lobar artery of left lung |  |  |  |
| 920 | `arteria_segmentalis_apicalis_pulmonis_sinistri` | Arter | 4095 | Arteria segmentalis apicalis pulmonis sinistri | Apical segmental artery of left lung |  |  |  |
| 921 | `arteria_segmentalis_anterior_pulmonis_sinistri` | Arter | 4096 | Arteria segmentalis anterior pulmonis sinistri | Anterior segmental artery of left lung |  |  |  |
| 922 | `arteria_segmentalis_posterior_pulmonis_sinistri` | Arter | 4097 | Arteria segmentalis posterior pulmonis sinistri | Posterior segmental artery of left lung |  |  |  |
| 923 | `arteria_lingularis_inferior_pulmonis_sinistri` | Arter | 4099 | Arteria lingularis inferior pulmonis sinistri | Inferior lingular artery of left lung |  | LA: Ramus inferior arteriae lingularis · EN: Ramus inferior of lingular artery |  |
| 924 | `arteria_lingularis_superior_pulmonis_sinistri` | Arter | 4100 | Arteria lingularis superior pulmonis sinistri | Superior lingular artery of left lung |  | LA: Ramus superior arteriae lingularis · EN: Ramus superior of lingular artery |  |
| 925 | `arteria_lobaris_inferior_pulmonis_sinistri` | Arter | 4101 | Arteria lobaris inferior pulmonis sinistri | Inferior lobar artery of left lung |  |  |  |
| 926 | `arteria_segmentalis_superior_pulmonis_sinistri` | Arter | 4102 | Arteria segmentalis superior pulmonis sinistri | Superior segmental artery of left lung |  |  |  |
| 927 | `arteria_segmentalis_basalis_anterior_pulmonis_sinistri` | Arter | 4103 | Arteria segmentalis basalis anterior pulmonis sinistri | Anterior basal segmental artery of left lung |  |  |  |
| 928 | `arteria_segmentalis_basalis_lateralis_pulmonis_sinistri` | Arter | 4104 | Arteria segmentalis basalis lateralis pulmonis sinistri | Lateral basal segmental artery of left lung |  |  |  |
| 929 | `arteria_segmentalis_basalis_medialis_pulmonis_sinistri` | Arter | 4105 | Arteria segmentalis basalis medialis pulmonis sinistri | Medial basal segmental artery of left lung |  |  |  |
| 930 | `arteria_segmentalis_basalis_posterior_pulmonis_sinistri` | Arter | 4106 | Arteria segmentalis basalis posterior pulmonis sinistri | Posterior basal segmental artery of left lung |  |  |  |

## Arteriae cardiacae

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 931 | `arteriae_cardiacae` | Grup | 4130 | Arteriae cardiacae | Cardiac arteries |  | LA: Arteriae cordis · EN: Arteries of heart |  |
| 932 | `arteria_coronaria_dextra` | Arter | 4131 | Arteria coronaria dextra | Right coronary artery | Sağ koroner arter |  | Türkçe onaylı |
| 933 | `ramus_inferolateralis_dexter_arteriae_coronariae_dextrae` | Arter | 4141 | Ramus inferolateralis dexter arteriae coronariae dextrae | Right inferolateral branch of right coronary artery |  | LA: Ramus posterolateralis dexter arteriae coronariae dextrae · EN: Right posterolateral branch of right coronary artery |  |
| 934 | `arteria_coronaria_sinistra` | Arter | 4142 | Arteria coronaria sinistra | Left coronary artery | Sol koroner arter |  | Türkçe onaylı |
| 935 | `arteria_interventricularis_anterior` | Arter | 4143 | Arteria interventricularis anterior | Anterior interventricular artery |  | LA: Ramus interventricularis anterior arteriae coronariae sinistrae · EN: Anterior interventricular branch of left coronary artery |  |
| 936 | `rami_septales_arteriae_interventricularis_anterioris` | Arter | 4147 | Rami septales arteriae interventricularis anterioris | Septal branches of anterior interventricular artery |  | LA: Rami interventriculares septales arteriae coronariae sinistrae · EN: Interventricular septal branches of left coronary artery |  |
| 937 | `arteria_circumflexa_cordis` | Arter | 4148 | Arteria circumflexa cordis | Circumflex artery of heart |  | LA: Ramus circumflexus arteriae coronariae sinistrae · EN: Circumflex branch of left coronary artery |  |

## Arteriae systemicae

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 938 | `arteriae_systemicae` | Grup | 4174 | Arteriae systemicae | Systemic arteries |  |  |  |
| 939 | `aorta` | Arter, çift | 4175 | Aorta | Aorta | Aort |  | Türkçe onaylı |
| 940 | `aorta_ascendens` | Arter | 4176 | Aorta ascendens | Ascending aorta | Çıkan aort | LA: Pars ascendens aortae | Türkçe onaylı |
| 941 | `arcus_aortae` | Arter | 4177 | Arcus aortae | Aortic arch | Aort kavsi | EN: Arch of aorta · TR: Aort yayı | Türkçe onaylı |
| 942 | `truncus_brachiocephalicus` | Arter | 4179 | Truncus brachiocephalicus | Brachiocephalic trunk |  | EN: Innominate artery |  |
| 943 | `aorta_thoracica` | Arter | 4186 | Aorta thoracica | Thoracic aorta | Torasik aort | LA: Pars thoracica aortae · EN: Descending thoracic aorta | Türkçe onaylı |
| 944 | `arteriae_intercostales_posteriores` | Arter, çift | 4191 | Arteriae intercostales posteriores | Posterior intercostal arteries |  |  |  |
| 945 | `arteriae_phrenicae_superiores` | Arter | 4201 | Arteriae phrenicae superiores | Superior phrenic arteries |  |  |  |
| 946 | `arteria_subcostalis` | Arter, çift | 4202 | Arteria subcostalis | Subcostal artery |  |  |  |
| 947 | `aorta_abdominalis` | Arter | 4205 | Aorta abdominalis | Abdominal aorta | Abdominal aort | LA: Pars abdominalis aortae | Türkçe onaylı |
| 948 | `arteria_phrenica_inferior` | Arter | 4206 | Arteria phrenica inferior | Inferior phrenic artery |  |  |  |
| 949 | `arteriae_lumbales` | Arter, çift | 4208 | Arteriae lumbales | Lumbar arteries |  |  |  |
| 950 | `truncus_coeliacus` | Arter | 4211 | Truncus coeliacus | Celiac trunk | Çölyak gövde | EN: Coeliac trunk | Türkçe onaylı |
| 951 | `arteria_gastrica_sinistra` | Arter | 4212 | Arteria gastrica sinistra | Left gastric artery |  |  |  |
| 952 | `arteria_hepatica_communis` | Arter | 4214 | Arteria hepatica communis | Common hepatic artery |  |  |  |
| 953 | `arteria_gastroduodenalis` | Arter | 4215 | Arteria gastroduodenalis | Gastroduodenal artery |  |  |  |
| 954 | `arteria_hepatica_propria` | Arter | 4227 | Arteria hepatica propria | Proper hepatic artery |  | EN: Hepatic artery proper |  |
| 955 | `arteria_splenica` | Arter | 4239 | Arteria splenica | Splenic artery |  | LA: Arteria lienalis |  |
| 956 | `arteria_mesenterica_superior` | Arter | 4252 | Arteria mesenterica superior | Superior mesenteric artery |  |  |  |
| 957 | `arteria_pancreaticoduodenalis_inferior` | Arter | 4253 | Arteria pancreaticoduodenalis inferior | Inferior pancreaticoduodenal artery |  |  |  |
| 958 | `arteria_pancreaticoduodenalis_inferior_anterior` | Arter | 4254 | Arteria pancreaticoduodenalis inferior anterior | Anterior inferior pancreaticoduodenal artery |  | LA: Ramus anterior arteriae pancreaticoduodenalis inferioris · EN: Anterior branch of inferior pancreaticoduodenal artery |  |
| 959 | `arteria_ileocolica` | Arter | 4258 | Arteria ileocolica | Ileocolic artery |  |  |  |
| 960 | `arteria_appendicularis` | Arter | 4261 | Arteria appendicularis | Appendicular artery |  |  |  |
| 961 | `ramus_ilealis_arteriae_ileocolicae` | Arter | 4262 | Ramus ilealis arteriae ileocolicae | Ileal branch of ileocolic artery |  |  |  |
| 962 | `ramus_colicus_arteriae_ileocolicae` | Arter | 4263 | Ramus colicus arteriae ileocolicae | Colic branch of ileocolic artery |  |  |  |
| 963 | `arteria_colica_dextra` | Arter | 4264 | Arteria colica dextra | Right colic artery |  |  |  |
| 964 | `arteria_colica_media` | Arter | 4265 | Arteria colica media | Middle colic artery |  |  |  |
| 965 | `arteria_marginalis_coli` | Arter | 4266 | Arteria marginalis coli | Marginal artery |  | LA: Arteria juxtacolica; Arcus marginalis coli · EN: Juxtacolic artery; Marginal arcade |  |
| 966 | `arteria_renalis` | Arter, çift | 4269 | Arteria renalis | Renal artery |  |  |  |
| 967 | `arteria_suprarenalis_inferior` | Arter, çift | 4271 | Arteria suprarenalis inferior | Inferior suprarenal artery |  |  |  |
| 968 | `ramus_anterior_arteriae_renalis` | Arter, çift | 4272 | Ramus anterior arteriae renalis | Anterior branch of renal artery |  |  |  |
| 969 | `ramus_posterior_arteriae_renalis` | Arter, çift | 4277 | Ramus posterior arteriae renalis | Posterior branch of renal artery |  |  |  |
| 970 | `arteriae_intrarenales` | Arter, çift | 4280 | Arteriae intrarenales | Intrarenal arteries |  |  |  |
| 971 | `arteria_testicularis` | Arter, çift | 4288 | Arteria testicularis | Testicular artery |  | EN: Internal spermatic artery |  |
| 972 | `arteria_mesenterica_inferior` | Arter | 4291 | Arteria mesenterica inferior | Inferior mesenteric artery |  |  |  |
| 973 | `arteria_colica_sinistra` | Arter | 4292 | Arteria colica sinistra | Left colic artery |  |  |  |
| 974 | `ramus_ascendens_arteriae_colicae_sinistrae` | Arter | 4293 | Ramus ascendens arteriae colicae sinistrae | Ascending branch of left colic artery |  | LA: Arteria ascendens · EN: Ascending artery |  |
| 975 | `ramus_descendens_arteriae_colicae_sinistrae` | Arter | 4294 | Ramus descendens arteriae colicae sinistrae | Descending branch of left colic artery |  |  |  |
| 976 | `arteriae_sigmoideae` | Arter | 4295 | Arteriae sigmoideae | Sigmoid arteries |  |  |  |
| 977 | `arteria_anorectalis_superior` | Arter | 4296 | Arteria anorectalis superior | Superior anorectal artery |  | LA: Arteria rectalis superior · EN: Superior rectal artery; Superior hemorrhoidal artery |  |
| 978 | `bifurcatio_aortae` | Grup | 4297 | Bifurcatio aortae | Aortic bifurcation |  | EN: Bifurcation of aorta |  |
| 979 | `arteria_sacralis_mediana` | Arter | 4298 | Arteria sacralis mediana | Median sacral artery |  |  |  |
| 980 | `arteria_iliaca_communis` | Arter, çift | 4301 | Arteria iliaca communis | Common iliac artery |  |  |  |
| 981 | `arteria_iliaca_interna` | Arter, çift | 4302 | Arteria iliaca interna | Internal iliac artery |  | EN: Hypogastric artery |  |
| 982 | `divisio_posterior_arteriae_iliacae_internae` | Arter, çift | 4303 | Divisio posterior arteriae iliacae internae | Posterior division of internal iliac artery |  | LA: Truncus posterior arteriae iliacae internae · EN: Posterior trunk of internal iliac artery |  |
| 983 | `arteria_iliolumbalis` | Arter, çift | 4304 | Arteria iliolumbalis | Iliolumbar artery |  |  |  |
| 984 | `ramus_lumbalis_arteriae_iliolumbalis` | Arter, çift | 4305 | Ramus lumbalis arteriae iliolumbalis | Lumbar branch of iliolumbar artery |  |  |  |
| 985 | `ramus_spinalis_arteriae_iliolumbalis` | Arter, çift | 4306 | Ramus spinalis arteriae iliolumbalis | Spinal branch of iliolumbar artery |  |  |  |
| 986 | `ramus_iliacus_arteriae_iliolumbalis` | Arter, çift | 4307 | Ramus iliacus arteriae iliolumbalis | Iliacus branch of iliolumbar artery |  |  |  |
| 987 | `arteria_glutea_superior` | Arter, çift | 4310 | Arteria glutea superior | Superior gluteal artery |  |  |  |
| 988 | `divisio_anterior_arteriae_iliacae_internae` | Arter, çift | 4315 | Divisio anterior arteriae iliacae internae | Anterior division of internal iliac artery |  | LA: Truncus anterior arteriae iliacae internae · EN: Anterior trunk of internal iliac artery |  |
| 989 | `arteria_obturatoria` | Arter, çift | 4323 | Arteria obturatoria | Obturator artery |  |  |  |
| 990 | `arteria_pudendalis_interna` | Arter, çift | 4341 | Arteria pudendalis interna | Internal pudendal artery |  |  |  |
| 991 | `arteria_profunda_penis` | Arter, çift | 4350 | Arteria profunda penis | Deep artery of penis |  |  |  |
| 992 | `arteria_dorsalis_penis` | Arter, çift | 4354 | Arteria dorsalis penis | Dorsal artery of penis |  |  |  |
| 993 | `arteria_glutea_inferior` | Arter, çift | 4355 | Arteria glutea inferior | Inferior gluteal artery |  |  |  |
| 994 | `arteria_iliaca_externa` | Arter, çift | 4357 | Arteria iliaca externa | External iliac artery |  |  |  |
| 995 | `arteria_epigastrica_inferior` | Arter, çift | 4358 | Arteria epigastrica inferior | Inferior epigastric artery |  |  |  |
| 996 | `carotis_communis` | Arter, çift | 4366 | Carotis communis | Common carotid artery |  | LA: Arteria carotis communis |  |
| 997 | `carotis_externa` | Arter, çift | 4369 | Carotis externa | External carotid artery |  | LA: Arteria carotis externa |  |
| 998 | `arteria_pharyngea_ascendens` | Arter, çift | 4378 | Arteria pharyngea ascendens | Ascending pharyngeal artery |  |  |  |
| 999 | `arteria_facialis` | Arter, çift | 4388 | Arteria facialis | Facial artery |  | EN: External maxillary artery |  |
| 1000 | `arteria_submentalis` | Arter, çift | 4391 | Arteria submentalis | Submental artery |  |  |  |
| 1001 | `arteria_labialis_inferior` | Arter, çift | 4393 | Arteria labialis inferior | Inferior labial artery |  | EN: Inferior labial branch of facial artery |  |
| 1002 | `arteria_labialis_superior` | Arter, çift | 4394 | Arteria labialis superior | Superior labial artery |  | EN: Superior labial branch of facial artery |  |
| 1003 | `arteria_angularis` | Arter, çift | 4397 | Arteria angularis | Angular artery |  |  |  |
| 1004 | `arteria_occipitalis` | Arter, çift | 4398 | Arteria occipitalis | Occipital artery |  |  |  |
| 1005 | `arteria_temporalis_superficialis` | Arter, çift | 4413 | Arteria temporalis superficialis | Superficial temporal artery |  |  |  |
| 1006 | `arteria_transversa_faciei` | Arter, çift | 4416 | Arteria transversa faciei | Transverse facial artery |  |  |  |
| 1007 | `ramus_frontalis_arteriae_temporalis_superficialis` | Arter, çift | 4420 | Ramus frontalis arteriae temporalis superficialis | Frontal branch of superficial temporal artery |  |  |  |
| 1008 | `arteria_maxillaris` | Arter, çift | 4422 | Arteria maxillaris | Maxillary artery |  | EN: Internal maxillary artery |  |
| 1009 | `arteria_alveolaris_inferior` | Arter, çift | 4426 | Arteria alveolaris inferior | Inferior alveolar artery |  |  |  |
| 1010 | `ramus_mylohyoideus_arteriae_alveolaris_inferioris` | Arter, çift | 4427 | Ramus mylohyoideus arteriae alveolaris inferioris | Mylohyoid branch of inferior alveolar artery |  |  |  |
| 1011 | `ramus_mentalis_arteriae_alveolaris_inferioris` | Arter, çift | 4430 | Ramus mentalis arteriae alveolaris inferioris | Mental branch of inferior alveolar artery |  |  |  |
| 1012 | `arteria_meningea_media` | Arter, çift | 4431 | Arteria meningea media | Middle meningeal artery |  |  |  |
| 1013 | `ramus_accessorius_arteriae_meningeae_mediae` | Arter, çift | 4432 | Ramus accessorius arteriae meningeae mediae | Accessory branch of middle meningeal artery |  | LA: Ramus meningeus accessorius arteriae meningeae mediae · EN: Pterygomeningeal artery; Accessory meningeal artery |  |
| 1014 | `arteria_temporalis_profunda_anterior` | Arter, çift | 4440 | Arteria temporalis profunda anterior | Anterior deep temporal artery |  |  |  |
| 1015 | `arteria_temporalis_profunda_posterior` | Arter, çift | 4441 | Arteria temporalis profunda posterior | Posterior deep temporal artery |  |  |  |
| 1016 | `arteria_buccalis` | Arter, çift | 4443 | Arteria buccalis | Buccal artery |  |  |  |
| 1017 | `arteria_alveolaris_superior_posterior` | Arter, çift | 4444 | Arteria alveolaris superior posterior | Posterior superior alveolar artery |  |  |  |
| 1018 | `arteria_infraorbitalis` | Arter, çift | 4447 | Arteria infraorbitalis | Infraorbital artery |  | EN: Infra-orbital artery |  |
| 1019 | `arteria_canalis_pterygoidei` | Arter, çift | 4454 | Arteria canalis pterygoidei | Artery of pterygoid canal |  |  |  |
| 1020 | `arteria_palatina_descendens` | Arter, çift | 4456 | Arteria palatina descendens | Descending palatine artery |  |  |  |
| 1021 | `arteria_palatina_major` | Arter, çift | 4457 | Arteria palatina major | Greater palatine artery |  |  |  |
| 1022 | `rami_nasales_laterales_posteriores_arteriae_sphenopalatinae` | Arter, çift | 4461 | Rami nasales laterales posteriores arteriae sphenopalatinae | Posterior lateral nasal branches of sphenopalatine artery |  | LA: Arteriae nasales laterales posteriores · EN: Posterior lateral nasal arteries |  |
| 1023 | `rami_septales_posteriores_arteriae_sphenopalatinae` | Arter, çift | 4462 | Rami septales posteriores arteriae sphenopalatinae | Posterior septal branches of sphenopalatine artery |  |  |  |
| 1024 | `carotis_interna` | Arter, çift | 4463 | Carotis interna | Internal carotid artery |  | LA: Arteria carotis interna |  |
| 1025 | `arteria_ophthalmica` | Arter, çift | 4469 | Arteria ophthalmica | Ophthalmic artery |  |  |  |
| 1026 | `arteria_centralis_retinae` | Arter, çift | 4470 | Arteria centralis retinae | Central retinal artery |  |  |  |
| 1027 | `arteria_lacrimalis` | Arter, çift | 4476 | Arteria lacrimalis | Lacrimal artery |  |  |  |
| 1028 | `arteriae_ciliares_posteriores_breves` | Arter, çift | 4479 | Arteriae ciliares posteriores breves | Short posterior ciliary arteries |  |  |  |
| 1029 | `arteriae_ciliares_posteriores_longae` | Arter, çift | 4481 | Arteriae ciliares posteriores longae | Long posterior ciliary arteries |  |  |  |
| 1030 | `arteria_supraorbitalis` | Arter, çift | 4486 | Arteria supraorbitalis | Supraorbital artery |  | EN: Supra-orbital artery |  |
| 1031 | `arteria_ethmoidea_anterior` | Arter, çift | 4487 | Arteria ethmoidea anterior | Anterior ethmoidal artery |  | LA: Arteria ethmoidalis anterior |  |
| 1032 | `rami_septales_anteriores_arteriae_ethmoideae_anterioris` | Arter, çift | 4489 | Rami septales anteriores arteriae ethmoideae anterioris | Anterior septal branches of anterior ethmoidal artery |  |  |  |
| 1033 | `arteria_ethmoidea_posterior` | Arter, çift | 4492 | Arteria ethmoidea posterior | Posterior ethmoidal artery |  | LA: Arteria ethmoidalis posterior |  |
| 1034 | `rami_septales_arteriae_ethmoideae_posterioris` | Arter, çift | 4494 | Rami septales arteriae ethmoideae posterioris | Septal branches of posterior ethmoidal artery |  |  |  |
| 1035 | `arteria_supratrochlearis` | Arter, çift | 4499 | Arteria supratrochlearis | Supratrochlear artery |  |  |  |
| 1036 | `arteria_anterior_cerebri` | Arter, çift | 4502 | Arteria anterior cerebri | Anterior cerebral artery |  | LA: Arteria cerebri anterior; Arteria cerebralis anterior |  |
| 1037 | `rami_orbitofrontales_arteriae_anterioris_cerebri` | Arter, çift | 4504 | Rami orbitofrontales arteriae anterioris cerebri | Orbitofrontal branches of anterior cerebral artery |  | LA: Arteriae orbitofrontales mediales · EN: Medial orbitofrontal arteries |  |
| 1038 | `arteria_callosomarginalis` | Arter, çift | 4505 | Arteria callosomarginalis | Callosomarginal artery |  |  |  |
| 1039 | `rami_frontales_arteriae_callosomarginalis` | Arter, çift | 4506 | Rami frontales arteriae callosomarginalis | Frontal branches of callosomarginal artery |  |  |  |
| 1040 | `arteria_pericallosa` | Arter, çift | 4507 | Arteria pericallosa | Pericallosal artery |  |  |  |
| 1041 | `arteria_media_cerebri` | Arter, çift | 4509 | Arteria media cerebri | Middle cerebral artery |  | LA: Arteria cerebri media; Arteria cerebralis media |  |
| 1042 | `arteriae_centrales_anterolaterales` | Arter, çift | 4510 | Arteriae centrales anterolaterales | Anterolateral central arteries |  | LA: Arteriae lenticulostriatae; Rami centrales anterolaterales arteriae mediae cerebri · EN: Lenticulostriate arteries |  |
| 1043 | `rami_insulares_arteriae_mediae_cerebri` | Arter, çift | 4512 | Rami insulares arteriae mediae cerebri | Insular branches of middle cerebral artery |  | LA: Arteriae insulares · EN: Insular arteries |  |
| 1044 | `rami_temporales_arteriae_mediae_cerebri` | Arter, çift | 4513 | Rami temporales arteriae mediae cerebri | Temporal branches of middle cerebral artery |  |  |  |
| 1045 | `rami_parietales_arteriae_mediae_cerebri` | Arter, çift | 4515 | Rami parietales arteriae mediae cerebri | Parietal branches of middle cerebral artery |  |  |  |
| 1046 | `rami_frontales_arteriae_mediae_cerebri` | Arter, çift | 4514 | Rami frontales arteriae mediae cerebri | Frontal branches of middle cerebral artery |  |  |  |
| 1047 | `rami_orbitofrontales_arteriae_mediae_cerebri` | Arter, çift | 4511 | Rami orbitofrontales arteriae mediae cerebri | Orbitofrontal branches of middle cerebral artery |  | LA: Arteriae orbitofrontales laterales · EN: Lateral orbitofrontal arteries |  |
| 1048 | `circulus_arteriosus_cerebri` | Grup | 4516 | Circulus arteriosus cerebri | Cerebral arterial circle |  |  |  |
| 1049 | `arteria_communicans_anterior` | Arter | 4517 | Arteria communicans anterior | Anterior communicating artery |  |  |  |
| 1050 | `arteria_communicans_posterior` | Arter, çift | 4521 | Arteria communicans posterior | Posterior communicating artery |  |  |  |
| 1051 | `arteriae_medullae_spinalis` | Grup | 4524 | Arteriae medullae spinalis | Arteries of spinal cord |  |  |  |
| 1052 | `arteria_spinalis_anterior` | Arter | 4525 | Arteria spinalis anterior | Anterior spinal artery |  |  |  |
| 1053 | `arteria_subclavia` | Arter, çift | 4537 | Arteria subclavia | Subclavian artery |  |  |  |
| 1054 | `arteria_vertebralis` | Arter, çift | 4538 | Arteria vertebralis | Vertebral artery |  |  |  |
| 1055 | `arteria_inferior_posterior_cerebelli` | Arter, çift | 4542 | Arteria inferior posterior cerebelli | Posterior inferior cerebellar artery |  | LA: Arteria cerebelli inferior posterior |  |
| 1056 | `arteria_basilaris` | Arter | 4548 | Arteria basilaris | Basilar artery |  |  |  |
| 1057 | `arteria_inferior_anterior_cerebelli` | Arter, çift | 4550 | Arteria inferior anterior cerebelli | Anterior inferior cerebellar artery |  | LA: Arteria cerebelli inferior anterior |  |
| 1058 | `rami_mediales_pontis_arteriae_basilaris` | Arter, çift | 4560 | Rami mediales pontis arteriae basilaris | Medial pontine branches of basilar artery |  | EN: Paramedian pontine branches of basilar artery |  |
| 1059 | `rami_laterales_pontis_arteriae_basilaris` | Arter, çift | 4561 | Rami laterales pontis arteriae basilaris | Lateral pontine branches of basilar artery |  | EN: Long circumferential pontine branches of basilar artery |  |
| 1060 | `arteria_superior_cerebelli` | Arter, çift | 4563 | Arteria superior cerebelli | Superior cerebellar artery |  | LA: Arteria cerebelli superior |  |
| 1061 | `arteria_posterior_cerebri` | Arter, çift | 4565 | Arteria posterior cerebri | Posterior cerebral artery |  | LA: Arteria cerebri posterior; Arteria cerebralis posterior |  |
| 1062 | `arteria_parietooccipitalis` | Arter, çift | 4571 | Arteria parietooccipitalis | Parietooccipital artery |  | EN: Parieto-occipital artery |  |
| 1063 | `arteria_occipitalis_lateralis` | Arter, çift | 4572 | Arteria occipitalis lateralis | Lateral occipital artery |  |  |  |
| 1064 | `arteria_occipitalis_medialis` | Arter, çift | 4574 | Arteria occipitalis medialis | Medial occipital artery |  |  |  |
| 1065 | `arteria_thoracica_interna` | Arter, çift | 4576 | Arteria thoracica interna | Internal thoracic artery |  | EN: Internal mammary artery |  |
| 1066 | `arteria_musculophrenica` | Arter, çift | 4587 | Arteria musculophrenica | Musculophrenic artery |  |  |  |
| 1067 | `arteria_epigastrica_superior` | Arter, çift | 4588 | Arteria epigastrica superior | Superior epigastric artery |  |  |  |
| 1068 | `truncus_thyreocervicalis` | Arter, çift | 4590 | Truncus thyreocervicalis | Thyrocervical trunk |  | LA: Truncus thyrocervicalis |  |
| 1069 | `arteria_thyreoidea_inferior` | Arter, çift | 4591 | Arteria thyreoidea inferior | Inferior thyroid artery |  | LA: Arteria thyroidea inferior |  |
| 1070 | `arteria_suprascapularis` | Arter, çift | 4599 | Arteria suprascapularis | Suprascapular artery |  | EN: Transverse scapular artery |  |
| 1071 | `arteria_transversa_colli` | Arter, çift | 4601 | Arteria transversa colli | Transverse cervical artery |  | LA: Arteria transversa cervicis |  |
| 1072 | `ramus_superficialis_arteriae_transversae_colli` | Arter, çift | 4602 | Ramus superficialis arteriae transversae colli | Superficial branch of transverse cervical artery |  | EN: Superficial cervical artery |  |
| 1073 | `ramus_profundus_arteriae_transversae_colli` | Arter, çift | 4605 | Ramus profundus arteriae transversae colli | Deep branch of transverse cervical artery |  |  |  |
| 1074 | `truncus_costocervicalis` | Arter, çift | 4607 | Truncus costocervicalis | Costocervical trunk |  |  |  |
| 1075 | `arteria_cervicalis_profunda` | Arter, çift | 4608 | Arteria cervicalis profunda | Deep cervical artery |  |  |  |
| 1076 | `arteria_intercostalis_suprema` | Arter, çift | 4609 | Arteria intercostalis suprema | Supreme intercostal artery |  | EN: Highest intercostal artery |  |
| 1077 | `arteria_intercostalis_posterior_prima` | Arter, çift | 4610 | Arteria intercostalis posterior prima | First posterior intercostal artery |  |  |  |
| 1078 | `arteria_intercostalis_posterior_secunda` | Arter, çift | 4613 | Arteria intercostalis posterior secunda | Second posterior intercostal artery |  |  |  |
| 1079 | `arteria_axillaris` | Arter, çift | 4616 | Arteria axillaris | Axillary artery |  |  |  |
| 1080 | `arteria_thoracoacromialis` | Arter, çift | 4619 | Arteria thoracoacromialis | Thoracoacromial artery |  | EN: Thoraco-acromial artery |  |
| 1081 | `rami_pectorales_arteriae_thoracoacromialis` | Arter, çift | 4624 | Rami pectorales arteriae thoracoacromialis | Pectoral branches of thoracoacromial artery |  | EN: Pectoral branches of thoraco-acromial artery |  |
| 1082 | `arteria_thoracica_lateralis` | Arter, çift | 4625 | Arteria thoracica lateralis | Lateral thoracic artery |  |  |  |
| 1083 | `arteria_subscapularis` | Arter, çift | 4627 | Arteria subscapularis | Subscapular artery |  |  |  |
| 1084 | `arteria_thoracodorsalis` | Arter, çift | 4628 | Arteria thoracodorsalis | Thoracodorsal artery |  |  |  |
| 1085 | `arteria_circumflexa_scapulae` | Arter, çift | 4629 | Arteria circumflexa scapulae | Circumflex scapular artery |  |  |  |
| 1086 | `arteria_circumflexa_anterior_humeri` | Arter, çift | 4630 | Arteria circumflexa anterior humeri | Anterior circumflex humeral artery |  | LA: Arteria circumflexa humeri anterior |  |
| 1087 | `arteria_circumflexa_posterior_humeri` | Arter, çift | 4631 | Arteria circumflexa posterior humeri | Posterior circumflex humeral artery |  | LA: Arteria circumflexa humeri posterior |  |
| 1088 | `arteria_brachialis` | Arter, çift | 4632 | Arteria brachialis | Brachial artery |  |  |  |
| 1089 | `arteria_profunda_brachii` | Arter, çift | 4634 | Arteria profunda brachii | Deep brachial artery |  | LA: Arteria brachii profunda · EN: Profunda brachii artery; Deep artery of arm |  |
| 1090 | `arteria_collateralis_media` | Arter, çift | 4637 | Arteria collateralis media | Middle collateral artery |  | EN: Posterior branch of deep brachial artery |  |
| 1091 | `arteria_collateralis_radialis` | Arter, çift | 4638 | Arteria collateralis radialis | Radial collateral artery |  | EN: Anterior branch of deep brachial artery |  |
| 1092 | `arteria_collateralis_ulnaris_superior` | Arter, çift | 4639 | Arteria collateralis ulnaris superior | Superior ulnar collateral artery |  |  |  |
| 1093 | `arteria_collateralis_ulnaris_inferior` | Arter, çift | 4640 | Arteria collateralis ulnaris inferior | Inferior ulnar collateral artery |  |  |  |
| 1094 | `arteria_radialis` | Arter, çift | 4641 | Arteria radialis | Radial artery |  |  |  |
| 1095 | `ramus_carpeus_palmaris_arteriae_radialis` | Arter, çift | 4644 | Ramus carpeus palmaris arteriae radialis | Palmar carpal branch of radial artery |  | LA: Ramus carpalis palmaris arteriae radialis |  |
| 1096 | `rete_dorsale_carpi` | Arter, çift | 4647 | Rete dorsale carpi | Dorsal carpal anastomosis |  | LA: Rete carpale dorsale · EN: Dorsal carpal network |  |
| 1097 | `arteriae_metacarpeae_dorsales` | Arter, çift | 4648 | Arteriae metacarpeae dorsales | Dorsal metacarpal arteries |  | LA: Arteriae metacarpales dorsales |  |
| 1098 | `arteriae_digitales_dorsales_manus` | Arter, çift | 4649 | Arteriae digitales dorsales manus | Dorsal digital arteries of hand |  |  |  |
| 1099 | `arcus_palmaris_profundus` | Arter, çift | 4652 | Arcus palmaris profundus | Deep palmar arch |  |  |  |
| 1100 | `arteriae_metacarpeae_palmares` | Arter, çift | 4653 | Arteriae metacarpeae palmares | Palmar metacarpal arteries |  | LA: Arteriae metacarpales palmares |  |
| 1101 | `arteria_ulnaris` | Arter, çift | 4655 | Arteria ulnaris | Ulnar artery |  |  |  |
| 1102 | `arteria_recurrens_ulnaris` | Arter, çift | 4656 | Arteria recurrens ulnaris | Ulnar recurrent artery |  |  |  |
| 1103 | `arteria_interossea_communis` | Arter, çift | 4661 | Arteria interossea communis | Common interosseous artery |  |  |  |
| 1104 | `arteria_interossea_posterior` | Arter, çift | 4665 | Arteria interossea posterior | Posterior interosseous artery |  |  |  |
| 1105 | `arteria_interossea_recurrens` | Arter, çift | 4666 | Arteria interossea recurrens | Recurrent interosseous artery |  |  |  |
| 1106 | `ramus_carpeus_dorsalis_arteriae_ulnaris` | Arter, çift | 4668 | Ramus carpeus dorsalis arteriae ulnaris | Dorsal carpal branch of ulnar artery |  | LA: Ramus carpalis dorsalis arteriae ulnaris |  |
| 1107 | `arcus_palmaris_superficialis` | Arter, çift | 4671 | Arcus palmaris superficialis | Superficial palmar arch |  |  |  |
| 1108 | `arteriae_digitales_palmares_communes` | Arter, çift | 4672 | Arteriae digitales palmares communes | Common palmar digital arteries |  |  |  |
| 1109 | `arteriae_digitales_palmares_propriae` | Arter, çift | 4673 | Arteriae digitales palmares propriae | Proper palmar digital arteries |  |  |  |
| 1110 | `arteria_femoralis` | Arter, çift | 4674 | Arteria femoralis | Femoral artery |  |  |  |
| 1111 | `arteria_epigastrica_superficialis` | Arter, çift | 4675 | Arteria epigastrica superficialis | Superficial epigastric artery |  |  |  |
| 1112 | `arteria_pudendalis_externa_superficialis` | Arter, çift | 4677 | Arteria pudendalis externa superficialis | Superficial external pudendal artery |  |  |  |
| 1113 | `arteria_pudendalis_externa_profunda` | Arter, çift | 4678 | Arteria pudendalis externa profunda | Deep external pudendal artery |  |  |  |
| 1114 | `arteria_profunda_femoris` | Arter, çift | 4685 | Arteria profunda femoris | Deep femoral artery |  |  |  |
| 1115 | `arteria_circumflexa_medialis_femoris` | Arter, çift | 4686 | Arteria circumflexa medialis femoris | Medial circumflex femoral artery |  | LA: Arteria circumflexa femoris medialis |  |
| 1116 | `arteria_circumflexa_lateralis_femoris` | Arter, çift | 4692 | Arteria circumflexa lateralis femoris | Lateral circumflex femoral artery |  | LA: Arteria circumflexa femoris lateralis |  |
| 1117 | `ramus_descendens_arteriae_circumflexae_lateralis_femoris` | Arter, çift | 4695 | Ramus descendens arteriae circumflexae lateralis femoris | Descending branch of lateral circumflex femoral artery |  |  |  |
| 1118 | `arteriae_perforantes_femoris` | Arter, çift | 4696 | Arteriae perforantes femoris | Perforating femoral arteries |  |  |  |
| 1119 | `arteria_poplitea` | Arter, çift | 4699 | Arteria poplitea | Popliteal artery |  |  |  |
| 1120 | `arteria_superior_lateralis_genus` | Arter, çift | 4700 | Arteria superior lateralis genus | Superior lateral genicular artery |  | LA: Arteria genus superior lateralis |  |
| 1121 | `arteria_superior_medialis_genus` | Arter, çift | 4701 | Arteria superior medialis genus | Superior medial genicular artery |  | LA: Arteria genus superior medialis |  |
| 1122 | `arteria_media_genus` | Arter, çift | 4702 | Arteria media genus | Middle genicular artery |  | LA: Arteria genus media |  |
| 1123 | `arteria_inferior_lateralis_genus` | Arter, çift | 4704 | Arteria inferior lateralis genus | Inferior lateral genicular artery |  | LA: Arteria genus inferior lateralis |  |
| 1124 | `arteria_inferior_medialis_genus` | Arter, çift | 4705 | Arteria inferior medialis genus | Inferior medial genicular artery |  | LA: Arteria genus inferior medialis |  |
| 1125 | `rete_patellare` | Arter, çift | 4707 | Rete patellare | Patellar anastomosis |  |  |  |
| 1126 | `arteria_tibialis_anterior` | Arter, çift | 4708 | Arteria tibialis anterior | Anterior tibial artery |  |  |  |
| 1127 | `arteria_dorsalis_pedis` | Arter, çift | 4714 | Arteria dorsalis pedis | Dorsalis pedis artery |  | EN: Dorsal artery of foot |  |
| 1128 | `arteria_tarsea_lateralis` | Arter, çift | 4715 | Arteria tarsea lateralis | Lateral tarsal artery |  | LA: Arteria tarsalis lateralis |  |
| 1129 | `arteria_arcuata` | Arter, çift | 4717 | Arteria arcuata | Arcuate artery |  |  |  |
| 1130 | `arteriae_metatarseae_dorsales` | Arter, çift | 4718 | Arteriae metatarseae dorsales | Dorsal metatarsal arteries |  | LA: Arteriae metatarsales dorsales |  |
| 1131 | `arteriae_digitales_dorsales_pedis` | Arter, çift | 4719 | Arteriae digitales dorsales pedis | Dorsal digital arteries of foot |  |  |  |
| 1132 | `arteria_plantaris_profunda` | Arter, çift | 4720 | Arteria plantaris profunda | Deep plantar artery |  |  |  |
| 1133 | `arteria_tibialis_posterior` | Arter, çift | 4721 | Arteria tibialis posterior | Posterior tibial artery |  |  |  |
| 1134 | `rami_calcanei_arteriae_tibialis_posterioris` | Arter, çift | 4726 | Rami calcanei arteriae tibialis posterioris | Calcaneal branches of posterior tibial artery |  |  |  |
| 1135 | `arteria_fibularis` | Arter, çift | 4727 | Arteria fibularis | Fibular artery |  | LA: Arteria peronea · EN: Peroneal artery |  |
| 1136 | `rami_calcanei_arteriae_fibularis` | Arter, çift | 4731 | Rami calcanei arteriae fibularis | Calcaneal branches of fibular artery |  |  |  |
| 1137 | `arteria_plantaris_medialis` | Arter, çift | 4734 | Arteria plantaris medialis | Medial plantar artery |  |  |  |
| 1138 | `ramus_superficialis_arteriae_plantaris_medialis` | Arter, çift | 4736 | Ramus superficialis arteriae plantaris medialis | Superficial branch of medial plantar artery |  |  |  |
| 1139 | `arteria_plantaris_lateralis` | Arter, çift | 4737 | Arteria plantaris lateralis | Lateral plantar artery |  |  |  |
| 1140 | `arcus_plantaris` | Arter, çift | 4738 | Arcus plantaris | Plantar arch |  | LA: Arcus plantaris profundus · EN: Deep plantar arch |  |
| 1141 | `arteriae_metatarseae_plantares` | Arter, çift | 4739 | Arteriae metatarseae plantares | Plantar metatarsal arteries |  | LA: Arteriae metatarsales plantares |  |
| 1142 | `rami_perforantes_arteriarum_metatarsearum_plantarium` | Arter, çift | 4740 | Rami perforantes arteriarum metatarsearum plantarium | Perforating branches of plantar metatarsal arteries |  |  |  |
| 1143 | `arteriae_digitales_plantares_communes` | Arter, çift | 4741 | Arteriae digitales plantares communes | Common plantar digital arteries |  |  |  |
| 1144 | `arteriae_digitales_plantares_propriae` | Arter, çift | 4742 | Arteriae digitales plantares propriae | Proper plantar digital arteries |  | EN: Plantar digital arteries proper |  |

## Venae pulmonales

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1145 | `venae_pulmonales` | Grup | 4107 | Venae pulmonales | Pulmonary veins |  |  |  |
| 1146 | `vena_pulmonalis_dextra_superior` | Ven | 4108 | Vena pulmonalis dextra superior | Right superior pulmonary vein |  |  |  |
| 1147 | `vena_apicalis_pulmonis_dextri` | Ven | 4109 | Vena apicalis pulmonis dextri | Apical vein of right lung |  |  |  |
| 1148 | `vena_anterior_pulmonis_dextri` | Ven | 4110 | Vena anterior pulmonis dextri | Anterior vein of right lung |  |  |  |
| 1149 | `vena_posterior_pulmonis_dextri` | Ven | 4111 | Vena posterior pulmonis dextri | Posterior vein of right lung |  |  |  |
| 1150 | `vena_lateralis_pulmonis_dextri` | Ven | 4113 | Vena lateralis pulmonis dextri | Lateral vein of right lung |  | LA: Pars lateralis venae lobi medii · EN: Lateral part of middle lobe vein |  |
| 1151 | `vena_medialis_pulmonis_dextri` | Ven | 4114 | Vena medialis pulmonis dextri | Medial vein of right lung |  | LA: Pars medialis venae lobi medii · EN: Medial part of middle lobe vein |  |
| 1152 | `vena_pulmonalis_dextra_inferior` | Ven | 4115 | Vena pulmonalis dextra inferior | Right inferior pulmonary vein |  |  |  |
| 1153 | `vena_superior_pulmonis_dextri` | Ven | 4116 | Vena superior pulmonis dextri | Superior vein of right lung |  |  |  |
| 1154 | `vena_basalis_superior_pulmonis_dextri` | Ven | 4117 | Vena basalis superior pulmonis dextri | Superior basal vein of right lung |  |  |  |
| 1155 | `vena_basalis_inferior_pulmonis_dextri` | Ven | 4118 | Vena basalis inferior pulmonis dextri | Inferior basal vein of right lung |  |  |  |
| 1156 | `vena_pulmonalis_sinistra_superior` | Ven | 4119 | Vena pulmonalis sinistra superior | Left superior pulmonary vein |  |  |  |
| 1157 | `vena_apicoposterior_pulmonis_sinistri` | Ven | 4120 | Vena apicoposterior pulmonis sinistri | Apicoposterior vein of left lung |  |  |  |
| 1158 | `vena_anterior_pulmonis_sinistri` | Ven | 4121 | Vena anterior pulmonis sinistri | Anterior vein of left lung |  |  |  |
| 1159 | `vena_lingularis_pulmonis_sinistri` | Ven | 4122 | Vena lingularis pulmonis sinistri | Lingular vein of left lung |  |  |  |
| 1160 | `vena_lingularis_superior_pulmonis_sinistri` | Ven | 4123 | Vena lingularis superior pulmonis sinistri | Superior lingular vein of left lung |  | LA: Pars superior venae lingularis |  |
| 1161 | `vena_lingularis_inferior_pulmonis_sinistri` | Ven | 4124 | Vena lingularis inferior pulmonis sinistri | Inferior lingular vein of left lung |  | LA: Pars inferior venae lingularis |  |
| 1162 | `vena_pulmonalis_sinistra_inferior` | Ven | 4125 | Vena pulmonalis sinistra inferior | Left inferior pulmonary vein |  |  |  |
| 1163 | `vena_superior_pulmonis_sinistri` | Ven | 4126 | Vena superior pulmonis sinistri | Superior vein of left lung |  |  |  |
| 1164 | `vena_basalis_superior_pulmonis_sinistri` | Ven | 4127 | Vena basalis superior pulmonis sinistri | Superior basal vein of left lung |  |  |  |
| 1165 | `vena_basalis_inferior_pulmonis_sinistri` | Ven | 4128 | Vena basalis inferior pulmonis sinistri | Inferior basal vein of left lung |  |  |  |

## Venae cardiacae

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1166 | `venae_cardiacae` | Grup | 4157 | Venae cardiacae | Cardiac veins |  | LA: Venae cordis · EN: Veins of heart |  |
| 1167 | `sinus_coronarius` | Ven | 4158 | Sinus coronarius | Coronary sinus |  |  |  |
| 1168 | `vena_magna_cordis` | Ven | 4159 | Vena magna cordis | Great cardiac vein |  | LA: Vena cardiaca magna |  |
| 1169 | `vena_inferior_ventriculi_sinistri` | Ven | 4162 | Vena inferior ventriculi sinistri | Inferior vein of left ventricle |  | LA: Vena posterior ventriculi sinistri · EN: Posterior vein of left ventricle |  |
| 1170 | `vena_media_cordis` | Ven | 4165 | Vena media cordis | Middle cardiac vein |  | LA: Vena cardiaca media; Vena interventricularis inferior; Vena interventricularis posterior · EN: Inferior interventricular vein; Posterior interventricular vein |  |

## Venae systemicae

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1171 | `venae_systemicae` | Grup | 4744 | Venae systemicae | Systemic veins |  |  |  |
| 1172 | `vena_cava_superior` | Ven | 4745 | Vena cava superior | Superior vena cava | Üst ana toplardamar | TR: Superior vena kava | Türkçe onaylı |
| 1173 | `vena_azyga` | Ven | 4747 | Vena azyga | Azygos vein |  | LA: Vena azygos |  |
| 1174 | `vena_intercostalis_superior_dextra` | Ven | 4749 | Vena intercostalis superior dextra | Right superior intercostal vein |  |  |  |
| 1175 | `vena_phrenica_superior_dextra` | Ven | 4755 | Vena phrenica superior dextra | Right superior phrenic vein |  |  |  |
| 1176 | `vena_subcostalis_dextra` | Ven | 4756 | Vena subcostalis dextra | Right subcostal vein |  |  |  |
| 1177 | `vena_lumbalis_ascendens_dextra` | Ven | 4757 | Vena lumbalis ascendens dextra | Right ascending lumbar vein |  |  |  |
| 1178 | `vena_hemiazyga_accessoria` | Ven | 4758 | Vena hemiazyga accessoria | Accessory hemiazygos vein |  | LA: Vena hemiazygos accessoria · EN: Accessory hemi-azygos vein; Superior hemiazygos vein; Superior hemi-azygos vein |  |
| 1179 | `vena_hemiazyga` | Ven | 4764 | Vena hemiazyga | Hemiazygos vein |  | LA: Vena hemiazygos · EN: Hemi-azygos vein; Inferior hemiazygos vein; Inferior hemi-azygos vein |  |
| 1180 | `vena_subcostalis_sinistra` | Ven | 4770 | Vena subcostalis sinistra | Left subcostal vein |  |  |  |
| 1181 | `vena_lumbalis_ascendens_sinistra` | Ven | 4771 | Vena lumbalis ascendens sinistra | Left ascending lumbar vein |  |  |  |
| 1182 | `vena_brachiocephalica` | Ven, çift | 4772 | Vena brachiocephalica | Brachiocephalic vein |  | EN: Innominate vein |  |
| 1183 | `vena_vertebralis` | Ven, çift | 4780 | Vena vertebralis | Vertebral vein |  |  |  |
| 1184 | `vena_occipitalis` | Ven, çift | 4781 | Vena occipitalis | Occipital vein |  |  |  |
| 1185 | `venae_thoracicae_internae` | Ven, çift | 4786 | Venae thoracicae internae | Internal thoracic veins |  |  |  |
| 1186 | `venae_epigastricae_superiores` | Ven, çift | 4787 | Venae epigastricae superiores | Superior epigastric veins |  |  |  |
| 1187 | `venae_musculophrenicae` | Ven, çift | 4789 | Venae musculophrenicae | Musculophrenic veins |  |  |  |
| 1188 | `vena_intercostalis_superior_sinistra` | Ven | 4798 | Vena intercostalis superior sinistra | Left superior intercostal vein |  |  |  |
| 1189 | `vena_jugularis_interna` | Ven, çift | 4800 | Vena jugularis interna | Internal jugular vein |  |  |  |
| 1190 | `vena_lingualis` | Ven, çift | 4807 | Vena lingualis | Lingual vein |  |  |  |
| 1191 | `vena_thyreoidea_superior` | Ven, çift | 4812 | Vena thyreoidea superior | Superior thyroid vein |  | LA: Vena thyroidea superior |  |
| 1192 | `vena_facialis_communis` | Ven, çift | 4816 | Vena facialis communis | Common facial vein |  |  |  |
| 1193 | `vena_facialis` | Ven, çift | 4817 | Vena facialis | Facial vein |  |  |  |
| 1194 | `vena_angularis` | Ven, çift | 4818 | Vena angularis | Angular vein |  |  |  |
| 1195 | `vena_labialis_superior` | Ven, çift | 4824 | Vena labialis superior | Superior labial vein |  |  |  |
| 1196 | `venae_labiales_inferiores` | Ven, çift | 4825 | Venae labiales inferiores | Inferior labial veins |  |  |  |
| 1197 | `vena_submentalis` | Ven, çift | 4829 | Vena submentalis | Submental vein |  |  |  |
| 1198 | `divisio_anterior_venae_retromandibularis` | Ven, çift | 4830 | Divisio anterior venae retromandibularis | Anterior division of retromandibular vein |  |  |  |
| 1199 | `vena_retromandibularis` | Ven, çift | 4831 | Vena retromandibularis | Retromandibular vein |  |  |  |
| 1200 | `venae_temporales_superficiales` | Ven, çift | 4832 | Venae temporales superficiales | Superficial temporal veins |  |  |  |
| 1201 | `venae_maxillares` | Ven, çift | 4835 | Venae maxillares | Maxillary veins |  |  |  |
| 1202 | `venae_craniales` | Grup | 4845 | Venae craniales | Cranial veins |  |  |  |
| 1203 | `sinus_venosi_durales` | Grup | 4846 | Sinus venosi durales | Dural venous sinuses |  | LA: Sinus durae matris |  |
| 1204 | `sinus_sigmoideus` | Ven, çift | 4847 | Sinus sigmoideus | Sigmoid sinus |  |  |  |
| 1205 | `sinus_transversus` | Ven, çift | 4849 | Sinus transversus | Transverse sinus |  |  |  |
| 1206 | `sinus_petrosus_superior` | Ven, çift | 4850 | Sinus petrosus superior | Superior petrosal sinus |  |  |  |
| 1207 | `confluens_sinuum` | Grup | 4852 | Confluens sinuum | Confluence of sinuses |  |  |  |
| 1208 | `sinus_rectus` | Ven | 4853 | Sinus rectus | Straight sinus |  |  |  |
| 1209 | `sinus_sagittalis_inferior` | Ven | 4854 | Sinus sagittalis inferior | Inferior sagittal sinus |  |  |  |
| 1210 | `sinus_occipitalis` | Ven | 4855 | Sinus occipitalis | Occipital sinus |  |  |  |
| 1211 | `sinus_sagittalis_superior` | Ven | 4856 | Sinus sagittalis superior | Superior sagittal sinus |  |  |  |
| 1212 | `sinus_petrosus_inferior` | Ven, çift | 4858 | Sinus petrosus inferior | Inferior petrosal sinus |  |  |  |
| 1213 | `sinus_cavernosus` | Ven, çift | 4860 | Sinus cavernosus | Cavernous sinus |  |  |  |
| 1214 | `plexus_venosus_basilaris` | Ven | 4866 | Plexus venosus basilaris | Basilar venous plexus |  | LA: Plexus basilaris · EN: Basilar plexus |  |
| 1215 | `sinus_intercavernosus_anterior` | Ven | 4863 | Sinus intercavernosus anterior | Anterior intercavernous sinus |  |  |  |
| 1216 | `sinus_intercavernosus_posterior` | Ven | 4864 | Sinus intercavernosus posterior | Posterior intercavernous sinus |  |  |  |
| 1217 | `venae_orbitales` | Grup | 4886 | Venae orbitales | Orbital veins |  |  |  |
| 1218 | `vena_ophthalmica_superior` | Ven, çift | 4887 | Vena ophthalmica superior | Superior ophthalmic vein |  |  |  |
| 1219 | `vena_ophthalmica_inferior` | Ven, çift | 4900 | Vena ophthalmica inferior | Inferior ophthalmic vein |  |  |  |
| 1220 | `vena_subclavia` | Ven, çift | 4953 | Vena subclavia | Subclavian vein |  |  |  |
| 1221 | `vena_jugularis_externa` | Ven, çift | 4956 | Vena jugularis externa | External jugular vein |  |  |  |
| 1222 | `divisio_posterior_venae_retromandibularis` | Ven, çift | 4957 | Divisio posterior venae retromandibularis | Posterior division of retromandibular vein |  |  |  |
| 1223 | `vena_auricularis_posterior` | Ven, çift | 4958 | Vena auricularis posterior | Posterior auricular vein |  |  |  |
| 1224 | `vena_jugularis_anterior` | Ven, çift | 4959 | Vena jugularis anterior | Anterior jugular vein |  |  |  |
| 1225 | `vena_suprascapularis` | Ven, çift | 4961 | Vena suprascapularis | Suprascapular vein |  | EN: Transverse scapular vein |  |
| 1226 | `vena_axillaris` | Ven, çift | 4963 | Vena axillaris | Axillary vein |  |  |  |
| 1227 | `vena_cephalica` | Ven, çift | 4964 | Vena cephalica | Cephalic vein |  |  |  |
| 1228 | `rete_venosum_dorsale_manus` | Ven, çift | 4967 | Rete venosum dorsale manus | Dorsal venous network of hand |  |  |  |
| 1229 | `venae_digitales_dorsales_manus` | Ven, çift | 4970 | Venae digitales dorsales manus | Dorsal digital veins of hand |  |  |  |
| 1230 | `vena_thoracica_lateralis` | Ven, çift | 4971 | Vena thoracica lateralis | Lateral thoracic vein |  |  |  |
| 1231 | `vena_subscapularis` | Ven, çift | 4972 | Vena subscapularis | Subscapular vein |  |  |  |
| 1232 | `vena_circumflexa_scapulae` | Ven, çift | 4973 | Vena circumflexa scapulae | Circumflex scapular vein |  |  |  |
| 1233 | `vena_thoracodorsalis` | Ven, çift | 4974 | Vena thoracodorsalis | Thoracodorsal vein |  |  |  |
| 1234 | `vena_circumflexa_posterior_humeri` | Ven, çift | 4975 | Vena circumflexa posterior humeri | Posterior circumflex humeral vein |  | LA: Vena circumflexa humeri posterior |  |
| 1235 | `vena_circumflexa_anterior_humeri` | Ven, çift | 4976 | Vena circumflexa anterior humeri | Anterior circumflex humeral vein |  | LA: Vena circumflexa humeri anterior |  |
| 1236 | `vena_basilica` | Ven, çift | 4979 | Vena basilica | Basilic vein |  |  |  |
| 1237 | `vena_mediana_cubiti` | Ven, çift | 4980 | Vena mediana cubiti | Median cubital vein |  |  |  |
| 1238 | `vena_mediana_antebrachii` | Ven, çift | 4981 | Vena mediana antebrachii | Median antebrachial vein |  | EN: Median vein of forearm |  |
| 1239 | `venae_brachiales` | Ven, çift | 4982 | Venae brachiales | Brachial veins |  |  |  |
| 1240 | `venae_ulnares` | Ven, çift | 4985 | Venae ulnares | Ulnar veins |  |  |  |
| 1241 | `arcus_venosus_palmaris_superficialis` | Ven, çift | 4986 | Arcus venosus palmaris superficialis | Superficial venous palmar arch |  |  |  |
| 1242 | `venae_digitales_palmares` | Ven, çift | 4987 | Venae digitales palmares | Palmar digital veins |  |  |  |
| 1243 | `venae_radiales` | Ven, çift | 4988 | Venae radiales | Radial veins |  |  |  |
| 1244 | `arcus_venosus_palmaris_profundus` | Ven, çift | 4989 | Arcus venosus palmaris profundus | Deep venous palmar arch |  |  |  |
| 1245 | `vena_cava_inferior` | Ven | 4991 | Vena cava inferior | Inferior vena cava | Alt ana toplardamar | TR: İnferior vena kava | Türkçe onaylı |
| 1246 | `venae_lumbales` | Ven, çift | 4993 | Venae lumbales | Lumbar veins |  |  |  |
| 1247 | `vena_renalis_dextra` | Ven | 5000 | Vena renalis dextra | Right renal vein |  |  |  |
| 1248 | `venae_intrarenales_renis_dextri` | Ven | 5002 | Venae intrarenales renis dextri | Intrarenal veins of right kidney |  |  |  |
| 1249 | `vena_renalis_sinistra` | Ven | 5006 | Vena renalis sinistra | Left renal vein |  |  |  |
| 1250 | `venae_intrarenales_renis_sinistri` | Ven | 5008 | Venae intrarenales renis sinistri | Intrarenal veins of left kidney |  |  |  |
| 1251 | `vena_testicularis_sinistra` | Ven | 5015 | Vena testicularis sinistra | Left testicular vein |  |  |  |
| 1252 | `vena_testicularis_dextra` | Ven | 5018 | Vena testicularis dextra | Right testicular vein |  |  |  |
| 1253 | `vena_iliaca_communis` | Ven, çift | 5021 | Vena iliaca communis | Common iliac vein |  |  |  |
| 1254 | `vena_iliolumbalis` | Ven, çift | 5023 | Vena iliolumbalis | Iliolumbar vein |  |  |  |
| 1255 | `vena_iliaca_interna` | Ven, çift | 5024 | Vena iliaca interna | Internal iliac vein |  | EN: Hypogastric vein |  |
| 1256 | `venae_gluteae_superiores` | Ven, çift | 5025 | Venae gluteae superiores | Superior gluteal veins |  |  |  |
| 1257 | `venae_gluteae_inferiores` | Ven, çift | 5026 | Venae gluteae inferiores | Inferior gluteal veins |  |  |  |
| 1258 | `venae_sacrales_laterales` | Ven, çift | 5028 | Venae sacrales laterales | Lateral sacral veins |  |  |  |
| 1259 | `vena_pudendalis_interna` | Ven, çift | 5032 | Vena pudendalis interna | Internal pudendal vein |  |  |  |
| 1260 | `vena_dorsalis_profunda_penis` | Ven | 5044 | Vena dorsalis profunda penis | Deep dorsal vein of penis |  | LA: Vena dorsalis penis profunda |  |
| 1261 | `vena_iliaca_externa` | Ven, çift | 5050 | Vena iliaca externa | External iliac vein |  |  |  |
| 1262 | `vena_epigastrica_inferior` | Ven, çift | 5051 | Vena epigastrica inferior | Inferior epigastric vein |  |  |  |
| 1263 | `venae_hepaticae` | Ven | 4994 | Venae hepaticae | Hepatic veins |  |  |  |
| 1264 | `vena_femoralis` | Ven, çift | 5055 | Vena femoralis | Femoral vein |  |  |  |
| 1265 | `venae_circumflexae_mediales_femoris` | Ven, çift | 5056 | Venae circumflexae mediales femoris | Medial circumflex femoral veins |  | LA: Venae circumflexae femoris mediales |  |
| 1266 | `venae_circumflexae_laterales_femoris` | Ven, çift | 5057 | Venae circumflexae laterales femoris | Lateral circumflex femoral veins |  | LA: Venae circumflexae femoris laterales |  |
| 1267 | `vena_saphena_magna` | Ven, çift | 5058 | Vena saphena magna | Great saphenous vein |  | EN: Long saphenous vein |  |
| 1268 | `venae_pudendales_externae` | Ven, çift | 5059 | Venae pudendales externae | External pudendal veins |  |  |  |
| 1269 | `venae_dorsales_superficiales_penis` | Ven | 5063 | Venae dorsales superficiales penis | Superficial dorsal veins of penis |  | LA: Venae dorsales penis superficiales |  |
| 1270 | `vena_epigastrica_superficialis` | Ven, çift | 5067 | Vena epigastrica superficialis | Superficial epigastric vein |  |  |  |
| 1271 | `vena_profunda_femoris` | Ven, çift | 5070 | Vena profunda femoris | Deep femoral vein |  | EN: Profunda femoris vein; Deep vein of thigh |  |
| 1272 | `venae_perforantes` | Ven, çift | 5071 | Venae perforantes | Perforating veins |  |  |  |
| 1273 | `vena_poplitea` | Ven, çift | 5072 | Vena poplitea | Popliteal vein |  |  |  |
| 1274 | `venae_geniculares` | Ven, çift | 5074 | Venae geniculares | Genicular veins |  |  |  |
| 1275 | `venae_tibiales_anteriores` | Ven, çift | 5075 | Venae tibiales anteriores | Anterior tibial veins |  |  |  |
| 1276 | `venae_tibiales_posteriores` | Ven, çift | 5077 | Venae tibiales posteriores | Posterior tibial veins |  |  |  |
| 1277 | `venae_fibulares` | Ven, çift | 5078 | Venae fibulares | Fibular veins |  | LA: Venae peroneae · EN: Peroneal veins |  |
| 1278 | `venae_plantares_mediales` | Ven, çift | 5079 | Venae plantares mediales | Medial plantar veins |  |  |  |
| 1279 | `venae_plantares_laterales` | Ven, çift | 5081 | Venae plantares laterales | Lateral plantar veins |  |  |  |
| 1280 | `arcus_venosus_plantaris` | Ven, çift | 5082 | Arcus venosus plantaris | Plantar venous arch |  |  |  |
| 1281 | `venae_metatarseae_plantares` | Ven, çift | 5083 | Venae metatarseae plantares | Plantar metatarsal veins |  | LA: Venae metatarsales plantares |  |
| 1282 | `venae_digitales_plantares` | Ven, çift | 5084 | Venae digitales plantares | Plantar digital veins |  |  |  |
| 1283 | `vena_saphena_parva` | Ven, çift | 5085 | Vena saphena parva | Small saphenous vein |  | EN: Short saphenous vein |  |
| 1284 | `arcus_venosus_dorsalis_pedis` | Ven, çift | 5088 | Arcus venosus dorsalis pedis | Dorsal venous arch of foot |  |  |  |
| 1285 | `venae_metatarseae_dorsales` | Ven, çift | 5089 | Venae metatarseae dorsales | Dorsal metatarsal veins |  | LA: Venae metatarsales dorsales |  |
| 1286 | `venae_digitales_dorsales_pedis` | Ven, çift | 5090 | Venae digitales dorsales pedis | Dorsal digital veins of foot |  |  |  |
| 1287 | `venae_intercapitulares_pedis` | Ven, çift | 5091 | Venae intercapitulares pedis | Intercapitular veins of foot |  |  |  |
| 1288 | `vena_portae_hepatis` | Ven | 5092 | Vena portae hepatis | Hepatic portal vein | Kapı toplardamarı | TR: Portal ven | Türkçe onaylı |
| 1289 | `affluentes_venae_portae_hepatis` | Grup | 5106 | Affluentes venae portae hepatis | Tributaries of hepatic portal vein |  |  |  |
| 1290 | `vena_mesenterica_superior` | Ven | 5113 | Vena mesenterica superior | Superior mesenteric vein |  |  |  |
| 1291 | `vena_gastroomentalis_dextra` | Ven | 5116 | Vena gastroomentalis dextra | Right gastroomental vein |  | LA: Vena gastroepiploica dextra · EN: Right gastro-omental vein; Right gastroepiploic vein; Right gastro-epiploic vein |  |
| 1292 | `vena_colica_dextra` | Ven | 5121 | Vena colica dextra | Right colic vein |  |  |  |
| 1293 | `vena_colica_media` | Ven | 5122 | Vena colica media | Middle colic vein |  |  |  |
| 1294 | `vena_splenica` | Ven | 5123 | Vena splenica | Splenic vein |  | LA: Vena lienalis · EN: Lienal vein |  |
| 1295 | `vena_gastroomentalis_sinistra` | Ven | 5126 | Vena gastroomentalis sinistra | Left gastroomental vein |  | LA: Vena gastroepiploica sinistra · EN: Left gastro-omental vein; Left gastroepiploic vein; Left gastro-epiploic vein |  |
| 1296 | `vena_mesenterica_inferior` | Ven | 5127 | Vena mesenterica inferior | Inferior mesenteric vein |  |  |  |
| 1297 | `venae_sigmoideae` | Ven | 5129 | Venae sigmoideae | Sigmoid veins |  |  |  |

## Lenfoid organlar (Organa lymphoidea)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1298 | `organa_lymphoidea` | Grup | 5149 | Organa lymphoidea | Lymphoid organs | Lenfoid organlar | LA: Systema lymphoideum · EN: Lymphoid system | Türkçe onaylı |
| 1299 | `organa_lymphoidea_primaria` | Grup | 5150 | Organa lymphoidea primaria | Primary lymphoid organs |  |  |  |
| 1300 | `thymus` | Organ | 5152 | Thymus | Thymus | Timus |  | Türkçe onaylı |
| 1301 | `lobus_thymi` | Organ bölümü, çift | 5153 | Lobus thymi | Lobe of thymus |  |  |  |
| 1302 | `organa_lymphoidea_secundaria` | Grup | 5158 | Organa lymphoidea secundaria | Secondary lymphoid organs |  |  |  |
| 1303 | `splen` | Organ | 5159 | Splen | Spleen | Dalak | LA: Lien | Türkçe onaylı |
| 1304 | `anulus_lymphoideus_pharyngis` | Grup | 5178 | Anulus lymphoideus pharyngis | Pharyngeal lymphoid ring | Waldeyer halkası | TR: Yutak lenf halkası | Türkçe onaylı |
| 1305 | `tonsilla_palatina` | Organ, çift | 2853 | Tonsilla palatina | Palatine tonsil | Damak bademciği | TR: Bademcik | Türkçe onaylı |
| 1306 | `nodi_lymphoidei` | Grup | 5191 | Nodi lymphoidei | Lymph nodes | Lenf düğümleri | LA: Nodi lymphatici; Lymphonodi · EN: Lymphatic nodes · TR: Lenf nodları | Türkçe onaylı |
| 1307 | `nodi_lymphoidei_capitis` | Grup | 5198 | Nodi lymphoidei capitis | Lymph nodes of head |  | LA: Nodi lymphatici capitis |  |
| 1308 | `nodi_occipitales` | Lenf düğümü, çift | 5199 | Nodi occipitales | Occipital nodes |  |  |  |
| 1309 | `nodi_mastoidei` | Lenf düğümü, çift | 5200 | Nodi mastoidei | Mastoid nodes |  | EN: Postauricular nodes |  |
| 1310 | `nodi_parotidei_superficiales` | Lenf düğümü, çift | 5201 | Nodi parotidei superficiales | Superficial parotid nodes |  |  |  |
| 1311 | `nodi_parotidei_profundi` | Lenf düğümü, çift | 5202 | Nodi parotidei profundi | Deep parotid nodes |  |  |  |
| 1312 | `nodi_preauriculares` | Lenf düğümü, çift | 5203 | Nodi preauriculares | Preauricular nodes |  | LA: Nodi praeauriculares · EN: Pre-auricular nodes |  |
| 1313 | `nodi_infraauriculares` | Lenf düğümü, çift | 5204 | Nodi infraauriculares | Infraauricular nodes |  | EN: Infra-auricular nodes |  |
| 1314 | `nodi_parotidei_intraglandulares` | Lenf düğümü, çift | 5205 | Nodi parotidei intraglandulares | Intraglandular parotid nodes |  |  |  |
| 1315 | `nodi_faciales` | Lenf düğümü, çift | 5206 | Nodi faciales | Facial nodes |  |  |  |
| 1316 | `nodus_bucinatorius` | Lenf düğümü, çift | 5207 | Nodus bucinatorius | Bucinator node |  | LA: Nodus buccinatorius · EN: Buccinator node |  |
| 1317 | `nodus_nasolabialis` | Lenf düğümü, çift | 5208 | Nodus nasolabialis | Nasolabial node |  |  |  |
| 1318 | `nodus_mandibularis` | Lenf düğümü, çift | 5210 | Nodus mandibularis | Mandibular node |  |  |  |
| 1319 | `nodi_lymphoidei_colli` | Grup | 5212 | Nodi lymphoidei colli | Lymph nodes of neck |  | LA: Nodi lymphatici cervicales · EN: Cervical lymph nodes |  |
| 1320 | `nodi_submentales` | Lenf düğümü, çift | 5213 | Nodi submentales | Submental nodes |  |  |  |
| 1321 | `nodi_submandibulares` | Lenf düğümü, çift | 5214 | Nodi submandibulares | Submandibular nodes |  |  |  |
| 1322 | `nodi_cervicales_anteriores` | Lenf düğümü, çift | 5215 | Nodi cervicales anteriores | Anterior cervical nodes |  | LA: Nodi anteriores colli |  |
| 1323 | `nodi_cervicales_anteriores_superficiales` | Lenf düğümü | 5216 | Nodi cervicales anteriores superficiales | Superficial anterior cervical nodes |  | LA: Nodi jugulares anteriores · EN: Anterior jugular nodes |  |
| 1324 | `nodi_cervicales_anteriores_profundi` | Lenf düğümü, çift | 5217 | Nodi cervicales anteriores profundi | Deep anterior cervical nodes |  |  |  |
| 1325 | `nodi_thyreoidei` | Lenf düğümü, çift | 5220 | Nodi thyreoidei | Thyroid nodes |  | LA: Nodi thyroidei |  |
| 1326 | `nodi_pretracheales` | Lenf düğümü, çift | 5221 | Nodi pretracheales | Pretracheal nodes |  | LA: Nodi praetracheales |  |
| 1327 | `nodi_paratracheales_colli` | Lenf düğümü | 5222 | Nodi paratracheales colli | Paratracheal cervical nodes |  | EN: Paratracheal nodes of neck |  |
| 1328 | `nodi_cervicales_laterales` | Lenf düğümü, çift | 5223 | Nodi cervicales laterales | Lateral cervical nodes |  | LA: Nodi laterales colli |  |
| 1329 | `nodi_cervicales_laterales_superficiales` | Lenf düğümü, çift | 5224 | Nodi cervicales laterales superficiales | Superficial lateral cervical nodes |  |  |  |
| 1330 | `nodi_cervicales_laterales_profundi_inferiores` | Lenf düğümü, çift | 5229 | Nodi cervicales laterales profundi inferiores | Inferior deep lateral cervical nodes |  |  |  |
| 1331 | `nodi_jugulares_inferiores_anteriores` | Lenf düğümü, çift | 5232 | Nodi jugulares inferiores anteriores | Anterior inferior jugular nodes |  |  |  |
| 1332 | `nodus_jugulodigastricus` | Lenf düğümü, çift | 5226 | Nodus jugulodigastricus | Jugulodigastric node |  |  |  |
| 1333 | `nodus_jugularis_superior_lateralis` | Lenf düğümü, çift | 5227 | Nodus jugularis superior lateralis | Lateral superior jugular node |  |  |  |
| 1334 | `nodi_supraclaviculares` | Lenf düğümü, çift | 5233 | Nodi supraclaviculares | Supraclavicular nodes |  |  |  |
| 1335 | `nodi_retropharyngei` | Lenf düğümü, çift | 5234 | Nodi retropharyngei | Retropharyngeal nodes |  |  |  |
| 1336 | `nodi_lymphoidei_membri_superioris` | Grup | 5235 | Nodi lymphoidei membri superioris | Lymph nodes of upper limb |  | LA: Nodi lymphatici membri superioris |  |
| 1337 | `nodi_axillares` | Lenf düğümü, çift | 5236 | Nodi axillares | Axillary nodes |  |  |  |
| 1338 | `nodi_axillares_apicales` | Lenf düğümü, çift | 5237 | Nodi axillares apicales | Apical axillary nodes |  |  |  |
| 1339 | `nodi_axillares_centrales` | Lenf düğümü, çift | 5238 | Nodi axillares centrales | Central axillary nodes |  |  |  |
| 1340 | `nodi_axillares_laterales` | Lenf düğümü, çift | 5239 | Nodi axillares laterales | Lateral axillary nodes |  | LA: Nodi humerales · EN: Humeral nodes |  |
| 1341 | `nodi_axillares_posteriores` | Lenf düğümü, çift | 5240 | Nodi axillares posteriores | Posterior axillary nodes |  | LA: Nodi subscapulares · EN: Subscapular nodes |  |
| 1342 | `nodi_axillares_anteriores` | Lenf düğümü, çift | 5241 | Nodi axillares anteriores | Anterior axillary nodes |  | LA: Nodi pectorales · EN: Pectoral nodes |  |
| 1343 | `nodi_interpectorales` | Lenf düğümü, çift | 5242 | Nodi interpectorales | Interpectoral nodes |  |  |  |
| 1344 | `nodi_infraclaviculares` | Lenf düğümü, çift | 5243 | Nodi infraclaviculares | Infraclavicular nodes |  | LA: Nodi deltopectorales · EN: Deltopectoral nodes |  |
| 1345 | `nodi_brachiales` | Lenf düğümü, çift | 5244 | Nodi brachiales | Brachial nodes |  |  |  |
| 1346 | `nodi_cubitales` | Lenf düğümü, çift | 5245 | Nodi cubitales | Cubital nodes |  |  |  |
| 1347 | `nodi_supratrochleares` | Lenf düğümü, çift | 5246 | Nodi supratrochleares | Supratrochlear nodes |  |  |  |
| 1348 | `nodi_lymphoidei_thoracis` | Grup | 5247 | Nodi lymphoidei thoracis | Thoracic lymph nodes |  | LA: Nodi lymphatici thoracis |  |
| 1349 | `nodi_lymphoidei_parietales_thoracis` | Grup | 5248 | Nodi lymphoidei parietales thoracis | Parietal thoracic lymph nodes |  |  |  |
| 1350 | `nodi_parasternales` | Lenf düğümü, çift | 5250 | Nodi parasternales | Parasternal nodes |  |  |  |
| 1351 | `nodi_intercostales` | Lenf düğümü, çift | 5251 | Nodi intercostales | Intercostal nodes |  |  |  |
| 1352 | `nodi_prevertebrales` | Lenf düğümü | 5252 | Nodi prevertebrales | Prevertebral nodes |  | LA: Nodi praevertebrales |  |
| 1353 | `nodi_phrenici_superiores` | Lenf düğümü | 5253 | Nodi phrenici superiores | Superior diaphragmatic nodes |  |  |  |
| 1354 | `nodi_lymphoidei_mediastinales` | Grup | 5254 | Nodi lymphoidei mediastinales | Mediastinal lymph nodes |  |  |  |
| 1355 | `nodi_brachiocephalici` | Lenf düğümü | 5255 | Nodi brachiocephalici | Brachiocephalic nodes |  |  |  |
| 1356 | `nodus_ligamenti_arteriosi` | Lenf düğümü | 5256 | Nodus ligamenti arteriosi | Node of ligamentum arteriosum |  |  |  |
| 1357 | `nodus_arcus_venae_azygae` | Lenf düğümü | 5257 | Nodus arcus venae azygae | Node of arch of azygos vein |  |  |  |
| 1358 | `nodi_prepericardiaci` | Lenf düğümü | 5258 | Nodi prepericardiaci | Prepericardial nodes |  | LA: Nodi praepericardiaci |  |
| 1359 | `nodi_pericardiaci_laterales` | Lenf düğümü | 5259 | Nodi pericardiaci laterales | Lateral pericardial nodes |  |  |  |
| 1360 | `nodi_paratracheales_thoracis` | Lenf düğümü | 5260 | Nodi paratracheales thoracis | Paratracheal thoracic nodes |  | EN: Paratracheal nodes of thorax |  |
| 1361 | `nodi_tracheobronchiales_superiores` | Lenf düğümü | 5262 | Nodi tracheobronchiales superiores | Superior tracheobronchial nodes |  |  |  |
| 1362 | `nodi_tracheobronchiales_inferiores` | Lenf düğümü | 5263 | Nodi tracheobronchiales inferiores | Inferior tracheobronchial nodes |  |  |  |
| 1363 | `nodi_juxtaoesophagei` | Lenf düğümü | 5264 | Nodi juxtaoesophagei | Juxtaesophageal nodes |  | EN: Juxta-oesophageal nodes |  |
| 1364 | `nodi_lymphoidei_pulmonales` | Grup | 5265 | Nodi lymphoidei pulmonales | Pulmonary lymph nodes |  |  |  |
| 1365 | `nodi_intrapulmonales` | Lenf düğümü | 5267 | Nodi intrapulmonales | Intrapulmonary nodes |  |  |  |
| 1366 | `nodi_lymphoidei_abdominis` | Grup | 5268 | Nodi lymphoidei abdominis | Abdominal lymph nodes |  | LA: Nodi lymphatici abdominis |  |
| 1367 | `nodi_lymphoidei_parietales_abdominis` | Grup | 5269 | Nodi lymphoidei parietales abdominis | Parietal abdominal lymph nodes |  | LA: Nodi lymphatici parietales abdominis |  |
| 1368 | `nodi_lumbales_sinistri` | Lenf düğümü | 5270 | Nodi lumbales sinistri | Left lumbar nodes |  |  |  |
| 1369 | `nodi_aortici_laterales` | Lenf düğümü | 5271 | Nodi aortici laterales | Lateral aortic nodes |  |  |  |
| 1370 | `nodi_preaortici` | Lenf düğümü | 5272 | Nodi preaortici | Preaortic nodes |  | LA: Nodi praeaortici · EN: Pre-aortic nodes |  |
| 1371 | `nodi_retroaortici` | Lenf düğümü | 5273 | Nodi retroaortici | Retroaortic nodes |  | LA: Nodi postaortici · EN: Retro-aortic nodes; Postaortic nodes |  |
| 1372 | `nodi_lumbales_dextri` | Lenf düğümü | 5275 | Nodi lumbales dextri | Right lumbar nodes |  |  |  |
| 1373 | `nodi_cavales_laterales` | Lenf düğümü | 5276 | Nodi cavales laterales | Lateral caval nodes |  |  |  |
| 1374 | `nodi_precavales` | Lenf düğümü | 5277 | Nodi precavales | Precaval nodes |  | LA: Nodi praecavales |  |
| 1375 | `nodi_retrocavales` | Lenf düğümü | 5278 | Nodi retrocavales | Retrocaval nodes |  | LA: Nodi postcavales · EN: Postcaval nodes |  |
| 1376 | `nodi_phrenici_inferiores` | Lenf düğümü | 5279 | Nodi phrenici inferiores | Inferior diaphragmatic nodes |  |  |  |
| 1377 | `nodi_epigastrici_inferiores` | Lenf düğümü, çift | 5280 | Nodi epigastrici inferiores | Inferior epigastric nodes |  |  |  |
| 1378 | `nodi_lymphoidei_viscerales_abdominis` | Grup | 5281 | Nodi lymphoidei viscerales abdominis | Visceral abdominal lymph nodes |  | LA: Nodi lymphatici viscerales abdominis |  |
| 1379 | `nodi_lumbales_intermedii` | Lenf düğümü | 5274 | Nodi lumbales intermedii | Intermediate lumbar nodes |  |  |  |
| 1380 | `nodi_coeliaci` | Lenf düğümü | 5282 | Nodi coeliaci | Celiac nodes |  | EN: Coeliac nodes |  |
| 1381 | `nodi_gastrici_dextri` | Lenf düğümü | 5283 | Nodi gastrici dextri | Right gastric nodes |  |  |  |
| 1382 | `nodi_gastroomentales_dextri` | Lenf düğümü | 5286 | Nodi gastroomentales dextri | Right gastroomental nodes |  | EN: Right gastro-omental nodes |  |
| 1383 | `nodi_pylorici` | Lenf düğümü | 5288 | Nodi pylorici | Pyloric nodes |  |  |  |
| 1384 | `nodus_suprapyloricus` | Lenf düğümü | 5289 | Nodus suprapyloricus | Suprapyloric node |  |  |  |
| 1385 | `nodi_subpylorici` | Lenf düğümü | 5290 | Nodi subpylorici | Subpyloric nodes |  |  |  |
| 1386 | `nodi_retropylorici` | Lenf düğümü | 5291 | Nodi retropylorici | Retropyloric nodes |  |  |  |
| 1387 | `nodi_pancreatici` | Lenf düğümü | 5292 | Nodi pancreatici | Pancreatic nodes |  |  |  |
| 1388 | `nodi_pancreatici_superiores` | Lenf düğümü | 5293 | Nodi pancreatici superiores | Superior pancreatic nodes |  |  |  |
| 1389 | `nodi_pancreatici_inferiores` | Lenf düğümü | 5294 | Nodi pancreatici inferiores | Inferior pancreatic nodes |  |  |  |
| 1390 | `nodi_splenici` | Lenf düğümü | 5295 | Nodi splenici | Splenic nodes |  | LA: Nodi lienales · EN: Pancreaticosplenic nodes |  |
| 1391 | `nodi_pancreaticoduodenales` | Lenf düğümü | 5296 | Nodi pancreaticoduodenales | Pancreaticoduodenal nodes |  |  |  |
| 1392 | `nodi_pancreaticoduodenales_superiores` | Lenf düğümü | 5297 | Nodi pancreaticoduodenales superiores | Superior pancreaticoduodenal nodes |  |  |  |
| 1393 | `nodi_hepatici` | Lenf düğümü | 5299 | Nodi hepatici | Hepatic nodes |  |  |  |
| 1394 | `nodus_cysticus` | Lenf düğümü | 5300 | Nodus cysticus | Cystic node |  |  |  |
| 1395 | `nodi_mesenterici_superiores` | Lenf düğümü | 5302 | Nodi mesenterici superiores | Superior mesenteric nodes |  |  |  |
| 1396 | `nodi_juxtaintestinales` | Lenf düğümü | 5303 | Nodi juxtaintestinales | Juxtaintestinal mesenteric nodes |  | EN: Juxta-intestinal mesenteric nodes |  |
| 1397 | `nodi_mesenterici_superiores_centrales` | Lenf düğümü | 5304 | Nodi mesenterici superiores centrales | Central superior mesenteric nodes |  |  |  |
| 1398 | `nodi_ileocolici` | Lenf düğümü | 5305 | Nodi ileocolici | Ileocolic nodes |  |  |  |
| 1399 | `nodi_precaecales` | Lenf düğümü | 5306 | Nodi precaecales | Prececal nodes |  | LA: Nodi praecaecales · EN: Precaecal nodes |  |
| 1400 | `nodi_retrocaecales` | Lenf düğümü | 5307 | Nodi retrocaecales | Retrocecal nodes |  | EN: Retrocaecal nodes |  |
| 1401 | `nodi_appendiculares` | Lenf düğümü | 5308 | Nodi appendiculares | Appendicular nodes |  |  |  |
| 1402 | `nodi_mesenterici_superiores_paracolici` | Lenf düğümü | 5309 | Nodi mesenterici superiores paracolici | Paracolic superior mesenteric nodes |  |  |  |
| 1403 | `nodi_colici_dextri` | Lenf düğümü | 5310 | Nodi colici dextri | Right colic nodes |  |  |  |
| 1404 | `nodi_colici_medii` | Lenf düğümü | 5311 | Nodi colici medii | Middle colic nodes |  |  |  |
| 1405 | `nodi_mesenterici_inferiores` | Lenf düğümü | 5312 | Nodi mesenterici inferiores | Inferior mesenteric nodes |  |  |  |
| 1406 | `nodi_colici_sinistri` | Lenf düğümü | 5314 | Nodi colici sinistri | Left colic nodes |  |  |  |
| 1407 | `nodi_sigmoidei` | Lenf düğümü | 5315 | Nodi sigmoidei | Sigmoid nodes |  |  |  |
| 1408 | `nodi_lymphoidei_pelvis` | Grup | 5317 | Nodi lymphoidei pelvis | Pelvic lymph nodes |  | LA: Nodi lymphatici pelvis |  |
| 1409 | `nodi_lymphoidei_parietales_pelvis` | Grup | 5318 | Nodi lymphoidei parietales pelvis | Parietal pelvic lymph nodes |  | LA: Nodi lymphatici parietales pelvis |  |
| 1410 | `nodi_iliaci_communes` | Lenf düğümü | 5319 | Nodi iliaci communes | Common iliac nodes |  |  |  |
| 1411 | `nodi_iliaci_communes_mediales` | Lenf düğümü | 5320 | Nodi iliaci communes mediales | Medial common iliac nodes |  |  |  |
| 1412 | `nodi_iliaci_communes_intermedii` | Lenf düğümü | 5321 | Nodi iliaci communes intermedii | Intermediate common iliac nodes |  |  |  |
| 1413 | `nodi_iliaci_communes_laterales` | Lenf düğümü | 5322 | Nodi iliaci communes laterales | Lateral common iliac nodes |  |  |  |
| 1414 | `nodi_subaortici` | Lenf düğümü | 5323 | Nodi subaortici | Subaortic nodes |  |  |  |
| 1415 | `nodi_iliaci_externi` | Lenf düğümü, çift | 5325 | Nodi iliaci externi | External iliac nodes |  |  |  |
| 1416 | `nodi_iliaci_externi_mediales` | Lenf düğümü, çift | 5326 | Nodi iliaci externi mediales | Medial external iliac nodes |  |  |  |
| 1417 | `nodi_iliaci_externi_intermedii` | Lenf düğümü, çift | 5327 | Nodi iliaci externi intermedii | Intermediate external iliac nodes |  |  |  |
| 1418 | `nodus_lacunaris_lateralis` | Lenf düğümü, çift | 5331 | Nodus lacunaris lateralis | Lateral lacunar node |  |  |  |
| 1419 | `nodi_obturatorii` | Lenf düğümü, çift | 5333 | Nodi obturatorii | Obturator nodes |  |  |  |
| 1420 | `nodi_iliaci_interni` | Lenf düğümü, çift | 5334 | Nodi iliaci interni | Internal iliac nodes |  |  |  |
| 1421 | `nodi_glutei` | Lenf düğümü, çift | 5335 | Nodi glutei | Gluteal nodes |  | LA: Nodi gluteales |  |
| 1422 | `nodi_glutei_superiores` | Lenf düğümü, çift | 5336 | Nodi glutei superiores | Superior gluteal nodes |  | LA: Nodi gluteales superiores |  |
| 1423 | `nodi_glutei_inferiores` | Lenf düğümü, çift | 5337 | Nodi glutei inferiores | Inferior gluteal nodes |  | LA: Nodi gluteales inferiores |  |
| 1424 | `nodi_sacrales_laterales` | Lenf düğümü, çift | 5338 | Nodi sacrales laterales | Lateral sacral nodes |  |  |  |
| 1425 | `nodi_lymphoidei_viscerales_pelvis` | Grup | 5339 | Nodi lymphoidei viscerales pelvis | Visceral pelvic lymph nodes |  | LA: Nodi lymphatici viscerales pelvis |  |
| 1426 | `nodi_paravesicales` | Lenf düğümü, çift | 5340 | Nodi paravesicales | Paravesical nodes |  |  |  |
| 1427 | `nodi_prevesicales` | Lenf düğümü | 5341 | Nodi prevesicales | Prevesical nodes |  | LA: Nodi praevesicales |  |
| 1428 | `nodi_postvesicales` | Lenf düğümü | 5342 | Nodi postvesicales | Postvesical nodes |  | LA: Nodi retrovesicales · EN: Retrovesical nodes |  |
| 1429 | `nodi_vesicales_laterales` | Lenf düğümü, çift | 5343 | Nodi vesicales laterales | Lateral vesical nodes |  |  |  |
| 1430 | `nodi_pararectales` | Lenf düğümü | 5346 | Nodi pararectales | Pararectal nodes |  | LA: Nodi anorectales medii · EN: Middle anorectal nodes |  |
| 1431 | `nodi_lymphoidei_membri_inferioris` | Grup | 5347 | Nodi lymphoidei membri inferioris | Lymph nodes of lower limb |  | LA: Nodi lymphatici membri inferioris |  |
| 1432 | `nodi_inguinales` | Lenf düğümü, çift | 5348 | Nodi inguinales | Inguinal nodes |  |  |  |
| 1433 | `nodi_inguinales_superficiales` | Lenf düğümü, çift | 5349 | Nodi inguinales superficiales | Superficial inguinal nodes |  |  |  |
| 1434 | `nodi_inguinales_superficiales_superomediales` | Lenf düğümü, çift | 5350 | Nodi inguinales superficiales superomediales | Superomedial superficial inguinal nodes |  |  |  |
| 1435 | `nodi_inguinales_superficiales_superolaterales` | Lenf düğümü, çift | 5351 | Nodi inguinales superficiales superolaterales | Superolateral superficial inguinal nodes |  |  |  |
| 1436 | `nodi_inguinales_superficiales_inferiores` | Lenf düğümü, çift | 5352 | Nodi inguinales superficiales inferiores | Inferior superficial inguinal nodes |  |  |  |
| 1437 | `nodi_inguinales_profundi` | Lenf düğümü, çift | 5353 | Nodi inguinales profundi | Deep inguinal nodes |  |  |  |
| 1438 | `nodus_inguinalis_profundus_proximalis` | Lenf düğümü, çift | 5354 | Nodus inguinalis profundus proximalis | Proximal deep inguinal node |  |  |  |
| 1439 | `nodus_inguinalis_profundus_intermedius` | Lenf düğümü, çift | 5355 | Nodus inguinalis profundus intermedius | Intermediate deep inguinal node |  |  |  |
| 1440 | `nodi_poplitei` | Lenf düğümü, çift | 5357 | Nodi poplitei | Popliteal nodes |  |  |  |
| 1441 | `nodi_poplitei_superficiales` | Lenf düğümü, çift | 5358 | Nodi poplitei superficiales | Superficial popliteal nodes |  |  |  |
| 1442 | `nodi_poplitei_profundi` | Lenf düğümü, çift | 5359 | Nodi poplitei profundi | Deep popliteal nodes |  |  |  |
| 1443 | `nodus_tibialis_anterior` | Lenf düğümü, çift | 5360 | Nodus tibialis anterior | Anterior tibial node |  |  |  |
| 1444 | `nodus_tibialis_posterior` | Lenf düğümü, çift | 5361 | Nodus tibialis posterior | Posterior tibial node |  |  |  |
| 1445 | `nodus_fibularis` | Lenf düğümü, çift | 5362 | Nodus fibularis | Fibular node |  | LA: Nodus peroneus · EN: Peroneal node |  |

## Sinir sistemi (Systema nervosum)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1446 | `systema_nervosum` | Grup | 5363 | Systema nervosum | Nervous system | Sinir sistemi |  | Türkçe onaylı |
| 1447 | `systema_nervosum_centrale` | Grup | 5364 | Systema nervosum centrale | Central nervous system | Merkezî sinir sistemi | LA: Pars centralis systematis nervosi · TR: Santral sinir sistemi | Türkçe onaylı |
| 1448 | `meninges` | Grup | 5369 | Meninges | Meninges | Beyin ve omurilik zarları | TR: Meninksler | Türkçe onaylı |
| 1449 | `dura` | Grup | 5370 | Dura | Dura | Sert zar | LA: Dura mater; Pachymeninx · EN: Dura mater; Pachymeninx | Türkçe onaylı |
| 1450 | `dura_cranialis` | Grup | 5371 | Dura cranialis | Cranial dura | Beynin sert zarı | LA: Dura mater cranialis · EN: Cranial dura mater | Türkçe onaylı |
| 1451 | `falx_cerebri` | Zar | 5374 | Falx cerebri | Falx cerebri |  | EN: Cerebral falx |  |
| 1452 | `tentorium_cerebelli` | Zar | 5375 | Tentorium cerebelli | Tentorium cerebelli |  | EN: Cerebellar tentorium |  |
| 1453 | `dura_spinalis` | Zar | 5382 | Dura spinalis | Spinal dura | Omuriliğin sert zarı | LA: Dura mater spinalis · EN: Spinal dura mater | Türkçe onaylı |
| 1454 | `leptomeninges` | Grup | 5385 | Leptomeninges | Leptomeninges | Leptomeninksler |  | Türkçe onaylı |
| 1455 | `pia` | Grup | 5405 | Pia | Pia | İnce zar | LA: Pia mater · EN: Pia mater | Türkçe onaylı |
| 1456 | `pia_cranialis` | Grup | 5406 | Pia cranialis | Cranial pia | Beynin ince zarı | LA: Pia mater cranialis · EN: Cranial pia mater | Türkçe onaylı |
| 1457 | `plexus_chorioideus` | Zar, çift | 5409 | Plexus chorioideus | Choroid plexus |  | LA: Plexus choroideus |  |
| 1458 | `encephalon` | Organ | 5415 | Encephalon | Brain | Beyin |  | Türkçe onaylı |
| 1459 | `cerebrum` | Organ bölümü | 5416 | Cerebrum | Cerebrum |  | LA: Prosencephalon · EN: Forebrain |  |
| 1460 | `telencephalon` | Organ bölümü | 5430 | Telencephalon | Telencephalon | Uç beyin | TR: Telensefalon | Türkçe onaylı |
| 1461 | `sulci_interlobares` | Grup | 5434 | Sulci interlobares | Interlobar sulci |  |  |  |
| 1462 | `sulcus_centralis` | Organ bölümü, çift | 5435 | Sulcus centralis | Central sulcus |  |  |  |
| 1463 | `sulcus_parietooccipitalis` | Organ bölümü, çift | 5437 | Sulcus parietooccipitalis | Parietooccipital sulcus |  | EN: Parieto-occipital sulcus |  |
| 1464 | `sulcus_subparietalis` | Organ bölümü, çift | 5441 | Sulcus subparietalis | Subparietal sulcus |  |  |  |
| 1465 | `sulcus_collateralis` | Organ bölümü, çift | 5442 | Sulcus collateralis | Collateral sulcus |  |  |  |
| 1466 | `sulcus_circularis_insulae` | Organ bölümü, çift | 5444 | Sulcus circularis insulae | Circular sulcus of insula |  |  |  |
| 1467 | `lobulus_parietalis_inferior` | Organ bölümü, çift | 5471 | Lobulus parietalis inferior | Inferior parietal lobule |  |  |  |
| 1468 | `ramus_posterior_sulci_lateralis` | Organ bölümü, çift | 5474 | Ramus posterior sulci lateralis | Posterior ramus of lateral sulcus |  |  |  |
| 1469 | `lobus_frontalis` | Organ bölümü, çift | 5445 | Lobus frontalis | Frontal lobe | Frontal lob |  | Türkçe onaylı |
| 1470 | `polus_frontalis` | Organ bölümü, çift | 5419 | Polus frontalis | Frontal pole |  |  |  |
| 1471 | `pars_orbitalis_gyri_frontalis_inferioris` | Organ bölümü, çift | 5448 | Pars orbitalis gyri frontalis inferioris | Orbital part of inferior frontal gyrus |  |  |  |
| 1472 | `ramus_anterior_sulci_lateralis` | Organ bölümü, çift | 5449 | Ramus anterior sulci lateralis | Anterior ramus of lateral sulcus |  |  |  |
| 1473 | `pars_triangularis_gyri_frontalis_inferioris` | Organ bölümü, çift | 5450 | Pars triangularis gyri frontalis inferioris | Triangular part of inferior frontal gyrus |  |  |  |
| 1474 | `ramus_ascendens_sulci_lateralis` | Organ bölümü, çift | 5451 | Ramus ascendens sulci lateralis | Ascending ramus of lateral sulcus |  |  |  |
| 1475 | `pars_opercularis_gyri_frontalis_inferioris` | Organ bölümü, çift | 5452 | Pars opercularis gyri frontalis inferioris | Opercular part of inferior frontal gyrus |  |  |  |
| 1476 | `sulcus_frontalis_inferior` | Organ bölümü, çift | 5453 | Sulcus frontalis inferior | Inferior frontal sulcus |  |  |  |
| 1477 | `gyrus_frontalis_medius` | Organ bölümü, çift | 5454 | Gyrus frontalis medius | Middle frontal gyrus |  |  |  |
| 1478 | `gyrus_frontalis_inferior` | Organ bölümü, çift | 5447 | Gyrus frontalis inferior | Inferior frontal gyrus |  |  |  |
| 1479 | `sulcus_frontalis_superior` | Organ bölümü, çift | 5455 | Sulcus frontalis superior | Superior frontal sulcus |  |  |  |
| 1480 | `gyrus_frontalis_superior` | Organ bölümü, çift | 5456 | Gyrus frontalis superior | Superior frontal gyrus |  |  |  |
| 1481 | `sulcus_precentralis` | Organ bölümü, çift | 5457 | Sulcus precentralis | Precentral sulcus |  | LA: Sulcus praecentralis |  |
| 1482 | `gyrus_precentralis` | Organ bölümü, çift | 5458 | Gyrus precentralis | Precentral gyrus |  | LA: Gyrus praecentralis |  |
| 1483 | `sulcus_paracentralis` | Organ bölümü, çift | 5460 | Sulcus paracentralis | Paracentral sulcus |  |  |  |
| 1484 | `gyrus_rectus` | Organ bölümü, çift | 5462 | Gyrus rectus | Straight gyrus |  |  |  |
| 1485 | `sulcus_olfactorius` | Organ bölümü, çift | 5463 | Sulcus olfactorius | Olfactory sulcus |  |  |  |
| 1486 | `gyri_orbitales` | Organ bölümü, çift | 5464 | Gyri orbitales | Orbital gyri |  |  |  |
| 1487 | `sulci_orbitales` | Organ bölümü, çift | 5465 | Sulci orbitales | Orbital sulci |  |  |  |
| 1488 | `lobulus_paracentralis` | Organ bölümü, çift | 5466 | Lobulus paracentralis | Paracentral lobule |  |  |  |
| 1489 | `lobus_parietalis` | Organ bölümü, çift | 5467 | Lobus parietalis | Parietal lobe | Parietal lob |  | Türkçe onaylı |
| 1490 | `gyrus_postcentralis` | Organ bölümü, çift | 5469 | Gyrus postcentralis | Postcentral gyrus |  |  |  |
| 1491 | `sulcus_postcentralis` | Organ bölümü, çift | 5470 | Sulcus postcentralis | Postcentral sulcus |  |  |  |
| 1492 | `gyrus_angularis` | Organ bölümü, çift | 5472 | Gyrus angularis | Angular gyrus |  |  |  |
| 1493 | `gyrus_supramarginalis` | Organ bölümü, çift | 5473 | Gyrus supramarginalis | Supramarginal gyrus |  |  |  |
| 1494 | `sulcus_intraparietalis` | Organ bölümü, çift | 5475 | Sulcus intraparietalis | Intraparietal sulcus |  |  |  |
| 1495 | `lobulus_parietalis_superior` | Organ bölümü, çift | 5476 | Lobulus parietalis superior | Superior parietal lobule |  |  |  |
| 1496 | `precuneus` | Organ bölümü, çift | 5479 | Precuneus | Precuneus |  | LA: Praecuneus |  |
| 1497 | `lobus_occipitalis` | Organ bölümü, çift | 5480 | Lobus occipitalis | Occipital lobe | Oksipital lob |  | Türkçe onaylı |
| 1498 | `polus_occipitalis` | Organ bölümü, çift | 5421 | Polus occipitalis | Occipital pole |  |  |  |
| 1499 | `gyri_occipitales_superiores` | Organ bölümü, çift | 5481 | Gyri occipitales superiores | Superior occipital gyri |  |  |  |
| 1500 | `gyri_occipitales_laterales` | Organ bölümü, çift | 5482 | Gyri occipitales laterales | Lateral occipital gyri |  |  |  |
| 1501 | `sulcus_lunatus` | Organ bölümü, çift | 5483 | Sulcus lunatus | Lunate sulcus |  |  |  |
| 1502 | `sulcus_occipitalis_transversus` | Organ bölümü, çift | 5484 | Sulcus occipitalis transversus | Transverse occipital sulcus |  |  |  |
| 1503 | `cuneus` | Organ bölümü, çift | 5485 | Cuneus | Cuneus |  |  |  |
| 1504 | `sulcus_calcarinus` | Organ bölümü, çift | 5486 | Sulcus calcarinus | Calcarine sulcus |  |  |  |
| 1505 | `gyrus_lingualis` | Organ bölümü, çift | 5487 | Gyrus lingualis | Lingual gyrus |  |  |  |
| 1506 | `lobus_temporalis` | Organ bölümü, çift | 5488 | Lobus temporalis | Temporal lobe | Temporal lob |  | Türkçe onaylı |
| 1507 | `polus_temporalis` | Organ bölümü, çift | 5420 | Polus temporalis | Temporal pole |  |  |  |
| 1508 | `gyrus_temporalis_superior` | Organ bölümü, çift | 5489 | Gyrus temporalis superior | Superior temporal gyrus |  |  |  |
| 1509 | `gyri_temporales_transversi` | Organ bölümü, çift | 5491 | Gyri temporales transversi | Transverse temporal gyri |  |  |  |
| 1510 | `planum_temporale` | Organ bölümü, çift | 5493 | Planum temporale | Temporal plane |  |  |  |
| 1511 | `sulcus_temporalis_superior` | Organ bölümü, çift | 5494 | Sulcus temporalis superior | Superior temporal sulcus |  |  |  |
| 1512 | `gyrus_temporalis_medius` | Organ bölümü, çift | 5495 | Gyrus temporalis medius | Middle temporal gyrus |  |  |  |
| 1513 | `sulcus_temporalis_inferior` | Organ bölümü, çift | 5496 | Sulcus temporalis inferior | Inferior temporal sulcus |  |  |  |
| 1514 | `gyrus_temporalis_inferior` | Organ bölümü, çift | 5497 | Gyrus temporalis inferior | Inferior temporal gyrus |  |  |  |
| 1515 | `sulcus_occipitotemporalis` | Organ bölümü, çift | 5498 | Sulcus occipitotemporalis | Occipitotemporal sulcus |  |  |  |
| 1516 | `gyrus_occipitotemporalis_lateralis` | Organ bölümü, çift | 5500 | Gyrus occipitotemporalis lateralis | Lateral occipitotemporal gyrus |  |  |  |
| 1517 | `gyrus_occipitotemporalis_medialis` | Organ bölümü, çift | 5501 | Gyrus occipitotemporalis medialis | Medial occipitotemporal gyrus |  |  |  |
| 1518 | `insula` | Organ bölümü, çift | 5502 | Insula | Insula |  | LA: Lobus insularis · EN: Insular lobe |  |
| 1519 | `lobus_limbicus` | Organ bölümü, çift | 5507 | Lobus limbicus | Limbic lobe | Limbik lob |  | Türkçe onaylı |
| 1520 | `ramus_marginalis_sulci_cinguli` | Organ bölümü, çift | 5478 | Ramus marginalis sulci cinguli | Marginal branch of cingulate sulcus |  | LA: Sulcus marginalis |  |
| 1521 | `gyrus_cinguli` | Organ bölümü, çift | 5513 | Gyrus cinguli | Cingulate gyrus |  |  |  |
| 1522 | `gyrus_parahippocampalis` | Organ bölümü, çift | 5515 | Gyrus parahippocampalis | Parahippocampal gyrus |  |  |  |
| 1523 | `hippocampus` | Organ bölümü, çift | 5518 | Hippocampus | Hippocampus |  | EN: Hippocampal formation |  |
| 1524 | `pars_basalis_telencephali` | Grup | 5536 | Pars basalis telencephali | Basal forebrain |  |  |  |
| 1525 | `nuclei_septales` | Organ bölümü | 5548 | Nuclei septales | Septal nuclei |  |  |  |
| 1526 | `corpus_amygdaloideum` | Organ bölümü, çift | 5549 | Corpus amygdaloideum | Amygdaloid body |  | LA: Amygdala · EN: Amygdaloid complex; Amygdala |  |
| 1527 | `corpus_striatum` | Grup | 5559 | Corpus striatum | Corpus striatum |  | LA: Nuclei basales telencephali · EN: Basal nuclei of telencephalon |  |
| 1528 | `striatum_dorsale` | Grup | 5560 | Striatum dorsale | Dorsal striatum |  |  |  |
| 1529 | `nucleus_caudatus` | Organ bölümü, çift | 5561 | Nucleus caudatus | Caudate nucleus |  |  |  |
| 1530 | `nucleus_accumbens` | Organ bölümü, çift | 5558 | Nucleus accumbens | Nucleus accumbens |  |  |  |
| 1531 | `putamen` | Organ bölümü, çift | 5566 | Putamen | Putamen |  |  |  |
| 1532 | `nucleus_lentiformis` | Organ bölümü, çift | 5567 | Nucleus lentiformis | Lentiform nucleus |  | EN: Lenticular nucleus |  |
| 1533 | `globus_pallidus` | Organ bölümü, çift | 5569 | Globus pallidus | Globus pallidus |  | LA: Pallidum dorsale · EN: Dorsal pallidum |  |
| 1534 | `substantia_alba_telencephali` | Organ bölümü, çift | 5573 | Substantia alba telencephali | White matter of telencephalon |  |  |  |
| 1535 | `stria_terminalis` | Organ bölümü, çift | 5592 | Stria terminalis | Stria terminalis |  |  |  |
| 1536 | `fibrae_commissurales_telencephali` | Grup | 5603 | Fibrae commissurales telencephali | Commissural fibers of telencephalon |  | EN: Commissural fibres of telencephalon |  |
| 1537 | `corpus_callosum` | Organ bölümü | 5604 | Corpus callosum | Corpus callosum |  |  |  |
| 1538 | `commissura_anterior` | Organ bölümü | 5613 | Commissura anterior | Anterior commissure |  |  |  |
| 1539 | `commissura_hippocampi` | Organ bölümü | 5616 | Commissura hippocampi | Hippocampal commissure |  | LA: Commissura fornicis · EN: Commissure of fornix |  |
| 1540 | `fibrae_projectionis_telencephali` | Grup | 5617 | Fibrae projectionis telencephali | Projection fibers of telencephalon |  | EN: Projection fibres of telencephalon |  |
| 1541 | `fornix` | Organ bölümü, çift | 5633 | Fornix | Fornix |  |  |  |
| 1542 | `ventriculus_lateralis` | Organ bölümü, çift | 5639 | Ventriculus lateralis | Lateral ventricle | Lateral ventrikül | TR: Yan ventrikül | Türkçe onaylı |
| 1543 | `parietes_ventriculi_lateralis` | Grup | 5646 | Parietes ventriculi lateralis | Walls of lateral ventricle |  |  |  |
| 1544 | `septum_pellucidum` | Organ bölümü | 5647 | Septum pellucidum | Septum pellucidum |  |  |  |
| 1545 | `diencephalon` | Organ bölümü | 5661 | Diencephalon | Diencephalon | Ara beyin | TR: Diensefalon | Türkçe onaylı |
| 1546 | `habenula` | Organ bölümü | 5662 | Habenula | Habenula |  |  |  |
| 1547 | `corpus_geniculatum_laterale` | Organ bölümü, çift | 5666 | Corpus geniculatum laterale | Lateral geniculate body |  |  |  |
| 1548 | `corpus_geniculatum_mediale` | Organ bölümü, çift | 5667 | Corpus geniculatum mediale | Medial geniculate body |  |  |  |
| 1549 | `chiasma_opticum` | Organ bölümü, çift | 5668 | Chiasma opticum | Optic chiasm | Optik kiazma | EN: Optic chiasma | Türkçe onaylı |
| 1550 | `tractus_opticus` | Organ bölümü, çift | 5669 | Tractus opticus | Optic tract |  |  |  |
| 1551 | `corpus_mamillare` | Organ bölümü, çift | 5674 | Corpus mamillare | Mammillary body |  | EN: Mamillary body |  |
| 1552 | `thalamus` | Organ bölümü, çift | 5678 | Thalamus | Thalamus | Talamus | LA: Thalamus dorsalis · EN: Dorsal thalamus | Türkçe onaylı |
| 1553 | `hypothalamus` | Organ bölümü | 5714 | Hypothalamus | Hypothalamus | Hipotalamus |  | Türkçe onaylı |
| 1554 | `substantia_alba_diencephali` | Grup | 5746 | Substantia alba diencephali | White matter of diencephalon |  |  |  |
| 1555 | `stria_medullaris_thalami` | Organ bölümü, çift | 5747 | Stria medullaris thalami | Stria medullaris thalami |  |  |  |
| 1556 | `commissura_posterior` | Organ bölümü | 5749 | Commissura posterior | Posterior commissure |  |  |  |
| 1557 | `ventriculus_tertius` | Organ bölümü | 5769 | Ventriculus tertius | Third ventricle | Üçüncü ventrikül |  | Türkçe onaylı |
| 1558 | `cerebellum` | Organ bölümü | 5788 | Cerebellum | Cerebellum | Beyincik |  | Türkçe onaylı |
| 1559 | `ala_lobuli_centralis` | Organ bölümü, çift | 5805 | Ala lobuli centralis | Wing of central lobule |  |  |  |
| 1560 | `lobulus_quadrangularis_anterior` | Organ bölümü, çift | 5808 | Lobulus quadrangularis anterior | Anterior quadrangular lobule |  |  |  |
| 1561 | `lobulus_quadrangularis_posterior` | Organ bölümü, çift | 5811 | Lobulus quadrangularis posterior | Posterior quadrangular lobule |  | LA: Lobulus VI hemisphaerii cerebelli; Lobulus simplex · EN: Lobule VI of cerebellar hemisphere; Simple lobule |  |
| 1562 | `lobulus_semilunaris_superior` | Organ bölümü, çift | 5813 | Lobulus semilunaris superior | Superior semilunar lobule |  | LA: Crus I lobuli ansiformis · EN: Crus I of ansiform lobule |  |
| 1563 | `lobulus_semilunaris_inferior` | Organ bölümü, çift | 5814 | Lobulus semilunaris inferior | Inferior semilunar lobule |  | LA: Crus II lobuli ansiformis · EN: Crus II of ansiform lobule |  |
| 1564 | `lobulus_gracilis` | Organ bölümü, çift | 5815 | Lobulus gracilis | Gracile lobule |  | LA: Lobulus VIIB hemisphaerii cerebelli; Lobulus paramedianus · EN: Lobule VIIB of cerebellar hemisphere; Paramedian lobule |  |
| 1565 | `lobulus_biventer` | Organ bölümü, çift | 5816 | Lobulus biventer | Biventral lobule |  | LA: Lobulus VIII hemisphaerii cerebelli · EN: Lobule VIII of cerebellar hemisphere |  |
| 1566 | `tonsilla_cerebelli` | Organ bölümü, çift | 5817 | Tonsilla cerebelli | Tonsil of cerebellum |  | LA: Lobulus IX hemisphaerii cerebelli · EN: Lobule IX of cerebellar hemisphere |  |
| 1567 | `flocculus` | Organ bölümü, çift | 5818 | Flocculus | Flocculus |  | LA: Lobulus X hemisphaerii cerebelli · EN: Lobule X of cerebellar hemisphere |  |
| 1568 | `lingula_cerebelli` | Organ bölümü | 5820 | Lingula cerebelli | Lingula of cerebellum |  | LA: Lobulus I vermis · EN: Lobule I of vermis |  |
| 1569 | `lobulus_centralis_vermis` | Organ bölümü | 5821 | Lobulus centralis vermis | Central lobule |  |  |  |
| 1570 | `culmen` | Organ bölümü | 5824 | Culmen | Culmen |  |  |  |
| 1571 | `declive` | Organ bölümü | 5827 | Declive | Declive |  | LA: Lobulus VI vermis · EN: Lobule VI of vermis |  |
| 1572 | `folium_vermis` | Organ bölümü | 5828 | Folium vermis | Folium of vermis |  | LA: Lobulus VIIA vermis · EN: Lobule VIIA of vermis |  |
| 1573 | `tuber_vermis` | Organ bölümü | 5829 | Tuber vermis | Tuber of vermis |  | LA: Lobulus VIIB vermis · EN: Lobule VIIB of vermis |  |
| 1574 | `pyramis_vermis` | Organ bölümü | 5830 | Pyramis vermis | Pyramis of vermis |  | LA: Lobulus VIII vermis · EN: Lobule VIII of vermis |  |
| 1575 | `uvula_vermis` | Organ bölümü | 5831 | Uvula vermis | Uvula of vermis |  | LA: Lobulus IX vermis · EN: Lobule IX of vermis |  |
| 1576 | `nodulus_vermis` | Organ bölümü | 5832 | Nodulus vermis | Nodule of vermis |  | LA: Lobulus X vermis · EN: Lobule X of vermis |  |
| 1577 | `pedunculus_flocculi` | Organ bölümü, çift | 5844 | Pedunculus flocculi | Peduncle of flocculus |  |  |  |
| 1578 | `pedunculus_cerebellaris_superior` | Organ bölümü, çift | 5846 | Pedunculus cerebellaris superior | Superior cerebellar peduncle |  |  |  |
| 1579 | `truncus_encephali` | Organ bölümü | 5856 | Truncus encephali | Brainstem | Beyin sapı | LA: Truncus encephalicus | Türkçe onaylı |
| 1580 | `mesencephalon` | Organ bölümü | 5874 | Mesencephalon | Midbrain | Orta beyin | TR: Mezensefalon | Türkçe onaylı |
| 1581 | `fossa_interpeduncularis` | Organ bölümü | 5875 | Fossa interpeduncularis | Interpeduncular fossa |  |  |  |
| 1582 | `pedunculus_cerebri` | Grup | 5878 | Pedunculus cerebri | Cerebral peduncle |  |  |  |
| 1583 | `basis_pedunculi` | Organ bölümü, çift | 5879 | Basis pedunculi | Base of peduncle |  | LA: Pars anterior pedunculi cerebri |  |
| 1584 | `tegmentum_mesencephali` | Grup | 5885 | Tegmentum mesencephali | Tegmentum of midbrain |  | LA: Pars posterior pedunculi cerebri · EN: Mesencephalic tegmentum |  |
| 1585 | `substantia_grisea_tegmenti_mesencephali` | Grup | 5886 | Substantia grisea tegmenti mesencephali | Gray matter of tegmentum of midbrain |  | EN: Grey matter of tegmentum of midbrain |  |
| 1586 | `nucleus_nervi_trochlearis` | Organ bölümü, çift | 5890 | Nucleus nervi trochlearis | Nucleus of trochlear nerve |  | EN: Trochlear nucleus |  |
| 1587 | `complexus_oculomotorius` | Grup | 5891 | Complexus oculomotorius | Oculomotor complex |  |  |  |
| 1588 | `nucleus_nervi_oculomotorius` | Organ bölümü, çift | 5892 | Nucleus nervi oculomotorius | Nucleus of oculomotor nerve |  | LA: Nucleus principalis nervi oculomotorius · EN: Oculomotor nucleus |  |
| 1589 | `nucleus_accessorius_nervi_oculomotorii` | Organ bölümü, çift | 5893 | Nucleus accessorius nervi oculomotorii | Accessory nucleus of oculomotor nerve |  | EN: Accessory oculomotor nucleus |  |
| 1590 | `nucleus_ruber` | Organ bölümü, çift | 5898 | Nucleus ruber | Red nucleus |  |  |  |
| 1591 | `structurae_centrales_mesencephali` | Grup | 5908 | Structurae centrales mesencephali | Central mesencephalic structures |  | EN: Central stuctures of midbrain |  |
| 1592 | `aquaeductus_mesencephali` | Organ bölümü | 5910 | Aquaeductus mesencephali | Aqueduct of midbrain |  | LA: Aqueductus mesencephali; Aquaeductus cerebri; Aqueductus cerebri · EN: Cerebral aqueduct |  |
| 1593 | `tectum_mesencephali` | Grup | 5911 | Tectum mesencephali | Tectum of midbrain |  | LA: Lamina tecti; Lamina quadrigemina · EN: Tectal plate; Quadrigeminal plate |  |
| 1594 | `colliculus_superior` | Organ bölümü, çift | 5912 | Colliculus superior | Superior colliculus |  |  |  |
| 1595 | `colliculus_inferior` | Organ bölümü, çift | 5916 | Colliculus inferior | Inferior colliculus |  |  |  |
| 1596 | `pons` | Organ bölümü | 5921 | Pons | Pons | Pons |  | Türkçe onaylı |
| 1597 | `tegmentum_pontis` | Grup | 5929 | Tegmentum pontis | Tegmentum of pons |  | LA: Pars dorsalis pontis · EN: Pontine tegmentum |  |
| 1598 | `substantia_grisea_tegmenti_pontis` | Grup | 5930 | Substantia grisea tegmenti pontis | Gray matter of pontine tegmentum |  | EN: Grey matter of pontine tegmentum |  |
| 1599 | `nuclei_vestibulares` | Organ bölümü, çift | 5933 | Nuclei vestibulares | Vestibular nuclei |  |  |  |
| 1600 | `nucleus_nervi_facialis` | Organ bölümü, çift | 5939 | Nucleus nervi facialis | Motor nucleus of facial nerve |  | EN: Nucleus of facial nerve; Facial nucleus |  |
| 1601 | `nucleus_nervi_abducentis` | Organ bölümü, çift | 5941 | Nucleus nervi abducentis | Nucleus of abducens nerve |  | EN: Abducens nucleus |  |
| 1602 | `nucleus_salivatorius_superior` | Organ bölümü, çift | 5942 | Nucleus salivatorius superior | Superior salivatory nucleus |  |  |  |
| 1603 | `ventriculus_quartus` | Organ bölümü | 5966 | Ventriculus quartus | Fourth ventricle | Dördüncü ventrikül |  | Türkçe onaylı |
| 1604 | `medulla_oblongata` | Organ bölümü | 5983 | Medulla oblongata | Medulla oblongata | Omurilik soğanı | LA: Myelencephalon; Bulbus · EN: Myelencephalon; Bulb | Türkçe onaylı |
| 1605 | `pyramis_medullae_oblongatae` | Organ bölümü, çift | 5985 | Pyramis medullae oblongatae | Pyramid of medulla oblongata |  | LA: Pyramis bulbi |  |
| 1606 | `oliva` | Organ bölümü, çift | 5988 | Oliva | Olive |  |  |  |
| 1607 | `nucleus_cochlearis_anterior` | Organ bölümü, çift | 6006 | Nucleus cochlearis anterior | Anterior cochlear nucleus |  | EN: Ventral cochlear nucleus |  |
| 1608 | `nucleus_cochlearis_posterior` | Organ bölümü, çift | 6007 | Nucleus cochlearis posterior | Posterior cochlear nucleus |  | EN: Dorsal cochlear nucleus |  |
| 1609 | `nucleus_nervi_hypoglossi` | Organ bölümü, çift | 6010 | Nucleus nervi hypoglossi | Nucleus of hypoglossal nerve |  | EN: Hypoglossal nucleus |  |
| 1610 | `nucleus_ambiguus` | Organ bölümü, çift | 6011 | Nucleus ambiguus | Nucleus ambiguus |  |  |  |
| 1611 | `nucleus_posterior_nervi_vagi` | Organ bölümü, çift | 6013 | Nucleus posterior nervi vagi | Posterior nucleus of vagus nerve |  | LA: Nucleus dorsalis nervi vagi; Nucleus vagalis dorsalis · EN: Dorsal nucleus of vagus nerve; Dorsal vagal nucleus |  |
| 1612 | `nucleus_salivatorius_inferior` | Organ bölümü, çift | 6014 | Nucleus salivatorius inferior | Inferior salivatory nucleus |  |  |  |
| 1613 | `medulla_spinalis` | Organ | 6049 | Medulla spinalis | Spinal cord | Omurilik |  | Türkçe onaylı |
| 1614 | `substantia_grisea_medullae_spinalis` | Grup | 6063 | Substantia grisea medullae spinalis | Gray matter of spinal cord |  | LA: Columnae griseae medullae spinalis · EN: Grey matter of spinal cord; Grey columns of spinal cord; Gray columns of spinal cord |  |
| 1615 | `cornu_posterius_medullae_spinalis` | Organ bölümü | 6064 | Cornu posterius medullae spinalis | Posterior horn of spinal cord |  | LA: Columna grisea posterior · EN: Dorsal horn of spinal cord |  |
| 1616 | `nucleus_proprius` | Organ bölümü | 6068 | Nucleus proprius | Nucleus proprius |  |  |  |
| 1617 | `processus_reticularis_spinalis` | Organ bölümü | 6071 | Processus reticularis spinalis | Spinal reticular process |  | LA: Formatio reticularis spinalis · EN: Spinal reticular formation |  |
| 1618 | `zona_intermedia_medullae_spinalis` | Grup | 6072 | Zona intermedia medullae spinalis | Intermediate zone of spinal cord |  | LA: Columna grisea intermedia |  |
| 1619 | `substantia_intermedia_lateralis` | Organ bölümü | 6075 | Substantia intermedia lateralis | Lateral intermediate substance |  |  |  |
| 1620 | `nucleus_intermediolateralis` | Organ bölümü | 6078 | Nucleus intermediolateralis | Intermediolateral nucleus |  |  |  |
| 1621 | `cornu_anterius_medullae_spinalis` | Organ bölümü | 6079 | Cornu anterius medullae spinalis | Anterior horn of spinal cord |  | LA: Columna grisea anterior · EN: Ventral horn of spinal cord |  |
| 1622 | `nucleus_nervi_accessorii` | Organ bölümü, çift | 6082 | Nucleus nervi accessorii | Nucleus of accessory nerve |  | EN: Accessory nucleus |  |
| 1623 | `substantia_alba_medullae_spinalis` | Organ bölümü | 6085 | Substantia alba medullae spinalis | White matter of spinal cord |  | EN: White columns of spinal cord |  |
| 1624 | `funiculus_posterior` | Grup | 6086 | Funiculus posterior | Posterior funiculus |  | EN: Dorsal funiculus |  |
| 1625 | `fasciculus_proprius_posterior` | Organ bölümü | 6087 | Fasciculus proprius posterior | Posterior fasciculus proprius |  | EN: Dorsal fasciculus proprius |  |
| 1626 | `fasciculus_gracilis` | Organ bölümü | 6088 | Fasciculus gracilis | Gracile fasciculus |  |  |  |
| 1627 | `fasciculus_cuneatus` | Organ bölümü | 6089 | Fasciculus cuneatus | Cuneate fasciculus |  |  |  |
| 1628 | `fasciculus_posterolateralis` | Organ bölümü | 6092 | Fasciculus posterolateralis | Posterolateral tract |  | LA: Tractus posterolateralis · EN: Dorsolateral tract |  |
| 1629 | `funiculus_lateralis` | Grup | 6093 | Funiculus lateralis | Lateral funiculus |  |  |  |
| 1630 | `fasciculus_proprius_lateralis` | Organ bölümü | 6094 | Fasciculus proprius lateralis | Lateral fasciculus proprius |  |  |  |
| 1631 | `tractus_corticospinalis_lateralis` | Organ bölümü | 6095 | Tractus corticospinalis lateralis | Lateral corticospinal tract |  |  |  |
| 1632 | `tractus_reticulospinalis_lateralis` | Organ bölümü | 6096 | Tractus reticulospinalis lateralis | Lateral reticulospinal tract |  | LA: Tractus bulboreticulospinalis · EN: Bulboreticulospinal tract; Medullary reticulospinal tract |  |
| 1633 | `tractus_rubrospinalis` | Organ bölümü | 6097 | Tractus rubrospinalis | Rubrospinal tract |  |  |  |
| 1634 | `tractus_spinocerebellaris_posterior` | Organ bölümü | 6099 | Tractus spinocerebellaris posterior | Posterior spinocerebellar tract |  | EN: Dorsal spinocerebellar tract |  |
| 1635 | `tractus_spinocerebellaris_anterior` | Organ bölümü | 6100 | Tractus spinocerebellaris anterior | Anterior spinocerebellar tract |  | EN: Ventral spinocerebellar tract |  |
| 1636 | `fasciculus_anterolateralis` | Grup | 6101 | Fasciculus anterolateralis | Anterolateral fasciculus |  | LA: Tractus anterolaterales · EN: Anterolateral tracts; Ventrolateral fasciculus; Ventrolateral tracts |  |
| 1637 | `tractus_spinothalamicus_anterior` | Organ bölümü | 6103 | Tractus spinothalamicus anterior | Anterior spinothalamic tract |  | EN: Ventral spinothalamic tract |  |
| 1638 | `tractus_spinothalamicus_lateralis` | Organ bölümü | 6104 | Tractus spinothalamicus lateralis | Lateral spinothalamic tract |  |  |  |
| 1639 | `tractus_spinotectalis` | Organ bölümü | 6107 | Tractus spinotectalis | Spinotectal tract |  |  |  |
| 1640 | `funiculus_anterior` | Grup | 6110 | Funiculus anterior | Anterior funiculus |  | EN: Ventral funiculus |  |
| 1641 | `fasciculus_proprius_anterior` | Organ bölümü | 6111 | Fasciculus proprius anterior | Anterior fasciculus proprius |  | EN: Ventral fasciculus proprius |  |
| 1642 | `tractus_corticospinalis_anterior` | Organ bölümü | 6112 | Tractus corticospinalis anterior | Anterior corticospinal tract |  |  |  |
| 1643 | `tractus_vestibulospinalis_lateralis` | Organ bölümü | 6113 | Tractus vestibulospinalis lateralis | Lateral vestibulospinal tract |  |  |  |
| 1644 | `tractus_vestibulospinalis_medialis` | Organ bölümü | 6114 | Tractus vestibulospinalis medialis | Medial vestibulospinal tract |  |  |  |
| 1645 | `tractus_reticulospinalis_medialis` | Organ bölümü | 6118 | Tractus reticulospinalis medialis | Medial reticulospinal tract |  | LA: Tractus pontoreticulospinalis · EN: Pontoreticulospinal tract |  |
| 1646 | `tractus_tectospinalis` | Organ bölümü | 6119 | Tractus tectospinalis | Tectospinal tract |  |  |  |
| 1647 | `structurae_centrales_medullae_spinalis` | Grup | 6120 | Structurae centrales medullae spinalis | Central structures of spinal cord |  |  |  |
| 1648 | `canalis_centralis` | Organ bölümü | 6127 | Canalis centralis | Central canal |  |  |  |
| 1649 | `radices_nervorum` | Grup | 6160 | Radices nervorum | Roots of nerves |  |  |  |
| 1650 | `cauda_equina` | Sinir | 6163 | Cauda equina | Cauda equina |  |  |  |
| 1651 | `ganglia` | Grup | 6164 | Ganglia | Ganglia |  |  |  |
| 1652 | `ganglion_spinale` | Sinir, çift | 6167 | Ganglion spinale | Spinal ganglion |  | LA: Ganglion sensorium nervi spinalis · EN: Sensory ganglion of spinal nerve; Dorsal root ganglion |  |
| 1653 | `nervi_craniales` | Grup | 6178 | Nervi craniales | Cranial nerves | Kafa çiftleri | TR: Kraniyal sinirler | Türkçe onaylı |
| 1654 | `nervus_olfactorius` | Sinir, çift | 6181 | Nervus olfactorius | Olfactory nerve | Koku siniri | LA: Nervus cranialis I · EN: Cranial nerve I · TR: Olfaktör sinir | Türkçe onaylı |
| 1655 | `nervus_opticus` | Sinir, çift | 6183 | Nervus opticus | Optic nerve | Görme siniri | LA: Nervus cranialis II · EN: Cranial nerve II · TR: Optik sinir | Türkçe onaylı |
| 1656 | `nervus_oculomotorius` | Sinir, çift | 6187 | Nervus oculomotorius | Oculomotor nerve |  | LA: Nervus cranialis III · EN: Cranial nerve III |  |
| 1657 | `nervus_trochlearis` | Sinir, çift | 6191 | Nervus trochlearis | Trochlear nerve |  | LA: Nervus cranialis IV · EN: Cranial nerve IV |  |
| 1658 | `nervus_trigeminus` | Sinir, çift | 6192 | Nervus trigeminus | Trigeminal nerve |  | LA: Nervus cranialis V · EN: Cranial nerve V |  |
| 1659 | `radix_sensoria_nervi_trigemini` | Sinir, çift | 6193 | Radix sensoria nervi trigemini | Sensory root of trigeminal nerve |  |  |  |
| 1660 | `radix_motoria_nervi_trigemini` | Sinir, çift | 6195 | Radix motoria nervi trigemini | Motor root of trigeminal nerve |  |  |  |
| 1661 | `nervus_ophthalmicus` | Sinir, çift | 6196 | Nervus ophthalmicus | Ophthalmic nerve |  | LA: Nervus cranialis V1 · EN: Cranial nerve V1; Ophthalmic division of trigeminal nerve |  |
| 1662 | `nervus_maxillaris` | Sinir, çift | 6216 | Nervus maxillaris | Maxillary nerve |  | LA: Nervus cranialis V2 · EN: Cranial nerve V2; Maxillary division of trigeminal nerve |  |
| 1663 | `ramus_meningeus_nervi_maxillaris` | Sinir, çift | 6217 | Ramus meningeus nervi maxillaris | Meningeal branch of maxillary nerve |  |  |  |
| 1664 | `nervus_mandibularis` | Sinir, çift | 6246 | Nervus mandibularis | Mandibular nerve |  | LA: Nervus cranialis V3 · EN: Cranial nerve V3; Mandibular division of trigeminal nerve |  |
| 1665 | `divisio_anterior_nervi_mandibularis` | Sinir, çift | 6249 | Divisio anterior nervi mandibularis | Anterior division of mandibular nerve |  |  |  |
| 1666 | `nervus_buccalis` | Sinir, çift | 6258 | Nervus buccalis | Buccal nerve |  |  |  |
| 1667 | `divisio_posterior_nervi_mandibularis` | Sinir, çift | 6260 | Divisio posterior nervi mandibularis | Posterior division of mandibular nerve |  |  |  |
| 1668 | `nervus_lingualis` | Sinir, çift | 6267 | Nervus lingualis | Lingual nerve |  |  |  |
| 1669 | `nervus_alveolaris_inferior` | Sinir, çift | 6274 | Nervus alveolaris inferior | Inferior alveolar nerve |  |  |  |
| 1670 | `nervus_mylohyoideus` | Sinir, çift | 6275 | Nervus mylohyoideus | Nerve to mylohyoid muscle |  |  |  |
| 1671 | `nervus_mentalis` | Sinir, çift | 6279 | Nervus mentalis | Mental nerve |  |  |  |
| 1672 | `nervus_abducens` | Sinir, çift | 6283 | Nervus abducens | Abducens nerve |  | LA: Nervus cranialis VI · EN: Cranial nerve VI; Abducent nerve |  |
| 1673 | `nervus_facialis` | Sinir, çift | 6284 | Nervus facialis | Facial nerve | Yüz siniri | LA: Nervus cranialis VII · EN: Cranial nerve VII · TR: Fasiyal sinir | Türkçe onaylı |
| 1674 | `chorda_tympani` | Sinir, çift | 6292 | Chorda tympani | Chorda tympani |  |  |  |
| 1675 | `nervus_vestibulocochlearis` | Sinir, çift | 6307 | Nervus vestibulocochlearis | Vestibulocochlear nerve |  | LA: Nervus cranialis VIII · EN: Cranial nerve VIII |  |
| 1676 | `nervus_vestibularis` | Sinir, çift | 6308 | Nervus vestibularis | Vestibular nerve |  |  |  |
| 1677 | `nervus_cochlearis` | Sinir, çift | 6318 | Nervus cochlearis | Cochlear nerve |  |  |  |
| 1678 | `nervus_glossopharyngeus` | Sinir, çift | 6320 | Nervus glossopharyngeus | Glossopharyngeal nerve |  | LA: Nervus cranialis IX · EN: Cranial nerve IX |  |
| 1679 | `nervus_vagus` | Sinir, çift | 6332 | Nervus vagus | Vagus nerve |  | LA: Nervus cranialis X · EN: Cranial nerve X |  |
| 1680 | `nervus_hypoglossus` | Sinir, çift | 6357 | Nervus hypoglossus | Hypoglossal nerve |  | LA: Nervus cranialis XII · EN: Cranial nerve XII |  |
| 1681 | `nervi_spinales` | Grup | 6362 | Nervi spinales | Spinal nerves | Omurilik sinirleri | TR: Spinal sinirler | Türkçe onaylı |
| 1682 | `radix_anterior_nervi_spinalis` | Sinir, çift | 6145 | Radix anterior nervi spinalis | Anterior root of spinal nerve |  | LA: Radix motoria nervi spinalis; Radix ventralis nervi spinalis · EN: Motor root of spinal nerve; Ventral root of spinal nerve |  |
| 1683 | `radix_posterior_nervi_spinalis` | Sinir, çift | 6146 | Radix posterior nervi spinalis | Posterior root of spinal nerve |  | LA: Radix sensoria nervi spinalis; Radix dorsalis nervi spinalis · EN: Sensory root of spinal nerve; Dorsal root of spinal nerve |  |
| 1684 | `nervi_cervicales` | Grup | 6363 | Nervi cervicales | Cervical nerves |  | LA: Nervi spinales C1-C8 · EN: Spinal nerves C1-C8 |  |
| 1685 | `nervus_accessorius` | Sinir, çift | 6352 | Nervus accessorius | Accessory nerve |  | LA: Nervus cranialis XI · EN: Cranial nerve XI |  |
| 1686 | `plexus_brachialis` | Sinir, çift | 6395 | Plexus brachialis | Brachial plexus |  |  |  |
| 1687 | `pars_supraclavicularis_plexus_brachialis` | Sinir, çift | 6396 | Pars supraclavicularis plexus brachialis | Supraclavicular part of brachial plexus |  |  |  |
| 1688 | `radices_plexus_brachialis` | Sinir, çift | 6397 | Radices plexus brachialis | Roots of brachial plexus |  |  |  |
| 1689 | `truncus_superior_plexus_brachialis` | Sinir, çift | 6398 | Truncus superior plexus brachialis | Superior trunk of brachial plexus |  | EN: Upper trunk |  |
| 1690 | `divisio_anterior_trunci_superioris_plexus_brachialis` | Sinir, çift | 6399 | Divisio anterior trunci superioris plexus brachialis | Anterior division of superior trunk of brachial plexus |  |  |  |
| 1691 | `divisio_posterior_trunci_superioris_plexus_brachialis` | Sinir, çift | 6400 | Divisio posterior trunci superioris plexus brachialis | Posterior division of superior trunk of brachial plexus |  |  |  |
| 1692 | `truncus_medius_plexus_brachialis` | Sinir, çift | 6401 | Truncus medius plexus brachialis | Middle trunk of brachial plexus |  |  |  |
| 1693 | `divisio_anterior_trunci_medii_plexus_brachialis` | Sinir, çift | 6402 | Divisio anterior trunci medii plexus brachialis | Anterior division of middle trunk of brachial plexus |  |  |  |
| 1694 | `divisio_posterior_trunci_medii_plexus_brachialis` | Sinir, çift | 6403 | Divisio posterior trunci medii plexus brachialis | Posterior division of middle trunk of brachial plexus |  |  |  |
| 1695 | `truncus_inferior_plexus_brachialis` | Sinir, çift | 6404 | Truncus inferior plexus brachialis | Inferior trunk of brachial plexus |  | EN: Lower trunk |  |
| 1696 | `divisio_anterior_trunci_inferioris_plexus_brachialis` | Sinir, çift | 6405 | Divisio anterior trunci inferioris plexus brachialis | Anterior division of inferior trunk of brachial plexus |  |  |  |
| 1697 | `divisio_posterior_trunci_inferioris_plexus_brachialis` | Sinir, çift | 6406 | Divisio posterior trunci inferioris plexus brachialis | Posterior division of inferior trunk of brachial plexus |  |  |  |
| 1698 | `rami_supraclaviculares_plexus_brachialis` | Grup | 6407 | Rami supraclaviculares plexus brachialis | Supraclavicular branches of brachial plexus |  |  |  |
| 1699 | `nervus_dorsalis_scapulae` | Sinir, çift | 6409 | Nervus dorsalis scapulae | Dorsal scapular nerve |  |  |  |
| 1700 | `nervus_thoracicus_longus` | Sinir, çift | 6410 | Nervus thoracicus longus | Long thoracic nerve |  |  |  |
| 1701 | `nervus_suprascapularis` | Sinir, çift | 6411 | Nervus suprascapularis | Suprascapular nerve |  |  |  |
| 1702 | `nervus_subclavius` | Sinir, çift | 6412 | Nervus subclavius | Subclavian nerve |  | EN: Nerve to subclavius muscle |  |
| 1703 | `pars_infraclavicularis_plexus_brachialis` | Sinir, çift | 6414 | Pars infraclavicularis plexus brachialis | Infraclavicular part of brachial plexus |  |  |  |
| 1704 | `fasciculus_posterior_plexus_brachialis` | Sinir, çift | 6416 | Fasciculus posterior plexus brachialis | Posterior cord of brachial plexus |  |  |  |
| 1705 | `rami_fasciculi_lateralis_plexus_brachialis` | Grup | 6418 | Rami fasciculi lateralis plexus brachialis | Branches of lateral cord of brachial plexus |  |  |  |
| 1706 | `nervus_pectoralis_lateralis` | Sinir, çift | 6419 | Nervus pectoralis lateralis | Lateral pectoral nerve |  |  |  |
| 1707 | `nervus_musculocutaneus` | Sinir, çift | 6421 | Nervus musculocutaneus | Musculocutaneous nerve |  |  |  |
| 1708 | `nervus_cutaneus_lateralis_antebrachii` | Sinir, çift | 6423 | Nervus cutaneus lateralis antebrachii | Lateral antebrachial cutaneous nerve |  | LA: Nervus cutaneus antebrachii lateralis · EN: Lateral cutaneous nerve of forearm |  |
| 1709 | `rami_fasciculi_posterioris_plexus_brachialis` | Grup | 6426 | Rami fasciculi posterioris plexus brachialis | Branches of posterior cord of brachial plexus |  |  |  |
| 1710 | `nervus_subscapularis_superior` | Sinir, çift | 6428 | Nervus subscapularis superior | Superior subscapular nerve |  |  |  |
| 1711 | `nervus_subscapularis_inferior` | Sinir, çift | 6429 | Nervus subscapularis inferior | Inferior subscapular nerve |  |  |  |
| 1712 | `nervus_thoracodorsalis` | Sinir, çift | 6430 | Nervus thoracodorsalis | Thoracodorsal nerve |  | LA: Nervus subscapularis medius · EN: Middle subscapular nerve |  |
| 1713 | `nervus_radialis` | Sinir, çift | 6431 | Nervus radialis | Radial nerve |  |  |  |
| 1714 | `nervus_cutaneus_lateralis_inferior_brachii` | Sinir, çift | 6433 | Nervus cutaneus lateralis inferior brachii | Inferior lateral brachial cutaneous nerve |  | LA: Nervus cutaneus brachii lateralis inferior · EN: Inferior lateral cutaneous nerve of arm |  |
| 1715 | `nervus_cutaneus_posterior_antebrachii` | Sinir, çift | 6434 | Nervus cutaneus posterior antebrachii | Posterior antebrachial cutaneous nerve |  | LA: Nervus cutaneus antebrachii posterior · EN: Posterior cutaneous nerve of forearm |  |
| 1716 | `rami_musculares_nervi_radialis` | Sinir, çift | 6435 | Rami musculares nervi radialis | Muscular branches of radial nerve |  |  |  |
| 1717 | `ramus_profundus_nervi_radialis` | Sinir, çift | 6436 | Ramus profundus nervi radialis | Deep branch of radial nerve |  |  |  |
| 1718 | `nervus_interosseus_posterior_antebrachii` | Sinir, çift | 6437 | Nervus interosseus posterior antebrachii | Posterior interosseous nerve of forearm |  | LA: Nervus interosseus posterior · EN: Posterior antebrachial interosseous nerve |  |
| 1719 | `ramus_superficialis_nervi_radialis` | Sinir, çift | 6438 | Ramus superficialis nervi radialis | Superficial branch of radial nerve |  |  |  |
| 1720 | `rami_digitales_dorsales_nervi_radialis` | Sinir, çift | 6439 | Rami digitales dorsales nervi radialis | Dorsal digital branches of radial nerve |  | LA: Nervi digitales dorsales radiales manus · EN: Radial dorsal digital nerves of hand |  |
| 1721 | `nervus_axillaris` | Sinir, çift | 6440 | Nervus axillaris | Axillary nerve |  |  |  |
| 1722 | `rami_musculares_nervi_axillaris` | Sinir, çift | 6441 | Rami musculares nervi axillaris | Muscular branches of axillary nerve |  |  |  |
| 1723 | `nervus_cutaneus_lateralis_superior_brachii` | Sinir, çift | 6442 | Nervus cutaneus lateralis superior brachii | Superior lateral brachial cutaneous nerve |  | LA: Nervus cutaneus brachii lateralis superior · EN: Superior lateral cutaneous nerve of arm |  |
| 1724 | `rami_fasciculi_medialis_plexus_brachialis` | Grup | 6443 | Rami fasciculi medialis plexus brachialis | Branches of medial cord of brachial plexus |  |  |  |
| 1725 | `nervus_pectoralis_medialis` | Sinir, çift | 6444 | Nervus pectoralis medialis | Medial pectoral nerve |  |  |  |
| 1726 | `nervus_cutaneus_medialis_brachii` | Sinir, çift | 6445 | Nervus cutaneus medialis brachii | Medial brachial cutaneous nerve |  | LA: Nervus cutaneus brachii medialis · EN: Medial cutaneous nerve of arm |  |
| 1727 | `nervus_cutaneus_medialis_antebrachii` | Sinir, çift | 6446 | Nervus cutaneus medialis antebrachii | Medial antebrachial cutaneous nerve |  | LA: Nervus cutaneus antebrachii medialis · EN: Medial cutaneous nerve of forearm |  |
| 1728 | `ramus_anterior_nervi_cutanei_medialis_antebrachii` | Sinir, çift | 6447 | Ramus anterior nervi cutanei medialis antebrachii | Anterior branch of medial antebrachial cutaneous nerve |  | EN: Anterior branch of medial cutaneous nerve of forearm |  |
| 1729 | `ramus_posterior_nervi_cutanei_medialis_antebrachii` | Sinir, çift | 6448 | Ramus posterior nervi cutanei medialis antebrachii | Posterior branch of medial antebrachial cutaneous nerve |  | EN: Posterior branch of medial cutaneous nerve of forearm |  |
| 1730 | `nervus_ulnaris` | Sinir, çift | 6449 | Nervus ulnaris | Ulnar nerve |  |  |  |
| 1731 | `rami_musculares_nervi_ulnaris` | Sinir, çift | 6450 | Rami musculares nervi ulnaris | Muscular branches of ulnar nerve |  |  |  |
| 1732 | `ramus_dorsalis_nervi_ulnaris` | Sinir, çift | 6451 | Ramus dorsalis nervi ulnaris | Dorsal branch of ulnar nerve |  |  |  |
| 1733 | `rami_digitales_dorsales_nervi_ulnaris` | Sinir, çift | 6452 | Rami digitales dorsales nervi ulnaris | Dorsal digital branches of ulnar nerve |  | LA: Nervi digitales dorsales ulnares manus · EN: Ulnar dorsal digital nerves of hand |  |
| 1734 | `ramus_palmaris_nervi_ulnaris` | Sinir, çift | 6453 | Ramus palmaris nervi ulnaris | Palmar branch of ulnar nerve |  | EN: Palmar cutaneous branch of ulnar nerve |  |
| 1735 | `ramus_superficialis_nervi_ulnaris` | Sinir, çift | 6454 | Ramus superficialis nervi ulnaris | Superficial branch of ulnar nerve |  |  |  |
| 1736 | `rami_digitales_palmares_communes_nervi_ulnaris` | Sinir, çift | 6455 | Rami digitales palmares communes nervi ulnaris | Common palmar digital branches of ulnar nerve |  | LA: Nervi digitales palmares mediales communes · EN: Common medial palmar digital nerves |  |
| 1737 | `rami_digitales_palmares_proprii_nervi_ulnaris` | Sinir, çift | 6456 | Rami digitales palmares proprii nervi ulnaris | Proper palmar digital branches of ulnar nerve |  | LA: Nervi digitales palmares mediales proprii · EN: Proper medial palmar digital nerves |  |
| 1738 | `ramus_profundus_nervi_ulnaris` | Sinir, çift | 6457 | Ramus profundus nervi ulnaris | Deep branch of ulnar nerve |  |  |  |
| 1739 | `nervus_medianus` | Sinir, çift | 6459 | Nervus medianus | Median nerve |  |  |  |
| 1740 | `nervus_interosseus_anterior_antebrachii` | Sinir, çift | 6460 | Nervus interosseus anterior antebrachii | Anterior interosseous nerve of forearm |  | LA: Nervus interosseus anterior · EN: Anterior antebrachial interosseous nerve |  |
| 1741 | `rami_musculares_nervi_mediani` | Sinir, çift | 6461 | Rami musculares nervi mediani | Muscular branches of median nerve |  |  |  |
| 1742 | `ramus_palmaris_nervi_mediani` | Sinir, çift | 6462 | Ramus palmaris nervi mediani | Palmar branch of median nerve |  |  |  |
| 1743 | `ramus_communicans_ulnaris_nervi_mediani` | Sinir, çift | 6463 | Ramus communicans ulnaris nervi mediani | Communicating branch of median nerve with ulnar nerve |  | LA: Ramus communicans nervi mediani cum nervo ulnari |  |
| 1744 | `rami_digitales_palmares_communes_nervi_mediani` | Sinir, çift | 6465 | Rami digitales palmares communes nervi mediani | Common palmar digital branches of median nerve |  | LA: Nervi digitales palmares laterales communes · EN: Common lateral palmar digital nerves |  |
| 1745 | `rami_digitales_palmares_proprii_nervi_mediani` | Sinir, çift | 6466 | Rami digitales palmares proprii nervi mediani | Proper palmar digital branches of median nerve |  | LA: Nervi digitales palmares laterales proprii · EN: Proper lateral palmar digital nerves |  |
| 1746 | `nervi_thoracici` | Grup | 6467 | Nervi thoracici | Thoracic nerves |  | LA: Nervi spinales T1-T12 · EN: Spinal nerves T1-T12 |  |
| 1747 | `nervi_intercostales` | Sinir, çift | 6471 | Nervi intercostales | Intercostal nerves |  |  |  |
| 1748 | `nervi_lumbales` | Grup | 6489 | Nervi lumbales | Lumbar nerves |  | LA: Nervi spinales L1-L5 · EN: Spinal nerves L1-L5 |  |
| 1749 | `rami_anteriores_nervorum_lumbalium` | Grup | 6495 | Rami anteriores nervorum lumbalium | Anterior rami of lumbar nerves |  | LA: Rami ventrales nervorum lumbalium · EN: Ventral rami of lumbar nerves |  |
| 1750 | `nervus_iliohypogastricus` | Sinir, çift | 6496 | Nervus iliohypogastricus | Iliohypogastric nerve |  |  |  |
| 1751 | `nervus_ilioinguinalis` | Sinir, çift | 6499 | Nervus ilioinguinalis | Ilioinguinal nerve |  | EN: Ilio-inguinal nerve |  |
| 1752 | `plexus_lumbosacralis` | Sinir, çift | 6516 | Plexus lumbosacralis | Lumbosacral plexus |  |  |  |
| 1753 | `plexus_lumbalis` | Sinir, çift | 6517 | Plexus lumbalis | Lumbar plexus |  |  |  |
| 1754 | `rami_partis_posterioris_plexus_lumbalis` | Grup | 6520 | Rami partis posterioris plexus lumbalis | Branches of posterior part of lumbar plexus |  |  |  |
| 1755 | `nervus_cutaneus_lateralis_femoris` | Sinir, çift | 6521 | Nervus cutaneus lateralis femoris | Lateral femoral cutaneous nerve |  | LA: Nervus cutaneus femoris lateralis · EN: Lateral cutaneous nerve of thigh |  |
| 1756 | `nervus_femoralis` | Sinir, çift | 6522 | Nervus femoralis | Femoral nerve |  |  |  |
| 1757 | `rami_cutanei_anteriores_nervi_femoralis` | Sinir, çift | 6524 | Rami cutanei anteriores nervi femoralis | Anterior cutaneous branches of femoral nerve |  | LA: Nervi cutanei anteriores femoris · EN: Anterior femoral cutaneous nerves; Anterior cutaneous nerves of thigh |  |
| 1758 | `nervus_saphenus` | Sinir, çift | 6525 | Nervus saphenus | Saphenous nerve |  |  |  |
| 1759 | `ramus_infrapatellaris_nervi_sapheni` | Sinir, çift | 6526 | Ramus infrapatellaris nervi sapheni | Infrapatellar branch of saphenous nerve |  |  |  |
| 1760 | `rami_cutanei_mediales_cruris_nervi_sapheni` | Sinir, çift | 6527 | Rami cutanei mediales cruris nervi sapheni | Medial crural cutaneous branches of saphenous nerve |  | LA: Nervi cutanei mediales cruris · EN: Medial cutaneous nerve of leg; Medial crural cutaneous nerve |  |
| 1761 | `rami_partis_anterioris_plexus_lumbalis` | Grup | 6528 | Rami partis anterioris plexus lumbalis | Branches of anterior part of lumbar plexus |  |  |  |
| 1762 | `nervus_genitofemoralis` | Sinir, çift | 6529 | Nervus genitofemoralis | Genitofemoral nerve |  |  |  |
| 1763 | `ramus_genitalis_nervi_genitofemoralis` | Sinir, çift | 6530 | Ramus genitalis nervi genitofemoralis | Genital branch of genitofemoral nerve |  |  |  |
| 1764 | `ramus_femoralis_nervi_genitofemoralis` | Sinir, çift | 6531 | Ramus femoralis nervi genitofemoralis | Femoral branch of genitofemoral nerve |  |  |  |
| 1765 | `nervus_obturatorius` | Sinir, çift | 6532 | Nervus obturatorius | Obturator nerve |  |  |  |
| 1766 | `ramus_anterior_nervi_obturatorii` | Sinir, çift | 6533 | Ramus anterior nervi obturatorii | Anterior branch of obturator nerve |  |  |  |
| 1767 | `ramus_posterior_nervi_obturatorii` | Sinir, çift | 6536 | Ramus posterior nervi obturatorii | Posterior branch of obturator nerve |  |  |  |
| 1768 | `plexus_sacralis` | Sinir, çift | 6539 | Plexus sacralis | Sacral plexus |  |  |  |
| 1769 | `nervus_gluteus_superior` | Sinir, çift | 6543 | Nervus gluteus superior | Superior gluteal nerve |  |  |  |
| 1770 | `nervus_musculi_piriformis` | Sinir, çift | 6545 | Nervus musculi piriformis | Nerve to piriformis muscle |  |  |  |
| 1771 | `radix_posterior_nervi_cutanei_posterioris_femoris` | Sinir, çift | 6547 | Radix posterior nervi cutanei posterioris femoris | Posterior root of posterior femoral cutaneous nerve |  | LA: Radix posterior nervi cutanei femoris posterioris |  |
| 1772 | `nervus_musculi_quadrati_femoris` | Sinir, çift | 6551 | Nervus musculi quadrati femoris | Nerve to quadratus femoris muscle |  |  |  |
| 1773 | `nervus_pudendalis` | Sinir, çift | 6554 | Nervus pudendalis | Pudendal nerve |  |  |  |
| 1774 | `radix_anterior_nervi_cutanei_posterioris_femoris` | Sinir, çift | 6564 | Radix anterior nervi cutanei posterioris femoris | Anterior root of posterior femoral cutaneous nerve |  | LA: Radix anterior nervi cutanei femoris posterioris |  |
| 1775 | `nervus_cutaneus_posterior_femoris` | Sinir, çift | 6566 | Nervus cutaneus posterior femoris | Posterior femoral cutaneous nerve |  | LA: Nervus cutaneus femoris posterior · EN: Posterior cutaneous nerve of thigh |  |
| 1776 | `nervus_ischiadicus` | Sinir, çift | 6569 | Nervus ischiadicus | Sciatic nerve | Siyatik sinir |  | Türkçe onaylı |
| 1777 | `nervus_fibularis_communis` | Sinir, çift | 6571 | Nervus fibularis communis | Common fibular nerve |  | LA: Nervus peroneus communis · EN: Common peroneal nerve |  |
| 1778 | `ramus_communicans_suralis_nervi_fibularis_communis` | Sinir, çift | 6573 | Ramus communicans suralis nervi fibularis communis | Sural communicating branch of common fibular nerve |  | EN: Sural communicating branch of common peroneal nerve |  |
| 1779 | `nervus_fibularis_superficialis` | Sinir, çift | 6574 | Nervus fibularis superficialis | Superficial fibular nerve |  | LA: Nervus peroneus superficialis · EN: Superficial peroneal nerve |  |
| 1780 | `nervus_cutaneus_medialis_dorsalis_pedis` | Sinir, çift | 6576 | Nervus cutaneus medialis dorsalis pedis | Medial dorsal cutaneous nerve of foot |  | LA: Nervus cutaneus dorsalis medialis · EN: Medial cutaneous nerve of dorsum of foot |  |
| 1781 | `nervus_cutaneus_intermedius_dorsalis_pedis` | Sinir, çift | 6577 | Nervus cutaneus intermedius dorsalis pedis | Intermediate dorsal cutaneous nerve of foot |  | LA: Nervus cutaneus dorsalis intermedius · EN: Intermediate cutaneous nerve of dorsum of foot |  |
| 1782 | `rami_digitales_dorsales_nervi_fibularis_superficialis` | Sinir, çift | 6578 | Rami digitales dorsales nervi fibularis superficialis | Dorsal digital branches of superficial fibular nerve |  | LA: Nervi digitales dorsales pedis · EN: Dorsal digital nerves of foot |  |
| 1783 | `nervus_fibularis_profundus` | Sinir, çift | 6579 | Nervus fibularis profundus | Deep fibular nerve |  | LA: Nervus peroneus profundus · EN: Deep peroneal nerve |  |
| 1784 | `rami_musculares_nervi_fibularis_profundi` | Sinir, çift | 6580 | Rami musculares nervi fibularis profundi | Muscular branches of deep fibular nerve |  | EN: Muscular branches of deep peroneal nerve |  |
| 1785 | `rami_digitales_dorsales_nervi_fibularis_profundi` | Sinir, çift | 6581 | Rami digitales dorsales nervi fibularis profundi | Dorsal digital branches of deep fibular nerve |  | LA: Nervi digitales dorsales pedis · EN: Dorsal digital nerves of foot |  |
| 1786 | `nervus_tibialis` | Sinir, çift | 6582 | Nervus tibialis | Tibial nerve |  |  |  |
| 1787 | `nervus_cutaneus_medialis_surae` | Sinir, çift | 6585 | Nervus cutaneus medialis surae | Medial sural cutaneous nerve |  | LA: Nervus cutaneus surae medialis · EN: Medial cutaneous nerve of calf |  |
| 1788 | `nervus_suralis` | Sinir, çift | 6586 | Nervus suralis | Sural nerve |  |  |  |
| 1789 | `nervus_plantaris_medialis` | Sinir, çift | 6590 | Nervus plantaris medialis | Medial plantar nerve |  |  |  |
| 1790 | `rami_digitales_plantares_communes_nervi_plantaris_medialis` | Sinir, çift | 6591 | Rami digitales plantares communes nervi plantaris medialis | Common plantar digital branches of medial plantar nerve |  | LA: Nervi digitales plantares mediales communes · EN: Common medial plantar digital nerves |  |
| 1791 | `rami_digitales_plantares_proprii_nervi_plantaris_medialis` | Sinir, çift | 6592 | Rami digitales plantares proprii nervi plantaris medialis | Proper plantar digital branches of medial plantar nerve |  | LA: Nervi digitales plantares mediales proprii · EN: Proper medial plantar digital nerves |  |
| 1792 | `nervus_plantaris_lateralis` | Sinir, çift | 6593 | Nervus plantaris lateralis | Lateral plantar nerve |  |  |  |
| 1793 | `rami_digitales_plantares_communes_nervi_plantaris_lateralis` | Sinir, çift | 6595 | Rami digitales plantares communes nervi plantaris lateralis | Common plantar digital branches of lateral plantar nerve |  | LA: Nervi digitales plantares laterales communes · EN: Common lateral plantar digital nerves |  |
| 1794 | `rami_digitales_plantares_proprii_nervi_plantaris_lateralis` | Sinir, çift | 6596 | Rami digitales plantares proprii nervi plantaris lateralis | Proper plantar digital branches of lateral plantar nerve |  | LA: Nervi digitales plantares laterales proprii · EN: Proper lateral plantar digital nerves |  |
| 1795 | `divisio_autonomica_systematis_nervosi_peripherici` | Grup | 6600 | Divisio autonomica systematis nervosi peripherici | Autonomic division of peripheral nervous system | Otonom sinir sistemi |  | Türkçe onaylı |
| 1796 | `pars_thoracolumbalis_divisionis_autonomicae` | Grup | 6601 | Pars thoracolumbalis divisionis autonomicae | Thoracolumbar part of autonomic division |  | LA: Pars sympathica divisionis autonomicae · EN: Sympathetic part of autonomic division |  |
| 1797 | `truncus_sympathicus` | Sinir, çift | 6602 | Truncus sympathicus | Sympathetic trunk |  |  |  |
| 1798 | `ganglia_trunci_sympathici` | Sinir, çift | 6606 | Ganglia trunci sympathici | Ganglia of sympathetic trunk |  |  |  |
| 1799 | `nervi_sympathici` | Sinir, çift | 6617 | Nervi sympathici | Sympathetic nerves |  |  |  |

## Solunum sistemi (Systema respiratorium)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1800 | `cartilagines_nasi` | Grup | 939 | Cartilagines nasi | Nasal cartilages | Burun kıkırdakları |  | Türkçe onaylı |
| 1801 | `cartilago_alaris_major` | Kıkırdak, çift | 940 | Cartilago alaris major | Major alar cartilage |  |  |  |
| 1802 | `cartilago_septi_nasi` | Kıkırdak | 946 | Cartilago septi nasi | Nasal septal cartilage |  | EN: Septal nasal cartilage |  |
| 1803 | `processus_lateralis_cartilaginis_septi_nasi` | Kıkırdak, çift | 947 | Processus lateralis cartilaginis septi nasi | Lateral process of nasal septal cartilage |  | EN: Lateral process of septal nasal cartilage |  |
| 1804 | `cartilagines_laryngis` | Grup | 964 | Cartilagines laryngis | Laryngeal cartilages | Gırtlak kıkırdakları |  | Türkçe onaylı |
| 1805 | `cartilago_thyreoidea` | Kıkırdak | 967 | Cartilago thyreoidea | Thyroid cartilage | Kalkan kıkırdak | LA: Cartilago thyroidea · TR: Tiroid kıkırdak | Türkçe onaylı |
| 1806 | `cartilago_cricoidea` | Kıkırdak | 978 | Cartilago cricoidea | Cricoid cartilage | Yüzük kıkırdak | TR: Krikoid kıkırdak | Türkçe onaylı |
| 1807 | `cartilago_arytenoidea` | Kıkırdak, çift | 983 | Cartilago arytenoidea | Arytenoid cartilage | Aritenoid kıkırdak |  | Türkçe onaylı |
| 1808 | `cartilago_corniculata` | Kıkırdak, çift | 997 | Cartilago corniculata | Corniculate cartilage |  |  |  |
| 1809 | `juncturae_laryngis` | Grup | 1649 | Juncturae laryngis | Laryngeal joints |  |  |  |
| 1810 | `juncturae_fibrosae_laryngis` | Grup | 1650 | Juncturae fibrosae laryngis | Fibrous joints of larynx |  |  |  |
| 1811 | `membrana_thyreohyoidea` | Zar | 1651 | Membrana thyreohyoidea | Thyrohyoid membrane |  | LA: Membrana thyrohyoidea |  |
| 1812 | `ligamentum_thyreohyoideum_medianum` | Bağ | 1652 | Ligamentum thyreohyoideum medianum | Median thyrohyoid ligament |  | LA: Ligamentum thyrohyoideum medianum |  |
| 1813 | `ligamentum_thyreohyoideum_laterale` | Bağ, çift | 1653 | Ligamentum thyreohyoideum laterale | Lateral thyrohyoid ligament |  | LA: Ligamentum thyrohyoideum laterale |  |
| 1814 | `membrana_fibroelastica_laryngis` | Zar, çift | 1657 | Membrana fibroelastica laryngis | Fibroelastic membrane of larynx |  | EN: Fibro-elastic membrane of larynx |  |
| 1815 | `membrana_quadrangularis` | Zar, çift | 1658 | Membrana quadrangularis | Quadrangular membrane |  |  |  |
| 1816 | `ligamentum_cricothyreoideum_medianum` | Bağ | 1662 | Ligamentum cricothyreoideum medianum | Median cricothyroid ligament |  | LA: Ligamentum cricothyroideum medianum |  |
| 1817 | `articulationes_laryngis` | Grup | 1664 | Articulationes laryngis | Synovial joints of larynx |  | LA: Juncturae synoviales laryngis |  |
| 1818 | `articulatio_cricoarytenoidea` | Eklem, çift | 1667 | Articulatio cricoarytenoidea | Cricoarytenoid joint |  | EN: Crico-arytenoid joint |  |
| 1819 | `ligamentum_cricopharyngeum` | Bağ, çift | 1669 | Ligamentum cricopharyngeum | Cricopharyngeal ligament |  |  |  |
| 1820 | `pleura` | Zar | 3322 | Pleura | Pleura | Plevra | TR: Akciğer zarı | Türkçe onaylı |
| 1821 | `systema_respiratorium` | Grup | 3133 | Systema respiratorium | Respiratory system | Solunum sistemi |  | Türkçe onaylı |
| 1822 | `nasus` | Organ | 3134 | Nasus | Nose | Burun |  | Türkçe onaylı |
| 1823 | `tunica_mucosa_nasi` | Organ bölümü | 3158 | Tunica mucosa nasi | Mucosa of nasal cavity | Burun mukozası | EN: Mucous membrane of nasal cavity; Nasal mucosa | Türkçe onaylı |
| 1824 | `sinus_maxillaris` | Organ bölümü, çift | 3177 | Sinus maxillaris | Maxillary sinus |  | LA: Sinus paranasalis maxillaris · EN: Maxillary paranasal sinus |  |
| 1825 | `larynx` | Organ | 3184 | Larynx | Larynx | Gırtlak | TR: Larinks | Türkçe onaylı |
| 1826 | `epiglottis` | Kıkırdak | 3190 | Epiglottis | Epiglottis | Epiglot | TR: Gırtlak kapağı | Türkçe onaylı |
| 1827 | `arbor_tracheobronchialis` | Grup | 3212 | Arbor tracheobronchialis | Tracheobronchial tree |  | LA: Arbor bronchialis · EN: Bronchial tree |  |
| 1828 | `trachea` | Hava yolu | 3213 | Trachea | Trachea | Soluk borusu | TR: Trakea | Türkçe onaylı |
| 1829 | `bronchi` | Grup | 3226 | Bronchi | Bronchi | Bronşlar |  | Türkçe onaylı |
| 1830 | `bronchus_principalis_dexter` | Hava yolu | 3237 | Bronchus principalis dexter | Right main bronchus | Sağ ana bronş |  | Türkçe onaylı |
| 1831 | `bronchus_lobaris_superior_dexter` | Hava yolu | 3238 | Bronchus lobaris superior dexter | Right superior lobar bronchus |  | LA: Bronchus eparterialis · EN: Eparterial bronchus |  |
| 1832 | `bronchus_segmentalis_apicalis_pulmonis_dextri` | Hava yolu | 3239 | Bronchus segmentalis apicalis pulmonis dextri | Apical segmental bronchus of right lung |  | LA: Bronchus I pulmonis dextri · EN: Bronchus 1 of right lung; B1 |  |
| 1833 | `bronchus_segmentalis_posterior_pulmonis_dextri` | Hava yolu | 3240 | Bronchus segmentalis posterior pulmonis dextri | Posterior segmental bronchus of right lung |  | LA: Bronchus II pulmonis dextri · EN: Bronchus 2 of right lung; B2 |  |
| 1834 | `bronchus_segmentalis_anterior_pulmonis_dextri` | Hava yolu | 3241 | Bronchus segmentalis anterior pulmonis dextri | Anterior segmental bronchus of right lung |  | LA: Bronchus III pulmonis dextri · EN: Bronchus 3 of right lung; B3 |  |
| 1835 | `bronchus_intermedius` | Hava yolu | 3242 | Bronchus intermedius | Intermediate bronchus |  | LA: Bronchus hyparterialis · EN: Hyparterial bronchus |  |
| 1836 | `bronchus_lobaris_medius` | Hava yolu | 3243 | Bronchus lobaris medius | Middle lobar bronchus |  | LA: Bronchus lobaris medius dexter · EN: Right middle lobar bronchus |  |
| 1837 | `bronchus_segmentalis_lateralis_pulmonis_dextri` | Hava yolu | 3244 | Bronchus segmentalis lateralis pulmonis dextri | Lateral segmental bronchus of right lung |  | LA: Bronchus IV pulmonis dextri · EN: Bronchus 4 of right lung; B4 |  |
| 1838 | `bronchus_segmentalis_medialis_pulmonis_dextri` | Hava yolu | 3245 | Bronchus segmentalis medialis pulmonis dextri | Medial segmental bronchus of right lung |  | LA: Bronchus V pulmonis dextri · EN: Bronchus 5 of right lung; B5 |  |
| 1839 | `bronchus_lobaris_inferior_dexter` | Hava yolu | 3246 | Bronchus lobaris inferior dexter | Right inferior lobar bronchus |  |  |  |
| 1840 | `bronchus_segmentalis_superior_pulmonis_dextri` | Hava yolu | 3247 | Bronchus segmentalis superior pulmonis dextri | Superior segmental bronchus of right lung |  | LA: Bronchus VI pulmonis dextri · EN: Bronchus 6 of right lung; B6 |  |
| 1841 | `bronchus_segmentalis_basalis_medialis_pulmonis_dextri` | Hava yolu | 3248 | Bronchus segmentalis basalis medialis pulmonis dextri | Medial basal segmental bronchus of right lung |  | LA: Bronchus VII pulmonis dextri; Bronchus cardiacus pulmonis dextri · EN: Bronchus 7 of right lung; B7 |  |
| 1842 | `bronchus_segmentalis_basalis_anterior_pulmonis_dextri` | Hava yolu | 3249 | Bronchus segmentalis basalis anterior pulmonis dextri | Anterior basal segmental bronchus of right lung |  | LA: Bronchus VIII pulmonis dextri · EN: Bronchus 8 of right lung; B8 |  |
| 1843 | `bronchus_segmentalis_basalis_lateralis_pulmonis_dextri` | Hava yolu | 3250 | Bronchus segmentalis basalis lateralis pulmonis dextri | Lateral basal segmental bronchus of right lung |  | LA: Bronchus IX pulmonis dextri · EN: Bronchus 9 of right lung; B9 |  |
| 1844 | `bronchus_segmentalis_basalis_posterior_pulmonis_dextri` | Hava yolu | 3251 | Bronchus segmentalis basalis posterior pulmonis dextri | Posterior basal segmental bronchus of right lung |  | LA: Bronchus X pulmonis dextri · EN: Bronchus 10 of right lung; B10 |  |
| 1845 | `bronchus_principalis_sinister` | Hava yolu | 3252 | Bronchus principalis sinister | Left main bronchus | Sol ana bronş |  | Türkçe onaylı |
| 1846 | `bronchus_lobaris_superior_sinister` | Hava yolu | 3253 | Bronchus lobaris superior sinister | Left superior lobar bronchus |  |  |  |
| 1847 | `bronchus_segmentalis_apicoposterior_pulmonis_sinistri` | Hava yolu | 3254 | Bronchus segmentalis apicoposterior pulmonis sinistri | Apicoposterior segmental bronchus of left lung |  | LA: Bronchus I+II pulmonis sinistri · EN: Bronchus 1+2; B1+2 |  |
| 1848 | `bronchus_segmentalis_anterior_pulmonis_sinistri` | Hava yolu | 3255 | Bronchus segmentalis anterior pulmonis sinistri | Anterior segmental bronchus of left lung |  | LA: Bronchus III pulmonis sinistri · EN: Bronchus 3 of left lung; B3 |  |
| 1849 | `bronchus_segmentalis_lingularis_superior_pulmonis_sinistri` | Hava yolu | 3256 | Bronchus segmentalis lingularis superior pulmonis sinistri | Superior lingular segmental bronchus of left lung |  | LA: Bronchus IV pulmonis sinistri · EN: Bronchus 4 of left lung; B4 |  |
| 1850 | `bronchus_segmentalis_lingularis_inferior_pulmonis_sinistri` | Hava yolu | 3257 | Bronchus segmentalis lingularis inferior pulmonis sinistri | Inferior lingular segmental bronchus of left lung |  | LA: Bronchus V pulmonis sinistri · EN: Bronchus 5 of left lung; B5 |  |
| 1851 | `bronchus_lobaris_inferior_sinister` | Hava yolu | 3258 | Bronchus lobaris inferior sinister | Left inferior lobar bronchus |  |  |  |
| 1852 | `bronchus_segmentalis_superior_pulmonis_sinistri` | Hava yolu | 3259 | Bronchus segmentalis superior pulmonis sinistri | Superior segmental bronchus of left lung |  | LA: Bronchus VI pulmonis sinistri · EN: Bronchus 6 of left lung; B6 |  |
| 1853 | `bronchus_segmentalis_basalis_medialis_pulmonis_sinistri` | Hava yolu | 3260 | Bronchus segmentalis basalis medialis pulmonis sinistri | Medial basal segmental bronchus of left lung |  | LA: Bronchus VII pulmonis sinistri; Bronchus cardiacus pulmonis sinistri · EN: Bronchus 7 of left lung; B7 |  |
| 1854 | `bronchus_segmentalis_basalis_anteromedialis_pulmonis_sinistri` | Hava yolu | 3261 | Bronchus segmentalis basalis anteromedialis pulmonis sinistri | Anteromedial basal segmental bronchus of left lung |  | LA: Bronchus VII+VIII pulmonis sinistri · EN: Bronchus 7+8; B7+8 |  |
| 1855 | `bronchus_segmentalis_basalis_anterior_pulmonis_sinistri` | Hava yolu | 3262 | Bronchus segmentalis basalis anterior pulmonis sinistri | Anterior basal segmental bronchus of left lung |  | LA: Bronchus VIII pulmonis sinistri · EN: Bronchus 8 of left lung; B8 |  |
| 1856 | `bronchus_segmentalis_basalis_lateralis_pulmonis_sinistri` | Hava yolu | 3263 | Bronchus segmentalis basalis lateralis pulmonis sinistri | Lateral basal segmental bronchus of left lung |  | LA: Bronchus IX pulmonis sinistri · EN: Bronchus 9 of left lung; B9 |  |
| 1857 | `bronchus_segmentalis_basalis_posterior_pulmonis_sinistri` | Hava yolu | 3264 | Bronchus segmentalis basalis posterior pulmonis sinistri | Posterior basal segmental bronchus of left lung |  | LA: Bronchus X pulmonis sinistri · EN: Bronchus 10 of left lung; B10 |  |
| 1858 | `pulmones` | Grup | 3265 | Pulmones | Lungs | Akciğerler |  | Türkçe onaylı |
| 1859 | `pulmo_dexter` | Organ | 3283 | Pulmo dexter | Right lung | Sağ akciğer |  | Türkçe onaylı |
| 1860 | `lobus_superior_pulmonis_dextri` | Organ bölümü | 3284 | Lobus superior pulmonis dextri | Superior lobe of right lung | Sağ akciğer üst lobu | EN: Upper lobe of right lung | Türkçe onaylı |
| 1861 | `lobus_medius_pulmonis_dextri` | Organ bölümü | 3289 | Lobus medius pulmonis dextri | Middle lobe of right lung | Sağ akciğer orta lobu |  | Türkçe onaylı |
| 1862 | `lobus_inferior_pulmonis_dextri` | Organ bölümü | 3293 | Lobus inferior pulmonis dextri | Inferior lobe of right lung | Sağ akciğer alt lobu | EN: Lower lobe of right lung | Türkçe onaylı |
| 1863 | `pulmo_sinister` | Organ | 3299 | Pulmo sinister | Left lung | Sol akciğer |  | Türkçe onaylı |
| 1864 | `lobus_superior_pulmonis_sinistri` | Organ bölümü | 3300 | Lobus superior pulmonis sinistri | Superior lobe of left lung | Sol akciğer üst lobu | EN: Upper lobe of left lung | Türkçe onaylı |
| 1865 | `lobus_inferior_pulmonis_sinistri` | Organ bölümü | 3308 | Lobus inferior pulmonis sinistri | Inferior lobe of left lung | Sol akciğer alt lobu | EN: Lower lobe of left lung | Türkçe onaylı |

## Sindirim sistemi (Systema digestorium)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1866 | `systema_digestorium` | Grup | 2773 | Systema digestorium | Digestive system | Sindirim sistemi | LA: Systema alimentarium · EN: Alimentary system | Türkçe onaylı |
| 1867 | `stoma` | Grup | 2774 | Stoma | Mouth | Ağız | LA: Ostium orale; Os | Türkçe onaylı |
| 1868 | `palatum_molle` | Organ | 2780 | Palatum molle | Soft palate | Yumuşak damak | LA: Velum palatinum | Türkçe onaylı |
| 1869 | `uvula_palatina` | Organ bölümü | 2781 | Uvula palatina | Uvula of palate | Küçük dil | TR: Uvula | Türkçe onaylı |
| 1870 | `gingiva` | Organ | 2790 | Gingiva | Gingiva | Diş eti | EN: Gum | Türkçe onaylı |
| 1871 | `glandulae_salivariae` | Grup | 2798 | Glandulae salivariae | Salivary glands | Tükürük bezleri | LA: Glandulae oris · EN: Glands of mouth | Türkçe onaylı |
| 1872 | `glandulae_salivariae_majores` | Grup | 2799 | Glandulae salivariae majores | Major salivary glands | Büyük tükürük bezleri |  | Türkçe onaylı |
| 1873 | `glandula_parotidea` | Bez, çift | 2800 | Glandula parotidea | Parotid gland | Kulak altı tükürük bezi | TR: Parotis bezi | Türkçe onaylı |
| 1874 | `ductus_parotideus` | Organ bölümü, çift | 2805 | Ductus parotideus | Parotid duct |  |  |  |
| 1875 | `glandula_parotidea_accessoria` | Bez, çift | 2806 | Glandula parotidea accessoria | Accessory parotid gland |  | EN: Socia parotidis |  |
| 1876 | `glandula_sublingualis` | Bez, çift | 2807 | Glandula sublingualis | Sublingual gland | Dil altı tükürük bezi | TR: Sublingual bez | Türkçe onaylı |
| 1877 | `glandula_submandibularis` | Bez, çift | 2810 | Glandula submandibularis | Submandibular gland | Çene altı tükürük bezi | TR: Submandibular bez | Türkçe onaylı |
| 1878 | `ductus_submandibularis` | Organ bölümü, çift | 2811 | Ductus submandibularis | Submandibular duct |  | EN: Submaxillary duct |  |
| 1879 | `lingua` | Organ | 2820 | Lingua | Tongue | Dil |  | Türkçe onaylı |
| 1880 | `pharynx` | Organ | 2855 | Pharynx | Pharynx | Yutak | TR: Farinks | Türkçe onaylı |
| 1881 | `pars_nasalis_pharyngis` | Organ bölümü | 2862 | Pars nasalis pharyngis | Nasopharynx | Nazofarinks | LA: Nasopharynx · TR: Geniz | Türkçe onaylı |
| 1882 | `pars_oralis_pharyngis` | Organ bölümü | 2875 | Pars oralis pharyngis | Oropharynx | Orofarinks | LA: Oropharynx | Türkçe onaylı |
| 1883 | `pars_laryngea_pharyngis` | Organ bölümü | 2879 | Pars laryngea pharyngis | Laryngopharynx | Laringofarinks | LA: Laryngopharynx · EN: Hypopharynx · TR: Hipofarinks | Türkçe onaylı |
| 1884 | `canalis_digestorius` | Grup | 2886 | Canalis digestorius | Digestive canal | Sindirim kanalı | LA: Canalis oesophagogastrointestinalis · EN: Alimentary canal | Türkçe onaylı |
| 1885 | `oesophagus` | Organ | 2887 | Oesophagus | Esophagus | Yemek borusu | EN: Oesophagus · TR: Özofagus | Türkçe onaylı |
| 1886 | `gaster` | Organ | 2901 | Gaster | Stomach | Mide |  | Türkçe onaylı |
| 1887 | `intestinum_tenue` | Organ | 2933 | Intestinum tenue | Small intestine | İnce bağırsak | EN: Small bowel | Türkçe onaylı |
| 1888 | `duodenum` | Organ bölümü | 2944 | Duodenum | Duodenum | Onikiparmak bağırsağı |  | Türkçe onaylı |
| 1889 | `jejunum` | Organ bölümü | 2958 | Jejunum | Jejunum |  |  |  |
| 1890 | `intestinum_crassum` | Organ | 2963 | Intestinum crassum | Large intestine | Kalın bağırsak | EN: Large bowel | Türkçe onaylı |
| 1891 | `colon` | Organ bölümü | 2981 | Colon | Colon | Kolon |  | Türkçe onaylı |
| 1892 | `appendix_vermiformis` | Organ bölümü | 2976 | Appendix vermiformis | Vermiform appendix | Apendiks | EN: Appendix · TR: Apandis | Türkçe onaylı |
| 1893 | `colon_ascendens` | Organ bölümü | 2982 | Colon ascendens | Ascending colon | Çıkan kolon |  | Türkçe onaylı |
| 1894 | `colon_transversum` | Organ bölümü | 2984 | Colon transversum | Transverse colon | Transvers kolon |  | Türkçe onaylı |
| 1895 | `colon_descendens` | Organ bölümü | 2986 | Colon descendens | Descending colon | İnen kolon |  | Türkçe onaylı |
| 1896 | `taeniae_coli` | Grup | 2993 | Taeniae coli | Teniae coli |  | EN: Taeniae coli |  |
| 1897 | `taenia_mesocolica` | Organ bölümü | 2994 | Taenia mesocolica | Mesocolic tenia |  | EN: Mesocolic taenia |  |
| 1898 | `taenia_omentalis` | Organ bölümü | 2995 | Taenia omentalis | Omental tenia |  | EN: Omental taenia |  |
| 1899 | `taenia_libera` | Organ bölümü | 2996 | Taenia libera | Free tenia |  | EN: Free taenia |  |
| 1900 | `rectum` | Organ bölümü | 2998 | Rectum | Rectum |  |  |  |
| 1901 | `hepar` | Organ | 3023 | Hepar | Liver | Karaciğer |  | Türkçe onaylı |
| 1902 | `segmentum_posterius_laterale_sinistrum_hepatis` | Organ bölümü | 3068 | Segmentum posterius laterale sinistrum hepatis | Left posterior lateral segment of liver |  | LA: Segmentum II hepatis · EN: Segment II of liver |  |
| 1903 | `segmentum_anterius_laterale_sinistrum_hepatis` | Organ bölümü | 3069 | Segmentum anterius laterale sinistrum hepatis | Left anterior lateral segment of liver |  | LA: Segmentum III hepatis · EN: Segment III of liver |  |
| 1904 | `segmentum_mediale_sinistrum_hepatis` | Organ bölümü | 3071 | Segmentum mediale sinistrum hepatis | Left medial segment of liver |  | LA: Segmentum IV hepatis · EN: Segment IV of liver |  |
| 1905 | `segmentum_posterius_hepatis` | Organ bölümü | 3073 | Segmentum posterius hepatis | Posterior segment of liver |  | LA: Segmentum I hepatis · EN: Segment I of liver |  |
| 1906 | `segmentum_anterius_mediale_dextrum_hepatis` | Organ bölümü | 3076 | Segmentum anterius mediale dextrum hepatis | Anterior medial segment of liver |  | LA: Segmentum V hepatis · EN: Segment V of liver |  |
| 1907 | `segmentum_posterius_mediale_dextrum_hepatis` | Organ bölümü | 3077 | Segmentum posterius mediale dextrum hepatis | Posterior medial segment of liver |  | LA: Segmentum VIII hepatis · EN: Segment VIII of liver |  |
| 1908 | `segmentum_anterius_laterale_dextrum_hepatis` | Organ bölümü | 3079 | Segmentum anterius laterale dextrum hepatis | Anterior lateral segment of liver |  | LA: Segmentum VI hepatis · EN: Segment VI of liver |  |
| 1909 | `segmentum_posterius_laterale_dextrum_hepatis` | Organ bölümü | 3080 | Segmentum posterius laterale dextrum hepatis | Posterior lateral segment of liver |  | LA: Segmentum VII hepatis · EN: Segment VII of liver |  |
| 1910 | `vesica_biliaris` | Organ | 3081 | Vesica biliaris | Gallbladder | Safra kesesi | LA: Vesica fellea | Türkçe onaylı |
| 1911 | `ductus_biliares_extrahepatici` | Grup | 3091 | Ductus biliares extrahepatici | Extrahepatic bile ducts |  |  |  |
| 1912 | `ductus_biliaris` | Organ | 3103 | Ductus biliaris | Bile duct | Koledok kanalı | LA: Ductus choledochus · EN: Common bile duct · TR: Ortak safra kanalı; Ana safra kanalı | Türkçe onaylı |
| 1913 | `pancreas` | Organ | 3114 | Pancreas | Pancreas | Pankreas |  | Türkçe onaylı |
| 1914 | `ductus_pancreaticus` | Organ bölümü | 3129 | Ductus pancreaticus | Pancreatic duct | Pankreas kanalı | TR: Wirsung kanalı | Türkçe onaylı |
| 1915 | `ductus_pancreaticus_accessorius` | Organ bölümü | 3131 | Ductus pancreaticus accessorius | Accessory pancreatic duct |  |  |  |

## Cavitas abdominopelvica

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1916 | `cavitas_abdominopelvica` | Grup | 3699 | Cavitas abdominopelvica | Abdominopelvic cavity |  |  |  |
| 1917 | `structurae_peritoneales` | Grup | 3739 | Structurae peritoneales | Peritoneal structures |  |  |  |
| 1918 | `mesocolon` | Zar | 3744 | Mesocolon | Mesocolon | Mezokolon |  | Türkçe onaylı |
| 1919 | `mesoappendix` | Zar | 3749 | Mesoappendix | Mesoappendix | Mezoapendiks | EN: Meso-appendix | Türkçe onaylı |
| 1920 | `omentum_minus` | Zar | 3750 | Omentum minus | Lesser omentum | Küçük omentum |  | Türkçe onaylı |
| 1921 | `omentum_majus` | Zar | 3757 | Omentum majus | Greater omentum | Büyük omentum |  | Türkçe onaylı |

## Üriner sistem (Systema urinarium)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1922 | `systema_urinarium` | Grup | 3357 | Systema urinarium | Urinary system | Üriner sistem | TR: Boşaltım sistemi | Türkçe onaylı |
| 1923 | `ren` | Organ, çift | 3358 | Ren | Kidney | Böbrek | LA: Nephros | Türkçe onaylı |
| 1924 | `pelvis_renalis` | Organ bölümü, çift | 3384 | Pelvis renalis | Renal pelvis |  |  |  |
| 1925 | `ureter` | Organ, çift | 3394 | Ureter | Ureter | Üreter |  | Türkçe onaylı |
| 1926 | `vesica_urinaria` | Organ | 3401 | Vesica urinaria | Urinary bladder | Mesane | TR: İdrar kesesi | Türkçe onaylı |
| 1927 | `urethra` | Organ | 3425 | Urethra | Urethra | Üretra |  | Türkçe onaylı |

## Systemata genitalia

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1928 | `systemata_genitalia` | Grup | 3467 | Systemata genitalia | Genital systems |  |  |  |
| 1929 | `systema_genitale_masculinum` | Grup | 3574 | Systema genitale masculinum | Male genital system | Erkek genital sistemi | TR: Erkek üreme sistemi | Türkçe onaylı |
| 1930 | `organa_genitalia_masculina_interna` | Grup | 3575 | Organa genitalia masculina interna | Male internal genitalia | Erkek iç genital organları | EN: Male internal genital organs | Türkçe onaylı |
| 1931 | `testis` | Organ, çift | 3576 | Testis | Testis | Testis | LA: Orchis | Türkçe onaylı |
| 1932 | `epididymis` | Organ, çift | 3603 | Epididymis | Epididymis | Epididim |  | Türkçe onaylı |
| 1933 | `ductus_deferens` | Organ, çift | 3621 | Ductus deferens | Ductus deferens |  | EN: Vas deferens |  |
| 1934 | `glandula_seminalis` | Bez, çift | 3631 | Glandula seminalis | Seminal gland |  | LA: Glandula vesiculosa; Vesicula seminalis · EN: Seminal vesicle |  |
| 1935 | `ductus_ejaculatorius` | Organ, çift | 3636 | Ductus ejaculatorius | Ejaculatory duct |  |  |  |
| 1936 | `prostata` | Bez | 3637 | Prostata | Prostate | Prostat | EN: Prostate gland | Türkçe onaylı |
| 1937 | `organa_genitalia_masculina_externa` | Grup | 3661 | Organa genitalia masculina externa | Male external genitalia | Erkek dış genital organları | EN: Male external genital organs | Türkçe onaylı |
| 1938 | `penis` | Organ | 3662 | Penis | Penis | Penis |  | Türkçe onaylı |
| 1939 | `glans_penis` | Organ bölümü | 3668 | Glans penis | Glans penis |  |  |  |
| 1940 | `corpus_cavernosum_penis` | Organ bölümü | 3678 | Corpus cavernosum penis | Corpus cavernosum of penis |  |  |  |
| 1941 | `corpus_spongiosum_penis` | Organ bölümü | 3681 | Corpus spongiosum penis | Corpus spongiosum of penis |  | EN: Corpus cavernosum urethrae |  |

## Endokrin bezler (Glandulae endocrinae)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1942 | `glandulae_endocrinae` | Grup | 3852 | Glandulae endocrinae | Endocrine glands | Endokrin bezler | TR: İç salgı bezleri | Türkçe onaylı |
| 1943 | `hypophysis` | Bez | 3853 | Hypophysis | Hypophysis | Hipofiz | TR: Hipofiz bezi | Türkçe onaylı |
| 1944 | `adenohypophysis` | Organ bölümü | 3855 | Adenohypophysis | Adenohypophysis | Adenohipofiz |  | Türkçe onaylı |
| 1945 | `neurohypophysis` | Organ bölümü | 3859 | Neurohypophysis | Neurohypophysis | Nörohipofiz |  | Türkçe onaylı |
| 1946 | `glandula_pinealis` | Bez | 3862 | Glandula pinealis | Pineal gland | Epifiz | LA: Corpus pineale · EN: Pineal body · TR: Pineal bez | Türkçe onaylı |
| 1947 | `glandula_thyreoidea` | Bez | 3863 | Glandula thyreoidea | Thyroid gland | Tiroid bezi | LA: Glandula thyroidea · TR: Kalkan bezi | Türkçe onaylı |
| 1948 | `glandulae_parathyreoideae` | Grup | 3870 | Glandulae parathyreoideae | Parathyroid glands | Paratiroid bezleri | LA: Glandulae parathyroideae | Türkçe onaylı |
| 1949 | `glandula_parathyreoidea_superior` | Bez, çift | 3871 | Glandula parathyreoidea superior | Superior parathyroid gland | Üst paratiroid bezi | LA: Glandula parathyroidea superior | Türkçe onaylı |
| 1950 | `glandula_parathyreoidea_inferior` | Bez, çift | 3872 | Glandula parathyreoidea inferior | Inferior parathyroid gland | Alt paratiroid bezi | LA: Glandula parathyroidea inferior | Türkçe onaylı |
| 1951 | `glandula_suprarenalis` | Bez, çift | 3874 | Glandula suprarenalis | Suprarenal gland | Böbrek üstü bezi | EN: Adrenal gland · TR: Adrenal bez | Türkçe onaylı |

## Göz (Oculus)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1952 | `oculus` | Organ, çift | 6734 | Oculus | Eye | Göz | LA: Organum visus | Türkçe onaylı |
| 1953 | `bulbus_oculi` | Organ bölümü, çift | 6735 | Bulbus oculi | Eyeball | Göz küresi | TR: Göz yuvarı | Türkçe onaylı |
| 1954 | `cornea` | Organ bölümü, çift | 6744 | Cornea | Cornea | Kornea | TR: Saydam tabaka | Türkçe onaylı |
| 1955 | `sclera` | Organ bölümü, çift | 6750 | Sclera | Sclera | Sklera | TR: Sert tabaka | Türkçe onaylı |
| 1956 | `iris` | Organ bölümü, çift | 6753 | Iris | Iris | İris |  | Türkçe onaylı |
| 1957 | `retina` | Organ bölümü, çift | 6776 | Retina | Retina | Retina | TR: Ağ tabaka | Türkçe onaylı |
| 1958 | `segmentum_anterius_bulbi_oculi` | Organ bölümü, çift | 6790 | Segmentum anterius bulbi oculi | Anterior segment of eyeball |  |  |  |
| 1959 | `camera_anterior_bulbi_oculi` | Organ bölümü, çift | 6792 | Camera anterior bulbi oculi | Anterior chamber of eyeball | Ön kamara | TR: Ön odacık | Türkçe onaylı |
| 1960 | `fibrae_zonulares` | Organ bölümü, çift | 6796 | Fibrae zonulares | Zonular fibers | Zonül lifleri | EN: Zonular fibres; Suspensory ligaments of lens | Türkçe onaylı |
| 1961 | `lens` | Organ bölümü, çift | 6798 | Lens | Lens | Lens | TR: Göz merceği | Türkçe onaylı |
| 1962 | `segmentum_posterius_bulbi_oculi` | Organ bölümü, çift | 6806 | Segmentum posterius bulbi oculi | Posterior segment of eyeball |  |  |  |
| 1963 | `corpus_vitreum` | Organ bölümü, çift | 6809 | Corpus vitreum | Vitreous body | Camsı cisim | TR: Vitreus | Türkçe onaylı |
| 1964 | `structurae_accessoriae_oculi` | Grup | 6815 | Structurae accessoriae oculi | Accessory visual structures |  |  |  |
| 1965 | `ligamentum_suspensorium_bulbi` | Bağ, çift | 6818 | Ligamentum suspensorium bulbi | Suspensory ligament of eyeball |  |  |  |
| 1966 | `apparatus_lacrimalis` | Grup | 6845 | Apparatus lacrimalis | Lacrimal apparatus | Gözyaşı aygıtı |  | Türkçe onaylı |
| 1967 | `glandula_lacrimalis` | Bez, çift | 6846 | Glandula lacrimalis | Lacrimal gland | Gözyaşı bezi |  | Türkçe onaylı |
| 1968 | `canaliculus_lacrimalis` | Organ bölümü, çift | 6855 | Canaliculus lacrimalis | Lacrimal canaliculus | Gözyaşı kanalcığı |  | Türkçe onaylı |
| 1969 | `ampulla_canaliculi_lacrimalis` | Organ bölümü, çift | 6856 | Ampulla canaliculi lacrimalis | Ampulla of lacrimal canaliculus |  |  |  |
| 1970 | `saccus_lacrimalis` | Organ bölümü, çift | 6857 | Saccus lacrimalis | Lacrimal sac | Gözyaşı kesesi |  | Türkçe onaylı |
| 1971 | `ductus_nasolacrimalis` | Organ bölümü, çift | 6859 | Ductus nasolacrimalis | Nasolacrimal duct | Nazolakrimal kanal |  | Türkçe onaylı |

## Kulak (Auris)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1972 | `auris` | Organ, çift | 6861 | Auris | Ear | Kulak | LA: Organum auditus | Türkçe onaylı |
| 1973 | `auris_externa` | Organ bölümü, çift | 6862 | Auris externa | External ear | Dış kulak |  | Türkçe onaylı |
| 1974 | `meatus_acusticus_externus` | Organ bölümü, çift | 6867 | Meatus acusticus externus | External acoustic meatus |  |  |  |
| 1975 | `membrana_tympanica` | Zar, çift | 6870 | Membrana tympanica | Tympanic membrane | Kulak zarı |  | Türkçe onaylı |
| 1976 | `auris_media` | Organ bölümü, çift | 6877 | Auris media | Middle ear | Orta kulak |  | Türkçe onaylı |
| 1977 | `tuba_auditiva` | Organ bölümü, çift | 6926 | Tuba auditiva | Auditory tube | Östaki borusu | LA: Tuba auditoria · EN: Pharyngotympanic tube · TR: İşitme borusu | Türkçe onaylı |

## Systema musculare

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1978 | `palmaris_brevis` | Kas, çift | 2520 | Musculus palmaris brevis | Palmaris brevis muscle |  |  |  |
| 1979 | `psoas_minor` | Kas, çift | 2596 | Psoas minor | Psoas minor |  | LA: Musculus minor psoae · EN: Psoas minor muscle |  |
| 1980 | `ligamentum_patellae` | Bağ, çift | 2622 | Ligamentum patellae | Patellar ligament |  | LA: Tendo patellae · EN: Patellar tendon; Infrapatellar portion of quadriceps tendon |  |
| 1981 | `articularis_genus` | Kas, çift | 2625 | Musculus articularis genus | Articularis genus muscle |  | EN: Articular muscle of knee |  |

## Sindirim sistemi (Systema digestorium)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1982 | `ileum` | Organ bölümü | 2959 | Ileum | Ileum |  |  |  |
| 1983 | `caecum` | Organ bölümü | 2970 | Caecum | Cecum |  | EN: Caecum |  |
| 1984 | `colon_sigmoideum` | Organ bölümü | 2987 | Colon sigmoideum | Sigmoid colon | Sigmoid kolon |  | Türkçe onaylı |

## Systemata genitalia

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1985 | `systema_genitale_femininum` | Grup | 3468 | Systema genitale femininum | Female genital system |  |  |  |
| 1986 | `organa_genitalia_feminina_interna` | Grup | 3469 | Organa genitalia feminina interna | Female internal genitalia |  | EN: Female internal genital organs |  |
| 1987 | `ovarium` | Organ, çift | 3470 | Ovarium | Ovary |  |  |  |
| 1988 | `tuba_uterina` | Organ, çift | 3486 | Tuba uterina | Uterine tube |  | LA: Salpinx |  |
| 1989 | `uterus` | Organ | 3500 | Uterus | Uterus |  |  |  |

## Sinir sistemi (Systema nervosum)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1990 | `arachnoidea` | Grup | 5386 | Arachnoidea | Arachnoid | Örümceksi zar | LA: Arachnoidea mater · EN: Arachnoid mater | Türkçe onaylı |
| 1991 | `arachnoidea_cranialis` | Zar | 5391 | Arachnoidea cranialis | Cranial arachnoid | Beynin örümceksi zarı | LA: Arachnoidea mater cranialis · EN: Cranial arachnoid mater | Türkçe onaylı |
| 1992 | `arachnoidea_spinalis` | Zar | 5403 | Arachnoidea spinalis | Spinal arachnoid | Omuriliğin örümceksi zarı | LA: Arachnoidea mater spinalis · EN: Spinal arachnoid mater | Türkçe onaylı |
| 1993 | `pia_spinalis` | Zar | 5410 | Pia spinalis | Spinal pia | Omuriliğin ince zarı | LA: Pia mater spinalis · EN: Spinal pia mater | Türkçe onaylı |

## Göz (Oculus)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1994 | `corpus_ciliare` | Organ bölümü, çift | 6765 | Corpus ciliare | Ciliary body |  |  |  |
| 1995 | `corona_ciliaris` | Organ bölümü, çift | 6766 | Corona ciliaris | Corona ciliaris |  | LA: Pars plicata corporis ciliaris · EN: Ciliary crown |  |

## Kulak (Auris)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1996 | `auris_interna` | Organ bölümü, çift | 6935 | Auris interna | Internal ear | İç kulak |  | Türkçe onaylı |
| 1997 | `labyrinthus_osseus` | Organ bölümü, çift | 6936 | Labyrinthus osseus | Bony labyrinth |  |  |  |
| 1998 | `vestibulum` | Organ bölümü, çift | 6942 | Vestibulum | Vestibule |  |  |  |
| 1999 | `cochlea` | Organ bölümü, çift | 6964 | Cochlea | Cochlea | Koklea | TR: Salyangoz | Türkçe onaylı |
| 2000 | `scala_vestibuli` | Organ bölümü, çift | 6968 | Scala vestibuli | Scala vestibuli |  |  |  |
| 2001 | `scala_tympani` | Organ bölümü, çift | 6970 | Scala tympani | Scala tympani |  |  |  |
| 2002 | `labyrinthus_membranaceus` | Organ bölümü, çift | 6995 | Labyrinthus membranaceus | Membranous labyrinth |  |  |  |
| 2003 | `labyrinthus_vestibularis` | Organ bölümü, çift | 6998 | Labyrinthus vestibularis | Vestibular labyrinth |  |  |  |
| 2004 | `utriculus` | Organ bölümü, çift | 6999 | Utriculus | Utricle |  |  |  |
| 2005 | `sacculus` | Organ bölümü, çift | 7001 | Sacculus | Saccule |  |  |  |
| 2006 | `ductus_semicirculares` | Organ bölümü, çift | 7009 | Ductus semicirculares | Semicircular ducts |  |  |  |
| 2007 | `ductus_semicircularis_anterior` | Organ bölümü, çift | 7010 | Ductus semicircularis anterior | Anterior semicircular duct |  |  |  |
| 2008 | `ampulla_membranacea_anterior` | Organ bölümü, çift | 7011 | Ampulla membranacea anterior | Anterior membranous ampulla |  |  |  |
| 2009 | `ductus_semicircularis_posterior` | Organ bölümü, çift | 7013 | Ductus semicircularis posterior | Posterior semicircular duct |  |  |  |
| 2010 | `ampulla_membranacea_posterior` | Organ bölümü, çift | 7014 | Ampulla membranacea posterior | Posterior membranous ampulla |  |  |  |
| 2011 | `crus_membranaceum_commune` | Organ bölümü, çift | 7016 | Crus membranaceum commune | Common membranous limb |  |  |  |
| 2012 | `ductus_semicircularis_lateralis` | Organ bölümü, çift | 7018 | Ductus semicircularis lateralis | Lateral semicircular duct |  |  |  |
| 2013 | `ampulla_membranacea_lateralis` | Organ bölümü, çift | 7019 | Ampulla membranacea lateralis | Lateral membranous ampulla |  |  |  |
| 2014 | `crus_membranaceum_simplex` | Organ bölümü, çift | 7021 | Crus membranaceum simplex | Simple membranous limb |  |  |  |
