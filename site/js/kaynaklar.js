// @ts-check
// "Kaynaklar ve lisans" sayfası. Buradaki atıflar ve lisans metni depodaki
// LISANSLAR.md ile aynıdır; orası değişirse burası da güncellenir. Atıf
// cümleleri kaynakların istediği biçimde, çevrilmeden yazılır. Kendi içeriğimiz
// ve kodumuzla ilgili paragraflar LISANSLAR.md 1. bölümündeki metindir
// (belgeler/KARARLAR.md, 43 ve 57); İngilizcesi çeviridir.
import { AYAR } from './ayar.js';
import { el } from './dom.js';

/** @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri */

const ATIF_Z_ANATOMY = 'Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0';
// BodyParts3D atfı DBCLS'in bugünkü lisansıyla (CC BY 4.0) öne yazılır; Z-Anatomy şablonundaki
// "CC-BY-SA 2.1 Japan" biçimi not olarak kalır (KARARLAR.md, 209). Ek kaynaklarda da aynı atıf kullanılır.
const ATIF_BODYPARTS3D = 'BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International';
// Z-Anatomy'nin lisans belgesinde, başka kaynaklardan uyarladığı parçalar için istenen atıflar
// (sinir ve beyin modelleri; LISANSLAR.md 3. bölüm). Korteks için kaynağın kendi atfı ayrıca yazılır.
const ATIF_BRAINDER_Z = '"Brainder" and "White matter" from the University of Washington';
const ATIF_DUNDEE = 'Cranial Nerves and Foramina - by University of Dundee, CAHID - CC-BY 4.0';
const ATIF_BRAINDER = 'Brain for Blender, Anderson M. Winkler, brainder.org, CC BY-SA 3.0';
// Ticari olmayan lisanslı dosyanın (bobrek-nc) atfı; Z-Anatomy'nin lisans belgesindeki biçimiyle.
const ATIF_BOBREK = 'Kidney - by Lissie Cowley - CC-BY-NC 4.0';
// Z-Anatomy'de olmayan yapılar için alınan ek kaynakların atıfları (LISANSLAR.md 3. bölüm, "Ek kaynaklar").
const ATIF_HRA = 'Human Reference Atlas (HRA), HuBMAP: 3D Reference Organs, Visible Human Project female (uterus-female v1.2, doi:10.48539/HBM627.VTKD.892; fallopian-tube-female-left v1.2, doi:10.48539/HBM529.KBQT.896; fallopian-tube-female-right v1.2; ovary-female-left v1.3, doi:10.48539/HBM695.KCXS.294; ovary-female-right v1.3). Kristen Browne, Heidi Schlehlein. CC BY 4.0';
const ATIF_IEMAP = 'Ahmadi SA, Raiser TM, Rühl RM, Flanagin V, zu Eulenburg P. IE-Map: a novel in-vivo atlas and template of the human inner ear. Sci Rep 11, 3293 (2021). doi:10.1038/s41598-021-82716-0. CC BY 4.0';
const ATIF_DAVID = 'David R, Stoessel A, Berthoz A, Spoor F, Bennequin D. Assessing morphology and function of the semicircular duct system: introducing new in-situ visualization and software toolbox. Sci Rep 6, 32772 (2016). doi:10.1038/srep32772. CC BY 4.0';
const ADRES_CC_BY = 'https://creativecommons.org/licenses/by/4.0/';
// Görüntüleme setlerinin kaynağı (LISANSLAR.md 6. bölüm; belgeler/KARARLAR.md 227).
const ATIF_TOTALSEG = 'Wasserthal J, Breit HC, Meyer MT, Pradella M, Hinck D, Sauter AW, Heye T, Boll DT, Cyriac J, Yang S, Bach M, Segeroth M. TotalSegmentator: Robust Segmentation of 104 Anatomic Structures in CT Images. Radiology: Artificial Intelligence 2023;5(5):e230024. doi:10.1148/ryai.230024. Dataset: TotalSegmentator v2.0.1, doi:10.5281/zenodo.10047292. CC BY 4.0';
const ATIF_TOTALSEG_MR = "Akinci D'Antonoli T, Berger LK, Indrakanti AK, Vishwanathan N, Weiss J, Jung M, Berkarda Z, Rau A, Reisert M, Küstner T, Walter A, Merkle EM, Boll DT, Breit HC, Nicoli AP, Segeroth M, Cyriac J, Yang S, Wasserthal J. TotalSegmentator MRI: Robust Sequence-independent Segmentation of Multiple Anatomic Structures in MRI. Radiology 2025;314(2):e241613. doi:10.1148/radiol.241613. Dataset: TotalSegmentator MRI v3.0.0, doi:10.5281/zenodo.22688334. CC BY 4.0";
const ATIF_OAIZIB_CM = 'Yao Y, Zhong J, Zhang L, Khan S, Chen W. CartiMorph: A framework for automated knee articular cartilage morphometrics. Medical Image Analysis 2024;91:103035. doi:10.1016/j.media.2023.103035. Dataset: OAIZIB-CM v1.0, doi:10.5281/zenodo.14934086. CC BY-NC 4.0';
const ATIF_OAI_ZIB = 'Ambellan F, Tack A, Ehlke M, Zachow S. Automated segmentation of knee bone and cartilage combining statistical shape knowledge and convolutional neural networks: Data from the Osteoarthritis Initiative. Medical Image Analysis 2019;52:109-118. doi:10.1016/j.media.2018.11.009. Dataset: OAI-ZIB, doi:10.12752/4.ATEZ.1.0. CC BY 4.0';
const ATIF_TA2 = 'FIPAT. Terminologia Anatomica. 2nd ed. FIPAT.library.dal.ca. Federative International Programme for Anatomical Terminology, 2019.';
const ATIF_ATLAS = 'Baş-Boyun Anatomi Atlası, Mert Ocak, CC BY-SA 4.0, atlas.mertocak.com, doi:10.5281/zenodo.23773573';
const ATIF_KOD = 'Anatomia Turcica, Mert Ocak, CC BY-SA 4.0';

