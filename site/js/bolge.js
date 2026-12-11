// @ts-check
// Kemiğin renklendirilen bölgeleri (KARARLAR.md, 332; EasyAnat'taki "Landmarks in colour").
// Bölgeler işaret dosyasındadır (veri/isaretler.json, "bolgeler"). İki türlü tanım vardır:
//   komsu    Kemiğin, verilen yapılara mm'den yakın köşeleri (eklem yüzeyleri: incisurae costales,
//            symphysis manubriosternalis).
//   tohumlar Yüzeyde elle seçilmiş noktalar ve yarıçapları. Köşe, yarıçapı içinde kalan en yakın
//            tohumun bölgesine düşer; böylece komşu bölgeler birbirine taşmaz (caput femoris,
//            collum femoris, trochanter major). "dis" işaretli tohum yüzeyin dışındadır ve yalnız
//            kendisine bakan köşeleri alır (ince kemik plağının iki yüzü: fossa iliaca, facies glutea).
// Komşuluk bölgeleri önce boyanır, tohumlar geri kalan köşeleri bölüşür. Tohumlar sağ yanda
// verilir; sol kemikte orta düzleme göre aynalanır (modelin iki yanı ayna simetriğidir).
// Hesap modelin o anki ağları üzerinde yapılır; hafif ve ayrıntılı modelde aynı tanım çalışır.
import * as THREE from 'three';

/**
 * @typedef {{
 *   kemik: string, grup?: string, ta2: number, ad: { la: string, en: string }, denetlendi: boolean, renk: string,
 *   komsu?: { yapilar: string[], mm: number }, tohumlar?: { konum: number[], yaricap: number, dis?: boolean }[]
 * }} Bolge
 */

/**
 * Ağın köşelerini dünya düzeninde verir.
 * @param {THREE.Mesh} ag
 * @returns {Float32Array}
 */
function dunyaKoseleri(ag) {
  const pos = ag.geometry.attributes.position;
  const out = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  ag.updateWorldMatrix(true, false);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(ag.matrixWorld);
    out[i * 3] = v.x;
    out[i * 3 + 1] = v.y;
    out[i * 3 + 2] = v.z;
  }
  return out;
}

/**
 * Ağın köşe normallerini dünya düzeninde verir (aynalı ağda da dışa bakar).
 * @param {THREE.Mesh} ag
 * @returns {Float32Array | null}
 */
function dunyaNormalleri(ag) {
  const nor = ag.geometry.attributes.normal;
  if (!nor) return null;
  const out = new Float32Array(nor.count * 3);
  const m = new THREE.Matrix3().getNormalMatrix(ag.matrixWorld);
  const v = new THREE.Vector3();
  for (let i = 0; i < nor.count; i++) {
    v.fromBufferAttribute(nor, i).applyMatrix3(m).normalize();
    out[i * 3] = v.x;
    out[i * 3 + 1] = v.y;
    out[i * 3 + 2] = v.z;
  }
  return out;
}

/**
 * Kemiğin ağlarındaki köşelerin bölgelerini hesaplar.
 * @param {THREE.Mesh[]} kemikAglari Seçili kemiğin (o yanın) ağları
 * @param {Bolge[]} bolgeler O kemiğin bölgeleri
 * @param {'sag' | 'sol' | 'tek'} taraf
 * @param {(yapi: string) => THREE.Mesh[]} komsuAglari Komşu yapının aynı yandaki (ya da tek) ağları
 * @returns {Map<THREE.Mesh, Int16Array>} Ağ -> köşe başına bölgenin sırası (-1: bölgesiz)
 */
