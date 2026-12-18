// @ts-check
// İsteğe bağlı Supabase üyelik, bulut ilerleme eşitleme, sosyal paylaşım ödül kaydı ve
// yönetici CSV dışa aktarımı modülü. Misafir kullanıcılar bu modülü hiç indirmez.
import { AYAR } from './ayar.js';
import { depoAnahtarlar, depoOku, depoSil, depoYaz } from './depo.js';
import { bosIlerleme, ilerlemeOku } from './quiz.js';
import { gunAnahtari, oyunOku, seriHesapla } from './yol.js';

export const OTURUM_ANAHTARI = 'bulut-oturum';
export const PKCE_ANAHTARI = 'bulut-pkce';
export const DAVET_ANAHTARI = 'davet-kodu';
export const BEKLEYEN_PROFIL_ANAHTARI = 'bulut-bekleyen-profil';
export const SON_ESITLEME_ANAHTARI = 'bulut-esitleme';

const DEPO_OYUN = 'oyun';
const DEPO_ILERLEME = 'quiz';

/**
 * @typedef {{
 *   access_token: string,
 *   refresh_token?: string,
 *   expires_at?: number,
 *   user?: { id?: string, email?: string, user_metadata?: Record<string, any>, app_metadata?: Record<string, any> }
 * }} BulutOturum
 *
 * @typedef {{
 *   user_id?: string,
 *   email: string,
 *   ad_soyad: string,
 *   universite: string,
 *   bolum: string,
 *   sinif_unvan: string,
 *   telefon?: string | null,
 *   instagram?: string | null,
 *   twitter_x?: string | null,
 *   linkedin?: string | null,
 *   davet_kodu?: string,
 *   davet_eden_kod?: string | null,
 *   kvkk_onay_tarihi?: string,
 *   iletisim_izni: boolean,
 *   odul_puani?: number,
 *   created_at?: string,
 *   updated_at?: string
 * }} ProfilKaydi
 */

/** @type {Promise<BulutOturum | null> | null} */
let yenilemeSozu = null;
/** @type {Promise<AuthSonucu | null> | null} */
let oauthSozu = null;
/** @type {AuthSonucu | null} */
let sonAuthSonucu = null;

/**
 * @typedef {{
 *   oturum: BulutOturum | null,
 *   tur: string,
 *   hata: string | null,
 *   hataKodu: string | null
 * }} AuthSonucu
 */

