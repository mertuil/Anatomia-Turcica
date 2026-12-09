// @ts-check
/**
 * 2B levhaların saf mantığı (7. faz): yapıların kimlik renkleri, okunan kimlik görüntüsünden
 * yapı bölgeleri, etiketlerin levhanın iki yanına dizilişi ve levha quizinin soruları.
 * Çizim ve arayüz `levha-arayuz.js` içindedir; bu dosya DOM ve WebGL kullanmaz.
 */
import { karistir } from './goruntu.js';

/** Kimlik görüntüsünde arka plan. Yapıların levha içi kimlikleri 1'den başlar. */
export const ARKA = 0;

/** Bir levhada en çok bu kadar yapı olabilir (kimlik haritası 16 bittir). */
export const EN_COK_YAPI = 65535;

/**
 * Levha içi kimliğin kimlik geçişindeki rengi (0-255 bayt; kırmızı düşük bayttır).
 * @param {number} kimlik 1..EN_COK_YAPI
 * @returns {[number, number, number]}
 */
export function kimlikRengi(kimlik) {
  return [kimlik & 255, (kimlik >>> 8) & 255, 0];
}

/**
 * WebGL'den okunan RGBA baytlarını (satırlar alttan üste) üstten alta kimlik haritasına çevirir.
 * Saydam pikseller arka plandır.
 * @param {Uint8Array} rgba
 * @param {number} en
 * @param {number} boy
 * @returns {Uint16Array}
 */
export function kimlikHaritasi(rgba, en, boy) {
  const harita = new Uint16Array(en * boy);
  for (let y = 0; y < boy; y++) {
    const kaynak = (boy - 1 - y) * en * 4;
    const hedef = y * en;
    for (let x = 0; x < en; x++) {
      const i = kaynak + x * 4;
      harita[hedef + x] = rgba[i + 3] === 0 ? ARKA : rgba[i] | (rgba[i + 1] << 8);
    }
  }
  return harita;
}

/**
 * Her pikselin kendi yapı bölgesinin sınırına uzaklığı, 3-4 yaklaşımıyla (3 bir piksellik düz,
 * 4 köşegen adımdır). Arka plan 0'dır; görüntünün kenarı da sınır sayılır. Bölge içindeki bir
 * pikselden en yakın sınıra giden düz çizgi bölgenin içinde kaldığı için iki geçiş yeter.
 * @param {Uint16Array} harita
 * @param {number} en
 * @param {number} boy
 * @returns {Uint16Array}
 */
export function sinirUzakligi(harita, en, boy) {
  const d = new Uint16Array(en * boy);
  const BUYUK = 0xffff;
  for (let y = 0; y < boy; y++) {
    for (let x = 0; x < en; x++) {
      const i = y * en + x;
      const k = harita[i];
      if (k === ARKA) continue;
      const sinir = x === 0 || y === 0 || x === en - 1 || y === boy - 1
        || harita[i - 1] !== k || harita[i + 1] !== k || harita[i - en] !== k || harita[i + en] !== k;
      d[i] = sinir ? 3 : BUYUK;
    }
  }
  for (let y = 1; y < boy - 1; y++) {
    for (let x = 1; x < en - 1; x++) {
      const i = y * en + x;
      if (d[i] <= 3) continue;
      const k = harita[i];
      let m = d[i];
      if (harita[i - 1] === k && d[i - 1] + 3 < m) m = d[i - 1] + 3;
      if (harita[i - en - 1] === k && d[i - en - 1] + 4 < m) m = d[i - en - 1] + 4;
      if (harita[i - en] === k && d[i - en] + 3 < m) m = d[i - en] + 3;
      if (harita[i - en + 1] === k && d[i - en + 1] + 4 < m) m = d[i - en + 1] + 4;
      d[i] = m;
    }
  }
  for (let y = boy - 2; y >= 1; y--) {
    for (let x = en - 2; x >= 1; x--) {
      const i = y * en + x;
      if (d[i] <= 3) continue;
      const k = harita[i];
      let m = d[i];
      if (harita[i + 1] === k && d[i + 1] + 3 < m) m = d[i + 1] + 3;
      if (harita[i + en + 1] === k && d[i + en + 1] + 4 < m) m = d[i + en + 1] + 4;
      if (harita[i + en] === k && d[i + en] + 3 < m) m = d[i + en] + 3;
      if (harita[i + en - 1] === k && d[i + en - 1] + 4 < m) m = d[i + en - 1] + 4;
      d[i] = m;
    }
  }
  return d;
}

