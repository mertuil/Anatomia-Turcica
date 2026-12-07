# Ad onay tablosu

Bu dosya `npm run ad-tablosu` ile `site/veri/yapilar.json` ve `site/veri/adlar.json` dosyalarından üretilir; elle düzenlenmez. Düzeltmeler veri dosyalarında yapılır, tablo yeniden üretilir.

**Durum:** 871 kayıt (731 yapı, 140 grup başlığı).

- Latince ve İngilizce ad: 760 kayıt FIPAT'ın TA2 belgesiyle denetlendi, 0 kayıt denetlenmedi, 111 kayıt kalıpla kuruldu.
- Türkçe ad: 0 onaylı, 175 taslak, 696 kayıtta henüz yok.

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
| `discus-intervertebralis` | Omurlar arası diskler | Discus intervertebralis C2-C3; Discus intervertebralis L5-S1 | Ad, TA2'nin 1684 Discus intervertebralis terimine diskin üstündeki ve altındaki omurun kısa adı eklenerek kuruldu. Kısa adlar TA2'deki Vertebra C6 (1055) ve Vertebrae L1-L5 (1067) eş anlamlılarının yazımına göre; sakrumun ilk omuru S1 olarak yazıldı. | 23 | onay bekliyor |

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

## Juncturae

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 176 | `juncturae` | Grup | 1515 | Juncturae | Joints |  | LA: Juncturae ossium · EN: Bony joints |  |
| 177 | `juncturae_cranii` | Grup | 1563 | Juncturae cranii | Joints of skull |  |  |  |
| 178 | `juncturae_fibrosae_cranii` | Grup | 1564 | Juncturae fibrosae cranii | Cranial fibrous joints |  |  |  |
| 179 | `syndesmoses_cranii` | Grup | 1565 | Syndesmoses cranii | Cranial syndesmoses |  |  |  |
| 180 | `ligamentum_pterygospinale` | Bağ, çift | 1566 | Ligamentum pterygospinale | Pterygospinous ligament |  |  |  |
| 181 | `ligamentum_stylohyoideum` | Bağ, çift | 1567 | Ligamentum stylohyoideum | Stylohyoid ligament |  |  |  |
| 182 | `ligamentum_sphenomandibulare` | Bağ, çift | 1568 | Ligamentum sphenomandibulare | Sphenomandibular ligament |  |  |  |
| 183 | `ligamentum_stylomandibulare` | Bağ, çift | 1569 | Ligamentum stylomandibulare | Stylomandibular ligament |  |  |  |
| 184 | `articulatio_temporomandibularis` | Eklem, çift | 1622 | Articulatio temporomandibularis | Temporomandibular joint |  |  |  |
| 185 | `discus_articulationis_temporomandibularis` | Kıkırdak, çift | 1623 | Discus articulationis temporomandibularis | Articular disc of temporomandibular joint |  | LA: Discus articularis temporomandibularis |  |
| 186 | `ligamentum_temporomandibulare_laterale` | Bağ, çift | 1624 | Ligamentum temporomandibulare laterale | Lateral temporomandibular ligament |  | LA: Ligamentum laterale articulationis temporomandibularis · EN: Lateral ligament of temporomandibular joint |  |
| 187 | `juncturae_columnae_vertebralis` | Grup | 1670 | Juncturae columnae vertebralis | Joints of vertebral column |  | EN: Vertebral joints |  |
| 188 | `juncturae_fibrosae_columnae_vertebralis` | Grup | 1671 | Juncturae fibrosae columnae vertebralis | Fibrous joints of vertebral column |  |  |  |
| 189 | `ligamenta_interspinalia` | Bağ | 1674 | Ligamenta interspinalia | Interspinous ligaments |  |  |  |
| 190 | `ligamenta_flava` | Bağ | 1675 | Ligamenta flava | Ligamenta flava |  |  |  |
| 191 | `ligamentum_supraspinale` | Bağ | 1677 | Ligamentum supraspinale | Supraspinous ligament |  |  |  |
| 192 | `ligamentum_nuchae` | Bağ | 1678 | Ligamentum nuchae | Nuchal ligament |  |  |  |
| 193 | `ligamentum_longitudinale_anterius` | Bağ | 1679 | Ligamentum longitudinale anterius | Anterior longitudinal ligament |  |  |  |
| 194 | `ligamentum_longitudinale_posterius` | Bağ | 1680 | Ligamentum longitudinale posterius | Posterior longitudinal ligament |  |  |  |
| 195 | `ligamentum_intercornuale` | Bağ, çift | 1681 | Ligamentum intercornuale | Intercornual ligament |  |  |  |
| 196 | `juncturae_cartilagineae_columnae_vertebralis` | Grup | 1682 | Juncturae cartilagineae columnae vertebralis | Cartilaginous joints of vertebral column |  |  |  |
| 197 | `symphysis_intervertebralis` | Eklem | 1683 | Symphysis intervertebralis | Intervertebral symphysis |  |  |  |
| 198 | `discus_intervertebralis` | Kıkırdak | 1684 | Discus intervertebralis | Intervertebral disc |  |  |  |
| 199 | `nucleus_pulposus` | Yapı | 1686 | Nucleus pulposus | Nucleus pulposus |  |  |  |
| 200 | `junctura_sacrococcygea` | Eklem | 1688 | Junctura sacrococcygea | Sacrococcygeal joint |  |  |  |
| 201 | `discus_intervertebralis_c2_c3` | Kıkırdak |  | Discus intervertebralis C2-C3 | Intervertebral disc C2-C3 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 202 | `discus_intervertebralis_c3_c4` | Kıkırdak |  | Discus intervertebralis C3-C4 | Intervertebral disc C3-C4 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 203 | `discus_intervertebralis_c4_c5` | Kıkırdak |  | Discus intervertebralis C4-C5 | Intervertebral disc C4-C5 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 204 | `discus_intervertebralis_c5_c6` | Kıkırdak |  | Discus intervertebralis C5-C6 | Intervertebral disc C5-C6 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 205 | `discus_intervertebralis_c6_c7` | Kıkırdak |  | Discus intervertebralis C6-C7 | Intervertebral disc C6-C7 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 206 | `discus_intervertebralis_c7_t1` | Kıkırdak |  | Discus intervertebralis C7-T1 | Intervertebral disc C7-T1 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 207 | `discus_intervertebralis_t1_t2` | Kıkırdak |  | Discus intervertebralis T1-T2 | Intervertebral disc T1-T2 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 208 | `discus_intervertebralis_t2_t3` | Kıkırdak |  | Discus intervertebralis T2-T3 | Intervertebral disc T2-T3 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 209 | `discus_intervertebralis_t3_t4` | Kıkırdak |  | Discus intervertebralis T3-T4 | Intervertebral disc T3-T4 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 210 | `discus_intervertebralis_t4_t5` | Kıkırdak |  | Discus intervertebralis T4-T5 | Intervertebral disc T4-T5 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 211 | `discus_intervertebralis_t5_t6` | Kıkırdak |  | Discus intervertebralis T5-T6 | Intervertebral disc T5-T6 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 212 | `discus_intervertebralis_t6_t7` | Kıkırdak |  | Discus intervertebralis T6-T7 | Intervertebral disc T6-T7 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 213 | `discus_intervertebralis_t7_t8` | Kıkırdak |  | Discus intervertebralis T7-T8 | Intervertebral disc T7-T8 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 214 | `discus_intervertebralis_t8_t9` | Kıkırdak |  | Discus intervertebralis T8-T9 | Intervertebral disc T8-T9 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 215 | `discus_intervertebralis_t9_t10` | Kıkırdak |  | Discus intervertebralis T9-T10 | Intervertebral disc T9-T10 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 216 | `discus_intervertebralis_t10_t11` | Kıkırdak |  | Discus intervertebralis T10-T11 | Intervertebral disc T10-T11 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 217 | `discus_intervertebralis_t11_t12` | Kıkırdak |  | Discus intervertebralis T11-T12 | Intervertebral disc T11-T12 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 218 | `discus_intervertebralis_t12_l1` | Kıkırdak |  | Discus intervertebralis T12-L1 | Intervertebral disc T12-L1 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 219 | `discus_intervertebralis_l1_l2` | Kıkırdak |  | Discus intervertebralis L1-L2 | Intervertebral disc L1-L2 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 220 | `discus_intervertebralis_l2_l3` | Kıkırdak |  | Discus intervertebralis L2-L3 | Intervertebral disc L2-L3 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 221 | `discus_intervertebralis_l3_l4` | Kıkırdak |  | Discus intervertebralis L3-L4 | Intervertebral disc L3-L4 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 222 | `discus_intervertebralis_l4_l5` | Kıkırdak |  | Discus intervertebralis L4-L5 | Intervertebral disc L4-L5 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 223 | `discus_intervertebralis_l5_s1` | Kıkırdak |  | Discus intervertebralis L5-S1 | Intervertebral disc L5-S1 |  |  | kalıp: discus-intervertebralis (en yakın terim: TA2 1684 Discus intervertebralis); kalıp onay bekliyor |
| 224 | `juncturae_thoracis` | Grup | 1708 | Juncturae thoracis | Thoracic joints |  |  |  |
| 225 | `juncturae_fibrosae_thoracis` | Grup | 1709 | Juncturae fibrosae thoracis | Fibrous joints of thorax |  |  |  |
| 226 | `membrana_intercostalis_externa` | Zar, çift | 1710 | Membrana intercostalis externa | External intercostal membrane |  |  |  |
| 227 | `membrana_intercostalis_interna` | Zar, çift | 1711 | Membrana intercostalis interna | Internal intercostal membrane |  |  |  |
| 228 | `articulationes_thoracis` | Grup | 1719 | Articulationes thoracis | Synovial joints of thorax |  | LA: Juncturae synoviales thoracis |  |
| 229 | `articulationes_costovertebrales` | Grup | 1720 | Articulationes costovertebrales | Costovertebral joints |  |  |  |
| 230 | `articulatio_capitis_costae` | Eklem | 1721 | Articulatio capitis costae | Joint of head of rib |  |  |  |
| 231 | `ligamentum_radiatum_capitis_costae` | Bağ, çift | 1722 | Ligamentum radiatum capitis costae | Radiate ligament of head of rib |  | LA: Ligamentum capitis costae radiatum |  |
| 232 | `ligamentum_intraarticulare_capitis_costae` | Bağ, çift | 1723 | Ligamentum intraarticulare capitis costae | Intra-articular ligament of head of rib |  | LA: Ligamentum capitis costae intraarticulare · EN: Intraarticular ligament of head of rib |  |
| 233 | `articulatio_costotransversaria` | Eklem | 1724 | Articulatio costotransversaria | Costotransverse joint |  |  |  |
| 234 | `ligamentum_costotransversarium` | Bağ, çift | 1725 | Ligamentum costotransversarium | Costotransverse ligament |  |  |  |
| 235 | `juncturae_membri_superioris` | Grup | 1737 | Juncturae membri superioris | Joints of upper limb |  |  |  |
| 236 | `juncturae_cinguli_pectoralis` | Grup | 1738 | Juncturae cinguli pectoralis | Joints of pectoral girdle |  | LA: Juncturae cinguli membrorum superiorum · EN: Joints of shoulder girdle |  |
| 237 | `juncturae_fibrosae_cinguli_pectoralis` | Grup | 1739 | Juncturae fibrosae cinguli pectoralis | Fibrous joints of pectoral girdle |  | LA: Juncturae fibrosae cinguli membrorum superiorum · EN: Fibrous joints of shoulder girdle |  |
| 238 | `ligamentum_coracoacromiale` | Bağ, çift | 1740 | Ligamentum coracoacromiale | Coraco-acromial ligament |  | EN: Coracoacromial ligament |  |
| 239 | `ligamentum_transversum_superius_scapulae` | Bağ, çift | 1741 | Ligamentum transversum superius scapulae | Superior transverse scapular ligament |  | LA: Ligamentum transversum scapulae superius |  |
| 240 | `ligamentum_transversum_inferius_scapulae` | Bağ, çift | 1742 | Ligamentum transversum inferius scapulae | Inferior transverse scapular ligament |  | LA: Ligamentum transversum scapulae inferius |  |
| 241 | `articulationes_cinguli_pectoralis` | Grup | 1743 | Articulationes cinguli pectoralis | Synovial joints of pectoral girdle |  | LA: Juncturae synoviales cinguli pectoralis · EN: Synovial joints of upper limb girdle; Synovial joints of shoulder girdle |  |
| 242 | `articulatio_acromioclavicularis` | Eklem, çift | 1744 | Articulatio acromioclavicularis | Acromioclavicular joint |  |  |  |
| 243 | `ligamentum_acromioclaviculare` | Bağ, çift | 1745 | Ligamentum acromioclaviculare | Acromioclavicular ligament |  |  |  |
| 244 | `discus_articulationis_acromioclavicularis` | Kıkırdak, çift | 1746 | Discus articulationis acromioclavicularis | Articular disc of acromioclavicular joint |  | LA: Discus articularis acromioclavicularis |  |
| 245 | `ligamentum_coracoclaviculare` | Bağ | 1747 | Ligamentum coracoclaviculare | Coracoclavicular ligament |  |  |  |
| 246 | `ligamentum_trapezoideum` | Bağ, çift | 1748 | Ligamentum trapezoideum | Trapezoid ligament |  |  |  |
| 247 | `ligamentum_conoideum` | Bağ, çift | 1749 | Ligamentum conoideum | Conoid ligament |  |  |  |
| 248 | `articulatio_sternoclavicularis` | Eklem, çift | 1750 | Articulatio sternoclavicularis | Sternoclavicular joint |  |  |  |
| 249 | `discus_articulationis_sternoclavicularis` | Kıkırdak, çift | 1751 | Discus articulationis sternoclavicularis | Articular disc of sternoclavicular joint |  | LA: Discus articularis sternoclavicularis |  |
| 250 | `ligamentum_sternoclaviculare_anterius` | Bağ, çift | 1754 | Ligamentum sternoclaviculare anterius | Anterior sternoclavicular ligament |  |  |  |
| 251 | `ligamentum_sternoclaviculare_posterius` | Bağ, çift | 1755 | Ligamentum sternoclaviculare posterius | Posterior sternoclavicular ligament |  |  |  |
| 252 | `ligamentum_costoclaviculare` | Bağ, çift | 1756 | Ligamentum costoclaviculare | Costoclavicular ligament |  |  |  |
| 253 | `ligamentum_interclaviculare` | Bağ, çift | 1757 | Ligamentum interclaviculare | Interclavicular ligament |  |  |  |
| 254 | `juncturae_partis_liberae_membri_superioris` | Grup | 1758 | Juncturae partis liberae membri superioris | Joints of free upper limb |  | LA: Juncturae membri superioris liberi |  |
| 255 | `juncturae_fibrosae_partis_liberae_membri_superioris` | Grup | 1759 | Juncturae fibrosae partis liberae membri superioris | Fibrous joints of free upper limb |  | LA: Juncturae fibrosae membri superioris liberi |  |
| 256 | `syndesmoses_radioulnares` | Eklem | 1760 | Syndesmoses radioulnares | Radio-ulnar syndesmoses |  | EN: Radioulnar syndesmoses |  |
| 257 | `membrana_interossea_antebrachii` | Zar, çift | 1761 | Membrana interossea antebrachii | Interosseous membrane of forearm |  |  |  |
| 258 | `chorda_obliqua` | Bağ, çift | 1762 | Chorda obliqua | Oblique cord |  |  |  |
| 259 | `articulationes_partis_liberae_membri_superioris` | Grup | 1763 | Articulationes partis liberae membri superioris | Synovial joints of free upper limb |  | LA: Juncturae synoviales partis liberae membri superioris |  |
| 260 | `articulatio_glenohumeralis` | Eklem, çift | 1764 | Articulatio glenohumeralis | Glenohumeral joint |  | LA: Articulatio humeri · EN: Shoulder joint |  |
| 261 | `labrum_glenoideum` | Kıkırdak, çift | 1765 | Labrum glenoideum | Glenoid labrum |  | LA: Labrum glenoidale |  |
| 262 | `ligamenta_glenohumeralia` | Grup | 1766 | Ligamenta glenohumeralia | Glenohumeral ligaments |  | EN: Glenohumeral bands |  |
| 263 | `ligamentum_glenohumerale_superius` | Bağ, çift | 1767 | Ligamentum glenohumerale superius | Superior glenohumeral ligament |  | EN: Superior glenohumeral band |  |
| 264 | `ligamentum_glenohumerale_medium` | Bağ, çift | 1768 | Ligamentum glenohumerale medium | Middle glenohumeral ligament |  | EN: Middle glenohumeral band |  |
| 265 | `ligamentum_glenohumerale_inferius` | Bağ, çift | 1769 | Ligamentum glenohumerale inferius | Inferior glenohumeral ligament |  | EN: Inferior glenohumeral band |  |
| 266 | `ligamentum_coracohumerale` | Bağ, çift | 1770 | Ligamentum coracohumerale | Coracohumeral ligament |  |  |  |
| 267 | `ligamentum_transversum_humeri` | Bağ, çift | 1771 | Ligamentum transversum humeri | Transverse humeral ligament |  |  |  |
| 268 | `articulatio_cubiti` | Eklem, çift | 1772 | Articulatio cubiti | Elbow joint |  |  |  |
| 269 | `ligamentum_collaterale_ulnare_cubiti` | Bağ, çift | 1776 | Ligamentum collaterale ulnare cubiti | Ulnar collateral ligament |  |  |  |
| 270 | `ligamentum_collaterale_radiale_cubiti` | Bağ, çift | 1777 | Ligamentum collaterale radiale cubiti | Radial collateral ligament |  |  |  |
| 271 | `ligamentum_anulare_radii` | Bağ, çift | 1778 | Ligamentum anulare radii | Annular ligament of radius |  | EN: Anular ligament of radius |  |
| 272 | `ligamentum_quadratum` | Bağ, çift | 1779 | Ligamentum quadratum | Quadrate ligament |  |  |  |
| 273 | `articulatio_radioulnaris_distalis` | Eklem | 1781 | Articulatio radioulnaris distalis | Distal radio-ulnar joint |  | EN: Distal radioulnar joint |  |
| 274 | `discus_articulationis_radioulnaris_distalis` | Kıkırdak, çift | 1782 | Discus articulationis radioulnaris distalis | Articular disc of distal radio-ulnar joint |  | LA: Discus articularis radioulnaris · EN: Articular disc of distal radioulnar joint |  |
| 275 | `ligamentum_radioulnare_dorsale` | Bağ, çift | 1784 | Ligamentum radioulnare dorsale | Dorsal radio-ulnar ligament |  | EN: Dorsal radioulnar ligament |  |
| 276 | `ligamentum_radioulnare_palmare` | Bağ, çift | 1785 | Ligamentum radioulnare palmare | Palmar radio-ulnar ligament |  | EN: Palmar radioulnar ligament |  |
| 277 | `articulatio_radiocarpea` | Eklem, çift | 1786 | Articulatio radiocarpea | Radiocarpal joint |  | LA: Articulatio radiocarpalis · EN: Wrist joint |  |
| 278 | `ligamentum_radiocarpeum_dorsale` | Bağ, çift | 1787 | Ligamentum radiocarpeum dorsale | Dorsal radiocarpal ligament |  | LA: Ligamentum radiocarpale dorsale · EN: Dorsal radiotriquetral ligament |  |
| 279 | `ligamentum_radioscaphocapitatum` | Bağ, çift | 1789 | Ligamentum radioscaphocapitatum | Radioscaphocapitate ligament |  |  |  |
| 280 | `ligamentum_radiocapitatum` | Bağ, çift | 1790 | Ligamentum radiocapitatum | Radiocapitate ligament |  |  |  |
| 281 | `ligamentum_ulnocapitatum` | Bağ, çift | 1796 | Ligamentum ulnocapitatum | Ulnocapitate ligament |  |  |  |
| 282 | `ligamentum_ulnolunatum` | Bağ, çift | 1797 | Ligamentum ulnolunatum | Ulnolunate ligament |  |  |  |
| 283 | `ligamentum_ulnotriquetrum` | Bağ, çift | 1798 | Ligamentum ulnotriquetrum | Ulnotriquetral ligament |  |  |  |
| 284 | `ligamentum_ulnopisiforme` | Bağ, çift | 1799 | Ligamentum ulnopisiforme | Ulnopisiform ligament |  |  |  |
| 285 | `ligamentum_collaterale_ulnare_carpi` | Bağ, çift | 1800 | Ligamentum collaterale ulnare carpi | Ulnar collateral ligament of wrist joint |  | EN: Ulnotriquetral ligament |  |
| 286 | `ligamentum_collaterale_radiale_carpi` | Bağ, çift | 1801 | Ligamentum collaterale radiale carpi | Radial collateral ligament of wrist joint |  |  |  |
| 287 | `articulationes_manus` | Grup | 1802 | Articulationes manus | Joints of hand |  |  |  |
| 288 | `articulationes_intercarpeae` | Eklem | 1803 | Articulationes intercarpeae | Intercarpal joints |  | LA: Articulationes intercarpales; Articulationes carpi · EN: Carpal joints |  |
| 289 | `ligamentum_ulnocarpeum_dorsale` | Bağ, çift | 1794 | Ligamentum ulnocarpeum dorsale | Dorsal ulnocarpal ligament |  | LA: Ligamentum ulnocarpale dorsale |  |
| 290 | `ligamentum_radiatum_carpi` | Bağ, çift | 1805 | Ligamentum radiatum carpi | Radiate carpal ligament |  |  |  |
| 291 | `ligamenta_intercarpea_dorsalia` | Bağ, çift | 1806 | Ligamenta intercarpea dorsalia | Dorsal intercarpal ligaments |  | LA: Ligamenta intercarpalia dorsalia |  |
| 292 | `ligamentum_scaphotriquetrum_dorsale` | Bağ, çift | 1807 | Ligamentum scaphotriquetrum dorsale | Dorsal scaphotriquetral ligament |  |  |  |
| 293 | `ligamentum_scaphotrapeziotrapezoideum` | Bağ, çift | 1809 | Ligamentum scaphotrapeziotrapezoideum | Scaphotrapeziotrapezoidal ligament |  |  |  |
| 294 | `ligamentum_scaphocapitatum` | Bağ, çift | 1810 | Ligamentum scaphocapitatum | Scaphocapitate ligament |  |  |  |
| 295 | `ligamentum_scaphotriquetrum_palmare` | Bağ, çift | 1811 | Ligamentum scaphotriquetrum palmare | Palmar scaphotriquetral ligament |  |  |  |
| 296 | `ligamentum_triquetrocapitatum` | Bağ, çift | 1812 | Ligamentum triquetrocapitatum | Triquetrocapitate ligament |  |  |  |
| 297 | `ligamentum_triquetrohamatum` | Bağ, çift | 1813 | Ligamentum triquetrohamatum | Triquetrohamate ligament |  |  |  |
| 298 | `ligamentum_pisotriquetrum` | Bağ, çift | 1814 | Ligamentum pisotriquetrum | Pisotriquetral ligament |  |  |  |
| 299 | `ligamentum_capitohamatum_palmare` | Bağ, çift | 1815 | Ligamentum capitohamatum palmare | Palmar capitohamate ligament |  |  |  |
| 300 | `ligamentum_trapezoideocapitatum_palmare` | Bağ, çift | 1816 | Ligamentum trapezoideocapitatum palmare | Palmar trapezoideocapitate ligament |  | LA: Ligamentum trapezocapitatum palmare · EN: Palmar trapezocapitate ligament |  |
| 301 | `ligamentum_lunotriquetrum_palmare` | Bağ, çift | 1817 | Ligamentum lunotriquetrum palmare | Palmar lunotriquetral ligament |  |  |  |
| 302 | `ligamentum_scapholunatum_interosseum` | Bağ, çift | 1819 | Ligamentum scapholunatum interosseum | Scapholunate interosseous ligament |  |  |  |
| 303 | `ligamentum_trapeziotrapezoideum_interosseum` | Bağ, çift | 1820 | Ligamentum trapeziotrapezoideum interosseum | Trapeziotrapezoidal interosseous ligament |  |  |  |
| 304 | `ligamentum_capitohamatum_interosseum` | Bağ, çift | 1821 | Ligamentum capitohamatum interosseum | Capitohamate interosseous ligament |  |  |  |
| 305 | `ligamentum_trapezoideocapitatum_interosseum` | Bağ, çift | 1822 | Ligamentum trapezoideocapitatum interosseum | Trapezoideocapitate interosseous ligament |  | LA: Ligamentum trapezocapitatum interosseum · EN: Trapezocapitate interosseous ligament |  |
| 306 | `ligamentum_lunotriquetrum_interosseum` | Bağ, çift | 1823 | Ligamentum lunotriquetrum interosseum | Lunotriquetral interosseous ligament |  |  |  |
| 307 | `ligamentum_pisohamatum` | Bağ, çift | 1825 | Ligamentum pisohamatum | Pisohamate ligament |  |  |  |
| 308 | `ligamentum_pisometacarpeum` | Bağ, çift | 1826 | Ligamentum pisometacarpeum | Pisometacarpal ligament |  | LA: Ligamentum pisometacarpale |  |
| 309 | `articulationes_carpometacarpeae` | Eklem | 1827 | Articulationes carpometacarpeae | Carpometacarpal joints |  | LA: Articulationes carpometacarpales |  |
| 310 | `ligamenta_carpometacarpea_dorsalia` | Bağ, çift | 1828 | Ligamenta carpometacarpea dorsalia | Dorsal carpometacarpal ligaments |  | LA: Ligamenta carpometacarpalia dorsalia |  |
| 311 | `ligamenta_carpometacarpea_palmaria` | Bağ, çift | 1829 | Ligamenta carpometacarpea palmaria | Palmar carpometacarpal ligaments |  | LA: Ligamenta carpometacarpalia palmaria |  |
| 312 | `articulationes_intermetacarpeae` | Eklem | 1831 | Articulationes intermetacarpeae | Intermetacarpal joints |  | LA: Articulationes intermetacarpales |  |
| 313 | `ligamenta_metacarpea_dorsalia` | Bağ, çift | 1832 | Ligamenta metacarpea dorsalia | Dorsal metacarpal ligaments |  | LA: Ligamenta metacarpalia dorsalia |  |
| 314 | `ligamenta_metacarpea_palmaria` | Bağ, çift | 1833 | Ligamenta metacarpea palmaria | Palmar metacarpal ligaments |  | LA: Ligamenta metacarpalia palmaria |  |
| 315 | `ligamenta_metacarpea_interossea` | Bağ, çift | 1834 | Ligamenta metacarpea interossea | Interosseous metacarpal ligaments |  | LA: Ligamenta metacarpalia interossea |  |
| 316 | `articulationes_metacarpophalangeae` | Eklem, çift | 1835 | Articulationes metacarpophalangeae | Metacarpophalangeal joints |  |  |  |
| 317 | `ligamenta_metacarpophalangea_collateralia` | Bağ, çift | 1836 | Ligamenta metacarpophalangea collateralia | Collateral metacarpophalangeal ligaments |  |  |  |
| 318 | `ligamentum_metacarpeum_transversum_profundum` | Bağ, çift | 1838 | Ligamentum metacarpeum transversum profundum | Deep transverse metacarpal ligament |  | LA: Ligamentum metacarpale transversum profundum |  |
| 319 | `articulationes_interphalangeae_manus` | Eklem | 1839 | Articulationes interphalangeae manus | Interphalangeal joints of hand |  |  |  |
| 320 | `articulationes_interphalangeae_proximales_manus` | Eklem, çift | 1840 | Articulationes interphalangeae proximales manus | Proximal interphalangeal joints of hand |  |  |  |
| 321 | `articulationes_interphalangeae_distales_manus` | Eklem, çift | 1841 | Articulationes interphalangeae distales manus | Distal interphalangeal joints of hand |  |  |  |
| 322 | `ligamenta_interphalangea_collateralia_manus` | Bağ, çift | 1843 | Ligamenta interphalangea collateralia manus | Collateral interphalangeal ligaments of hand |  |  |  |
| 323 | `ligamenta_interphalangea_palmaria` | Bağ, çift | 1844 | Ligamenta interphalangea palmaria | Palmar interphalangeal ligaments |  |  |  |
| 324 | `juncturae_membri_inferioris` | Grup | 1845 | Juncturae membri inferioris | Joints of lower limb |  |  |  |
| 325 | `juncturae_cinguli_pelvici` | Grup | 1846 | Juncturae cinguli pelvici | Joints of pelvic girdle |  | LA: Juncturae cinguli membrorum inferiorum |  |
| 326 | `juncturae_fibrosae_cinguli_pelvici` | Grup | 1847 | Juncturae fibrosae cinguli pelvici | Fibrous joints of pelvic girdle |  | LA: Juncturae fibrosae cinguli membrorum inferiorum |  |
| 327 | `membrana_obturatoria` | Zar, çift | 1848 | Membrana obturatoria | Obturator membrane |  |  |  |
| 328 | `ligamentum_sacrotuberale` | Bağ, çift | 1850 | Ligamentum sacrotuberale | Sacrotuberous ligament |  | EN: Sacrotuberal ligament |  |
| 329 | `ligamentum_sacrospinale` | Bağ, çift | 1852 | Ligamentum sacrospinale | Sacrospinous ligament |  | EN: Sacrospinal ligament |  |
| 330 | `ligamentum_iliolumbale` | Bağ, çift | 1853 | Ligamentum iliolumbale | Iliolumbar ligament |  |  |  |
| 331 | `juncturae_cartilagineae_cinguli_pelvici` | Grup | 1854 | Juncturae cartilagineae cinguli pelvici | Cartilaginous joints of pelvic girdle |  | LA: Juncturae cartilagineae cinguli membrorum inferiorum |  |
| 332 | `symphysis_pubica` | Eklem | 1855 | Symphysis pubica | Pubic symphysis |  |  |  |
| 333 | `discus_interpubicus` | Kıkırdak | 1856 | Discus interpubicus | Interpubic disc |  | LA: Fibrocartilago interpubica · EN: Interpubic fibrocartilage |  |
| 334 | `ligamentum_pubicum_superius` | Bağ | 1857 | Ligamentum pubicum superius | Superior pubic ligament |  |  |  |
| 335 | `ligamentum_pubicum_inferius` | Bağ | 1858 | Ligamentum pubicum inferius | Inferior pubic ligament |  | EN: Arcuate pubic ligament |  |
| 336 | `articulationes_cinguli_pelvici` | Grup | 1860 | Articulationes cinguli pelvici | Synovial joints of pelvic girdle |  | LA: Juncturae synoviales cinguli pelvici |  |
| 337 | `articulatio_sacroiliaca` | Eklem | 1861 | Articulatio sacroiliaca | Sacro-iliac joint |  | EN: Sacroiliac joint |  |
| 338 | `ligamentum_sacroiliacum_anterius` | Bağ, çift | 1862 | Ligamentum sacroiliacum anterius | Anterior sacro-iliac ligament |  | EN: Anterior sacroiliac ligament |  |
| 339 | `ligamentum_sacroiliacum_interosseum` | Bağ, çift | 1863 | Ligamentum sacroiliacum interosseum | Interosseous sacro-iliac ligament |  | EN: Interosseous sacroiliac ligament |  |
| 340 | `ligamentum_sacroiliacum_posterius` | Bağ, çift | 1864 | Ligamentum sacroiliacum posterius | Posterior sacro-iliac ligament |  | EN: Posterior sacroiliac ligament |  |
| 341 | `juncturae_partis_liberae_membri_inferioris` | Grup | 1865 | Juncturae partis liberae membri inferioris | Joints of free lower limb |  | LA: Juncturae membri inferioris liberi |  |
| 342 | `juncturae_fibrosae_partis_liberae_membri_inferioris` | Grup | 1866 | Juncturae fibrosae partis liberae membri inferioris | Fibrous joints of free lower limb |  | LA: Juncturae fibrosae membri inferioris liberi |  |
| 343 | `membrana_interossea_cruris` | Zar, çift | 1867 | Membrana interossea cruris | Interosseous membrane of leg |  | LA: Junctura tibiofibularis intermedia · EN: Middle tibiofibular joint |  |
| 344 | `syndesmosis_tibiofibularis` | Eklem | 1868 | Syndesmosis tibiofibularis | Tibiofibular syndesmosis |  | LA: Junctura tibiofibularis inferior · EN: Inferior tibiofibular joint |  |
| 345 | `ligamentum_tibiofibulare_anterius` | Bağ, çift | 1869 | Ligamentum tibiofibulare anterius | Anterior tibiofibular ligament |  |  |  |
| 346 | `ligamentum_tibiofibulare_posterius` | Bağ, çift | 1870 | Ligamentum tibiofibulare posterius | Posterior tibiofibular ligament |  |  |  |
| 347 | `ligamentum_tibiofibulare_transversum` | Bağ, çift | 1871 | Ligamentum tibiofibulare transversum | Transverse tibiofibular ligament |  |  |  |
| 348 | `articulationes_partis_liberae_membri_inferioris` | Grup | 1872 | Articulationes partis liberae membri inferioris | Synovial joints of free lower limb |  | LA: Juncturae synoviales partis liberae membri inferioris |  |
| 349 | `articulatio_coxae` | Eklem, çift | 1873 | Articulatio coxae | Hip joint |  | LA: Articulatio coxofemoralis |  |
| 350 | `ligamentum_iliofemorale` | Bağ | 1875 | Ligamentum iliofemorale | Iliofemoral ligament |  |  |  |
| 351 | `pars_transversa_ligamenti_iliofemoralis` | Bağ, çift | 1876 | Pars transversa ligamenti iliofemoralis | Transverse part of iliofemoral ligament |  |  |  |
| 352 | `pars_descendens_ligamenti_iliofemoralis` | Bağ, çift | 1877 | Pars descendens ligamenti iliofemoralis | Descending part of iliofemoral ligament |  |  |  |
| 353 | `ligamentum_ischiofemorale` | Bağ, çift | 1878 | Ligamentum ischiofemorale | Ischiofemoral ligament |  |  |  |
| 354 | `ligamentum_pubofemorale` | Bağ, çift | 1879 | Ligamentum pubofemorale | Pubofemoral ligament |  |  |  |
| 355 | `labrum_acetabuli` | Kıkırdak, çift | 1880 | Labrum acetabuli | Acetabular labrum |  | EN: Glenoid labrum of hip |  |
| 356 | `ligamentum_transversum_acetabuli` | Bağ, çift | 1881 | Ligamentum transversum acetabuli | Transverse acetabular ligament |  |  |  |
| 357 | `ligamentum_capitis_femoris` | Bağ, çift | 1882 | Ligamentum capitis femoris | Ligament of head of femur |  | LA: Ligamentum capitis ossis femoris · EN: Ligamentum teres of femur |  |
| 358 | `articulatio_genus` | Eklem, çift | 1883 | Articulatio genus | Knee joint |  |  |  |
| 359 | `meniscus_lateralis` | Kıkırdak, çift | 1885 | Meniscus lateralis | Lateral meniscus |  |  |  |
| 360 | `meniscus_medialis` | Kıkırdak, çift | 1888 | Meniscus medialis | Medial meniscus |  |  |  |
| 361 | `ligamentum_transversum_genus` | Bağ, çift | 1889 | Ligamentum transversum genus | Transverse ligament of knee |  | EN: Transverse genicular ligament |  |
| 362 | `ligamentum_cruciatum_anterius` | Bağ, çift | 1890 | Ligamentum cruciatum anterius | Anterior cruciate ligament |  |  |  |
| 363 | `ligamentum_cruciatum_posterius` | Bağ, çift | 1891 | Ligamentum cruciatum posterius | Posterior cruciate ligament |  |  |  |
| 364 | `ligamentum_collaterale_fibulare` | Bağ, çift | 1895 | Ligamentum collaterale fibulare | Fibular collateral ligament |  | EN: Lateral collateral ligament of knee |  |
| 365 | `ligamentum_collaterale_tibiale` | Bağ | 1896 | Ligamentum collaterale tibiale | Tibial collateral ligament |  | EN: Medial collateral ligament of knee |  |
| 366 | `pars_superficialis_ligamenti_collateralis_tibialis` | Bağ, çift | 1897 | Pars superficialis ligamenti collateralis tibialis | Superficial part of tibial collateral ligament |  | EN: Superficial part of medial collateral ligament of knee |  |
| 367 | `pars_profunda_ligamenti_collateralis_tibialis` | Bağ, çift | 1898 | Pars profunda ligamenti collateralis tibialis | Deep part of tibial collateral ligament |  | EN: Deep part of medial collateral ligament of knee |  |
| 368 | `ligamentum_popliteum_obliquum` | Bağ, çift | 1899 | Ligamentum popliteum obliquum | Oblique popliteal ligament |  |  |  |
| 369 | `ligamentum_popliteum_arcuatum` | Bağ, çift | 1900 | Ligamentum popliteum arcuatum | Arcuate popliteal ligament |  |  |  |
| 370 | `ligamentum_meniscopatellare` | Bağ, çift | 1904 | Ligamentum meniscopatellare | Meniscopatellar ligament |  |  |  |
| 371 | `ligamentum_popliteofibulare` | Bağ, çift | 1906 | Ligamentum popliteofibulare | Popliteofibular ligament |  |  |  |
| 372 | `corpus_adiposum_infrapatellare` | Yapı, çift | 1908 | Corpus adiposum infrapatellare | Infrapatellar fat pad |  |  |  |
| 373 | `articulatio_tibiofibularis` | Eklem, çift | 1909 | Articulatio tibiofibularis | Superior tibiofibular joint |  | LA: Junctura tibiofibularis superior |  |
| 374 | `ligamentum_anterius_capitis_fibulae` | Bağ, çift | 1910 | Ligamentum anterius capitis fibulae | Anterior ligament of fibular head |  |  |  |
| 375 | `ligamentum_posterius_capitis_fibulae` | Bağ, çift | 1911 | Ligamentum posterius capitis fibulae | Posterior ligament of fibular head |  |  |  |
| 376 | `articulatio_talocruralis` | Eklem | 1912 | Articulatio talocruralis | Ankle joint |  |  |  |
| 377 | `ligamentum_collaterale_mediale_articulationis_talocruralis` | Bağ | 1913 | Ligamentum collaterale mediale articulationis talocruralis | Medial collateral ligament of ankle |  | LA: Ligamentum deltoideum · EN: Deltoid ligament |  |
| 378 | `ligamentum_tibionaviculare` | Bağ, çift | 1914 | Ligamentum tibionaviculare | Tibionavicular ligament |  | LA: Pars tibionavicularis · EN: Tibionavicular part |  |
| 379 | `ligamentum_calcaneotibiale` | Bağ, çift | 1915 | Ligamentum calcaneotibiale | Tibiocalcaneal ligament |  | LA: Pars tibiocalcanea · EN: Tibiocalcaneal part |  |
| 380 | `ligamentum_talotibiale_posterius` | Bağ, çift | 1917 | Ligamentum talotibiale posterius | Posterior tibiotalar ligament |  | LA: Pars tibiotalaris posterior · EN: Posterior tibiotalar part |  |
| 381 | `ligamentum_collaterale_laterale_articulationis_talocruralis` | Bağ | 1918 | Ligamentum collaterale laterale articulationis talocruralis | Lateral collateral ligament of ankle |  |  |  |
| 382 | `ligamentum_talofibulare_anterius` | Bağ, çift | 1919 | Ligamentum talofibulare anterius | Anterior talofibular ligament |  |  |  |
| 383 | `ligamentum_talofibulare_posterius` | Bağ, çift | 1920 | Ligamentum talofibulare posterius | Posterior talofibular ligament |  |  |  |
| 384 | `ligamentum_calcaneofibulare` | Bağ, çift | 1921 | Ligamentum calcaneofibulare | Calcaneofibular ligament |  |  |  |
| 385 | `articulationes_pedis` | Grup | 1922 | Articulationes pedis | Joints of foot |  |  |  |
| 386 | `articulationes_intertarseae` | Eklem | 1923 | Articulationes intertarseae | Intertarsal joints |  | LA: Articulationes intertarsales; Articulationes tarsi · EN: Tarsal joints |  |
| 387 | `ligamentum_talocalcaneum_laterale` | Bağ, çift | 1925 | Ligamentum talocalcaneum laterale | Lateral talocalcaneal ligament |  |  |  |
| 388 | `ligamentum_talocalcaneum_mediale` | Bağ, çift | 1926 | Ligamentum talocalcaneum mediale | Medial talocalcaneal ligament |  |  |  |
| 389 | `ligamentum_talocalcaneum_posterius` | Bağ, çift | 1927 | Ligamentum talocalcaneum posterius | Posterior talocalcaneal ligament |  |  |  |
| 390 | `ligamentum_talocalcaneum_interosseum` | Bağ, çift | 1928 | Ligamentum talocalcaneum interosseum | Talocalcaneal interosseous ligament |  |  |  |
| 391 | `ligamentum_talocalcaneum_anterius` | Bağ, çift | 1929 | Ligamentum talocalcaneum anterius | Anterior talocalcaneal ligament |  | LA: Ligamentum cervicale · EN: Cervical ligament |  |
| 392 | `ligamentum_calcaneonaviculare` | Bağ, çift | 1932 | Ligamentum calcaneonaviculare | Calcaneonavicular ligament |  |  |  |
| 393 | `ligamentum_calcaneocuboideum` | Bağ, çift | 1933 | Ligamentum calcaneocuboideum | Calcaneocuboid ligament |  |  |  |
| 394 | `ligamentum_plantare_longum` | Bağ, çift | 1934 | Ligamentum plantare longum | Long plantar ligament |  |  |  |
| 395 | `ligamentum_talonaviculare` | Bağ, çift | 1936 | Ligamentum talonaviculare | Talonavicular ligament |  |  |  |
| 396 | `ligamentum_calcaneonaviculare_plantare` | Bağ, çift | 1937 | Ligamentum calcaneonaviculare plantare | Plantar calcaneonavicular ligament |  | EN: Spring ligament |  |
| 397 | `ligamentum_calcaneocuboideum_dorsale` | Bağ, çift | 1939 | Ligamentum calcaneocuboideum dorsale | Dorsal calcaneocuboid ligament |  |  |  |
| 398 | `ligamentum_calcaneocuboideum_plantare` | Bağ, çift | 1940 | Ligamentum calcaneocuboideum plantare | Plantar calcaneocuboid ligament |  | EN: Short plantar ligament |  |
| 399 | `ligamenta_cuneonavicularia_dorsalia` | Bağ, çift | 1942 | Ligamenta cuneonavicularia dorsalia | Dorsal cuneonavicular ligaments |  |  |  |
| 400 | `ligamenta_cuneonavicularia_plantaria` | Bağ, çift | 1943 | Ligamenta cuneonavicularia plantaria | Plantar cuneonavicular ligaments |  |  |  |
| 401 | `ligamentum_cuneocuboideum_interosseum` | Bağ, çift | 1945 | Ligamentum cuneocuboideum interosseum | Cuneocuboid interosseous ligament |  |  |  |
| 402 | `ligamentum_cuneocuboideum_dorsale` | Bağ, çift | 1946 | Ligamentum cuneocuboideum dorsale | Dorsal cuneocuboid ligament |  |  |  |
| 403 | `ligamentum_cuneocuboideum_plantare` | Bağ, çift | 1947 | Ligamentum cuneocuboideum plantare | Plantar cuneocuboid ligament |  |  |  |
| 404 | `ligamentum_cuboideonaviculare_dorsale` | Bağ, çift | 1949 | Ligamentum cuboideonaviculare dorsale | Dorsal cuboideonavicular ligament |  |  |  |
| 405 | `ligamentum_cuboideonaviculare_plantare` | Bağ, çift | 1950 | Ligamentum cuboideonaviculare plantare | Plantar cuboideonavicular ligament |  |  |  |
| 406 | `ligamenta_intercuneiformia_interossea` | Bağ, çift | 1952 | Ligamenta intercuneiformia interossea | Intercuneiform interosseous ligaments |  |  |  |
| 407 | `ligamenta_intercuneiformia_dorsalia` | Bağ, çift | 1953 | Ligamenta intercuneiformia dorsalia | Dorsal intercuneiform ligaments |  |  |  |
| 408 | `ligamenta_intercuneiformia_plantaria` | Bağ, çift | 1954 | Ligamenta intercuneiformia plantaria | Plantar intercuneiform ligaments |  |  |  |
| 409 | `articulationes_tarsometatarseae` | Eklem | 1955 | Articulationes tarsometatarseae | Tarsometatarsal joints |  | LA: Articulationes tarsometatarsales |  |
| 410 | `ligamenta_tarsometatarsea_dorsalia` | Bağ, çift | 1956 | Ligamenta tarsometatarsea dorsalia | Dorsal tarsometatarsal ligaments |  | LA: Ligamenta tarsometatarsalia dorsalia |  |
| 411 | `ligamenta_tarsometatarsea_plantaria` | Bağ, çift | 1957 | Ligamenta tarsometatarsea plantaria | Plantar tarsometatarsal ligaments |  | LA: Ligamenta tarsometatarsalia plantaria |  |
| 412 | `ligamenta_cuneometatarsea_interossea` | Bağ, çift | 1958 | Ligamenta cuneometatarsea interossea | Cuneometatarsal interosseous ligaments |  | LA: Ligamenta cuneometatarsalia interossea |  |
| 413 | `articulationes_intermetatarseae` | Eklem | 1959 | Articulationes intermetatarseae | Intermetatarsal joints |  | LA: Articulationes intermetatarsales |  |
| 414 | `ligamenta_metatarsea_interossea` | Bağ, çift | 1960 | Ligamenta metatarsea interossea | Metatarsal interosseous ligaments |  | LA: Ligamenta metatarsalia interossea |  |
| 415 | `ligamenta_metatarsea_dorsalia` | Bağ, çift | 1961 | Ligamenta metatarsea dorsalia | Dorsal metatarsal ligaments |  | LA: Ligamenta metatarsalia dorsalia |  |
| 416 | `ligamenta_metatarsea_plantaria` | Bağ, çift | 1962 | Ligamenta metatarsea plantaria | Plantar metatarsal ligaments |  | LA: Ligamenta metatarsalia plantaria |  |
| 417 | `ligamentum_intersesamoideum` | Bağ, çift | 1963 | Ligamentum intersesamoideum | Intersesamoid ligament |  |  |  |
| 418 | `articulationes_metatarsophalangeae` | Eklem, çift | 1964 | Articulationes metatarsophalangeae | Metatarsophalangeal joints |  |  |  |
| 419 | `ligamenta_metatarsophalangea_collateralia` | Bağ, çift | 1965 | Ligamenta metatarsophalangea collateralia | Collateral metatarsophalangeal ligaments |  |  |  |
| 420 | `ligamenta_metatarsophalangea_plantaria` | Bağ, çift | 1966 | Ligamenta metatarsophalangea plantaria | Plantar metatarsophalangeal ligaments |  |  |  |
| 421 | `ligamentum_metatarseum_transversum_profundum` | Bağ, çift | 1967 | Ligamentum metatarseum transversum profundum | Deep transverse metatarsal ligament |  | LA: Ligamentum metatarsale transversum profundum |  |
| 422 | `articulationes_interphalangeae_pedis` | Eklem | 1968 | Articulationes interphalangeae pedis | Interphalangeal joints of foot |  |  |  |
| 423 | `articulationes_interphalangeae_proximales_pedis` | Eklem, çift | 1969 | Articulationes interphalangeae proximales pedis | Proximal interphalangeal joints of foot |  |  |  |
| 424 | `articulationes_interphalangeae_distales_pedis` | Eklem, çift | 1970 | Articulationes interphalangeae distales pedis | Distal interphalangeal joints of foot |  |  |  |
| 425 | `articulatio_interphalangea_hallucis` | Eklem, çift | 1971 | Articulatio interphalangea hallucis | Interphalangeal joint of great toe |  |  |  |
| 426 | `ligamenta_interphalangea_collateralia_pedis` | Bağ, çift | 1972 | Ligamenta interphalangea collateralia pedis | Collateral interphalangeal ligaments of foot |  |  |  |
| 427 | `ligamenta_interphalangea_plantaria` | Bağ, çift | 1973 | Ligamenta interphalangea plantaria | Plantar interphalangeal ligaments |  |  |  |