/** @param {Uint8Array} baytlar */
function base64Url(baytlar) {
  let ikili = '';
  for (let i = 0; i < baytlar.length; i++) ikili += String.fromCharCode(baytlar[i]);
  return btoa(ikili).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

/**
 * Google OAuth PKCE için code_verifier ve SHA-256 code_challenge üretir.
 * @returns {Promise<{ verifier: string, challenge: string }>}
 */
export async function pkceHazirla() {
  const rastgele = new Uint8Array(32);
  crypto.getRandomValues(rastgele);
  const verifier = base64Url(rastgele);
  const ozet = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const challenge = base64Url(new Uint8Array(ozet));
  return { verifier, challenge };
}

/**
 * URL üzerindeki ?ref= davet kodunu kaydeder (yalnız güvenli biçim).
 * @param {string} [arama]
 */
export function davetKoduYakala(arama = typeof location !== 'undefined' ? location.search : '') {
  try {
    const ref = new URLSearchParams(arama).get('ref')?.trim();
    if (ref && /^AT-[A-Z0-9]{4,12}$/i.test(ref)) depoYaz(DAVET_ANAHTARI, ref.toUpperCase());
  } catch {
    // URL okunamadı.
  }
}

/** @returns {BulutOturum | null} */
export function oturumOku() {
  const o = /** @type {any} */ (depoOku(OTURUM_ANAHTARI, null));
  if (!o || typeof o !== 'object' || typeof o.access_token !== 'string' || !o.access_token) return null;
  return o;
}

/** @param {any} ham @returns {BulutOturum | null} */
function oturumKaydet(ham) {
  if (!ham || typeof ham.access_token !== 'string') return null;
  const simdiSn = Math.floor(Date.now() / 1000);
  const expiresAt = typeof ham.expires_at === 'number'
    ? ham.expires_at
    : simdiSn + (Number(ham.expires_in) || 3600);
  /** @type {BulutOturum} */
  const oturum = {
    access_token: ham.access_token,
    refresh_token: typeof ham.refresh_token === 'string' ? ham.refresh_token : undefined,
    expires_at: expiresAt,
    user: ham.user && typeof ham.user === 'object' ? ham.user : undefined,
  };
  depoYaz(OTURUM_ANAHTARI, oturum);
  return oturum;
}

/**
 * Doğrulama, OAuth ve şifre sıfırlama dönüş adresini kurar; çift eğik çizgiyi
 * önler ve arayüz dili (?dil=en) bilgisini korur.
 * @returns {string | undefined}
 */
export function hesapDonusAdresi() {
  if (typeof location === 'undefined') return undefined;
  const yol = (location.pathname || '/').replace(/\/{2,}/g, '/');
  const arama = new URLSearchParams(location.search);
  const dil = arama.get('dil');
  const sorgu = dil === 'en' || dil === 'tr' ? `?dil=${encodeURIComponent(dil)}` : '';
  return `${location.origin}${yol}${sorgu}#/hesap`;
}

const AUTH_PARAM_ANAHTARLARI = ['code', 'state', 'error', 'error_code', 'error_description', 'type', 'token_hash'];

function temizHesapAdresi() {
  if (typeof location === 'undefined') return '#/hesap';
  const yol = (location.pathname || '/').replace(/\/{2,}/g, '/');
  const arama = new URLSearchParams(location.search);
  for (const k of AUTH_PARAM_ANAHTARLARI) arama.delete(k);
  const s = arama.toString();
  return `${yol}${s ? `?${s}` : ''}#/hesap`;
}

/** @param {string} [karma] */
function karmaParametreleri(karma = '') {
  const p = new URLSearchParams();
  if (!karma) return p;
  const temiz = karma.startsWith('#') ? karma.slice(1) : karma;
  for (const parca of temiz.split(/[?#]/)) {
    if (!parca.includes('=')) continue;
    for (const [k, v] of new URLSearchParams(parca)) p.set(k, v);
  }
  return p;
}

/**
 * URL arama veya karma kısmında Supabase Auth dönüş parametresi olup olmadığını bildirir.
 * @param {string} [arama]
 * @param {string} [karma]
 */
export function authGeriDonusuVarMi(
  arama = typeof location !== 'undefined' ? location.search : '',
  karma = typeof location !== 'undefined' ? location.hash : '',
) {
  const s = new URLSearchParams(arama);
  if (s.has('code') || s.has('error') || s.has('error_code')) return true;
  const h = karmaParametreleri(karma);
  return h.has('code') || h.has('access_token') || h.has('error') || h.has('error_code');
}

/**
 * Son işlenen OAuth / e-posta onay / şifre sıfırlama dönüş sonucunu döndürür.
 * @param {boolean} [temizle]
 * @returns {AuthSonucu | null}
 */
export function sonAuthSonucuAl(temizle = false) {
  const mevcut = sonAuthSonucu;
  if (temizle) sonAuthSonucu = null;
  return mevcut;
}

/** @param {string} yol */
function apiAdresi(yol) {
  return AYAR.supabaseAdresi.replace(/\/+$/, '') + yol;
}

const HATA_METINLERI = /** @type {const} */ ({
  email_not_confirmed: {
    tr: 'E-posta adresiniz henüz doğrulanmamış. Lütfen gelen kutunuzdaki (veya gereksiz/spam klasöründeki) doğrulama bağlantısına tıklayın; dilerseniz aşağıdan yeni bağlantı isteyebilirsiniz.',
    en: 'Your email address is not confirmed yet. Please click the verification link in your inbox (or spam folder), or request a new link below.',
  },
  invalid_credentials: {
    tr: 'E-posta veya şifre hatalı. Google ile üye olduysanız "Google ile devam et" düğmesini kullanabilirsiniz.',
    en: 'Invalid email or password. If you signed up with Google, please use "Continue with Google".',
  },
  user_already_exists: {
    tr: 'Bu e-posta adresi zaten kayıtlı. Giriş yapabilir veya şifrenizi sıfırlayabilirsiniz.',
    en: 'An account with this email already exists. Please sign in or reset your password.',
  },
  otp_expired: {
    tr: 'Doğrulama veya şifre sıfırlama bağlantısının süresi dolmuş (ya da e-posta güvenlik tarayıcısı tarafından önceden tüketilmiş). Aşağıdan yeni bir bağlantı isteyebilirsiniz.',
    en: 'This confirmation or reset link has expired (or was already consumed). Please request a new link below.',
  },
  over_email_send_rate_limit: {
    tr: 'Kısa süre içinde çok fazla e-posta istendi. Lütfen birkaç dakika bekleyip yeniden deneyin.',
    en: 'Too many email requests in a short time. Please wait a few minutes and try again.',
  },
  weak_password: {
    tr: 'Şifre güvenlik ölçütlerini karşılamıyor. En az 8 karakterli daha güçlü bir şifre belirleyin.',
    en: 'Password is too weak. Please choose a stronger password of at least 8 characters.',
  },
  same_password: {
    tr: 'Yeni şifreniz mevcut şifrenizle aynı olamaz.',
    en: 'New password must be different from your current password.',
  },
  bad_oauth_state: {
    tr: 'Google oturum doğrulaması zaman aşımına uğradı. Lütfen "Google ile devam et" düğmesine yeniden tıklayın.',
    en: 'Google sign-in state expired. Please click "Continue with Google" again.',
  },
  flow_state_expired: {
    tr: 'Oturum akışı zaman aşımına uğradı. Lütfen Google ile yeniden giriş yapın.',
    en: 'Sign-in flow expired. Please try signing in again.',
  },
  flow_state_not_found: {
    tr: 'Oturum akışı bulunamadı veya başka sekmede tamamlandı. Lütfen yeniden giriş yapın.',
    en: 'Sign-in flow not found or already completed in another tab. Please sign in again.',
  },
  pkce_missing: {
    tr: 'Google giriş doğrulama kodu bulunamadı (farklı tarayıcı/gizli sekme veya çifte yönlendirme olabilir). Lütfen "Google ile devam et" ile yeniden deneyin.',
    en: 'PKCE verification state is missing (possibly different browser context or stale callback). Please try "Continue with Google" again.',
  },
});

/**
 * Supabase Auth hatalarını anlaşılır Türkçe/İngilizce metne çevirir.
 * @param {unknown} err
 * @param {'tr' | 'en'} [dil]
 */
export function hataMetni(err, dil = 'tr') {
  const sec = dil === 'en' ? 'en' : 'tr';
  const raw = err instanceof Error ? err.message : (err && typeof err === 'object' && 'message' in err ? String(/** @type {any} */ (err).message) : String(err ?? ''));
  const kod = err && typeof err === 'object' ? String(/** @type {any} */ (err).kod || /** @type {any} */ (err).error_code || '') : '';
  const kucuk = `${kod} ${raw}`.toLowerCase();

  /** @type {keyof typeof HATA_METINLERI | null} */
  let eslesen = null;
  if (kod === 'email_not_confirmed' || kucuk.includes('email not confirmed')) eslesen = 'email_not_confirmed';
  else if (kod === 'invalid_credentials' || kucuk.includes('invalid login credentials')) eslesen = 'invalid_credentials';
  else if (kod === 'user_already_exists' || kucuk.includes('already registered') || kucuk.includes('user_already_exists')) eslesen = 'user_already_exists';
  else if (kod === 'otp_expired' || kucuk.includes('email link is invalid or has expired') || kucuk.includes('token has expired') || kucuk.includes('otp_expired')) eslesen = 'otp_expired';
  else if (kod === 'over_email_send_rate_limit' || kucuk.includes('rate limit')) eslesen = 'over_email_send_rate_limit';
  else if (kod === 'weak_password' || kucuk.includes('weak_password')) eslesen = 'weak_password';
  else if (kod === 'same_password' || kucuk.includes('different from the old password')) eslesen = 'same_password';
  else if (kod === 'bad_oauth_state' || kucuk.includes('bad_oauth_state')) eslesen = 'bad_oauth_state';
  else if (kod === 'flow_state_expired' || kucuk.includes('flow state') && kucuk.includes('expired')) eslesen = 'flow_state_expired';
  else if (kod === 'flow_state_not_found' || kucuk.includes('flow state not found')) eslesen = 'flow_state_not_found';
  else if (kod === 'pkce_missing' || kucuk.includes('pkce')) eslesen = 'pkce_missing';

  if (eslesen) return HATA_METINLERI[eslesen][sec];
  return raw || (sec === 'en' ? 'An unexpected error occurred.' : 'Beklenmeyen bir hata oluştu.');
}

/**
 * Supabase API çağrısı. Publishable anahtarı yalnız `apikey` başlığında gönderir;
 * `Authorization: Bearer ...` yalnız oturum jetonu varken eklenir.
 * @param {string} yol
 * @param {{ method?: string, token?: string | null, body?: unknown, headers?: Record<string, string> }} [secenek]
 */
async function istekAt(yol, secenek = {}) {
  const adres = apiAdresi(yol);
  /** @type {Record<string, string>} */
  const headers = {
    apikey: AYAR.supabaseAnahtari,
    ...(secenek.headers ?? {}),
  };
  if (secenek.body !== undefined) headers['Content-Type'] = 'application/json';
  if (secenek.token) headers.Authorization = `Bearer ${secenek.token}`;

  const yanit = await fetch(adres, {
    method: secenek.method ?? 'GET',
    headers,
    body: secenek.body !== undefined ? JSON.stringify(secenek.body) : undefined,
  });

  const metin = await yanit.text();
  /** @type {any} */
  let veri = null;
  if (metin) {
    try { veri = JSON.parse(metin); } catch { veri = metin; }
  }
  if (!yanit.ok) {
    const mesaj = (veri && typeof veri === 'object' && (veri.msg || veri.error_description || veri.message || veri.error))
      || `HTTP ${yanit.status}`;
    const err = /** @type {Error & { status?: number, veri?: any, kod?: string }} */ (new Error(String(mesaj)));
    err.status = yanit.status;
    err.veri = veri;
    err.kod = veri && typeof veri === 'object' ? String(veri.error_code || veri.code || veri.error || '') : '';
    throw err;
  }
  return veri;
}

/**
 * @param {BulutOturum} mevcut
 * @returns {Promise<BulutOturum | null>}
 */
async function oturumYenileIc(mevcut) {
  const guncel = oturumOku();
  if (!guncel) return null;
  const simdiSn = Math.floor(Date.now() / 1000);
  if (guncel.refresh_token && guncel.refresh_token !== mevcut.refresh_token && (!guncel.expires_at || guncel.expires_at - simdiSn > 60)) {
    return guncel;
  }
  if (!guncel.refresh_token) return guncel;

  try {
    const veri = await istekAt('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      body: { refresh_token: guncel.refresh_token },
    });
    return oturumKaydet(veri);
  } catch (err) {
    if (err && (/** @type {any} */ (err).status === 400 || /** @type {any} */ (err).status === 401)) {
      const simdiki = oturumOku();
      if (simdiki && simdiki.refresh_token && simdiki.refresh_token !== guncel.refresh_token) {
        return simdiki;
      }
      depoSil(OTURUM_ANAHTARI);
    }
    return null;
  }
}

/**
 * Geçerli oturumu döndürür; gerekirse tarayıcı sekmeleri arasında kilitli token yenilemesi yapar.
 * @param {boolean} [zorlaYenile]
 * @returns {Promise<BulutOturum | null>}
 */
export async function gecerliOturumGetir(zorlaYenile = false) {
  const mevcut = oturumOku();
  if (!mevcut) return null;
  const simdiSn = Math.floor(Date.now() / 1000);
  if (!zorlaYenile && (!mevcut.expires_at || mevcut.expires_at - simdiSn > 60)) return mevcut;
  if (!mevcut.refresh_token) return mevcut;

  if (!yenilemeSozu) {
    const calistir = async () => {
      const kilit = typeof navigator !== 'undefined' && navigator.locks && typeof navigator.locks.request === 'function'
        ? navigator.locks
        : null;
      if (kilit) {
        return kilit.request('at-bulut-refresh', async () => {
          const ic = oturumOku();
          if (!ic) return null;
          const sn = Math.floor(Date.now() / 1000);
          if (!zorlaYenile && (!ic.expires_at || ic.expires_at - sn > 60)) return ic;
          return oturumYenileIc(ic);
        });
      }
      return oturumYenileIc(mevcut);
    };
    yenilemeSozu = calistir().finally(() => { yenilemeSozu = null; });
  }
  return yenilemeSozu;
}

/**
 * Oturumlu API isteği yapar; sunucu 401 dönerse oturumu bir kez yenileyip yeniden dener.
 * @param {string} yol
 * @param {{ method?: string, body?: unknown, headers?: Record<string, string> }} [secenek]
 */
async function yetkiliIstekAt(yol, secenek = {}) {
  const oturum = await gecerliOturumGetir();
  if (!oturum?.access_token) throw new Error('Oturum yok');
  try {
    return await istekAt(yol, { ...secenek, token: oturum.access_token });
  } catch (err) {
    if (/** @type {any} */ (err)?.status === 401 && oturum.refresh_token) {
      const taze = await gecerliOturumGetir(true);
      if (taze?.access_token && taze.access_token !== oturum.access_token) {
        return istekAt(yol, { ...secenek, token: taze.access_token });
      }
    }
    throw err;
  }
}

/** @param {string} email @param {string} password */
export async function girisYap(email, password) {
  const veri = await istekAt('/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: { email: email.trim(), password },
  });
  return oturumKaydet(veri);
}

/**
 * Yeni e-posta + şifre üyeliği başlatır. Doğrulama gerekiyorsa oturum null dönebilir ve
 * profil bilgileri e-posta doğrulaması sonrası ilk girişte tamamlanmak üzere saklanır.
 * @param {ProfilKaydi & { sifre: string }} b
 */
export async function kayitOl(b) {
  const yonlendirme = hesapDonusAdresi();
  const profilTaslagi = {
    email: b.email.trim(),
    ad_soyad: b.ad_soyad.trim(),
    universite: b.universite.trim(),
    bolum: b.bolum.trim(),
    sinif_unvan: b.sinif_unvan.trim(),
    telefon: b.telefon?.trim() || null,
    instagram: b.instagram?.trim() || null,
    twitter_x: b.twitter_x?.trim() || null,
    linkedin: b.linkedin?.trim() || null,
    davet_eden_kod: b.davet_eden_kod?.trim().toUpperCase() || null,
    iletisim_izni: Boolean(b.iletisim_izni),
  };
  depoYaz(BEKLEYEN_PROFIL_ANAHTARI, profilTaslagi);

  const adres = yonlendirme
    ? `/auth/v1/signup?redirect_to=${encodeURIComponent(yonlendirme)}`
    : '/auth/v1/signup';

  const veri = await istekAt(adres, {
    method: 'POST',
    body: {
      email: profilTaslagi.email,
      password: b.sifre,
      data: {
        ad_soyad: profilTaslagi.ad_soyad,
        universite: profilTaslagi.universite,
        bolum: profilTaslagi.bolum,
        sinif_unvan: profilTaslagi.sinif_unvan,
        telefon: profilTaslagi.telefon,
        instagram: profilTaslagi.instagram,
        twitter_x: profilTaslagi.twitter_x,
        linkedin: profilTaslagi.linkedin,
        davet_eden_kod: profilTaslagi.davet_eden_kod,
        iletisim_izni: profilTaslagi.iletisim_izni,
        kvkk_onay: true,
      },
    },
  });

  const oturum = veri?.access_token ? oturumKaydet(veri) : oturumKaydet(veri?.session);
  if (oturum) {
    await profilKaydet({ ...profilTaslagi, user_id: oturum.user?.id });
    depoSil(BEKLEYEN_PROFIL_ANAHTARI);
    return { oturum, onayBekliyor: false };
  }
  return { oturum: null, onayBekliyor: true };
}

/**
 * Google OAuth PKCE akışını başlatır ve tarayıcıyı yönlendirir.
 */
export async function googleGirisBaslat() {
  const { verifier, challenge } = await pkceHazirla();
  const redirectTo = hesapDonusAdresi() ?? '#/hesap';
  depoYaz(PKCE_ANAHTARI, { verifier, tarih: Date.now() });
  const params = new URLSearchParams({
    provider: 'google',
    redirect_to: redirectTo,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  });
  location.assign(apiAdresi(`/auth/v1/authorize?${params.toString()}`));
}

/**
 * URL üzerindeki ?code= PKCE kodunu, #access_token= doğrulama/şifre sıfırlama
 * jetonunu veya auth hata parametrelerini tekil biçimde çözümler ve URL'yi temizler.
 * @returns {Promise<AuthSonucu | null>}
 */
export async function oauthKodunuCoz() {
  if (typeof location === 'undefined') return null;
  if (!authGeriDonusuVarMi(location.search, location.hash)) return null;
  if (oauthSozu) return oauthSozu;

  oauthSozu = (async () => {
    const arama = new URLSearchParams(location.search);
    const karma = karmaParametreleri(location.hash);
    const p = (/** @type {string} */ ad) => arama.get(ad) || karma.get(ad);
    const temizle = () => {
      if (typeof history !== 'undefined' && typeof history.replaceState === 'function') {
        history.replaceState(null, '', temizHesapAdresi());
      }
    };

    const hata = p('error');
    const hataKodu = p('error_code');
    const hataAciklama = p('error_description');
    if (hata || hataKodu) {
      temizle();
      sonAuthSonucu = {
        oturum: null,
        tur: 'hata',
        hataKodu: hataKodu || hata || 'auth_error',
        hata: hataAciklama || hata || 'Authentication error',
      };
      return sonAuthSonucu;
    }

    const code = p('code');
    if (code) {
      const pkce = /** @type {{ verifier?: string } | null} */ (depoOku(PKCE_ANAHTARI, null));
      if (!pkce?.verifier) {
        temizle();
        const mevcut = oturumOku();
        if (mevcut) {
          sonAuthSonucu = { oturum: mevcut, tur: 'pkce', hata: null, hataKodu: null };
        } else {
          sonAuthSonucu = {
            oturum: null,
            tur: 'hata',
            hataKodu: 'pkce_missing',
            hata: 'PKCE verifier missing',
          };
        }
        return sonAuthSonucu;
      }
      try {
        const veri = await istekAt('/auth/v1/token?grant_type=pkce', {
          method: 'POST',
          body: { auth_code: code, code_verifier: pkce.verifier },
        });
        const oturum = oturumKaydet(veri);
        sonAuthSonucu = { oturum, tur: 'pkce', hata: null, hataKodu: null };
      } catch (err) {
        const kod = /** @type {any} */ (err)?.kod || 'pkce_failed';
        sonAuthSonucu = {
          oturum: null,
          tur: 'hata',
          hataKodu: kod,
          hata: err instanceof Error ? err.message : String(err),
        };
      } finally {
        depoSil(PKCE_ANAHTARI);
        temizle();
      }
      return sonAuthSonucu;
    }

    const accessToken = karma.get('access_token');
    if (accessToken) {
      const tip = karma.get('type') || 'hash';
      try {
        const user = await istekAt('/auth/v1/user', { token: accessToken });
        const oturum = oturumKaydet({
          access_token: accessToken,
          refresh_token: karma.get('refresh_token') || undefined,
          expires_in: Number(karma.get('expires_in')) || 3600,
          expires_at: karma.get('expires_at') ? Number(karma.get('expires_at')) : undefined,
          user,
        });
        sonAuthSonucu = { oturum, tur: tip, hata: null, hataKodu: null };
      } catch (err) {
        sonAuthSonucu = {
          oturum: null,
          tur: 'hata',
          hataKodu: /** @type {any} */ (err)?.kod || 'token_invalid',
          hata: err instanceof Error ? err.message : String(err),
        };
      } finally {
        temizle();
      }
      return sonAuthSonucu;
    }

    return null;
  })().finally(() => { oauthSozu = null; });

  return oauthSozu;
}

/** @param {string} email */
export async function dogrulamaYenidenGonder(email) {
  const redirectTo = hesapDonusAdresi();
  const adres = redirectTo
    ? `/auth/v1/resend?redirect_to=${encodeURIComponent(redirectTo)}`
    : '/auth/v1/resend';
  await istekAt(adres, {
    method: 'POST',
    body: { type: 'signup', email: email.trim() },
  });
}

/** @param {string} email */
export async function sifreSifirla(email) {
  const redirectTo = hesapDonusAdresi();
  const adres = redirectTo
    ? `/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`
    : '/auth/v1/recover';
  await istekAt(adres, {
    method: 'POST',
    body: { email: email.trim() },
  });
}

/** @param {string} yeniSifre */
export async function sifreGuncelle(yeniSifre) {
  const veri = await yetkiliIstekAt('/auth/v1/user', {
    method: 'PUT',
    body: { password: yeniSifre },
  });
  const mevcut = oturumOku();
  if (mevcut && veri && typeof veri === 'object' && veri.id) {
    oturumKaydet({ ...mevcut, user: veri });
  }
}

export async function cikisYap() {
  const oturum = oturumOku();
  depoSil(OTURUM_ANAHTARI);
  depoSil(SON_ESITLEME_ANAHTARI);
  if (oturum?.access_token) {
    try {
      await istekAt('/auth/v1/logout', { method: 'POST', token: oturum.access_token });
    } catch {
      // Yerel oturum zaten temizlendi.
    }
  }
}

/** @returns {Promise<ProfilKaydi | null>} */
export async function profilOku() {
  const oturum = await gecerliOturumGetir();
  if (!oturum?.user?.id) return null;
  const rows = await yetkiliIstekAt(`/rest/v1/profiles?user_id=eq.${encodeURIComponent(oturum.user.id)}&select=*`);
  if (Array.isArray(rows) && rows.length > 0) return rows[0];

  const bekleyen = /** @type {ProfilKaydi | null} */ (depoOku(BEKLEYEN_PROFIL_ANAHTARI, null));
  if (bekleyen && (!bekleyen.email || bekleyen.email.toLowerCase() === (oturum.user.email ?? '').toLowerCase())) {
    const kaydedilen = await profilKaydet({ ...bekleyen, email: oturum.user.email ?? bekleyen.email });
    depoSil(BEKLEYEN_PROFIL_ANAHTARI);
    return kaydedilen;
  }

  const meta = oturum.user.user_metadata;
  if (meta && typeof meta === 'object') {
    const adSoyad = String(meta.ad_soyad ?? '').trim();
    const universite = String(meta.universite ?? '').trim();
    const bolum = String(meta.bolum ?? '').trim();
    const sinifUnvan = String(meta.sinif_unvan ?? '').trim();
    if (adSoyad && universite && bolum && sinifUnvan) {
      return profilKaydet({
        email: oturum.user.email ?? String(meta.email ?? ''),
        ad_soyad: adSoyad,
        universite,
        bolum,
        sinif_unvan: sinifUnvan,
        telefon: typeof meta.telefon === 'string' ? meta.telefon : null,
        instagram: typeof meta.instagram === 'string' ? meta.instagram : null,
        twitter_x: typeof meta.twitter_x === 'string' ? meta.twitter_x : null,
        linkedin: typeof meta.linkedin === 'string' ? meta.linkedin : null,
        davet_eden_kod: typeof meta.davet_eden_kod === 'string' ? meta.davet_eden_kod : null,
        iletisim_izni: Boolean(meta.iletisim_izni),
      });
    }
  }
  return null;
}

/**
 * @param {ProfilKaydi} b
 * @returns {Promise<ProfilKaydi>}
 */
export async function profilKaydet(b) {
  const oturum = await gecerliOturumGetir();
  if (!oturum?.user?.id) throw new Error('Oturum yok');
  const satir = {
    user_id: oturum.user.id,
    email: oturum.user.email || b.email.trim(),
    ad_soyad: b.ad_soyad.trim(),
    universite: b.universite.trim(),
    bolum: b.bolum.trim(),
    sinif_unvan: b.sinif_unvan.trim(),
    telefon: b.telefon?.trim() || null,
    instagram: b.instagram?.trim() || null,
    twitter_x: b.twitter_x?.trim() || null,
    linkedin: b.linkedin?.trim() || null,
    davet_eden_kod: b.davet_eden_kod?.trim().toUpperCase() || null,
    iletisim_izni: Boolean(b.iletisim_izni),
  };
  const sonuc = await yetkiliIstekAt('/rest/v1/profiles?on_conflict=user_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
    body: satir,
  });
  return Array.isArray(sonuc) ? sonuc[0] : sonuc;
}