/**
 * @typedef {object} Bolge
 * @property {number} kimlik
 * @property {number} piksel bölgedeki piksel sayısı
 * @property {[number, number, number, number]} kutu [sol, üst, sağ, alt] (piksel)
 * @property {[number, number]} capa etiket çizgisinin ucu: bölgenin sınırdan en uzak pikseli
 * @property {number} derinlik çapanın sınıra uzaklığı (piksel)
 */

/**
 * Kimlik haritasındaki her yapının bölgesi. Bir yapı birkaç parça hâlinde görünüyorsa çapası en
 * derin parçasındadır.
 * @param {Uint16Array} harita
 * @param {Uint16Array} uzaklik sinirUzakligi sonucu
 * @param {number} en
 * @param {number} boy
 * @returns {Map<number, Bolge>}
 */
export function bolgeler(harita, uzaklik, en, boy) {
  /** @type {Map<number, Bolge>} */
  const sonuc = new Map();
  for (let y = 0; y < boy; y++) {
    for (let x = 0; x < en; x++) {
      const i = y * en + x;
      const k = harita[i];
      if (k === ARKA) continue;
      let b = sonuc.get(k);
      if (!b) {
        b = { kimlik: k, piksel: 0, kutu: [x, y, x, y], capa: [x, y], derinlik: 0 };
        sonuc.set(k, b);
      }
      b.piksel++;
      if (x < b.kutu[0]) b.kutu[0] = x;
      if (x > b.kutu[2]) b.kutu[2] = x;
      b.kutu[3] = y;
      const u = uzaklik[i] / 3;
      if (u > b.derinlik) {
        b.derinlik = u;
        b.capa = [x, y];
      }
    }
  }
  return sonuc;
}

/**
 * Bölgelerin sınır pikselleri: komşularından biri başka bir yapıya ya da arka plana ait olan,
 * arka plan dışı pikseller. Levhada yapıların çevresi bu piksellerle çizilir.
 * @param {Uint16Array} harita
 * @param {number} en
 * @param {number} boy
 * @returns {Uint8Array} 1 sınır, 0 değil
 */
export function sinirPikselleri(harita, en, boy) {
  const s = new Uint8Array(en * boy);
  for (let y = 0; y < boy; y++) {
    for (let x = 0; x < en; x++) {
      const i = y * en + x;
      const k = harita[i];
      if (k === ARKA) continue;
      if ((x > 0 && harita[i - 1] !== k) || (x < en - 1 && harita[i + 1] !== k)
        || (y > 0 && harita[i - en] !== k) || (y < boy - 1 && harita[i + en] !== k)) s[i] = 1;
    }
  }
  return s;
}

/**
 * Noktaların çevresine disk damgalar (kemik işareti levhası). İşaret bir noktadır; levhada
 * dokunulabilsin, vurgulansın ve sorulabilsin diye çevresindeki disk onun bölgesi olur. Disk
 * yalnız noktanın zeminindeki (üzerinde durduğu kemiğin) piksellere basılır; iki disk
 * çakışırsa piksel en yakın noktanın olur. Haritayı yerinde değiştirir.
 * @param {Uint16Array} harita
 * @param {number} en
 * @param {number} boy
 * @param {{ kimlik: number, x: number, y: number, zemin: Set<number> }[]} noktalar x, y: haritadaki
 *   yeri (piksel; pikselin ortası +0,5); zemin: diskin basılabileceği piksellerin kimlikleri
 * @param {number} yaricap piksel
 */
export function diskDamgala(harita, en, boy, noktalar, yaricap) {
  const ilk = harita.slice();
  const enYakin = new Float32Array(en * boy).fill(Infinity);
  const r2 = yaricap * yaricap;
  for (const n of noktalar) {
    const x0 = Math.max(0, Math.floor(n.x - yaricap));
    const x1 = Math.min(en - 1, Math.ceil(n.x + yaricap));
    const y0 = Math.max(0, Math.floor(n.y - yaricap));
    const y1 = Math.min(boy - 1, Math.ceil(n.y + yaricap));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - n.x;
        const dy = y + 0.5 - n.y;
        const d2 = dx * dx + dy * dy;
        const i = y * en + x;
        if (d2 > r2 || d2 >= enYakin[i] || !n.zemin.has(ilk[i])) continue;
        enYakin[i] = d2;
        harita[i] = n.kimlik;
      }
    }
  }
}