## Systema musculare

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 428 | `systema_musculare` | Grup | 1974 | Systema musculare | Muscular system |  |  |  |
| 429 | `pars_cranialis_systematis_muscularis` | Grup | 2039 | Pars cranialis systematis muscularis | Cranial part of muscular system |  |  |  |
| 430 | `musculi_capitis` | Grup | 2040 | Musculi capitis | Muscles of head |  |  |  |
| 431 | `musculi_externi_bulbi_oculi` | Grup | 2041 | Musculi externi bulbi oculi | Extra-ocular muscles |  | EN: Extraocular muscles; Extrinsic muscles of eyeball |  |
| 432 | `rectus_superior` | Kas, çift | 2042 | Musculus rectus superior | Superior rectus muscle |  |  |  |
| 433 | `rectus_inferior` | Kas, çift | 2043 | Musculus rectus inferior | Inferior rectus muscle |  |  |  |
| 434 | `rectus_medialis` | Kas, çift | 2044 | Musculus rectus medialis | Medial rectus muscle |  |  |  |
| 435 | `rectus_lateralis_bulbi_oculi` | Kas, çift | 2045 | Musculus rectus lateralis bulbi oculi | Lateral rectus muscle |  | LA: Musculus rectus lateralis |  |
| 436 | `anulus_tendineus_communis` | Tendon, çift | 2047 | Anulus tendineus communis | Common tendinous ring |  | EN: Common anular tendon |  |
| 437 | `obliquus_superior_bulbi_oculi` | Kas, çift | 2048 | Musculus obliquus superior bulbi oculi | Superior oblique muscle |  | LA: Musculus obliquus superior |  |
| 438 | `trochlea_musculi_obliqui_superioris` | Tendon, çift | 2049 | Trochlea musculi obliqui superioris | Trochlea of superior oblique muscle |  |  |  |
| 439 | `obliquus_inferior_bulbi_oculi` | Kas, çift | 2051 | Musculus obliquus inferior bulbi oculi | Inferior oblique muscle |  | LA: Musculus obliquus inferior |  |
| 440 | `levator_palpebrae_superioris` | Kas, çift | 2052 | Levator palpebrae superioris | Levator palpebrae superioris |  | LA: Musculus levator palpebrae superioris · EN: Levator palpebrae superioris muscle |  |
| 441 | `musculi_superficiales_capitis` | Grup | 2053 | Musculi superficiales capitis | Superficial muscles of head |  |  |  |
| 442 | `epicranius` | Kas | 2054 | Musculus epicranius | Epicranius muscle |  |  |  |
| 443 | `frontalis` | Kas, çift | 2056 | Musculus frontalis | Frontalis muscle |  | LA: Venter frontalis musculi occipitofrontalis; Venter frontalis musculi epicranii · EN: Frontal belly of occipitofrontalis muscle; Frontal belly of epicranius muscle |  |
| 444 | `occipitalis` | Kas, çift | 2057 | Musculus occipitalis | Occipitalis muscle |  | LA: Venter occipitalis musculi occipitofrontalis; Venter occipitalis musculi epicranii · EN: Occipital belly of occipitofrontalis muscle; Occipital belly of epicranius muscle |  |
| 445 | `temporoparietalis` | Kas, çift | 2058 | Musculus temporoparietalis | Temporoparietalis muscle |  |  |  |
| 446 | `galea_aponeurotica` | Tendon | 2059 | Galea aponeurotica | Epicranial aponeurosis |  | LA: Aponeurosis epicranialis |  |
| 447 | `musculi_faciales` | Grup | 2060 | Musculi faciales | Facial muscles |  | LA: Musculi faciei |  |
| 448 | `procerus` | Kas, çift | 2061 | Musculus procerus | Procerus muscle |  |  |  |
| 449 | `nasalis` | Kas, çift | 2062 | Musculus nasalis | Nasalis muscle |  |  |  |
| 450 | `depressor_septi_nasi` | Kas, çift | 2065 | Depressor septi nasi | Depressor septi nasi |  | LA: Musculus depressor septi nasi · EN: Depressor septi nasi muscle |  |
| 451 | `orbicularis_oculi` | Kas | 2066 | Musculus orbicularis oculi | Orbicularis oculi muscle |  |  |  |
| 452 | `pars_palpebralis_musculi_orbicularis_oculi` | Kas bölümü, çift | 2067 | Pars palpebralis musculi orbicularis oculi | Palpebral part of orbicularis oculi |  |  |  |
| 453 | `pars_orbitalis_musculi_orbicularis_oculi` | Kas bölümü, çift | 2070 | Pars orbitalis musculi orbicularis oculi | Orbital part of orbicularis oculi |  |  |  |
| 454 | `corrugator_supercilii` | Kas, çift | 2071 | Corrugator supercilii | Corrugator supercilii |  | LA: Musculus corrugator supercilii · EN: Corrugator supercilii muscle |  |
| 455 | `orbicularis_oris` | Kas | 2073 | Musculus orbicularis oris | Orbicularis oris muscle |  |  |  |
| 456 | `depressor_anguli_oris` | Kas, çift | 2076 | Depressor anguli oris | Depressor anguli oris |  | LA: Musculus depressor anguli oris · EN: Depressor anguli oris muscle |  |
| 457 | `risorius` | Kas, çift | 2078 | Musculus risorius | Risorius muscle |  |  |  |
| 458 | `zygomaticus_major` | Kas, çift | 2079 | Musculus zygomaticus major | Zygomaticus major muscle |  |  |  |
| 459 | `zygomaticus_minor` | Kas, çift | 2080 | Musculus zygomaticus minor | Zygomaticus minor muscle |  |  |  |
| 460 | `levator_labii_superioris` | Kas, çift | 2081 | Levator labii superioris | Levator labii superioris |  | LA: Musculus levator labii superioris · EN: Levator labii superioris muscle |  |
| 461 | `levator_nasolabialis` | Kas, çift | 2082 | Levator nasolabialis | Levator nasolabialis |  | LA: Musculus levator nasolabialis; Musculus levator labii superioris alaeque nasi · EN: Levator nasolabialis muscle; Levator labii superioris alaeque nasi muscle |  |
| 462 | `depressor_labii_inferioris` | Kas, çift | 2083 | Depressor labii inferioris | Depressor labii inferioris |  | LA: Musculus depressor labii inferioris · EN: Depressor labii inferioris muscle; Quadratus labii inferioris muscle |  |
| 463 | `levator_anguli_oris` | Kas, çift | 2084 | Levator anguli oris | Levator anguli oris |  | LA: Musculus levator anguli oris · EN: Levator anguli oris muscle |  |
| 464 | `bucinator` | Kas, çift | 2086 | Bucinator | Bucinator |  | LA: Musculus bucinator; Musculus buccinator · EN: Bucinator muscle; Buccinator muscle |  |
| 465 | `mentalis` | Kas, çift | 2087 | Musculus mentalis | Mentalis muscle |  |  |  |
| 466 | `musculi_masticatorii` | Grup | 2104 | Musculi masticatorii | Masticatory muscles |  | EN: Muscles of mastication |  |
| 467 | `masseter` | Kas | 2105 | Masseter | Masseter |  | LA: Musculus masseter · EN: Masseter muscle |  |
| 468 | `pars_superficialis_masseteris` | Kas bölümü, çift | 2106 | Pars superficialis masseteris | Superficial part of masseter |  |  |  |
| 469 | `pars_profunda_masseteris` | Kas bölümü, çift | 2107 | Pars profunda masseteris | Deep part of masseter |  |  |  |
| 470 | `temporalis` | Kas, çift | 2108 | Musculus temporalis | Temporalis muscle |  | EN: Temporal muscle |  |
| 471 | `pterygoideus_lateralis` | Kas | 2109 | Musculus pterygoideus lateralis | Lateral pterygoid muscle |  |  |  |
| 472 | `caput_superius_musculi_pterygoidei_lateralis` | Kas bölümü, çift | 2110 | Caput superius musculi pterygoidei lateralis | Superior head of lateral pterygoid muscle |  | EN: Upper head of lateral pterygoid muscle; Sphenomeniscus muscle |  |
| 473 | `caput_inferius_musculi_pterygoidei_lateralis` | Kas bölümü, çift | 2111 | Caput inferius musculi pterygoidei lateralis | Inferior head of lateral pterygoid muscle |  | EN: Lower head of lateral pterygoid muscle |  |
| 474 | `pterygoideus_medialis` | Kas, çift | 2113 | Musculus pterygoideus medialis | Medial pterygoid muscle |  |  |  |
| 475 | `musculi_linguae` | Grup | 2116 | Musculi linguae | Muscles of tongue |  |  |  |
| 476 | `genioglossus` | Kas, çift | 2117 | Musculus genioglossus | Genioglossus muscle |  |  |  |
| 477 | `hyoglossus` | Kas, çift | 2118 | Musculus hyoglossus | Hyoglossus muscle |  |  |  |
| 478 | `musculi_palati_mollis` | Grup | 2126 | Musculi palati mollis | Muscles of soft palate |  | LA: Musculi palati mollis et faucium |  |
| 479 | `palatopharyngeus` | Kas, çift | 2132 | Musculus palatopharyngeus | Palatopharyngeus muscle |  |  |  |
| 480 | `pars_cervicalis_systematis_muscularis` | Grup | 2145 | Pars cervicalis systematis muscularis | Cervical part of muscular system |  |  |  |
| 481 | `musculi_colli` | Grup | 2146 | Musculi colli | Muscles of neck |  | LA: Musculi cervicales |  |
| 482 | `platysma` | Kas, çift | 2147 | Platysma | Platysma |  | EN: Platysma muscle |  |
| 483 | `longus_colli` | Kas, çift | 2148 | Musculus longus colli | Longus colli muscle |  | LA: Musculus longus cervicis · EN: Longus cervicis muscle |  |
| 484 | `longus_capitis` | Kas, çift | 2149 | Musculus longus capitis | Longus capitis muscle |  |  |  |
| 485 | `rectus_anterior_capitis` | Kas, çift | 2150 | Musculus rectus anterior capitis | Rectus anterior capitis muscle |  | LA: Musculus rectus capitis anterior · EN: Rectus capitis anterior muscle |  |
| 486 | `rectus_lateralis_capitis` | Kas, çift | 2151 | Musculus rectus lateralis capitis | Rectus lateralis capitis muscle |  | LA: Musculus rectus capitis lateralis · EN: Rectus capitis lateralis muscle |  |
| 487 | `scalenus_anterior` | Kas, çift | 2152 | Musculus scalenus anterior | Scalenus anterior muscle |  | EN: Anterior scalene muscle |  |
| 488 | `scalenus_medius` | Kas, çift | 2153 | Musculus scalenus medius | Scalenus medius muscle |  | EN: Middle scalene muscle |  |
| 489 | `scalenus_posterior` | Kas, çift | 2154 | Musculus scalenus posterior | Scalenus posterior muscle |  | EN: Posterior scalene muscle |  |
| 490 | `sternocleidomastoideus` | Kas, çift | 2156 | Musculus sternocleidomastoideus | Sternocleidomastoid muscle |  |  |  |
| 491 | `musculi_suprahyoidei` | Grup | 2159 | Musculi suprahyoidei | Suprahyoid muscles |  |  |  |
| 492 | `digastricus` | Kas | 2160 | Musculus digastricus | Digastric muscle |  |  |  |
| 493 | `venter_anterior_musculi_digastrici` | Kas bölümü, çift | 2161 | Venter anterior musculi digastrici | Anterior belly of digastric muscle |  |  |  |
| 494 | `tendo_intermedius_musculi_digastrici` | Tendon, çift | 2162 | Tendo intermedius musculi digastrici | Intermediate tendon of digastric muscle |  |  |  |
| 495 | `venter_posterior_musculi_digastrici` | Kas bölümü, çift | 2163 | Venter posterior musculi digastrici | Posterior belly of digastric muscle |  |  |  |
| 496 | `stylohyoideus` | Kas, çift | 2164 | Musculus stylohyoideus | Stylohyoid muscle |  |  |  |
| 497 | `mylohyoideus` | Kas, çift | 2165 | Musculus mylohyoideus | Mylohyoid muscle |  |  |  |
| 498 | `geniohyoideus` | Kas, çift | 2166 | Musculus geniohyoideus | Geniohyoid muscle |  |  |  |
| 499 | `musculi_infrahyoidei` | Grup | 2167 | Musculi infrahyoidei | Infrahyoid muscles |  | EN: Strap muscles |  |
| 500 | `sternohyoideus` | Kas, çift | 2168 | Musculus sternohyoideus | Sternohyoid muscle |  |  |  |
| 501 | `omohyoideus` | Kas, çift | 2169 | Musculus omohyoideus | Omohyoid muscle |  |  |  |
| 502 | `sternothyreoideus` | Kas, çift | 2173 | Musculus sternothyreoideus | Sternothyroid muscle |  | LA: Musculus sternothyroideus |  |
| 503 | `thyreohyoideus` | Kas, çift | 2174 | Musculus thyreohyoideus | Thyrohyoid muscle |  | LA: Musculus thyrohyoideus |  |
| 504 | `musculi_pharyngis` | Grup | 2176 | Musculi pharyngis | Pharyngeal muscles |  | LA: Tunica muscularis pharyngis · EN: Muscle layer of pharynx |  |
| 505 | `constrictor_superior_pharyngis` | Kas, çift | 2179 | Constrictor superior pharyngis | Superior pharyngeal constrictor |  | LA: Musculus constrictor superior pharyngis · EN: Superior constrictor muscle of pharynx |  |
| 506 | `constrictor_medius_pharyngis` | Kas, çift | 2184 | Constrictor medius pharyngis | Middle pharyngeal constrictor |  | LA: Musculus constrictor medius pharyngis · EN: Middle constrictor muscle of pharynx |  |
| 507 | `constrictor_inferior_pharyngis` | Kas, çift | 2187 | Constrictor inferior pharyngis | Inferior pharyngeal constrictor |  | LA: Musculus constrictor inferior pharyngis · EN: Inferior constrictor muscle of pharynx |  |
| 508 | `stylopharyngeus` | Kas, çift | 2190 | Musculus stylopharyngeus | Stylopharyngeus muscle |  |  |  |
| 509 | `musculi_laryngis` | Grup | 2192 | Musculi laryngis | Laryngeal muscles |  |  |  |
| 510 | `cricothyreoideus` | Kas | 2193 | Musculus cricothyreoideus | Cricothyroid muscle |  | LA: Musculus cricothyroideus |  |
| 511 | `pars_recta_musculi_cricothyreoidei` | Kas bölümü, çift | 2194 | Pars recta musculi cricothyreoidei | Straight part of cricothyroid muscle |  |  |  |
| 512 | `pars_obliqua_musculi_cricothyreoidei` | Kas bölümü, çift | 2195 | Pars obliqua musculi cricothyreoidei | Oblique part of cricothyroid muscle |  |  |  |
| 513 | `cricoarytenoideus_posterior` | Kas, çift | 2196 | Musculus cricoarytenoideus posterior | Posterior crico-arytenoid muscle |  | EN: Posterior cricoarytenoid muscle |  |
| 514 | `cricoarytenoideus_lateralis` | Kas, çift | 2198 | Musculus cricoarytenoideus lateralis | Lateral crico-arytenoid muscle |  | EN: Lateral cricoarytenoid muscle |  |
| 515 | `thyreoarytenoideus` | Kas | 2199 | Musculus thyreoarytenoideus | Thyro-arytenoid muscle |  | LA: Musculus thyroarytenoideus · EN: Thyroarytenoid muscle |  |
| 516 | `pars_externa_musculi_thyreoarytenoidei` | Kas bölümü, çift | 2200 | Pars externa musculi thyreoarytenoidei | External part of thyro-arytenoid muscle |  | EN: External part of thyroarytenoid muscle; Lateral part of thyroarytenoid muscle |  |
| 517 | `pars_thyreoepiglottica_musculi_thyreoarytenoidei` | Kas bölümü, çift | 2201 | Pars thyreoepiglottica musculi thyreoarytenoidei | Thyro-epiglottic part of thyro-arytenoid muscle |  | LA: Pars thyroepiglottica musculi thyroarytenoidei · EN: Thyroepiglottic part of thyroarytenoid muscle |  |
| 518 | `pars_aryepiglottica_musculi_arytenoidei_obliqui` | Kas bölümü, çift | 2204 | Pars aryepiglottica musculi arytenoidei obliqui | Ary-epiglottic part of oblique arytenoid muscle |  | EN: Aryepiglottic part of oblique arytenoid muscle |  |
| 519 | `arytenoideus_transversus` | Kas | 2205 | Musculus arytenoideus transversus | Transverse arytenoid muscle |  |  |  |
| 520 | `pars_dorsalis_systematis_muscularis` | Grup | 2224 | Pars dorsalis systematis muscularis | Dorsal part of muscular system |  |  |  |
| 521 | `musculi_hypaxiales_dorsi` | Grup | 2225 | Musculi hypaxiales dorsi | Hypaxial muscles of back |  |  |  |
| 522 | `trapezius` | Kas | 2226 | Musculus trapezius | Trapezius muscle |  |  |  |
| 523 | `pars_descendens_musculi_trapezii` | Kas bölümü, çift | 2227 | Pars descendens musculi trapezii | Descending part of trapezius muscle |  | EN: Superior part of trapezius muscle |  |
| 524 | `pars_transversa_musculi_trapezii` | Kas bölümü, çift | 2228 | Pars transversa musculi trapezii | Transverse part of trapezius muscle |  | EN: Middle part of trapezius muscle |  |
| 525 | `pars_ascendens_musculi_trapezii` | Kas bölümü, çift | 2229 | Pars ascendens musculi trapezii | Ascending part of trapezius muscle |  | EN: Inferior part of trapezius muscle |  |
| 526 | `latissimus_dorsi` | Kas, çift | 2231 | Musculus latissimus dorsi | Latissimus dorsi muscle |  |  |  |
| 527 | `rhomboideus_major` | Kas, çift | 2232 | Musculus rhomboideus major | Rhomboid major muscle |  |  |  |
| 528 | `rhomboideus_minor` | Kas, çift | 2233 | Musculus rhomboideus minor | Rhomboid minor muscle |  |  |  |
| 529 | `levator_scapulae` | Kas, çift | 2234 | Levator scapulae | Levator scapulae |  | LA: Musculus levator scapulae · EN: Levator scapulae muscle |  |
| 530 | `serratus_posterior_inferior` | Kas, çift | 2235 | Musculus serratus posterior inferior | Serratus posterior inferior muscle |  |  |  |
| 531 | `serratus_posterior_superior` | Kas, çift | 2236 | Musculus serratus posterior superior | Serratus posterior superior muscle |  |  |  |
| 532 | `partes_dorsales_musculorum_intertransversariorum_lateralium_lumborum` | Kas, çift | 2240 | Partes dorsales musculorum intertransversariorum lateralium lumborum | Dorsal parts of lateral intertransversarii lumborum muscles |  | EN: Posterior parts of lateral intertransversarii lumborum muscles |  |
| 533 | `partes_ventrales_musculorum_intertransversariorum_lateralium_lumborum` | Kas, çift | 2241 | Partes ventrales musculorum intertransversariorum lateralium lumborum | Ventral parts of lateral intertransversarii lumborum muscles |  | EN: Anterior parts of lateral intertransversarii lumborum muscles |  |
| 534 | `musculi_epaxiales` | Grup | 2247 | Musculi epaxiales | Epaxial muscles |  | LA: Musculi dorsi proprii · EN: Muscles of back proper; Deep back muscles; True back muscles |  |
| 535 | `musculi_suboccipitales` | Grup | 2248 | Musculi suboccipitales | Suboccipital muscles |  |  |  |
| 536 | `rectus_posterior_major_capitis` | Kas, çift | 2249 | Musculus rectus posterior major capitis | Rectus posterior major capitis muscle |  | LA: Musculus rectus capitis posterior major · EN: Rectus capitis posterior major muscle |  |
| 537 | `rectus_posterior_minor_capitis` | Kas, çift | 2250 | Musculus rectus posterior minor capitis | Rectus posterior minor capitis muscle |  | LA: Musculus rectus capitis posterior minor · EN: Rectus capitis posterior minor muscle |  |
| 538 | `obliquus_superior_capitis` | Kas, çift | 2251 | Musculus obliquus superior capitis | Obliquus superior capitis muscle |  | LA: Musculus obliquus capitis superior · EN: Obliquus capitis superior muscle |  |
| 539 | `obliquus_inferior_capitis` | Kas, çift | 2252 | Musculus obliquus inferior capitis | Obliquus inferior capitis muscle |  | LA: Musculus obliquus capitis inferior · EN: Obliquus capitis inferior muscle |  |
| 540 | `erector_spinae` | Kas | 2254 | Erector spinae | Erector spinae |  | LA: Musculus erector spinae · EN: Erector spinae muscle; Sacrospinalis muscle |  |
| 541 | `musculi_iliocostales` | Grup | 2257 | Musculi iliocostales | Iliocostalis muscles |  | LA: Musculus iliocostalis · EN: Iliocostalis muscle |  |
| 542 | `iliocostalis_lumborum` | Kas, çift | 2258 | Musculus iliocostalis lumborum | Iliocostalis lumborum muscle |  | LA: Divisio lateralis erectoris spinae lumborum · EN: Lateral division of lumbar erector spinae |  |
| 543 | `iliocostalis_thoracis` | Kas, çift | 2260 | Musculus iliocostalis thoracis | Iliocostalis thoracis muscle |  |  |  |
| 544 | `iliocostalis_colli` | Kas, çift | 2261 | Musculus iliocostalis colli | Iliocostalis colli muscle |  | LA: Musculus iliocostalis cervicis · EN: Iliocostalis cervicis muscle |  |
| 545 | `musculi_longissimi` | Grup | 2262 | Musculi longissimi | Longissimus muscles |  | LA: Musculus longissimus · EN: Longissimus muscle |  |
| 546 | `longissimus_thoracis` | Kas, çift | 2263 | Musculus longissimus thoracis | Longissimus thoracis muscle |  |  |  |
| 547 | `longissimus_colli` | Kas, çift | 2265 | Musculus longissimus colli | Longissimus colli muscle |  | LA: Musculus longissimus cervicis · EN: Longissimus cervicis muscle |  |
| 548 | `longissimus_capitis` | Kas, çift | 2266 | Musculus longissimus capitis | Longissimus capitis muscle |  |  |  |
| 549 | `musculi_spinales` | Grup | 2267 | Musculi spinales | Spinalis muscles |  | LA: Musculus spinalis · EN: Spinalis muscle |  |
| 550 | `spinalis_thoracis` | Kas, çift | 2268 | Musculus spinalis thoracis | Spinalis thoracis muscle |  |  |  |
| 551 | `spinalis_colli` | Kas, çift | 2269 | Musculus spinalis colli | Spinalis colli muscle |  | LA: Musculus spinalis cervicis · EN: Spinalis cervicis muscle |  |
| 552 | `spinalis_capitis` | Kas, çift | 2270 | Musculus spinalis capitis | Spinalis capitis muscle |  |  |  |
| 553 | `musculi_spinotransversales` | Grup | 2271 | Musculi spinotransversales | Spinotransversales muscles |  |  |  |
| 554 | `musculi_splenii` | Grup | 2272 | Musculi splenii | Splenius muscles |  | LA: Musculus splenius · EN: Splenius muscle |  |
| 555 | `splenius_capitis` | Kas, çift | 2273 | Musculus splenius capitis | Splenius capitis muscle |  |  |  |
| 556 | `splenius_colli` | Kas, çift | 2274 | Musculus splenius colli | Splenius colli muscle |  | LA: Musculus splenius cervicis · EN: Splenius cervicis muscle |  |
| 557 | `musculi_transversospinales` | Grup | 2275 | Musculi transversospinales | Transversospinal muscles |  | EN: Transversospinales muscles |  |
| 558 | `musculi_multifidi` | Grup | 2276 | Musculi multifidi | Multifidus muscles |  | LA: Musculus multifidus · EN: Multifidus muscle |  |
| 559 | `multifidus_lumborum` | Kas, çift | 2277 | Musculus multifidus lumborum | Multifidus lumborum muscle |  |  |  |
| 560 | `multifidus_thoracis` | Kas, çift | 2278 | Musculus multifidus thoracis | Multifidus thoracis muscle |  |  |  |
| 561 | `multifidus_colli` | Kas, çift | 2279 | Musculus multifidus colli | Multifidus colli muscle |  | LA: Musculus multifidus cervicis · EN: Multifidus cervicis muscle |  |
| 562 | `musculi_semispinales` | Grup | 2280 | Musculi semispinales | Semispinalis muscles |  | LA: Musculus semispinalis · EN: Semispinalis muscle |  |
| 563 | `semispinalis_thoracis` | Kas, çift | 2281 | Musculus semispinalis thoracis | Semispinalis thoracis muscle |  |  |  |
| 564 | `semispinalis_colli` | Kas, çift | 2282 | Musculus semispinalis colli | Semispinalis colli muscle |  | LA: Musculus semispinalis cervicis · EN: Semispinalis cervicis muscle |  |
| 565 | `rotatores` | Kas, çift | 2284 | Rotatores | Rotatores |  | LA: Musculi rotatores · EN: Rotator muscles |  |
| 566 | `musculi_interspinales` | Grup | 2290 | Musculi interspinales | Interspinales muscles |  |  |  |
| 567 | `musculi_interspinales_lumborum` | Kas, çift | 2291 | Musculi interspinales lumborum | Interspinales lumborum muscles |  |  |  |
| 568 | `musculi_interspinales_thoracis` | Kas, çift | 2292 | Musculi interspinales thoracis | Interspinales thoracis muscles |  |  |  |
| 569 | `musculi_interspinales_colli` | Kas, çift | 2293 | Musculi interspinales colli | Interspinales colli muscles |  | LA: Musculi interspinales cervicis · EN: Interspinales cervicis muscles |  |
| 570 | `pars_thoracica_systematis_muscularis` | Grup | 2298 | Pars thoracica systematis muscularis | Thoracic part of muscular system |  |  |  |
| 571 | `musculi_thoracis` | Grup | 2299 | Musculi thoracis | Muscles of thorax |  |  |  |
| 572 | `pectoralis_major` | Kas | 2301 | Musculus pectoralis major | Pectoralis major muscle |  |  |  |
| 573 | `pars_clavicularis_musculi_pectoralis_majoris` | Kas bölümü, çift | 2302 | Pars clavicularis musculi pectoralis majoris | Clavicular head of pectoralis major muscle |  |  |  |
| 574 | `pars_sternocostalis_musculi_pectoralis_majoris` | Kas bölümü, çift | 2303 | Pars sternocostalis musculi pectoralis majoris | Sternocostal head of pectoralis major muscle |  |  |  |
| 575 | `pars_abdominalis_musculi_pectoralis_majoris` | Kas bölümü, çift | 2304 | Pars abdominalis musculi pectoralis majoris | Abdominal part of pectoralis major muscle |  |  |  |
| 576 | `pectoralis_minor` | Kas, çift | 2305 | Musculus pectoralis minor | Pectoralis minor muscle |  |  |  |
| 577 | `subclavius` | Kas, çift | 2306 | Musculus subclavius | Subclavius muscle |  |  |  |
| 578 | `serratus_anterior` | Kas, çift | 2307 | Musculus serratus anterior | Serratus anterior muscle |  |  |  |
| 579 | `levatores_costarum` | Grup | 2308 | Levatores costarum | Levatores costarum |  | LA: Musculi levatores costarum · EN: Levatores costarum muscles; Levator costae muscles |  |
| 580 | `levatores_longi_costarum` | Kas, çift | 2309 | Levatores longi costarum | Levatores longi costarum |  | LA: Musculi levatores costarum longi · EN: Levatores costarum longi muscles |  |
| 581 | `levatores_breves_costarum` | Kas, çift | 2310 | Levatores breves costarum | Levatores breves costarum |  | LA: Musculi levatores costarum breves · EN: Levatores costarum breves muscles |  |
| 582 | `musculi_intercostales_externi` | Kas, çift | 2311 | Musculi intercostales externi | External intercostal muscles |  |  |  |
| 583 | `musculi_intercostales_interni` | Kas, çift | 2312 | Musculi intercostales interni | Internal intercostal muscles |  |  |  |
| 584 | `musculi_intercostales_intimi` | Kas, çift | 2313 | Musculi intercostales intimi | Innermost intercostal muscles |  |  |  |
| 585 | `transversus_thoracis` | Kas, çift | 2315 | Musculus transversus thoracis | Transversus thoracis muscle |  |  |  |
| 586 | `diaphragma` | Kas | 2327 | Diaphragma | Diaphragm |  | LA: Diaphragma thoracicum · EN: Thoracic diaphragm |  |
| 587 | `pars_abdominalis_systematis_muscularis` | Grup | 2355 | Pars abdominalis systematis muscularis | Abdominal part of muscular system |  |  |  |
| 588 | `musculi_abdominis` | Grup | 2356 | Musculi abdominis | Muscles of abdomen |  |  |  |
| 589 | `rectus_abdominis` | Kas, çift | 2357 | Musculus rectus abdominis | Rectus abdominis muscle |  |  |  |
| 590 | `pyramidalis` | Kas, çift | 2363 | Musculus pyramidalis | Pyramidalis muscle |  |  |  |
| 591 | `obliquus_externus_abdominis` | Kas, çift | 2364 | Musculus obliquus externus abdominis | External abdominal oblique muscle |  | EN: External oblique muscle |  |
| 592 | `ligamentum_inguinale` | Fasya, çift | 2365 | Ligamentum inguinale | Inguinal ligament |  | LA: Arcus inguinalis |  |
| 593 | `obliquus_internus_abdominis` | Kas, çift | 2373 | Musculus obliquus internus abdominis | Internal abdominal oblique muscle |  | EN: Internal oblique muscle |  |
| 594 | `transversus_abdominis` | Kas, çift | 2375 | Musculus transversus abdominis | Transversus abdominis muscle |  | EN: Transverse abdominal muscle |  |
| 595 | `linea_alba` | Fasya | 2377 | Linea alba | Linea alba |  |  |  |
| 596 | `quadratus_lumborum` | Kas, çift | 2382 | Musculus quadratus lumborum | Quadratus lumborum muscle |  |  |  |
| 597 | `pars_pelvica_systematis_muscularis` | Grup | 2396 | Pars pelvica systematis muscularis | Pelvic part of muscular system |  |  |  |
| 598 | `musculi_pelvis` | Grup | 2397 | Musculi pelvis | Muscles of pelvis |  |  |  |
| 599 | `diaphragma_pelvis` | Grup | 2402 | Diaphragma pelvis | Pelvic diaphragm |  | EN: Pelvic floor |  |
| 600 | `levator_ani` | Kas | 2403 | Levator ani | Levator ani |  | LA: Musculus levator ani · EN: Levator ani muscle |  |
| 601 | `iliococcygeus` | Kas, çift | 2404 | Musculus iliococcygeus | Iliococcygeus muscle |  |  |  |
| 602 | `pubococcygeus` | Kas, çift | 2405 | Musculus pubococcygeus | Pubococcygeus muscle |  |  |  |
| 603 | `puboanalis` | Kas, çift | 2406 | Musculus puboanalis | Pubo-analis muscle |  | LA: Musculus puborectalis · EN: Puboanalis muscle; Puborectalis muscle |  |
| 604 | `arcus_tendineus_levatoris_ani` | Tendon, çift | 2434 | Arcus tendineus levatoris ani | Tendinous arch of levator ani |  | EN: Tendinous arch of levator ani muscle |  |
| 605 | `coccygeus` | Kas, çift | 2412 | Musculus coccygeus | Coccygeus muscle |  | LA: Musculus ischiococcygeus · EN: Ischiococcygeus muscle |  |
| 606 | `musculi_perinei` | Grup | 2413 | Musculi perinei | Perineal muscles |  |  |  |
| 607 | `sphincter_externus_ani` | Kas | 2426 | Sphincter externus ani | External anal sphincter |  | LA: Musculus sphincter ani externus · EN: External anal sphincter muscle |  |
| 608 | `systema_musculare_membri_superioris` | Grup | 2449 | Systema musculare membri superioris | Muscular system of upper limb |  |  |  |
| 609 | `musculi_membri_superioris` | Grup | 2450 | Musculi membri superioris | Muscles of upper limb |  |  |  |
| 610 | `musculi_scapulohumerales` | Grup | 2451 | Musculi scapulohumerales | Scapulohumeral muscles |  |  |  |
| 611 | `deltoideus` | Kas | 2452 | Musculus deltoideus | Deltoid muscle |  |  |  |
| 612 | `pars_clavicularis_musculi_deltoidei` | Kas bölümü, çift | 2453 | Pars clavicularis musculi deltoidei | Clavicular part of deltoid muscle |  |  |  |
| 613 | `pars_acromialis_musculi_deltoidei` | Kas bölümü, çift | 2454 | Pars acromialis musculi deltoidei | Acromial part of deltoid muscle |  |  |  |
| 614 | `pars_spinalis_scapularis_musculi_deltoidei` | Kas bölümü, çift | 2455 | Pars spinalis scapularis musculi deltoidei | Scapular spinal part of deltoid muscle |  | LA: Pars spinalis musculi deltoidei · EN: Spinal part of deltoid muscle |  |
| 615 | `musculi_cuffiae_musculotendineae` | Grup | 2456 | Musculi cuffiae musculotendineae | Rotator cuff muscles |  | LA: Musculi manicae rotatoriae |  |
| 616 | `supraspinatus` | Kas, çift | 2457 | Musculus supraspinatus | Supraspinatus muscle |  |  |  |
| 617 | `infraspinatus` | Kas, çift | 2458 | Musculus infraspinatus | Infraspinatus muscle |  |  |  |
| 618 | `teres_minor` | Kas, çift | 2459 | Musculus teres minor | Teres minor muscle |  |  |  |
| 619 | `subscapularis` | Kas, çift | 2460 | Musculus subscapularis | Subscapularis muscle |  |  |  |
| 620 | `teres_major` | Kas, çift | 2462 | Musculus teres major | Teres major muscle |  |  |  |
| 621 | `compartimentum_anterius_brachii` | Grup | 2463 | Compartimentum anterius brachii | Anterior compartment of arm |  | LA: Compartimentum flexorium brachii · EN: Flexor compartment of arm |  |
| 622 | `biceps_brachii` | Kas | 2464 | Musculus biceps brachii | Biceps brachii muscle |  |  |  |
| 623 | `caput_longum_musculi_bicipitis_brachii` | Kas bölümü, çift | 2465 | Caput longum musculi bicipitis brachii | Long head of biceps brachii |  |  |  |
| 624 | `caput_breve_musculi_bicipitis_brachii` | Kas bölümü, çift | 2466 | Caput breve musculi bicipitis brachii | Short head of biceps brachii |  |  |  |
| 625 | `coracobrachialis` | Kas, çift | 2468 | Musculus coracobrachialis | Coracobrachialis muscle |  |  |  |
| 626 | `brachialis` | Kas, çift | 2469 | Musculus brachialis | Brachialis muscle |  |  |  |
| 627 | `compartimentum_posterius_brachii` | Grup | 2470 | Compartimentum posterius brachii | Posterior compartment of arm |  | LA: Compartimentum extensorium brachii · EN: Extensor compartment of arm |  |
| 628 | `triceps_brachii` | Kas | 2471 | Musculus triceps brachii | Triceps brachii muscle |  |  |  |
| 629 | `caput_longum_musculi_tricipitis_brachii` | Kas bölümü, çift | 2472 | Caput longum musculi tricipitis brachii | Long head of triceps brachii |  |  |  |
| 630 | `caput_laterale_musculi_tricipitis_brachii` | Kas bölümü, çift | 2473 | Caput laterale musculi tricipitis brachii | Lateral head of triceps brachii |  |  |  |
| 631 | `caput_mediale_musculi_tricipitis_brachii` | Kas bölümü, çift | 2474 | Caput mediale musculi tricipitis brachii | Medial head of triceps brachii |  | LA: Caput profundum musculi tricipitis brachii · EN: Deep head of triceps brachii |  |
| 632 | `compartimentum_anterius_antebrachii` | Grup | 2476 | Compartimentum anterius antebrachii | Anterior compartment of forearm |  | LA: Compartimentum flexorium antebrachii · EN: Flexor compartment of forearm |  |
| 633 | `pars_superficialis_compartimenti_anterioris_antebrachii` | Grup | 2477 | Pars superficialis compartimenti anterioris antebrachii | Superficial part of anterior compartment of forearm |  |  |  |
| 634 | `pronator_teres` | Kas | 2478 | Pronator teres | Pronator teres |  | LA: Musculus pronator teres · EN: Pronator teres muscle |  |
| 635 | `caput_superficiale_pronatoris_teretis` | Kas bölümü, çift | 2479 | Caput superficiale pronatoris teretis | Superficial head of pronator teres |  | LA: Caput humerale pronatoris teretis · EN: Humeral head of pronator teres |  |
| 636 | `caput_profundum_pronatoris_teretis` | Kas bölümü, çift | 2480 | Caput profundum pronatoris teretis | Deep head of pronator teres |  | LA: Caput ulnare pronatoris teretis · EN: Ulnar head of pronator teres |  |
| 637 | `flexor_radialis_carpi` | Kas, çift | 2481 | Flexor radialis carpi | Flexor carpi radialis |  | LA: Musculus flexor carpi radialis · EN: Flexor carpi radialis muscle |  |
| 638 | `palmaris_longus` | Kas, çift | 2482 | Musculus palmaris longus | Palmaris longus muscle |  |  |  |
| 639 | `flexor_ulnaris_carpi` | Kas | 2483 | Flexor ulnaris carpi | Flexor carpi ulnaris |  | LA: Musculus flexor carpi ulnaris · EN: Flexor carpi ulnaris muscle |  |
| 640 | `caput_humerale_flexoris_ulnaris_carpi` | Kas bölümü, çift | 2484 | Caput humerale flexoris ulnaris carpi | Humeral head of flexor carpi ulnaris |  |  |  |
| 641 | `caput_ulnare_flexoris_ulnaris_carpi` | Kas bölümü, çift | 2485 | Caput ulnare flexoris ulnaris carpi | Ulnar head of flexor carpi ulnaris |  |  |  |
| 642 | `flexor_superficialis_digitorum` | Kas | 2486 | Flexor superficialis digitorum | Flexor digitorum superficialis |  | LA: Musculus flexor digitorum superficialis · EN: Flexor digitorum superficialis muscle; Flexor digitorum sublimis |  |
| 643 | `caput_humeroulnare_flexoris_superficialis_digitorum` | Kas bölümü, çift | 2487 | Caput humeroulnare flexoris superficialis digitorum | Humero-ulnar head of flexor digitorum superficialis |  | EN: Humeroulnar head of flexor digitorum superficialis |  |
| 644 | `caput_radiale_flexoris_superficialis_digitorum` | Kas bölümü, çift | 2488 | Caput radiale flexoris superficialis digitorum | Radial head of flexor digitorum superficialis |  |  |  |
| 645 | `pars_profunda_compartimenti_anterioris_antebrachii` | Grup | 2490 | Pars profunda compartimenti anterioris antebrachii | Deep part of anterior compartment of forearm |  |  |  |
| 646 | `flexor_profundus_digitorum` | Kas, çift | 2491 | Flexor profundus digitorum | Flexor digitorum profundus |  | LA: Musculus flexor digitorum profundus · EN: Flexor digitorum profundus muscle |  |
| 647 | `flexor_longus_pollicis` | Kas, çift | 2492 | Flexor longus pollicis | Flexor pollicis longus |  | LA: Musculus flexor pollicis longus · EN: Flexor pollicis longus muscle |  |
| 648 | `pronator_quadratus` | Kas, çift | 2493 | Pronator quadratus | Pronator quadratus |  | LA: Musculus pronator quadratus · EN: Pronator quadratus muscle |  |
| 649 | `compartimentum_posterius_antebrachii` | Grup | 2494 | Compartimentum posterius antebrachii | Posterior compartment of forearm |  | LA: Compartimentum extensorium antebrachii · EN: Extensor compartment of forearm |  |
| 650 | `pars_superficialis_compartimenti_posterioris_antebrachii` | Grup | 2495 | Pars superficialis compartimenti posterioris antebrachii | Superficial part of posterior compartment of forearm |  |  |  |
| 651 | `brachioradialis` | Kas, çift | 2496 | Musculus brachioradialis | Brachioradialis muscle |  |  |  |
| 652 | `extensor_radialis_longus_carpi` | Kas, çift | 2497 | Extensor radialis longus carpi | Extensor carpi radialis longus |  | LA: Musculus extensor carpi radialis longus · EN: Extensor carpi radialis longus muscle |  |
| 653 | `extensor_radialis_brevis_carpi` | Kas, çift | 2499 | Extensor radialis brevis carpi | Extensor carpi radialis brevis |  | LA: Musculus extensor carpi radialis brevis · EN: Extensor carpi radialis brevis muscle |  |
| 654 | `extensor_digitorum` | Kas, çift | 2500 | Extensor digitorum | Extensor digitorum |  | LA: Musculus extensor digitorum · EN: Extensor digitorum muscle |  |
| 655 | `extensor_digiti_minimi` | Kas, çift | 2506 | Extensor digiti minimi | Extensor digiti minimi |  | LA: Musculus extensor digiti minimi · EN: Extensor digiti minimi muscle |  |
| 656 | `extensor_ulnaris_carpi` | Kas | 2507 | Extensor ulnaris carpi | Extensor carpi ulnaris |  | LA: Musculus extensor carpi ulnaris · EN: Extensor carpi ulnaris muscle |  |
| 657 | `caput_humerale_extensoris_ulnaris_carpi` | Kas bölümü, çift | 2508 | Caput humerale extensoris ulnaris carpi | Humeral head of extensor carpi ulnaris |  |  |  |
| 658 | `caput_ulnare_extensoris_ulnaris_carpi` | Kas bölümü, çift | 2509 | Caput ulnare extensoris ulnaris carpi | Ulnar head of extensor carpi ulnaris |  |  |  |
| 659 | `anconeus` | Kas, çift | 2510 | Musculus anconeus | Anconeus muscle |  |  |  |
| 660 | `pars_profunda_compartimenti_posterioris_antebrachii` | Grup | 2511 | Pars profunda compartimenti posterioris antebrachii | Deep part of posterior compartment of forearm |  |  |  |
| 661 | `supinator` | Kas, çift | 2512 | Supinator | Supinator |  | LA: Musculus supinator · EN: Supinator muscle |  |
| 662 | `extensor_indicis` | Kas, çift | 2515 | Extensor indicis | Extensor indicis |  | LA: Musculus extensor indicis · EN: Extensor indicis muscle |  |
| 663 | `extensor_longus_pollicis` | Kas, çift | 2516 | Extensor longus pollicis | Extensor pollicis longus |  | LA: Musculus extensor pollicis longus · EN: Extensor pollicis longus muscle |  |
| 664 | `abductor_longus_pollicis` | Kas, çift | 2517 | Abductor longus pollicis | Abductor pollicis longus |  | LA: Musculus abductor pollicis longus · EN: Abductor pollicis longus muscle |  |
| 665 | `extensor_brevis_pollicis` | Kas, çift | 2518 | Extensor brevis pollicis | Extensor pollicis brevis |  | LA: Musculus extensor pollicis brevis · EN: Extensor pollicis brevis muscle |  |
| 666 | `musculi_manus` | Grup | 2519 | Musculi manus | Muscles of hand |  |  |  |
| 667 | `abductor_brevis_pollicis` | Kas, çift | 2521 | Abductor brevis pollicis | Abductor pollicis brevis |  | LA: Musculus abductor pollicis brevis · EN: Abductor pollicis brevis muscle |  |
| 668 | `flexor_brevis_pollicis` | Kas | 2522 | Flexor brevis pollicis | Flexor pollicis brevis |  | LA: Musculus flexor pollicis brevis · EN: Flexor pollicis brevis muscle |  |
| 669 | `caput_superficiale_flexoris_brevis_pollicis` | Kas bölümü, çift | 2523 | Caput superficiale flexoris brevis pollicis | Superficial head of flexor pollicis brevis |  |  |  |
| 670 | `caput_profundum_flexoris_brevis_pollicis` | Kas bölümü, çift | 2524 | Caput profundum flexoris brevis pollicis | Deep head of flexor pollicis brevis |  |  |  |
| 671 | `opponens_pollicis` | Kas, çift | 2525 | Musculus opponens pollicis | Opponens pollicis muscle |  |  |  |
| 672 | `adductor_pollicis` | Kas | 2526 | Adductor pollicis | Adductor pollicis |  | LA: Musculus adductor pollicis · EN: Adductor pollicis muscle |  |
| 673 | `caput_obliquum_adductoris_pollicis` | Kas bölümü, çift | 2527 | Caput obliquum adductoris pollicis | Oblique head of adductor pollicis |  |  |  |
| 674 | `caput_transversum_adductoris_pollicis` | Kas bölümü, çift | 2528 | Caput transversum adductoris pollicis | Transverse head of adductor pollicis |  |  |  |
| 675 | `abductor_digiti_minimi_manus` | Kas, çift | 2529 | Abductor digiti minimi manus | Abductor digiti minimi of hand |  | LA: Musculus abductor digiti minimi manus · EN: Abductor digiti minimi muscle of hand |  |
| 676 | `flexor_digiti_minimi_manus` | Kas, çift | 2530 | Flexor digiti minimi manus | Flexor digiti minimi of hand |  | LA: Musculus flexor digiti minimi brevis manus · EN: Flexor digiti minimi brevis muscle of hand |  |
| 677 | `opponens_digiti_minimi_manus` | Kas, çift | 2531 | Musculus opponens digiti minimi manus | Opponens digiti minimi muscle of hand |  |  |  |
| 678 | `musculi_lumbricales_manus` | Kas, çift | 2532 | Musculi lumbricales manus | Lumbrical muscles of hand |  | LA: Musculi lumbricales I-IV manus · EN: Lumbricals of hand; Lumbrical muscles 1-4 of hand |  |
| 679 | `musculi_interossei_dorsales_manus` | Kas, çift | 2533 | Musculi interossei dorsales manus | Dorsal interossei muscles of hand |  | LA: Musculi interossei dorsales I-IV manus · EN: Dorsal interossei muscles 1-4 of hand |  |
| 680 | `musculi_interossei_palmares` | Kas, çift | 2534 | Musculi interossei palmares | Palmar interossei muscles |  | LA: Musculi interossei palmares I-III · EN: Palmar interossei muscles 1-3 |  |
| 681 | `bursae_membri_superioris` | Grup | 2554 | Bursae membri superioris | Bursae of upper limb |  |  |  |
| 682 | `bursa_subtendinea_musculi_trapezii` | Bursa, çift | 2555 | Bursa subtendinea musculi trapezii | Subtendinous bursa of trapezius muscle |  |  |  |
| 683 | `bursa_subcutanea_acromialis` | Bursa, çift | 2556 | Bursa subcutanea acromialis | Subcutaneous acromial bursa |  |  |  |
| 684 | `bursa_subacromialis` | Bursa, çift | 2557 | Bursa subacromialis | Subacromial bursa |  |  |  |
| 685 | `bursa_subdeltoidea` | Bursa, çift | 2558 | Bursa subdeltoidea | Subdeltoid bursa |  |  |  |
| 686 | `bursa_musculi_coracobrachialis` | Bursa, çift | 2559 | Bursa musculi coracobrachialis | Coracobrachial bursa |  |  |  |
| 687 | `bursa_subtendinea_musculi_infraspinati` | Bursa, çift | 2560 | Bursa subtendinea musculi infraspinati | Subtendinous bursa of infraspinatus muscle |  |  |  |
| 688 | `bursa_subtendinea_musculi_teretis_majoris` | Bursa, çift | 2562 | Bursa subtendinea musculi teretis majoris | Subtendinous bursa of teres major muscle |  |  |  |
| 689 | `bursa_subtendinea_musculi_tricipitis_brachii` | Bursa, çift | 2566 | Bursa subtendinea musculi tricipitis brachii | Subtendinous bursa of triceps brachii muscle |  |  |  |
| 690 | `bursa_bicipitoradialis` | Bursa, çift | 2567 | Bursa bicipitoradialis | Bicipitoradial bursa |  |  |  |
| 691 | `vaginae_tendinum_membri_superioris` | Grup | 2569 | Vaginae tendinum membri superioris | Tendon sheaths of upper limb |  |  |  |
| 692 | `vaginae_carpeae_tendinum` | Grup | 2571 | Vaginae carpeae tendinum | Carpal tendon sheaths |  | LA: Vaginae tendinum carpales |  |
| 693 | `vaginae_carpeae_palmares_tendinum` | Grup | 2572 | Vaginae carpeae palmares tendinum | Palmar carpal tendon sheaths |  | LA: Vaginae tendinum carpales palmares |  |
| 694 | `vagina_communis_tendinum_flexorum` | Tendon kılıfı, çift | 2575 | Vagina communis tendinum flexorum | Common flexor tendon sheath |  | LA: Vagina communis tendinum musculorum flexorum · EN: Ulnar bursa |  |
| 695 | `vaginae_carpeae_dorsales_tendinum` | Grup | 2576 | Vaginae carpeae dorsales tendinum | Dorsal carpal tendon sheaths |  | LA: Vaginae tendinum carpales dorsales |  |
| 696 | `vagina_tendinum_abductoris_longi_et_extensoris_brevis_pollicis` | Tendon kılıfı, çift | 2577 | Vagina tendinum abductoris longi et extensoris brevis pollicis | Tendon sheath of abductor pollicis longus and extensor pollicis brevis |  | LA: Vagina tendinum musculorum abductoris pollicis longi et extensoris pollicis brevis · EN: Tendon sheath of abductor pollicis longus and extensor pollicis brevis muscles |  |
| 697 | `vagina_tendinum_extensorum_radialium_carpi` | Tendon kılıfı, çift | 2578 | Vagina tendinum extensorum radialium carpi | Tendon sheath of extensors carpi radialis |  | LA: Vagina tendinum musculorum extensorum carpi radialium · EN: Tendon sheath of extensor carpi radialis muscles |  |
| 698 | `vagina_tendinum_extensoris_digitorum_et_extensoris_indicis` | Tendon kılıfı, çift | 2580 | Vagina tendinum extensoris digitorum et extensoris indicis | Tendon sheath of extensor digitorum and extensor indicis |  | LA: Vagina tendinum musculorum extensoris digitorum et extensoris indicis · EN: Tendon sheath of extensor digitorum and extensor indicis muscles |  |
| 699 | `vaginae_tendinum_digitorum_manus` | Grup | 2583 | Vaginae tendinum digitorum manus | Tendon sheaths of digits of hand |  |  |  |
| 700 | `pars_cruciformis_vaginae_fibrosae_digiti_manus` | Fasya, çift | 2586 | Pars cruciformis vaginae fibrosae digiti manus | Cruciform part of fibrous sheath of digit of hand |  | LA: Pars cruciformis I-III · EN: Cruciform part 1-3; C band 1-3 |  |
| 701 | `vaginae_synoviales_digitorum_manus` | Tendon kılıfı, çift | 2587 | Vaginae synoviales digitorum manus | Synovial sheaths of digits of hand |  | LA: Vaginae synoviales tendinum digitorum manus |  |
| 702 | `systema_musculare_membri_inferioris` | Grup | 2591 | Systema musculare membri inferioris | Muscular system of lower limb |  |  |  |
| 703 | `musculi_membri_inferioris` | Grup | 2592 | Musculi membri inferioris | Muscles of lower limb |  |  |  |
| 704 | `iliopsoas` | Kas | 2593 | Iliopsoas | Iliopsoas muscle |  | LA: Musculus iliopsoae |  |
| 705 | `iliacus` | Kas, çift | 2594 | Musculus iliacus | Iliacus muscle |  |  |  |
| 706 | `psoas_major` | Kas, çift | 2595 | Psoas major | Psoas major |  | LA: Musculus major psoae · EN: Psoas major muscle |  |
| 707 | `musculi_glutei_superficiales` | Grup | 2597 | Musculi glutei superficiales | Superficial gluteal muscles |  |  |  |
| 708 | `gluteus_maximus` | Kas, çift | 2598 | Musculus gluteus maximus | Gluteus maximus muscle |  |  |  |
| 709 | `gluteus_medius` | Kas, çift | 2599 | Musculus gluteus medius | Gluteus medius muscle |  |  |  |
| 710 | `gluteus_minimus` | Kas, çift | 2600 | Musculus gluteus minimus | Gluteus minimus muscle |  |  |  |
| 711 | `tensor_fasciae_latae` | Kas, çift | 2602 | Tensor fasciae latae | Tensor fasciae latae |  | LA: Musculus tensor fasciae latae · EN: Tensor fasciae latae muscle; Tensor of fascia lata |  |