/** @returns {Promise<boolean>} */
export async function yoneticiMi() {
  const oturum = await gecerliOturumGetir();
  if (!oturum?.access_token) return false;
  if (oturum.user?.app_metadata?.role === 'admin') return true;
  try {
    const sonuc = await yetkiliIstekAt('/rest/v1/rpc/hesabim_yetkili_mi', {
      method: 'POST',
      body: {},
    });
    return sonuc === true;
  } catch {
    return false;
  }
}

/**
 * Yerel ve bulut oyun/quiz/ek skor verilerini veri kaybı olmadan birleştirir.
 * @param {{ oyun?: unknown, ilerleme?: unknown, ek_skorlar?: Record<string, number> } | null | undefined} yerel
 * @param {{ oyun?: unknown, ilerleme?: unknown, ek_skorlar?: Record<string, number> } | null | undefined} bulut
 */
export function ilerlemeBirlestir(yerel, bulut) {
  const yOyun = oyunOku(yerel?.oyun);
  const bOyun = oyunOku(bulut?.oyun);
  const oyun = oyunOku(yerel?.oyun);

  oyun.toplam = Math.max(yOyun.toplam, bOyun.toplam);
  const gunler = new Set([...Object.keys(yOyun.gunler), ...Object.keys(bOyun.gunler)]);
  oyun.gunler = {};
  for (const g of gunler) {
    const yg = yOyun.gunler[g];
    const bg = bOyun.gunler[g];
    oyun.gunler[g] = {
      puan: Math.max(yg?.puan ?? 0, bg?.puan ?? 0),
      tamam: Boolean(yg?.tamam || bg?.tamam),
    };
  }
  const uniteler = new Set([...Object.keys(yOyun.uniteler), ...Object.keys(bOyun.uniteler)]);
  oyun.uniteler = {};
  for (const u of uniteler) {
    const yu = yOyun.uniteler[u];
    const bu = bOyun.uniteler[u];
    oyun.uniteler[u] = {
      enIyi: Math.max(yu?.enIyi ?? 0, bu?.enIyi ?? 0),
      gecti: Boolean(yu?.gecti || bu?.gecti),
    };
  }
  const dersler = new Set([...Object.keys(yOyun.dersler), ...Object.keys(bOyun.dersler)]);
  oyun.dersler = {};
  for (const d of dersler) {
    const yd = yOyun.dersler[d];
    const bd = bOyun.dersler[d];
    oyun.dersler[d] = {
      asama: Math.max(yd?.asama ?? 0, bd?.asama ?? 0),
      enIyi: [
        Math.max(yd?.enIyi?.[0] ?? 0, bd?.enIyi?.[0] ?? 0),
        Math.max(yd?.enIyi?.[1] ?? 0, bd?.enIyi?.[1] ?? 0),
        Math.max(yd?.enIyi?.[2] ?? 0, bd?.enIyi?.[2] ?? 0),
      ],
    };
  }
  if (!yOyun.gunluk && bOyun.gunluk) oyun.gunluk = bOyun.gunluk;
  else if (yOyun.gunluk && bOyun.gunluk) {
    if (bOyun.gunluk.gun > yOyun.gunluk.gun) oyun.gunluk = bOyun.gunluk;
    else if (bOyun.gunluk.gun === yOyun.gunluk.gun && bOyun.gunluk.puan > yOyun.gunluk.puan) oyun.gunluk = bOyun.gunluk;
  }

  const yIl = ilerlemeOku(yerel?.ilerleme);
  const bIl = ilerlemeOku(bulut?.ilerleme);
  const ilerleme = bosIlerleme();
  const turHaritasi = new Map();
  for (const t of [...yIl.turlar, ...bIl.turlar]) {
    turHaritasi.set(`${t.zaman}|${t.dil}|${t.dogru}|${t.toplam}`, t);
  }
  ilerleme.turlar = [...turHaritasi.values()]
    .sort((a, b) => a.zaman - b.zaman)
    .slice(-30);
  const yapilar = new Set([...Object.keys(yIl.yapilar), ...Object.keys(bIl.yapilar)]);
  for (const y of yapilar) {
    const a = yIl.yapilar[y];
    const b = bIl.yapilar[y];
    ilerleme.yapilar[y] = {
      dogru: Math.max(a?.dogru ?? 0, b?.dogru ?? 0),
      yanlis: Math.max(a?.yanlis ?? 0, b?.yanlis ?? 0),
      son: Math.max(a?.son ?? 0, b?.son ?? 0),
    };
  }

  /** @type {Record<string, number>} */
  const ek_skorlar = {};
  for (const kaynak of [yerel?.ek_skorlar ?? {}, bulut?.ek_skorlar ?? {}]) {
    for (const [k, v] of Object.entries(kaynak)) {
      if ((k.startsWith('levha:') || k.startsWith('goruntu:')) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        ek_skorlar[k] = Math.max(ek_skorlar[k] ?? 0, Math.floor(v));
      }
    }
  }

  return { oyun, ilerleme, ek_skorlar };
}

