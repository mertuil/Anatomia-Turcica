// İşaret yerleştirme aracı (332): yalnız yerelde açılır, yayına girmez; tarayıcı konsolundan ya da başsız Chrome'dan sürülür.
// window.A üzerinden: yukle(), goster(yapi, taraf, yon, noktalar), isin(x, y), enYakin(yapi, taraf, konum),
// komsuKoseler(yapi, taraf, komsular, mm)
import * as THREE from 'three';
import { modelYukle } from '../../site/js/model.js';
import { bolgeleriHesapla } from '../../site/js/bolge.js';

const tuval = /** @type {HTMLCanvasElement} */ (document.getElementById('c'));
const ust = /** @type {HTMLCanvasElement} */ (document.getElementById('ust'));
const G = innerWidth, Y = innerHeight;
tuval.width = ust.width = G; tuval.height = ust.height = Y;
const ciz = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, preserveDrawingBuffer: true });
ciz.setSize(G, Y, false);
const sahne = new THREE.Scene();
sahne.background = new THREE.Color('#1b1f27');
sahne.add(new THREE.HemisphereLight('#ffffff', '#445', 1.6));
const isik = new THREE.DirectionalLight('#fff', 1.6); sahne.add(isik);
const kamera = new THREE.PerspectiveCamera(30, G / Y, 0.001, 20);
let aglar = /** @type {Map<string, THREE.Mesh>} */ (new Map());
let gorunen = /** @type {THREE.Mesh[]} */ ([]);
const malzeme = new THREE.MeshStandardMaterial({ color: '#e8d9b5', roughness: 0.8, vertexColors: false });
const soluk = new THREE.MeshStandardMaterial({ color: '#8a8f99', roughness: 0.9, transparent: true, opacity: 0.25, depthWrite: false });

/** @param {string} yapi @param {string} [taraf] */
function bul(yapi, taraf) {
  return [...aglar.values()].filter((a) => a.userData.yapi === yapi && (!taraf || taraf === 'tek' || a.userData.taraf === taraf || !a.userData.taraf || a.userData.taraf === 'tek'));
}

const YONLER = /** @type {Record<string, number[]>} */ ({
  on: [0, 0, 1], arka: [0, 0, -1], sag: [-1, 0, 0], sol: [1, 0, 0], ust: [0, 1, 0.0001], alt: [0, -1, 0.0001],
  'on-sag': [-0.7, 0, 0.7], 'on-sol': [0.7, 0, 0.7], 'arka-sag': [-0.7, 0, -0.7], 'arka-sol': [0.7, 0, -0.7],
});

async function yukle(model = 'iskelet-ayrintili') {
  const { kok, aglar: a } = await modelYukle(`../../site/modeller/${model}.glb`);
  sahne.add(kok);
  for (const [, ag] of a) { ag.visible = false; ag.material = malzeme; aglar.set(ag.userData.ag, ag); }
  return a.size;
}

/** Ek bir modeli (eklem, kıkırdak) yükler; ağları yalnız komşu olarak kullanılır. */
async function ekYukle(model) {
  const { kok, aglar: a } = await modelYukle(`../../site/modeller/${model}.glb`);
  sahne.add(kok);
  for (const [, ag] of a) { ag.visible = false; ag.material = malzeme; if (!aglar.has(ag.userData.ag)) aglar.set(ag.userData.ag, ag); }
  return a.size;
}

/**
 * @param {string} yapi @param {string} taraf @param {string | number[]} yon
 * @param {{ ad: string, konum: number[], renk?: string }[]} [noktalar]
 * @param {{ komsular?: string[], pay?: number, merkez?: number[], renkler?: { koseler: number[], renk: string }[] }} [secenek]
 */