/**
 * Bir bölge levhada sorulacak ve etiketlenecek kadar görünüyor mu: yeterince büyük ve çapası
 * sınırdan yeterince içeride (parmakla dokunulabilir).
 * @param {Bolge} b
 * @param {{ enAzPiksel: number, enAzDerinlik: number }} esik
 */
export function gorunurBolge(b, esik) {
  return b.piksel >= esik.enAzPiksel && b.derinlik >= esik.enAzDerinlik;
}

/**
 * @typedef {object} EtiketYeri
 * @property {'sol' | 'sag'} yan
 * @property {number} y etiketin dikey ortası (piksel)
 */

/**
 * Etiketleri levhanın iki yanına dizer. Çapası ortanın solunda kalan
 * yapı sola, sağında kalan sağa yazılır; bir yan sığmazsa ortaya en yakın etiketler öbür yana
 * geçer. Her yanda etiketler çapalarının yüksekliğine göre sıralanır (çizgiler kesişmesin diye)
 * ve aralarında en az `aralik` kalır; ikisi de sığmazsa aralık daralır. Sütuna sığmayıp birkaç
 * satıra inen adın fazla yüksekliği `ek` ile verilir: komşularıyla arasına bunun yarısı kadar
 * daha pay kalır ve ortası üst ve alt sınırdan bunun yarısı kadar içeride durur.
 * @param {{ kimlik: number, capa: [number, number], ek?: number }[]} ogeler ek: etiketin tek
 *   satırdan fazla yüksekliği (piksel; yoksa 0)
 * @param {{ orta: number, ust: number, alt: number, aralik: number }} o ust ve alt: tek satırlık
 *   etiketlerin ortalarının inebileceği en üst ve en alt y; aralik: iki tek satırlık etiketin
 *   ortaları arasındaki en az uzaklık
 * @returns {Map<number, EtiketYeri>}
 */
export function etiketYerlesimi(ogeler, o) {
  const yukseklik = Math.max(0, o.alt - o.ust);
  /** @param {{ ek?: number }} e */
  const ek = (e) => e.ek ?? 0;
  /** Bir yanın etiketleri üst üste binmeden sığıyor mu. @param {typeof ogeler} liste */
  const sigar = (liste) => liste.length <= 1 || (liste.length - 1) * o.aralik + liste.reduce((t, e) => t + ek(e), 0) <= yukseklik;
  const sol = ogeler.filter((e) => e.capa[0] < o.orta);
  const sag = ogeler.filter((e) => e.capa[0] >= o.orta);
  // Ortaya en yakın olanlar önce taşınır.
  if (!sigar(sol)) {
    sol.sort((p, q) => q.capa[0] - p.capa[0]);
    while (!sigar(sol) && sigar([...sag, sol[0]])) sag.push(/** @type {typeof sol[number]} */ (sol.shift()));
  }
  if (!sigar(sag)) {
    sag.sort((p, q) => p.capa[0] - q.capa[0]);
    while (!sigar(sag) && sigar([...sol, sag[0]])) sol.push(/** @type {typeof sag[number]} */ (sag.shift()));
  }
  /** @type {Map<number, EtiketYeri>} */
  const sonuc = new Map();
  /** @type {[EtiketYeri['yan'], typeof ogeler][]} */
  const yanlar = [['sol', sol], ['sag', sag]];
  for (const [yan, liste] of yanlar) {
    const s = [...liste].sort((p, q) => p.capa[1] - q.capa[1] || p.capa[0] - q.capa[0]);
    const n = s.length;
    if (!n) continue;
    const ust = s.map((e) => o.ust + ek(e) / 2);
    const alt = s.map((e) => o.alt - ek(e) / 2);
    // Ardışık iki etiketin ortaları arasındaki en az uzaklık; yan sığmıyorsa hepsi aynı oranda daralır.
    const pay = s.map((e, i) => (i ? o.aralik + (ek(s[i - 1]) + ek(e)) / 2 : 0));
    const gereken = pay.reduce((t, p) => t + p, 0);
    const olan = Math.max(0, alt[n - 1] - ust[0]);
    if (gereken > olan) for (let i = 1; i < n; i++) pay[i] *= olan / gereken;
    const y = s.map((e, i) => Math.min(Math.max(e.capa[1], ust[i]), alt[i]));
    for (let i = 1; i < n; i++) y[i] = Math.max(y[i], y[i - 1] + pay[i]);
    if (y[n - 1] > alt[n - 1]) {
      y[n - 1] = alt[n - 1];
      for (let i = n - 2; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] - pay[i + 1]);
    }
    if (y[0] < ust[0]) {
      y[0] = ust[0];
      for (let i = 1; i < n; i++) y[i] = Math.max(y[i], y[i - 1] + pay[i]);
    }
    s.forEach((e, i) => sonuc.set(e.kimlik, { yan, y: y[i] }));
  }
  return sonuc;
}