/**
 * Özet veritabanı sütunlarını hesaplar.
 * @param {import('./yol.js').Oyun} oyun
 * @param {Date} [tarih]
 */
export function ozetMetrikler(oyun, tarih = new Date()) {
  const tamamlanan_ders = Object.values(oyun.dersler).filter((d) => d.asama >= 1).length;
  const gunluk_seri = seriHesapla(oyun, gunAnahtari(tarih));
  return {
    toplam_puan: oyun.toplam,
    tamamlanan_ders,
    gunluk_seri,
  };
}

/** Yerel tarayıcıdaki ilerlemeyi okur. */
export function yerelIlerlemeyiTopla() {
  /** @type {Record<string, number>} */
  const ek_skorlar = {};
  for (const k of [...depoAnahtarlar('levha:'), ...depoAnahtarlar('goruntu:')]) {
    const v = Number(depoOku(k, 0)) || 0;
    if (v > 0) ek_skorlar[k] = Math.floor(v);
  }
  return {
    oyun: oyunOku(depoOku(DEPO_OYUN, null)),
    ilerleme: ilerlemeOku(depoOku(DEPO_ILERLEME, null)),
    ek_skorlar,
  };
}

/**
 * Yerel ilerlemeyle Supabase user_progress kaydını çift yönlü eşitler.
 * @returns {Promise<{ oyun: import('./yol.js').Oyun, ek_skorlar: Record<string, number>, guncellendi: boolean } | null>}
 */
