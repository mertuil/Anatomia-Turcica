# Ad onay tablosu

Bu dosya `npm run ad-tablosu` ile `site/veri/yapilar.json` ve `site/veri/adlar.json` dosyalarından üretilir; elle düzenlenmez. Düzeltmeler veri dosyalarında yapılır, tablo yeniden üretilir.

**Durum:** 175 kayıt (147 yapı, 28 grup başlığı).

- Latince ve İngilizce ad: 87 kayıt FIPAT'ın TA2 belgesiyle denetlendi, 0 kayıt denetlenmedi, 88 kayıt kalıpla kuruldu.
- Türkçe ad: 0 onaylı, 175 taslak.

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
| `dens` | Dişler | Dens incisivus medialis superior; Dens premolaris primus inferior | Ad, TA2'nin diş türü terimine (906 Dens incisivus, 907 Dens caninus, 909 Dens premolaris, 910 Dens molaris) dişin sırası ve çenesi eklenerek kuruldu. | 14 | onaylı |
| `vertebra-cervicalis` | Boyun omurları | Vertebra cervicalis III (C3) | Ad, TA2'deki 1055 Vertebra cervicalis VI (eş anlamlısı Vertebra C6) örneğine göre kuruldu. | 3 | onaylı |
| `vertebra-thoracica` | Göğüs omurları | Vertebra thoracica II (T2) | Ad, TA2'deki 1063 Vertebra thoracica prima (eş anlamlısı Vertebra thoracica I; İngilizce First thoracic vertebra, Vertebra T1) örneğine göre kuruldu. | 11 | onaylı |
| `vertebra-lumbalis` | Bel omurları | Vertebra lumbalis I (L1) | Ad, TA2'deki 1067 Vertebrae lumbales (eş anlamlıları Vertebrae lumbales I-V, Vertebrae L1-L5) ile 1063 Vertebra thoracica prima örneğine göre kuruldu. | 5 | onaylı |
| `costa` | Kaburgalar | Costa III | Ad, TA2'deki 1107 Costa prima (eş anlamlısı Costa I; İngilizce First rib, Rib 1) örneğine göre kuruldu. | 10 | onaylı |
| `cartilago-costalis` | Kaburga kıkırdakları | Cartilago costalis I | Ad, TA2'nin 1140 Cartilago costalis terimine kaburganın sırası eklenerek kuruldu (sıra yazımı 1107 Costa prima satırındaki Costa I örneğine göre). | 10 | onaylı |
| `os-metacarpi` | El tarak kemikleri | Os primum metacarpi | Ad, TA2'deki 1269 Os tertium metacarpi (eş anlamlısı Os III metacarpi; İngilizce Third metacarpal bone, Metacarpal 3) örneğine göre kuruldu. | 4 | onaylı |
| `phalanx-manus` | El parmak kemikleri | Phalanx proximalis pollicis; Phalanx media digiti III manus | Ad, TA2'nin 1277 Phalanx proximalis manus, 1278 Phalanx media manus ve 1279 Phalanx distalis manus terimlerine parmağın adı ya da sırası eklenerek kuruldu. | 14 | onaylı |
| `os-metatarsi` | Ayak tarak kemikleri | Os secundum metatarsi | Ad, TA2'deki 1500 Os primum metatarsi (eş anlamlısı Os I metatarsi; İngilizce First metatarsal bone) örneğine göre kuruldu. | 3 | onaylı |
| `phalanx-pedis` | Ayak parmak kemikleri | Phalanx proximalis hallucis; Phalanx distalis digiti V pedis | Ad, TA2'nin 1510 Phalanx proximalis pedis, 1511 Phalanx media pedis ve 1512 Phalanx distalis pedis terimlerine parmağın adı ya da sırası eklenerek kuruldu. | 14 | onaylı |

## Kafatası (Cranium)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 1 | `cranium` | Grup | 406 | Cranium | Cranium | Kafatası | EN: Skull |  |
| 2 | `os_frontale` | Kemik | 520 | Os frontale | Frontal bone | Alın kemiği |  |  |
| 3 | `os_parietale` | Kemik, çift | 504 | Os parietale | Parietal bone | Yan kafa kemiği |  |  |
| 4 | `os_occipitale` | Kemik | 552 | Os occipitale | Occipital bone | Artkafa kemiği |  |  |
| 5 | `os_temporale` | Kemik, çift | 641 | Os temporale | Temporal bone | Şakak kemiği |  |  |
| 6 | `os_sphenoideum` | Kemik | 584 | Os sphenoideum | Sphenoid bone | Sfenoid kemik | LA: Os sphenoidale · EN: Sphenoid; Sphenoidal bone |  |
| 7 | `os_ethmoideum` | Kemik | 721 | Os ethmoideum | Ethmoid bone | Etmoid kemik | LA: Os ethmoidale · EN: Ethmoid; Ethmoidal bone · TR: Kalbur kemiği |  |
| 8 | `concha_nasalis_inferior` | Kemik, çift | 740 | Concha nasalis inferior | Inferior nasal concha bone | Alt burun konkası | EN: Inferior nasal turbinate |  |
| 9 | `os_lacrimale` | Kemik, çift | 744 | Os lacrimale | Lacrimal bone | Gözyaşı kemiği |  |  |
| 10 | `os_nasale` | Kemik, çift | 748 | Os nasale | Nasal bone | Burun kemiği |  |  |
| 11 | `vomer` | Kemik | 751 | Vomer | Vomer | Saban kemiği |  |  |
| 12 | `maxilla` | Kemik, çift | 756 | Maxilla | Maxilla | Üst çene kemiği | EN: Upper jaw · TR: Maksilla | TA2 satırında olmayan eş anlamlı: Upper jaw |
| 13 | `os_palatinum` | Kemik, çift | 798 | Os palatinum | Palatine bone | Damak kemiği |  |  |
| 14 | `os_zygomaticum` | Kemik, çift | 818 | Os zygomaticum | Zygomatic bone | Elmacık kemiği | EN: Zygoma; Malar bone; Cheekbone | TA2 satırında olmayan eş anlamlı: Cheekbone |
| 15 | `mandibula` | Kemik | 835 | Mandibula | Mandible | Alt çene kemiği | EN: Lower jaw | TA2 satırında olmayan eş anlamlı: Lower jaw |

