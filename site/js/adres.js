// @ts-check
// Sayfa içi adresler. Sayfa alt klasörde de çalışsın diye gezinme yalnız adresin #
// bölümüyle yapılır; sunucu kuralına dayanılmaz. Saf mantık.
//   #/                                    gezinti
//   #/yapi/femur/sag                      yapının kartı (taraf isteğe bağlı)
//   #/karsilastir/femur.sag/tibia.sag     iki yapının karşılaştırması (ikincisi seçilmemiş olabilir)
//   #/sahne/sistem/kas                    sistem sahnesi
//   #/sahne/bolge/kol/kemik-kas/sag       bölge sahnesi (taraf yazılmamışsa iki taraf)
//   #/quiz, #/kaynaklar, #/hakkinda
//   #/goruntu, #/goruntu/bt-karin-pelvis, #/goruntu/bt-karin-pelvis/ren/sol, #/goruntu/bt-karin-pelvis/quiz,
//   #/goruntu/bt-karin-pelvis/voksel
//                                         görüntüleme ekranı (set, yapı ve taraf ya da quiz isteğe bağlı)
//   #/levha, #/levha/ust-ekstremite-kemikleri-on, #/levha/ust-ekstremite-kemikleri-on/bul
//                                         levha ekranı (levha ve kip isteğe bağlı: keşfet, gizli adlar, bul, adlandır)

/**
 * @typedef {'sag' | 'sol'} SeciliTaraf
 * @typedef {'kesfet' | 'gizli' | 'bul' | 'adlandir'} LevhaKipi
 * @typedef {{ id: string, taraf: SeciliTaraf | null }} AdresYapisi
 * @typedef {import('./sahneler.js').SahneKimligi} SahneKimligi
 * @typedef {{ kip: 'gezinti', yapi: AdresYapisi | null }
 *   | { kip: 'karsilastir', a: AdresYapisi, b: AdresYapisi | null }
 *   | { kip: 'sahne', sahne: SahneKimligi }
 *   | { kip: 'quiz' } | { kip: 'kaynaklar' } | { kip: 'hakkinda' } | { kip: 'hesap' }
 *   | { kip: 'goruntu', set: string | null, yapi: AdresYapisi | null, quiz: boolean, voksel?: boolean }
 *   | { kip: 'levha', levha: string | null, levhaKipi: LevhaKipi }} AdresDurumu
 */

/** @param {string | undefined} x @returns {x is SeciliTaraf} */
const tarafMi = (x) => x === 'sag' || x === 'sol';
/** Adreste yazılan levha kipleri (Keşfet yazılmaz). @param {string | undefined} x @returns {x is 'gizli' | 'bul' | 'adlandir'} */
const levhaKipiMi = (x) => x === 'gizli' || x === 'bul' || x === 'adlandir';

/** Sahne adresindeki kimlikler: küçük harf, rakam ve tire. Sahnenin varlığına ana modül bakar. */
const SAHNE_PARCASI = /^[a-z0-9-]+$/;

/**
 * "sistem/kas" ya da "bolge/kol/kemik-kas/sag" parçaları.
 * @param {string[]} p
 * @returns {SahneKimligi | null}
 */
function sahneCoz([tur, x, y, z]) {
  const gecerli = (/** @type {string | undefined} */ s) => s !== undefined && SAHNE_PARCASI.test(s);
  if (tur === 'sistem' && gecerli(x)) return { tur: 'sistem', sistem: /** @type {string} */ (x) };
  if (tur === 'bolge' && gecerli(x) && gecerli(y)) return { tur: 'bolge', bolge: /** @type {string} */ (x), cesit: /** @type {string} */ (y), taraf: tarafMi(z) ? z : null };
  return null;
}

/**
 * Sahnenin adresteki yazımını ("sistem/kas", "bolge/kol/kemik-kas/sag") çözer; quiz yolunun
 * üniteleri sahnelerini böyle yazar.
 * @param {string} metin
 * @returns {SahneKimligi | null}
 */
export function sahneMetniCoz(metin) {
  return sahneCoz(metin.split('/'));
}

/** @param {string} x */
function coz(x) {
  try {
    return decodeURIComponent(x);
  } catch {
    return '';
  }
}

