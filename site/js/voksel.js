// @ts-check
/**
 * Voksel (küp) görünümünün saf mantığı (7. faz): ağların yüzeyini dünya eksenlerine hizalı bir
 * ızgaranın hücrelerine çevirir. Her yapı kendi hücre kümesini alır; görünüm bu hücrelere küp
 * çizer. Bu dosya DOM ve WebGL kullanmaz; three.js'e bağlı değildir.
 */

/** Bir eksendeki en çok hücre sayısı; hücre anahtarı bu tabana göre kurulur. */
export const EKSEN_SINIRI = 1024;

/**
 * @typedef {object} Izgara
 * @property {[number, number, number]} koken ızgaranın en küçük köşesi (dünya koordinatı)
 * @property {number} boyut hücrenin kenarı (dünya birimi)
 * @property {[number, number, number]} sayi her eksendeki hücre sayısı
 */

/**
 * Bir kutuyu (dünya koordinatı) en uzun ekseni `bolme` hücre olacak biçimde ızgaraya böler.
 * Kutu her yandan yarım hücre genişletilir ki yüzeydeki noktalar dışarıda kalmasın.
 * @param {[number, number, number]} enAz
 * @param {[number, number, number]} enCok
 * @param {number} bolme en uzun eksendeki hücre sayısı
 * @returns {Izgara}
 */
export function izgaraKur(enAz, enCok, bolme) {
  const uzun = Math.max(enCok[0] - enAz[0], enCok[1] - enAz[1], enCok[2] - enAz[2], 1e-9);
  const boyut = uzun / Math.max(1, Math.min(bolme, EKSEN_SINIRI - 2));
  const koken = /** @type {[number, number, number]} */ (enAz.map((v) => v - boyut / 2));
  const sayi = /** @type {[number, number, number]} */ (enAz.map((v, i) => Math.min(EKSEN_SINIRI, Math.ceil((enCok[i] - v) / boyut) + 2)));
  return { koken, boyut, sayi };
}

/**
 * Hücre anahtarı → [i, j, k].
 * @param {number} anahtar
 * @returns {[number, number, number]}
 */
export function hucreCoz(anahtar) {
  const i = anahtar % EKSEN_SINIRI;
  const j = Math.floor(anahtar / EKSEN_SINIRI) % EKSEN_SINIRI;
  const k = Math.floor(anahtar / (EKSEN_SINIRI * EKSEN_SINIRI));
  return [i, j, k];
}

/**
 * Hücrenin ortası (dünya koordinatı).
 * @param {Izgara} izgara
 * @param {number} anahtar
 * @returns {[number, number, number]}
 */
export function hucreOrtasi(izgara, anahtar) {
  const [i, j, k] = hucreCoz(anahtar);
  const { koken, boyut } = izgara;
  return [koken[0] + (i + 0.5) * boyut, koken[1] + (j + 0.5) * boyut, koken[2] + (k + 0.5) * boyut];
}

/**
 * Bir ağın yüzeyinin düştüğü hücreler. Üçgenler, örnekler arasındaki uzaklık hücre boyunun
 * yarısını geçmeyecek sıklıkta örneklenir; böylece yüzeyde delik kalmaz.
 * @param {ArrayLike<number>} konumlar yerel köşe koordinatları (x, y, z ardışık)
 * @param {ArrayLike<number> | null} dizin üçgen köşe dizini; yoksa köşeler sıralı üçlülerdir
 * @param {ArrayLike<number>} matris yerelden dünyaya 4x4 matris, sütun öncelikli (three.js
 *   `Matrix4.elements` düzeni)
 * @param {Izgara} izgara
 * @param {Map<number, number>} [kaynak] verilirse her hücreye, ona ilk düşen üçgenin ilk köşesinin
 *   sırası yazılır: hücrenin rengi o köşeden alınır (kemik ve eklem kıkırdağı ayrı renkte kalır)
 * @returns {Set<number>} dolu hücrelerin anahtarları
 */
