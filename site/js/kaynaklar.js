// @ts-check
// "Kaynaklar ve lisans" sayfası. Buradaki atıflar depodaki LISANSLAR.md ile
// aynıdır; orası değişirse burası da güncellenir. Atıf cümleleri kaynakların
// istediği biçimde, çevrilmeden yazılır.
import { AYAR } from './ayar.js';
import { el } from './dom.js';

/** @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri */

const ATIF_Z_ANATOMY = 'Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0';
const ATIF_BODYPARTS3D = 'BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan';
const ATIF_TA2 = 'FIPAT. Terminologia Anatomica. 2nd ed. FIPAT.library.dal.ca. Federative International Programme for Anatomical Terminology, 2019.';

/**
 * Dış bağlantı. Yalnız tıklanınca açılır; sayfa kendiliğinden dış istek yapmaz.
 * @param {string} adres
 * @param {string} metin
 */
function bag(adres, metin) {
  return el('a', { href: adres, target: '_blank', rel: 'noopener noreferrer' }, metin);
}

/** @param {string} metin */
const atif = (metin) => el('blockquote', { sinif: 'atif', lang: 'en' }, metin);

const METIN = {
  tr: {
    giris: 'Anatomia Turcica, lisansları farklı parçalardan oluşur. Platformun kendi içeriği korunur; başka kaynaklardan türetilen dosyalar o kaynakların lisansını taşır.',
    modelBaslik: '3B modeller',
    model1: 'İskelet modeli Z-Anatomy\'den türetilmiştir. Z-Anatomy modelleri de BodyParts3D\'den türetilmiştir. İstenen atıflar:',
    modelLisans: ['Bu sayfadaki model dosyaları (', 'modeller/', ' klasörü) ', ' lisansıyla paylaşılır. Kaynak: '],
    degisiklikBaslik: 'Yapılan değişiklikler',
    degisiklikler: [
      'Kemikler, kaburga kıkırdakları ve dişler seçildi; öbür yapılar bu sürüme alınmadı.',
      'Nesneler yeniden adlandırıldı: her kemiğe Latince temelli bir kimlik verildi, sağ ve sol ayrıldı.',
      'Kaynaktaki düzenleyiciler (yüzey yumuşatma, ayna, mantıksal kesme) ağlara uygulandı.',
      'Sternumun üç parçası tek ağda birleştirildi.',
      'Malzemeler kaldırıldı; doku türü (kemik, kıkırdak, diş) köşe rengi olarak yazıldı.',
      'Sağ ve sol eş ağlar tek ağ olarak saklandı; sol taraf aynalanarak çizilir.',
      'Ağlar sıkıştırıldı. Hafif modelde üçgen sayısı ayrıca yaklaşık yarıya indirildi.',
    ],
    terimBaslik: 'Terimler',
    terim1: 'Latince ve İngilizce adlar Terminologia Anatomica\'nın ikinci baskısından (TA2) alınmıştır:',
    terim2: 'TA2\'de tek tek adı geçmeyen yapıların (örneğin üçüncü kaburga ya da parmak kemikleri) Latince ve İngilizce adları, TA2\'deki adlandırma kalıbına göre kurulmuştur. Bu yapıların kartında TA2 kimliği yerine "TA2\'de tekil terimi yok" yazar.',
    terim3: 'Türkçe adlar platformun kendi içeriğidir.',
    yazilimBaslik: 'Yazılım',
    yazilim: [
      ['three.js 0.187.0', 'MIT License. Copyright © 2010-2026 three.js authors.'],
      ['meshoptimizer (meshopt_decoder, three.js ile birlikte gelir)', 'MIT License. Copyright (C) 2016-2026, by Arseny Kapoulkine.'],
    ],
    yazilimNot: ['Lisans metni: ', 'Kitaplıklar bu sitede tutulur; sayfa başka bir sunucudan dosya çekmez.'],
    icerikBaslik: 'Platformun kendi içeriği',
    icerik1: '© 2026 Mert Ocak. Tüm hakları saklıdır.',
    icerik2: 'Kart metinleri, quiz içeriği, arayüz metinleri, görseller, veri dosyaları ve kod yazılı izin olmadan çoğaltılamaz ve yeniden yayımlanamaz; platform kişisel çalışma için ücretsiz kullanılır.',
    icerik3: 'Bu koruma, yukarıda lisansı ayrıca belirtilen kaynaklardan türetilen dosyaları kapsamaz.',
    gizlilikBaslik: 'Gizlilik',
    gizlilik: 'Hesap yoktur. Seçtiğin terim dili ve quiz ilerlemen yalnız bu tarayıcıda saklanır; hiçbir yere gönderilmez.',
  },
  en: {
    giris: 'Anatomia Turcica is made of parts under different licences. The platform\'s own content is protected; files derived from other sources carry the licences of those sources.',
    modelBaslik: '3D models',
    model1: 'The skeleton model is derived from Z-Anatomy. The Z-Anatomy models are in turn derived from BodyParts3D. Requested attributions:',
    modelLisans: ['The model files on this page (the ', 'modeller/', ' folder) are shared under ', '. Source: '],
    degisiklikBaslik: 'Changes made',
    degisiklikler: [
      'Bones, costal cartilages and teeth were selected; other structures are not included in this version.',
      'Objects were renamed: each bone received a Latin-based identifier, and right and left were separated.',
      'Modifiers in the source (surface subdivision, mirror, boolean cuts) were applied to the meshes.',
      'The three parts of the sternum were joined into one mesh.',
      'Materials were removed; tissue type (bone, cartilage, tooth) is stored as vertex colour.',
      'Matching right and left meshes are stored once; the left side is drawn mirrored.',
      'Meshes were compressed. In the light model the triangle count was also reduced to about half.',
    ],
    terimBaslik: 'Terms',
    terim1: 'Latin and English names are taken from the second edition of Terminologia Anatomica (TA2):',
    terim2: 'For structures that TA2 does not list individually (for example the third rib or the bones of the digits), the Latin and English names are built on the naming pattern used in TA2. The cards of these structures show "No individual term in TA2" instead of a TA2 ID.',
    terim3: 'Turkish names are the platform\'s own content.',
    yazilimBaslik: 'Software',
    yazilim: [
      ['three.js 0.187.0', 'MIT License. Copyright © 2010-2026 three.js authors.'],
      ['meshoptimizer (meshopt_decoder, shipped with three.js)', 'MIT License. Copyright (C) 2016-2026, by Arseny Kapoulkine.'],
    ],
    yazilimNot: ['Licence text: ', 'The libraries are hosted on this site; the page fetches nothing from other servers.'],
    icerikBaslik: 'The platform\'s own content',
    icerik1: '© 2026 Mert Ocak. All rights reserved.',
    icerik2: 'Card texts, quiz content, interface texts, images, data files and code may not be reproduced or republished without written permission; the platform is free to use for personal study.',
    icerik3: 'This protection does not cover the files derived from the sources whose licences are stated above.',
    gizlilikBaslik: 'Privacy',
    gizlilik: 'There are no accounts. Your chosen term language and your quiz progress are stored only in this browser; they are not sent anywhere.',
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
    el(
      'p',
      {},
      m.modelLisans[0],
      el('code', {}, m.modelLisans[1]),
      m.modelLisans[2],
      bag('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0'),
      m.modelLisans[3],
      bag('https://github.com/Z-Anatomy/Models-of-human-anatomy', 'github.com/Z-Anatomy/Models-of-human-anatomy'),
      '.',
    ),
    el('h3', {}, m.degisiklikBaslik),
    liste(m.degisiklikler),

    el('h2', {}, m.terimBaslik),
    el('p', {}, m.terim1),
    atif(ATIF_TA2),
    el('p', {}, m.terim2),
    el('p', {}, m.terim3),

    el('h2', {}, m.yazilimBaslik),
    el('ul', {}, ...m.yazilim.map(([ad, lisans]) => el('li', {}, el('strong', {}, ad), el('br', {}), el('span', { lang: 'en' }, lisans)))),
    el('p', {}, m.yazilimNot[0], el('a', { href: 'kitaplik/three/LICENSE', target: '_blank', rel: 'noopener' }, 'kitaplik/three/LICENSE'), '. ', m.yazilimNot[1]),

    el('h2', {}, m.icerikBaslik),
    el('p', {}, el('strong', {}, m.icerik1)),
    el('p', {}, m.icerik2),
    el('p', {}, m.icerik3),

    el('h2', {}, m.gizlilikBaslik),
    el('p', {}, m.gizlilik),

    el('p', { sinif: 'soluk kucuk sayfaAlt' }, `${t('alt.not')} ${t('kaynak.surum', { surum: AYAR.surum })}`),
  );
}
