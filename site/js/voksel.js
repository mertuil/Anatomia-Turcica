// @ts-check
/**
 * Voksel (küp) görünümlerinin saf mantığı (7. faz). İki bölümdür:
 * - Modeldeki küp aracı: ağların yüzeyini dünya eksenlerine hizalı bir ızgaranın hücrelerine
 *   çevirir; her yapı kendi hücre kümesini alır, görünüm bu hücrelere küp çizer.
 * - Görüntülemenin voksel sekmesi: etiketli BT ve MR hacminin vokselleri; yapıların dış
 *   yüzleri, kesitin kapağı ve tıklanan voksel (dosyanın sonunda).
 * Bu dosya DOM ve WebGL kullanmaz; three.js'e bağlı değildir.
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

// ---------------------------------------------------------------------------------------------
// Görüntüleme hacminin vokselleri (görüntüleme ekranının voksel sekmesi)
// ---------------------------------------------------------------------------------------------
// Hacmin dizin uzayı goruntu.js'teki gibidir: x hastanın sağından soluna, y önden arkaya, z
// yukarıdan aşağıya artar; (x, y, z) vokseli [x, x+1) × [y, y+1) × [z, z+1) aralığını kaplar.
// Dünya (three.js) eksenleri: X hastanın soluna, Y yukarıya, Z öne. Dizin uzayı sol elli, dünya
// sağ ellidir; bu yüzden eşlemenin determinantı -1'dir, ama anatomi aynalanmaz.

/**
 * Dizin uzayındaki bir noktayı (merkez verilmezse bir yönü) dünyaya taşır.
 * @param {ArrayLike<number>} p
 * @param {ArrayLike<number>} aralik vokselin her eksendeki boyu (mm)
 * @param {ArrayLike<number>} [merkez] dünyada çıkarılacak kayma
 * @returns {[number, number, number]}
 */
export function diziniDunyaya(p, aralik, merkez) {
  const m = merkez ?? [0, 0, 0];
  return [p[0] * aralik[0] - m[0], -p[2] * aralik[2] - m[1], -p[1] * aralik[1] - m[2]];
}

/**
 * Dünyadaki bir noktayı (merkez verilmezse bir yönü) dizin uzayına taşır; diziniDunyaya'nın tersi.
 * @param {ArrayLike<number>} w
 * @param {ArrayLike<number>} aralik
 * @param {ArrayLike<number>} [merkez]
 * @returns {[number, number, number]}
 */
export function dunyadanDizine(w, aralik, merkez) {
  const m = merkez ?? [0, 0, 0];
  return [(w[0] + m[0]) / aralik[0], -(w[2] + m[2]) / aralik[1], -(w[1] + m[1]) / aralik[2]];
}

/**
 * Hacmin ortasının dünyadaki yeri: diziniDunyaya'ya merkez olarak verilince hacim kökene oturur.
 * @param {ArrayLike<number>} boyut
 * @param {ArrayLike<number>} aralik
 * @returns {[number, number, number]}
 */
export function hacimMerkezi(boyut, aralik) {
  return diziniDunyaya([boyut[0] / 2, boyut[1] / 2, boyut[2] / 2], aralik);
}

/** @param {number[]} a @param {number[]} b */
const fark = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** @param {number[]} a @param {number[]} b */
const capraz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** @param {number[]} a @param {number[]} b */
const ic = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/**
 * Yüzlerin köşeleri ve normalleri. Yüzün yönü dizin uzayındadır: yon = 2 × eksen + (eksi yöne
 * bakıyorsa 1): 0 +x, 1 -x, 2 +y, 3 -y, 4 +z, 5 -z. Her yön için dört köşe vokselin en küçük
 * köşesine göre verilir (0 ya da 1); dünyada dışarıdan bakınca saat yönünün tersine sıralıdır,
 * üçgenler (0, 1, 2) ve (0, 2, 3) olur. Normal, yüzün dünyadaki dış normalidir.
 * @returns {{ koseler: Float32Array, normaller: Float32Array }} koseler: 6 × 4 × 3; normaller: 6 × 3
 */
export function yuzKoseleri() {
  const koseler = new Float32Array(6 * 4 * 3);
  const normaller = new Float32Array(6 * 3);
  const bir = [1, 1, 1];
  for (let yon = 0; yon < 6; yon++) {
    const eksen = yon >> 1;
    const eksi = (yon & 1) === 1;
    const u = (eksen + 1) % 3;
    const v = (eksen + 2) % 3;
    let k = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => {
      const c = [0, 0, 0];
      c[eksen] = eksi ? 0 : 1;
      c[u] = a;
      c[v] = b;
      return c;
    });
    const d = [0, 0, 0];
    d[eksen] = eksi ? -1 : 1;
    const n = diziniDunyaya(d, bir);
    const w = k.map((c) => diziniDunyaya(c, bir));
    if (ic(capraz(fark(w[1], w[0]), fark(w[2], w[0])), n) < 0) k = [k[0], k[3], k[2], k[1]];
    k.forEach((c, i) => koseler.set(c, (yon * 4 + i) * 3));
    normaller.set(n, yon * 3);
  }
  return { koseler, normaller };
}

