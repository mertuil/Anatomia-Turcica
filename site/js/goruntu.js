// @ts-check
// Etiketli kesit görüntülerinin (BT, MR) saf mantığı (6. faz). Hacim z-y-x sırasıyla durur:
// x hastanın sağından soluna (ekranda hastanın sağı solda), y önden arkaya, z yukarıdan aşağıya
// (veri-hatti/goruntu-hazirla.py). DOM'a dokunmaz; sinama/goruntu.test.mjs sınar.

/**
 * @typedef {'aksiyel' | 'koronal' | 'sagital'} Duzlem
 * @typedef {{ tr: string, en: string }} IkiDil
 * @typedef {{ no: number, sinif: string, yapi: string, ekYapilar?: string[], taraf?: 'sag' | 'sol',
 *   kategori: string, renk: string, merkez: [number, number, number],
 *   kutu: [number, number, number, number, number, number], voksel: number, yaklasik?: boolean, otomatik?: boolean,
 *   sorulmaz?: boolean, yer?: string, kesim?: 'medialis' | 'lateralis' }} GoruntuEtiketi
 * @typedef {{ id: string, ad: IkiDil, klasor: string, bicim: string, bayt: number }} EkGoruntu
 * @typedef {{ ad: string, tur: string, bolge: string, baslik: { tr: string, en: string }, inceleme?: string,
 *   boyut: [number, number, number], aralik: [number, number, number], olcekBilinmiyor?: true, quizDuzlemleri?: Duzlem[], pencere?: string, kodlama: [number, number][],
 *   dosyalar: { blok: number, bloklar: { dosya: string, bayt: number }[] },
 *   kaynak: { ad: IkiDil, yazar: IkiDil, adres: string, lisans: string, lisansAyrinti?: IkiDil, degisiklik?: IkiDil, not?: IkiDil },
 *   foto?: { klasor: string, bicim: string, bayt: number },
 *   ekGoruntuler?: EkGoruntu[],
 *   pencereler?: string[], etiketler: GoruntuEtiketi[] }} GoruntuSeti
 * @typedef {{ surum: number, setler: GoruntuSeti[], ekSetler?: string[] }} GoruntuDosyasi
 * @typedef {{ ad: string, merkez: number, genislik: number }} Pencere
 */

/** @type {readonly Duzlem[]} */
export const DUZLEMLER = Object.freeze(['aksiyel', 'koronal', 'sagital']);

/** BT pencereleri (HU): merkez ve genişlik; EasyAnat'taki sırayla önce yumuşak doku. */
export const BT_PENCERELERI = Object.freeze(/** @type {Pencere[]} */ ([
  { ad: 'yumusak', merkez: 40, genislik: 400 },
  { ad: 'kemik', merkez: 400, genislik: 1800 },
  { ad: 'akciger', merkez: -600, genislik: 1500 },
]));

/** MR pencereleri: kod 0-255 birimsiz sinyaldir (kodlama tablosu kodu kendisine eşler). */
export const MR_PENCERELERI = Object.freeze(/** @type {Pencere[]} */ ([
  { ad: 'tamAralik', merkez: 127.5, genislik: 255 },
  { ad: 'parlak', merkez: 90, genislik: 180 },
  { ad: 'yuksekKontrast', merkez: 120, genislik: 140 },
]));

/**
 * Kesit kalın olduğu için görüntüsü bulanık çıkmayan düzlemler: düzlemin iki eksenindeki voksel
 * aralıklarının oranı en çok 2. Kalın kesitli MR'da (ör. yalnız sagital çekim) yalnız çekim düzlemi kalır.
 * @param {{ aralik: [number, number, number] }} set
 * @returns {Duzlem[]}
 */
export function uygunDuzlemler(set) {
  const [ax, ay, az] = set.aralik;
  const eksen = { aksiyel: [ax, ay], koronal: [ax, az], sagital: [ay, az] };
  const uygun = DUZLEMLER.filter((d) => Math.max(...eksen[d]) / Math.min(...eksen[d]) <= 2);
  return uygun.length ? uygun : [...DUZLEMLER];
}

/**
 * Setin türüne göre pencere seçenekleri.
 * @param {{ tur: string }} set
 * @returns {readonly Pencere[]}
 */