export function bolgeleriHesapla(kemikAglari, bolgeler, taraf, komsuAglari) {
  /** @type {Map<THREE.Mesh, Int16Array>} */
  const sonuc = new Map();
  const disVar = bolgeler.some((b) => b.tohumlar?.some((t) => t.dis));
  const koseler = kemikAglari.map((ag) => {
    const k = dunyaKoseleri(ag);
    const n = disVar ? dunyaNormalleri(ag) : null;
    const b = new Int16Array(k.length / 3).fill(-1);
    sonuc.set(ag, b);
    return { k, n, b };
  });
  // 1. Komşuluk: kaba ızgarayla.
  bolgeler.forEach((bolge, sira) => {
    if (!bolge.komsu) return;
    const esik = bolge.komsu.mm / 1000;
    /** @type {Map<string, number[]>} */
    const izgara = new Map();
    const anahtar = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => `${x},${y},${z}`;
    for (const yapi of bolge.komsu.yapilar) {
      for (const ag of komsuAglari(yapi)) {
        const k = dunyaKoseleri(ag);
        for (let i = 0; i < k.length; i += 3) {
          const a = anahtar(Math.floor(k[i] / esik), Math.floor(k[i + 1] / esik), Math.floor(k[i + 2] / esik));
          const l = izgara.get(a);
          if (l) l.push(k[i], k[i + 1], k[i + 2]);
          else izgara.set(a, [k[i], k[i + 1], k[i + 2]]);
        }
      }
    }
    if (!izgara.size) return;
    const e2 = esik * esik;
    for (const { k, b } of koseler) {
      for (let i = 0; i < b.length; i++) {
        if (b[i] >= 0) continue;
        const x = k[i * 3], y = k[i * 3 + 1], z = k[i * 3 + 2];
        const cx = Math.floor(x / esik), cy = Math.floor(y / esik), cz = Math.floor(z / esik);
        let yakin = false;
        for (let dx = -1; dx <= 1 && !yakin; dx++) {
          for (let dy = -1; dy <= 1 && !yakin; dy++) {
            for (let dz = -1; dz <= 1 && !yakin; dz++) {
              const l = izgara.get(anahtar(cx + dx, cy + dy, cz + dz));
              if (!l) continue;
              for (let j = 0; j < l.length; j += 3) {
                if ((l[j] - x) ** 2 + (l[j + 1] - y) ** 2 + (l[j + 2] - z) ** 2 < e2) {
                  yakin = true;
                  break;
                }
              }
            }
          }
        }
        if (yakin) b[i] = sira;
      }
    }
  });
  // 2. Tohumlar: yarıçapı içindeki en yakın tohum (uzaklığın yarıçapa oranı en küçük olan).
  const ayna = taraf === 'sol' ? -1 : 1;
  /** @type {{ sira: number, x: number, y: number, z: number, r: number, dis: boolean }[]} */
  const tohumlar = [];
  bolgeler.forEach((bolge, sira) => {
    for (const t of bolge.tohumlar ?? []) tohumlar.push({ sira, x: t.konum[0] * ayna, y: t.konum[1], z: t.konum[2], r: t.yaricap, dis: !!t.dis });
  });
  if (tohumlar.length) {
    for (const { k, n, b } of koseler) {
      for (let i = 0; i < b.length; i++) {
        if (b[i] >= 0) continue;
        let en = 1;
        for (const t of tohumlar) {
          const dx = t.x - k[i * 3], dy = t.y - k[i * 3 + 1], dz = t.z - k[i * 3 + 2];
          // Dıştaki tohum, sırtını dönen köşeyi (plağın öbür yüzünü) almaz.
          if (t.dis && n && dx * n[i * 3] + dy * n[i * 3 + 1] + dz * n[i * 3 + 2] <= 0) continue;
          const oran = Math.sqrt(dx * dx + dy * dy + dz * dz) / t.r;
          if (oran < en) {
            en = oran;
            b[i] = t.sira;
          }
        }
      }
    }
  }
  return sonuc;
}

/**
 * Bölgelerin köşe renkleri: ağın kendi köşe renkleri, bölgedeki köşelerde bölgenin rengiyle
 * değiştirilir.
 * @param {THREE.BufferGeometry} geometri Ağın asıl (boyanmamış) geometrisi
 * @param {Int16Array} bolgeSirasi
 * @param {Bolge[]} bolgeler
 * @returns {Float32Array}
 */
export function bolgeRenkleri(geometri, bolgeSirasi, bolgeler) {
  const eski = /** @type {THREE.BufferAttribute | undefined} */ (geometri.attributes.color);
  const say = geometri.attributes.position.count;
  const renk = new Float32Array(say * 3);
  const varsayilan = new THREE.Color('#e9dcc0');
  for (let i = 0; i < say; i++) {
    if (eski) {
      renk[i * 3] = eski.getX(i);
      renk[i * 3 + 1] = eski.getY(i);
      renk[i * 3 + 2] = eski.getZ(i);
    } else varsayilan.toArray(renk, i * 3);
  }
  const renkler = bolgeler.map((b) => new THREE.Color(b.renk));
  for (let i = 0; i < say; i++) {
    const s = bolgeSirasi[i];
    if (s >= 0) renkler[s].toArray(renk, i * 3);
  }
  return renk;
}