/**
 * Küçültme katsayıları: her eksende vokseli hedef boya en çok yaklaştıran tam sayı (en az 1).
 * @param {ArrayLike<number>} aralik
 * @param {number} hedef mm
 * @returns {[number, number, number]}
 */
export function kucultmeKatsayisi(aralik, hedef) {
  const k = (/** @type {number} */ a) => Math.max(1, Math.round(hedef / a));
  return [k(aralik[0]), k(aralik[1]), k(aralik[2])];
}

/**
 * Etiket hacmini her eksende katsayısı kadar küçültür. Her blokta en çok vokseli olan etiket
 * kalır; eşitlikte etiketli olan, iki etiket eşitse numarası küçük olan.
 * @param {Uint8Array} etiket
 * @param {ArrayLike<number>} boyut
 * @param {ArrayLike<number>} k
 * @returns {{ etiket: Uint8Array, boyut: [number, number, number] }}
 */
export function etiketKucult(etiket, boyut, k) {
  const [nx, ny, nz] = [boyut[0], boyut[1], boyut[2]];
  const [kx, ky, kz] = [k[0], k[1], k[2]];
  if (kx === 1 && ky === 1 && kz === 1) return { etiket, boyut: [nx, ny, nz] };
  const mx = Math.ceil(nx / kx);
  const my = Math.ceil(ny / ky);
  const mz = Math.ceil(nz / kz);
  const cikti = new Uint8Array(mx * my * mz);
  const sayac = new Uint16Array(256);
  const gorulen = new Uint8Array(kx * ky * kz);
  for (let z = 0; z < mz; z++) {
    for (let y = 0; y < my; y++) {
      for (let x = 0; x < mx; x++) {
        let n = 0;
        for (let dz = 0; dz < kz && z * kz + dz < nz; dz++) {
          for (let dy = 0; dy < ky && y * ky + dy < ny; dy++) {
            const taban = ((z * kz + dz) * ny + y * ky + dy) * nx;
            for (let dx = 0; dx < kx && x * kx + dx < nx; dx++) {
              const e = etiket[taban + x * kx + dx];
              if (sayac[e]++ === 0) gorulen[n++] = e;
            }
          }
        }
        let en = 0;
        let enSayi = -1;
        for (let i = 0; i < n; i++) {
          const e = gorulen[i];
          const s = sayac[e];
          sayac[e] = 0;
          const iyi = s > enSayi || (s === enSayi && e !== 0 && (en === 0 || e < en));
          if (iyi) {
            en = e;
            enSayi = s;
          }
        }
        cikti[(z * my + y) * mx + x] = en;
      }
    }
  }
  return { etiket: cikti, boyut: [mx, my, mz] };
}

/**
 * Yüzleri toplayan, gerektikçe büyüyen tampon. Yüz başına dört sayı: x, y, z, yon × 256 + etiket.
 * @typedef {{ veri: Uint16Array, sayi: number }} YuzTamponu
 */

/** @param {number} [kapasite] başlangıçtaki yüz sayısı @returns {YuzTamponu} */
export function yuzTamponu(kapasite = 1 << 16) {
  return { veri: new Uint16Array(Math.max(1, kapasite) * 4), sayi: 0 };
}

/** @param {YuzTamponu} t @param {number} x @param {number} y @param {number} z @param {number} w */
function yuzEkle(t, x, y, z, w) {
  if (t.sayi * 4 + 4 > t.veri.length) {
    const yeni = new Uint16Array(t.veri.length * 2);
    yeni.set(t.veri);
    t.veri = yeni;
  }
  const i = t.sayi * 4;
  t.veri[i] = x;
  t.veri[i + 1] = y;
  t.veri[i + 2] = z;
  t.veri[i + 3] = w;
  t.sayi++;
}

/**
 * Yapıların yüzleri: etiketli vokselin, komşusu aynı etiketi taşımayan her yanına bir yüz (hacmin
 * dışı boş sayılır). İki yapının değdiği yerde iki yüz olur, her yapının kendi yüzü; biri
 * gizlenince öbürünün yüzü görünür. Büyük hacim z dilimleriyle parça parça işlenebilir.
 * @param {Uint8Array} etiket
 * @param {ArrayLike<number>} boyut
 * @param {number} z0 ilk dilim
 * @param {number} z1 son dilimden sonraki
 * @param {YuzTamponu} t
 */