const ADRES_CC_BY_SA = 'https://creativecommons.org/licenses/by-sa/4.0/';
const ATIF_STS_TOOTH = 'Wang Y, Ye F, Chen Y, Wang C, Wu C, Xu F, Ma Z, Liu Y, Zhang Y, Cao M, Chen X. A multi-modal dental dataset for semi-supervised deep learning image segmentation. Scientific Data 2025;12:117. doi:10.1038/s41597-024-04306-9. Dataset: STS-Tooth, doi:10.5281/zenodo.10597292. CC BY 4.0';
const ATIF_OPENEAR = 'Sieber D, Erfurt P, John S, Ribeiro dos Santos G, Schurzig D, Sørensen MS, Lenarz T. The OpenEar library of 3D models of the human temporal bone based on computed tomography and micro-slicing. Scientific Data 2019;6:180297. doi:10.1038/sdata.2018.297. Dataset: doi:10.5281/zenodo.1473724. CC BY 4.0';
const ATIF_TOPBRAIN = 'Yang K, Shi P, Huang H, Musio F, Baazaoui H, Aydin OU, Hilbert A et al. TopBrain segmentation challenge for whole brain vessel anatomy. medRxiv 2026. Dataset: TopBrain Challenge Data Release, TopBrain Challenge Organizers, doi:10.5281/zenodo.16878417';
const ATIF_WHOLE_SPINE = 'Molinier N, Bédard S, Boudreau M, Callot V, Pageot C, Laines-Medina N, Alonso-Ortiz E, Valošek J, Cohen-Adad J. Whole-Spine Anatomical MRI dataset & B0 simulations. OpenNeuro ds005616, doi:10.18112/openneuro.ds005616.v1.1.6. CC0 1.0';
const ATIF_TOPCOW = 'Yang K, Musio F, Ma Y, Juchler N, Paetzold JC, Al-Maskari R et al. The TopCoW Challenge: Topology-Aware Circle of Willis Segmentation for CT and MR Angiography. arXiv:2312.17670';
const ATIF_VH_NLM = 'The Visible Human Project, female cryosection images. Courtesy of the U.S. National Library of Medicine.';
const ATIF_VH_DU = 'Andreassen TE, Hume DR, Hamilton LD et al. Three dimensional lower extremity musculoskeletal geometry of the Visible Human female and male. Scientific Data 2023;10:34. doi:10.1038/s41597-022-01905-2. Dataset: Digital Commons @ University of Denver, doi:10.56902/COB.vh.2022.1. CC BY 4.0';
const ATIF_BONEHUB = 'Alavi SH, Asseln M. Visible-Human-3d-Models. Hugging Face, 2026. doi:10.57967/hf/10464. CC BY 4.0';
const ATIF_LUSEBRINK = 'Lüsebrink F, Mattern H, Yakupov R, Acosta-Cabronero J, Ashtarayeh M, Oeltze-Jafra S, Speck O. Comprehensive ultrahigh resolution whole brain in vivo MRI dataset as a human phantom. Scientific Data 2021;8:138. doi:10.1038/s41597-021-00923-w. Dataset: OpenNeuro ds003563, doi:10.18112/openneuro.ds003563.v1.1.0. CC0 1.0';
const ATIF_TOOTHFAIRY3 = 'Bolelli F et al. Segmenting Maxillofacial Structures in CBCT Volumes. CVPR 2025 (TotalSegmentator teeth model, trained on ToothFairy3)';
const ADRES_CC_BY_NC = 'https://creativecommons.org/licenses/by-nc/4.0/';
const ADRES_Z_ANATOMY = 'https://github.com/Z-Anatomy/Models-of-human-anatomy';
const ADRES_DEPO = 'https://github.com/mertuil/Anatomia-Turcica';

/** Modelden çizilen görüntülerin altındaki atıfların sırası (bu sayfadaki sırayla). */
const MODEL_ATIF_SIRASI = [ATIF_Z_ANATOMY, ATIF_BODYPARTS3D, ATIF_BRAINDER_Z, ATIF_BRAINDER, ATIF_DUNDEE, ATIF_BOBREK, ATIF_HRA, ATIF_IEMAP, ATIF_DAVID];

/**
 * Sayfanın model dosyalarından çizdiği bir görüntünün (levha) atıfları: çizime giren model
 * dosyalarının kaynakları, bu sayfadaki sırayla ve birer kez (LISANSLAR.md, 3. bölüm).
 * Adı "-bp3d", "-hra" ya da "-iemap" ile biten dosyalar ek kaynaklardandır; öbürleri Z-Anatomy'den.
 * @param {Iterable<string>} modeller Model dosyalarının adları ("iskelet", "sindirim-bp3d")
 * @returns {string[]}
 */
export function modelAtiflari(modeller) {
  /** @type {Set<string>} */
  const atiflar = new Set();
  for (const ad of modeller) {
    if (ad.endsWith('-bp3d')) atiflar.add(ATIF_BODYPARTS3D);
    else if (ad.endsWith('-hra')) atiflar.add(ATIF_HRA);
    else if (ad.endsWith('-iemap')) { atiflar.add(ATIF_IEMAP); atiflar.add(ATIF_DAVID); }
    else {
      atiflar.add(ATIF_Z_ANATOMY);
      atiflar.add(ATIF_BODYPARTS3D);
      if (ad === 'beyin') { atiflar.add(ATIF_BRAINDER_Z); atiflar.add(ATIF_BRAINDER); }
      if (ad === 'sinir') atiflar.add(ATIF_DUNDEE);
      if (ad.endsWith('-nc')) atiflar.add(ATIF_BOBREK);
    }
  }
  return MODEL_ATIF_SIRASI.filter((a) => atiflar.has(a));
}

/**
 * Dış bağlantı. Yalnız tıklanınca açılır; sayfa kendiliğinden dış istek yapmaz.
 * @param {string} adres
 * @param {string} [metin] Verilmezse adresin kendisi (https:// olmadan) yazılır
 */