export function yuzeyHucreleri(konumlar, dizin, matris, izgara, kaynak) {
  const m = matris;
  const koseSayisi = Math.floor(konumlar.length / 3);
  // Köşeleri bir kez dünyaya taşı.
  const d = new Float64Array(koseSayisi * 3);
  for (let v = 0; v < koseSayisi; v++) {
    const x = konumlar[v * 3];
    const y = konumlar[v * 3 + 1];
    const z = konumlar[v * 3 + 2];
    d[v * 3] = m[0] * x + m[4] * y + m[8] * z + m[12];
    d[v * 3 + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
    d[v * 3 + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
  }
  const { koken, boyut, sayi } = izgara;
  const adim = boyut / 2;
  const N = EKSEN_SINIRI;
  /** @type {Set<number>} */
  const hucreler = new Set();
  /** @param {number} x @param {number} y @param {number} z @param {number} kose */
  const ekle = (x, y, z, kose) => {
    const i = Math.floor((x - koken[0]) / boyut);
    const j = Math.floor((y - koken[1]) / boyut);
    const k = Math.floor((z - koken[2]) / boyut);
    if (i < 0 || j < 0 || k < 0 || i >= sayi[0] || j >= sayi[1] || k >= sayi[2]) return;
    const h = i + j * N + k * N * N;
    if (hucreler.has(h)) return;
    hucreler.add(h);
    kaynak?.set(h, kose);
  };
  const ucgenSayisi = dizin ? Math.floor(dizin.length / 3) : Math.floor(koseSayisi / 3);
  for (let t = 0; t < ucgenSayisi; t++) {
    const a = (dizin ? dizin[t * 3] : t * 3) * 3;
    const b = (dizin ? dizin[t * 3 + 1] : t * 3 + 1) * 3;
    const c = (dizin ? dizin[t * 3 + 2] : t * 3 + 2) * 3;
    const ax = d[a]; const ay = d[a + 1]; const az = d[a + 2];
    const bx = d[b]; const by = d[b + 1]; const bz = d[b + 2];
    const cx = d[c]; const cy = d[c + 1]; const cz = d[c + 2];
    const kenar = Math.max(
      Math.hypot(bx - ax, by - ay, bz - az),
      Math.hypot(cx - bx, cy - by, cz - bz),
      Math.hypot(ax - cx, ay - cy, az - cz),
    );
    const n = Math.max(1, Math.ceil(kenar / adim));
    for (let p = 0; p <= n; p++) {
      for (let q = 0; q <= n - p; q++) {
        const u = p / n;
        const v = q / n;
        const w = 1 - u - v;
        ekle(w * ax + u * bx + v * cx, w * ay + u * by + v * cy, w * az + u * bz + v * cz, a / 3);
      }
    }
  }
  return hucreler;
}

/**
 * Yalnız dışarıdan görülebilen hücreler: altı komşusundan en az biri boş olanlar. Kalın
 * yapılarda içteki hücreler çizilmez.
 * @param {Iterable<number>} hucreler
 * @param {{ has: (hucre: number) => boolean }} [doluluk] komşuluk için bakılacak bütün dolu hücreler
 *   (öbür yapılar dahil; Set ya da Map); verilmezse yapının kendi hücreleri
 * @returns {number[]}
 */
export function disHucreler(hucreler, doluluk = new Set(hucreler)) {
  const N = EKSEN_SINIRI;
  const komsu = [1, -1, N, -N, N * N, -N * N];
  /** @type {number[]} */
  const sonuc = [];
  for (const h of hucreler) {
    const [i, j, k] = hucreCoz(h);
    // Izgaranın kenarındaki hücre her zaman dıştadır.
    if (i === 0 || j === 0 || k === 0 || i === N - 1 || j === N - 1) {
      sonuc.push(h);
      continue;
    }
    if (komsu.some((o) => !doluluk.has(h + o))) sonuc.push(h);
  }
  return sonuc;
}