export function yuzleriTopla(etiket, boyut, z0, z1, t) {
  const nx = boyut[0];
  const ny = boyut[1];
  const nz = boyut[2];
  const dilim = nx * ny;
  for (let z = z0; z < z1; z++) {
    for (let y = 0; y < ny; y++) {
      const taban = z * dilim + y * nx;
      for (let x = 0; x < nx; x++) {
        const i = taban + x;
        const e = etiket[i];
        if (e === 0) continue;
        if (x === nx - 1 || etiket[i + 1] !== e) yuzEkle(t, x, y, z, e);
        if (x === 0 || etiket[i - 1] !== e) yuzEkle(t, x, y, z, 256 + e);
        if (y === ny - 1 || etiket[i + nx] !== e) yuzEkle(t, x, y, z, 512 + e);
        if (y === 0 || etiket[i - nx] !== e) yuzEkle(t, x, y, z, 768 + e);
        if (z === nz - 1 || etiket[i + dilim] !== e) yuzEkle(t, x, y, z, 1024 + e);
        if (z === 0 || etiket[i - dilim] !== e) yuzEkle(t, x, y, z, 1280 + e);
      }
    }
  }
}

/**
 * Bütün hacmin yüzleri (yuzleriTopla'nın tek seferde çağrısı).
 * @param {Uint8Array} etiket
 * @param {ArrayLike<number>} boyut
 * @returns {Uint16Array}
 */
export function yuzleriKur(etiket, boyut) {
  const t = yuzTamponu();
  yuzleriTopla(etiket, boyut, 0, boyut[2], t);
  return t.veri.slice(0, t.sayi * 4);
}

/**
 * Kesitin kapağı. Hacim `eksen` boyunca `c` diliminde kesilir: `yan` 1 ise dizini c ve büyük
 * olan vokseller kalır, -1 ise c ve küçük olanlar. Kalan yanın c dilimindeki etiketli voksele,
 * kesilen yana bakan bir yüz eklenir. Komşusu başka etiket taşıyorsa o yüz yapıların yüzleri
 * arasında zaten vardır; kesilen yanda komşu yoksa (hacmin kenarı) kapak gerekmez.
 * @param {Uint8Array} etiket
 * @param {ArrayLike<number>} boyut
 * @param {0 | 1 | 2} eksen
 * @param {number} c
 * @param {1 | -1} yan
 * @returns {Uint16Array}
 */
export function kapakYuzleri(etiket, boyut, eksen, c, yan) {
  const nx = boyut[0];
  const ny = boyut[1];
  const komsu = c - yan;
  if (c < 0 || c >= boyut[eksen] || komsu < 0 || komsu >= boyut[eksen]) return new Uint16Array(0);
  const adim = [1, nx, nx * ny][eksen];
  const yon = 2 * eksen + (yan > 0 ? 1 : 0);
  const u = eksen === 0 ? 1 : 0;
  const v = eksen === 2 ? 1 : 2;
  const t = yuzTamponu(1024);
  const p = [0, 0, 0];
  p[eksen] = c;
  for (let b = 0; b < boyut[v]; b++) {
    p[v] = b;
    for (let a = 0; a < boyut[u]; a++) {
      p[u] = a;
      const i = p[0] + p[1] * nx + p[2] * nx * ny;
      const e = etiket[i];
      if (e !== 0 && etiket[i - yan * adim] === e) yuzEkle(t, p[0], p[1], p[2], yon * 256 + e);
    }
  }
  return t.veri.slice(0, t.sayi * 4);
}

/**
 * Işının ilk çarptığı, çizilen etiketli voksel (Amanatides ve Woo'nun ızgara yürüyüşü). Işın
 * dizin uzayındadır; yönün birim olması gerekmez.
 * @param {Uint8Array} etiket
 * @param {ArrayLike<number>} boyut
 * @param {ArrayLike<number>} bas
 * @param {ArrayLike<number>} yon
 * @param {(e: number, x: number, y: number, z: number) => boolean} cizilir vokselin çizilip
 *   çizilmediği (yapı gizli mi, kesitin kesilen yanında mı)
 * @returns {{ etiket: number, voksel: [number, number, number] } | null}
 */
