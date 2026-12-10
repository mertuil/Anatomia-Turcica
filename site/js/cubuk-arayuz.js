// @ts-check
// Sahne çubuğu (8. faz, ön yüz; belgeler/KARARLAR.md, 296 ve 300). Sistemler paneli açıkken sahnenin
// üstünde durur: solda sahnenin adı, ortada katman düğmeleri (açık sistemler ve sayılarıyla
// arterler, venler, sinirler, lenf), sağda gizleneni gösterme ve geri alma (gerekince), yapı ekleme
// (arama), karşılaştırma ve sahnedeki yapıların listesi. Dar ekranda ad yazılmaz, düğmeler yalnız
// simgedir ve katman düğmeleri yana kayar.
//
// Durumu ana modül tutar; çubuk olay bildirir ve ciz() ile yeniden çizilir.
import { doldur, el, simge } from './dom.js';

/**
 * @typedef {(anahtar: string, degiskenler?: Record<string, string | number>) => string} Ceviri
 * @typedef {{ id: string, ad: string, renk: string, sayi: number | null, acik: boolean, tikla: () => void }} KatmanCipi
 *   renk: renk noktasının sınıfı (css/ana.css, .nokta.s-*); sayi: katmandaki yapı sayısı (yalnız eklenecek
 *   katmanlarda yazılır)
 * @typedef {{
 *   sahne: string, cipler: KatmanCipi[], tumu: boolean, geri: boolean, karsi: boolean,
 *   liste: { acik: boolean, sayi: number }, hareket: { acik: boolean } | null
 * }} CubukDurumu
 *   tumu: gizlenmiş yapı var; geri: geri alınacak gizleme var; hareket: eklem hareketleri düğmesi
 *   (yalnız içeriği yayında ya da taslak görünümündeyken)
 */

/**
 * @param {{
 *   kap: HTMLElement, t: Ceviri,
 *   olay: { ekle: () => void, karsilastir: () => void, liste: () => void, tumu: () => void, geri: () => void, hareket: () => void }
 * }} g
 */
export function sahneCubuguKur(g) {
  const { kap, t } = g;
  kap.setAttribute('role', 'toolbar');
  kap.setAttribute('aria-label', t('cubuk.baslik'));

  /**
   * @param {string} id @param {Parameters<typeof simge>[0]} simgeAdi @param {string} ad
   * @param {() => void} tikla @param {Record<string, string | null>} [ek]
   * @param {string | null} [yazi] Düğmede adın yerine yazılan (sayı)
   */
  const dugme = (id, simgeAdi, ad, tikla, ek = {}, yazi = null) => el(
    'button',
    { type: 'button', sinif: 'cubukDugme', id, title: ad, 'aria-label': yazi === null ? null : ad, onclick: tikla, ...ek },
    simge(simgeAdi),
    el('span', { sinif: yazi === null ? 'etiket' : 'sayi' }, yazi ?? ad),
  );

  /** @param {CubukDurumu} d */
  function ciz(d) {
    const odak = document.activeElement instanceof HTMLElement && kap.contains(document.activeElement) ? document.activeElement.id : '';
    const kaydirma = kap.querySelector('.cubukCipler')?.scrollLeft ?? 0;
    const cipler = el(
      'div',
      { sinif: 'cubukCipler' },
      ...d.cipler.map((c) => el(
        'button',
        {
          type: 'button', sinif: `katmanCipi${c.acik ? ' acik' : ''}`, id: `cubuk-${c.id}`, 'aria-pressed': String(c.acik),
          title: t(c.acik ? 'cubuk.katmanKaldir' : 'cubuk.katmanEkle', { ad: c.ad }), onclick: c.tikla,
        },
        el('span', { sinif: `nokta s-${c.renk}`, 'aria-hidden': 'true' }),
        c.acik ? null : el('span', { sinif: 'arti', 'aria-hidden': 'true' }, '+'),
        el('span', {}, c.ad),
        c.sayi !== null && !c.acik ? el('span', { sinif: 'sayi' }, String(c.sayi)) : null,
      )),
    );
    doldur(
      kap,
      el('div', { sinif: 'cubukSahne' }, el('span', { sinif: 'cubukEtiket' }, t('cubuk.sahne')), el('strong', {}, d.sahne)),
      cipler,
      el(
        'div',
        { sinif: 'cubukEylem' },
        d.tumu ? dugme('cubukTumu', 'goster', t('arac.tumu'), g.olay.tumu) : null,
        d.geri ? dugme('cubukGeri', 'geri', t('arac.geriAl'), g.olay.geri) : null,
        d.hareket ? dugme('cubukHareket', 'hareket', t('arac.hareket'), g.olay.hareket, { 'aria-pressed': String(d.hareket.acik) }) : null,
        dugme('cubukEkle', 'ara', t('cubuk.ekle'), g.olay.ekle, { sinif: 'cubukDugme vurgulu', title: t('cubuk.ekleIpucu') }),
        dugme('cubukKarsi', 'karsilastir', t('arac.karsilastir'), g.olay.karsilastir, { 'aria-pressed': String(d.karsi) }),
        dugme('cubukListe', 'liste', t('cubuk.liste', { n: d.liste.sayi }), g.olay.liste, { 'aria-expanded': String(d.liste.acik), 'aria-controls': 'listePaneli' }, String(d.liste.sayi)),
      ),
    );
    const yeni = kap.querySelector('.cubukCipler');
    if (yeni) yeni.scrollLeft = kaydirma;
    if (odak) document.getElementById(odak)?.focus({ preventScroll: true });
  }

  return { ciz };
}