## Dil kemiği (Os hyoideum)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 16 | `os_hyoideum` | Kemik | 876 | Os hyoideum | Hyoid bone | Dil kemiği |  |  |

## Kulak kemikçikleri (Ossicula auditus)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 17 | `ossicula_auditus` | Grup | 880 | Ossicula auditus | Auditory ossicles | Kulak kemikçikleri | LA: Ossicula auditoria; Ossicula auditiva |  |
| 18 | `malleus` | Kemik, çift | 881 | Malleus | Malleus | Çekiç kemiği |  |  |
| 19 | `incus` | Kemik, çift | 888 | Incus | Incus | Örs kemiği |  |  |
| 20 | `stapes` | Kemik, çift | 895 | Stapes | Stapes | Üzengi kemiği |  |  |

## Dişler (Dentes)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 21 | `dentes` | Grup | 901 | Dentes | Teeth | Dişler |  |  |
| 22 | `dens_incisivus_medialis_superior` | Diş, çift |  | Dens incisivus medialis superior | Upper central incisor | Üst orta kesici diş |  | kalıp: dens (en yakın terim: TA2 906 Dens incisivus) |
| 23 | `dens_incisivus_lateralis_superior` | Diş, çift |  | Dens incisivus lateralis superior | Upper lateral incisor | Üst yan kesici diş |  | kalıp: dens (en yakın terim: TA2 906 Dens incisivus) |
| 24 | `dens_caninus_superior` | Diş, çift |  | Dens caninus superior | Upper canine | Üst köpek dişi |  | kalıp: dens (en yakın terim: TA2 907 Dens caninus) |
| 25 | `dens_premolaris_primus_superior` | Diş, çift |  | Dens premolaris primus superior | Upper first premolar | Üst birinci küçük azı dişi |  | kalıp: dens (en yakın terim: TA2 909 Dens premolaris) |
| 26 | `dens_premolaris_secundus_superior` | Diş, çift |  | Dens premolaris secundus superior | Upper second premolar | Üst ikinci küçük azı dişi |  | kalıp: dens (en yakın terim: TA2 909 Dens premolaris) |
| 27 | `dens_molaris_primus_superior` | Diş, çift |  | Dens molaris primus superior | Upper first molar | Üst birinci büyük azı dişi |  | kalıp: dens (en yakın terim: TA2 910 Dens molaris) |
| 28 | `dens_molaris_secundus_superior` | Diş, çift |  | Dens molaris secundus superior | Upper second molar | Üst ikinci büyük azı dişi |  | kalıp: dens (en yakın terim: TA2 910 Dens molaris) |
| 29 | `dens_incisivus_medialis_inferior` | Diş, çift |  | Dens incisivus medialis inferior | Lower central incisor | Alt orta kesici diş |  | kalıp: dens (en yakın terim: TA2 906 Dens incisivus) |
| 30 | `dens_incisivus_lateralis_inferior` | Diş, çift |  | Dens incisivus lateralis inferior | Lower lateral incisor | Alt yan kesici diş |  | kalıp: dens (en yakın terim: TA2 906 Dens incisivus) |
| 31 | `dens_caninus_inferior` | Diş, çift |  | Dens caninus inferior | Lower canine | Alt köpek dişi |  | kalıp: dens (en yakın terim: TA2 907 Dens caninus) |
| 32 | `dens_premolaris_primus_inferior` | Diş, çift |  | Dens premolaris primus inferior | Lower first premolar | Alt birinci küçük azı dişi |  | kalıp: dens (en yakın terim: TA2 909 Dens premolaris) |
| 33 | `dens_premolaris_secundus_inferior` | Diş, çift |  | Dens premolaris secundus inferior | Lower second premolar | Alt ikinci küçük azı dişi |  | kalıp: dens (en yakın terim: TA2 909 Dens premolaris) |
| 34 | `dens_molaris_primus_inferior` | Diş, çift |  | Dens molaris primus inferior | Lower first molar | Alt birinci büyük azı dişi |  | kalıp: dens (en yakın terim: TA2 910 Dens molaris) |
| 35 | `dens_molaris_secundus_inferior` | Diş, çift |  | Dens molaris secundus inferior | Lower second molar | Alt ikinci büyük azı dişi |  | kalıp: dens (en yakın terim: TA2 910 Dens molaris) |