export function isinYuru(etiket, boyut, bas, yon, cizilir) {
  let t0 = 0;
  let t1 = Infinity;
  for (let a = 0; a < 3; a++) {
    if (yon[a] === 0) {
      if (bas[a] < 0 || bas[a] >= boyut[a]) return null;
      continue;
    }
    const ta = (0 - bas[a]) / yon[a];
    const tb = (boyut[a] - bas[a]) / yon[a];
    t0 = Math.max(t0, Math.min(ta, tb));
    t1 = Math.min(t1, Math.max(ta, tb));
  }
  if (t0 > t1) return null;
  const v = [0, 1, 2].map((a) => Math.min(boyut[a] - 1, Math.max(0, Math.floor(bas[a] + yon[a] * t0))));
  const adim = [0, 1, 2].map((a) => Math.sign(yon[a]));
  const tSonraki = [0, 1, 2].map((a) => (adim[a] === 0 ? Infinity : (v[a] + (adim[a] > 0 ? 1 : 0) - bas[a]) / yon[a]));
  const tAdim = [0, 1, 2].map((a) => (adim[a] === 0 ? Infinity : Math.abs(1 / yon[a])));
  const nx = boyut[0];
  const ny = boyut[1];
  for (let n = boyut[0] + boyut[1] + boyut[2] + 3; n > 0; n--) {
    const e = etiket[v[0] + v[1] * nx + v[2] * nx * ny];
    if (e !== 0 && cizilir(e, v[0], v[1], v[2])) return { etiket: e, voksel: [v[0], v[1], v[2]] };
    const a = tSonraki[0] < tSonraki[1] ? (tSonraki[0] < tSonraki[2] ? 0 : 2) : (tSonraki[1] < tSonraki[2] ? 1 : 2);
    if (tSonraki[a] > t1) return null;
    v[a] += adim[a];
    if (v[a] < 0 || v[a] >= boyut[a]) return null;
    tSonraki[a] += tAdim[a];
  }
  return null;
}

/**
 * Sınır kutularının birleşimi. Kutu [x0, y0, z0, x1, y1, z1] biçimindedir, uçlar dahil.
 * @param {Iterable<ArrayLike<number>>} kutular
 * @returns {[number, number, number, number, number, number] | null} kutu yoksa null
 */
export function kutulariBirlestir(kutular) {
  /** @type {[number, number, number, number, number, number] | null} */
  let k = null;
  for (const b of kutular) {
    if (!k) k = [b[0], b[1], b[2], b[3], b[4], b[5]];
    else {
      for (let i = 0; i < 3; i++) k[i] = Math.min(k[i], b[i]);
      for (let i = 3; i < 6; i++) k[i] = Math.max(k[i], b[i]);
    }
  }
  return k;
}

/**
 * Perspektif kameranın, verilen noktaların hepsini görebileceği en yakın uzaklık. Kamera hedefe
 * `yon` doğrultusundan bakar ve yukarısı +y'dir (three.js'teki lookAt gibi); `yon` +y'ye paralelse
 * ekranın sağı +x alınır.
 * @param {ArrayLike<number>[]} noktalar hedefe göre dünya konumları
 * @param {[number, number, number]} yon hedeften kameraya (birim olması gerekmez)
 * @param {number} tanYari dikey görüş açısının yarısının tanjantı
 * @param {number} enBoy görüntünün eni bölü boyu
 * @param {number} [pay] çerçevede kalacak boşluk çarpanı (1,06: her yanda yaklaşık yüzde 6)
 * @returns {number}
 */
export function cerceveUzakligi(noktalar, yon, tanYari, enBoy, pay = 1.06) {
  const nb = Math.hypot(yon[0], yon[1], yon[2]) || 1;
  const b = [yon[0] / nb, yon[1] / nb, yon[2] / nb];
  // Sağ = yukarı (+y) × geri; geri yukarıya paralelse sağ +x.
  let s = [b[2], 0, -b[0]];
  const ns = Math.hypot(s[0], s[2]);
  s = ns < 1e-9 ? [1, 0, 0] : [s[0] / ns, 0, s[2] / ns];
  // Kameranın yukarısı = geri × sağ.
  const u = [b[1] * s[2] - b[2] * s[1], b[2] * s[0] - b[0] * s[2], b[0] * s[1] - b[1] * s[0]];
  let uzak = 0;
  for (const p of noktalar) {
    const derin = p[0] * b[0] + p[1] * b[1] + p[2] * b[2];
    const x = Math.abs(p[0] * s[0] + p[1] * s[1] + p[2] * s[2]) * pay;
    const y = Math.abs(p[0] * u[0] + p[1] * u[1] + p[2] * u[2]) * pay;
    uzak = Math.max(uzak, derin + Math.max(x / (tanYari * enBoy), y / tanYari));
  }
  return uzak;
}
