// @ts-check
// Tek seferlik: site/veri/yapilar.json dosyasının ilk halini üretir.
//
// Bu dosya kendi içeriğimizdir. Latince ve İngilizce adlar, FIPAT'ın TA2
// belgesinden okunarak yazılan veri-hatti/terimler/ta2-fipat.csv tablosundan
// gelir; Z-Anatomy'nin tablosundan veri alınmaz. Türkçe adlar taslaktır.
// Bütün kayıtlar dogrulandi: false ile başlar; onayı yalnız sahibi verir.
//
// Dikkat: yapilar.json bir kez üretildikten sonra asıl kaynak odur; düzeltmeler
// ve onaylar orada yapılır. Bu betik var olan dosyanın üzerine yazmaz. Sıfırdan
// üretmek gerekirse:  node veri-hatti/yapilar-baslat.mjs --uzerine-yaz
// (onaylar ve elle yapılan düzeltmeler kaybolur).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { csvOku, listeAyir } from './ortak.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const hedef = path.join(kok, 'site/veri/yapilar.json');
if (existsSync(hedef) && !process.argv.includes('--uzerine-yaz')) {
  console.error(`${hedef} zaten var; üzerine yazılmadı. Asıl kaynak artık o dosyadır.`);
  process.exit(1);
}