/**
 * @typedef {object} LevhaSorusu
 * @property {number} dogru sorulan yapının levha içi kimliği
 * @property {number[]} secenekler adlandır kipinin seçenekleri (doğru yapı dahil, karışık sırada)
 */

/**
 * Levha quizinin soruları: sorulabilir yapılardan en çok `sayi` tanesi, karışık sırada. Bul
 * kipinde yalnız `dogru` kullanılır; adlandır kipinde seçenekler doğru yapı ve aynı levhadan
 * başka yapılardır.
 * @param {number[]} kimlikler sorulabilir yapıların levha içi kimlikleri (yinelenmeden)
 * @param {{ sayi?: number, secenek?: number, rastgele?: () => number }} [s]
 * @returns {LevhaSorusu[]}
 */
export function levhaSorulari(kimlikler, s = {}) {
  const { sayi = 10, secenek = 4, rastgele = Math.random } = s;
  return karistir(kimlikler, rastgele).slice(0, sayi).map((dogru) => {
    const obur = karistir(kimlikler.filter((k) => k !== dogru), rastgele).slice(0, secenek - 1);
    return { dogru, secenekler: karistir([dogru, ...obur], rastgele) };
  });
}

/**
 * İnce yapıların türleri: damarlar ve sinirler levhada çizgi gibi görünür. Levhada biraz
 * kalınlaştırılarak çizilirler, görünürlük eşikleri ayrıdır ve yanlarına dokunmak da onları seçer.
 */
/**
 * Dar ekranda adların yerine yazılan numaraların yerleri. Numara `gen` x `yuk` piksellik bir
 * kutudur ve yapısının çapasında başlar. İki kutu kesişiyorsa daha az iç içe oldukları eksende
 * (yatay ya da dikey) birbirinden itilir. Bu birkaç tur sürer. Numaralar levhanın içinde kalır;
 * kenardan taşan içeri alınır, öbürleri çakışmıyorsa yerinden oynamaz.
 * @param {[number, number][]} capalar numaraların ortaları (piksel)
 * @param {{ gen: number, yuk: number, en: number, boy: number, tur?: number }} o gen, yuk: numaranın
 *   en büyük boyu (piksel); en, boy: levhanın boyu
 * @returns {[number, number][]}
 */
export function numaraYerlesimi(capalar, o) {
  const p = capalar.map(([x, y]) => [x, y]);
  const icinde = (/** @type {number[]} */ q) => {
    q[0] = Math.min(Math.max(o.gen / 2, o.en - o.gen / 2), Math.max(o.gen / 2, q[0]));
    q[1] = Math.min(Math.max(o.yuk / 2, o.boy - o.yuk / 2), Math.max(o.yuk / 2, q[1]));
  };
  p.forEach(icinde);
  for (let t = 0; t < (o.tur ?? 400); t++) {
    let oynadi = false;
    for (let i = 0; i < p.length; i++) {
      for (let j = i + 1; j < p.length; j++) {
        const dx = p[j][0] - p[i][0];
        const dy = p[j][1] - p[i][1];
        const px = o.gen - Math.abs(dx);
        const py = o.yuk - Math.abs(dy);
        if (px <= 0.01 || py <= 0.01) continue;
        // Daha az iç içe oldukları eksende ayrılırlar; tam üst üsteyse sıraya göre (her çizimde aynı).
        const yatay = px / o.gen < py / o.yuk;
        const eksen = yatay ? 0 : 1;
        const fark = yatay ? dx : dy;
        const yon = fark > 0 || (fark === 0 && (i + j) % 2 === 0) ? 1 : -1;
        const it = ((yatay ? px : py) / 2 + 0.05) * yon;
        p[i][eksen] -= it;
        p[j][eksen] += it;
        icinde(p[i]);
        icinde(p[j]);
        oynadi = true;
      }
    }
    if (!oynadi) break;
  }
  return /** @type {[number, number][]} */ (p);
}