export function pencereleri(set) {
  return set.tur === 'MR' ? MR_PENCERELERI : BT_PENCERELERI;
}

/**
 * Setin ilk açılan penceresi: kayıtta `pencere` varsa o, yoksa türün ilk penceresi.
 * @param {{ tur: string, pencere?: string }} set
 * @returns {Pencere}
 */
export function varsayilanPencere(set) {
  const liste = pencereleri(set);
  return liste.find((p) => p.ad === set.pencere) ?? liste[0];
}

/**
 * Setin blokları: her blok dosyası z0..z1-1 aksiyel kesitlerini taşır (önce görüntü, sonra etiket).
 * @param {{ boyut: [number, number, number], dosyalar: { blok: number, bloklar: { dosya: string, bayt: number }[] } }} set
 * @returns {{ no: number, z0: number, z1: number, dosya: string, bayt: number }[]}
 */
export function bloklar(set) {
  const nz = set.boyut[2];
  const b = set.dosyalar.blok;
  return set.dosyalar.bloklar.map((d, no) => ({ no, z0: no * b, z1: Math.min(nz, (no + 1) * b), dosya: d.dosya, bayt: d.bayt }));
}

/**
 * İndirme sırası: önce ilk gösterilen kesitin bloğu, sonra ona yakın olanlar sırayla iki yana.
 * @param {number} sayi blok sayısı
 * @param {number} ilk önce inecek blok
 * @returns {number[]}
 */
export function blokSirasi(sayi, ilk) {
  const out = [ilk];
  for (let k = 1; out.length < sayi; k++) {
    if (ilk + k < sayi) out.push(ilk + k);
    if (ilk - k >= 0) out.push(ilk - k);
  }
  return out;
}

/**
 * Açılmış bir blok dosyasını hacimlere yerleştirir.
 * @param {Uint8Array} veri blok dosyasının açılmış içeriği
 * @param {{ boyut: [number, number, number] }} set
 * @param {{ z0: number, z1: number }} blok
 * @param {Uint8Array} kod bütün görüntü hacmi
 * @param {Uint8Array} etiket bütün etiket hacmi
 */
export function blokYerlestir(veri, set, blok, kod, etiket) {
  const [nx, ny] = set.boyut;
  const n = (blok.z1 - blok.z0) * nx * ny;
  if (veri.length !== 2 * n) throw new Error(`blok boyu ${veri.length}, beklenen ${2 * n}`);
  kod.set(veri.subarray(0, n), blok.z0 * nx * ny);
  etiket.set(veri.subarray(n), blok.z0 * nx * ny);
}

/**
 * Kodlama tablosundan 256 kodun HU değeri (parçalı doğrusal; kırılma noktaları arasında ara değer).
 * @param {[number, number][]} kodlama [kod, HU] kırılma noktaları, kod sırasıyla
 * @returns {Float32Array}
 */
export function huTablosu(kodlama) {
  const t = new Float32Array(256);
  for (let k = 0; k < 256; k++) {
    let i = 0;
    while (i < kodlama.length - 2 && k > kodlama[i + 1][0]) i++;
    const [k0, h0] = kodlama[i];
    const [k1, h1] = kodlama[i + 1];
    t[k] = k <= k0 ? h0 : k >= k1 ? h1 : h0 + ((k - k0) / (k1 - k0)) * (h1 - h0);
  }
  return t;
}

/**
 * Kod -> gri düzey tablosu (0-255) bir pencere için.
 * @param {Float32Array} hu huTablosu çıktısı
 * @param {Pencere} p
 * @returns {Uint8Array}
 */
export function griTablosu(hu, p) {
  const g = new Uint8Array(256);
  const alt = p.merkez - p.genislik / 2;
  for (let k = 0; k < 256; k++) g[k] = Math.max(0, Math.min(255, Math.round(((hu[k] - alt) / p.genislik) * 255)));
  return g;
}

/**
 * Düzlemin görüntü boyutu ve dilim sayısı.
 * @param {[number, number, number]} boyut [nx, ny, nz]
 * @param {Duzlem} d
 * @returns {{ en: number, boy: number, dilim: number }}
 */
