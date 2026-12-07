// @ts-check
// Hata bildirme bağlantısı (37. karar). Sayfa kendisi hiçbir yere veri göndermez:
// bağlantı yalnız kullanıcı tıklayınca bildirim sayfasını yeni sekmede açar. Başlık ve
// gövde (yapı, sayfa adresi, sürüm) önceden doldurulur; kullanıcı göndermeden önce metni
// görür ve değiştirebilir. Adres ayar.js içindedir (AYAR.hataBildirimAdresi): bir sorun
// kaydı sayfası ya da bir e-posta adresi (mailto:). Bu modül saf mantıktır.

/**
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 * @typedef {{ kimlik: string, ad: string, taraf: 'sag' | 'sol' | null }} BildirilenYapi
 */

/**
 * Bildirim bağlantısının adresi. Adres boşsa null: bağlantı gösterilmez.
 * @param {{ adres: string, t: Ceviri, sayfa: string, surum: string, yapi?: BildirilenYapi | null }} g
 *   adres: bildirim sayfası; sayfa: kullanıcının baktığı sayfanın adresi; yapi: kartı açık yapı
 * @returns {string | null}
 */
export function hataAdresi({ adres, t, sayfa, surum, yapi = null }) {
  if (!adres) return null;
  const baslik = yapi ? t('hata.baslik', { ad: yapi.ad }) : t('hata.baslikGenel');
  const satirlar = [t('hata.soru'), '', '', '---'];
  if (yapi) {
    const ek = yapi.taraf ? `${yapi.kimlik}, ${t(`taraf.${yapi.taraf}`)}` : yapi.kimlik;
    satirlar.push(`${t('hata.yapi')}: ${yapi.ad} (${ek})`);
  }
  satirlar.push(`${t('hata.sayfa')}: ${sayfa}`, `${t('hata.surum')}: ${surum}`);
  // Boşluk + değil %20 olarak yazılır: e-posta programları + işaretini olduğu gibi gösterebilir.
  const baslikAnahtari = adres.startsWith('mailto:') ? 'subject' : 'title';
  const ayirac = adres.includes('?') ? '&' : '?';
  return `${adres}${ayirac}${baslikAnahtari}=${encodeURIComponent(baslik)}&body=${encodeURIComponent(satirlar.join('\n'))}`;
}

/**
 * Bağlantının açılış biçimi: sayfa adresi yeni sekmede açılır; e-posta adresi (mailto:) e-posta
 * programını açar, boş bir sekme bırakmasın diye yeni sekme istenmez.
 * @param {string} adres
 * @returns {{ target: string | null, rel: string | null }}
 */
export function hataBagHedefi(adres) {
  return adres.startsWith('mailto:') ? { target: null, rel: null } : { target: '_blank', rel: 'noopener noreferrer' };
}