## Omurga (Columna vertebralis)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 36 | `columna_vertebralis` | Grup | 1001 | Columna vertebralis | Vertebral column | Omurga |  |  |
| 37 | `vertebrae_cervicales` | Grup | 1031 | Vertebrae cervicales | Cervical vertebrae | Boyun omurları | LA: Vertebrae cervicales I-VII; Vertebrae C1-C7 · EN: Vertebrae C1-C7 |  |
| 38 | `vertebrae_thoracicae` | Grup | 1058 | Vertebrae thoracicae | Thoracic vertebrae | Göğüs omurları | LA: Vertebrae thoracicae I-XII; Vertebrae T1-T12 · EN: Vertebrae T1-T12 |  |
| 39 | `vertebrae_lumbales` | Grup | 1067 | Vertebrae lumbales | Lumbar vertebrae | Bel omurları | LA: Vertebrae lumbales I-V; Vertebrae L1-L5 · EN: Vertebrae L1-L5 |  |
| 40 | `atlas` | Kemik | 1038 | Atlas | Atlas | Atlas | C1 · LA: Vertebra cervicalis I; Vertebra C1 · EN: Vertebra C1 · TR: 1. boyun omuru |  |
| 41 | `axis` | Kemik | 1050 | Axis | Axis | Aksis | C2 · LA: Vertebra cervicalis II; Vertebra C2 · EN: Vertebra C2 · TR: 2. boyun omuru |  |
| 42 | `vertebra_c3` | Kemik |  | Vertebra cervicalis III | Third cervical vertebra | 3. boyun omuru | C3 · LA: Vertebra C3 · EN: Vertebra C3 | kalıp: vertebra-cervicalis (en yakın terim: TA2 1032 Vertebra cervicalis) |
| 43 | `vertebra_c4` | Kemik |  | Vertebra cervicalis IV | Fourth cervical vertebra | 4. boyun omuru | C4 · LA: Vertebra C4 · EN: Vertebra C4 | kalıp: vertebra-cervicalis (en yakın terim: TA2 1032 Vertebra cervicalis) |
| 44 | `vertebra_c5` | Kemik |  | Vertebra cervicalis V | Fifth cervical vertebra | 5. boyun omuru | C5 · LA: Vertebra C5 · EN: Vertebra C5 | kalıp: vertebra-cervicalis (en yakın terim: TA2 1032 Vertebra cervicalis) |
| 45 | `vertebra_c6` | Kemik | 1055 | Vertebra cervicalis VI | Vertebra C6 | 6. boyun omuru | C6 · LA: Vertebra C6 |  |
| 46 | `vertebra_c7` | Kemik | 1057 | Vertebra prominens | Vertebra prominens | 7. boyun omuru | C7 · LA: Vertebra cervicalis VII; Vertebra C7 · EN: Vertebra C7 |  |
| 47 | `vertebra_t1` | Kemik | 1063 | Vertebra thoracica prima | First thoracic vertebra | 1. göğüs omuru | T1 · LA: Vertebra thoracica I · EN: Vertebra T1 · TR: 1. sırt omuru |  |
| 48 | `vertebra_t2` | Kemik |  | Vertebra thoracica II | Second thoracic vertebra | 2. göğüs omuru | T2 · LA: Vertebra T2 · EN: Vertebra T2 · TR: 2. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica) |
| 49 | `vertebra_t3` | Kemik |  | Vertebra thoracica III | Third thoracic vertebra | 3. göğüs omuru | T3 · LA: Vertebra T3 · EN: Vertebra T3 · TR: 3. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica) |
| 50 | `vertebra_t4` | Kemik |  | Vertebra thoracica IV | Fourth thoracic vertebra | 4. göğüs omuru | T4 · LA: Vertebra T4 · EN: Vertebra T4 · TR: 4. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica) |
| 51 | `vertebra_t5` | Kemik |  | Vertebra thoracica V | Fifth thoracic vertebra | 5. göğüs omuru | T5 · LA: Vertebra T5 · EN: Vertebra T5 · TR: 5. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica) |
| 52 | `vertebra_t6` | Kemik |  | Vertebra thoracica VI | Sixth thoracic vertebra | 6. göğüs omuru | T6 · LA: Vertebra T6 · EN: Vertebra T6 · TR: 6. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica) |
| 53 | `vertebra_t7` | Kemik |  | Vertebra thoracica VII | Seventh thoracic vertebra | 7. göğüs omuru | T7 · LA: Vertebra T7 · EN: Vertebra T7 · TR: 7. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica) |
| 54 | `vertebra_t8` | Kemik |  | Vertebra thoracica VIII | Eighth thoracic vertebra | 8. göğüs omuru | T8 · LA: Vertebra T8 · EN: Vertebra T8 · TR: 8. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica) |
| 55 | `vertebra_t9` | Kemik |  | Vertebra thoracica IX | Ninth thoracic vertebra | 9. göğüs omuru | T9 · LA: Vertebra T9 · EN: Vertebra T9 · TR: 9. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica) |
| 56 | `vertebra_t10` | Kemik |  | Vertebra thoracica X | Tenth thoracic vertebra | 10. göğüs omuru | T10 · LA: Vertebra T10 · EN: Vertebra T10 · TR: 10. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica) |
| 57 | `vertebra_t11` | Kemik |  | Vertebra thoracica XI | Eleventh thoracic vertebra | 11. göğüs omuru | T11 · LA: Vertebra T11 · EN: Vertebra T11 · TR: 11. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica) |
| 58 | `vertebra_t12` | Kemik |  | Vertebra thoracica XII | Twelfth thoracic vertebra | 12. göğüs omuru | T12 · LA: Vertebra T12 · EN: Vertebra T12 · TR: 12. sırt omuru | kalıp: vertebra-thoracica (en yakın terim: TA2 1059 Vertebra thoracica) |
| 59 | `vertebra_l1` | Kemik |  | Vertebra lumbalis I | First lumbar vertebra | 1. bel omuru | L1 · LA: Vertebra L1 · EN: Vertebra L1 | kalıp: vertebra-lumbalis (en yakın terim: TA2 1068 Vertebra lumbalis) |
| 60 | `vertebra_l2` | Kemik |  | Vertebra lumbalis II | Second lumbar vertebra | 2. bel omuru | L2 · LA: Vertebra L2 · EN: Vertebra L2 | kalıp: vertebra-lumbalis (en yakın terim: TA2 1068 Vertebra lumbalis) |
| 61 | `vertebra_l3` | Kemik |  | Vertebra lumbalis III | Third lumbar vertebra | 3. bel omuru | L3 · LA: Vertebra L3 · EN: Vertebra L3 | kalıp: vertebra-lumbalis (en yakın terim: TA2 1068 Vertebra lumbalis) |
| 62 | `vertebra_l4` | Kemik |  | Vertebra lumbalis IV | Fourth lumbar vertebra | 4. bel omuru | L4 · LA: Vertebra L4 · EN: Vertebra L4 | kalıp: vertebra-lumbalis (en yakın terim: TA2 1068 Vertebra lumbalis) |
| 63 | `vertebra_l5` | Kemik |  | Vertebra lumbalis V | Fifth lumbar vertebra | 5. bel omuru | L5 · LA: Vertebra L5 · EN: Vertebra L5 | kalıp: vertebra-lumbalis (en yakın terim: TA2 1068 Vertebra lumbalis) |
| 64 | `os_sacrum` | Kemik | 1071 | Os sacrum | Sacrum | Kuyruk sokumu kemiği | LA: Os sacrale · EN: Sacral bone · TR: Sakrum |  |
| 65 | `os_coccygis` | Kemik | 1092 | Os coccygis | Coccyx | Kuyruk kemiği | LA: Coccyx · EN: Coccygeal bone; Tailbone · TR: Koksiks | TA2 satırında olmayan eş anlamlı: Tailbone |

