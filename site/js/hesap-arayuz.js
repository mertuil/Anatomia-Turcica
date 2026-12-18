// @ts-check
// Üyelik, bulut ilerleme eşitleme, sosyal paylaşım ödül kaydı, KVKK ve yönetici paneli ekranı.
// Yalnız "#/hesap" açıldığında import() ile yüklenir; misafir kullanıcılar bu kodu indirmez.
import {
  cikisYap,
  csvOlustur,
  davetKoduYakala,
  DAVET_ANAHTARI,
  dogrulamaYenidenGonder,
  gecerliOturumGetir,
  girisYap,
  googleGirisBaslat,
  hataMetni,
  hesabiKaliciSil,
  ilerlemeEsitle,
  kayitOl,
  oauthKodunuCoz,
  oturumOku,
  ozetMetrikler,
  paylasimEkle,
  paylasimlariOku,
  profilKaydet,
  profilOku,
  sifreGuncelle,
  sifreSifirla,
  sonAuthSonucuAl,
  SON_ESITLEME_ANAHTARI,
  yerelIlerlemeyiTopla,
  yoneticiMi,
  yoneticiOdulPuaniGuncelle,
  yoneticiPaylasimGuncelle,
  yoneticiPaylasimlariOku,
  yoneticiUyeleriOku,
} from './bulut.js';
import { depoOku } from './depo.js';
import { doldur, el } from './dom.js';
import { duzeyHesapla } from './yol.js';

/** @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri */

const METIN = {
  tr: {
    baslik: 'Hesap ve Gelişimim',
    alt: 'Üyelik tamamen isteğe bağlıdır. Giriş yaptığınızda puanlarınız, seriniz, ders ilerlemeniz, levha ve kesit skorlarınız cihazlarınız arasında güvenli biçimde eşitlenir.',
    girisSekme: 'Giriş yap',
    kayitSekme: 'Ücretsiz üye ol',
    google: 'Google ile devam et',
    veya: 'veya e-posta ile',
    email: 'E-posta',
    sifre: 'Şifre',
    sifreIpucu: 'En az 8 karakter',
    sifreUnut: 'Şifremi unuttum',
    sifreMailGonderildi: 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.',
    girisDugme: 'Giriş yap',
    kayitDugme: 'Kaydı tamamla',
    cikisDugme: 'Çıkış yap',
    profilTamamla: 'Google girişi başarılı. Gelişim eşitlemesini başlatmak için lütfen üyelik profilinizi tamamlayın.',
    onayMail: 'Kayıt oluşturuldu! E-posta kutunuzdaki (ve gerekirse gereksiz/spam klasöründeki) doğrulama bağlantısına tıkladıktan sonra giriş yapabilirsiniz.',
    zorunluBaslik: 'Temel bilgiler (zorunlu)',
    istegeBagliBaslik: 'İletişim, sosyal medya ve davet (isteğe bağlı)',
    adSoyad: 'Ad Soyad',
    universite: 'Üniversite / Kurum',
    bolum: 'Bölüm / Program',
    sinifUnvan: 'Sınıf / Unvan',
    telefon: 'Telefon numarası (isteğe bağlı)',
    instagram: 'Instagram kullanıcı adı (isteğe bağlı)',
    twitterX: 'X (Twitter) kullanıcı adı (isteğe bağlı)',
    linkedin: 'LinkedIn bağlantısı veya kullanıcı adı (isteğe bağlı)',
    davetEden: 'Davet kodu (varsa)',
    iletisimIzni: 'Anatomia Turcica ile ilgili yeni özellik, bilimsel duyuru ve ödül kampanyası bildirimlerini e-posta veya belirttiğim kanallar üzerinden almayı kabul ediyorum (isteğe bağlı).',
    kvkkOnay: 'KVKK Aydınlatma Metni\'ni okudum; belirttiğim kişisel verilerimin üyelik, cihazlar arası ilerleme eşitleme ve eğitim istatistikleri kapsamında işlenmesini onaylıyorum (zorunlu).',
    kvkkBaslik: 'KVKK Aydınlatma Metni (6698 Sayılı Kanun)',
    kvkkMetin: 'Veri Sorumlusu: Doç. Dr. Mert Ocak (mocak@ankara.edu.tr · Ankara Üniversitesi Diş Hekimliği Fakültesi). İşlenen veriler: Ad-soyad, e-posta, üniversite, bölüm, sınıf/unvan ile isteğe bağlı paylaştığınız telefon/sosyal medya bilgileri ve platform içi çalışma ilerlemeniz. Amaç: Cihazlar arası çalışma takibi, toplu üniversite/bölüm eğitim istatistikleri ve paylaşım ödül süreçlerinin yürütülmesi. Altyapı ve güvenlik: Veriler Supabase (AB-Frankfurt / eu-central-1) PostgreSQL sunucularında Row-Level Security (RLS) korumasıyla tutulur; başka hiçbir üye kişisel bilgilerinizi göremez. Haklarınız: Profil sekmesinden bilgilerinizi güncelleyebilir veya "Hesabımı ve tüm verilerimi kalıcı olarak sil" düğmesiyle hesabınızı tüm kayıtlarla birlikte anında silebilirsiniz.',
    sekmeGelisim: 'Gelişimim',
    sekmeProfil: 'Profil & KVKK',
    sekmeYonetici: 'Yönetici Paneli',
    simdiEsitle: 'Şimdi eşitle',
    esitleniyor: 'Eşitleniyor…',
    esitlende: 'Son eşitleme:',
    henuzYok: 'Henüz eşitlenmedi',
    puan: 'Toplam puan',
    duzey: 'Düzey {n}',
    seri: 'Günlük seri',
    gun: '{n} gün',
    ders: 'Tamamlanan ders',
    ekSkor: 'Levha & Kesit kaydı',
    odulPuani: 'Paylaşım / Ödül puanı',
    davetBaslik: 'Kişisel davet bağlantın',
    davetAciklama: 'Arkadaşlarını davet et; ileride açılacak paylaşım ve davet ödüllerinde kodun otomatik tanımlansın:',
    kopyala: 'Bağlantıyı kopyala',
    kopyalandi: 'Kopyalandı',
    paylasimBaslik: 'Sosyal medya paylaşımı bildir',
    paylasimAciklama: 'Anatomia Turcica hakkındaki paylaşımının bağlantısını buraya ekleyebilirsin; onaylanan paylaşımlar gelecek kampanyalarda ödül puanı kazandırır.',
    platform: 'Platform',
    paylasimUrl: 'Paylaşım bağlantısı (URL)',
    paylasimGonder: 'Paylaşımı kaydet',
    paylasimKaydedildi: 'Paylaşım kaydedildi (inceleme bekliyor).',
    paylasimlarim: 'Bildirdiğin paylaşımlar',
    durumBeklemede: 'İnceleniyor',
    durumOnaylandi: 'Onaylandı',
    durumReddedildi: 'Onaylanmadı',
    kaydet: 'Değişiklikleri kaydet',
    kaydedildi: 'Profil güncellendi.',
    tehlikeBaslik: 'KVKK · Hesap ve Veri Silme',
    tehlikeAciklama: 'Bu işlem hesabınızı, kişisel iletişim bilgilerinizi ve buluttaki çalışma verilerinizi geri alınamaz biçimde kalıcı olarak siler.',
    hesabiSil: 'Hesabımı ve tüm verilerimi kalıcı olarak sil',
    hesabiSilOnay: 'Emin misiniz? Kalıcı olarak silmek için ikinci kez tıklayın.',
    hesapSilindi: 'Hesabınız ve ilişkili tüm veriler kalıcı olarak silindi.',
    yoneticiOzetUye: 'Toplam üye',
    yoneticiOzetUni: 'Farklı üniversite',
    yoneticiOzetPuan: 'Toplam quiz puanı',
    yoneticiOzetIzin: 'İletişim izni',
    yoneticiAra: 'Ad, e-posta veya üniversite ara…',
    csvIndir: 'CSV İndir (Excel)',
    yenile: 'Listeyi yenile',
    paylasimKuyrugu: 'Sosyal Medya Paylaşımları',
    onayla50: 'Onayla (+50 puan)',
    reddet: 'Reddet',
    uyeYok: 'Kriterlere uyan üye yok.',
    hataDoldur: 'Lütfen tüm zorunlu alanları doldurun ve KVKK onayını işaretleyin.',
    hataSifre: 'Şifre en az 8 karakter olmalıdır.',
    dogrulamaTekrar: 'Doğrulama e-postasını tekrar gönder',
    dogrulamaGonderildi: 'Yeni doğrulama bağlantısı e-posta adresinize gönderildi.',
    epostaOnaylandi: 'E-posta adresiniz doğrulandı ve oturumunuz açıldı.',
    sifreYenileBaslik: 'Yeni şifre belirle',
    sifreYenileAciklama: 'Şifre sıfırlama bağlantınız doğrulandı. Hesabınız için yeni bir şifre belirleyin.',
    yeniSifre: 'Yeni şifre',
    yeniSifreTekrar: 'Yeni şifre (tekrar)',
    sifreUyusmuyor: 'Girilen iki şifre eşleşmiyor.',
    sifreKaydet: 'Şifreyi güncelle',
    sifreGuncellendi: 'Şifreniz başarıyla güncellendi.',
  },
  en: {
    baslik: 'Account & Progress',
    alt: 'Membership is completely optional. Signing in securely syncs your points, streak, lesson progress, plate and imaging scores across devices.',
    girisSekme: 'Sign in',
    kayitSekme: 'Create free account',
    google: 'Continue with Google',
    veya: 'or with email',
    email: 'Email',
    sifre: 'Password',
    sifreIpucu: 'At least 8 characters',
    sifreUnut: 'Forgot password',
    sifreMailGonderildi: 'Password reset link has been sent to your email address.',
    girisDugme: 'Sign in',
    kayitDugme: 'Complete registration',
    cikisDugme: 'Sign out',
    profilTamamla: 'Google sign-in succeeded. Please complete your profile details to enable cloud progress sync.',
    onayMail: 'Account created! Please click the confirmation link in your email inbox (or spam folder), then sign in.',
    zorunluBaslik: 'Required academic details',
    istegeBagliBaslik: 'Contact, social media & referral (optional)',
    adSoyad: 'Full name',
    universite: 'University / Institution',
    bolum: 'Department / Program',
    sinifUnvan: 'Year / Title',
    telefon: 'Phone number (optional)',
    instagram: 'Instagram handle (optional)',
    twitterX: 'X (Twitter) handle (optional)',
    linkedin: 'LinkedIn profile URL or handle (optional)',
    davetEden: 'Referral code (if any)',
    iletisimIzni: 'I agree to receive optional updates about new Anatomia Turcica features, academic news and share-reward campaigns.',
    kvkkOnay: 'I have read the Privacy Notice and consent to processing of my personal data for account access, cross-device sync and aggregate educational statistics (required).',
    kvkkBaslik: 'Privacy & Data Protection Notice',
    kvkkMetin: 'Data Controller: Assoc. Prof. Dr. Mert Ocak (mocak@ankara.edu.tr · Ankara University Faculty of Dentistry). Processed data: Full name, email, university, department, year/title, optional phone/social handles and study progress. Purpose: Cross-device sync, aggregate educational analytics and optional share-reward campaigns. Security: Stored in Supabase (EU-Frankfurt / eu-central-1) Postgres with Row-Level Security (RLS); other members cannot access your personal fields. You can update your profile or permanently delete your account and all data at any time.',
    sekmeGelisim: 'My Progress',
    sekmeProfil: 'Profile & Privacy',
    sekmeYonetici: 'Admin Dashboard',
    simdiEsitle: 'Sync now',
    esitleniyor: 'Syncing…',
    esitlende: 'Last synced:',
    henuzYok: 'Not synced yet',
    puan: 'Total points',
    duzey: 'Level {n}',
    seri: 'Daily streak',
    gun: '{n} days',
    ders: 'Lessons completed',
    ekSkor: 'Plate & Imaging records',
    odulPuani: 'Share / Reward points',
    davetBaslik: 'Your referral link',
    davetAciklama: 'Share this link with peers; your code will automatically apply for future share-reward campaigns:',
    kopyala: 'Copy link',
    kopyalandi: 'Copied',
    paylasimBaslik: 'Submit a social media share',
    paylasimAciklama: 'Paste a link to your post mentioning Anatomia Turcica; verified shares earn reward points in future campaigns.',
    platform: 'Platform',
    paylasimUrl: 'Post link (URL)',
    paylasimGonder: 'Submit post',
    paylasimKaydedildi: 'Post saved (pending review).',
    paylasimlarim: 'Your submitted posts',
    durumBeklemede: 'Pending',
    durumOnaylandi: 'Approved',
    durumReddedildi: 'Rejected',
    kaydet: 'Save changes',
    kaydedildi: 'Profile updated.',
    tehlikeBaslik: 'Account & Data Deletion',
    tehlikeAciklama: 'This permanently deletes your account, personal details and cloud progress from the server.',
    hesabiSil: 'Permanently delete my account and data',
    hesabiSilOnay: 'Are you sure? Click a second time to delete permanently.',
    hesapSilindi: 'Your account and all associated data have been permanently deleted.',
    yoneticiOzetUye: 'Total members',
    yoneticiOzetUni: 'Distinct universities',
    yoneticiOzetPuan: 'Combined quiz points',
    yoneticiOzetIzin: 'Contact opt-in',
    yoneticiAra: 'Search name, email or university…',
    csvIndir: 'Download CSV (Excel)',
    yenile: 'Refresh list',
    paylasimKuyrugu: 'Social Media Submissions',
    onayla50: 'Approve (+50 pts)',
    reddet: 'Reject',
    uyeYok: 'No matching members found.',
    hataDoldur: 'Please fill in all required fields and accept the privacy notice.',
    hataSifre: 'Password must be at least 8 characters.',
    dogrulamaTekrar: 'Resend verification email',
    dogrulamaGonderildi: 'A new verification link has been sent to your email address.',
    epostaOnaylandi: 'Your email address has been verified and you are signed in.',
    sifreYenileBaslik: 'Set a new password',
    sifreYenileAciklama: 'Your password reset link is verified. Choose a new password for your account.',
    yeniSifre: 'New password',
    yeniSifreTekrar: 'Confirm new password',
    sifreUyusmuyor: 'The two passwords do not match.',
    sifreKaydet: 'Update password',
    sifreGuncellendi: 'Your password has been updated.',
  },
};