export const INCE_TURLER = Object.freeze(new Set(['arter', 'ven', 'sinir']));

/**
 * Noktaya en yakın, koşula uyan yapının kimliği: yarıçap içindeki pikseller, merkezlerinin
 * uzaklığıyla taranır; eşit uzaklıkta önce bulunan kalır. Yoksa null. Damar ve sinir gibi ince
 * yapılara parmakla tam dokunmak zordur; boşluğa dokununca yakındaki ince yapı seçilir.
 * @param {Uint16Array} harita
 * @param {number} en
 * @param {number} boy
 * @param {number} x
 * @param {number} y
 * @param {number} yaricap piksel
 * @param {(kimlik: number) => boolean} uygun
 * @returns {number | null}
 */
export function yakinYapi(harita, en, boy, x, y, yaricap, uygun) {
  let sonuc = null;
  let enYakin = Infinity;
  const sinir = yaricap * yaricap;
  for (let dy = -yaricap; dy <= yaricap; dy++) {
    const yy = y + dy;
    if (yy < 0 || yy >= boy) continue;
    for (let dx = -yaricap; dx <= yaricap; dx++) {
      const xx = x + dx;
      if (xx < 0 || xx >= en) continue;
      const u = dx * dx + dy * dy;
      if (u > sinir || u >= enYakin) continue;
      const k = harita[yy * en + xx];
      if (k === ARKA || !uygun(k)) continue;
      sonuc = k;
      enYakin = u;
    }
  }
  return sonuc;
}

/**
 * @typedef {object} LevhaAdayi
 * @property {string} kimlik yapının kimliği
 * @property {string} tur yapının türü (kas, kas-bolumu, kemik...)
 * @property {string[]} aglar levhada çizilen ağlarından kapsadıkları
 * @property {boolean} [kendi] çizilen ağlardan en az biri yapının kendi modelinde (yoksa yalnız alt
 *   kayıtlarının ağlarını kapsar)
 */

/** Bölüm türü mü (kas-bolumu, kemik-bolumu): kendisi bir yapının parçası olan kayıt. @param {string} tur */
const bolumTuru = (tur) => tur.endsWith('-bolumu');

/**
 * Levhada etiketlenecek ve sorulacak yapılar: adayların iç içe olmayan bir seçkisi. Bölüm
 * türündeki bir yapı, onu kapsayan bir aday varsa etiketlenmez (deltoid kasının bölümleri yerine
 * kasın kendisi, biceps brachii'nin başları yerine kasın kendisi). Bölüm olmayan adayları
 * kapsayan yapı, bütün ağları onlarda kalıyorsa etiketlenmez (quadriceps femoris yerine dört
 * kası); onlarda olmayan kendi ağı da varsa etiketlenir (m. obliquus externus abdominis, altındaki
 * ligamentum inguinale ile birlikte). Kapsama, levhada çizilen ağlar üzerinden bakılır; ağları
 * aynı olan iki adaydan bölüm olmayan kalır. İkisi de aynı türdense ağların sahibi kalır (pars
 * infraclavicularis yerine tek modellenmiş parçası fasciculus posterior; 3B görünümde de o seçilir);
 * o da ayırmıyorsa önce gelen kalır.
 * Levha kapsayan adayı sormuyor da onun bir bölümünü soruyorsa kapsayan aday yerini bölümlerine
 * bırakır: kendisi etiketlenmez, bölümlerini de elemez (kalp levhalarında kalbin kendisi yerine
 * odacıkları).
 * @param {LevhaAdayi[]} adaylar
 * @param {Set<string> | null} [sorulanlar] levhanın sorduğu yapılar (levhanın listesi); verilmezse
 *   bölüm kuralı istisnasız işler
 * @returns {LevhaAdayi[]} verilen sırayla
 */