/** "femur.sag" biçimindeki parça. @param {string | undefined} parca @returns {AdresYapisi | null} */
function parcaCoz(parca) {
  const [id, taraf] = (parca ?? '').split('.');
  return id ? { id, taraf: tarafMi(taraf) ? taraf : null } : null;
}

/** @param {AdresYapisi} y */
const parcaYaz = (y) => `${encodeURIComponent(y.id)}${y.taraf ? `.${y.taraf}` : ''}`;

/**
 * Adresin # bölümünü çözer. Tanınmayan adres gezintidir.
 * @param {string} hash Örnek: location.hash
 * @returns {AdresDurumu}
 */
export function adresCoz(hash) {
  const [bolum, ...parcalar] = hash.replace(/^#\/?/, '').split('/').map(coz);
  const [a, b] = parcalar;
  if (bolum === 'quiz') return { kip: 'quiz' };
  if (bolum === 'kaynaklar') return { kip: 'kaynaklar' };
  if (bolum === 'hakkinda') return { kip: 'hakkinda' };
  if (bolum === 'hesap') return { kip: 'hesap' };
  if (bolum === 'goruntu') {
    const set = a && SAHNE_PARCASI.test(a) ? a : null;
    const [, c, d] = parcalar;
    if (set && c === 'quiz') return { kip: 'goruntu', set, yapi: null, quiz: true };
    if (set && c === 'voksel') return { kip: 'goruntu', set, yapi: null, quiz: false, voksel: true };
    return { kip: 'goruntu', set, yapi: set && c ? { id: c, taraf: tarafMi(d) ? d : null } : null, quiz: false };
  }
  if (bolum === 'levha') {
    const levha = a && SAHNE_PARCASI.test(a) ? a : null;
    return { kip: 'levha', levha, levhaKipi: levha && levhaKipiMi(b) ? b : 'kesfet' };
  }
  if (bolum === 'yapi' && a) return { kip: 'gezinti', yapi: { id: a, taraf: tarafMi(b) ? b : null } };
  if (bolum === 'karsilastir') {
    const ilk = parcaCoz(a);
    if (ilk) return { kip: 'karsilastir', a: ilk, b: parcaCoz(b) };
  }
  if (bolum === 'sahne') {
    const sahne = sahneCoz(parcalar);
    if (sahne) return { kip: 'sahne', sahne };
  }
  return { kip: 'gezinti', yapi: null };
}

/**
 * Durumun adresteki karşılığı.
 * @param {AdresDurumu} d
 * @returns {string}
 */
export function adresKur(d) {
  if (d.kip === 'quiz') return '#/quiz';
  if (d.kip === 'kaynaklar') return '#/kaynaklar';
  if (d.kip === 'hakkinda') return '#/hakkinda';
  if (d.kip === 'hesap') return '#/hesap';
  if (d.kip === 'goruntu') {
    if (!d.set) return '#/goruntu';
    if (d.quiz) return `#/goruntu/${encodeURIComponent(d.set)}/quiz`;
    if (d.voksel) return `#/goruntu/${encodeURIComponent(d.set)}/voksel`;
    if (!d.yapi) return `#/goruntu/${encodeURIComponent(d.set)}`;
    return `#/goruntu/${encodeURIComponent(d.set)}/${encodeURIComponent(d.yapi.id)}${d.yapi.taraf ? `/${d.yapi.taraf}` : ''}`;
  }
  if (d.kip === 'levha') {
    if (!d.levha) return '#/levha';
    return `#/levha/${encodeURIComponent(d.levha)}${d.levhaKipi === 'kesfet' ? '' : `/${d.levhaKipi}`}`;
  }
  if (d.kip === 'karsilastir') return `#/karsilastir/${parcaYaz(d.a)}${d.b ? `/${parcaYaz(d.b)}` : ''}`;
  if (d.kip === 'sahne') {
    const s = d.sahne;
    if (s.tur === 'sistem') return `#/sahne/sistem/${encodeURIComponent(s.sistem)}`;
    return `#/sahne/bolge/${encodeURIComponent(s.bolge)}/${encodeURIComponent(s.cesit)}${s.taraf ? `/${s.taraf}` : ''}`;
  }
  return d.yapi ? `#/yapi/${encodeURIComponent(d.yapi.id)}${d.yapi.taraf ? `/${d.yapi.taraf}` : ''}` : '#/';
}