function goster(yapi, taraf, yon, noktalar = [], secenek = {}) {
  for (const a of aglar.values()) { a.visible = false; a.material = malzeme; }
  gorunen = bul(yapi, taraf);
  if (!gorunen.length) throw new Error(`ağ yok: ${yapi} ${taraf}`);
  for (const a of gorunen) { a.visible = true; a.material = malzeme; renkleriKaldir(a); }
  for (const k of secenek.komsular ?? []) for (const a of bul(k, taraf)) { a.visible = true; a.material = soluk; }
  for (const r of secenek.renkler ?? []) boya(gorunen[0], r.koseler, r.renk);
  const kutu = new THREE.Box3(); for (const a of gorunen) kutu.expandByObject(a);
  const merkez = secenek.merkez ? new THREE.Vector3(...secenek.merkez) : kutu.getCenter(new THREE.Vector3());
  const yaricap = kutu.getSize(new THREE.Vector3()).length() / 2;
  const d = new THREE.Vector3(...(typeof yon === 'string' ? YONLER[yon] : yon)).normalize();
  const uzak = (yaricap * (secenek.pay ?? 1.15)) / Math.sin(THREE.MathUtils.degToRad(kamera.fov / 2)) / Math.min(1, G / Y);
  kamera.position.copy(merkez).addScaledVector(d, uzak);
  kamera.up.set(0, Math.abs(d.y) > 0.9 ? 0 : 1, Math.abs(d.y) > 0.9 ? -Math.sign(d.y) : 0);
  kamera.lookAt(merkez); kamera.updateMatrixWorld(); kamera.updateProjectionMatrix();
  isik.position.copy(kamera.position);
  ciz.render(sahne, kamera);
  const c = ust.getContext('2d'); c.clearRect(0, 0, G, Y);
  c.font = '13px system-ui'; c.textBaseline = 'middle';
  const ray = new THREE.Raycaster();
  const sonuc = [];
  for (const n of noktalar) {
    const p = new THREE.Vector3(...n.konum).project(kamera);
    const x = (p.x + 1) / 2 * G, y = (1 - p.y) / 2 * Y;
    // Görünür mü: kameradan noktaya ışın, ilk çarpma noktaya yakınsa görünür.
    const yon2 = new THREE.Vector3(...n.konum).sub(kamera.position);
    const uz = yon2.length(); ray.set(kamera.position, yon2.normalize());
    const v = ray.intersectObjects(gorunen, false)[0];
    const gorunur = !v || v.distance > uz - 0.002;
    c.fillStyle = n.renk ?? '#ffd23f'; c.globalAlpha = gorunur ? 1 : 0.4;
    c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff'; c.fillText(n.ad, x + 9, y);
    c.globalAlpha = 1;
    sonuc.push({ ad: n.ad, x: Math.round(x), y: Math.round(y), gorunur });
  }
  document.getElementById('bilgi').textContent = `${yapi} ${taraf} · ${typeof yon === 'string' ? yon : yon.join(',')}`;
  return sonuc;
}

/** Ekrandaki noktadan ışın: yüzey noktası ve normal (dünya düzeninde). */
function isin(x, y) {
  const r = new THREE.Raycaster();
  r.setFromCamera(new THREE.Vector2(x / G * 2 - 1, -(y / Y) * 2 + 1), kamera);
  const v = r.intersectObjects(gorunen, false)[0];
  if (!v) return null;
  const n = v.face.normal.clone().transformDirection(v.object.matrixWorld);
  return { konum: v.point.toArray().map((s) => +s.toFixed(4)), normal: n.toArray().map((s) => +s.toFixed(3)) };
}