export async function ilerlemeEsitle() {
  const oturum = await gecerliOturumGetir();
  if (!oturum?.user?.id) return null;

  const yerel = yerelIlerlemeyiTopla();
  const rows = await yetkiliIstekAt(`/rest/v1/user_progress?user_id=eq.${encodeURIComponent(oturum.user.id)}&select=*`);
  const bulut = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
  const birlesik = ilerlemeBirlestir(yerel, bulut);
  const guncellendi = JSON.stringify(birlesik.oyun) !== JSON.stringify(yerel.oyun)
    || JSON.stringify(birlesik.ilerleme) !== JSON.stringify(yerel.ilerleme)
    || JSON.stringify(birlesik.ek_skorlar) !== JSON.stringify(yerel.ek_skorlar);

  if (guncellendi) {
    depoYaz(DEPO_OYUN, birlesik.oyun);
    depoYaz(DEPO_ILERLEME, birlesik.ilerleme);
    for (const [k, v] of Object.entries(birlesik.ek_skorlar)) depoYaz(k, v);
  }

  const ozet = ozetMetrikler(birlesik.oyun);
  await yetkiliIstekAt('/rest/v1/user_progress?on_conflict=user_id', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: {
      user_id: oturum.user.id,
      oyun: birlesik.oyun,
      ilerleme: birlesik.ilerleme,
      ek_skorlar: birlesik.ek_skorlar,
      ...ozet,
    },
  });
  depoYaz(SON_ESITLEME_ANAHTARI, new Date().toISOString());
  return { oyun: birlesik.oyun, ek_skorlar: birlesik.ek_skorlar, guncellendi };
}