export function duzlemOlcusu([nx, ny, nz], d) {
  if (d === 'aksiyel') return { en: nx, boy: ny, dilim: nz };
  if (d === 'koronal') return { en: nx, boy: nz, dilim: ny };
  return { en: ny, boy: nz, dilim: nx };
}

/**
 * Görüntüdeki (u, v) pikselinin hacimdeki dizini. Aksiyel: u=x, v=y; koronal: u=x, v=z;
 * sagital: u=y (ön solda), v=z.
 * @param {[number, number, number]} boyut
 * @param {Duzlem} d
 * @param {number} dilim
 * @param {number} u
 * @param {number} v
 */
export function voksel([nx, ny], d, dilim, u, v) {
  if (d === 'aksiyel') return dilim * nx * ny + v * nx + u;
  if (d === 'koronal') return v * nx * ny + dilim * nx + u;
  return v * nx * ny + u * nx + dilim;
}

/**
 * Bir dilimi hacimden çıkarır (kod ya da etiket).
 * @param {Uint8Array} hacim
 * @param {[number, number, number]} boyut
 * @param {Duzlem} d
 * @param {number} dilim
 * @returns {Uint8Array} en*boy, satır satır
 */
export function dilimAl(hacim, boyut, d, dilim) {
  const [nx, ny] = boyut;
  const { en, boy } = duzlemOlcusu(boyut, d);
  const out = new Uint8Array(en * boy);
  if (d === 'aksiyel') {
    out.set(hacim.subarray(dilim * nx * ny, (dilim + 1) * nx * ny));
    return out;
  }
  for (let v = 0; v < boy; v++) {
    for (let u = 0; u < en; u++) {
      out[v * en + u] = hacim[d === 'koronal' ? v * nx * ny + dilim * nx + u : v * nx * ny + u * nx + dilim];
    }
  }
  return out;
}

/**
 * Etiketin bir düzlemde merkezinden geçen dilim.
 * @param {GoruntuEtiketi} e
 * @param {Duzlem} d
 */
export function merkezDilimi(e, d) {
  const [x, y, z] = e.merkez;
  return d === 'aksiyel' ? z : d === 'koronal' ? y : x;
}

/**
 * Dilimdeki etiketlerin piksel sayıları, çoktan aza.
 * @param {Uint8Array} etiketDilimi
 * @returns {{ no: number, piksel: number }[]}
 */
export function dilimEtiketleri(etiketDilimi) {
  const sayim = new Uint32Array(256);
  for (let i = 0; i < etiketDilimi.length; i++) sayim[etiketDilimi[i]]++;
  const out = [];
  for (let no = 1; no < 256; no++) if (sayim[no]) out.push({ no, piksel: sayim[no] });
  return out.sort((a, b) => b.piksel - a.piksel);
}

/**
 * "#rrggbb" -> [r, g, b]
 * @param {string} renk
 * @returns {[number, number, number]}
 */
