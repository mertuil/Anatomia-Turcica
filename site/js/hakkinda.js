// @ts-check
// "Hakkında" sayfası (belgeler/KARARLAR.md, 307 ve 314): platformun ne olduğu, ekranlar,
// terimlerin nasıl denetlendiği, hesap ve saklama, ana ekrana ekleme. Metinler taslaktır;
// yayından önce sahibine okutulur.
import { el } from './dom.js';

/** @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri */

const METIN = {
  tr: {
    baslik: 'Hakkında',
    giris: 'Anatomia Turcica, insan vücudunun tamamını kapsayan, ücretsiz ve tarayıcıda çalışan bir 3B anatomi platformudur. Yapıların adları üç dilde verilir: Latince, Türkçe ve İngilizce.',
    ekranBaslik: 'Ekranlar',
    ekranlar: [
      ['Keşfet', 'Sistemleri açıp kapatın, yapıları seçip kartlarını okuyun, kesit alın.'],
      ['Görüntüleme', 'BT, MR ve kadavra kesitlerinde (füzyon ve 3B voksel dahil) yapıları tanıyın.'],
      ['Quiz', 'Bölüm bölüm ilerleyen dersler ve 5 şıklı sınavlarla kendinizi sınayın.'],
      ['Çizimler', 'Modelden hazırlanan 2B çizimlerde adları öğrenin, sonra kendinizi deneyin.'],
    ],
    terimBaslik: 'Terimler ve içerik',
    terim: 'Latince ve İngilizce adlar Terminologia Anatomica\'nın ikinci baskısına (TA2) göre denetlenir. Türkçe adlar ve kart metinleri yazarın onayından geçtikçe yayına girer.',
    saklamaBaslik: 'Hesap ve saklama',
    saklama: 'Hesap açmanız gerekmez. Dil seçiminiz ve quiz ilerlemeniz yalnız bu tarayıcıda saklanır. Sayfa analitik ya da izleme aracı kullanmaz.',
    kurBaslik: 'Ana ekrana ekleyin',
    kur: 'Platformu telefonunuzun ya da bilgisayarınızın ana ekranına ekleyerek bir uygulama gibi açabilirsiniz.',
    kurDugme: 'Ana ekrana ekle',
    kurKurulu: 'Platform bu cihazda uygulama olarak açık.',
    kurYollar: [
      'iPhone ve iPad: Safari\'de Paylaş düğmesine, sonra "Ana Ekrana Ekle"ye dokunun.',
      'Android: Chrome menüsünden "Ana ekrana ekle"yi seçin.',
      'Bilgisayar: Chrome ya da Edge\'in adres çubuğundaki yükle simgesine tıklayın.',
    ],
    yazarBaslik: 'Yazar',
    yazar: 'Doç. Dr. Mert Ocak\'ın kişisel çalışmasıdır.',
    son: ['Modellerin, verilerin ve kodun lisansları ', ' sayfasındadır. Yanlış bir ad ya da bilgi görürseniz {menu} menüsündeki "{hata}" ile yazabilirsiniz.'],
  },
  en: {
    baslik: 'About',
    giris: 'Anatomia Turcica is a free, browser-based 3D anatomy platform covering the whole human body. Structures are named in three languages: Latin, Turkish and English.',
    ekranBaslik: 'Screens',
    ekranlar: [
      ['Explore', 'Turn systems on and off, select structures and read their cards, cut sections.'],
      ['Imaging', 'Identify structures on CT, MRI and cadaver cryosections (including fusion and 3D voxels).'],
      ['Quiz', 'Test yourself with section-by-section lessons and 5-option exams.'],
      ['Plates', 'Learn the names on 2D plates drawn from the model, then test yourself.'],
    ],
    terimBaslik: 'Terms and content',
    terim: 'Latin and English names are checked against the second edition of Terminologia Anatomica (TA2). Turkish names and card texts are published as the author approves them.',
    saklamaBaslik: 'Accounts and storage',
    saklama: 'No account is needed. Your language choice and quiz progress are stored only in this browser. The page uses no analytics or tracking.',
    kurBaslik: 'Add to home screen',
    kur: 'You can add the platform to the home screen of your phone or computer and open it like an app.',
    kurDugme: 'Add to home screen',
    kurKurulu: 'The platform is open as an app on this device.',
    kurYollar: [
      'iPhone and iPad: in Safari, tap the Share button, then "Add to Home Screen".',
      'Android: choose "Add to Home screen" from the Chrome menu.',
      'Computer: click the install icon in the address bar of Chrome or Edge.',
    ],
    yazarBaslik: 'Author',
    yazar: 'A personal project of Assoc. Prof. Dr. Mert Ocak.',
    son: ['The licences of the models, data and code are on the ', ' page. If you see a wrong name or fact, you can write to us with "{hata}" in the {menu} menu.'],
  },
};

/**
 * @param {'tr' | 'en'} dil
 * @param {Ceviri} t
 * @param {{ kurulu: boolean, kurulabilir: boolean, kur: () => void }} k
 *   kurulu: sayfa ana ekrandan (uygulama olarak) açık; kurulabilir: tarayıcı kurma penceresini
 *   açabiliyor; kur: o pencereyi açar
 * @returns {HTMLElement}
 */
export function hakkindaSayfasi(dil, t, k) {
  const m = METIN[dil] ?? METIN.tr;
  return el(
    'article',
    { sinif: 'sayfaIc hakkinda' },
    el('p', {}, el('a', { href: '#/', sinif: 'geriBag' }, `← ${t('kaynak.geri')}`)),
    el('h1', {}, m.baslik),
    el('p', {}, m.giris),
    el('h2', {}, m.ekranBaslik),
    el('ul', {}, ...m.ekranlar.map(([ad, metin]) => el('li', {}, el('strong', {}, ad), ': ', metin))),
    el('h2', {}, m.terimBaslik),
    el('p', {}, m.terim),
    el('h2', {}, m.saklamaBaslik),
    el('p', {}, m.saklama),
    el('h2', { id: 'kur' }, m.kurBaslik),
    k.kurulu
      ? el('p', {}, m.kurKurulu)
      : el('div', { sinif: 'hakkindaKur' },
        el('img', { src: 'gorsel/simge.svg', alt: '', width: '56', height: '56' }),
        el('div', {},
          el('p', {}, m.kur),
          k.kurulabilir
            ? el('button', { type: 'button', sinif: 'dugme birincil', onclick: () => k.kur() }, m.kurDugme)
            : el('ul', {}, ...m.kurYollar.map((x) => el('li', {}, x))))),
    el('h2', {}, m.yazarBaslik),
    el('p', {}, m.yazar),
    el('p', { sinif: 'soluk' }, m.son[0], el('a', { href: '#/kaynaklar' }, t('kaynak.baslik')),
      m.son[1].replace('{menu}', t('gezinme.diger')).replace('{hata}', t('hata.bildir'))),
  );
}