## Fasciae

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 712 | `tractus_iliotibialis` | Fasya, çift | 2690 | Tractus iliotibialis | Iliotibial tract |  | EN: Iliotibial band |  |

## Systema musculare

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 713 | `musculi_glutei_profundi` | Grup | 2603 | Musculi glutei profundi | Deep gluteal muscles |  | LA: Rotatores laterales femoris · EN: Lateral rotators of thigh |  |
| 714 | `piriformis` | Kas, çift | 2604 | Musculus piriformis | Piriformis muscle |  |  |  |
| 715 | `obturator_internus` | Kas, çift | 2605 | Obturator internus | Obturator internus |  | LA: Musculus obturatorius internus · EN: Obturator internus muscle |  |
| 716 | `gemellus_superior` | Kas, çift | 2606 | Musculus gemellus superior | Superior gemellus muscle |  | EN: Gemellus superior muscle |  |
| 717 | `gemellus_inferior` | Kas, çift | 2607 | Musculus gemellus inferior | Inferior gemellus muscle |  | EN: Gemellus inferior muscle |  |
| 718 | `quadratus_femoris` | Kas, çift | 2608 | Musculus quadratus femoris | Quadratus femoris muscle |  |  |  |
| 719 | `compartimentum_anterius_femoris` | Grup | 2609 | Compartimentum anterius femoris | Anterior compartment of thigh |  | LA: Compartimentum extensorium femoris · EN: Extensor compartment of thigh |  |
| 720 | `sartorius` | Kas, çift | 2610 | Musculus sartorius | Sartorius muscle |  |  |  |
| 721 | `quadriceps_femoris` | Kas | 2613 | Musculus quadriceps femoris | Quadriceps femoris muscle |  |  |  |
| 722 | `rectus_femoris` | Kas, çift | 2614 | Musculus rectus femoris | Rectus femoris muscle |  |  |  |
| 723 | `vastus_lateralis` | Kas, çift | 2618 | Musculus vastus lateralis | Vastus lateralis muscle |  |  |  |
| 724 | `vastus_intermedius` | Kas, çift | 2619 | Musculus vastus intermedius | Vastus intermedius muscle |  |  |  |
| 725 | `vastus_medialis` | Kas, çift | 2620 | Musculus vastus medialis | Vastus medialis muscle |  |  |  |
| 726 | `retinaculum_mediale_patellae` | Fasya, çift | 2623 | Retinaculum mediale patellae | Medial patellar retinaculum |  |  |  |
| 727 | `retinaculum_laterale_patellae` | Fasya, çift | 2624 | Retinaculum laterale patellae | Lateral patellar retinaculum |  |  |  |
| 728 | `compartimentum_mediale_femoris` | Grup | 2626 | Compartimentum mediale femoris | Medial compartment of thigh |  | LA: Compartimentum adductorium femoris · EN: Adductor compartment of thigh |  |
| 729 | `pectineus` | Kas, çift | 2627 | Musculus pectineus | Pectineus muscle |  |  |  |
| 730 | `adductor_longus` | Kas, çift | 2628 | Adductor longus | Adductor longus |  | LA: Musculus adductor longus · EN: Adductor longus muscle |  |
| 731 | `adductor_brevis` | Kas, çift | 2629 | Adductor brevis | Adductor brevis |  | LA: Musculus adductor brevis · EN: Adductor brevis muscle |  |
| 732 | `adductor_magnus` | Kas, çift | 2630 | Adductor magnus | Adductor magnus |  | LA: Musculus adductor magnus · EN: Adductor magnus muscle |  |
| 733 | `adductor_minimus` | Kas bölümü, çift | 2632 | Adductor minimus | Adductor minimus |  | LA: Musculus adductor minimus · EN: Adductor minimus muscle |  |
| 734 | `gracilis` | Kas, çift | 2635 | Musculus gracilis | Gracilis muscle |  |  |  |
| 735 | `obturator_externus` | Kas, çift | 2636 | Obturator externus | Obturator externus |  | LA: Musculus obturatorius externus · EN: Obturator externus muscle |  |
| 736 | `compartimentum_posterius_femoris` | Grup | 2637 | Compartimentum posterius femoris | Posterior compartment of thigh |  | LA: Compartimentum flexorium femoris · EN: Flexor compartment of thigh |  |
| 737 | `biceps_femoris` | Kas | 2638 | Musculus biceps femoris | Biceps femoris muscle |  |  |  |
| 738 | `caput_longum_musculi_bicipitis_femoris` | Kas bölümü, çift | 2639 | Caput longum musculi bicipitis femoris | Long head of biceps femoris |  |  |  |
| 739 | `caput_breve_musculi_bicipitis_femoris` | Kas bölümü, çift | 2640 | Caput breve musculi bicipitis femoris | Short head of biceps femoris |  |  |  |
| 740 | `semitendinosus` | Kas, çift | 2641 | Musculus semitendinosus | Semitendinosus muscle |  |  |  |
| 741 | `semimembranosus` | Kas, çift | 2642 | Musculus semimembranosus | Semimembranosus muscle |  |  |  |
| 742 | `compartimentum_anterius_cruris` | Grup | 2643 | Compartimentum anterius cruris | Anterior compartment of leg |  | LA: Compartimentum extensorium cruris · EN: Extensor compartment of leg |  |
| 743 | `tibialis_anterior` | Kas, çift | 2644 | Musculus tibialis anterior | Tibialis anterior muscle |  |  |  |
| 744 | `extensor_longus_digitorum` | Kas, çift | 2645 | Extensor longus digitorum | Extensor digitorum longus |  | LA: Musculus extensor digitorum longus · EN: Extensor digitorum longus muscle |  |
| 745 | `fibularis_tertius` | Kas, çift | 2649 | Musculus fibularis tertius | Fibularis tertius muscle |  |  |  |
| 746 | `extensor_longus_hallucis` | Kas, çift | 2650 | Extensor longus hallucis | Extensor hallucis longus |  | LA: Musculus extensor hallucis longus · EN: Extensor hallucis longus muscle |  |
| 747 | `compartimentum_laterale_cruris` | Grup | 2651 | Compartimentum laterale cruris | Lateral compartment of leg |  | LA: Compartimentum fibulare cruris · EN: Fibular compartment of leg |  |
| 748 | `fibularis_longus` | Kas, çift | 2652 | Musculus fibularis longus | Fibularis longus muscle |  |  |  |
| 749 | `fibularis_brevis` | Kas, çift | 2653 | Musculus fibularis brevis | Fibularis brevis muscle |  |  |  |
| 750 | `compartimentum_posterius_cruris` | Grup | 2654 | Compartimentum posterius cruris | Posterior compartment of leg |  | LA: Compartimentum flexorium cruris · EN: Flexor compartment of leg |  |
| 751 | `pars_superficialis_compartimenti_posterioris_cruris` | Grup | 2655 | Pars superficialis compartimenti posterioris cruris | Superficial part of posterior compartment of leg |  | LA: Pars gastrocnemialis; Pars tricipitalis |  |
| 752 | `triceps_surae` | Kas | 2656 | Musculus triceps surae | Triceps surae muscle |  |  |  |
| 753 | `gastrocnemius` | Kas | 2657 | Musculus gastrocnemius | Gastrocnemius muscle |  |  |  |
| 754 | `caput_laterale_musculi_gastrocnemii` | Kas bölümü, çift | 2658 | Caput laterale musculi gastrocnemii | Lateral head of gastrocnemius |  |  |  |
| 755 | `caput_mediale_musculi_gastrocnemii` | Kas bölümü, çift | 2659 | Caput mediale musculi gastrocnemii | Medial head of gastrocnemius |  |  |  |
| 756 | `soleus` | Kas, çift | 2660 | Musculus soleus | Soleus muscle |  |  |  |
| 757 | `tendo_calcaneus` | Tendon, çift | 2662 | Tendo calcaneus | Calcaneal tendon |  |  |  |
| 758 | `plantaris` | Kas, çift | 2663 | Musculus plantaris | Plantaris muscle |  |  |  |
| 759 | `pars_profunda_compartimenti_posterioris_cruris` | Grup | 2664 | Pars profunda compartimenti posterioris cruris | Deep part of posterior compartment of leg |  | LA: Pars solealis |  |
| 760 | `popliteus` | Kas, çift | 2665 | Musculus popliteus | Popliteus muscle |  |  |  |
| 761 | `tibialis_posterior` | Kas, çift | 2666 | Musculus tibialis posterior | Tibialis posterior muscle |  |  |  |
| 762 | `flexor_longus_digitorum` | Kas, çift | 2667 | Flexor longus digitorum | Flexor digitorum longus |  | LA: Musculus flexor digitorum longus · EN: Flexor digitorum longus muscle |  |
| 763 | `flexor_longus_hallucis` | Kas, çift | 2668 | Flexor longus hallucis | Flexor hallucis longus |  | LA: Musculus flexor hallucis longus · EN: Flexor hallucis longus muscle |  |
| 764 | `musculi_pedis` | Grup | 2669 | Musculi pedis | Muscles of foot |  |  |  |
| 765 | `extensor_brevis_hallucis` | Kas, çift | 2670 | Extensor brevis hallucis | Extensor hallucis brevis |  | LA: Musculus extensor hallucis brevis · EN: Extensor hallucis brevis muscle |  |
| 766 | `extensor_brevis_digitorum` | Kas, çift | 2671 | Extensor brevis digitorum | Extensor digitorum brevis |  | LA: Musculus extensor digitorum brevis · EN: Extensor digitorum brevis muscle |  |
| 767 | `abductor_hallucis` | Kas, çift | 2672 | Abductor hallucis | Abductor hallucis |  | LA: Musculus abductor hallucis · EN: Abductor hallucis muscle |  |
| 768 | `flexor_brevis_hallucis` | Kas | 2673 | Flexor brevis hallucis | Flexor hallucis brevis |  | LA: Musculus flexor hallucis brevis · EN: Flexor hallucis brevis muscle |  |
| 769 | `caput_mediale_flexoris_brevis_hallucis` | Kas bölümü, çift | 2674 | Caput mediale flexoris brevis hallucis | Medial head of flexor hallucis brevis |  |  |  |
| 770 | `caput_laterale_flexoris_brevis_hallucis` | Kas bölümü, çift | 2675 | Caput laterale flexoris brevis hallucis | Lateral head of flexor hallucis brevis |  |  |  |
| 771 | `adductor_hallucis` | Kas | 2676 | Adductor hallucis | Adductor hallucis |  | LA: Musculus adductor hallucis · EN: Adductor hallucis muscle |  |
| 772 | `caput_obliquum_adductoris_hallucis` | Kas bölümü, çift | 2677 | Caput obliquum adductoris hallucis | Oblique head of adductor hallucis |  |  |  |
| 773 | `caput_transversum_adductoris_hallucis` | Kas bölümü, çift | 2678 | Caput transversum adductoris hallucis | Transverse head of adductor hallucis |  |  |  |
| 774 | `abductor_digiti_minimi_pedis` | Kas, çift | 2679 | Abductor digiti minimi pedis | Abductor digiti minimi of foot |  | LA: Musculus abductor digiti minimi pedis · EN: Abductor digiti minimi muscle of foot |  |
| 775 | `opponens_digiti_minimi_pedis` | Kas, çift | 2681 | Musculus opponens digiti minimi pedis | Opponens digiti minimi muscle of foot |  |  |  |
| 776 | `flexor_digiti_minimi_pedis` | Kas, çift | 2682 | Flexor digiti minimi pedis | Flexor digiti minimi of foot |  | LA: Musculus flexor digiti minimi brevis pedis · EN: Flexor digiti minimi brevis muscle of foot |  |
| 777 | `flexor_brevis_digitorum` | Kas, çift | 2683 | Flexor brevis digitorum | Flexor digitorum brevis |  | LA: Musculus flexor digitorum brevis · EN: Flexor digitorum brevis muscle |  |
| 778 | `quadratus_plantae` | Kas, çift | 2684 | Musculus quadratus plantae | Quadratus plantae muscle |  | LA: Flexor accessorius · EN: Flexor accessorius muscle |  |
| 779 | `musculi_lumbricales_pedis` | Kas, çift | 2685 | Musculi lumbricales pedis | Lumbrical muscles of foot |  | LA: Musculi lumbricales I-IV pedis · EN: Lumbricals of foot; Lumbrical muscles 1-4 of foot |  |
| 780 | `musculi_interossei_dorsales_pedis` | Kas, çift | 2686 | Musculi interossei dorsales pedis | Dorsal interossei muscles of foot |  | LA: Musculi interossei dorsales I-IV pedis · EN: Dorsal interossei muscles 1-4 of foot |  |
| 781 | `musculi_interossei_plantares` | Kas, çift | 2687 | Musculi interossei plantares | Plantar interossei muscles |  | LA: Musculi interossei plantares I-III · EN: Plantar interossei muscles 1-3 |  |
| 782 | `bursae_membri_inferioris` | Grup | 2722 | Bursae membri inferioris | Bursae of lower limb |  |  |  |
| 783 | `bursa_subcutanea_trochanterica` | Bursa, çift | 2723 | Bursa subcutanea trochanterica | Subcutaneous trochanteric bursa |  |  |  |
| 784 | `bursa_trochanterica_musculi_glutei_maximi` | Bursa, çift | 2724 | Bursa trochanterica musculi glutei maximi | Trochanteric bursa of gluteus maximus muscle |  |  |  |
| 785 | `bursae_trochantericae_musculi_glutei_medii` | Bursa, çift | 2725 | Bursae trochantericae musculi glutei medii | Trochanteric bursae of gluteus medius muscle |  |  |  |
| 786 | `bursa_trochanterica_musculi_glutei_minimi` | Bursa, çift | 2726 | Bursa trochanterica musculi glutei minimi | Trochanteric bursa of gluteus minimus muscle |  |  |  |
| 787 | `bursa_musculi_piriformis` | Bursa, çift | 2727 | Bursa musculi piriformis | Bursa of piriformis muscle |  |  |  |
| 788 | `bursa_ischiadica_obturatoris_interni` | Bursa, çift | 2728 | Bursa ischiadica obturatoris interni | Sciatic bursa of obturator internus |  | LA: Bursa ischiadica musculi obturatorii interni · EN: Sciatic bursa of obturator internus muscle |  |
| 789 | `bursa_subtendinea_obturatoris_interni` | Bursa, çift | 2729 | Bursa subtendinea obturatoris interni | Subtendinous bursa of obturator internus |  | LA: Bursa subtendinea musculi obturatorii interni · EN: Subtendinous bursa of obturator internus muscle |  |
| 790 | `bursae_intermusculares_gluteae` | Bursa, çift | 2730 | Bursae intermusculares gluteae | Intermuscular gluteal bursae |  | LA: Bursae intermusculares musculorum gluteorum |  |
| 791 | `bursa_ischiadica_musculi_glutei_maximi` | Bursa, çift | 2731 | Bursa ischiadica musculi glutei maximi | Sciatic bursa of gluteus maximus muscle |  |  |  |
| 792 | `bursa_iliopectinea` | Bursa, çift | 2732 | Bursa iliopectinea | Iliopectineal bursa |  |  |  |
| 793 | `bursa_subtendinea_iliaca` | Bursa, çift | 2733 | Bursa subtendinea iliaca | Subtendinous bursa of iliacus muscle |  | EN: Subtendinous bursa of iliopsoas |  |
| 794 | `bursa_superior_musculi_bicipitis_femoris` | Bursa, çift | 2734 | Bursa superior musculi bicipitis femoris | Superior bursa of biceps femoris muscle |  |  |  |
| 795 | `bursa_subcutanea_prepatellaris` | Bursa, çift | 2735 | Bursa subcutanea prepatellaris | Subcutaneous prepatellar bursa |  | LA: Bursa subcutanea praepatellaris |  |
| 796 | `bursa_subfascialis_prepatellaris` | Bursa, çift | 2736 | Bursa subfascialis prepatellaris | Subfascial prepatellar bursa |  | LA: Bursa subfascialis praepatellaris |  |
| 797 | `bursa_subtendinea_prepatellaris` | Bursa, çift | 2737 | Bursa subtendinea prepatellaris | Subtendinous prepatellar bursa |  | LA: Bursa subtendinea praepatellaris |  |
| 798 | `bursa_suprapatellaris` | Bursa, çift | 2738 | Bursa suprapatellaris | Suprapatellar bursa |  |  |  |
| 799 | `bursa_subcutanea_infrapatellaris` | Bursa, çift | 2739 | Bursa subcutanea infrapatellaris | Subcutaneous infrapatellar bursa |  |  |  |
| 800 | `bursa_infrapatellaris_profunda` | Bursa, çift | 2740 | Bursa infrapatellaris profunda | Deep infrapatellar bursa |  |  |  |
| 801 | `bursa_subcutanea_tuberositatis_tibiae` | Bursa, çift | 2741 | Bursa subcutanea tuberositatis tibiae | Subcutaneous bursa of tuberosity of tibia |  |  |  |
| 802 | `bursa_subtendinea_musculi_sartorii` | Bursa, çift | 2742 | Bursa subtendinea musculi sartorii | Subtendinous bursa of sartorius muscle |  |  |  |
| 803 | `bursa_anserina` | Bursa, çift | 2743 | Bursa anserina | Anserine bursa |  |  |  |
| 804 | `bursa_subtendinea_inferior_musculi_bicipitis_femoris` | Bursa, çift | 2744 | Bursa subtendinea inferior musculi bicipitis femoris | Inferior subtendinous bursa of biceps femoris muscle |  |  |  |
| 805 | `bursa_subtendinea_lateralis_musculi_gastrocnemii` | Bursa, çift | 2746 | Bursa subtendinea lateralis musculi gastrocnemii | Lateral subtendinous bursa of gastrocnemius muscle |  |  |  |
| 806 | `bursa_subtendinea_medialis_musculi_gastrocnemii` | Bursa, çift | 2747 | Bursa subtendinea medialis musculi gastrocnemii | Medial subtendinous bursa of gastrocnemius muscle |  |  |  |
| 807 | `bursa_musculi_semimembranosi` | Bursa, çift | 2748 | Bursa musculi semimembranosi | Semimembranosus bursa |  |  |  |
| 808 | `bursa_subcutanea_malleoli_lateralis` | Bursa, çift | 2749 | Bursa subcutanea malleoli lateralis | Subcutaneous bursa of lateral malleolus |  |  |  |
| 809 | `bursa_subcutanea_malleoli_medialis` | Bursa, çift | 2750 | Bursa subcutanea malleoli medialis | Subcutaneous bursa of medial malleolus |  |  |  |
| 810 | `bursa_subtendinea_musculi_tibialis_anterioris` | Bursa, çift | 2751 | Bursa subtendinea musculi tibialis anterioris | Subtendinous bursa of tibialis anterior |  |  |  |
| 811 | `bursa_subcutanea_calcanea` | Bursa, çift | 2752 | Bursa subcutanea calcanea | Subcutaneous calcaneal bursa |  |  |  |
| 812 | `bursa_subtendinea_calcanea` | Bursa, çift | 2753 | Bursa subtendinea calcanea | Subtendinous calcaneal bursa |  | LA: Bursa tendinis calcanei · EN: Bursa of calcaneal tendon; Bursa of tendo calcaneus; Retrocalcaneal bursa |  |
| 813 | `vaginae_tendinum_membri_inferioris` | Grup | 2754 | Vaginae tendinum membri inferioris | Tendon sheaths of lower limb |  |  |  |
| 814 | `vaginae_tarseae_anteriores_tendinum` | Grup | 2755 | Vaginae tarseae anteriores tendinum | Anterior tarsal tendon sheaths |  | LA: Vaginae tendinum tarsales anteriores |  |
| 815 | `vagina_tendinis_musculi_tibialis_anterioris` | Tendon kılıfı, çift | 2756 | Vagina tendinis musculi tibialis anterioris | Tendon sheath of tibialis anterior muscle |  |  |  |
| 816 | `vagina_tendinum_extensoris_longi_digitorum` | Tendon kılıfı, çift | 2758 | Vagina tendinum extensoris longi digitorum | Tendon sheath of extensor digitorum longus |  | LA: Vagina tendinum musculi extensoris digitorum longi · EN: Tendon sheath of extensor digitorum longus muscle |  |
| 817 | `vaginae_tarseae_tibiales_tendinum` | Grup | 2759 | Vaginae tarseae tibiales tendinum | Tibial tarsal tendon sheaths |  | LA: Vaginae tendinum tarsales tibiales |  |
| 818 | `vagina_tendinum_flexoris_longi_digitorum` | Tendon kılıfı, çift | 2760 | Vagina tendinum flexoris longi digitorum | Tendon sheath of flexor digitorum longus |  | LA: Vagina tendinum musculi flexoris digitorum longi · EN: Tendon sheath of flexor digitorum longus muscle |  |
| 819 | `vagina_tendinis_musculi_tibialis_posterioris` | Tendon kılıfı, çift | 2761 | Vagina tendinis musculi tibialis posterioris | Tendon sheath of tibialis posterior muscle |  |  |  |
| 820 | `vagina_tendinis_flexoris_longi_hallucis` | Tendon kılıfı, çift | 2762 | Vagina tendinis flexoris longi hallucis | Tendon sheath of flexor hallucis longus |  | LA: Vagina tendinis musculi flexoris hallucis longi · EN: Tendon sheath of flexor hallucis longus muscle |  |
| 821 | `vaginae_tarseae_fibulares_tendinum` | Grup | 2763 | Vaginae tarseae fibulares tendinum | Fibular tarsal tendon sheaths |  | LA: Vaginae tendinum tarsales fibulares |  |
| 822 | `vagina_communis_tendinum_musculorum_fibularium` | Tendon kılıfı, çift | 2764 | Vagina communis tendinum musculorum fibularium | Common tendon sheath of fibularis muscles |  | LA: Vagina communis tendinum musculorum peroneorum · EN: Common tendon sheath of peroneus muscles |  |
| 823 | `vagina_plantaris_tendinis_musculi_fibularis_longi` | Tendon kılıfı, çift | 2765 | Vagina plantaris tendinis musculi fibularis longi | Plantar tendon sheath of fibularis longus muscle |  | LA: Vagina plantaris tendinis musculi peronei longi · EN: Plantar tendon sheath of peroneus longus muscle |  |