export function etiketlenecekler(adaylar, sorulanlar = null) {
  const kume = adaylar.map((a) => new Set(a.aglar));
  /** i, j'nin bütün ağlarını taşıyor mu. @param {number} i @param {number} j */
  const tasir = (i, j) => kume[j].size > 0 && kume[j].size <= kume[i].size && [...kume[j]].every((g) => kume[i].has(g));
  // Sorulmayan ama sorulan bir bölümü kapsayan aday yerini bölümlerine bırakır.
  const yerBirakir = adaylar.map((a, i) => !!sorulanlar && !sorulanlar.has(a.kimlik)
    && adaylar.some((b, j) => j !== i && bolumTuru(b.tur) && !!sorulanlar?.has(b.kimlik) && tasir(i, j)));
  return adaylar.filter((a, i) => {
    if (!kume[i].size || yerBirakir[i]) return false;
    const elenir = adaylar.some((b, j) => {
      if (j === i || yerBirakir[j]) return false;
      if (kume[i].size === kume[j].size) {
        // Ağları aynı iki aday: biri kalır.
        if (!tasir(i, j)) return false;
        if (bolumTuru(a.tur) !== bolumTuru(b.tur)) return bolumTuru(a.tur);
        // Ağların sahibi kalır: kendi ağı çizilmeyen üst kayıt, tek çizilen alt kaydına yer bırakır.
        if (Boolean(a.kendi) !== Boolean(b.kendi)) return !a.kendi;
        return j < i;
      }
      return bolumTuru(a.tur) && tasir(j, i); // a, b'nin bölümü
    });
    if (elenir) return false;
    // a'nın kapsadığı bölüm olmayan adayların ağları: a'nın bütün ağları bunlardaysa a etiketlenmez.
    /** @type {Set<string>} */
    const kapsanan = new Set();
    adaylar.forEach((b, j) => {
      if (j !== i && !bolumTuru(b.tur) && kume[j].size < kume[i].size && tasir(i, j)) for (const g of kume[j]) kapsanan.add(g);
    });
    return !kapsanan.size || [...kume[i]].some((g) => !kapsanan.has(g));
  });
}

/**
 * Çizilen ağların levha içi kimlikleri. Etiketlenen yapının ağları yapının kimliğini (sırası + 1)
 * alır; bir ağ birden çok yapıdaysa en az ağlı yapınınkini. Hiçbir etiketli yapıda olmayan ağlar
 * (adı yayında olmayanlar, sorulmayanlar) etiketlilerden sonra gelen kendi kimliklerini alır: çizilir,
 * önündekini örter ve çevresi çizgiyle ayrılır ama adı gösterilmez.
 * @param {string[]} aglar çizilen ağların adları
 * @param {{ aglar: string[] }[]} etiketliler
 * @returns {Map<string, number>} ağ adı -> kimlik
 */
export function agKimlikleri(aglar, etiketliler) {
  /** @type {Map<string, number>} */
  const sonuc = new Map();
  /** @type {Map<string, number>} ağ -> sahibinin ağ sayısı */
  const boyut = new Map();
  etiketliler.forEach((e, i) => {
    for (const ag of e.aglar) {
      const onceki = boyut.get(ag);
      if (onceki === undefined || e.aglar.length < onceki) {
        sonuc.set(ag, i + 1);
        boyut.set(ag, e.aglar.length);
      }
    }
  });
  let sonraki = etiketliler.length + 1;
  /** @type {Map<string, number>} */
  const kimlikler = new Map();
  for (const ag of aglar) {
    const k = sonuc.get(ag);
    if (k !== undefined) kimlikler.set(ag, k);
    else if (sonraki <= EN_COK_YAPI) kimlikler.set(ag, sonraki++);
  }
  return kimlikler;
}

/**
 * Kimlik haritasında arka plan dışı piksellerin kutusu, her yandan `pay` piksel genişletilip
 * görüntünün içinde tutularak. Harita boşsa null.
 * @param {Uint16Array} harita
 * @param {number} en
 * @param {number} boy
 * @param {number} pay
 * @returns {[number, number, number, number] | null} [sol, üst, sağ, alt] (sağ ve alt dahil)
 */
export function doluKutu(harita, en, boy, pay) {
  let sol = en;
  let ust = boy;
  let sag = -1;
  let alt = -1;
  for (let y = 0; y < boy; y++) {
    const satir = y * en;
    for (let x = 0; x < en; x++) {
      if (harita[satir + x] === ARKA) continue;
      if (x < sol) sol = x;
      if (x > sag) sag = x;
      if (y < ust) ust = y;
      alt = y;
    }
  }
  if (sag < 0) return null;
  return [Math.max(0, sol - pay), Math.max(0, ust - pay), Math.min(en - 1, sag + pay), Math.min(boy - 1, alt + pay)];
}