/** @param {string} platform @param {string} paylasim_url */
export async function paylasimEkle(platform, paylasim_url) {
  const oturum = await gecerliOturumGetir();
  if (!oturum?.user?.id) throw new Error('Oturum yok');
  const sonuc = await yetkiliIstekAt('/rest/v1/social_shares', {
    method: 'POST',
    headers: { Prefer: 'return=representation' },
    body: {
      user_id: oturum.user.id,
      platform,
      paylasim_url: paylasim_url.trim(),
    },
  });
  return Array.isArray(sonuc) ? sonuc[0] : sonuc;
}

/** @returns {Promise<any[]>} */
export async function paylasimlariOku() {
  const oturum = await gecerliOturumGetir();
  if (!oturum?.user?.id) return [];
  const rows = await yetkiliIstekAt(`/rest/v1/social_shares?user_id=eq.${encodeURIComponent(oturum.user.id)}&order=created_at.desc`);
  return Array.isArray(rows) ? rows : [];
}

/** Yönetici için tüm üye özetlerini okur. @returns {Promise<any[]>} */
export async function yoneticiUyeleriOku() {
  const oturum = await gecerliOturumGetir();
  if (!oturum?.access_token) return [];
  const rows = await yetkiliIstekAt('/rest/v1/admin_member_summary?order=created_at.desc');
  return Array.isArray(rows) ? rows : [];
}