/** Bir noktaya ağın yüzeyindeki en yakın nokta ve normal. */
function enYakin(yapi, taraf, konum) {
  const p = new THREE.Vector3(...konum);
  let en = null;
  const tri = new THREE.Triangle(), q = new THREE.Vector3();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (const ag of bul(yapi, taraf)) {
    const g = ag.geometry, pos = g.attributes.position, ind = g.index;
    const m = ag.matrixWorld;
    const say = ind ? ind.count : pos.count;
    for (let i = 0; i < say; i += 3) {
      const i0 = ind ? ind.getX(i) : i, i1 = ind ? ind.getX(i + 1) : i + 1, i2 = ind ? ind.getX(i + 2) : i + 2;
      a.fromBufferAttribute(pos, i0).applyMatrix4(m); b.fromBufferAttribute(pos, i1).applyMatrix4(m); c.fromBufferAttribute(pos, i2).applyMatrix4(m);
      tri.set(a, b, c); tri.closestPointToPoint(p, q);
      const d = q.distanceToSquared(p);
      if (!en || d < en.d) en = { d, nokta: q.clone(), normal: tri.getNormal(new THREE.Vector3()) };
    }
  }
  if (!en) return null;
  return { konum: en.nokta.toArray().map((s) => +s.toFixed(4)), normal: en.normal.toArray().map((s) => +s.toFixed(3)), uzaklikMm: +(Math.sqrt(en.d) * 1000).toFixed(1) };
}

/** Yapının dünya düzenindeki köşeleri (ağ, köşe indisi, konum). */
function koseler(yapi, taraf) {
  const out = [];
  for (const ag of bul(yapi, taraf)) {
    const pos = ag.geometry.attributes.position; const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(ag.matrixWorld); out.push([ag.userData.ag, i, v.x, v.y, v.z]); }
  }
  return out;
}

/**
 * Yapının komşu yapılara mm'den yakın köşeleri (bölge boyamak için). Kaba ızgarayla hızlandırılır.
 * @returns {Record<string, number[]>} ağ adı -> köşe indisleri
 */
function komsuKoseler(yapi, taraf, komsular, mm) {
  const esik = mm / 1000, h = esik;
  const izgara = new Map();
  const anahtar = (x, y, z) => `${Math.floor(x / h)},${Math.floor(y / h)},${Math.floor(z / h)}`;
  for (const k of komsular) for (const [, , x, y, z] of koseler(k, taraf)) {
    const a = anahtar(x, y, z); if (!izgara.has(a)) izgara.set(a, []); izgara.get(a).push([x, y, z]);
  }
  const out = {};
  for (const [ag, i, x, y, z] of koseler(yapi, taraf)) {
    const cx = Math.floor(x / h), cy = Math.floor(y / h), cz = Math.floor(z / h);
    let yakin = false;
    for (let dx = -1; dx <= 1 && !yakin; dx++) for (let dy = -1; dy <= 1 && !yakin; dy++) for (let dz = -1; dz <= 1 && !yakin; dz++) {
      for (const p of izgara.get(`${cx + dx},${cy + dy},${cz + dz}`) ?? []) {
        if ((p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2 < esik * esik) { yakin = true; break; }
      }
    }
    if (yakin) (out[ag] ??= []).push(i);
  }
  return out;
}

/** @param {THREE.Mesh} ag @param {number[]} indisler @param {string} renk */
function boya(ag, indisler, renk) {
  const pos = ag.geometry.attributes.position;
  if (!ag.geometry.attributes.color) {
    const r = new Float32Array(pos.count * 3); const t = new THREE.Color('#e8d9b5');
    for (let i = 0; i < pos.count; i++) t.toArray(r, i * 3);
    ag.geometry.setAttribute('color', new THREE.BufferAttribute(r, 3));
  }
  const renkler = ag.geometry.attributes.color; const t = new THREE.Color(renk);
  for (const i of indisler) renkler.setXYZ(i, t.r, t.g, t.b);
  renkler.needsUpdate = true;
  ag.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });
}
/** @param {THREE.Mesh} ag */
function renkleriKaldir(ag) { if (ag.geometry.attributes.color) ag.geometry.deleteAttribute('color'); }