## Göğüs kafesi iskeleti (Skeleton thoracis)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 66 | `skeleton_thoracis` | Grup | 1096 | Skeleton thoracis | Thoracic skeleton | Göğüs kafesi iskeleti | LA: Cavea thoracis · EN: Thoracic cage; Rib cage |  |
| 67 | `costae` | Grup | 1105 | Costae | Ribs | Kaburgalar | LA: Costae I-XII · EN: Ribs 1-12 |  |
| 68 | `costae_verae` | Grup | 1106 | Costae verae | True ribs | Gerçek kaburgalar | LA: Costae I-VII · EN: Ribs 1-7 |  |
| 69 | `costae_spuriae` | Grup | 1113 | Costae spuriae | False ribs | Yalancı kaburgalar | LA: Costae VIII-XII · EN: Ribs 8-12 |  |
| 70 | `costae_fluctuantes` | Grup | 1114 | Costae fluctuantes | Floating ribs | Yüzen kaburgalar | LA: Costae XI-XII · EN: Ribs 11-12 |  |
| 71 | `cartilagines_costales` | Grup | 1139 | Cartilagines costales | Costal cartilages | Kaburga kıkırdakları |  |  |
| 72 | `costa_1` | Kemik, çift | 1107 | Costa prima | First rib | 1. kaburga | LA: Costa I · EN: Rib 1 |  |
| 73 | `costa_2` | Kemik, çift | 1111 | Costa secunda | Second rib | 2. kaburga | LA: Costa II · EN: Rib 2 |  |
| 74 | `costa_3` | Kemik, çift |  | Costa III | Third rib | 3. kaburga | EN: Rib 3 | kalıp: costa (en yakın terim: TA2 1118 Costa) |
| 75 | `costa_4` | Kemik, çift |  | Costa IV | Fourth rib | 4. kaburga | EN: Rib 4 | kalıp: costa (en yakın terim: TA2 1118 Costa) |
| 76 | `costa_5` | Kemik, çift |  | Costa V | Fifth rib | 5. kaburga | EN: Rib 5 | kalıp: costa (en yakın terim: TA2 1118 Costa) |
| 77 | `costa_6` | Kemik, çift |  | Costa VI | Sixth rib | 6. kaburga | EN: Rib 6 | kalıp: costa (en yakın terim: TA2 1118 Costa) |
| 78 | `costa_7` | Kemik, çift |  | Costa VII | Seventh rib | 7. kaburga | EN: Rib 7 | kalıp: costa (en yakın terim: TA2 1118 Costa) |
| 79 | `costa_8` | Kemik, çift |  | Costa VIII | Eighth rib | 8. kaburga | EN: Rib 8 | kalıp: costa (en yakın terim: TA2 1118 Costa) |
| 80 | `costa_9` | Kemik, çift |  | Costa IX | Ninth rib | 9. kaburga | EN: Rib 9 | kalıp: costa (en yakın terim: TA2 1118 Costa) |
| 81 | `costa_10` | Kemik, çift |  | Costa X | Tenth rib | 10. kaburga | EN: Rib 10 | kalıp: costa (en yakın terim: TA2 1118 Costa) |
| 82 | `costa_11` | Kemik, çift |  | Costa XI | Eleventh rib | 11. kaburga | EN: Rib 11 | kalıp: costa (en yakın terim: TA2 1118 Costa) |
| 83 | `costa_12` | Kemik, çift |  | Costa XII | Twelfth rib | 12. kaburga | EN: Rib 12 | kalıp: costa (en yakın terim: TA2 1118 Costa) |
| 84 | `sternum` | Grup | 1129 | Sternum | Sternum | Göğüs kemiği | EN: Breastbone | TA2 satırında olmayan eş anlamlı: Breastbone |
| 85 | `manubrium_sterni` | Kemik bölümü | 1130 | Manubrium sterni | Manubrium of sternum | Göğüs kemiği sapı |  |  |
| 86 | `corpus_sterni` | Kemik bölümü | 1134 | Corpus sterni | Body of sternum | Göğüs kemiği gövdesi |  |  |
| 87 | `processus_xiphoideus` | Kemik bölümü | 1135 | Processus xiphoideus | Xiphoid process | Ksifoid çıkıntı | TR: Hançersi çıkıntı |  |
| 88 | `cartilago_costalis_1` | Kıkırdak, çift |  | Cartilago costalis I | First costal cartilage | 1. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis) |
| 89 | `cartilago_costalis_2` | Kıkırdak, çift |  | Cartilago costalis II | Second costal cartilage | 2. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis) |
| 90 | `cartilago_costalis_3` | Kıkırdak, çift |  | Cartilago costalis III | Third costal cartilage | 3. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis) |
| 91 | `cartilago_costalis_4` | Kıkırdak, çift |  | Cartilago costalis IV | Fourth costal cartilage | 4. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis) |
| 92 | `cartilago_costalis_5` | Kıkırdak, çift |  | Cartilago costalis V | Fifth costal cartilage | 5. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis) |
| 93 | `cartilago_costalis_6` | Kıkırdak, çift |  | Cartilago costalis VI | Sixth costal cartilage | 6. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis) |
| 94 | `cartilago_costalis_7` | Kıkırdak, çift |  | Cartilago costalis VII | Seventh costal cartilage | 7. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis) |
| 95 | `cartilago_costalis_8` | Kıkırdak, çift |  | Cartilago costalis VIII | Eighth costal cartilage | 8. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis) |
| 96 | `cartilago_costalis_9` | Kıkırdak, çift |  | Cartilago costalis IX | Ninth costal cartilage | 9. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis) |
| 97 | `cartilago_costalis_10` | Kıkırdak, çift |  | Cartilago costalis X | Tenth costal cartilage | 10. kaburga kıkırdağı |  | kalıp: cartilago-costalis (en yakın terim: TA2 1140 Cartilago costalis) |

