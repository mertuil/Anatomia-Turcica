// @ts-check
// Çevrimdışı çalışma (9. faz): açılıştan sonra Service Worker kaydı, önbellek kuralları
// ve çevrimdışı/güncelleme bildirimleri. Dış sunucuya istek atmaz.

export const ONBELLEK_SURUMU = 'v1';
export const ONBELLEK_ONEKI = 'anatomia-turcica-';
export const CEKIRDEK_ONBELLEK = `${ONBELLEK_ONEKI}cekirdek-${ONBELLEK_SURUMU}`;
export const GORUNTU_ONBELLEK = `${ONBELLEK_ONEKI}goruntu-${ONBELLEK_SURUMU}`;

/**
 * Service Worker'ın güvenli ve desteklenen bağlamda olup olmadığını döndürür.
 * @param {{ protocol?: string, hostname?: string } | null | undefined} konum
 * @param {Record<string, unknown> | null | undefined} tarayici
 */
export function swDesteklenir(konum, tarayici) {
  if (!tarayici || !('serviceWorker' in tarayici) || !tarayici.serviceWorker) return false;
  if (!konum) return false;
  return konum.protocol === 'https:' || konum.hostname === 'localhost' || konum.hostname === '127.0.0.1';
}

/**
 * İsteği kapsam içi önbellek anahtarına çevirir; sorgu ve karmayı atar, kök dizini
 * index.html'e indirger. Kapsam veya köken dışındaysa null döner.
 * @param {string} adresMetni
 * @param {string} kapsamMetni
 * @returns {string | null}
 */
export function onbellekAnahtari(adresMetni, kapsamMetni) {
  let adres;
  let kapsam;
  try {
    kapsam = new URL(kapsamMetni);
    adres = new URL(adresMetni, kapsam);
  } catch {
    return null;
  }
  if (adres.origin !== kapsam.origin) return null;
  if (!adres.pathname.startsWith(kapsam.pathname)) return null;
  adres.search = '';
  adres.hash = '';
  if (adres.pathname === kapsam.pathname || adres.pathname.endsWith('/')) {
    return new URL('index.html', adres.href).href;
  }
  return adres.href;
}

/**
 * Kapsama göre göreli dosya yolu için önbellek stratejisini ve hedef önbelleği seçer.
 * @param {string} goreliYol
 * @param {boolean} gezinmeMi
 * @returns {{ strateji: 'ag-once' | 'onbellek-once', onbellek: string }}
 */
export function onbellekStratejisi(goreliYol, gezinmeMi) {
  if (gezinmeMi) return { strateji: 'ag-once', onbellek: CEKIRDEK_ONBELLEK };
  if (goreliYol.startsWith('goruntuleme/') && !goreliYol.endsWith('.json')) {
    return { strateji: 'onbellek-once', onbellek: GORUNTU_ONBELLEK };
  }
  if (
    goreliYol.startsWith('kitaplik/') ||
    goreliYol.startsWith('modeller/') ||
    goreliYol.startsWith('gorsel/')
  ) {
    return { strateji: 'onbellek-once', onbellek: CEKIRDEK_ONBELLEK };
  }
  return { strateji: 'ag-once', onbellek: CEKIRDEK_ONBELLEK };
}

/**
 * Artık geçerli olmayan Anatomia Turcica önbellek adlarını döndürür.
 * @param {readonly string[]} adlar
 */
export function eskiOnbellekler(adlar) {
  return adlar.filter(
    (ad) => ad.startsWith(ONBELLEK_ONEKI) && ad !== CEKIRDEK_ONBELLEK && ad !== GORUNTU_ONBELLEK,
  );
}

/**
 * Çevrimdışı/çevrimiçi durumunu izler ve ilk yükleme bittikten sonra ./sw.js kaydını yapar.
 * @param {{
 *   bildir: (metin: string | null, sure?: number) => void,
 *   t: (anahtar: string) => string,
 *   pencere?: { addEventListener?: Function },
 *   tarayici?: { onLine?: boolean, serviceWorker?: any },
 *   konum?: { protocol?: string, hostname?: string },
 * }} ayarlar
 * @returns {Promise<any | null>}
 */
export async function cevrimdisiKur({ bildir, t, pencere = window, tarayici = navigator, konum = location }) {
  if (pencere && typeof pencere.addEventListener === 'function') {
    pencere.addEventListener('offline', () => bildir(t('ag.cevrimdisi'), 5000));
    pencere.addEventListener('online', () => bildir(t('ag.cevrimici'), 3000));
  }
  if (tarayici && tarayici.onLine === false) {
    bildir(t('ag.cevrimdisi'), 5000);
  }
  if (!swDesteklenir(konum, /** @type {Record<string, unknown>} */ (/** @type {unknown} */ (tarayici)))) {
    return null;
  }
  try {
    const sw = /** @type {any} */ (tarayici).serviceWorker;
    const kayit = await sw.register('./sw.js', { scope: './' });
    if (kayit && typeof kayit.addEventListener === 'function') {
      kayit.addEventListener('updatefound', () => {
        const yeni = kayit.installing;
        if (!yeni || typeof yeni.addEventListener !== 'function') return;
        yeni.addEventListener('statechange', () => {
          if (yeni.state === 'installed' && sw.controller) {
            bildir(t('ag.guncelleme'), 6000);
          }
        });
      });
    }
    return kayit;
  } catch {
    return null;
  }
}