/** Yönetici için tüm sosyal paylaşımları okur. @returns {Promise<any[]>} */
export async function yoneticiPaylasimlariOku() {
  const oturum = await gecerliOturumGetir();
  if (!oturum?.access_token) return [];
  const rows = await yetkiliIstekAt('/rest/v1/social_shares?order=created_at.desc&limit=200');
  return Array.isArray(rows) ? rows : [];
}

/**
 * Yönetici sosyal medya paylaşımını onaylar ya da reddeder.
 * @param {number} id
 * @param {'beklemede' | 'onaylandi' | 'reddedildi'} durum
 * @param {string} [odul_notu]
 */
export async function yoneticiPaylasimGuncelle(id, durum, odul_notu = '') {
  await yetkiliIstekAt(`/rest/v1/social_shares?id=eq.${Number(id)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: { durum, odul_notu: odul_notu.trim() || null },
  });
}

/**
 * Yönetici bir üyeye ödül puanı işler.
 * @param {string} userId
 * @param {number} odulPuani
 */
export async function yoneticiOdulPuaniGuncelle(userId, odulPuani) {
  await yetkiliIstekAt(`/rest/v1/profiles?user_id=eq.${encodeURIComponent(userId)}`, {
    method: 'PATCH',
    headers: { Prefer: 'return=minimal' },
    body: { odul_puani: Math.max(0, Math.floor(odulPuani)) },
  });
}

/** KVKK kapsamında kullanıcının hesabını ve tüm ilişkili verilerini Edge Function üzerinden siler. */
export async function hesabiKaliciSil() {
  await yetkiliIstekAt('/functions/v1/hesap-sil', {
    method: 'POST',
    body: {},
  });
  depoSil(OTURUM_ANAHTARI);
  depoSil(SON_ESITLEME_ANAHTARI);
  depoSil(BEKLEYEN_PROFIL_ANAHTARI);
}

/**
 * Formül enjeksiyonuna karşı korumalı UTF-8 BOM CSV metni üretir.
 * @param {Record<string, unknown>[]} satirlar
 * @param {string[]} [sutunSirasi]
 * @returns {string}
 */
export function csvOlustur(satirlar, sutunSirasi) {
  if (!satirlar.length && !sutunSirasi?.length) return '\uFEFF';
  const sutunlar = sutunSirasi ?? Object.keys(satirlar[0]);
  const hucre = (/** @type {unknown} */ v) => {
    let s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  return '\uFEFF' + [
    sutunlar.map(hucre).join(','),
    ...satirlar.map((s) => sutunlar.map((k) => hucre(s[k])).join(',')),
  ].join('\r\n');
}