const BOLUMLER_ONERI = [
  'Tıp Fakültesi',
  'Diş Hekimliği Fakültesi',
  'Fizyoterapi ve Rehabilitasyon',
  'Veteriner Fakültesi',
  'Hemşirelik',
  'Eczacılık',
  'Sağlık Bilimleri',
  'Akademisyen / Eğitmen',
];

const SINIFLAR_ONERI = [
  '1. Sınıf',
  '2. Sınıf',
  '3. Sınıf',
  '4. Sınıf',
  '5. Sınıf',
  '6. Sınıf',
  'Yüksek Lisans / Doktora',
  'Uzmanlık / Asistan',
  'Öğretim Üyesi',
];

/**
 * @param {'tr' | 'en'} dil
 * @param {Ceviri} t
 * @param {{ onOturumDegisti?: () => void, onIlerlemeDegisti?: () => void }} [olay]
 * @returns {HTMLElement}
 */
export function hesapSayfasi(dil, t, olay = {}) {
  davetKoduYakala();
  const m = METIN[dil] ?? METIN.tr;
  const kok = el('article', { sinif: 'sayfaIc hesapSayfa' });

  /** @type {{ sekme: 'giris' | 'kayit', uyeSekme: 'gelisim' | 'profil' | 'yonetici', mesaj: string, hata: string, silOnay: boolean, admin: boolean, arama: string, onayYenidenGoster: boolean, onayYenidenEmail: string, sifreYenileme: boolean }} */
  const durum = {
    sekme: 'giris',
    uyeSekme: 'gelisim',
    mesaj: '',
    hata: '',
    silOnay: false,
    admin: false,
    arama: '',
    onayYenidenGoster: false,
    onayYenidenEmail: '',
    sifreYenileme: false,
  };

  /** @type {import('./bulut.js').ProfilKaydi | null} */
  let profil = null;
  /** @type {any[]} */
  let paylasimlar = [];
  /** @type {any[]} */
  let uyeler = [];
  /** @type {any[]} */
  let tumPaylasimlar = [];
  let yukleniyor = true;
  let esitleniyor = false;

  /** @param {string} metin @param {boolean} [hataMi] */
  function uyariKutusu(metin, hataMi = false) {
    if (!metin) return null;
    return el('p', { role: hataMi ? 'alert' : 'status', sinif: hataMi ? 'hesapHata' : 'hesapBilgi' }, metin);
  }

  function datalistler() {
    return [
      el('datalist', { id: 'bolumListesi' }, ...BOLUMLER_ONERI.map((v) => el('option', { value: v }))),
      el('datalist', { id: 'sinifListesi' }, ...SINIFLAR_ONERI.map((v) => el('option', { value: v }))),
    ];
  }

  /**
   * @param {import('./bulut.js').ProfilKaydi | null} baslangic
   * @param {boolean} epostaKilitli
   * @param {boolean} sifreGoster
   * @param {(veri: import('./bulut.js').ProfilKaydi & { sifre: string }) => Promise<void>} onSubmit
   * @param {string} dugmeAdi
   * @param {boolean} kvkkGoster
   */
  function profilFormu(baslangic, epostaKilitli, sifreGoster, onSubmit, dugmeAdi, kvkkGoster) {
    const davetKodu = baslangic?.davet_eden_kod ?? (/** @type {string | null} */ (depoOku(DAVET_ANAHTARI, null)) ?? '');
    const adInput = el('input', { id: 'fAdSoyad', type: 'text', required: true, autocomplete: 'name', value: baslangic?.ad_soyad ?? '' });
    const emailInput = el('input', { id: 'fEmail', type: 'email', required: true, autocomplete: 'email', readonly: epostaKilitli, value: baslangic?.email ?? '' });
    const sifreInput = sifreGoster ? el('input', { id: 'fSifre', type: 'password', required: true, minlength: '8', autocomplete: 'new-password', placeholder: m.sifreIpucu }) : null;
    const uniInput = el('input', { id: 'fUni', type: 'text', required: true, autocomplete: 'organization', value: baslangic?.universite ?? '' });
    const bolumInput = el('input', { id: 'fBolum', type: 'text', required: true, list: 'bolumListesi', value: baslangic?.bolum ?? '' });
    const sinifInput = el('input', { id: 'fSinif', type: 'text', required: true, list: 'sinifListesi', value: baslangic?.sinif_unvan ?? '' });
    const telInput = el('input', { id: 'fTel', type: 'tel', autocomplete: 'tel', value: baslangic?.telefon ?? '' });
    const igInput = el('input', { id: 'fIg', type: 'text', placeholder: '@kullanici', value: baslangic?.instagram ?? '' });
    const xInput = el('input', { id: 'fX', type: 'text', placeholder: '@kullanici', value: baslangic?.twitter_x ?? '' });
    const inInput = el('input', { id: 'fIn', type: 'text', placeholder: 'linkedin.com/in/...', value: baslangic?.linkedin ?? '' });
    const refInput = !baslangic?.davet_kodu ? el('input', { id: 'fRef', type: 'text', value: davetKodu, placeholder: 'AT-XXXXXX' }) : null;
    const izinCheck = el('input', { id: 'fIzin', type: 'checkbox', checked: Boolean(baslangic?.iletisim_izni) });
    const kvkkCheck = kvkkGoster ? el('input', { id: 'fKvkk', type: 'checkbox', required: true }) : null;

    const form = el(
      'form',
      {
        sinif: 'hesapForm',
        onsubmit: async (/** @type {SubmitEvent} */ e) => {
          e.preventDefault();
          durum.hata = '';
          durum.mesaj = '';
          const adSoyad = /** @type {HTMLInputElement} */ (adInput).value.trim();
          const email = /** @type {HTMLInputElement} */ (emailInput).value.trim();
          const sifre = sifreInput ? /** @type {HTMLInputElement} */ (sifreInput).value : '';
          const universite = /** @type {HTMLInputElement} */ (uniInput).value.trim();
          const bolum = /** @type {HTMLInputElement} */ (bolumInput).value.trim();
          const sinifUnvan = /** @type {HTMLInputElement} */ (sinifInput).value.trim();
          if (!adSoyad || !email || !universite || !bolum || !sinifUnvan || (kvkkCheck && !/** @type {HTMLInputElement} */ (kvkkCheck).checked)) {
            durum.hata = m.hataDoldur;
            ciz();
            return;
          }
          if (sifreGoster && sifre.length < 8) {
            durum.hata = m.hataSifre;
            ciz();
            return;
          }
          const gonderBtn = /** @type {HTMLButtonElement | null} */ (form.querySelector('button[type="submit"]'));
          if (gonderBtn) gonderBtn.disabled = true;
          try {
            await onSubmit({
              email,
              sifre,
              ad_soyad: adSoyad,
              universite,
              bolum,
              sinif_unvan: sinifUnvan,
              telefon: /** @type {HTMLInputElement} */ (telInput).value.trim() || null,
              instagram: /** @type {HTMLInputElement} */ (igInput).value.trim() || null,
              twitter_x: /** @type {HTMLInputElement} */ (xInput).value.trim() || null,
              linkedin: /** @type {HTMLInputElement} */ (inInput).value.trim() || null,
              davet_eden_kod: refInput ? (/** @type {HTMLInputElement} */ (refInput).value.trim() || null) : (baslangic?.davet_eden_kod ?? null),
              iletisim_izni: /** @type {HTMLInputElement} */ (izinCheck).checked,
            });
          } catch (err) {
            durum.hata = hataMetni(err, dil);
            if (gonderBtn) gonderBtn.disabled = false;
            ciz();
          }
        },
      },
      el('h3', { sinif: 'hesapGrupBas' }, m.zorunluBaslik),
      el(
        'div',
        { sinif: 'hesapIzgara' },
        el('label', { sinif: 'hesapAlan', for: 'fAdSoyad' }, el('span', { sinif: 'hesapEtiket' }, m.adSoyad), adInput),
        el('label', { sinif: 'hesapAlan', for: 'fEmail' }, el('span', { sinif: 'hesapEtiket' }, m.email), emailInput),
        sifreInput ? el('label', { sinif: 'hesapAlan', for: 'fSifre' }, el('span', { sinif: 'hesapEtiket' }, m.sifre), sifreInput) : null,
        el('label', { sinif: 'hesapAlan', for: 'fUni' }, el('span', { sinif: 'hesapEtiket' }, m.universite), uniInput),
        el('label', { sinif: 'hesapAlan', for: 'fBolum' }, el('span', { sinif: 'hesapEtiket' }, m.bolum), bolumInput),
        el('label', { sinif: 'hesapAlan', for: 'fSinif' }, el('span', { sinif: 'hesapEtiket' }, m.sinifUnvan), sinifInput),
      ),
      el('h3', { sinif: 'hesapGrupBas' }, m.istegeBagliBaslik),
      el(
        'div',
        { sinif: 'hesapIzgara' },
        el('label', { sinif: 'hesapAlan', for: 'fTel' }, el('span', { sinif: 'hesapEtiket' }, m.telefon), telInput),
        el('label', { sinif: 'hesapAlan', for: 'fIg' }, el('span', { sinif: 'hesapEtiket' }, m.instagram), igInput),
        el('label', { sinif: 'hesapAlan', for: 'fX' }, el('span', { sinif: 'hesapEtiket' }, m.twitterX), xInput),
        el('label', { sinif: 'hesapAlan', for: 'fIn' }, el('span', { sinif: 'hesapEtiket' }, m.linkedin), inInput),
        refInput ? el('label', { sinif: 'hesapAlan', for: 'fRef' }, el('span', { sinif: 'hesapEtiket' }, m.davetEden), refInput) : null,
      ),
      kvkkCheck
        ? el(
          'div',
          { sinif: 'hesapKvkkKutu' },
          el('label', { sinif: 'hesapOnaySatir', for: 'fKvkk' }, kvkkCheck, el('span', {}, m.kvkkOnay)),
          el('details', { sinif: 'hesapKvkkAyrinti' }, el('summary', {}, m.kvkkBaslik), el('p', {}, m.kvkkMetin)),
        )
        : null,
      el('label', { sinif: 'hesapOnaySatir', for: 'fIzin' }, izinCheck, el('span', {}, m.iletisimIzni)),
      el('div', { sinif: 'hesapEylem' }, el('button', { type: 'submit', sinif: 'dugme birincil' }, dugmeAdi)),
      ...datalistler(),
    );
    return form;
  }

  function misafirEkrani() {
    const emailGiris = el('input', { id: 'gEmail', type: 'email', required: true, autocomplete: 'email', value: durum.onayYenidenEmail });
    const sifreGiris = el('input', { id: 'gSifre', type: 'password', required: true, autocomplete: 'current-password' });
    const girisFormu = el(
      'form',
      {
        sinif: 'hesapForm',
        onsubmit: async (/** @type {SubmitEvent} */ e) => {
          e.preventDefault();
          durum.hata = '';
          durum.mesaj = '';
          const eposta = /** @type {HTMLInputElement} */ (emailGiris).value.trim();
          try {
            await girisYap(eposta, /** @type {HTMLInputElement} */ (sifreGiris).value);
            durum.onayYenidenGoster = false;
            await durumYenile();
            olay.onOturumDegisti?.();
          } catch (err) {
            durum.hata = hataMetni(err, dil);
            if (/** @type {any} */ (err)?.kod === 'email_not_confirmed' || String(/** @type {any} */ (err)?.message ?? '').toLowerCase().includes('email not confirmed')) {
              durum.onayYenidenGoster = true;
              durum.onayYenidenEmail = eposta;
            }
            ciz();
          }
        },
      },
      el('label', { sinif: 'hesapAlan', for: 'gEmail' }, el('span', { sinif: 'hesapEtiket' }, m.email), emailGiris),
      el('label', { sinif: 'hesapAlan', for: 'gSifre' }, el('span', { sinif: 'hesapEtiket' }, m.sifre), sifreGiris),
      el(
        'div',
        { sinif: 'hesapEylem' },
        el('button', { type: 'submit', sinif: 'dugme birincil' }, m.girisDugme),
        el('button', {
          type: 'button',
          sinif: 'dugme',
          onclick: async () => {
            const addr = /** @type {HTMLInputElement} */ (emailGiris).value.trim();
            if (!addr) { durum.hata = m.email; ciz(); return; }
            durum.hata = '';
            durum.mesaj = '';
            try {
              await sifreSifirla(addr);
              durum.mesaj = m.sifreMailGonderildi;
            } catch (err) {
              durum.hata = hataMetni(err, dil);
            }
            ciz();
          },
        }, m.sifreUnut),
      ),
    );

    const onayYenidenKutusu = durum.onayYenidenGoster
      ? (() => {
        const onayInput = el('input', { id: 'oEmail', type: 'email', required: true, placeholder: m.email, value: durum.onayYenidenEmail });
        return el('div', { sinif: 'hesapAltKart' },
          el('div', { sinif: 'hesapEylem' },
            onayInput,
            el('button', {
              type: 'button',
              sinif: 'dugme',
              onclick: async () => {
                const addr = /** @type {HTMLInputElement} */ (onayInput).value.trim() || /** @type {HTMLInputElement} */ (emailGiris).value.trim();
                if (!addr) { durum.hata = m.email; ciz(); return; }
                durum.hata = '';
                durum.mesaj = '';
                try {
                  await dogrulamaYenidenGonder(addr);
                  durum.mesaj = m.dogrulamaGonderildi;
                  durum.onayYenidenGoster = false;
                } catch (err) {
                  durum.hata = hataMetni(err, dil);
                }
                ciz();
              },
            }, m.dogrulamaTekrar),
          ),
        );
      })()
      : null;

    const kayitFormu = profilFormu(null, false, true, async (veri) => {
      const sonuc = await kayitOl(veri);
      if (sonuc.onayBekliyor) {
        durum.mesaj = m.onayMail;
        durum.sekme = 'giris';
        durum.onayYenidenGoster = true;
        durum.onayYenidenEmail = veri.email;
        ciz();
      } else {
        await ilerlemeEsitle();
        await durumYenile();
        olay.onOturumDegisti?.();
        olay.onIlerlemeDegisti?.();
      }
    }, m.kayitDugme, true);

    const googleDugme = el('button', {
      type: 'button',
      sinif: 'dugme',
      onclick: async () => {
        /** @type {HTMLButtonElement} */ (googleDugme).disabled = true;
        durum.hata = '';
        try {
          await googleGirisBaslat();
        } catch (err) {
          durum.hata = hataMetni(err, dil);
          /** @type {HTMLButtonElement} */ (googleDugme).disabled = false;
          ciz();
        }
      },
    }, m.google);

    return el(
      'div',
      { sinif: 'hesapKart' },
      el('div', { sinif: 'hesapSekmeler', role: 'tablist' },
        el('button', { type: 'button', role: 'tab', 'aria-selected': String(durum.sekme === 'giris'), onclick: () => { durum.sekme = 'giris'; durum.hata = ''; ciz(); } }, m.girisSekme),
        el('button', { type: 'button', role: 'tab', 'aria-selected': String(durum.sekme === 'kayit'), onclick: () => { durum.sekme = 'kayit'; durum.hata = ''; ciz(); } }, m.kayitSekme),
      ),
      el('div', { sinif: 'hesapGoogleSatir' },
        googleDugme,
        el('span', { sinif: 'soluk kucuk' }, m.veya),
      ),
      uyariKutusu(durum.hata, true),
      uyariKutusu(durum.mesaj, false),
      onayYenidenKutusu,
      durum.sekme === 'giris' ? girisFormu : kayitFormu,
    );
  }

  function sifreYenilemeKutusu() {
    if (!durum.sifreYenileme) return null;
    const s1 = el('input', { id: 'ySifre', type: 'password', required: true, minlength: '8', autocomplete: 'new-password', placeholder: m.sifreIpucu });
    const s2 = el('input', { id: 'ySifre2', type: 'password', required: true, minlength: '8', autocomplete: 'new-password', placeholder: m.sifreIpucu });
    return el(
      'form',
      {
        sinif: 'hesapAltKart hesapForm',
        onsubmit: async (/** @type {SubmitEvent} */ e) => {
          e.preventDefault();
          durum.hata = '';
          durum.mesaj = '';
          const v1 = /** @type {HTMLInputElement} */ (s1).value;
          const v2 = /** @type {HTMLInputElement} */ (s2).value;
          if (v1.length < 8) { durum.hata = m.hataSifre; ciz(); return; }
          if (v1 !== v2) { durum.hata = m.sifreUyusmuyor; ciz(); return; }
          try {
            await sifreGuncelle(v1);
            durum.sifreYenileme = false;
            durum.mesaj = m.sifreGuncellendi;
          } catch (err) {
            durum.hata = hataMetni(err, dil);
          }
          ciz();
        },
      },
      el('h3', {}, m.sifreYenileBaslik),
      el('p', { sinif: 'soluk' }, m.sifreYenileAciklama),
      el('div', { sinif: 'hesapIzgara' },
        el('label', { sinif: 'hesapAlan', for: 'ySifre' }, el('span', { sinif: 'hesapEtiket' }, m.yeniSifre), s1),
        el('label', { sinif: 'hesapAlan', for: 'ySifre2' }, el('span', { sinif: 'hesapEtiket' }, m.yeniSifreTekrar), s2),
      ),
      el('div', { sinif: 'hesapEylem' }, el('button', { type: 'submit', sinif: 'dugme birincil' }, m.sifreKaydet)),
    );
  }

  /** @param {import('./bulut.js').BulutOturum} oturum */
  function profilTamamlamaEkrani(oturum) {
    const meta = oturum.user?.user_metadata ?? {};
    const baslangic = {
      email: oturum.user?.email ?? '',
      ad_soyad: String(meta.ad_soyad || meta.full_name || meta.name || ''),
      universite: String(meta.universite || ''),
      bolum: String(meta.bolum || ''),
      sinif_unvan: String(meta.sinif_unvan || ''),
      telefon: typeof meta.telefon === 'string' ? meta.telefon : null,
      instagram: typeof meta.instagram === 'string' ? meta.instagram : null,
      twitter_x: typeof meta.twitter_x === 'string' ? meta.twitter_x : null,
      linkedin: typeof meta.linkedin === 'string' ? meta.linkedin : null,
      davet_eden_kod: typeof meta.davet_eden_kod === 'string' ? meta.davet_eden_kod : null,
      iletisim_izni: Boolean(meta.iletisim_izni),
    };
    const form = profilFormu(baslangic, Boolean(oturum.user?.email), false, async (veri) => {
      await profilKaydet(veri);
      await ilerlemeEsitle();
      await durumYenile();
      olay.onOturumDegisti?.();
      olay.onIlerlemeDegisti?.();
    }, m.kayitDugme, true);

    return el(
      'div',
      { sinif: 'hesapKart' },
      sifreYenilemeKutusu(),
      uyariKutusu(m.profilTamamla, false),
      uyariKutusu(durum.hata, true),
      form,
      el('div', { sinif: 'hesapEylem' },
        el('button', { type: 'button', sinif: 'dugme', onclick: async () => { await cikisYap(); await durumYenile(); olay.onOturumDegisti?.(); } }, m.cikisDugme),
      ),
    );
  }

  function gelisimSekmesi() {
    const yerel = yerelIlerlemeyiTopla();
    const ozet = ozetMetrikler(yerel.oyun);
    const dz = duzeyHesapla(ozet.toplam_puan);
    const ekSayi = Object.keys(yerel.ek_skorlar).length;
    const sonEsitleme = /** @type {string | null} */ (depoOku(SON_ESITLEME_ANAHTARI, null));
    const sonMetin = sonEsitleme ? new Date(sonEsitleme).toLocaleString(dil === 'tr' ? 'tr-TR' : 'en-US') : m.henuzYok;
    const davetKodu = profil?.davet_kodu ?? '';
    const davetBag = davetKodu ? `${location.origin}${location.pathname}?ref=${encodeURIComponent(davetKodu)}#/hesap` : '';

    const kopyaBtn = el('button', {
      type: 'button',
      sinif: 'dugme',
      onclick: async () => {
        if (!davetBag) return;
        try {
          await navigator.clipboard.writeText(davetBag);
          kopyaBtn.textContent = m.kopyalandi;
        } catch {}
      },
    }, m.kopyala);

    const platformSelect = el(
      'select',
      { id: 'pPlatform' },
      el('option', { value: 'instagram' }, 'Instagram'),
      el('option', { value: 'x' }, 'X (Twitter)'),
      el('option', { value: 'linkedin' }, 'LinkedIn'),
      el('option', { value: 'tiktok' }, 'TikTok'),
      el('option', { value: 'youtube' }, 'YouTube'),
      el('option', { value: 'diger' }, dil === 'tr' ? 'Diğer' : 'Other'),
    );
    const urlInput = el('input', { id: 'pUrl', type: 'url', required: true, placeholder: 'instagram.com/p/...' });
    const paylasimForm = el(
      'form',
      {
        sinif: 'hesapPaylasimForm',
        onsubmit: async (/** @type {SubmitEvent} */ e) => {
          e.preventDefault();
          durum.hata = '';
          durum.mesaj = '';
          try {
            await paylasimEkle(
              /** @type {HTMLSelectElement} */ (platformSelect).value,
              /** @type {HTMLInputElement} */ (urlInput).value,
            );
            durum.mesaj = m.paylasimKaydedildi;
            paylasimlar = await paylasimlariOku();
            ciz();
          } catch (err) {
            durum.hata = hataMetni(err, dil);
            ciz();
          }
        },
      },
      el('label', { sinif: 'hesapAlan', for: 'pPlatform' }, el('span', { sinif: 'hesapEtiket' }, m.platform), platformSelect),
      el('label', { sinif: 'hesapAlan', for: 'pUrl' }, el('span', { sinif: 'hesapEtiket' }, m.paylasimUrl), urlInput),
      el('button', { type: 'submit', sinif: 'dugme birincil' }, m.paylasimGonder),
    );

    const kutular = el(
      'div',
      { sinif: 'sinavKarneKutular hesapOzetler' },
      el('div', { sinif: 'quizKutu' }, el('span', { sinif: 'quizKutuAd' }, m.puan), el('strong', {}, String(ozet.toplam_puan)), el('span', { sinif: 'soluk kucuk' }, m.duzey.replace('{n}', String(dz.duzey)))),
      el('div', { sinif: 'quizKutu' }, el('span', { sinif: 'quizKutuAd' }, m.seri), el('strong', {}, m.gun.replace('{n}', String(ozet.gunluk_seri)))),
      el('div', { sinif: 'quizKutu' }, el('span', { sinif: 'quizKutuAd' }, m.ders), el('strong', {}, String(ozet.tamamlanan_ders))),
      el('div', { sinif: 'quizKutu' }, el('span', { sinif: 'quizKutuAd' }, m.odulPuani), el('strong', {}, String(profil?.odul_puani ?? 0)), el('span', { sinif: 'soluk kucuk' }, `${m.ekSkor}: ${ekSayi}`)),
    );

    return el(
      'div',
      { sinif: 'hesapBolum' },
      kutular,
      el('div', { sinif: 'hesapEsitleSatir' },
        el('span', { sinif: 'soluk kucuk' }, `${m.esitlende} ${sonMetin}`),
        el('button', {
          type: 'button',
          sinif: 'dugme birincil',
          disabled: esitleniyor,
          onclick: async () => {
            esitleniyor = true;
            durum.hata = '';
            durum.mesaj = '';
            ciz();
            try {
              const res = await ilerlemeEsitle();
              durum.mesaj = t('hesap.esitlendi');
              if (res?.guncellendi) olay.onIlerlemeDegisti?.();
            } catch (err) {
              durum.hata = hataMetni(err, dil);
            } finally {
              esitleniyor = false;
              ciz();
            }
          },
        }, esitleniyor ? m.esitleniyor : m.simdiEsitle),
      ),
      davetBag
        ? el('div', { sinif: 'hesapAltKart' },
          el('h3', {}, m.davetBaslik),
          el('p', { sinif: 'soluk' }, m.davetAciklama),
          el('div', { sinif: 'hesapDavetSatir' }, el('code', {}, davetBag), kopyaBtn),
        )
        : null,
      el('div', { sinif: 'hesapAltKart' },
        el('h3', {}, m.paylasimBaslik),
        el('p', { sinif: 'soluk' }, m.paylasimAciklama),
        paylasimForm,
        paylasimlar.length
          ? el('div', { sinif: 'hesapPaylasimListe' },
            el('h4', {}, m.paylasimlarim),
            el('ul', {}, ...paylasimlar.map((p) => {
              const durumMetni = p.durum === 'onaylandi' ? m.durumOnaylandi : p.durum === 'reddedildi' ? m.durumReddedildi : m.durumBeklemede;
              return el('li', {}, el('strong', {}, String(p.platform).toUpperCase()), ' · ', el('span', {}, String(p.paylasim_url)), ' · ', el('span', { sinif: `hesapDurum ${p.durum}` }, durumMetni));
            })),
          )
          : null,
      ),
    );
  }

  function profilSekmesi() {
    const form = profilFormu(profil, true, false, async (veri) => {
      profil = await profilKaydet(veri);
      durum.mesaj = m.kaydedildi;
      ciz();
    }, m.kaydet, false);

    return el(
      'div',
      { sinif: 'hesapBolum' },
      form,
      el('div', { sinif: 'hesapAltKart hesapTehlike' },
        el('h3', {}, m.tehlikeBaslik),
        el('p', { sinif: 'soluk' }, m.tehlikeAciklama),
        el('div', { sinif: 'hesapEylem' },
          el('button', {
            type: 'button',
            sinif: 'dugme',
            onclick: async () => {
              if (!profil?.email) return;
              try { await sifreSifirla(profil.email); durum.mesaj = m.sifreMailGonderildi; } catch (err) { durum.hata = hataMetni(err, dil); }
              ciz();
            },
          }, m.sifreUnut),
          el('button', {
            type: 'button',
            sinif: 'dugme hesapSilDugme',
            onclick: async () => {
              if (!durum.silOnay) {
                durum.silOnay = true;
                ciz();
                return;
              }
              try {
                await hesabiKaliciSil();
                profil = null;
                durum.silOnay = false;
                durum.admin = false;
                durum.mesaj = m.hesapSilindi;
                olay.onOturumDegisti?.();
                ciz();
              } catch (err) {
                durum.hata = hataMetni(err, dil);
                durum.silOnay = false;
                ciz();
              }
            },
          }, durum.silOnay ? m.hesabiSilOnay : m.hesabiSil),
        ),
      ),
    );
  }

  function yoneticiSekmesi() {
    const q = durum.arama.trim().toLocaleLowerCase('tr');
    const suzulmus = uyeler.filter((u) => {
      if (!q) return true;
      return [u.ad_soyad, u.email, u.universite, u.bolum, u.sinif_unvan, u.telefon, u.instagram, u.twitter_x]
        .some((v) => String(v ?? '').toLocaleLowerCase('tr').includes(q));
    });
    const uniler = new Set(uyeler.map((u) => String(u.universite ?? '').trim()).filter(Boolean));
    const toplamPuan = uyeler.reduce((t, u) => t + (Number(u.toplam_puan) || 0), 0);
    const izinSayisi = uyeler.filter((u) => u.iletisim_izni).length;

    const araInput = el('input', {
      type: 'search',
      placeholder: m.yoneticiAra,
      value: durum.arama,
      oninput: (/** @type {InputEvent} */ e) => {
        durum.arama = /** @type {HTMLInputElement} */ (e.target).value;
        ciz();
        const odak = /** @type {HTMLInputElement | null} */ (kok.querySelector('input[type="search"]'));
        if (odak) { odak.focus(); odak.setSelectionRange(odak.value.length, odak.value.length); }
      },
    });

    const csvBtn = el('button', {
      type: 'button',
      sinif: 'dugme birincil',
      onclick: () => {
        const csv = csvOlustur(suzulmus, [
          'ad_soyad', 'email', 'universite', 'bolum', 'sinif_unvan',
          'telefon', 'instagram', 'twitter_x', 'linkedin',
          'davet_kodu', 'davet_eden_kod', 'iletisim_izni', 'kvkk_onay_tarihi',
          'toplam_puan', 'tamamlanan_ders', 'gunluk_seri', 'odul_puani', 'onayli_paylasim', 'created_at',
        ]);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
        const href = URL.createObjectURL(blob);
        const a = el('a', { href, download: `anatomia-turcica-uyeler-${new Date().toISOString().slice(0, 10)}.csv` });
        a.click();
        setTimeout(() => URL.revokeObjectURL(href), 1000);
      },
    }, m.csvIndir);

    const yenileBtn = el('button', {
      type: 'button',
      sinif: 'dugme',
      onclick: async (/** @type {MouseEvent} */ e) => {
        const btn = /** @type {HTMLButtonElement} */ (e.currentTarget);
        btn.disabled = true;
        durum.hata = '';
        try {
          uyeler = await yoneticiUyeleriOku();
          tumPaylasimlar = await yoneticiPaylasimlariOku();
        } catch (err) {
          durum.hata = hataMetni(err, dil);
        } finally {
          btn.disabled = false;
          ciz();
        }
      },
    }, m.yenile);

    const bekleyenPaylasimlar = tumPaylasimlar.filter((p) => p.durum === 'beklemede');

    return el(
      'div',
      { sinif: 'hesapBolum' },
      el('div', { sinif: 'sinavKarneKutular hesapOzetler' },
        el('div', { sinif: 'quizKutu' }, el('span', { sinif: 'quizKutuAd' }, m.yoneticiOzetUye), el('strong', {}, String(uyeler.length))),
        el('div', { sinif: 'quizKutu' }, el('span', { sinif: 'quizKutuAd' }, m.yoneticiOzetUni), el('strong', {}, String(uniler.size))),
        el('div', { sinif: 'quizKutu' }, el('span', { sinif: 'quizKutuAd' }, m.yoneticiOzetPuan), el('strong', {}, String(toplamPuan))),
        el('div', { sinif: 'quizKutu' }, el('span', { sinif: 'quizKutuAd' }, m.yoneticiOzetIzin), el('strong', {}, String(izinSayisi))),
      ),
      el('div', { sinif: 'yoneticiAraclar' }, araInput, yenileBtn, csvBtn),
      suzulmus.length
        ? el('div', { sinif: 'yoneticiTabloKabi' },
          el('table', { sinif: 'yoneticiTablo' },
            el('thead', {},
              el('tr', {},
                el('th', {}, m.adSoyad),
                el('th', {}, m.email),
                el('th', {}, m.universite),
                el('th', {}, `${m.bolum} / ${m.sinifUnvan}`),
                el('th', {}, m.telefon),
                el('th', {}, 'Sosyal Medya'),
                el('th', {}, 'Puan · Seri · Ders'),
                el('th', {}, m.odulPuani),
              ),
            ),
            el('tbody', {}, ...suzulmus.map((u) => {
              const sosyal = [u.instagram && `IG: ${u.instagram}`, u.twitter_x && `X: ${u.twitter_x}`, u.linkedin && `IN: ${u.linkedin}`].filter(Boolean).join(' · ') || '—';
              return el('tr', {},
                el('td', {}, String(u.ad_soyad ?? '')),
                el('td', {}, String(u.email ?? '')),
                el('td', {}, String(u.universite ?? '')),
                el('td', {}, `${u.bolum ?? ''} · ${u.sinif_unvan ?? ''}`),
                el('td', {}, u.telefon ? String(u.telefon) : '—'),
                el('td', {}, sosyal),
                el('td', {}, `${u.toplam_puan ?? 0} p · ${u.gunluk_seri ?? 0} g · ${u.tamamlanan_ders ?? 0} d`),
                el('td', {}, String(u.odul_puani ?? 0)),
              );
            })),
          ),
        )
        : el('p', { sinif: 'soluk' }, m.uyeYok),
      bekleyenPaylasimlar.length
        ? el('div', { sinif: 'hesapAltKart' },
          el('h3', {}, `${m.paylasimKuyrugu} (${bekleyenPaylasimlar.length})`),
          el('ul', { sinif: 'yoneticiPaylasimListe' }, ...bekleyenPaylasimlar.map((p) => {
            const uye = uyeler.find((u) => u.user_id === p.user_id);
            return el('li', {},
              el('div', {},
                el('strong', {}, uye ? `${uye.ad_soyad} (${uye.email})` : p.user_id),
                ' · ',
                el('span', {}, `${String(p.platform).toUpperCase()}: ${p.paylasim_url}`),
              ),
              el('div', { sinif: 'hesapEylem' },
                el('button', {
                  type: 'button',
                  sinif: 'dugme birincil',
                  onclick: async (/** @type {MouseEvent} */ e) => {
                    const btn = /** @type {HTMLButtonElement} */ (e.currentTarget);
                    btn.disabled = true;
                    durum.hata = '';
                    try {
                      await yoneticiPaylasimGuncelle(p.id, 'onaylandi', '+50 puan');
                      if (uye) await yoneticiOdulPuaniGuncelle(uye.user_id, (Number(uye.odul_puani) || 0) + 50);
                      uyeler = await yoneticiUyeleriOku();
                      tumPaylasimlar = await yoneticiPaylasimlariOku();
                    } catch (err) {
                      durum.hata = hataMetni(err, dil);
                    } finally {
                      btn.disabled = false;
                      ciz();
                    }
                  },
                }, m.onayla50),
                el('button', {
                  type: 'button',
                  sinif: 'dugme',
                  onclick: async (/** @type {MouseEvent} */ e) => {
                    const btn = /** @type {HTMLButtonElement} */ (e.currentTarget);
                    btn.disabled = true;
                    durum.hata = '';
                    try {
                      await yoneticiPaylasimGuncelle(p.id, 'reddedildi');
                      tumPaylasimlar = await yoneticiPaylasimlariOku();
                    } catch (err) {
                      durum.hata = hataMetni(err, dil);
                    } finally {
                      btn.disabled = false;
                      ciz();
                    }
                  },
                }, m.reddet),
              ),
            );
          })),
        )
        : null,
    );
  }

  function ciz() {
    const oturum = oturumOku();
    let icerik;
    if (yukleniyor) {
      icerik = el('p', { role: 'status', sinif: 'soluk' }, t('arac.yukleniyor'));
    } else if (!oturum) {
      icerik = misafirEkrani();
    } else if (!profil) {
      icerik = profilTamamlamaEkrani(oturum);
    } else {
      const sekmeler = el(
        'div',
        { sinif: 'hesapSekmeler', role: 'tablist' },
        el('button', { type: 'button', role: 'tab', 'aria-selected': String(durum.uyeSekme === 'gelisim'), onclick: () => { durum.uyeSekme = 'gelisim'; ciz(); } }, m.sekmeGelisim),
        el('button', { type: 'button', role: 'tab', 'aria-selected': String(durum.uyeSekme === 'profil'), onclick: () => { durum.uyeSekme = 'profil'; ciz(); } }, m.sekmeProfil),
        durum.admin
          ? el('button', { type: 'button', role: 'tab', 'aria-selected': String(durum.uyeSekme === 'yonetici'), onclick: () => { durum.uyeSekme = 'yonetici'; ciz(); } }, m.sekmeYonetici)
          : null,
      );
      const govde = durum.uyeSekme === 'yonetici' && durum.admin
        ? yoneticiSekmesi()
        : durum.uyeSekme === 'profil'
          ? profilSekmesi()
          : gelisimSekmesi();

      icerik = el(
        'div',
        { sinif: 'hesapKart' },
        el('div', { sinif: 'hesapUstBilgi' },
          el('div', {},
            el('strong', {}, profil.ad_soyad),
            el('p', { sinif: 'soluk kucuk' }, `${profil.universite} · ${profil.bolum} · ${profil.sinif_unvan}`),
          ),
          el('button', {
            type: 'button',
            sinif: 'dugme',
            onclick: async () => { await cikisYap(); await durumYenile(); olay.onOturumDegisti?.(); },
          }, m.cikisDugme),
        ),
        sekmeler,
        uyariKutusu(durum.hata, true),
        uyariKutusu(durum.mesaj, false),
        sifreYenilemeKutusu(),
        govde,
      );
    }

    doldur(
      kok,
      el('p', {}, el('a', { href: '#/', sinif: 'geriBag' }, `← ${t('kaynak.geri')}`)),
      el('h1', {}, m.baslik),
      el('p', { sinif: 'soluk' }, m.alt),
      icerik,
    );
  }

  async function durumYenile() {
    yukleniyor = true;
    ciz();
    try {
      const authSonuc = await oauthKodunuCoz();
      const oncekiSonuc = authSonuc ?? sonAuthSonucuAl(true);
      if (authSonuc) sonAuthSonucuAl(true);
      if (oncekiSonuc?.tur === 'hata') {
        durum.hata = hataMetni({ kod: oncekiSonuc.hataKodu, message: oncekiSonuc.hata }, dil);
        if (oncekiSonuc.hataKodu === 'otp_expired') durum.onayYenidenGoster = true;
      } else if (oncekiSonuc?.tur === 'recovery') {
        durum.sifreYenileme = true;
      } else if (oncekiSonuc?.tur === 'signup') {
        durum.mesaj = m.epostaOnaylandi;
      }

      const oturum = await gecerliOturumGetir();
      if (!oturum) {
        profil = null;
        paylasimlar = [];
        uyeler = [];
        tumPaylasimlar = [];
        durum.admin = false;
      } else {
        profil = await profilOku();
        if (profil) {
          const [esitSonuc, pList, adminMi] = await Promise.all([
            ilerlemeEsitle().catch(() => null),
            paylasimlariOku(),
            yoneticiMi(),
          ]);
          paylasimlar = pList;
          durum.admin = adminMi;
          if (adminMi) {
            [uyeler, tumPaylasimlar] = await Promise.all([yoneticiUyeleriOku(), yoneticiPaylasimlariOku()]);
          }
          olay.onOturumDegisti?.();
          if (esitSonuc?.guncellendi) olay.onIlerlemeDegisti?.();
        }
      }
    } catch (err) {
      durum.hata = hataMetni(err, dil);
    } finally {
      yukleniyor = false;
      ciz();
    }
  }

  void durumYenile();
  return kok;
}