## Üst ekstremite kemikleri (Ossa membri superioris)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 98 | `ossa_membri_superioris` | Grup | 1141 | Ossa membri superioris | Bones of upper limb | Üst ekstremite kemikleri |  |  |
| 99 | `ossa_cinguli_pectoralis` | Grup | 1142 | Ossa cinguli pectoralis | Bones of pectoral girdle | Omuz kuşağı kemikleri | LA: Ossa cinguli membrorum superiorum · EN: Bones of shoulder girdle; Bones of upper limb girdle |  |
| 100 | `ossa_partis_liberae_membri_superioris` | Grup | 1179 | Ossa partis liberae membri superioris | Bones of free part of upper limb | Serbest üst ekstremite kemikleri | LA: Ossa membri superioris liberi |  |
| 101 | `ossa_manus` | Grup | 1248 | Ossa manus | Bones of hand | El kemikleri |  |  |
| 102 | `ossa_carpi` | Grup | 1249 | Ossa carpi | Carpal bones | El bileği kemikleri | LA: Ossa carpea |  |
| 103 | `ossa_metacarpi` | Grup | 1264 | Ossa metacarpi | Metacarpal bones | El tarak kemikleri | LA: Ossa metacarpea I - V · EN: Metacarpals 1-5 |  |
| 104 | `phalanges_manus` | Grup | 1271 | Phalanges manus | Phalanges of hand | El parmak kemikleri | LA: Ossa digitorum manus · EN: Phalangeal bones of hand |  |
| 105 | `scapula` | Kemik, çift | 1143 | Scapula | Scapula | Kürek kemiği | EN: Shoulder blade · TR: Skapula | TA2 satırında olmayan eş anlamlı: Shoulder blade |
| 106 | `clavicula` | Kemik, çift | 1168 | Clavicula | Clavicle | Köprücük kemiği | EN: Collarbone · TR: Klavikula | TA2 satırında olmayan eş anlamlı: Collarbone |
| 107 | `humerus` | Kemik, çift | 1180 | Humerus | Humerus | Kol kemiği | LA: Os humeri · TR: Pazı kemiği |  |
| 108 | `radius` | Kemik, çift | 1210 | Radius | Radius | Döner kemik |  |  |
| 109 | `ulna` | Kemik, çift | 1230 | Ulna | Ulna | Dirsek kemiği |  |  |
| 110 | `os_scaphoideum` | Kemik, çift | 1250 | Os scaphoideum | Scaphoid bone | Skafoid kemik |  |  |
| 111 | `os_lunatum` | Kemik, çift | 1252 | Os lunatum | Lunate bone | Lunat kemik |  |  |
| 112 | `os_triquetrum` | Kemik, çift | 1253 | Os triquetrum | Triquetrum bone | Trikuetrum kemiği |  |  |
| 113 | `os_pisiforme` | Kemik, çift | 1254 | Os pisiforme | Pisiform bone | Pisiform kemik |  |  |
| 114 | `os_trapezium` | Kemik, çift | 1255 | Os trapezium | Trapezium bone | Trapezium kemiği |  |  |
| 115 | `os_trapezoideum` | Kemik, çift | 1257 | Os trapezoideum | Trapezoid bone | Trapezoid kemik |  |  |
| 116 | `os_capitatum` | Kemik, çift | 1258 | Os capitatum | Capitate bone | Kapitat kemik |  |  |
| 117 | `os_hamatum` | Kemik, çift | 1259 | Os hamatum | Hamate bone | Hamat kemik |  |  |
| 118 | `os_metacarpi_1` | Kemik, çift |  | Os primum metacarpi | First metacarpal bone | 1. el tarak kemiği | LA: Os I metacarpi · EN: Metacarpal 1 | kalıp: os-metacarpi (en yakın terim: TA2 1265 Os metacarpi) |
| 119 | `os_metacarpi_2` | Kemik, çift |  | Os secundum metacarpi | Second metacarpal bone | 2. el tarak kemiği | LA: Os II metacarpi · EN: Metacarpal 2 | kalıp: os-metacarpi (en yakın terim: TA2 1265 Os metacarpi) |
| 120 | `os_metacarpi_3` | Kemik, çift | 1269 | Os tertium metacarpi | Third metacarpal bone | 3. el tarak kemiği | LA: Os III metacarpi · EN: Metacarpal 3 |  |
| 121 | `os_metacarpi_4` | Kemik, çift |  | Os quartum metacarpi | Fourth metacarpal bone | 4. el tarak kemiği | LA: Os IV metacarpi · EN: Metacarpal 4 | kalıp: os-metacarpi (en yakın terim: TA2 1265 Os metacarpi) |
| 122 | `os_metacarpi_5` | Kemik, çift |  | Os quintum metacarpi | Fifth metacarpal bone | 5. el tarak kemiği | LA: Os V metacarpi · EN: Metacarpal 5 | kalıp: os-metacarpi (en yakın terim: TA2 1265 Os metacarpi) |
| 123 | `phalanx_proximalis_manus_1` | Kemik, çift |  | Phalanx proximalis pollicis | Proximal phalanx of thumb | El başparmağının proksimal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1277 Phalanx proximalis manus) |
| 124 | `phalanx_proximalis_manus_2` | Kemik, çift |  | Phalanx proximalis digiti II manus | Proximal phalanx of second digit of hand | El 2. parmağının proksimal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1277 Phalanx proximalis manus) |
| 125 | `phalanx_proximalis_manus_3` | Kemik, çift |  | Phalanx proximalis digiti III manus | Proximal phalanx of third digit of hand | El 3. parmağının proksimal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1277 Phalanx proximalis manus) |
| 126 | `phalanx_proximalis_manus_4` | Kemik, çift |  | Phalanx proximalis digiti IV manus | Proximal phalanx of fourth digit of hand | El 4. parmağının proksimal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1277 Phalanx proximalis manus) |
| 127 | `phalanx_proximalis_manus_5` | Kemik, çift |  | Phalanx proximalis digiti V manus | Proximal phalanx of fifth digit of hand | El 5. parmağının proksimal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1277 Phalanx proximalis manus) |
| 128 | `phalanx_media_manus_2` | Kemik, çift |  | Phalanx media digiti II manus | Middle phalanx of second digit of hand | El 2. parmağının orta falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1278 Phalanx media manus) |
| 129 | `phalanx_media_manus_3` | Kemik, çift |  | Phalanx media digiti III manus | Middle phalanx of third digit of hand | El 3. parmağının orta falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1278 Phalanx media manus) |
| 130 | `phalanx_media_manus_4` | Kemik, çift |  | Phalanx media digiti IV manus | Middle phalanx of fourth digit of hand | El 4. parmağının orta falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1278 Phalanx media manus) |
| 131 | `phalanx_media_manus_5` | Kemik, çift |  | Phalanx media digiti V manus | Middle phalanx of fifth digit of hand | El 5. parmağının orta falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1278 Phalanx media manus) |
| 132 | `phalanx_distalis_manus_1` | Kemik, çift |  | Phalanx distalis pollicis | Distal phalanx of thumb | El başparmağının distal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1279 Phalanx distalis manus) |
| 133 | `phalanx_distalis_manus_2` | Kemik, çift |  | Phalanx distalis digiti II manus | Distal phalanx of second digit of hand | El 2. parmağının distal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1279 Phalanx distalis manus) |
| 134 | `phalanx_distalis_manus_3` | Kemik, çift |  | Phalanx distalis digiti III manus | Distal phalanx of third digit of hand | El 3. parmağının distal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1279 Phalanx distalis manus) |
| 135 | `phalanx_distalis_manus_4` | Kemik, çift |  | Phalanx distalis digiti IV manus | Distal phalanx of fourth digit of hand | El 4. parmağının distal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1279 Phalanx distalis manus) |
| 136 | `phalanx_distalis_manus_5` | Kemik, çift |  | Phalanx distalis digiti V manus | Distal phalanx of fifth digit of hand | El 5. parmağının distal falanksı |  | kalıp: phalanx-manus (en yakın terim: TA2 1279 Phalanx distalis manus) |