function bag(adres, metin) {
  return el('a', { href: adres, target: '_blank', rel: 'noopener noreferrer' }, metin ?? adres.replace(/^https:\/\//, ''));
}

/** @param {string} metin */
const atif = (metin) => el('blockquote', { sinif: 'atif', lang: 'en' }, metin);

const METIN = {
  tr: {
    giris: 'Anatomia Turcica, lisansları farklı parçalardan oluşur. Platformun kendi içeriği korunur, kodu CC BY-SA 4.0 ile paylaşılır; başka kaynaklardan türetilen dosyalar o kaynakların lisansını taşır.',
    modelBaslik: '3B modeller',
    goruntuBaslik: 'Görüntüleme',
    goruntuOmurga: 'Bütün omurga MR seti OpenNeuro\'daki whole-spine veri setinden tek bir katılımcıdır (sub-amuAL); lisansı CC0\'dır. Yüzün derisi ve önündeki dokular silindi. Omur, disk ve omurilik etiketleri veri setinde elle yapılmış ya da düzeltilmiş olarak işaretlidir; otomatik yapılmış öbür etiketler alınmadı. Veri seti:',
    goruntuArter: 'Beyin arterleri MR anjiyografi seti TopBrain 2025 veri setinden tek bir incelemedir (topcow_mr_008); veri sahibi Zürih Üniversite Hastanesi Nöroloji Bölümü\'dür. Kullanım koşulları (opendata.swiss, "BY ASK") ticari olmayan kullanıma izin verir, ticari kullanımı veri sahibinin iznine bağlar; bu yüzden dosyaları ayrı bir klasörde (goruntuleme/mr-beyin-arter-nc/) durur ve yalnız ticari olmayan kullanım içindir. Yüzün derisi silindi. Etiketler yarışma için elle çizilmiştir; arter parçaları bu platformda arterin bütününe ya da TA2\'deki dalına eşlendi. İstenen atıflar:',
    goruntuKesit: 'Gerçek kesitler ABD Ulusal Tıp Kütüphanesi\'nin Visible Human Project verisindeki kadın kadavranın kesit fotoğrafları ile aynı kadavranın 1993 NLM 1,5 T MR T1 ve T2 füzyon serileridir. NLM bu sitenin içeriğini onaylamış ya da desteklemiş değildir. Fotoğrafların üstüne binen BT\'yi fotoğraflara Denver Üniversitesi hizaladı; kemik etiketleri BoneHub\'ın aynı BT üzerindeki segmentasyonundandır (ikisi de CC BY 4.0); organ, damar ve kas etiketleri aynı BT\'den bu platformda TotalSegmentator ile otomatik üretildi (CC BY 4.0). Fotoğraflar ve MR serileri "Courtesy of the U.S. National Library of Medicine" koşuluyla kullanılır. Fotoğraflar ve MR serileri bu platformda BT\'ye ayrıca oturtuldu; hiza yaklaşıktır ve etiketler anatomik olarak ayrıca doğrulanmadı.',
    goruntuBeyin: 'Beyin MR seti (7 tesla) Lüsebrink ve arkadaşlarının tek bir gönüllüden elde ettiği veri setinden dört T1 çekiminin ortalamasıdır; lisansı CC0\'dır. Beynin çevresi dışındaki her şey (yüz, kulaklar, saçlı deri) silindi. Etiketler kaynağın yayımladığı FreeSurfer çıktısındandır; otomatik üretilmiştir, anatomik olarak doğrulanmamıştır. Veri setinin istediği atıf:',
    goruntuKulak: 'Temporal kemik ve kulak BT seti OpenEar veri setinden kadavradan çıkarılmış bir sağ temporal kemiğin (örnek ZETA) konik ışınlı BT görüntüsüdür. Görüntü yer işaretlerine göre yaklaşık anatomik eksenlere döndürüldü; değerleri gerçek HU değildir. Etiketler kaynağın elle yaptığı segmentasyondandır. İstenen atıf:',
    goruntuYuz: 'Yüz iskeleti BT seti STS-Tooth veri setinden tek bir konik ışınlı BT incelemesidir (Integrity_L_001). Kaynak voksel boyunu ve HU değerlerini vermez; görüntü değerleri HU benzeri sayılara çevrildi, ölçü yazılmaz ve yüzün önü (burun ve dudaklar) kaldırıldı. Etiketler TotalSegmentator\'ın açık craniofacial_structures ve teeth görevleriyle otomatik üretilmiştir; anatomik olarak doğrulanmamıştır. İstenen atıflar:',
    goruntuDiz: ['Diz MR seti OAIZIB-CM veri setinden tek bir dizdir (oaizib_416). Lisansı ticari olmayan kullanımla sınırlıdır; bu yüzden dosyaları ayrı bir klasörde (', 'goruntuleme/mr-diz-nc/', ') ', ' lisansıyla durur. Görüntüler Osteoarthritis Initiative (OAI) verisinden türetilmiştir; OAI, NIMH Data Archive (NDA) bünyesinde bir veri deposudur (National Institute of Mental Health ve NIAMS). Burada gösterilenler NIH\'in ya da veriyi toplayanların görüşünü yansıtmaz ve onların onayı anlamına gelmez. İstenen atıflar:'],
    goruntu: ['Görüntüleme ekranındaki kesit görüntüleri ve etiketleri herkese açık araştırma verisinden alınmıştır. Karın ve pelvis BT seti ile boyun, göğüs, karın ve pelvis BT seti TotalSegmentator veri setinden, bel omurgası ve karın MR setleri TotalSegmentator MRI veri setinden birer incelemedir. Bu dört TotalSegmentator setinin görüntü dosyaları (', 'goruntuleme/', ') ', ' lisansıyla, aşağıdaki atıflarla paylaşılır; öbür görüntüleme setlerinin kendi lisansları (CC0 1.0, CC BY-NC 4.0, BY ASK ve NLM koşulları) aşağıda ayrı ayrı belirtilmiştir. Değişiklikler: görüntü 8 bite kodlandı, vücut dışındaki hava kırpıldı, eksenler çevrildi; sınıflar bu platformun yapı kayıtlarına eşlendi ve tek bir etiket hacminde birleştirildi. Eşleme ve setlerin listesi (', 'veri/goruntuleme.json', ') CC BY-SA 4.0 ile paylaşılır. Voksel sekmesindeki 3B görünüm yeni bir veri değildir: sayfa onu bu setlerin etiketlerinden tarayıcıda çizer; görüntü setin lisansını ve atfını taşır.'],
    atlasBaslik: 'Baş-Boyun Anatomi Atlası',
    atlas: ['296 baş-boyun yapısının Gray\'s Anatomy (43. baskı) ve Moore\'s Clinically Oriented Anatomy (10. baskı) kaynaklarına göre doğrulanmış kart metinleri (veri/kartlar.json içindeki 1.487 onaylı yapı kartının yanında) Baş-Boyun Anatomi Atlası\'ndan alınmıştır. Bu baş-boyun kartları ve onlara eklenen bilgiler ayrı bir veri dosyasında (', 'veri/atlas-kartlari.json', ') ', ' lisansıyla, şu atıfla paylaşılır:'],
    model1: 'İskelet, eklem, kas, dolaşım, lenf, sinir, beyin, solunum, sindirim, ürogenital, endokrin ve duyu organları modelleri, kas yapışma alanları ve kemik işaretleri Z-Anatomy\'den türetilmiştir. Z-Anatomy modelleri de BodyParts3D\'den türetilmiştir. İstenen atıflar:',
    modelNot: 'Veri tabanının sahibi (DBCLS) BodyParts3D\'nin lisansını 27 Şubat 2025\'te CC BY 4.0 olarak güncellemiştir; Z-Anatomy\'nin güncel lisans belgesi de CC BY 4.0 yazar. Z-Anatomy şablonuyla gelen lisans dosyası atfı eski biçimiyle verir: "BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan".',
    model2: 'Sinir ve beyin modellerindeki bazı parçaları Z-Anatomy başka kaynaklardan uyarlamıştır. Z-Anatomy\'nin bunlar için istediği atıflar:',
    model3: 'Beyin korteksi Anderson M. Winkler\'in "Brain for Blender" modellerinden uyarlanmıştır:',
    modelNot2: 'Z-Anatomy, beyaz cevher parçalarının özgün kaynağını ve lisansını belirtmez. Bu parçalar beyin korteksiyle birlikte ayrı bir model dosyasında (beyin) tutulur.',
    modelNc: ['Böbrek parçaları ayrı bir model dosyasında durur (adı ', 'bobrek-nc', ' ile başlar). Z-Anatomy, bu parçalar için aşağıdaki modeli başvuru olarak kullandığını ya da uyarlayarak aldığını yazar. Bu modelin lisansı yalnız ticari olmayan kullanıma izin verir. Bu yüzden bu dosya yalnız ticari olmayan kullanım için, Z-Anatomy\'nin atfı ve aşağıdaki atıfla paylaşılır:'],
    ekBaslik: 'Z-Anatomy\'de olmayan yapılar',
    ek: ['Z-Anatomy\'de ağı olmayan bazı yapılar başka açık kaynaklardan alındı ve modelimize oturtuldu. Bu dosyalar ', ' lisansıyla, aşağıdaki atıflarla paylaşılır. İleum (', 'sindirim-bp3d', ') ve corona ciliaris (', 'duyu-bp3d', ') BodyParts3D\'den; kadın iç genital organları (', 'genital-hra', ') HRA\'dan, başka bir bedenden (Visible Human Project, kadın), bu yüzden biçimleri ve konumları yaklaşıktır; iç kulağın kemik ve zar labirenti (', 'kulak-iemap', ') IE-Map\'ten gelir. İç kulak önceki sürümlerde ticari olmayan lisanslı bir modelden alınıyordu; artık kullanılmıyor.'],
    modelLisans: ['Z-Anatomy\'den türetilen öbür model dosyaları (', 'modeller/', ' klasörü) ', ' lisansıyla paylaşılır. Kaynak: '],
    modelCizim: 'Çizimler (2B) ve küp görünümü bu modellerden tarayıcıda çizilir. Görüntü dosyası olarak yalnız çizim kataloğundaki küçük resimler durur; onlar da çizimlerin kendisinden üretilir. Görüntüler çizildikleri modellerin lisansını ve atıflarını taşır; her çizimin altında o çizime giren modellerin atıfları yazar. Ticari olmayan lisanslı böbrek dosyası çizimlerde kullanılmaz.',
    degisiklikBaslik: 'Yapılan değişiklikler',
    degisiklikler: [
      'İskelet modeli için kemikler, kaburga kıkırdakları ve dişler; eklem modeli için eklem kapsülleri, bağlar, zarlar, eklem diskleri, menisküsler, eklem dudakları ve corpus adiposum infrapatellare; kas modeli için kaslar, tendonlar, fasyalar, bursalar ve tendon kılıfları; dolaşım modeli için kalbin odacıkları, papiller kasları ve kapak yaprakçıkları, arterler ve venler; lenf modeli için lenf düğümleri ve lenfoid organlar (Thymus, Splen, Tonsilla palatina); sinir modeli için beyin sapı, beyincik, omurilik, beynin iç yapıları ve boşlukları, beyin ve omurilik zarları ile sinirler; beyin modeli için kaynakta ayrı malzemeyle ayırt edilen beyin parçaları (beyin korteksi, beyaz cevher yolları, komissürler, beyin sapı ve omuriliğin bazı parçaları); solunum modeli için burun ve gırtlak kıkırdakları, gırtlağın eklemi, bağları ve zarları, burun boşluğunun mukozası, epiglottis, soluk borusu, bronş ağacı (ana, lob ve segment bronşları), akciğer lobları ve plevra; sindirim modeli için dil, diş eti, yumuşak damak, tükürük bezleri ve kanalları, yutağın bölümleri, yemek borusu, mide, ince ve kalın bağırsağın modellenmiş bölümleri, karaciğer ve segmentleri, safra kesesi ve safra yolu, pankreas ve kanalları, periton yapıları (omentumlar, mezokolon, mezoappendiks); ürogenital model için üreter, mesane, üretra ve erkek genital organları; endokrin model için hipofizin iki lobu, epifiz, tiroid, paratiroidler ve böbreküstü bezleri; duyu organları modeli için göz küresinin katmanları ve içerikleri, gözyaşı aygıtı, göz küresinin asıcı bağı, kulak zarı ve östaki borusu; ayrı dosyada böbrek seçildi. Öbür yapılar bu sürüme alınmadı (örneğin sinüs ve etmoid hücre hacimleri ile göz küresinin ön ve arka segmentini gösteren iki bölge hacmi; ikincileri içlerindeki yapılarla aynı yeri kaplar).',
      'Kas yapışma alanları (kaynağın "2: Muscular insertions" koleksiyonu) ayrı bir model dosyasına (yapisma) alındı. Alanlar kemiğin yüzeyinden 0,6 mm kaldırıldı ve yüzleri kemiğe doğru çevrildi. Kaynakta yalnız bir yanı bulunan alanların öbür yanı aynalanarak eklendi; yan soneki ters verilmiş alanların yanı konumlarına göre düzeltildi. Türü kaynakta kendisiyle çelişen ya da standart tanımla uyuşmayan alanlar "türü doğrulanmadı" olarak gösterilir; yeri kuşkulu olan ya da bir kayda bağlanamayan alanlar alınmadı.',
      'Kemik işaretleri kaynağın iskelet etiketlerinden (yazı nesneleri ve işaret çizgileri) alındı. Her işaretin noktası, çizginin işaret ettiği yere (o uç kemikten uzaksa etiketin kendisine) en yakın kemik yüzeyi noktasıdır. Kaynakta sol etiketlerin konumu kullanılamadığı için sol noktalar, sağdaki noktaların aynasıyla sol kemiğin yüzeyinde bulundu. Konumu kemikten uzak kalan etiketler ve grup başlıklarının etiketleri alınmadı.',
      'Nesneler yeniden adlandırıldı: her yapıya Latince temelli bir kimlik verildi, sağ ve sol ayrıldı.',
      'Kaynaktaki değiştiriciler (yüzey yumuşatma, ayna, mantıksal kesme) ağlara uygulandı.',
      'Orta hatta iki yarım olarak modellenmiş birkaç yapı tek yapı olarak birleştirildi.',
      'Omurlar arası disklerin seviye seviye modellenmiş çekirdekleri (nucleus pulposus) tek yapı olarak birleştirildi.',
      'Kaynakta sağ ve sol adı ters verilmiş bir bağın (Ligamentum temporomandibulare laterale) adları, konumuna göre düzeltildi.',
      'Kaynakta eğri olarak çizilmiş damarlar, sinirler ve bronşlar ağa çevrildi; eğrilerin çözünürlüğü (boyunca ve kesitte) düşürüldü.',
      'Beyin korteksi kaynakta Destrieux atlasının bölgelerine ayrılmıştır. TA2\'de birebir terimi olan bölgeler o terimle alındı; terimi olmayanlar içinde durdukları en küçük TA2 yapısında birleştirildi (örneğin Gyrus cinguli\'nin dört bölümü). TA2\'de karşılığı bulunamayan iki bölge bu sürüme alınmadı.',
      'Kaynakta sağ ve sol adıyla iki ayrı yapı olarak verilen damarlar ve timus lobları (örneğin Arteria carotis communis, Lobus thymi), TA2\'deki tek terimin iki yanı olarak alındı.',
      'Arteria media cerebri\'nin TA2\'de ayrı terimi olmayan bölümleri ve dalları, TA2\'deki kayıtlarında birleştirildi.',
      'Kaynakta başka bir başlığın altına konmuş parçalar TA2\'deki yerine bağlandı: bir kapak yaprakçığı (Cuspis posterior valvae atrioventricularis sinistrae), Uvula palatina, tükürük bezlerinin kanalları ve Glandula parotidea accessoria, Appendix vermiformis, Pelvis renalis ve Pleura.',
      'Kaynakta iskelet ve eklem koleksiyonlarında duran burun ve gırtlak kıkırdakları ile gırtlağın eklemi, bağları ve zarları solunum modeline alındı ve TA2\'deki yerlerine (Nasus, Larynx) bağlandı.',
      'Malzemeler kaldırıldı; doku türü (kemik, kıkırdak, diş, bağ, eklem kapsülü, kas, tendon, fasya, bursa, arter, ven, lenf düğümü, sinir, beyin dokusu, organ, bez, mukoza ve benzerleri) köşe rengi olarak yazıldı. Kaynakta başka bir dokunun malzemesini taşıyan nesneler kendi dokusunun rengini aldı: bir sinir (Nervus hypoglossus) sinir, hipofizin iki lobu ve epifiz bez, zonula lifleri bağ rengini.',
      'Sağ ve sol eş ağlar tek ağ olarak saklandı; sol taraf aynalanarak çizilir.',
      'Ağlar sıkıştırıldı. Hafif modellerde üçgen sayısı ayrıca azaltıldı: iskelette, eklemlerde, lenf, ürogenital ve endokrin modellerinde ve ticari olmayan lisanslı böbrek dosyasında yaklaşık yarıya; kaslarda, damarlarda, sinirlerde, beyin, solunum, sindirim ve duyu organları modellerinde yaklaşık dörtte bire. Solunum, sindirim ve duyu organları modellerinin ayrıntılı düzeyinde de üçgenlerin yarısı kaldı.',
    ],
    terimBaslik: 'Terimler ve yapı verisi',
    terim1: 'Latince ve İngilizce adlar ile TA2 kimlikleri Z-Anatomy\'nin Terminologia Anatomica (2. baskı, TA2) tablosundan alınır ve FIPAT\'ın TA2 belgesiyle terim terim karşılaştırılır; yazımda FIPAT\'ın belgesi esastır:',
    veriLisans: ['Yapı listesi, TA2 kimlikleri, Latince ve İngilizce adlar ve model eşlemesi tek bir veri dosyasında durur (', 'veri/yapilar.json', '). Bu dosya Z-Anatomy\'den türetilmiştir ve ', ' lisansıyla, yukarıdaki atıflarla paylaşılır.'],
    yapismaLisans: ['Kas yapışma alanlarının verisi (her alanın bağlı olduğu yapılar, türü ve üzerinde durduğu kemik) ayrı bir dosyadadır (', 'veri/yapisma.json', '). Bu dosya da Z-Anatomy\'den türetilmiştir ve aynı lisansla paylaşılır.'],
    isaretLisans: ['Kemik işaretlerinin verisi (TA2 kimliği, Latince ve İngilizce adı, üzerinde durduğu kemik ve kemiğin yüzeyindeki noktası) ayrı bir dosyadadır (', 'veri/isaretler.json', '). Bu dosya da Z-Anatomy\'den türetilmiştir ve aynı lisansla paylaşılır.'],
    terim2: 'TA2\'de tek tek adı geçmeyen yapıların (örneğin üçüncü kaburga ya da parmak kemikleri) Latince ve İngilizce adları, TA2\'deki adlandırma kalıbına göre kurulmuştur. Bu yapıların kartında TA2 kimliği yerine "TA2\'de tekil terimi yok" yazar.',
    terim3: ['Türkçe adlar ve kart metinleri platformun kendi içeriğidir; ayrı dosyalarda durur (', 'veri/adlar.json', ', ', 'veri/kartlar.json', ') ve aşağıdaki korumanın kapsamındadır.'],
    yazilimBaslik: 'Yazılım',
    yazilim: [
      ['three.js 0.187.0', 'MIT License. Copyright © 2010-2026 three.js authors.'],
      ['meshoptimizer (meshopt_decoder, three.js ile birlikte gelir)', 'MIT License. Copyright (C) 2016-2026, by Arseny Kapoulkine.'],
    ],
    yazilimNot: ['Lisans metni: ', 'Kitaplıklar bu sitede tutulur; sayfa başka bir sunucudan dosya çekmez.'],
    icerikBaslik: 'Platformun kendi içeriği ve kodu',
    telif: '© 2026 Mert Ocak.',
    icerikEtiket: 'İçerik: tüm hakları saklıdır.',
    icerik: 'Kart metinleri, Türkçe adlar, quiz içeriği, görseller, içerik veri dosyaları ve belgeler yazılı izin olmadan çoğaltılamaz, yeniden yayımlanamaz; başka bir uygulamada, kitapta, soru bankasında ya da yapay zekâ eğitim verisinde kullanılamaz. Platform kişisel çalışma için ücretsiz kullanılabilir.',
    kodEtiket: 'Kod: CC BY-SA 4.0.',
    kod: ['Sayfanın kodu (HTML, CSS, JavaScript ve içindeki arayüz metinleri), veri şemaları, sınamalar ve veri hattı betikleri ', 'Creative Commons Atıf-AynıLisanslaPaylaş 4.0 Uluslararası', ' lisansıyla paylaşılır. Kaynak gösterilerek kullanılabilir ve değiştirilebilir; değiştirilmiş hâli aynı lisansla paylaşılır. İstenen atıf:'],
    kodDepo: ['ve kaynak kodunun durduğu depoya bağlantı: ', '.'],
    kodSinir: 'Kodun lisansı içeriği kapsamaz; korumalı içerik kod dosyalarına yazılmaz, veri dosyalarında durur.',
    kapsam: 'Bu bölüm, yukarıda lisansı ayrıca belirtilen kaynaklardan türetilen dosyaları kapsamaz.',
    gizlilikBaslik: 'Gizlilik',
    gizlilik: 'Hesap yoktur. Seçtiğin dil ve quiz ilerlemen yalnız bu tarayıcıda saklanır; hiçbir yere gönderilmez.',
  },
  en: {
    giris: 'Anatomia Turcica is made of parts under different licences. The platform\'s own content is protected and its code is shared under CC BY-SA 4.0; files derived from other sources carry the licences of those sources.',
    modelBaslik: '3D models',
    goruntuBaslik: 'Imaging',
    goruntuOmurga: 'The whole spine MRI set is a single participant (sub-amuAL) from the whole-spine dataset on OpenNeuro; its licence is CC0. The skin of the face and the tissues in front of it were erased. The vertebra, disc and spinal cord labels are marked in the dataset as made or corrected by hand; the other, automatically made labels were not used. Dataset:',
    goruntuArter: 'The brain arteries MR angiography set is a single study from the TopBrain 2025 dataset (topcow_mr_008); the data owner is the University Hospital of Zurich, Department of Neurology. Its terms of use (opendata.swiss, "BY ASK") allow non-commercial use and make commercial use subject to the data owner\'s permission; its files therefore sit in a separate folder (goruntuleme/mr-beyin-arter-nc/) and are for non-commercial use only. The skin of the face was erased. The labels were drawn by hand for the challenge; on this platform the artery segments were mapped to the whole artery or to its TA2 branch. Citations requested:',
    goruntuKesit: 'The cryosections are photographs of the female cadaver in the U.S. National Library of Medicine\'s Visible Human Project, accompanied by the 1993 NLM 1.5 T MRI T1 and T2 fusion series of the same cadaver. NLM has not approved or endorsed the content of this site. The CT laid over the photographs was aligned to them by the University of Denver; the bone labels come from BoneHub\'s segmentation of the same CT (both CC BY 4.0); the organ, vessel and muscle labels were made automatically from the same CT on this platform with TotalSegmentator (CC BY 4.0). The photographs and MRI series are used under NLM\'s terms: "Courtesy of the U.S. National Library of Medicine". On this platform the photographs and MRI series were additionally fitted to the CT; the fit is approximate and the labels were not separately verified anatomically.',
    goruntuBeyin: 'The brain MRI set (7 tesla) is the average of four T1 scans from Lüsebrink and colleagues\' single-volunteer dataset; its licence is CC0. Everything outside the surroundings of the brain (face, ears, scalp) was erased. The labels come from the FreeSurfer output published by the source; they were produced automatically and are not anatomically verified. Citation requested by the dataset:',
    goruntuKulak: 'The temporal bone and ear CT set is a cone-beam CT image of an excised right temporal bone (specimen ZETA) from the OpenEar dataset. The image was rotated to approximate anatomical axes using landmarks; its values are not true HU. The labels come from the source\'s manual segmentation. Required citation:',
    goruntuYuz: 'The facial skeleton CT set is a single cone-beam CT study from the STS-Tooth dataset (Integrity_L_001). The source gives neither the voxel size nor HU values; the image values were converted to HU-like numbers, no measurements are shown and the front of the face (nose and lips) was removed. The labels were produced automatically with TotalSegmentator\'s open craniofacial_structures and teeth tasks; they are not anatomically verified. Required citations:',
    goruntuDiz: ['The knee MRI set is a single knee from the OAIZIB-CM dataset (oaizib_416). Its licence is limited to non-commercial use, so its files are kept in a separate folder (', 'goruntuleme/mr-diz-nc/', ') under ', '. The images are derived from data of the Osteoarthritis Initiative (OAI), a data repository housed within the NIMH Data Archive (NDA) (National Institute of Mental Health and NIAMS). What is shown here does not reflect the views of the NIH or of the data collectors and does not imply their endorsement. Required citations:'],
    goruntu: ['The cross-sectional images and labels on the imaging screen are taken from publicly available research data. The abdomen and pelvis CT set and the neck, chest, abdomen and pelvis CT set are one study each from the TotalSegmentator dataset; the lumbar spine and abdomen MRI sets are one study each from the TotalSegmentator MRI dataset. The image files for these four TotalSegmentator sets (', 'goruntuleme/', ') are shared under ', ' with the attributions below; the remaining imaging sets below carry their own separately stated licences (CC0 1.0, CC BY-NC 4.0, BY ASK, and NLM terms). Changes: the image was encoded to 8 bits, the air outside the body was cropped and the axes were reoriented; the classes were mapped to this platform\'s structure records and merged into one label volume. The mapping and the list of sets (', 'veri/goruntuleme.json', ') are shared under CC BY-SA 4.0. The 3D view on the voxel tab is not new data: the page draws it in the browser from the labels of these sets, and the image carries the licence and attribution of its set.'],
    atlasBaslik: 'Head and Neck Anatomy Atlas',
    atlas: ['Verified card texts for 296 head and neck structures (reviewed alongside the 1,487 approved structure cards in veri/kartlar.json against Gray\'s Anatomy, 43rd ed., and Moore\'s Clinically Oriented Anatomy, 10th ed.) are taken from the Head and Neck Anatomy Atlas (Baş-Boyun Anatomi Atlası). These head-and-neck cards and the information added to them are kept in a separate data file (', 'veri/atlas-kartlari.json', ') and shared under ', ' with this attribution:'],
    model1: 'The skeleton, joint, muscle, circulatory, lymphatic, nervous system, brain, respiratory, digestive, urogenital, endocrine and sense organ models, the muscle attachment areas and the bony landmarks are derived from Z-Anatomy. The Z-Anatomy models are in turn derived from BodyParts3D. Requested attributions:',
    modelNot: 'The owner of the database (DBCLS) updated the licence of BodyParts3D to CC BY 4.0 on 27 February 2025; Z-Anatomy\'s current licence document also states CC BY 4.0. The licence file that comes with the Z-Anatomy template gives the attribution in its earlier form: "BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan".',
    model2: 'Some parts of the nervous system and brain models were adapted by Z-Anatomy from other sources. The attributions Z-Anatomy requests for them:',
    model3: 'The cerebral cortex is adapted from Anderson M. Winkler\'s "Brain for Blender" models:',
    modelNot2: 'Z-Anatomy does not state the original source or the licence of the white matter parts. These parts are kept, together with the cerebral cortex, in a separate model file (beyin).',
    modelNc: ['The kidney parts are kept in a separate model file (its name begins with ', 'bobrek-nc', '). Z-Anatomy states that it used the model below as a reference for these parts or included and adapted it. The licence of this model allows non-commercial use only. This file is therefore shared for non-commercial use only, with the Z-Anatomy attribution and the attribution below:'],
    ekBaslik: 'Structures not in Z-Anatomy',
    ek: ['Some structures that have no mesh in Z-Anatomy were taken from other open sources and fitted to our model. These files are shared under ', ' with the attributions below. The ileum (', 'sindirim-bp3d', ') and the ciliary crown (', 'duyu-bp3d', ') come from BodyParts3D; the female internal genital organs (', 'genital-hra', ') from HRA, from another body (Visible Human Project, female), so their shape and position are approximate; the bony and membranous labyrinth of the inner ear (', 'kulak-iemap', ') from IE-Map. The inner ear was formerly taken from a model licensed for non-commercial use only; it is no longer used.'],
    modelLisans: ['The other model files derived from Z-Anatomy (the ', 'modeller/', ' folder) are shared under ', '. Source: '],
    modelCizim: 'The plates (2D) and the cube view are drawn from these models in the browser. Only the thumbnails in the plate catalogue are stored as image files; they are made from the plates themselves. The images carry the licences and attributions of the models they are drawn from; below each plate, the attributions of the models in that plate are given. The non-commercial kidney file is not drawn on the plates.',
    degisiklikBaslik: 'Changes made',
    degisiklikler: [
      'For the skeleton model bones, costal cartilages and teeth were selected; for the joint model joint capsules, ligaments, membranes, articular discs, menisci, labra and the infrapatellar fat pad; for the muscle model muscles, tendons, fasciae, bursae and tendon sheaths; for the circulatory model the chambers, papillary muscles and valve leaflets of the heart, the arteries and the veins; for the lymphatic model the lymph nodes and the lymphoid organs (Thymus, Splen, Tonsilla palatina); for the nervous system model the brainstem, the cerebellum, the spinal cord, the inner structures and cavities of the brain, the meninges and the nerves; for the brain model the brain parts set apart in the source by their own materials (the cerebral cortex, white matter tracts, commissures and some parts of the brainstem and the spinal cord); for the respiratory model the nasal and laryngeal cartilages, the joints, ligaments and membranes of the larynx, the mucosa of the nasal cavity, the epiglottis, the trachea, the bronchial tree (main, lobar and segmental bronchi), the lobes of the lungs and the pleura; for the digestive model the tongue, the gingivae, the soft palate, the salivary glands and their ducts, the parts of the pharynx, the oesophagus, the stomach, the modelled parts of the small and large intestines, the liver and its segments, the gallbladder and the biliary tract, the pancreas and its ducts, and peritoneal structures (omenta, mesocolon, mesoappendix); for the urogenital model the ureter, the bladder, the urethra and the male genital organs; for the endocrine model the two lobes of the hypophysis, the pineal gland, the thyroid, the parathyroids and the suprarenal glands; for the sense organ model the layers and contents of the eyeball, the lacrimal apparatus, the suspensory ligament of the eyeball, the tympanic membrane and the pharyngotympanic tube; and, in a separate file, the kidney. Other structures are not included in this version (for example the volumes of the sinuses and the ethmoidal cells, and two region volumes showing the anterior and posterior segments of the eyeball; the latter occupy the same space as the structures inside them).',
      'The muscle attachment areas (the "2: Muscular insertions" collection of the source) were put in a separate model file (yapisma). The areas were lifted 0.6 mm off the bone surface and their faces were turned towards the bone. For areas present on one side only in the source, the other side was added by mirroring; areas with a swapped side suffix were assigned to their side by position. Areas whose type contradicts itself in the source or disagrees with the standard description are shown as "type not verified"; areas with a doubtful location or that could not be bound to a record were left out.',
      'The bony landmarks were taken from the skeleton labels of the source (text objects and their pointer lines). The point of each landmark is the point of the bone surface nearest to where the line points (or, if that end lies far from the bone, nearest to the label itself). Since the positions of the left labels in the source are unusable, the left points were found on the surface of the left bone by mirroring the right points. Labels lying far from the bone and the labels of group headings were left out.',
      'Objects were renamed: each structure received a Latin-based identifier, and right and left were separated.',
      'Modifiers in the source (surface subdivision, mirror, boolean cuts) were applied to the meshes.',
      'A few midline structures modelled as two halves were joined into single structures.',
      'The nuclei pulposi of the intervertebral discs, modelled level by level, were joined into a single structure.',
      'In one ligament (Ligamentum temporomandibulare laterale) whose right and left names were swapped in the source, the names were corrected according to its position.',
      'The vessels, nerves and bronchi, drawn as curves in the source, were converted to meshes at a lower curve resolution (along the curve and across its section).',
      'In the source the cerebral cortex is divided into the regions of the Destrieux atlas. Regions with an exact TA2 term were taken with that term; those without one were merged into the smallest TA2 structure that contains them (for example the four parts of Gyrus cinguli). Two regions with no counterpart in TA2 are not included in this version.',
      'Vessels and thymic lobes given in the source as two separate structures named right and left (for example Arteria carotis communis, Lobus thymi) were taken as the two sides of the single TA2 term.',
      'The parts and branches of Arteria media cerebri that have no separate term in TA2 were merged into their TA2 records.',
      'Parts placed under another heading in the source were attached to their places in TA2: a valve leaflet (Cuspis posterior valvae atrioventricularis sinistrae), Uvula palatina, the ducts of the salivary glands and Glandula parotidea accessoria, Appendix vermiformis, Pelvis renalis and Pleura.',
      'The nasal and laryngeal cartilages and the joints, ligaments and membranes of the larynx, kept in the skeleton and joint collections of the source, were moved to the respiratory model and attached to their places in TA2 (Nasus, Larynx).',
      'Materials were removed; tissue type (bone, cartilage, tooth, ligament, joint capsule, muscle, tendon, fascia, bursa, artery, vein, lymph node, nerve, brain tissue, organ, gland, mucosa and the like) is stored as vertex colour. Objects that carry the material of another tissue in the source were given the colour of their own tissue: a nerve (Nervus hypoglossus) that of nerve, the two lobes of the hypophysis and the pineal gland that of gland, and the zonular fibres that of ligament.',
      'Matching right and left meshes are stored once; the left side is drawn mirrored.',
      'Meshes were compressed. In the light models the triangle count was also reduced: to about half in the skeleton, the joints, the lymphatic, urogenital and endocrine models and the kidney file under a non-commercial licence; to about a quarter in the muscles, the vessels, the nerves and the brain, respiratory, digestive and sense organ models. In the detailed level of the respiratory, digestive and sense organ models half of the triangles were kept as well.',
    ],
    terimBaslik: 'Terms and structure data',
    terim1: 'Latin and English names and TA2 identifiers are taken from Z-Anatomy\'s table of Terminologia Anatomica (2nd edition, TA2) and compared term by term with FIPAT\'s TA2 document; where they differ, the spelling of the FIPAT document is used:',
    veriLisans: ['The list of structures, the TA2 identifiers, the Latin and English names and the model mapping are kept in one data file (', 'veri/yapilar.json', '). This file is derived from Z-Anatomy and is shared under ', ' with the attributions above.'],
    yapismaLisans: ['The data of the muscle attachment areas (the structures each area belongs to, its type and the bone it lies on) is kept in a separate file (', 'veri/yapisma.json', '). This file is also derived from Z-Anatomy and is shared under the same licence.'],
    isaretLisans: ['The data of the bony landmarks (TA2 identifier, Latin and English name, the bone it lies on and its point on the bone surface) is kept in its own file (', 'veri/isaretler.json', '). This file is also derived from Z-Anatomy and is shared under the same licence.'],
    terim2: 'For structures that TA2 does not list individually (for example the third rib or the bones of the digits), the Latin and English names are built on the naming pattern used in TA2. The cards of these structures show "No individual term in TA2" instead of a TA2 ID.',
    terim3: ['Turkish names and card texts are the platform\'s own content; they are kept in separate files (', 'veri/adlar.json', ', ', 'veri/kartlar.json', ') and are covered by the protection below.'],
    yazilimBaslik: 'Software',
    yazilim: [
      ['three.js 0.187.0', 'MIT License. Copyright © 2010-2026 three.js authors.'],
      ['meshoptimizer (meshopt_decoder, shipped with three.js)', 'MIT License. Copyright (C) 2016-2026, by Arseny Kapoulkine.'],
    ],
    yazilimNot: ['Licence text: ', 'The libraries are hosted on this site; the page fetches nothing from other servers.'],
    icerikBaslik: 'The platform\'s own content and code',
    telif: '© 2026 Mert Ocak.',
    icerikEtiket: 'Content: all rights reserved.',
    icerik: 'Card texts, Turkish names, quiz content, images, content data files and documents may not be reproduced or republished without written permission; they may not be used in another application, a book, a question bank or as training data for artificial intelligence. The platform may be used free of charge for personal study.',
    kodEtiket: 'Code: CC BY-SA 4.0.',
    kod: ['The code of the page (HTML, CSS, JavaScript and the interface texts in it), the data schemas, the tests and the data pipeline scripts are shared under the ', 'Creative Commons Attribution-ShareAlike 4.0 International', ' licence. The code may be used and modified with attribution; modified versions are shared under the same licence. Requested attribution:'],
    kodDepo: ['and a link to the repository that holds the source code: ', '.'],
    kodSinir: 'The licence of the code does not cover the content; protected content is not written into code files and is kept in data files.',
    kapsam: 'This section does not cover the files derived from the sources whose licences are stated above.',
    gizlilikBaslik: 'Privacy',
    gizlilik: 'There are no accounts. Your chosen language and your quiz progress are stored only in this browser; they are not sent anywhere.',
  },
};

/**
 * @param {'tr' | 'en'} dil
 * @param {Ceviri} t
 * @returns {HTMLElement}
 */
export function kaynaklarSayfasi(dil, t) {
  const m = METIN[dil] ?? METIN.tr;
  const liste = (/** @type {string[]} */ maddeler) => el('ul', {}, ...maddeler.map((x) => el('li', {}, x)));
  const kod = (/** @type {string} */ metin) => el('code', {}, metin);

  return el(
    'article',
    { sinif: 'sayfaIc' },
    el('p', {}, el('a', { href: '#/', sinif: 'geriBag' }, `← ${t('kaynak.geri')}`)),
    el('h1', {}, t('kaynak.baslik')),
    el('p', {}, m.giris),

    el('h2', {}, m.modelBaslik),
    el('p', {}, m.model1),
    atif(ATIF_Z_ANATOMY),
    atif(ATIF_BODYPARTS3D),
    el('p', { sinif: 'soluk kucuk' }, m.modelNot),
    el('p', {}, m.model2),
    atif(ATIF_BRAINDER_Z),
    atif(ATIF_DUNDEE),
    el('p', {}, m.model3),
    atif(ATIF_BRAINDER),
    el('p', { sinif: 'soluk kucuk' }, m.modelNot2),
    el('p', {}, m.modelNc[0], kod(m.modelNc[1]), m.modelNc[2]),
    atif(ATIF_BOBREK),
    el('p', {}, m.modelLisans[0], kod(m.modelLisans[1]), m.modelLisans[2], bag(ADRES_CC_BY_SA, 'CC BY-SA 4.0'), m.modelLisans[3], bag(ADRES_Z_ANATOMY), '.'),
    el('p', {}, m.modelCizim),
    el('h3', {}, m.degisiklikBaslik),
    liste(m.degisiklikler),
    el('h3', {}, m.ekBaslik),
    el('p', {}, m.ek[0], bag(ADRES_CC_BY, 'CC BY 4.0'), m.ek[1], kod(m.ek[2]), m.ek[3], kod(m.ek[4]), m.ek[5], kod(m.ek[6]), m.ek[7], kod(m.ek[8]), m.ek[9]),
    atif(ATIF_BODYPARTS3D),
    atif(ATIF_HRA),
    atif(ATIF_IEMAP),
    atif(ATIF_DAVID),

    el('h2', {}, m.goruntuBaslik),
    el('p', {}, m.goruntu[0], kod(m.goruntu[1]), m.goruntu[2], bag(ADRES_CC_BY, 'CC BY 4.0'), m.goruntu[3], kod(m.goruntu[4]), m.goruntu[5]),
    atif(ATIF_TOTALSEG),
    atif(ATIF_TOTALSEG_MR),
    el('p', {}, m.goruntuYuz),
    atif(ATIF_STS_TOOTH),
    atif(ATIF_TOOTHFAIRY3),
    el('p', {}, m.goruntuKulak),
    atif(ATIF_OPENEAR),
    el('p', {}, m.goruntuBeyin),
    atif(ATIF_LUSEBRINK),
    el('p', {}, m.goruntuKesit),
    atif(ATIF_VH_NLM),
    atif(ATIF_VH_DU),
    atif(ATIF_BONEHUB),
    el('p', {}, m.goruntuDiz[0], kod(m.goruntuDiz[1]), m.goruntuDiz[2], bag(ADRES_CC_BY_NC, 'CC BY-NC 4.0'), m.goruntuDiz[3]),
    atif(ATIF_OAIZIB_CM),
    atif(ATIF_OAI_ZIB),
    el('p', {}, m.goruntuOmurga),
    atif(ATIF_WHOLE_SPINE),
    el('p', {}, m.goruntuArter),
    atif(ATIF_TOPBRAIN),
    atif(ATIF_TOPCOW),

    el('h2', {}, m.atlasBaslik),
    el('p', {}, m.atlas[0], kod(m.atlas[1]), m.atlas[2], bag(ADRES_CC_BY_SA, 'CC BY-SA 4.0'), m.atlas[3]),
    el('blockquote', { sinif: 'atif' }, ATIF_ATLAS),

    el('h2', {}, m.terimBaslik),
    el('p', {}, m.terim1),
    atif(ATIF_TA2),
    el('p', {}, m.veriLisans[0], kod(m.veriLisans[1]), m.veriLisans[2], bag(ADRES_CC_BY_SA, 'CC BY-SA 4.0'), m.veriLisans[3]),
    el('p', {}, m.yapismaLisans[0], kod(m.yapismaLisans[1]), m.yapismaLisans[2]),
    el('p', {}, m.isaretLisans[0], kod(m.isaretLisans[1]), m.isaretLisans[2]),
    el('p', {}, m.terim2),
    el('p', {}, m.terim3[0], kod(m.terim3[1]), m.terim3[2], kod(m.terim3[3]), m.terim3[4]),

    el('h2', {}, m.yazilimBaslik),
    el('ul', {}, ...m.yazilim.map(([ad, lisans]) => el('li', {}, el('strong', {}, ad), el('br', {}), el('span', { lang: 'en' }, lisans)))),
    el('p', {}, m.yazilimNot[0], el('a', { href: 'kitaplik/three/LICENSE', target: '_blank', rel: 'noopener' }, 'kitaplik/three/LICENSE'), '. ', m.yazilimNot[1]),

    el('h2', {}, m.icerikBaslik),
    el('p', {}, el('strong', {}, m.telif)),
    el('p', {}, el('strong', {}, m.icerikEtiket), ' ', m.icerik),
    el('p', {}, el('strong', {}, m.kodEtiket), ' ', m.kod[0], bag(ADRES_CC_BY_SA, m.kod[1]), m.kod[2]),
    atif(ATIF_KOD),
    el('p', {}, m.kodDepo[0], bag(ADRES_DEPO), m.kodDepo[1], ' ', m.kodSinir),
    el('p', {}, m.kapsam),

    el('h2', {}, m.gizlilikBaslik),
    el('p', {}, m.gizlilik),

    el('p', { sinif: 'soluk kucuk sayfaAlt' }, `${t('alt.not')} ${t('kaynak.surum', { surum: AYAR.surum })}`),
  );
}