const terimler = new Map(
  csvOku(readFileSync(path.join(kok, 'veri-hatti/terimler/ta2-fipat.csv'), 'utf8')).map((t) => [Number(t.ta2), t]),
);
const TA2_ESER = 'FIPAT. Terminologia Anatomica, 2. baskı (TA2), 2019. Part II, Chapter 2: Bones';
const KITLE = ['tip', 'dis', 'fzt'];
const ROMA = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const SIRA_EN = ['', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth'];
const SIRA_LA_NOTR = ['', 'primum', 'secundum', 'tertium', 'quartum', 'quintum'];

/** @type {any[]} */
const yapilar = [];

/** @param {number} no */
function terim(no) {
  const t = terimler.get(no);
  if (!t) throw new Error(`Terim tablosunda ${no} yok`);
  return t;
}

/**
 * @param {{ id: string, ta2?: number | null, tur?: string, bolge?: string, altBolge?: string, ust?: string | null,
 *   taraf?: 'cift' | 'tek', la: string, kisa?: string, tr: string, en: string, laEs?: string[], trEs?: string[],
 *   enEs?: string[], grup?: boolean, sayfa: string, not: string }} k
 */
function ekle(k) {
  const taraf = k.taraf ?? 'tek';
  yapilar.push({
    id: k.id,
    ta2: k.ta2 ?? null,
    tur: k.tur ?? (k.grup ? 'grup' : 'kemik'),
    sistem: 'iskelet',
    ...(k.bolge ? { bolge: k.bolge } : {}),
    ...(k.altBolge ? { altBolge: k.altBolge } : {}),
    ust: k.ust ?? null,
    taraf,
    ad: { la: k.la, ...(k.kisa ? { kisa: k.kisa } : {}), tr: k.tr, en: k.en },
    esanlam: { la: k.laEs ?? [], tr: k.trEs ?? [], en: k.enEs ?? [] },
    ...(k.grup ? {} : { model: { dosya: 'iskelet', aglar: taraf === 'cift' ? [`${k.id}_sag`, `${k.id}_sol`] : [k.id] } }),
    kitle: KITLE,
    kaynak: [{ eser: TA2_ESER, sayfa: k.sayfa }],
    dogrulandi: false,
    not: k.not,
  });
}

/**
 * TA2'de kendi kimliği olan yapı ya da grup.
 * @param {string} id @param {number} no @param {string} tr
 * @param {Partial<Parameters<typeof ekle>[0]> & { ekLa?: string[], ekEn?: string[] }} [ek]
 */
function ta2li(id, no, tr, ek = {}) {
  const t = terim(no);
  const { ekLa = [], ekEn = [], ...kalan } = ek;
  const eklenen = [...ekLa, ...ekEn];
  ekle({
    id,
    ta2: no,
    la: t.la,
    en: t.en,
    tr,
    laEs: [...listeAyir(t.la_esanlam), ...ekLa],
    enEs: [...listeAyir(t.en_esanlam), ...ekEn],
    sayfa: t.sayfa,
    not:
      `TA2 kimliği, Latince ve İngilizce ad FIPAT'ın TA2 belgesinden okunarak geçirildi (Part II, s. ${t.sayfa}).` +
      (eklenen.length ? ` Şu eş anlamlılar TA2'de bu satırda yoktur, yerleşik kullanım olarak arama için eklendi: ${eklenen.join(', ')}.` : '') +
      ' Türkçe ad taslaktır, onay bekler.',
    ...kalan,
  });
}

/** @param {string} id @param {number} no @param {string | null} ust @param {string} tr @param {object} [ek] */
function grup(id, no, ust, tr, ek = {}) {
  ta2li(id, no, tr, { grup: true, ust, ...ek });
}

/**
 * TA2'de tekil terimi olmayan yapı: ad, TA2'deki bir örneğe göre kurulur.
 * @param {any} k ekle() alanları; not ve sayfa burada üretilir
 * @param {number} sinif En yakın TA2 terimi (sınıf ya da tür)
 * @param {string} ornek Adın hangi TA2 örneğine göre kurulduğu
 */
function kurulmus(k, sinif, ornek) {
  const t = terim(sinif);
  ekle({
    ...k,
    ta2: null,
    sayfa: t.sayfa,
    not:
      `TA2'de bu yapının tekil terimi yoktur; en yakın TA2 terimi ${sinif} ${t.la} (Part II, s. ${t.sayfa}). ` +
      `Latince ve İngilizce ad ${ornek} Latince ad, İngilizce ad ve Türkçe ad taslaktır, onay bekler.`,
  });
}

// ---------------------------------------------------------------- Baş

grup('cranium', 406, null, 'Kafatası', { bolge: 'bas' });
const NORO = { bolge: 'bas', altBolge: 'beyin-kafatasi', ust: 'cranium' };
const YUZ = { bolge: 'bas', altBolge: 'yuz-iskeleti', ust: 'cranium' };
ta2li('os_frontale', 520, 'Alın kemiği', NORO);
ta2li('os_parietale', 504, 'Yan kafa kemiği', { ...NORO, taraf: 'cift' });
ta2li('os_occipitale', 552, 'Artkafa kemiği', NORO);
ta2li('os_temporale', 641, 'Şakak kemiği', { ...NORO, taraf: 'cift' });
ta2li('os_sphenoideum', 584, 'Sfenoid kemik', NORO);
ta2li('os_ethmoideum', 721, 'Etmoid kemik', { ...NORO, trEs: ['Kalbur kemiği'] });
ta2li('concha_nasalis_inferior', 740, 'Alt burun konkası', { ...YUZ, taraf: 'cift' });
ta2li('os_lacrimale', 744, 'Gözyaşı kemiği', { ...YUZ, taraf: 'cift' });
ta2li('os_nasale', 748, 'Burun kemiği', { ...YUZ, taraf: 'cift' });
ta2li('vomer', 751, 'Saban kemiği', YUZ);
ta2li('maxilla', 756, 'Üst çene kemiği', { ...YUZ, taraf: 'cift', trEs: ['Maksilla'], ekEn: ['Upper jaw'] });
ta2li('os_palatinum', 798, 'Damak kemiği', { ...YUZ, taraf: 'cift' });
ta2li('os_zygomaticum', 818, 'Elmacık kemiği', { ...YUZ, taraf: 'cift', ekEn: ['Cheekbone'] });
ta2li('mandibula', 835, 'Alt çene kemiği', { ...YUZ, ekEn: ['Lower jaw'] });
ta2li('os_hyoideum', 876, 'Dil kemiği', { bolge: 'boyun' });

grup('ossicula_auditus', 880, null, 'Kulak kemikçikleri', { bolge: 'bas', altBolge: 'orta-kulak' });
const KULAK = { bolge: 'bas', altBolge: 'orta-kulak', ust: 'ossicula_auditus', taraf: /** @type {'cift'} */ ('cift') };
ta2li('malleus', 881, 'Çekiç kemiği', KULAK);
ta2li('incus', 888, 'Örs kemiği', KULAK);
ta2li('stapes', 895, 'Üzengi kemiği', KULAK);

grup('dentes', 901, null, 'Dişler', { bolge: 'bas', altBolge: 'disler' });
/** @type {[string, string, string, string, number][]} kimlik gövdesi, Latince, İngilizce, Türkçe, TA2 tür terimi */
const DISLER = [
  ['dens_incisivus_medialis', 'Dens incisivus medialis', 'central incisor', 'orta kesici diş', 906],
  ['dens_incisivus_lateralis', 'Dens incisivus lateralis', 'lateral incisor', 'yan kesici diş', 906],
  ['dens_caninus', 'Dens caninus', 'canine', 'köpek dişi', 907],
  ['dens_premolaris_primus', 'Dens premolaris primus', 'first premolar', 'birinci küçük azı dişi', 909],
  ['dens_premolaris_secundus', 'Dens premolaris secundus', 'second premolar', 'ikinci küçük azı dişi', 909],
  ['dens_molaris_primus', 'Dens molaris primus', 'first molar', 'birinci büyük azı dişi', 910],
  ['dens_molaris_secundus', 'Dens molaris secundus', 'second molar', 'ikinci büyük azı dişi', 910],
];
for (const [cene, laEk, enOn, trOn] of /** @type {[string, string, string, string][]} */ ([
  ['superior', 'superior', 'Upper', 'Üst'],
  ['inferior', 'inferior', 'Lower', 'Alt'],
])) {
  for (const [govde, la, en, tr, sinif] of DISLER) {
    kurulmus(
      {
        id: `${govde}_${cene}`, tur: 'dis', bolge: 'bas', altBolge: 'disler', ust: 'dentes', taraf: 'cift',
        la: `${la} ${laEk}`, en: `${enOn} ${en}`, tr: `${trOn} ${tr}`,
      },
      sinif,
      `TA2'nin diş türü terimine (${terim(sinif).la}) dişin sırası ve çenesi eklenerek kuruldu.`,
    );
  }
}

// ---------------------------------------------------------------- Omurga

grup('columna_vertebralis', 1001, null, 'Omurga', { bolge: 'govde', altBolge: 'omurga' });
grup('vertebrae_cervicales', 1031, 'columna_vertebralis', 'Boyun omurları', { bolge: 'boyun', altBolge: 'omurga' });
grup('vertebrae_thoracicae', 1058, 'columna_vertebralis', 'Göğüs omurları', { bolge: 'govde', altBolge: 'omurga' });
grup('vertebrae_lumbales', 1067, 'columna_vertebralis', 'Bel omurları', { bolge: 'govde', altBolge: 'omurga' });

const BOYUN = { bolge: 'boyun', altBolge: 'omurga', ust: 'vertebrae_cervicales' };
ta2li('atlas', 1038, 'Atlas', { ...BOYUN, kisa: 'C1', trEs: ['1. boyun omuru'] });
ta2li('axis', 1050, 'Aksis', { ...BOYUN, kisa: 'C2', trEs: ['2. boyun omuru'] });
for (const n of [3, 4, 5]) {
  kurulmus(
    {
      id: `vertebra_c${n}`, ...BOYUN, kisa: `C${n}`, la: `Vertebra cervicalis ${ROMA[n]}`, laEs: [`Vertebra C${n}`],
      en: `Vertebra C${n}`, enEs: [`${SIRA_EN[n]} cervical vertebra`], tr: `${n}. boyun omuru`,
    },
    1032,
    "TA2'deki 1055 Vertebra cervicalis VI (eş anlamlısı Vertebra C6) örneğine göre kuruldu.",
  );
}
ta2li('vertebra_c6', 1055, '6. boyun omuru', { ...BOYUN, kisa: 'C6' });
ta2li('vertebra_c7', 1057, '7. boyun omuru', { ...BOYUN, kisa: 'C7' });

const GOGUS_OMURU = { bolge: 'govde', altBolge: 'omurga', ust: 'vertebrae_thoracicae' };
ta2li('vertebra_t1', 1063, '1. göğüs omuru', { ...GOGUS_OMURU, kisa: 'T1', trEs: ['1. sırt omuru'] });
for (let n = 2; n <= 12; n++) {
  kurulmus(
    {
      id: `vertebra_t${n}`, ...GOGUS_OMURU, kisa: `T${n}`, la: `Vertebra thoracica ${ROMA[n]}`, laEs: [`Vertebra T${n}`],
      en: `${SIRA_EN[n]} thoracic vertebra`, enEs: [`Vertebra T${n}`], tr: `${n}. göğüs omuru`, trEs: [`${n}. sırt omuru`],
    },
    1059,
    "TA2'deki 1063 Vertebra thoracica prima (eş anlamlısı Vertebra thoracica I; İngilizce First thoracic vertebra, Vertebra T1) örneğine göre kuruldu.",
  );
}
for (let n = 1; n <= 5; n++) {
  kurulmus(
    {
      id: `vertebra_l${n}`, bolge: 'govde', altBolge: 'omurga', ust: 'vertebrae_lumbales', kisa: `L${n}`,
      la: `Vertebra lumbalis ${ROMA[n]}`, laEs: [`Vertebra L${n}`], en: `${SIRA_EN[n]} lumbar vertebra`,
      enEs: [`Vertebra L${n}`], tr: `${n}. bel omuru`,
    },
    1068,
    "TA2'deki 1067 Vertebrae lumbales (eş anlamlıları Vertebrae lumbales I-V, Vertebrae L1-L5) ile 1063 Vertebra thoracica prima örneğine göre kuruldu.",
  );
}
ta2li('os_sacrum', 1071, 'Kuyruk sokumu kemiği', { bolge: 'govde', altBolge: 'omurga', ust: 'columna_vertebralis', trEs: ['Sakrum'] });
ta2li('os_coccygis', 1092, 'Kuyruk kemiği', {
  bolge: 'govde', altBolge: 'omurga', ust: 'columna_vertebralis', trEs: ['Koksiks'], ekEn: ['Tailbone'],
});

// ---------------------------------------------------------------- Göğüs kafesi

const GOGUS = { bolge: 'govde', altBolge: 'gogus-kafesi' };
grup('skeleton_thoracis', 1096, null, 'Göğüs kafesi iskeleti', GOGUS);
grup('costae', 1105, 'skeleton_thoracis', 'Kaburgalar', GOGUS);
grup('costae_verae', 1106, 'costae', 'Gerçek kaburgalar', GOGUS);
grup('costae_spuriae', 1113, 'costae', 'Yalancı kaburgalar', GOGUS);
grup('costae_fluctuantes', 1114, 'costae_spuriae', 'Yüzen kaburgalar', GOGUS);
grup('cartilagines_costales', 1139, 'skeleton_thoracis', 'Kaburga kıkırdakları', GOGUS);

const kaburgaUstu = (/** @type {number} */ n) => (n <= 7 ? 'costae_verae' : n <= 10 ? 'costae_spuriae' : 'costae_fluctuantes');
ta2li('costa_1', 1107, '1. kaburga', { ...GOGUS, ust: 'costae_verae', taraf: 'cift' });
ta2li('costa_2', 1111, '2. kaburga', { ...GOGUS, ust: 'costae_verae', taraf: 'cift' });
for (let n = 3; n <= 12; n++) {
  kurulmus(
    {
      id: `costa_${n}`, ...GOGUS, ust: kaburgaUstu(n), taraf: 'cift', la: `Costa ${ROMA[n]}`,
      en: `${SIRA_EN[n]} rib`, enEs: [`Rib ${n}`], tr: `${n}. kaburga`,
    },
    1118,
    "TA2'deki 1107 Costa prima (eş anlamlısı Costa I; İngilizce First rib, Rib 1) örneğine göre kuruldu.",
  );
}
ta2li('sternum', 1129, 'Göğüs kemiği', { ...GOGUS, ust: 'skeleton_thoracis', ekEn: ['Breastbone'] });
for (let n = 1; n <= 10; n++) {
  kurulmus(
    {
      id: `cartilago_costalis_${n}`, tur: 'kikirdak', ...GOGUS, ust: 'cartilagines_costales', taraf: 'cift',
      la: `Cartilago costalis ${ROMA[n]}`, en: `${SIRA_EN[n]} costal cartilage`, tr: `${n}. kaburga kıkırdağı`,
    },
    1140,
    "TA2'nin 1140 Cartilago costalis terimine kaburganın sırası eklenerek kuruldu (sıra yazımı 1107 Costa prima satırındaki Costa I örneğine göre).",
  );
}

// ---------------------------------------------------------------- Üst ekstremite

const UST = { bolge: 'ust-ekstremite' };
grup('ossa_membri_superioris', 1141, null, 'Üst ekstremite kemikleri', UST);
grup('ossa_cinguli_pectoralis', 1142, 'ossa_membri_superioris', 'Omuz kuşağı kemikleri', { ...UST, altBolge: 'omuz-kusagi' });
grup('ossa_partis_liberae_membri_superioris', 1179, 'ossa_membri_superioris', 'Serbest üst ekstremite kemikleri', UST);
grup('ossa_manus', 1248, 'ossa_partis_liberae_membri_superioris', 'El kemikleri', { ...UST, altBolge: 'el' });
grup('ossa_carpi', 1249, 'ossa_manus', 'El bileği kemikleri', { ...UST, altBolge: 'el' });
grup('ossa_metacarpi', 1264, 'ossa_manus', 'El tarak kemikleri', { ...UST, altBolge: 'el' });
grup('phalanges_manus', 1271, 'ossa_manus', 'El parmak kemikleri', { ...UST, altBolge: 'el' });

const KUSAK_UST = { ...UST, altBolge: 'omuz-kusagi', ust: 'ossa_cinguli_pectoralis', taraf: /** @type {'cift'} */ ('cift') };
const SERBEST_UST = { ...UST, ust: 'ossa_partis_liberae_membri_superioris', taraf: /** @type {'cift'} */ ('cift') };
ta2li('scapula', 1143, 'Kürek kemiği', { ...KUSAK_UST, trEs: ['Skapula'], ekEn: ['Shoulder blade'] });
ta2li('clavicula', 1168, 'Köprücük kemiği', { ...KUSAK_UST, trEs: ['Klavikula'], ekEn: ['Collarbone'] });
ta2li('humerus', 1180, 'Kol kemiği', { ...SERBEST_UST, altBolge: 'kol', trEs: ['Pazı kemiği'] });
ta2li('radius', 1210, 'Döner kemik', { ...SERBEST_UST, altBolge: 'on-kol' });
ta2li('ulna', 1230, 'Dirsek kemiği', { ...SERBEST_UST, altBolge: 'on-kol' });

const KARPAL = { ...UST, altBolge: 'el', ust: 'ossa_carpi', taraf: /** @type {'cift'} */ ('cift') };
ta2li('os_scaphoideum', 1250, 'Skafoid kemik', KARPAL);
ta2li('os_lunatum', 1252, 'Lunat kemik', KARPAL);
ta2li('os_triquetrum', 1253, 'Trikuetrum kemiği', KARPAL);
ta2li('os_pisiforme', 1254, 'Pisiform kemik', KARPAL);
ta2li('os_trapezium', 1255, 'Trapezium kemiği', KARPAL);
ta2li('os_trapezoideum', 1257, 'Trapezoid kemik', KARPAL);
ta2li('os_capitatum', 1258, 'Kapitat kemik', KARPAL);
ta2li('os_hamatum', 1259, 'Hamat kemik', KARPAL);

const METAKARP = { ...UST, altBolge: 'el', ust: 'ossa_metacarpi', taraf: /** @type {'cift'} */ ('cift') };
for (let n = 1; n <= 5; n++) {
  if (n === 3) {
    ta2li('os_metacarpi_3', 1269, '3. el tarak kemiği', METAKARP);
    continue;
  }
  kurulmus(
    {
      id: `os_metacarpi_${n}`, ...METAKARP, la: `Os ${SIRA_LA_NOTR[n]} metacarpi`, laEs: [`Os ${ROMA[n]} metacarpi`],
      en: `${SIRA_EN[n]} metacarpal bone`, enEs: [`Metacarpal ${n}`], tr: `${n}. el tarak kemiği`,
    },
    1265,
    "TA2'deki 1269 Os tertium metacarpi (eş anlamlısı Os III metacarpi; İngilizce Third metacarpal bone, Metacarpal 3) örneğine göre kuruldu.",
  );
}

/** @type {[string, string, string, string, number, number][]} tür, Latince, İngilizce, Türkçe, el terimi, ayak terimi */
const FALANKS = [
  ['proximalis', 'Phalanx proximalis', 'Proximal phalanx', 'proksimal falanksı', 1277, 1510],
  ['media', 'Phalanx media', 'Middle phalanx', 'orta falanksı', 1278, 1511],
  ['distalis', 'Phalanx distalis', 'Distal phalanx', 'distal falanksı', 1279, 1512],
];
const PARMAK_EN = ['', 'first', 'second', 'third', 'fourth', 'fifth'];
for (const [tur, la, en, tr, sinif] of FALANKS) {
  for (let n = 1; n <= 5; n++) {
    if (tur === 'media' && n === 1) continue; // başparmakta orta falanks yoktur
    kurulmus(
      {
        id: `phalanx_${tur}_manus_${n}`, ...UST, altBolge: 'el', ust: 'phalanges_manus', taraf: 'cift',
        la: n === 1 ? `${la} pollicis` : `${la} digiti ${ROMA[n]} manus`,
        en: n === 1 ? `${en} of thumb` : `${en} of ${PARMAK_EN[n]} digit of hand`,
        tr: n === 1 ? `El başparmağının ${tr}` : `El ${n}. parmağının ${tr}`,
      },
      sinif,
      `TA2'nin ${sinif} ${terim(sinif).la} terimine parmağın adı ya da sırası eklenerek kuruldu.`,
    );
  }
}

// ---------------------------------------------------------------- Alt ekstremite

const ALT = { bolge: 'alt-ekstremite' };
grup('ossa_membri_inferioris', 1305, null, 'Alt ekstremite kemikleri', ALT);
grup('ossa_cinguli_pelvici', 1306, 'ossa_membri_inferioris', 'Kalça kuşağı kemikleri', { ...ALT, altBolge: 'kalca' });
grup('ossa_partis_liberae_membri_inferioris', 1359, 'ossa_membri_inferioris', 'Serbest alt ekstremite kemikleri', ALT);
grup('ossa_pedis', 1446, 'ossa_partis_liberae_membri_inferioris', 'Ayak kemikleri', { ...ALT, altBolge: 'ayak' });
grup('ossa_tarsi', 1447, 'ossa_pedis', 'Ayak bileği kemikleri', { ...ALT, altBolge: 'ayak' });
grup('ossa_metatarsi', 1495, 'ossa_pedis', 'Ayak tarak kemikleri', { ...ALT, altBolge: 'ayak' });
grup('phalanges_pedis', 1504, 'ossa_pedis', 'Ayak parmak kemikleri', { ...ALT, altBolge: 'ayak' });

const SERBEST_ALT = { ...ALT, ust: 'ossa_partis_liberae_membri_inferioris', taraf: /** @type {'cift'} */ ('cift') };
ta2li('os_coxae', 1307, 'Kalça kemiği', { ...ALT, altBolge: 'kalca', ust: 'ossa_cinguli_pelvici', taraf: 'cift' });
ta2li('femur', 1360, 'Uyluk kemiği', { ...SERBEST_ALT, altBolge: 'uyluk', ekLa: ['Femur'] });
ta2li('patella', 1390, 'Diz kapağı kemiği', { ...SERBEST_ALT, altBolge: 'diz', ekEn: ['Kneecap'] });
ta2li('tibia', 1397, 'Kaval kemiği', { ...SERBEST_ALT, altBolge: 'bacak', ekEn: ['Shin bone'] });
ta2li('fibula', 1427, 'Kamış kemiği', { ...SERBEST_ALT, altBolge: 'bacak' });

const TARSAL = { ...ALT, altBolge: 'ayak', ust: 'ossa_tarsi', taraf: /** @type {'cift'} */ ('cift') };
ta2li('talus', 1448, 'Aşık kemiği', { ...TARSAL, ekLa: ['Talus'] });
ta2li('calcaneus', 1468, 'Topuk kemiği', { ...TARSAL, trEs: ['Kalkaneus'], ekEn: ['Heel bone'] });
ta2li('os_naviculare', 1484, 'Kayık kemik', TARSAL);
ta2li('os_cuneiforme_mediale', 1486, 'Medial küneiform kemik', TARSAL);
ta2li('os_cuneiforme_intermedium', 1487, 'Orta küneiform kemik', TARSAL);
ta2li('os_cuneiforme_laterale', 1488, 'Lateral küneiform kemik', TARSAL);
ta2li('os_cuboideum', 1489, 'Küboid kemik', TARSAL);

const METATARS = { ...ALT, altBolge: 'ayak', ust: 'ossa_metatarsi', taraf: /** @type {'cift'} */ ('cift') };
for (let n = 1; n <= 5; n++) {
  if (n === 1) {
    ta2li('os_metatarsi_1', 1500, '1. ayak tarak kemiği', METATARS);
  } else if (n === 5) {
    ta2li('os_metatarsi_5', 1502, '5. ayak tarak kemiği', METATARS);
  } else {
    kurulmus(
      {
        id: `os_metatarsi_${n}`, ...METATARS, la: `Os ${SIRA_LA_NOTR[n]} metatarsi`, laEs: [`Os ${ROMA[n]} metatarsi`],
        en: `${SIRA_EN[n]} metatarsal bone`, tr: `${n}. ayak tarak kemiği`,
      },
      1496,
      "TA2'deki 1500 Os primum metatarsi (eş anlamlısı Os I metatarsi; İngilizce First metatarsal bone) örneğine göre kuruldu.",
    );
  }
}
const AYAK_PARMAGI_EN = ['', 'great', 'second', 'third', 'fourth', 'fifth'];
for (const [tur, la, en, tr, , sinif] of FALANKS) {
  for (let n = 1; n <= 5; n++) {
    if (tur === 'media' && n === 1) continue; // başparmakta orta falanks yoktur
    kurulmus(
      {
        id: `phalanx_${tur}_pedis_${n}`, ...ALT, altBolge: 'ayak', ust: 'phalanges_pedis', taraf: 'cift',
        la: n === 1 ? `${la} hallucis` : `${la} digiti ${ROMA[n]} pedis`,
        en: `${en} of ${AYAK_PARMAGI_EN[n]} toe`,
        tr: n === 1 ? `Ayak başparmağının ${tr}` : `Ayak ${n}. parmağının ${tr}`,
      },
      sinif,
      `TA2'nin ${sinif} ${terim(sinif).la} terimine parmağın adı ya da sırası eklenerek kuruldu.`,
    );
  }
}
ta2li('ossa_sesamoidea_pedis', 1514, 'Ayağın sesamoid kemikleri', { ...ALT, altBolge: 'ayak', ust: 'ossa_pedis', taraf: 'cift' });

// ---------------------------------------------------------------- Yaz

const kimlikler = new Set();
for (const y of yapilar) {
  if (kimlikler.has(y.id)) throw new Error(`Yinelenen kimlik: ${y.id}`);
  kimlikler.add(y.id);
}
for (const y of yapilar) {
  if (y.ust && !kimlikler.has(y.ust)) throw new Error(`${y.id}: üst yapı yok: ${y.ust}`);
}
mkdirSync(path.dirname(hedef), { recursive: true });
writeFileSync(hedef, JSON.stringify({ surum: 1, yapilar }, null, 2) + '\n');
const modelli = yapilar.filter((y) => y.model).length;
console.log(`${hedef}: ${yapilar.length} kayıt (${modelli} yapı, ${yapilar.length - modelli} grup).`);
console.log(`TA2 kimliği olan: ${yapilar.filter((y) => y.ta2).length}; tekil terimi olmayan: ${yapilar.filter((y) => !y.ta2).length}.`);
