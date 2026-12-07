# Sahibinin onayını bekleyen listeler (7 Aralık 2026)

Bu dosya, 7 Aralık 2026'da verilen açık karar kararlarından araştırılıp ya da listelenip sahibine getirilenleri toplar (`belgeler/KARARLAR.md`, 209-211). Burada yazanların hiçbiri sahibinin onayı olmadan veriye, lisans metnine ya da simülatör deposuna işlenmedi. Ayrıntılı raporlar, ölçüm çıktıları ve hazır yamalar depo dışında, `ham/raporlar/acik-kararlar-2026-12-07/` altındadır. Kitap metni bu dosyaya alınmadı; kaynaklar yalnız eser ve sayfa olarak anılır.

Onay biçimi: her bölümün sonundaki sorulara kısa cevap yeter ("1: evet, 2: hayır" gibi). Onaylanan madde işlenir ve `KARARLAR.md` dosyasına tarihle yazılır.

## 1. Kuşkulu yapışma alanları, işlenmeyen 17 alan (açık karar 45 a)

57 alanın önerisi karşılaştırıldı: kol ve bacak kaslarında kas simülatöründeki kayıtla, öbür kaslarda Gray's Anatomy 43. baskıyla. Uyuşan 40 alan işlendi. Aşağıdaki 17 alan işlenmedi; türleri "belirsiz" (gri) kalıyor ve öneri kural dosyasında (`onay`) duruyor.

| # | Alan | Kas | Kemik | Öneri | Karşılaştırma | Sonuç ve gerekçe |
|---|---|---|---|---|---|---|
| 1 | `Deep head of flexor pollicis brevis.o` | M. flexor pollicis brevis, derin baş | os trapezium | origo | kas simülatörü | **Uyuşmuyor.** Tür origo, ama simülatöre göre os trapezium yüzeyel başın origosudur; derin baş os trapezoideum ve os capitatum'dan başlar. Alan yanlış başa bağlı olabilir. |
| 2 | `Latissimus dorsi muscle.e` | M. latissimus dorsi | scapula (angulus inferior) | origo | kas simülatörü | Belirsiz: simülatör scapula'yı ne origo ne insersiyo olarak sayar. |
| 3-5 | `Transverse head of adductor hallucis.e1`, `.e2`, `.e3` | M. adductor hallucis, transvers baş | 3.-5. metatars | origo | kas simülatörü | Belirsiz: simülatör transvers başın origosunu bağlara verir, kemik yazmaz. Tür ve bölge tutarlı. |
| 6-13 | Scalenus anterior (4 alan), medius (3), posterior (1) | Mm. scaleni | C4-C7 omurları; 1. ve 2. kaburga | omurlarda origo, kaburgalarda insersiyo | Gray's 43, s. 637-638 | Belirsiz: kaynak üst ve alt tutunmayı anlatır, origo ya da insersiyo demez. Yerler doğru, yön öneriyle tutarlı. |
| 14-15 | `Rectus posterior minor capitis muscle.e`, `.o` | M. rectus capitis posterior minor | atlas; os occipitale | atlasta origo, occipitalde insersiyo | Gray's 43, s. 912 | Belirsiz: kaynak tür ayrımı yapmaz. |
| 16 | `Obliquus superior capitis muscle.o` | M. obliquus capitis superior | os occipitale | insersiyo | Gray's 43, s. 912 | Belirsiz: kaynak tür ayrımı yapmaz. |
| 17 | `Procerus muscle.o` | M. procerus | os frontale | insersiyo | Gray's 43, s. 742 | Belirsiz: kaynağa göre insersiyo kemik değil, glabella derisidir. |

Not: Gray's karşılaştırmasında sayfa numaraları dönüştürülmüş metinden okunduğu için ±1 kayabilir.