export function rgb(renk) {
  const n = Number.parseInt(renk.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Seçili yapının rengi (renkler kapalıyken) ve üzerine gelinen yapının sınır rengi. */
export const SECIM_RENGI = Object.freeze(/** @type {[number, number, number]} */ ([255, 210, 63]));
export const UZERINDE_RENGI = Object.freeze(/** @type {[number, number, number]} */ ([255, 255, 255]));

/**
 * Dilimin RGBA görüntüsünü kurar: gri düzey, renkler açıksa üstüne yarı saydam etiket renkleri.
 * Renkler açıkken seçili varsa öbür etiketler soluk, seçilinin sınırı kendi rengiyle çizilir.
 * Renkler kapalıyken seçili yapı sarıya boyanır ve sınırı sarıyla çizilir (EasyAnat'taki gibi).
 * Üzerine gelinen yapının (seçili değilse) sınırı beyazla çizilir. Quizde (yalnizSinir) yalnız
 * seçilinin sınırı sarıyla çizilir.
 * @param {{ kod: Uint8Array, etiket: Uint8Array, en: number, boy: number, gri: Uint8Array,
 *   renkler: ([number, number, number] | null)[], saydamlik: number, secili: number | null,
 *   uzerinde?: number | null, yalnizSinir?: boolean }} g
 * @param {Uint8ClampedArray} cikti en*boy*4
 */
export function dilimBoya(g, cikti) {
  const { kod, etiket, en, boy, gri, renkler, saydamlik, secili } = g;
  const renkli = saydamlik > 0 && !g.yalnizSinir;
  const sariDolgu = !renkli && !g.yalnizSinir && secili !== null;
  for (let i = 0; i < en * boy; i++) {
    const deger = gri[kod[i]];
    let r = deger;
    let gg = deger;
    let b = deger;
    const no = etiket[i];
    const renk = renkli && no ? renkler[no] : sariDolgu && no === secili ? SECIM_RENGI : null;
    if (renk) {
      const a = sariDolgu ? 0.32 : secili === null ? saydamlik : no === secili ? Math.min(1, saydamlik + 0.2) : saydamlik * 0.25;
      r = deger * (1 - a) + renk[0] * a;
      gg = deger * (1 - a) + renk[1] * a;
      b = deger * (1 - a) + renk[2] * a;
    }
    const j = i * 4;
    cikti[j] = r;
    cikti[j + 1] = gg;
    cikti[j + 2] = b;
    cikti[j + 3] = 255;
  }
  /** @param {number} hedef @param {readonly number[]} renk */
  const sinirCiz = (hedef, renk) => {
    for (let v = 0; v < boy; v++) {
      for (let u = 0; u < en; u++) {
        const i = v * en + u;
        if (etiket[i] !== hedef) continue;
        const kenar = u === 0 || v === 0 || u === en - 1 || v === boy - 1 || etiket[i - 1] !== hedef || etiket[i + 1] !== hedef || etiket[i - en] !== hedef || etiket[i + en] !== hedef;
        if (!kenar) continue;
        const j = i * 4;
        cikti[j] = renk[0];
        cikti[j + 1] = renk[1];
        cikti[j + 2] = renk[2];
      }
    }
  };
  if (g.uzerinde && g.uzerinde !== secili && !g.yalnizSinir) sinirCiz(g.uzerinde, UZERINDE_RENGI);
  if (secili !== null) sinirCiz(secili, renkli ? (renkler[secili] ?? SECIM_RENGI) : SECIM_RENGI);
}

/**
 * Gerçek kesit setlerinde fotoğrafın üstüne binen etiket katmanı: dilimBoya'nın renkleri ve
 * sınırları, ama gri görüntü olmadan (etiketsiz pikseller saydam).
 * @param {{ etiket: Uint8Array, en: number, boy: number, renkler: ([number, number, number] | null)[],
 *   saydamlik: number, secili: number | null, uzerinde?: number | null, yalnizSinir?: boolean, cizgiler?: boolean }} g
 *   cizgiler: bütün etiketlerin sınırları kendi renkleriyle çizilir (EasyAnat'taki "Outlines" gibi; 342)
 * @param {Uint8ClampedArray} cikti en*boy*4 RGBA
 */
export function etiketBoya(g, cikti) {
  const { etiket, en, boy, renkler, saydamlik, secili } = g;
  const renkli = saydamlik > 0 && !g.yalnizSinir;
  const sariDolgu = !renkli && !g.yalnizSinir && secili !== null;
  cikti.fill(0);
  for (let i = 0; i < en * boy; i++) {
    const no = etiket[i];
    if (!no) continue;
    const renk = renkli ? renkler[no] : sariDolgu && no === secili ? SECIM_RENGI : null;
    if (!renk) continue;
    const a = sariDolgu ? 0.32 : secili === null ? saydamlik : no === secili ? Math.min(1, saydamlik + 0.2) : saydamlik * 0.25;
    const j = i * 4;
    cikti[j] = renk[0];
    cikti[j + 1] = renk[1];
    cikti[j + 2] = renk[2];
    cikti[j + 3] = Math.round(a * 255);
  }
  /** @param {number} hedef @param {readonly number[]} renk */
  const sinirCiz = (hedef, renk) => {
    for (let v = 0; v < boy; v++) {
      for (let u = 0; u < en; u++) {
        const i = v * en + u;
        if (etiket[i] !== hedef) continue;
        const kenar = u === 0 || v === 0 || u === en - 1 || v === boy - 1 || etiket[i - 1] !== hedef || etiket[i + 1] !== hedef || etiket[i - en] !== hedef || etiket[i + en] !== hedef;
        if (!kenar) continue;
        const j = i * 4;
        cikti[j] = renk[0];
        cikti[j + 1] = renk[1];
        cikti[j + 2] = renk[2];
        cikti[j + 3] = 255;
      }
    }
  };
  if (g.cizgiler) {
    for (let v = 0; v < boy; v++) {
      for (let u = 0; u < en; u++) {
        const i = v * en + u;
        const no = etiket[i];
        if (!no) continue;
        const kenar = u === 0 || v === 0 || u === en - 1 || v === boy - 1 || etiket[i - 1] !== no || etiket[i + 1] !== no || etiket[i - en] !== no || etiket[i + en] !== no;
        const renk = kenar ? renkler[no] : null;
        if (!renk) continue;
        const j = i * 4;
        cikti[j] = renk[0];
        cikti[j + 1] = renk[1];
        cikti[j + 2] = renk[2];
        cikti[j + 3] = secili === null || no === secili ? 255 : 140;
      }
    }
  }
  if (g.uzerinde && g.uzerinde !== secili && !g.yalnizSinir) sinirCiz(g.uzerinde, UZERINDE_RENGI);
  if (secili !== null) sinirCiz(secili, renkli ? (renkler[secili] ?? SECIM_RENGI) : SECIM_RENGI);
}

/**
 * Perde ya da üst üste kipinde kaydırıcının (0-100) görüntüye (BT, MR) verdiği ağırlık: perdede
 * çizginin solu görüntüdür (kaydırıcı sağa gittikçe görüntü artar), üst üstede kaydırıcının solu
 * "görüntü", sağı "kesit"tir.
 * @param {'harman' | 'perde'} kip
 * @param {number} oran
 */
export function goruntuAgirligi(kip, oran) {
  const x = Math.max(0, Math.min(100, oran)) / 100;
  return kip === 'perde' ? x : 1 - x;
}

/**
 * "Değiştir" düğmesi (boşluk tuşu): görüntü ile fotoğraf arasında tümden geçiş. Görüntü ağırlıkça
 * yarıdan azsa yalnız görüntü, değilse yalnız fotoğraf gösterilir; kaydırıcının yeni değeri döner.
 * @param {'harman' | 'perde'} kip
 * @param {number} oran
 */
export function tumdenGecis(kip, oran) {
  const yalnizGoruntu = goruntuAgirligi(kip, oran) < 0.5;
  if (kip === 'perde') return yalnizGoruntu ? 100 : 0;
  return yalnizGoruntu ? 0 : 100;
}

/**
 * Yapının bir düzlemde en geniş göründüğü dilim (etiketin kutusu içinde piksel sayarak).
 * @param {Uint8Array} etiketHacmi
 * @param {[number, number, number]} boyut
 * @param {Duzlem} d
 * @param {GoruntuEtiketi} e
 */
export function enGenisDilim(etiketHacmi, [nx, ny], d, e) {
  const [x0, y0, z0, x1, y1, z1] = e.kutu;
  let enIyi = merkezDilimi(e, d);
  let enCok = -1;
  const [a0, a1] = d === 'aksiyel' ? [z0, z1] : d === 'koronal' ? [y0, y1] : [x0, x1];
  for (let n = a0; n <= a1; n++) {
    let say = 0;
    for (let z = d === 'aksiyel' ? n : z0; z <= (d === 'aksiyel' ? n : z1); z++) {
      for (let y = d === 'koronal' ? n : y0; y <= (d === 'koronal' ? n : y1); y++) {
        const satir = z * nx * ny + y * nx;
        for (let x = d === 'sagital' ? n : x0; x <= (d === 'sagital' ? n : x1); x++) if (etiketHacmi[satir + x] === e.no) say++;
      }
    }
    if (say > enCok) {
      enCok = say;
      enIyi = n;
    }
  }
  return enIyi;
}

/**
 * Bir yapının (ve tarafının) görüntüleme setlerindeki etiketleri.
 * @param {GoruntuDosyasi} dosya
 * @param {string} yapi
 * @param {'sag' | 'sol' | null} [taraf]
 * @returns {{ set: GoruntuSeti, etiket: GoruntuEtiketi }[]}
 */
export function yapiEtiketleri(dosya, yapi, taraf = null) {
  const out = [];
  for (const set of dosya.setler) {
    for (const e of set.etiketler) {
      if (e.yapi !== yapi && !(e.ekYapilar ?? []).includes(yapi)) continue;
      if (taraf && e.taraf && e.taraf !== taraf) continue;
      out.push({ set, etiket: e });
    }
  }
  return out.sort((a, b) => b.etiket.voksel - a.etiket.voksel);
}

/**
 * Quizde soru olabilen etiket. Yaklaşık etiketler (yapıdan biraz farklı bir bölgeyi kapsayanlar)
 * ve 'sorulmaz' işaretli etiketler (tek tek omurlar ve kaburgalar) soru olmaz.
 * @param {GoruntuEtiketi} e
 */
export function sorulabilir(e) {
  return !e.yaklasik && !e.sorulmaz;
}

/**
 * Görüntüleme quizinin soruları: her soru bir etiket, sorulacağı düzlem ve dilim, dört seçenek.
 * Küçük etiketler (en az enAzPiksel'i dilimde görünmeyenler) ve sorulabilir olmayanlar sorulmaz.
 * Seçenekler aynı setin başka yapılarındandır; aynı yapının iki tarafı aynı soruda seçenek olmaz,
 * 'sorulmaz' işaretli etiketler seçenek de olmaz.
 * @param {GoruntuSeti} set
 * @param {{ sayi: number, rastgele: () => number, enAzPiksel?: number,
 *   etiketDilimi: (d: Duzlem, dilim: number) => Uint8Array }} s
 * @returns {{ etiket: GoruntuEtiketi, duzlem: Duzlem, dilim: number, secenekler: GoruntuEtiketi[] }[]}
 */
export function quizSorulari(set, s) {
  const enAz = s.enAzPiksel ?? 40;
  const anahtar = (/** @type {GoruntuEtiketi} */ e) => e.yapi;
  const adaylar = karistir(set.etiketler.filter((e) => e.voksel >= 300 && sorulabilir(e)), s.rastgele);
  const sorular = [];
  const sorulan = new Set();
  for (const e of adaylar) {
    if (sorular.length >= s.sayi) break;
    if (sorulan.has(anahtar(e))) continue;
    // bir set quiz düzlemlerini daraltabilir (bütün omurga MR'ında düzeyler yalnız sagitalde sayılır)
    const duzlemler = karistir(set.quizDuzlemleri ?? uygunDuzlemler(set), s.rastgele);
    let bulunan = null;
    for (const d of duzlemler) {
      const dilim = merkezDilimi(e, d);
      const piksel = s.etiketDilimi(d, dilim).reduce((t, x) => t + (x === e.no ? 1 : 0), 0);
      if (piksel >= enAz) {
        bulunan = { d, dilim };
        break;
      }
    }
    if (!bulunan) continue;
    const yanlislar = [];
    const kullanilan = new Set([anahtar(e)]);
    for (const o of karistir(set.etiketler.filter((x) => x.no !== e.no && !x.sorulmaz), s.rastgele)) {
      if (kullanilan.has(anahtar(o))) continue;
      kullanilan.add(anahtar(o));
      yanlislar.push(o);
      if (yanlislar.length === 3) break;
    }
    if (yanlislar.length < 3) continue;
    sorulan.add(anahtar(e));
    sorular.push({ etiket: e, duzlem: bulunan.d, dilim: bulunan.dilim, secenekler: karistir([e, ...yanlislar], s.rastgele) });
  }
  return sorular;
}

/**
 * @template T
 * @param {T[]} dizi
 * @param {() => number} rastgele
 * @returns {T[]}
 */
export function karistir(dizi, rastgele) {
  const a = [...dizi];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rastgele() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Tohumlu sözde rastgele sayı üreteci (mulberry32), sınamalar için.
 * @param {number} tohum
 */
export function tohumlu(tohum) {
  let t = tohum >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