/**
 * Kimlik haritasından bir kutuyu keser.
 * @param {Uint16Array} harita
 * @param {number} en
 * @param {[number, number, number, number]} kutu
 * @returns {Uint16Array}
 */
export function haritaKes(harita, en, kutu) {
  const [sol, ust, sag, alt] = kutu;
  const w = sag - sol + 1;
  const sonuc = new Uint16Array(w * (alt - ust + 1));
  for (let y = ust; y <= alt; y++) sonuc.set(harita.subarray(y * en + sol, y * en + sag + 1), (y - ust) * w);
  return sonuc;
}

/**
 * Soluk bağlamı levhanın arkasına koyar. İki görüntü de renk geçişinden okunduğu gibidir
 * (renkler alfayla çarpılmış); bağlam `oran` kadar örtücüdür ve yalnız levhanın boş ya da
 * yarı dolu piksellerinde görünür: sonuç = renk + soluk × oran × (1 − renk alfası).
 * `renk` yerinde değişir ve döner.
 * @param {Uint8Array} renk
 * @param {Uint8Array} soluk renkle aynı boyda
 * @param {number} oran 0-1
 * @returns {Uint8Array}
 */
export function solukBirlestir(renk, soluk, oran) {
  for (let i = 0; i < renk.length; i += 4) {
    if (!soluk[i + 3]) continue;
    const pay = ((255 - renk[i + 3]) / 255) * oran;
    if (pay <= 0) continue;
    for (let c = 0; c < 4; c++) renk[i + c] = Math.min(255, Math.round(renk[i + c] + soluk[i + c] * pay));
  }
  return renk;
}

/**
 * Renk geçişinin dolu pikselleri (alfası sıfır olmayanlar), üstten alta: soluk bağlam varken
 * levhanın kesileceği kutu yapılara değil, bağlamla birlikte bütün çizime göre bulunur.
 * @param {Uint8Array} rgba satırlar alttan üste
 * @param {number} en
 * @param {number} boy
 * @returns {Uint16Array} dolu piksel 1, boş piksel ARKA
 */
export function doluHarita(rgba, en, boy) {
  const harita = new Uint16Array(en * boy);
  for (let y = 0; y < boy; y++) {
    const kaynak = (boy - 1 - y) * en * 4;
    const hedef = y * en;
    for (let x = 0; x < en; x++) if (rgba[kaynak + x * 4 + 3] !== 0) harita[hedef + x] = 1;
  }
  return harita;
}

/**
 * Renk geçişinden okunan RGBA baytlarını (satırlar alttan üste, renkler kenarlarda alfayla
 * çarpılmış) üstten alta, düz alfalı görüntüye çevirir ve kutuyu keser.
 * @param {Uint8Array} rgba
 * @param {number} en
 * @param {number} boy
 * @param {[number, number, number, number]} kutu
 * @returns {Uint8ClampedArray<ArrayBuffer>}
 */
export function renkGoruntusu(rgba, en, boy, kutu) {
  const [sol, ust, sag, alt] = kutu;
  const w = sag - sol + 1;
  const sonuc = new Uint8ClampedArray(w * (alt - ust + 1) * 4);
  for (let y = ust; y <= alt; y++) {
    const kaynak = (boy - 1 - y) * en * 4;
    const hedef = (y - ust) * w * 4;
    for (let x = sol; x <= sag; x++) {
      const i = kaynak + x * 4;
      const j = hedef + (x - sol) * 4;
      const a = rgba[i + 3];
      if (a === 0) continue;
      const k = 255 / a;
      sonuc[j] = rgba[i] * k;
      sonuc[j + 1] = rgba[i + 1] * k;
      sonuc[j + 2] = rgba[i + 2] * k;
      sonuc[j + 3] = a;
    }
  }
  return sonuc;
}

/**
 * Yapıların çevre çizgisi: sınır piksellerini koyulaştırır (yapıları ayıran ince çizgi).
 * @param {Uint8ClampedArray} goruntu RGBA, haritayla aynı boyda
 * @param {Uint8Array} sinir sinirPikselleri sonucu
 * @param {number} oran 0-1; pikselin rengi bu oranla çarpılır
 */
export function cizgileriKoyulastir(goruntu, sinir, oran) {
  for (let i = 0; i < sinir.length; i++) {
    if (!sinir[i]) continue;
    const j = i * 4;
    goruntu[j] *= oran;
    goruntu[j + 1] *= oran;
    goruntu[j + 2] *= oran;
  }
}
