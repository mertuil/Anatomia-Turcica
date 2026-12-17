// @ts-check
// "Hakkında" sayfası (belgeler/KARARLAR.md, 307 ve 314): platformun ne olduğu, ekranlar,
// terimlerin nasıl denetlendiği, hesap ve saklama, ana ekrana ekleme. Metinler taslaktır;
// yayından önce sahibine okutulur.
import { AYAR } from './ayar.js';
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
    saklama: 'Atlası ve tüm testleri hesap açmadan kullanabilirsiniz; dil seçiminiz ve çalışma ilerlemeniz tarayıcınızda saklanır. İsterseniz isteğe bağlı ücretsiz üyelik açarak ilerlemenizi cihazlarınız arasında (Row-Level Security korumalı Supabase altyapısıyla) eşitleyebilir, istediğiniz zaman hesabınızı ve verilerinizi kalıcı olarak silebilirsiniz. Sayfa üçüncü taraf reklam ya da izleme aracı kullanmaz.',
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
    yazarAd: 'Doç. Dr. Mert Ocak',
    yazarKurum: 'Ankara Üniversitesi · Diş Hekimliği Fakültesi · Temel Tıp Bilimleri Bölümü (Anatomi)',
    yazarOzgecmis: [
      'Ankara Üniversitesi Veteriner Fakültesi mezuniyetinin ardından Hacettepe Üniversitesi\'nde anatomi doktorasını tamamladı; tezinde temporomandibular eklemin anatomik ölçümlerini konik ışınlı bilgisayarlı tomografi ile değerlendirdi. TÜBİTAK 2219 bursuyla Case Western Reserve University\'de doktora sonrası araştırmacı olarak çalıştı.',
      'Araştırmaları kemik ve diş dokularının mikro-BT ile üç boyutlu mikromimarisi, klinik anatomi ve adli bilimler üzerinde yoğunlaşır. Anatomia Turcica, yazarın tıp, diş hekimliği ve sağlık bilimleri öğrencileri için geliştirdiği bağımsız ve ücretsiz bir eğitim çalışmasıdır.',
    ],
    yazarBag: 'mertocak.com · Yayınlar, özgeçmiş ve diğer araçlar',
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
    saklama: 'No account is required to use the atlas or exercises; your language choice and study progress are stored in your browser. You may optionally create a free account to sync progress across devices (stored in Supabase with strict Row-Level Security) and permanently delete your account and data at any time. The site uses no third-party analytics or tracking.',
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
    yazarAd: 'Assoc. Prof. Dr. Mert Ocak',
    yazarKurum: 'Ankara University · Faculty of Dentistry · Department of Basic Medical Sciences (Anatomy)',
    yazarOzgecmis: [
      'After graduating from Ankara University\'s Faculty of Veterinary Medicine, he completed his PhD in anatomy at Hacettepe University with a thesis on cone-beam CT measurements of the temporomandibular joint, and carried out postdoctoral research at Case Western Reserve University as a TÜBİTAK 2219 fellow.',
      'His research focuses on the three-dimensional microarchitecture of bone and dental tissues measured with micro-CT, clinical anatomy and forensic sciences. Anatomia Turcica is an independent, free educational project developed for medical, dental and health-sciences students.',
    ],
    yazarBag: 'mertocak.com · Publications, CV and other tools',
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
    el('div', { sinif: 'hakkindaYazar' },
      el('p', { sinif: 'hakkindaYazarBas' },
        el('strong', { sinif: 'hakkindaYazarAd' }, m.yazarAd),
        el('span', { sinif: 'hakkindaYazarKurum' }, m.yazarKurum),
      ),
      ...m.yazarOzgecmis.map((p) => el('p', {}, p)),
      AYAR.yazarAdresi
        ? el('p', { sinif: 'hakkindaYazarBag' },
          el('a', { href: AYAR.yazarAdresi, target: '_blank', rel: 'noopener noreferrer', sinif: 'dugme' }, `${m.yazarBag} ↗`))
        : null,
    ),
    el('p', { sinif: 'soluk' }, m.son[0], el('a', { href: '#/kaynaklar' }, t('kaynak.baslik')),
      m.son[1].replace('{menu}', t('gezinme.diger')).replace('{hata}', t('hata.bildir'))),
  );
}