/**
 * Bölgeleri sayfadaki hesapla (site/js/bolge.js) boyar ve çizer; bölge başına köşe sayısını verir.
 * @param {string} yapi @param {string} taraf @param {string | number[]} yon @param {any[]} bolgeler
 * @param {{ ad: string, konum: number[], renk?: string }[]} [noktalar] @param {any} [secenek]
 */
function bolgeGoster(yapi, taraf, yon, bolgeler, noktalar = [], secenek = {}) {
  goster(yapi, taraf, yon, [], secenek);
  const sonuc = bolgeleriHesapla(gorunen, bolgeler, /** @type {any} */ (taraf), (y) => bul(y, taraf));
  const sayi = bolgeler.map(() => 0);
  for (const [ag, sira] of sonuc) {
    bolgeler.forEach((b, j) => {
      const ind = []; for (let i = 0; i < sira.length; i++) if (sira[i] === j) ind.push(i);
      sayi[j] += ind.length; if (ind.length) boya(ag, ind, b.renk);
    });
  }
  const yerler = goster2(noktalar);
  return { sayi, yerler };
}

/** Görünen ağları yeniden çizer (renkleri silmeden), noktaları üstüne koyar. */
function goster2(noktalar) {
  ciz.render(sahne, kamera);
  const c = ust.getContext('2d'); c.clearRect(0, 0, G, Y);
  c.font = '13px system-ui'; c.textBaseline = 'middle';
  const out = [];
  for (const n of noktalar) {
    const p = new THREE.Vector3(...n.konum).project(kamera);
    const x = (p.x + 1) / 2 * G, y = (1 - p.y) / 2 * Y;
    c.fillStyle = n.renk ?? '#ffd23f'; c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff'; c.fillText(n.ad, x + 8, y);
    out.push({ ad: n.ad, x: Math.round(x), y: Math.round(y) });
  }
  return out;
}

/**
 * Bir noktanın çevresindeki köşelere küre oturtur (eklem başları: caput femoris, capitulum humeri).
 * @param {string} yapi @param {string} taraf @param {number[]} nokta @param {number} mm Köşe seçme yarıçapı
 */
function kure(yapi, taraf, nokta, mm) {
  const sec = koseler(yapi, taraf).filter((k) => Math.hypot(k[2] - nokta[0], k[3] - nokta[1], k[4] - nokta[2]) < mm / 1000);
  const M = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], v = [0, 0, 0, 0];
  for (const [, , x, y, z] of sec) {
    const r = [2 * x, 2 * y, 2 * z, 1], t = x * x + y * y + z * z;
    for (let i = 0; i < 4; i++) { v[i] += r[i] * t; for (let j = 0; j < 4; j++) M[i][j] += r[i] * r[j]; }
  }
  const n = 4;
  for (let i = 0; i < n; i++) {
    let m = i; for (let j = i + 1; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[m][i])) m = j;
    [M[i], M[m]] = [M[m], M[i]]; [v[i], v[m]] = [v[m], v[i]];
    for (let j = i + 1; j < n; j++) { const f = M[j][i] / M[i][i]; for (let k = i; k < n; k++) M[j][k] -= f * M[i][k]; v[j] -= f * v[i]; }
  }
  const x = [0, 0, 0, 0];
  for (let i = n - 1; i >= 0; i--) { let t = v[i]; for (let k = i + 1; k < n; k++) t -= M[i][k] * x[k]; x[i] = t / M[i][i]; }
  const R = Math.sqrt(x[3] + x[0] ** 2 + x[1] ** 2 + x[2] ** 2);
  return { merkez: x.slice(0, 3).map((s) => +s.toFixed(4)), yaricap: +R.toFixed(4), kose: sec.length };
}

function yapilar() { return [...new Set([...aglar.values()].map((a) => a.userData.yapi))].sort(); }

// @ts-ignore
window.A = { yukle, ekYukle, goster, bolgeGoster, kure, isin, enYakin, komsuKoseler, koseler, yapilar, boya, aglar: () => [...aglar.keys()] };
// @ts-ignore
window.HAZIR = true;
