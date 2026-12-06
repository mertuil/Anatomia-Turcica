// @ts-check
// Model dosyasını indirir (ilerleme bildirerek), çözer ve içindeki ağları
// adlarıyla toplar. Dosyalar meshopt ile sıkıştırılmıştır; çözücü depodaki
// three.js kopyasından gelir, dış sunucuya istek yoktur.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

/**
 * Dosyayı parça parça indirir.
 * @param {string} adres
 * @param {(alinan: number, toplam: number) => void} [ilerleme] toplam bilinmiyorsa 0 gelir
 * @returns {Promise<ArrayBuffer>}
 */
export async function modelIndir(adres, ilerleme) {
  const yanit = await fetch(adres);
  if (!yanit.ok) throw new Error(`Model yüklenemedi (${yanit.status}): ${adres}`);
  // Sunucu sıkıştırarak gönderiyorsa uzunluk başlığı açılmış boyutu vermez; o zaman toplam bilinmiyor sayılır.
  const sikistirilmis = (yanit.headers.get('content-encoding') ?? 'identity') !== 'identity';
  const toplam = sikistirilmis ? 0 : Number(yanit.headers.get('content-length')) || 0;
  if (!yanit.body) {
    const tampon = await yanit.arrayBuffer();
    ilerleme?.(tampon.byteLength, tampon.byteLength);
    return tampon;
  }
  const okuyucu = yanit.body.getReader();
  /** @type {Uint8Array[]} */
  const parcalar = [];
  let alinan = 0;
  for (;;) {
    const { done, value } = await okuyucu.read();
    if (done) break;
    parcalar.push(value);
    alinan += value.length;
    ilerleme?.(alinan, toplam);
  }
  const tampon = new Uint8Array(alinan);
  let konum = 0;
  for (const p of parcalar) {
    tampon.set(p, konum);
    konum += p.length;
  }
  return tampon.buffer;
}

/**
 * GLB'yi çözer.
 * @param {ArrayBuffer} tampon
 * @returns {Promise<THREE.Group>}
 */
export async function modelCoz(tampon) {
  const yukleyici = new GLTFLoader();
  yukleyici.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await yukleyici.parseAsync(tampon, '');
  gltf.scene.updateMatrixWorld(true);
  return gltf.scene;
}

/**
 * Sahnedeki yapı ağlarını toplar. Ağın adı ve yapı kimliği, dışa aktarımda
 * düğüme yazılan ek bilgiden (glTF extras: yapi, taraf) okunur; sıkıştırma
 * aracı ağı adlı düğümün altına adsız bir çocuk olarak koyduğu için ağdan
 * yukarı doğru çıkılır.
 * @param {THREE.Object3D} kok
 * @returns {Map<string, THREE.Mesh>}
 */
export function aglariTopla(kok) {
  /** @type {Map<string, THREE.Mesh>} */
  const aglar = new Map();
  kok.traverse((/** @type {THREE.Object3D} */ nesne) => {
    const ag = /** @type {THREE.Mesh} */ (nesne);
    if (!ag.isMesh) return;
    /** @type {THREE.Object3D | null} */
    let dugum = ag;
    while (dugum && !dugum.userData?.yapi) dugum = dugum.parent;
    if (!dugum) return;
    ag.userData.ag = dugum.name;
    ag.userData.yapi = dugum.userData.yapi;
    ag.userData.taraf = dugum.userData.taraf;
    aglar.set(dugum.name, ag);
  });
  return aglar;
}

/**
 * Verilen model dosyalarını sırayla indirir, çözer ve tek bir kökte toplar.
 * @param {string[]} adresler
 * @param {(oran: number | null) => void} [ilerleme] 0-1 arası oran; boyut bilinmiyorsa null
 * @returns {Promise<{ kok: THREE.Group, aglar: Map<string, THREE.Mesh> }>}
 */
export async function modelleriYukle(adresler, ilerleme) {
  const kok = new THREE.Group();
  /** @type {Map<string, THREE.Mesh>} */
  const aglar = new Map();
  for (let i = 0; i < adresler.length; i++) {
    const tampon = await modelIndir(adresler[i], (alinan, toplam) => {
      ilerleme?.(toplam > 0 ? (i + Math.min(1, alinan / toplam)) / adresler.length : null);
    });
    const sahne = await modelCoz(tampon);
    kok.add(sahne);
    for (const [ad, ag] of aglariTopla(sahne)) aglar.set(ad, ag);
  }
  kok.updateMatrixWorld(true);
  ilerleme?.(1);
  return { kok, aglar };
}

/**
 * Modelin belleğini bırakır.
 * @param {THREE.Object3D} kok
 */
export function modelBirak(kok) {
  const birakilan = new Set();
  kok.traverse((/** @type {THREE.Object3D} */ nesne) => {
    const ag = /** @type {THREE.Mesh} */ (nesne);
    if (ag.isMesh && !birakilan.has(ag.geometry)) {
      birakilan.add(ag.geometry);
      ag.geometry.dispose();
    }
  });
}