## Alt ekstremite kemikleri (Ossa membri inferioris)

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 137 | `ossa_membri_inferioris` | Grup | 1305 | Ossa membri inferioris | Bones of lower limb | Alt ekstremite kemikleri |  |  |
| 138 | `ossa_cinguli_pelvici` | Grup | 1306 | Ossa cinguli pelvici | Bones of pelvic girdle | Kalça kuşağı kemikleri | LA: Ossa cinguli membrorum inferiorum · EN: Bones of lower limb girdle |  |
| 139 | `ossa_partis_liberae_membri_inferioris` | Grup | 1359 | Ossa partis liberae membri inferioris | Bones of free part of lower limb | Serbest alt ekstremite kemikleri | LA: Ossa membri inferioris liberi |  |
| 140 | `ossa_pedis` | Grup | 1446 | Ossa pedis | Bones of foot | Ayak kemikleri |  |  |
| 141 | `ossa_tarsi` | Grup | 1447 | Ossa tarsi | Tarsal bones | Ayak bileği kemikleri | LA: Ossa tarsea |  |
| 142 | `ossa_metatarsi` | Grup | 1495 | Ossa metatarsi | Metatarsal bones | Ayak tarak kemikleri | LA: Ossa metatarsea I - V · EN: Metatarsals 1-5 |  |
| 143 | `phalanges_pedis` | Grup | 1504 | Phalanges pedis | Phalanges of foot | Ayak parmak kemikleri | LA: Ossa digitorum pedis · EN: Phalangeal bones of foot |  |
| 144 | `os_coxae` | Kemik, çift | 1307 | Os coxae | Hip bone | Kalça kemiği | EN: Coxal bone |  |
| 145 | `femur` | Kemik, çift | 1360 | Os femoris | Femur | Uyluk kemiği | LA: Femur · EN: Thigh bone | TA2 satırında olmayan eş anlamlı: Femur |
| 146 | `patella` | Kemik, çift | 1390 | Patella | Patella | Diz kapağı kemiği | EN: Knee bone; Kneecap | TA2 satırında olmayan eş anlamlı: Kneecap |
| 147 | `tibia` | Kemik, çift | 1397 | Tibia | Tibia | Kaval kemiği | EN: Shin bone | TA2 satırında olmayan eş anlamlı: Shin bone |
| 148 | `fibula` | Kemik, çift | 1427 | Fibula | Fibula | Kamış kemiği |  |  |
| 149 | `talus` | Kemik, çift | 1448 | Os tali | Talus | Aşık kemiği | LA: Talus · EN: Astragalus | TA2 satırında olmayan eş anlamlı: Talus |
| 150 | `calcaneus` | Kemik, çift | 1468 | Calcaneus | Calcaneus | Topuk kemiği | LA: Os calcaneum; Os calcis · EN: Calcaneal bone; Heel bone · TR: Kalkaneus | TA2 satırında olmayan eş anlamlı: Heel bone |
| 151 | `os_naviculare` | Kemik, çift | 1484 | Os naviculare | Navicular bone | Kayık kemik |  |  |
| 152 | `os_cuneiforme_mediale` | Kemik, çift | 1486 | Os cuneiforme mediale | Medial cuneiform bone | Medial küneiform kemik | EN: First cuneiform; Cuneiform 1 |  |
| 153 | `os_cuneiforme_intermedium` | Kemik, çift | 1487 | Os cuneiforme intermedium | Intermediate cuneiform bone | Orta küneiform kemik | EN: Second cuneiform; Cuneiform 2; Middle cuneiform bone |  |
| 154 | `os_cuneiforme_laterale` | Kemik, çift | 1488 | Os cuneiforme laterale | Lateral cuneiform bone | Lateral küneiform kemik | EN: Third cuneiform; Cuneiform 3 |  |
| 155 | `os_cuboideum` | Kemik, çift | 1489 | Os cuboideum | Cuboid bone | Küboid kemik |  |  |
| 156 | `os_metatarsi_1` | Kemik, çift | 1500 | Os primum metatarsi | First metatarsal bone | 1. ayak tarak kemiği | LA: Os I metatarsi |  |
| 157 | `os_metatarsi_2` | Kemik, çift |  | Os secundum metatarsi | Second metatarsal bone | 2. ayak tarak kemiği | LA: Os II metatarsi | kalıp: os-metatarsi (en yakın terim: TA2 1496 Os metatarsi) |
| 158 | `os_metatarsi_3` | Kemik, çift |  | Os tertium metatarsi | Third metatarsal bone | 3. ayak tarak kemiği | LA: Os III metatarsi | kalıp: os-metatarsi (en yakın terim: TA2 1496 Os metatarsi) |
| 159 | `os_metatarsi_4` | Kemik, çift |  | Os quartum metatarsi | Fourth metatarsal bone | 4. ayak tarak kemiği | LA: Os IV metatarsi | kalıp: os-metatarsi (en yakın terim: TA2 1496 Os metatarsi) |
| 160 | `os_metatarsi_5` | Kemik, çift | 1502 | Os quintum metatarsi | Fifth metatarsal bone | 5. ayak tarak kemiği | LA: Os V metatarsi |  |
| 161 | `phalanx_proximalis_pedis_1` | Kemik, çift |  | Phalanx proximalis hallucis | Proximal phalanx of great toe | Ayak başparmağının proksimal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1510 Phalanx proximalis pedis) |
| 162 | `phalanx_proximalis_pedis_2` | Kemik, çift |  | Phalanx proximalis digiti II pedis | Proximal phalanx of second toe | Ayak 2. parmağının proksimal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1510 Phalanx proximalis pedis) |
| 163 | `phalanx_proximalis_pedis_3` | Kemik, çift |  | Phalanx proximalis digiti III pedis | Proximal phalanx of third toe | Ayak 3. parmağının proksimal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1510 Phalanx proximalis pedis) |
| 164 | `phalanx_proximalis_pedis_4` | Kemik, çift |  | Phalanx proximalis digiti IV pedis | Proximal phalanx of fourth toe | Ayak 4. parmağının proksimal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1510 Phalanx proximalis pedis) |
| 165 | `phalanx_proximalis_pedis_5` | Kemik, çift |  | Phalanx proximalis digiti V pedis | Proximal phalanx of fifth toe | Ayak 5. parmağının proksimal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1510 Phalanx proximalis pedis) |
| 166 | `phalanx_media_pedis_2` | Kemik, çift |  | Phalanx media digiti II pedis | Middle phalanx of second toe | Ayak 2. parmağının orta falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1511 Phalanx media pedis) |
| 167 | `phalanx_media_pedis_3` | Kemik, çift |  | Phalanx media digiti III pedis | Middle phalanx of third toe | Ayak 3. parmağının orta falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1511 Phalanx media pedis) |
| 168 | `phalanx_media_pedis_4` | Kemik, çift |  | Phalanx media digiti IV pedis | Middle phalanx of fourth toe | Ayak 4. parmağının orta falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1511 Phalanx media pedis) |
| 169 | `phalanx_media_pedis_5` | Kemik, çift |  | Phalanx media digiti V pedis | Middle phalanx of fifth toe | Ayak 5. parmağının orta falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1511 Phalanx media pedis) |
| 170 | `phalanx_distalis_pedis_1` | Kemik, çift |  | Phalanx distalis hallucis | Distal phalanx of great toe | Ayak başparmağının distal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1512 Phalanx distalis pedis) |
| 171 | `phalanx_distalis_pedis_2` | Kemik, çift |  | Phalanx distalis digiti II pedis | Distal phalanx of second toe | Ayak 2. parmağının distal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1512 Phalanx distalis pedis) |
| 172 | `phalanx_distalis_pedis_3` | Kemik, çift |  | Phalanx distalis digiti III pedis | Distal phalanx of third toe | Ayak 3. parmağının distal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1512 Phalanx distalis pedis) |
| 173 | `phalanx_distalis_pedis_4` | Kemik, çift |  | Phalanx distalis digiti IV pedis | Distal phalanx of fourth toe | Ayak 4. parmağının distal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1512 Phalanx distalis pedis) |
| 174 | `phalanx_distalis_pedis_5` | Kemik, çift |  | Phalanx distalis digiti V pedis | Distal phalanx of fifth toe | Ayak 5. parmağının distal falanksı |  | kalıp: phalanx-pedis (en yakın terim: TA2 1512 Phalanx distalis pedis) |
| 175 | `ossa_sesamoidea_pedis` | Kemik, çift | 1514 | Ossa sesamoidea pedis | Sesamoid bones of foot | Ayağın sesamoid kemikleri |  |  |