Sorular:
1. M. flexor pollicis brevis'in derin başının os trapezium'daki alanı: origo olarak yüzeyel başa mı bağlansın, dışarıda mı kalsın? (Aynı başın 1. metakarptaki alanı 45 e'de, sizin bakmanızı bekliyor.)
2. M. latissimus dorsi'nin scapula'daki alanı origo olarak onaylansın mı? (Angulus inferior'dan gelen lifler.)
3. M. adductor hallucis'in transvers başının 3.-5. metatarstaki üç alanı origo olarak onaylansın mı?
4. Mm. scaleni, m. rectus capitis posterior minor ve m. obliquus capitis superior (11 alan): standart öğretimdeki gibi omur ve atlas origo, kaburga ve occipital insersiyo olarak onaylansın mı?
5. M. procerus'un os frontale'deki alanı insersiyo olarak mı kalsın, dışarıda mı bırakılsın?

## 2. Dirsek ve diz sahneleri ile 79 kaydın alt bölgesi (açık kararlar 43 ve 44)

Tek bir öneri listesidir. Kısaca:

- **43 (ikinci alt bölge):** 49 kayıt önerilir: dirsek için 27, diz için 22; 6'sı kuşkulu.
- **44 (birincil alt bölge):** alt bölgesi yazılmamış 79 bursa, fasya ve tendon kılıfının hepsine bir alt bölge önerilir. Üst ekstremitede 25 (omuz 8, kol 3, dirsek 2, ön kol 1, el 11), alt ekstremitede 54 (kalça 14, uyluk 3, diz 14, bacak 4, ayak 19). 16'sı kuşkulu ya da birden çok bölgeye uzanır; gerekçede öbür seçenek yazılı.
- Ağı başlarda olan kaslarda (biceps brachii, triceps brachii, quadriceps femoris gibi) başlar da listededir; sahnede görünmeleri için gerekir.
- Bilerek önerilmeyenler: dirsekte caput radiale flexoris superficialis digitorum, caput ulnare extensoris ulnaris carpi, m. flexor digitorum profundus, m. coracobrachialis; dizde m. adductor magnus, m. soleus, m. tibialis anterior, m. extensor digitorum longus, m. fibularis longus (eklemi geçmezler).
- Fasya, bursa ve tendon kılıfı alt katmanları bölge sahnesinde kapalı gelir; alt bölge yazılınca kullanıcı o katmanı açınca görünürler.

Uygulama yolu: 44 için kas kural dosyasının `bolge` eşlemesine kayıtlar eklenir. 43 için kaydın ikinci bir alt bölge taşıması gerekir: yapı dosyasına yeni bir dizi alanı (`ekAltBolge`) ve sahne seçicisinde ona bakan küçük bir ek. Önerim: kamera yalnız birincil alt bölgesi dirsek ya da diz olan kayıtlara baksın; ikinci alt bölgeden gelen kaslar çizilsin ama sahneyi büyütmesin.

### Açık karar 43: dirsek sahnesine (ikinci alt bölge `dirsek`)

| Kimlik | Latince ad | Önerilen | Gerekçe | Kuşkulu |
|---|---|---|---|---|
| `biceps_brachii` | Musculus biceps brachii | dirsek | Gruplayıcı kayıt (ağı başlarda). Tendonu dirsek önünden geçip tuberositas radii ve aponeurosis bicipitalis'e tutunur; dirseği büker, ön kolu supine eder. | hayır |
| `caput_longum_musculi_bicipitis_brachii` | Caput longum musculi bicipitis brachii | dirsek | Ortak tendonla dirsek ekleminden geçer (ağ bu kayıtta). | hayır |
| `caput_breve_musculi_bicipitis_brachii` | Caput breve musculi bicipitis brachii | dirsek | Ortak tendonla dirsek ekleminden geçer (ağ bu kayıtta). | hayır |
| `brachialis` | Musculus brachialis | dirsek | Dirsek ekleminin önünden geçer; tuberositas ulnae ve processus coronoideus'a tutunur. | hayır |
| `triceps_brachii` | Musculus triceps brachii | dirsek | Gruplayıcı kayıt (ağı başlarda). Ortak tendonla olecranon'a tutunur; dirseğin ana ekstansörü. | hayır |
| `caput_longum_musculi_tricipitis_brachii` | Caput longum musculi tricipitis brachii | dirsek | Ortak tendonla olecranon'a tutunur, dirseği geçer (omuzu da geçer). | hayır |
| `caput_laterale_musculi_tricipitis_brachii` | Caput laterale musculi tricipitis brachii | dirsek | Ortak tendonla olecranon'a tutunur, dirseği geçer. | hayır |
| `caput_mediale_musculi_tricipitis_brachii` | Caput mediale musculi tricipitis brachii | dirsek | Ortak tendonla olecranon'a tutunur, dirseği geçer. | hayır |
| `pronator_teres` | Pronator teres | dirsek | Gruplayıcı kayıt (ağı başlarda). Epicondylus medialis ve processus coronoideus'tan başlar; dirseği geçer. | hayır |
| `caput_superficiale_pronatoris_teretis` | Caput superficiale pronatoris teretis | dirsek | Epicondylus medialis humeri'den (ortak fleksör başlangıcı) başlar. | hayır |
| `caput_profundum_pronatoris_teretis` | Caput profundum pronatoris teretis | dirsek | Processus coronoideus ulnae'den başlar; dirsek ekleminin hemen yanında. | hayır |
| `flexor_radialis_carpi` | Flexor radialis carpi | dirsek | Ortak fleksör başlangıcı: epicondylus medialis humeri; dirseği geçer. | hayır |
| `palmaris_longus` | Musculus palmaris longus | dirsek | Ortak fleksör başlangıcı: epicondylus medialis humeri; dirseği geçer. | hayır |
| `flexor_ulnaris_carpi` | Flexor ulnaris carpi | dirsek | Gruplayıcı kayıt (ağı başlarda). Humerus başı epicondylus medialis'ten, ulna başı olecranon'dan başlar. | hayır |
| `caput_humerale_flexoris_ulnaris_carpi` | Caput humerale flexoris ulnaris carpi | dirsek | Ortak fleksör başlangıcı: epicondylus medialis humeri; dirseği geçer. | hayır |
| `caput_ulnare_flexoris_ulnaris_carpi` | Caput ulnare flexoris ulnaris carpi | dirsek | Olecranon'un medial kenarından başlar; dirseği geçmez ama başlangıcı dirsektedir. | evet |
| `flexor_superficialis_digitorum` | Flexor superficialis digitorum | dirsek | Gruplayıcı kayıt (ağı başlarda). Humeroulnar başı epicondylus medialis ve processus coronoideus'tan başlar. | hayır |
| `caput_humeroulnare_flexoris_superficialis_digitorum` | Caput humeroulnare flexoris superficialis digitorum | dirsek | Epicondylus medialis humeri ve processus coronoideus'tan başlar; dirseği geçer. | hayır |
| `brachioradialis` | Musculus brachioradialis | dirsek | Crista supracondylaris lateralis'ten başlar, dirseğin önünden geçer; dirseği büker. | hayır |
| `extensor_radialis_longus_carpi` | Extensor radialis longus carpi | dirsek | Crista supracondylaris lateralis'ten başlar; dirseği geçer. | hayır |
| `extensor_radialis_brevis_carpi` | Extensor radialis brevis carpi | dirsek | Ortak ekstansör başlangıcı: epicondylus lateralis humeri. | hayır |
| `extensor_digitorum` | Extensor digitorum | dirsek | Ortak ekstansör başlangıcı: epicondylus lateralis humeri. | hayır |
| `extensor_digiti_minimi` | Extensor digiti minimi | dirsek | Ortak ekstansör başlangıcı: epicondylus lateralis humeri. | hayır |
| `extensor_ulnaris_carpi` | Extensor ulnaris carpi | dirsek | Gruplayıcı kayıt (ağı başlarda). Humerus başı epicondylus lateralis'ten başlar. | hayır |
| `caput_humerale_extensoris_ulnaris_carpi` | Caput humerale extensoris ulnaris carpi | dirsek | Ortak ekstansör başlangıcı: epicondylus lateralis humeri. | hayır |
| `anconeus` | Musculus anconeus | dirsek | Epicondylus lateralis'ten olecranon'a uzanır; bütünüyle dirsek bölgesindedir. | hayır |
| `supinator` | Supinator | dirsek | Epicondylus lateralis, lig. collaterale radiale ve lig. anulare radii'den başlar; collum radii'yi sarar. | hayır |

### Açık karar 43: diz sahnesine (ikinci alt bölge `diz`)

| Kimlik | Latince ad | Önerilen | Gerekçe | Kuşkulu |
|---|---|---|---|---|
| `sartorius` | Musculus sartorius | diz | Diz ekleminin medialinden geçer; facies medialis tibiae'ye (pes anserinus) tutunur. | hayır |
| `quadriceps_femoris` | Musculus quadriceps femoris | diz | Gruplayıcı kayıt (ağı bölümlerde). Patella ve lig. patellae ile tuberositas tibiae'ye tutunur; dizin ekstansörü. | hayır |
| `rectus_femoris` | Musculus rectus femoris | diz | Patella üzerinden dizi geçer (kalçayı da geçer). | hayır |
| `vastus_lateralis` | Musculus vastus lateralis | diz | Patella ve retinaculum laterale patellae ile dizi geçer. | hayır |
| `vastus_intermedius` | Musculus vastus intermedius | diz | Basis patellae'ye tutunur; dizi geçer. | hayır |
| `vastus_medialis` | Musculus vastus medialis | diz | Patella ve retinaculum mediale patellae ile dizi geçer. | hayır |
| `gracilis` | Musculus gracilis | diz | Diz ekleminin medialinden geçer; facies medialis tibiae'ye (pes anserinus) tutunur. | hayır |
| `semitendinosus` | Musculus semitendinosus | diz | Diz ekleminin arkasından geçer; facies medialis tibiae'ye (pes anserinus) tutunur. | hayır |
| `semimembranosus` | Musculus semimembranosus | diz | Diz ekleminin arkasından geçer; condylus medialis tibiae'ye tutunur. | hayır |
| `biceps_femoris` | Musculus biceps femoris | diz | Gruplayıcı kayıt (ağı başlarda). Caput fibulae'ye tutunur; dizi büker. | hayır |
| `caput_longum_musculi_bicipitis_femoris` | Caput longum musculi bicipitis femoris | diz | Ortak tendonla caput fibulae'ye tutunur; dizi geçer. | hayır |
| `caput_breve_musculi_bicipitis_femoris` | Caput breve musculi bicipitis femoris | diz | Ortak tendonla caput fibulae'ye tutunur; dizi geçer. | hayır |
| `popliteus` | Musculus popliteus | diz | Condylus lateralis femoris ve meniscus lateralis'ten başlar; diz ekleminin arkasındadır. | hayır |
| `gastrocnemius` | Musculus gastrocnemius | diz | Gruplayıcı kayıt (ağı başlarda). Başları condyli femoris'ten başlar; dizi geçer. | hayır |
| `caput_laterale_musculi_gastrocnemii` | Caput laterale musculi gastrocnemii | diz | Condylus lateralis femoris'ten başlar; dizi geçer. | hayır |
| `caput_mediale_musculi_gastrocnemii` | Caput mediale musculi gastrocnemii | diz | Condylus medialis femoris'ten başlar; dizi geçer. | hayır |
| `plantaris` | Musculus plantaris | diz | Linea supracondylaris lateralis ve lig. popliteum obliquum'dan başlar; dizi geçer. | hayır |
| `retinaculum_mediale_patellae` | Retinaculum mediale patellae | diz | Kas değil, fasya kaydı (birincil alt bölgesi uyluk). Patellanın yanındadır; birincil alt bölgesinin diz olması da düşünülebilir. | evet |
| `retinaculum_laterale_patellae` | Retinaculum laterale patellae | diz | Kas değil, fasya kaydı (birincil alt bölgesi uyluk). Patellanın yanındadır; birincil alt bölgesinin diz olması da düşünülebilir. | evet |
| `tractus_iliotibialis` | Tractus iliotibialis | diz | Fasya kaydı (birincil alt bölgesi kalça). Dizin lateralinden geçip condylus lateralis tibiae'ye tutunur; uyluk boyunca uzandığı için uyluk da eklenebilir. | evet |
| `articularis_genus` | Musculus articularis genus | diz | Ek tabloda (ek.csv), ağsız kayıt: sahnede çizilmez. Capsula articularis genus'a tutunur; birincil alt bölgesi diz de olabilir. | evet |
| `ligamentum_patellae` | Ligamentum patellae | diz | Ek tabloda (ek.csv), ağsız bağ kaydı (birincil alt bölgesi uyluk): sahnede çizilmez. Patelladan tuberositas tibiae'ye; birincil alt bölgesi diz olabilir. | evet |

### Açık karar 44: üst ekstremitedeki 25 kayıt (birincil alt bölge)

| Kimlik | Latince ad | Önerilen | Gerekçe | Kuşkulu |
|---|---|---|---|---|
| `bursa_subtendinea_musculi_trapezii` | Bursa subtendinea musculi trapezii | omuz | M. trapezius tendonu ile spina scapulae'nin medial ucu arasında. | hayır |
| `bursa_subcutanea_acromialis` | Bursa subcutanea acromialis | omuz | Acromion üzerindeki deri altında. | hayır |
| `bursa_subacromialis` | Bursa subacromialis | omuz | Acromion ile m. supraspinatus tendonu arasında. | hayır |
| `bursa_subdeltoidea` | Bursa subdeltoidea | omuz | M. deltoideus ile tuberculum majus humeri arasında. | hayır |
| `bursa_musculi_coracobrachialis` | Bursa musculi coracobrachialis | omuz | Processus coracoideus'un altında, m. coracobrachialis ile m. subscapularis arasında. Kol da olabilir. | evet |
| `bursa_subtendinea_musculi_infraspinati` | Bursa subtendinea musculi infraspinati | omuz | M. infraspinatus tendonu ile omuz eklem kapsülü arasında. | hayır |
| `bursa_subtendinea_musculi_teretis_majoris` | Bursa subtendinea musculi teretis majoris | omuz | M. teres major tendonu ile humerus (crista tuberculi minoris) arasında; kasın bölgesi omuz. Kol da olabilir. | evet |
| `bursa_subtendinea_musculi_tricipitis_brachii` | Bursa subtendinea musculi tricipitis brachii | dirsek | M. triceps brachii tendonu ile olecranon arasında. | hayır |
| `bursa_bicipitoradialis` | Bursa bicipitoradialis | dirsek | M. biceps brachii tendonu ile tuberositas radii arasında. | hayır |
| `vagina_communis_tendinum_flexorum` | Vagina communis tendinum flexorum | el | Canalis carpi içinde, avuca uzanır (veride el bileği ekleminin alt bölgesi el). Ön kolun distal ucuna da taşar. | evet |
| `vagina_tendinum_abductoris_longi_et_extensoris_brevis_pollicis` | Vagina tendinum abductoris longi et extensoris brevis pollicis | el | Retinaculum extensorium altında, el bileğinde (bilek yapıları veride el). | hayır |
| `vagina_tendinum_extensorum_radialium_carpi` | Vagina tendinum extensorum radialium carpi | el | Retinaculum extensorium altında, el bileğinde. | hayır |
| `vagina_tendinum_extensoris_digitorum_et_extensoris_indicis` | Vagina tendinum extensoris digitorum et extensoris indicis | el | Retinaculum extensorium altında, el bileğinde ve el sırtında. | hayır |
| `vaginae_synoviales_digitorum_manus` | Vaginae synoviales digitorum manus | el | Parmakların fleksör tendon kılıfları. | hayır |
| `pars_cruciformis_vaginae_fibrosae_digiti_manus` | Pars cruciformis vaginae fibrosae digiti manus | el | Parmakların fibröz kılıfının çapraz bölümü. | hayır |
| `fascia_deltoidea` | Fascia deltoidea | omuz | M. deltoideus'u örter. | hayır |
| `fascia_brachii` | Fascia brachii | kol | Kolun derin fasyası; omuzdan dirseğe uzanır (birden çok bölge). | hayır |
| `septum_intermusculare_mediale_brachii` | Septum intermusculare mediale brachii | kol | Kolun ön ve arka bölmelerini ayırır. | hayır |
| `septum_intermusculare_laterale_brachii` | Septum intermusculare laterale brachii | kol | Kolun ön ve arka bölmelerini ayırır. | hayır |
| `fascia_antebrachii` | Fascia antebrachii | on-kol | Ön kolun derin fasyası; dirsekten bileğe uzanır (birden çok bölge). | hayır |
| `retinaculum_extensorium_carpi` | Retinaculum extensorium carpi | el | El bileğinin arkasında; veride bilek eklemi el alt bölgesinde. Ön kol da olabilir (TA2'de fascia antebrachii'nin parçası). | evet |
| `fascia_dorsalis_manus` | Fascia dorsalis manus | el | El sırtının fasyası. | hayır |
| `ligamentum_metacarpeum_transversum_superficiale` | Ligamentum metacarpeum transversum superficiale | el | Avuçta, metakarp başları hizasında. | hayır |
| `aponeurosis_palmaris` | Aponeurosis palmaris | el | Avucun ortasında. | hayır |
| `retinaculum_flexorium_carpi` | Retinaculum flexorium carpi | el | Karpal kemikler arasında köprü kurar, canalis carpi'nin tavanı. | hayır |

### Açık karar 44: alt ekstremitedeki 54 kayıt (birincil alt bölge)

| Kimlik | Latince ad | Önerilen | Gerekçe | Kuşkulu |
|---|---|---|---|---|
| `bursa_subcutanea_trochanterica` | Bursa subcutanea trochanterica | kalca | Trochanter major üzerindeki deri altında. | hayır |
| `bursa_trochanterica_musculi_glutei_maximi` | Bursa trochanterica musculi glutei maximi | kalca | M. gluteus maximus ile trochanter major arasında. | hayır |
| `bursae_trochantericae_musculi_glutei_medii` | Bursae trochantericae musculi glutei medii | kalca | M. gluteus medius tendonu ile trochanter major arasında. | hayır |
| `bursa_trochanterica_musculi_glutei_minimi` | Bursa trochanterica musculi glutei minimi | kalca | M. gluteus minimus tendonu ile trochanter major arasında. | hayır |
| `bursa_musculi_piriformis` | Bursa musculi piriformis | kalca | M. piriformis tendonu ile trochanter major arasında. | hayır |
| `bursa_ischiadica_obturatoris_interni` | Bursa ischiadica obturatoris interni | kalca | M. obturator internus ile incisura ischiadica minor arasında. | hayır |
| `bursa_subtendinea_obturatoris_interni` | Bursa subtendinea obturatoris interni | kalca | M. obturator internus tendonu ile kalça eklem kapsülü arasında. | hayır |
| `bursae_intermusculares_gluteae` | Bursae intermusculares gluteae | kalca | Gluteal kasların tendonları arasında. | hayır |
| `bursa_ischiadica_musculi_glutei_maximi` | Bursa ischiadica musculi glutei maximi | kalca | M. gluteus maximus ile tuber ischiadicum arasında. | hayır |
| `bursa_iliopectinea` | Bursa iliopectinea | kalca | M. iliopsoas ile kalça eklem kapsülü ve eminentia iliopubica arasında; iliopsoas veride kalçada. Uyluk (trigonum femorale) da olabilir. | evet |
| `bursa_subtendinea_iliaca` | Bursa subtendinea iliaca | kalca | M. iliopsoas tendonu ile trochanter minor arasında. Uyluk da olabilir. | evet |
| `bursa_superior_musculi_bicipitis_femoris` | Bursa superior musculi bicipitis femoris | kalca | Tuber ischiadicum'da, caput longum'un başlangıcının altında. Uyluk da olabilir. | evet |
| `bursa_subcutanea_prepatellaris` | Bursa subcutanea prepatellaris | diz | Patellanın önünde, deri altında. | hayır |
| `bursa_subfascialis_prepatellaris` | Bursa subfascialis prepatellaris | diz | Patellanın önünde, fasya altında. | hayır |
| `bursa_subtendinea_prepatellaris` | Bursa subtendinea prepatellaris | diz | Patellanın önünde, quadriceps tendonu altında. | hayır |
| `bursa_suprapatellaris` | Bursa suprapatellaris | diz | Patellanın üstünde, quadriceps tendonu ile femur arasında; eklem boşluğuyla bağlantılıdır. | hayır |
| `bursa_subcutanea_infrapatellaris` | Bursa subcutanea infrapatellaris | diz | Lig. patellae önünde, deri altında. | hayır |
| `bursa_infrapatellaris_profunda` | Bursa infrapatellaris profunda | diz | Lig. patellae ile tibia arasında. | hayır |
| `bursa_subcutanea_tuberositatis_tibiae` | Bursa subcutanea tuberositatis tibiae | diz | Tuberositas tibiae önünde, deri altında. Bacak da olabilir. | evet |
| `bursa_subtendinea_musculi_sartorii` | Bursa subtendinea musculi sartorii | diz | M. sartorius tendonu ile gracilis ve semitendinosus tendonları arasında, tibianın medial yüzünde. | hayır |
| `bursa_anserina` | Bursa anserina | diz | Pes anserinus ile lig. collaterale tibiale arasında. | hayır |
| `bursa_subtendinea_inferior_musculi_bicipitis_femoris` | Bursa subtendinea inferior musculi bicipitis femoris | diz | M. biceps femoris tendonu ile lig. collaterale fibulare arasında. | hayır |
| `bursa_subtendinea_lateralis_musculi_gastrocnemii` | Bursa subtendinea lateralis musculi gastrocnemii | diz | Gastrocnemius lateral başı ile eklem kapsülü arasında. | hayır |
| `bursa_subtendinea_medialis_musculi_gastrocnemii` | Bursa subtendinea medialis musculi gastrocnemii | diz | Gastrocnemius medial başı ile eklem kapsülü arasında. | hayır |
| `bursa_musculi_semimembranosi` | Bursa musculi semimembranosi | diz | M. semimembranosus tendonu ile tibia ve gastrocnemius medial başı arasında. | hayır |
| `bursa_subcutanea_malleoli_lateralis` | Bursa subcutanea malleoli lateralis | ayak | Malleolus lateralis üzerinde; veride ayak bileği eklemi ayak alt bölgesinde. Bacak da olabilir. | evet |
| `bursa_subcutanea_malleoli_medialis` | Bursa subcutanea malleoli medialis | ayak | Malleolus medialis üzerinde; ayak bileği. Bacak da olabilir. | evet |
| `bursa_subtendinea_musculi_tibialis_anterioris` | Bursa subtendinea musculi tibialis anterioris | ayak | M. tibialis anterior tendonu ile os cuneiforme mediale arasında. | hayır |
| `bursa_subcutanea_calcanea` | Bursa subcutanea calcanea | ayak | Tendo calcaneus'un arkasında, deri altında. | hayır |
| `bursa_subtendinea_calcanea` | Bursa subtendinea calcanea | ayak | Tendo calcaneus ile calcaneus arasında. | hayır |
| `vagina_tendinis_musculi_tibialis_anterioris` | Vagina tendinis musculi tibialis anterioris | ayak | Ayak bileğinin önünde, retinaculum extensorium altında (vaginae tarseae). | hayır |
| `vagina_tendinum_extensoris_longi_digitorum` | Vagina tendinum extensoris longi digitorum | ayak | Ayak bileğinin önünde, retinaculum extensorium altında. | hayır |
| `vagina_tendinum_flexoris_longi_digitorum` | Vagina tendinum flexoris longi digitorum | ayak | Malleolus medialis arkasında, retinaculum flexorium altında. | hayır |
| `vagina_tendinis_musculi_tibialis_posterioris` | Vagina tendinis musculi tibialis posterioris | ayak | Malleolus medialis arkasında, retinaculum flexorium altında. | hayır |
| `vagina_tendinis_flexoris_longi_hallucis` | Vagina tendinis flexoris longi hallucis | ayak | Malleolus medialis arkasında, retinaculum flexorium altında. | hayır |
| `vagina_communis_tendinum_musculorum_fibularium` | Vagina communis tendinum musculorum fibularium | ayak | Malleolus lateralis arkasında, retinacula fibularia altında. Bacağın alt ucuna da taşar. | evet |
| `vagina_plantaris_tendinis_musculi_fibularis_longi` | Vagina plantaris tendinis musculi fibularis longi | ayak | Ayak tabanında, m. fibularis longus tendonunu sarar. | hayır |
| `fascia_musculi_piriformis` | Fascia musculi piriformis | kalca | M. piriformis'i örter; kas veride kalçada. Pelvis ile sınırda. | evet |
| `fascia_lata` | Fascia lata | uyluk | Uyluğun derin fasyası; kalçadan dize uzanır (birden çok bölge). Kalça da olabilir. | evet |
| `septum_intermusculare_laterale_femoris` | Septum intermusculare laterale femoris | uyluk | Uyluğun bölmelerini ayırır. | hayır |
| `septum_intermusculare_mediale_femoris` | Septum intermusculare mediale femoris | uyluk | Uyluğun bölmelerini ayırır. | hayır |
| `arcus_iliopectineus` | Arcus iliopectineus | kalca | Lig. inguinale ile eminentia iliopubica arasında, lacuna musculorum ile lacuna vasorum'u ayırır; iliopsoas veride kalçada. Uyluk (trigonum femorale) da olabilir. | evet |
| `fascia_poplitea` | Fascia poplitea | diz | Fossa poplitea'nın tavanı. | hayır |
| `fascia_cruris` | Fascia cruris | bacak | Bacağın derin fasyası; dizden ayak bileğine uzanır (birden çok bölge). | hayır |
| `septum_intermusculare_anterius_cruris` | Septum intermusculare anterius cruris | bacak | Bacağın ön ve lateral bölmelerini ayırır. | hayır |
| `septum_intermusculare_posterius_cruris` | Septum intermusculare posterius cruris | bacak | Bacağın lateral ve arka bölmelerini ayırır. | hayır |
| `septum_intermusculare_transversum_cruris` | Septum intermusculare transversum cruris | bacak | Arka bölmenin yüzeysel ve derin bölümlerini ayırır. | hayır |
| `retinaculum_extensorium_superius_tali` | Retinaculum extensorium superius tali | ayak | Ayak bileği ekleminin hemen üstünde, tibia ile fibula arasında; öbür bilek retinakulumlarıyla birlikte ayak. Bacak da olabilir. | evet |
| `retinaculum_extensorium_inferius_tali` | Retinaculum extensorium inferius tali | ayak | Ayak sırtında, ayak bileğinin önünde. | hayır |
| `retinaculum_flexorium_tali` | Retinaculum flexorium tali | ayak | Malleolus medialis ile calcaneus arasında. | hayır |
| `retinaculum_fibulare_superius` | Retinaculum fibulare superius | ayak | Malleolus lateralis ile calcaneus arasında. Bacak da olabilir. | evet |
| `retinaculum_fibulare_inferius` | Retinaculum fibulare inferius | ayak | Calcaneus'un lateral yüzünde. | hayır |
| `aponeurosis_plantaris` | Aponeurosis plantaris | ayak | Ayak tabanında. | hayır |
| `ligamentum_metatarseum_transversum_superficiale` | Ligamentum metatarseum transversum superficiale | ayak | Ayak tabanında, metatars başları hizasında. | hayır |

Sorular:
1. Liste olduğu gibi onaylansın mı? Kuşkulu satırlarda gerekçedeki öbür seçeneği isterseniz satır numarasıyla yazın.
2. 43 için `ekAltBolge` alanı ve "kamera yalnız birincil alt bölgeye bakar" kuralı uygun mu?

## 3. Latince yer adlarında Türkçe sözcük (açık karar 53)

Bu sekiz yerin Latince adı düzelene kadar İngilizce arayüzde gösterilmiyor (209). Düzeltme kas simülatöründe yapılır; simülatör deposuna onayınız olmadan yazılmaz. Önerilerde yalnız parantez dışı düzeltildi; parantez içindeki Türkçe ayrıntılar Türkçe arayüz için kalabilir.

| # | Kas | Alan | Şimdiki metin (simülatörde) | İngilizce arayüzde görünen | Türkçe sözcükler | Önerilen Latince | Kuşku |
|---|---|---|---|---|---|---|---|
| 1 | `subclavius` | origo | costa I ile kıkırdağının birleşim yeri | costa I ile kıkırdağının birleşim yeri | ile, kıkırdağının, birleşim, yeri | **costa I et cartilago costalis I** (birleşim yeri ayrıntısı İngilizce adda zaten var; tam karşılık istenirse: *junctio costae I et cartilaginis costalis*) | orta |
| 2 | `brachioradialis` | insersiyo | radius distal ucu (lateral yüz, processus styloideus'un hemen proksimali) | radius distal ucu | distal ucu ("distal" da Latince değil) | **extremitas distalis radii** (parantez olduğu gibi kalabilir) | düşük, FIPAT |
| 3 | `psoas_major` | origo | corpora vertebrarum T12–L5 ve aradaki disci intervertebrales | corpora vertebrarum T12–L5 et aradaki disci intervertebrales | aradaki (ve → et kodda) | **corpora vertebrarum T12–L5 et disci intervertebrales** ("aradaki" atılır; aralarındaki diskler olduğu açık). Sözcük korunmak istenirse: *disci intervertebrales interpositi* | düşük |
| 4 | `obturator_internus` | origo | foramen obturatum çevresi (ramus inferior ossis pubis, ramus ossis ischii) | foramen obturatum çevresi | çevresi | **margo foraminis obturati** (parantez kalır). Seçenek: *ossa circa foramen obturatum* | orta |
| 5 | `rectus_femoris` | origo | acetabulum üstündeki oluk ve kalça eklem kapsülü | acetabulum üstündeki oluk et kalça eklem kapsülü | üstündeki, oluk, kalça, eklem, kapsülü (ve → et kodda) | **sulcus supraacetabularis et capsula articularis articulationis coxae** (TA2 1319: *Sulcus supraacetabularis*, depodaki FIPAT tablosunda var). Kısa biçim: *capsula articularis coxae* | sulcus: düşük; kapsül ifadesi: orta |
| 6 | `extensor_brevis_digitorum` | insersiyo | m. extensor digitorum longus tendonları (II–IV. parmaklar, lateral taraf) | m. extensor digitorum longus tendonları | tendonları | **tendines musculi extensoris longi digitorum** (TA2 sözcük sırası: *Extensor longus digitorum*). Simülatörün öbür yerlerindeki sırayla (*tendo musculi flexoris digitorum longi*) tutarlı olsun istenirse: *tendines musculi extensoris digitorum longi* | düşük |
| 7 | `palmaris_brevis` | insersiyo | elin medial kenarının derisi (dermis) | elin medial kenarının derisi | elin, kenarının, derisi ("medial" da Latince değil) | **cutis marginis medialis manus**. Seçenek: *cutis marginis ulnaris manus* | orta |
| 8 | `psoas_minor` | origo | corpora vertebrarum T12–L1 (yan yüzler) ve aradaki discus intervertebralis | corpora vertebrarum T12–L1 et aradaki discus intervertebralis | aradaki (ve → et kodda) | **corpora vertebrarum T12–L1 et discus intervertebralis** (parantez kalır). Seçenek: *discus intervertebralis interpositus* | düşük |

Soru: Önerilen Latince biçimler (ya da satırdaki seçenekler) onaylansın mı? Onaylanırsa simülatörde düzeltilir ve İngilizce arayüzdeki gizleme kaldırılır.

## 4. TA2'nin Part 1, 4 ve 5'inin güncel sürümü (açık karar 22)

- FIPAT'ın sunduğu güncel sürüm üç bölümde de 2.07'dir (bizdeki 2.06 idi). Belgeler 7 Aralık 2026'da Dalhousie'nin dosya sunucusundan indirildi; `fipat.library.dal.ca` adresi bugün açılmıyor.
- Part 4 ve 5'ten kullandığımız 986 terimin hiçbirinde Latince, İngiliz ya da Amerikan İngilizcesi yazımı tablomuzdan farklı değil. 2.06 ile 2.07 arasındaki farklar Errata'nın 2.07 bölümündeki dokuz düzeltmedir; bunlar tabloda zaten vardı. Part 4 ve 5'teki dört dizgi hatası (3990, 5126, 5258, 5893) 2.07'de de duruyor; dizgi tablosu geçerli.
- Part 1'den terim kullanmıyoruz.
- Değişen tek veri, terim tablosundaki `sayfa` sütunudur: 108 satırın sayfa numarası bir kayar (Part 4'te 9, Part 5'te 99). Sayfada gösterilen hiçbir veri değişmez. Hazır yama: `ham/raporlar/acik-kararlar-2026-12-07/ta2-fipat-sayfa-2.07.patch`.
- Yan bulgu: terim tablosunun "öbür terimler" sütununda LAD, PICA, AICA ve SCA kısaltmaları "Lad", "Pica" gibi küçük harfle duruyor (birleştirme betiğinin kusuru; yayına girmiyor).

Sorular:
1. Sayfa numaraları ve belgelerdeki sürüm ifadeleri (`KAYNAK-SURUM.md`, `LISANSLAR.md` içindeki terim tablosu açıklaması, `VERI-HATTI.md`) 2.07'ye göre güncellensin mi?
2. Kısaltmalar düzeltilsin mi (betik de kısaltmaları koruyacak biçimde)?
3. 2.06 kopyaları `ham/ta2/` altında kalsın mı, silinsin mi? (Depoya girmiyorlar.)

## 5. Terminologia Neuroanatomica (açık kararlar 28 ve 30)

Lisans maddesi `LISANSLAR.md` dosyasına yazıldı (izninizle). Bulunanlar:

| Konu | TNA | Latince | İngilizce |
|---|---|---|---|
| Artery of central sulcus | 503 (Bölüm 1, basılı s. 21) | Arteria sulci centralis | Artery of central sulcus |
| Subsantral bölge | 2028, 2029, 2030 (basılı s. 61; Endnote 85, s. 85) | Sulcus subcentralis anterior; Gyrus subcentralis; Sulcus subcentralis posterior | Anterior subcentral sulcus; Subcentral gyrus; Posterior subcentral sulcus |
| Ön oksipital oluk | yok | | |

- Kuralınıza göre arter ve subsantral bölge için TNA adıyla kayıt açılabilir. Ancak terimler bu taramada tek okuyucuyla okundu; veri dosyasına girmeden önce 69. karardaki ikinci, bağımsız okuma gerekir. Bu yüzden şimdilik kayıt açılmadı: arter dışarıda, iki bölge gri bağlam yüzeyi olarak çiziliyor (209).
- Subsantral bölge kaynakta tek ağdır ve TNA'nın üç terimini birlikte kapsar (Destrieux atlası da bölgeyi "subsantral kıvrım ve olukları" diye adlandırır).
- TNA arteri Arteria cerebri media'nın üst kortikal dalları arasında, Arteria sulci precentralis ile Arteria sulci postcentralis arasında sayar; frontal ya da parietal ara başlık vermez.
- Ön oksipital oluğun TNA'da terimi yok. Destrieux bölgesinin adında Incisura preoccipitalis (TA2 5438, TNA 2008) da geçer, ama çentik bir noktaya yakındır, bölge ise geniş bir oluk alanıdır. Kuralınıza göre bölge gri kalır; çentiğe bağlamak yalnız bilginize sunulan bir seçenektir.

Sorular:
1. İkinci okuma yapılıp arter (Arteria sulci centralis) ve subsantral bölge için kayıt açılsın mı?
2. Subsantral bölge: tek kayıt mı (Gyrus subcentralis; ağ bu kayda bağlanır, iki oluk notta anılır), yoksa üç kayıt mı (ağ birinde, öbür ikisi ağsız)?
3. Arter hangi kaydın altına bağlansın? Önerim doğrudan Arteria media cerebri (TA2 4509), TNA'nın sırasına en yakın seçenek.

## 6. Beyaz cevherin kaynağı (açık kararlar 48 ve 33)

Brainder'ın "Brain for Blender" dosyaları resmî sayfasından indirildi (lisans: CC BY-SA 3.0 Unported, Anderson M. Winkler) ve beyin modelimizdeki ağlarla karşılaştırıldı.

- **Substantia alba telencephali (TA2 5573) Brainder'dandır.** Brainder'ın sol yarıküre gri-beyaz cevher sınır yüzeyinden (`lh.white`) sadeleştirilip ölçeklenerek yerleştirilmiş; sağ yarı Z-Anatomy'nin aynasıdır. Yüzeyler arası ortanca uzaklık yaklaşık 0,5 mm; yanlış adaylar (aynalanmış sağ yarıküre, dış korteks yüzeyi) belirgin biçimde daha uzak. Güven yüksek.
- **Mesencephalon ve Corpus callosum Brainder'dan değildir** (güven yüksek). "White matter, University of Washington" modelinin kendisi bulunamadığı için oradan gelip gelmedikleri sınanamadı. 33. karar gereği sinir dosyasında kalıyorlar.
- Lisans: CC BY-SA 3.0, uyarlamaların aynı öğeleri taşıyan daha sonraki bir sürümle paylaşılmasına izin verir; beyin dosyasının lisansı (CC BY-SA 4.0) değişmez. Yalnız atfın ifadesi değişir.

Atıf önerisi (uygulanmadı):

- `LISANSLAR.md`, 2. bölüm: "beyin korteksi ve telencephalon beyaz cevheri ("Brain for Blender", CC BY-SA 3.0) ile öbür beyaz cevher parçaları, Z-Anatomy'den"; açıklama: "Brain for Blender" parçalarının uyarlamaları CC BY-SA 4.0 ile paylaşılabilir; öbür beyaz cevher parçalarının (yollar, forniks gibi) özgün kaynağı ve lisansı belirsizdir.
- `LISANSLAR.md`, 3. bölüm, uyarlanmış parçalar tablosu: Brainder satırı "Beyin korteksi ve telencephalon beyaz cevheri" olur ve karşılaştırmanın sonucunu anar; "White matter" satırı "Öbür beyaz cevher parçaları" olur.
- "Kaynaklar ve lisans" sayfası, Türkçe: "Beyin korteksi ve beyaz cevherin yarıküre yüzeyi (Substantia alba telencephali) Anderson M. Winkler'in "Brain for Blender" modellerinden uyarlanmıştır." Not: "Z-Anatomy, öbür beyaz cevher parçalarının (örneğin yolların) özgün kaynağını ve lisansını belirtmez. Bu parçalar beyin korteksiyle birlikte ayrı bir model dosyasında (beyin) tutulur. Brainder'ın lisansı (CC BY-SA 3.0) uyarlamaların CC BY-SA 4.0 ile paylaşılmasına izin verir."
- İngilizce: "The cerebral cortex and the hemispheric white matter surface (Substantia alba telencephali) are adapted from Anderson M. Winkler's "Brain for Blender" models." Not: "Z-Anatomy does not state the original source or the licence of the other white matter parts (for example the tracts). These parts are kept, together with the cerebral cortex, in a separate model file (beyin). The Brainder licence (CC BY-SA 3.0) allows adaptations to be shared under CC BY-SA 4.0."
- Z-Anatomy'nin kendi istediği atıf satırı olduğu gibi kalır.

Sorular:
1. Atıf önerisi uygulansın mı (lisans metni ve sayfa)?
2. Sayfadaki "beyaz cevherin yarıküre yüzeyi (Substantia alba telencephali)" ifadesi uygun mu?

Yan bulgu (kapsam dışı): Hippocampus ağımız Brainder'ın sol hippocampus'una yakın duruyor, ama sonuç kesin değil. Öneri yapılmadı.

## 7. Paranasal sinüsler (açık karar 39)

Sonuç ve sorular `belgeler/EKSIK-YAPILAR.md` dosyasının "Paranasal sinüsler" bölümündedir. Kısaca: dört sinüsü birden, iki yanı ayrı ve uygun lisansla veren bir kaynak bulunamadı. En uygun seçenek Sinus maxillaris için NasalSeg'dir (CC BY 4.0); dört sinüs için NIH 3D'deki üst solunum yolu dökümü (CC BY 4.0, tek parça) ikinci sıradadır.

## 8. Modeli olmayan yapılar için not (açık karar 38)

Önerilen not metni (kartta, modeli olmayan yapıda gösterilir):

- Türkçe: "Bu yapının 3B modeli henüz yok: kullandığımız açık modellerde ayrı bir parça olarak bulunmuyor. Uygun lisanslı bir model bulunursa eklenecek."
- İngilizce: "This structure has no 3D model yet: the open models we use do not include it as a separate part. It will be added if a suitably licensed model is found."

Kapsam: Colon sigmoideum, Canalis analis, Vagina ve dış genital organlar, Organum olfactorium, lenf damarları. Caecum'un artık ağı var (200. karar; kesim yerini onaylamanızı bekliyor, açık karar 50).

Soru: Metin uygun mu? Daha kısa bir seçenek: "3B modeli henüz yok." / "No 3D model yet."

## 9. Caecum'un kesim yeri (açık karar 50)

Colon ascendens ağı 0,975 m yüksekliğinde yatay bir düzlemle kesildi; alt parça Caecum'a bağlandı (200. karar). Kesim yerini sayfada görmek için yerelde önce sindirim sahnesi kurulur (`http://localhost:8000/site/?taslak=1#/sahne/sistem/sindirim`), sonra arama kutusuna "caecum" yazılır: Caecum turuncu, üstündeki Colon ascendens pembe görünür. Ekran görüntüsü: `ham/raporlar/acik-kararlar-2026-12-07/caecum-kesimi.jpg` (depo dışında).

Soru: Kesim yeri uygun mu? Uygunsa kalır; değilse düzlemin yüksekliğini söylemeniz yeter.