## Fasciae

| # | Kimlik | Tür | TA2 | Latince | İngilizce | Türkçe | Eş anlamlılar | Durum |
|---|---|---|---|---|---|---|---|---|
| 824 | `fasciae` | Grup | 2015 | Fasciae | Fasciae |  | EN: Fascia |  |
| 825 | `fasciae_capitis` | Grup | 2135 | Fasciae capitis | Fasciae of head |  | EN: Fascia of head |  |
| 826 | `fascia_masseterica` | Fasya, çift | 2136 | Fascia masseterica | Masseteric fascia |  |  |  |
| 827 | `lamina_superficialis_fasciae_temporalis` | Fasya, çift | 2139 | Lamina superficialis fasciae temporalis | Superficial layer of temporal fascia |  |  |  |
| 828 | `fasciae_cervicales` | Grup | 2206 | Fasciae cervicales | Cervical fasciae |  | LA: Fasciae colli · EN: Cervical fascia; Fasciae of neck; Deep cervical fascia; Fascia of neck |  |
| 829 | `fascia_investiens_superficialis_colli` | Fasya | 2207 | Fascia investiens superficialis colli | Superficial investing cervical fascia |  | LA: Lamina superficialis fasciae cervicalis · EN: Investing layer of cervical fascia; Superficial layer of deep cervical fascia |  |
| 830 | `fascia_thoracolumbalis` | Grup | 2242 | Fascia thoracolumbalis | Thoracolumbar fascia |  | EN: Lumbodorsal fascia |  |
| 831 | `lamina_posterior_fasciae_thoracolumbaris` | Fasya, çift | 2243 | Lamina posterior fasciae thoracolumbaris | Posterior layer of thoracolumbar fascia |  | LA: Lamina superficialis · EN: Superficial layer of thoracolumbar fascia |  |
| 832 | `lamina_media_fasciae_thoracolumbaris` | Fasya, çift | 2245 | Lamina media fasciae thoracolumbaris | Middle layer of thoracolumbar fascia |  | EN: Intermediate layer of thoracolumbar fascia |  |
| 833 | `lamina_anterior_fasciae_thoracolumbaris` | Fasya, çift | 2246 | Lamina anterior fasciae thoracolumbaris | Anterior layer of thoracolumbar fascia |  | LA: Lamina profunda; Fascia musculi quadrati lumborum · EN: Deep layer of thoracolumbar fascia; Quadratus lumborum fascia |  |
| 834 | `fasciae_thoracis` | Grup | 2316 | Fasciae thoracis | Fasciae of thorax |  | LA: Fasciae thoracicae · EN: Fascia of thorax |  |
| 835 | `fascia_pectoralis` | Fasya, çift | 2317 | Fascia pectoralis | Pectoral fascia |  |  |  |
| 836 | `fascia_clavipectoralis` | Fasya, çift | 2318 | Fascia clavipectoralis | Clavipectoral fascia |  |  |  |
| 837 | `fasciae_abdominis` | Grup | 2383 | Fasciae abdominis | Fasciae of abdomen |  | LA: Fasciae abdominales · EN: Fascia of abdomen; Abdominal fasciae; Abdominal fascia |  |
| 838 | `fascia_investiens_abdominis` | Fasya | 2384 | Fascia investiens abdominis | Investing abdominal fascia |  | LA: Fascia investiens superficialis abdominis · EN: Superficial investing abdominal fascia |  |
| 839 | `fascia_endoabdominalis` | Grup | 2385 | Fascia endoabdominalis | Endo-abdominal fascia |  | LA: Fascia parietalis abdominis; Fascia investiens profunda abdominis · EN: Endoabdominal fascia; Parietal abdominal fascia; Deep investing abdominal fascia |  |
| 840 | `fascia_iliopsoae` | Fasya, çift | 2386 | Fascia iliopsoae | Iliopsoas fascia |  | LA: Fascia iliopsoica |  |
| 841 | `fascia_transversalis` | Fasya | 2389 | Fascia transversalis | Transversalis fascia |  |  |  |
| 842 | `fascia_diaphragmatica` | Fasya | 2394 | Fascia diaphragmatica | Diaphragmatic fascia |  | LA: Fascia inferior diaphragmatis · EN: Inferior diaphragmatic fascia |  |
| 843 | `fasciae_membri_superioris` | Grup | 2536 | Fasciae membri superioris | Fasciae of upper limb |  | EN: Fascia of upper limb |  |
| 844 | `fascia_deltoidea` | Fasya, çift | 2540 | Fascia deltoidea | Deltoid fascia |  |  |  |
| 845 | `fascia_brachii` | Fasya, çift | 2541 | Fascia brachii | Brachial fascia |  |  |  |
| 846 | `septum_intermusculare_mediale_brachii` | Fasya, çift | 2542 | Septum intermusculare mediale brachii | Medial intermuscular septum of arm |  |  |  |
| 847 | `septum_intermusculare_laterale_brachii` | Fasya, çift | 2543 | Septum intermusculare laterale brachii | Lateral intermuscular septum of arm |  |  |  |
| 848 | `fascia_antebrachii` | Fasya, çift | 2544 | Fascia antebrachii | Antebrachial fascia |  |  |  |
| 849 | `retinaculum_extensorium_carpi` | Fasya, çift | 2546 | Retinaculum extensorium carpi | Extensor retinaculum of wrist |  | EN: Dorsal carpal ligament |  |
| 850 | `fascia_dorsalis_manus` | Fasya, çift | 2547 | Fascia dorsalis manus | Dorsal fascia of hand |  |  |  |
| 851 | `ligamentum_metacarpeum_transversum_superficiale` | Fasya, çift | 2548 | Ligamentum metacarpeum transversum superficiale | Superficial transverse metacarpal ligament |  | LA: Ligamentum metacarpale transversum superficiale |  |
| 852 | `aponeurosis_palmaris` | Fasya, çift | 2549 | Aponeurosis palmaris | Palmar aponeurosis |  |  |  |
| 853 | `retinaculum_flexorium_carpi` | Fasya, çift | 2550 | Retinaculum flexorium carpi | Flexor retinaculum of wrist |  | LA: Ligamentum transversum carpi; Ligamentum carpeum transversum; Ligamentum carpale transversum · EN: Transverse carpal ligament |  |
| 854 | `fasciae_membri_inferioris` | Grup | 2688 | Fasciae membri inferioris | Fasciae of lower limb |  | EN: Fascia of lower limb |  |
| 855 | `fascia_musculi_piriformis` | Fasya, çift | 2437 | Fascia musculi piriformis | Piriformis fascia |  |  |  |
| 856 | `fascia_lata` | Fasya, çift | 2689 | Fascia lata | Fascia lata |  |  |  |
| 857 | `septum_intermusculare_laterale_femoris` | Fasya, çift | 2691 | Septum intermusculare laterale femoris | Lateral femoral intermuscular septum |  |  |  |
| 858 | `septum_intermusculare_mediale_femoris` | Fasya, çift | 2692 | Septum intermusculare mediale femoris | Medial femoral intermuscular septum |  |  |  |
| 859 | `arcus_iliopectineus` | Fasya, çift | 2695 | Arcus iliopectineus | Iliopectineal arch |  | EN: Iliopectineal ligament |  |
| 860 | `fascia_poplitea` | Fasya, çift | 2707 | Fascia poplitea | Popliteal fascia |  |  |  |
| 861 | `fascia_cruris` | Fasya, çift | 2708 | Fascia cruris | Crural fascia |  | EN: Deep fascia of leg |  |
| 862 | `septum_intermusculare_anterius_cruris` | Fasya, çift | 2709 | Septum intermusculare anterius cruris | Anterior intermuscular septum of leg |  | EN: Anterior crural intermuscular septum |  |
| 863 | `septum_intermusculare_posterius_cruris` | Fasya, çift | 2710 | Septum intermusculare posterius cruris | Posterior intermuscular septum of leg |  | EN: Posterior crural intermuscular septum |  |
| 864 | `septum_intermusculare_transversum_cruris` | Fasya, çift | 2711 | Septum intermusculare transversum cruris | Transverse intermuscular septum of leg |  | EN: Transverse crural intermuscular septum |  |
| 865 | `retinaculum_extensorium_superius_tali` | Fasya, çift | 2712 | Retinaculum extensorium superius tali | Superior extensor retinaculum of ankle |  | LA: Retinaculum superius musculorum extensorum · EN: Transverse crural ligament |  |
| 866 | `retinaculum_extensorium_inferius_tali` | Fasya, çift | 2713 | Retinaculum extensorium inferius tali | Inferior extensor retinaculum of ankle |  | LA: Retinaculum inferius musculorum extensorum · EN: Cruciate crural ligament |  |
| 867 | `retinaculum_flexorium_tali` | Fasya, çift | 2714 | Retinaculum flexorium tali | Flexor retinaculum of ankle |  | LA: Retinaculum flexorum; Retinaculum musculorum flexorum · EN: Laciniate ligament |  |
| 868 | `retinaculum_fibulare_superius` | Fasya, çift | 2715 | Retinaculum fibulare superius | Superior fibular retinaculum |  | LA: Retinaculum superius musculorum fibularium; Retinaculum superius musculorum peroneorum · EN: Superior peroneal retinaculum |  |
| 869 | `retinaculum_fibulare_inferius` | Fasya, çift | 2716 | Retinaculum fibulare inferius | Inferior fibular retinaculum |  | LA: Retinaculum inferius musculorum fibularium; Retinaculum inferius musculorum peroneorum · EN: Inferior peroneal retinaculum |  |
| 870 | `aponeurosis_plantaris` | Fasya, çift | 2718 | Aponeurosis plantaris | Plantar aponeurosis |  |  |  |
| 871 | `ligamentum_metatarseum_transversum_superficiale` | Fasya, çift | 2721 | Ligamentum metatarseum transversum superficiale | Superficial transverse metatarsal ligament |  | LA: Ligamentum metatarsale transversum superficiale |  |
