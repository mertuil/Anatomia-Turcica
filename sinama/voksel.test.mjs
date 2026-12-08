// @ts-check
// Voksel görünümünün saf mantığı (site/js/voksel.js).
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  EKSEN_SINIRI, disHucreler, diziniDunyaya, dunyadanDizine, etiketKucult, hacimMerkezi, hucreCoz, hucreOrtasi, isinYuru,
  cerceveUzakligi, izgaraKur, kapakYuzleri, kucultmeKatsayisi, kutulariBirlestir, yuzeyHucreleri, yuzKoseleri, yuzleriKur,
  yuzleriTopla, yuzTamponu,
} from '../site/js/voksel.js';

const BIRIM = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const N = EKSEN_SINIRI;

test('ızgara en uzun ekseni istenen sayıda hücreye böler ve yarım hücre taşar', () => {
  const g = izgaraKur([0, 0, 0], [10, 5, 2], 10);
  assert.equal(g.boyut, 1);
  assert.deepEqual(g.koken, [-0.5, -0.5, -0.5]);
  assert.deepEqual(g.sayi, [12, 7, 4]);
});

test('hücre anahtarı çözülür ve ortası doğru yerdedir', () => {
  const g = izgaraKur([0, 0, 0], [10, 10, 10], 10);
  const anahtar = 3 + 4 * N + 5 * N * N;
  assert.deepEqual(hucreCoz(anahtar), [3, 4, 5]);
  assert.deepEqual(hucreOrtasi(g, anahtar), [3, 4, 5]);
});

test('üçgenin içi dolu, dışı boş kalır', () => {
  const g = izgaraKur([0, 0, 0], [8, 8, 8], 8);
  const h = yuzeyHucreleri([0, 0, 0, 4, 0, 0, 0, 4, 0], null, BIRIM, g);
  /** @param {number} x @param {number} y @param {number} z */
  const var_ = (x, y, z) => h.has(Math.floor((x - g.koken[0]) / g.boyut) + Math.floor((y - g.koken[1]) / g.boyut) * N + Math.floor((z - g.koken[2]) / g.boyut) * N * N);
  for (const [x, y] of [[0, 0], [1, 1], [2, 1], [1, 2], [3, 0], [0, 3], [4, 0], [0, 4]]) assert.ok(var_(x, y, 0), `${x},${y} dolu olmalı`);
  for (const [x, y] of [[4, 4], [3, 3], [6, 0], [0, 6]]) assert.ok(!var_(x, y, 0), `${x},${y} boş olmalı`);
  for (const a of h) assert.equal(hucreCoz(a)[2], 0, 'düzlemdeki üçgen tek katman doldurur');
});

test('matris köşeleri dünyaya taşır, dizinli üçgenler de okunur', () => {
  const g = izgaraKur([0, 0, 0], [20, 20, 20], 20);
  const oteleme = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 10, 2, 3, 1];
  const h = yuzeyHucreleri([0, 0, 0, 1, 0, 0, 0, 1, 0], [0, 1, 2], oteleme, g);
  const [i, j, k] = hucreCoz(Math.min(...h));
  assert.deepEqual([i, j, k], [10, 2, 3]);
});

test('ızgaranın dışına düşen noktalar atlanır', () => {
  const g = izgaraKur([0, 0, 0], [2, 2, 2], 2);
  const h = yuzeyHucreleri([50, 50, 50, 51, 50, 50, 50, 51, 50], null, BIRIM, g);
  assert.equal(h.size, 0);
});

test('dolu bir küpün yalnız dış hücreleri kalır', () => {
  /** @type {Set<number>} */
  const blok = new Set();
  for (let i = 1; i <= 3; i++) for (let j = 1; j <= 3; j++) for (let k = 1; k <= 3; k++) blok.add(i + j * N + k * N * N);
  const dis = disHucreler(blok);
  assert.equal(dis.length, 26);
  assert.ok(!dis.includes(2 + 2 * N + 2 * N * N));
});

test('kaynak verilirse her hücreye ona ilk düşen üçgenin ilk köşesi yazılır', () => {
  const g = izgaraKur([0, 0, 0], [4, 4, 4], 4);
  /** @type {Map<number, number>} */
  const kaynak = new Map();
  const ucgenler = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0];
  const h = yuzeyHucreleri(ucgenler, null, BIRIM, g, kaynak);
  assert.deepEqual([...kaynak.keys()].sort(), [...h].sort());
  for (const k of kaynak.values()) assert.equal(k, 0, 'aynı hücreye sonra düşen ikinci üçgen yazılmaz');
  /** @type {Map<number, number>} */
  const dizinli = new Map();
  yuzeyHucreleri(ucgenler, [3, 4, 5], BIRIM, g, dizinli);
  for (const k of dizinli.values()) assert.equal(k, 3, 'dizinli üçgende köşe sırası dizinden gelir');
});

test('dış hücreler öbür yapıların doluluğuyla bulunur (Map de olur)', () => {
  /** @type {Set<number>} */
  const blok = new Set();
  for (let i = 1; i <= 3; i++) for (let j = 1; j <= 3; j++) for (let k = 1; k <= 3; k++) blok.add(i + j * N + k * N * N);
  const orta = 2 + 2 * N + 2 * N * N;
  // Ortadaki hücre tek başına bir yapıdır; çevresi öbür yapının hücreleriyle dolu: görünmez.
  const doluluk = new Map([...blok].map((h) => [h, h === orta ? 1 : 0]));
  assert.deepEqual(disHucreler([orta], doluluk), []);
  assert.deepEqual(disHucreler([orta]), [orta]);
});

// ---------------------------------------------------------------------------------------------
// Görüntüleme hacminin vokselleri
// ---------------------------------------------------------------------------------------------

/** Yüzleri { x, y, z, yon, etiket } nesnelerine açar. @param {Uint16Array} y */
const yuzler = (y) => Array.from({ length: y.length / 4 }, (_, i) => ({
  x: y[i * 4], y: y[i * 4 + 1], z: y[i * 4 + 2], yon: Math.floor(y[i * 4 + 3] / 256), etiket: y[i * 4 + 3] % 256,
}));

test('dizin uzayından dünyaya: x hastanın soluna, y arkaya (dünyada -Z), z aşağıya (dünyada -Y); ters eşleme', () => {
  const a = [1.5, 2, 3];
  assert.deepEqual(diziniDunyaya([1, 0, 0], a), [1.5, -0, -0]);
  assert.deepEqual(diziniDunyaya([0, 1, 0], a), [0, -0, -2]);
  assert.deepEqual(diziniDunyaya([0, 0, 1], a), [0, -3, -0]);
  const m = hacimMerkezi([10, 20, 30], a);
  assert.deepEqual(diziniDunyaya([5, 10, 15], a, m).map((v) => Math.abs(v)), [0, 0, 0]);
  const p = [3.25, 7.5, 11];
  const geri = dunyadanDizine(diziniDunyaya(p, a, m), a, m);
  for (let i = 0; i < 3; i++) assert.ok(Math.abs(geri[i] - p[i]) < 1e-9);
});

test('yüz köşeleri: her yön kendi düzleminde birim kare, dünyada dışarıdan bakınca saat yönünün tersine', () => {
  const { koseler, normaller } = yuzKoseleri();
  const bir = [1, 1, 1];
  for (let yon = 0; yon < 6; yon++) {
    const eksen = yon >> 1;
    const duzlem = yon & 1 ? 0 : 1;
    const k = [0, 1, 2, 3].map((i) => Array.from(koseler.subarray((yon * 4 + i) * 3, (yon * 4 + i) * 3 + 3)));
    for (const c of k) assert.equal(c[eksen], duzlem, `yön ${yon}`);
    assert.equal(new Set(k.map((c) => c.join(','))).size, 4);
    const w = k.map((c) => diziniDunyaya(c, bir));
    const n = Array.from(normaller.subarray(yon * 3, yon * 3 + 3));
    const d = [0, 0, 0];
    d[eksen] = yon & 1 ? -1 : 1;
    assert.deepEqual(n.map((v) => v + 0), diziniDunyaya(d, bir).map((v) => v + 0));
    for (const [i, j] of [[1, 2], [2, 3]]) {
      const u = [0, 1, 2].map((a) => w[i][a] - w[0][a]);
      const v = [0, 1, 2].map((a) => w[j][a] - w[0][a]);
      const c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      assert.ok(c[0] * n[0] + c[1] * n[1] + c[2] * n[2] > 0, `yön ${yon}, üçgen (0, ${i}, ${j})`);
    }
  }
});

test('küçültme katsayısı vokseli hedef boya yaklaştırır; ince kesitli eksen küçültülmez', () => {
  assert.deepEqual(kucultmeKatsayisi([1.5, 1.5, 1.5], 3), [2, 2, 2]);
  assert.deepEqual(kucultmeKatsayisi([4.4, 0.5469, 0.5469], 3), [1, 5, 5]);
  assert.deepEqual(kucultmeKatsayisi([1.4063, 1.5, 1.4063], 3), [2, 2, 2]);
});

test('etiket küçültme: blokta en çok vokseli olan etiket; eşitlikte etiketli ve küçük numaralı; yarım bloklar', () => {
  // 3 × 2 × 1 hacim, x'te 2 katı: bloklar {x 0-1} ve {x 2}.
  const e = new Uint8Array([
    5, 0, 7,
    3, 0, 0,
  ]);
  const k = etiketKucult(e, [3, 2, 1], [2, 1, 1]);
  assert.deepEqual(k.boyut, [2, 2, 1]);
  // (5, 0): eşit, etiketli olan 5; (7): 7; (3, 0): 3; (0): 0.
  assert.deepEqual(Array.from(k.etiket), [5, 7, 3, 0]);
  const e2 = new Uint8Array([9, 4, 4, 9, 0, 0, 0, 0]);
  const k2 = etiketKucult(e2, [2, 2, 2], [2, 2, 2]);
  // 9 ve 4 ikişer, 0 dört: en çok sıfır.
  assert.deepEqual(Array.from(k2.etiket), [0]);
  const e3 = new Uint8Array([9, 4, 4, 9, 9, 4, 0, 0]);
  assert.deepEqual(Array.from(etiketKucult(e3, [2, 2, 2], [2, 2, 2]).etiket), [4]);
  // Katsayı 1 ise hacim olduğu gibi döner.
  assert.equal(etiketKucult(e, [3, 2, 1], [1, 1, 1]).etiket, e);
});

test('yüzler: tek voksel altı yüz; aynı etiketli komşular arasında yüz yok, farklı etiketlilerde iki yüz', () => {
  const tek = yuzler(yuzleriKur(new Uint8Array([3]), [1, 1, 1]));
  assert.deepEqual(tek.map((f) => f.yon), [0, 1, 2, 3, 4, 5]);
  assert.ok(tek.every((f) => f.etiket === 3 && f.x === 0 && f.y === 0 && f.z === 0));
  assert.equal(yuzleriKur(new Uint8Array([3, 3]), [2, 1, 1]).length / 4, 10);
  const iki = yuzler(yuzleriKur(new Uint8Array([3, 4]), [2, 1, 1]));
  assert.equal(iki.length, 12);
  assert.ok(iki.some((f) => f.x === 0 && f.yon === 0 && f.etiket === 3));
  assert.ok(iki.some((f) => f.x === 1 && f.yon === 1 && f.etiket === 4));
  // Boş voksele yüz yok; parça parça toplama tek seferdekiyle aynı.
  assert.equal(yuzleriKur(new Uint8Array([0, 0]), [1, 1, 2]).length, 0);
  const hacim = new Uint8Array([1, 1, 0, 2, 2, 2, 0, 1, 1, 0, 2, 0]);
  const boyut = [2, 2, 3];
  const t = yuzTamponu(1);
  for (let z = 0; z < 3; z++) yuzleriTopla(hacim, boyut, z, z + 1, t);
  assert.deepEqual(t.veri.slice(0, t.sayi * 4), yuzleriKur(hacim, boyut));
});

test('kesitin kapağı: kalan yanın kesit dilimindeki voksele, kesilen yanda aynı etiketli komşu varsa', () => {
  const e = new Uint8Array([1, 1, 1]);
  assert.deepEqual(yuzler(kapakYuzleri(e, [3, 1, 1], 0, 1, 1)), [{ x: 1, y: 0, z: 0, yon: 1, etiket: 1 }]);
  assert.deepEqual(yuzler(kapakYuzleri(e, [3, 1, 1], 0, 1, -1)), [{ x: 1, y: 0, z: 0, yon: 0, etiket: 1 }]);
  // Komşu başka etiketliyse yüz zaten var; kenarda kapak gerekmez.
  assert.equal(kapakYuzleri(new Uint8Array([2, 1, 1]), [3, 1, 1], 0, 1, 1).length, 0);
  assert.equal(kapakYuzleri(e, [3, 1, 1], 0, 0, 1).length, 0);
  assert.equal(kapakYuzleri(e, [3, 1, 1], 0, 2, -1).length, 0);
  // z ekseni: 2 × 2 × 2 hacmin üst yarısı kesilir, alt yarı (z ≥ 1) kalır.
  const k = yuzler(kapakYuzleri(new Uint8Array([5, 5, 0, 6, 5, 0, 0, 6]), [2, 2, 2], 2, 1, 1));
  assert.deepEqual(k, [{ x: 0, y: 0, z: 1, yon: 5, etiket: 5 }, { x: 1, y: 1, z: 1, yon: 5, etiket: 6 }]);
});

test('ışın yürüyüşü: ilk çizilen etiketli voksel; gizlenen geçilir, ıskalayan ışın boş döner', () => {
  // 4 × 1 × 1: [0, 2, 0, 3]
  const e = new Uint8Array([0, 2, 0, 3]);
  const b = [4, 1, 1];
  const hepsi = () => true;
  assert.deepEqual(isinYuru(e, b, [-5, 0.5, 0.5], [1, 0, 0], hepsi), { etiket: 2, voksel: [1, 0, 0] });
  assert.deepEqual(isinYuru(e, b, [-5, 0.5, 0.5], [1, 0, 0], (x) => x !== 2), { etiket: 3, voksel: [3, 0, 0] });
  assert.deepEqual(isinYuru(e, b, [9, 0.5, 0.5], [-2, 0, 0], hepsi), { etiket: 3, voksel: [3, 0, 0] });
  assert.equal(isinYuru(e, b, [-5, 2, 0.5], [1, 0, 0], hepsi), null);
  assert.equal(isinYuru(e, b, [-5, 0.5, 0.5], [-1, 0, 0], hepsi), null);
  // Eğik ışın ve içeriden başlayan ışın.
  const k = new Uint8Array(27);
  k[2 + 2 * 3 + 2 * 9] = 7;
  assert.deepEqual(isinYuru(k, [3, 3, 3], [-1, -1.1, -0.9], [1, 1, 1], hepsi), { etiket: 7, voksel: [2, 2, 2] });
  assert.deepEqual(isinYuru(k, [3, 3, 3], [2.5, 2.5, 0.5], [0, 0, 1], hepsi), { etiket: 7, voksel: [2, 2, 2] });
  assert.equal(isinYuru(k, [3, 3, 3], [2.5, 2.5, 0.5], [0, 0, -1], hepsi), null);
});

test('kutuların birleşimi uçları kapsar; boş listede null', () => {
  assert.equal(kutulariBirlestir([]), null);
  assert.deepEqual(kutulariBirlestir([[2, 3, 4, 5, 6, 7]]), [2, 3, 4, 5, 6, 7]);
  assert.deepEqual(kutulariBirlestir([[2, 3, 4, 5, 6, 7], [0, 5, 1, 3, 9, 7], [4, 4, 4, 4, 4, 8]]), [0, 3, 1, 5, 9, 8]);
});

test('çerçeve uzaklığı: küp önden, yandan ve tam üstten bakışta sığar', () => {
  const kup = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) kup.push([x, y, z]);
  const t = Math.tan((35 / 2) * Math.PI / 180);
  // Önden: en yakın yüz z = 1'de; yarı boy 1.
  assert.ok(Math.abs(cerceveUzakligi(kup, [0, 0, 1], t, 1, 1) - (1 + 1 / t)) < 1e-9);
  // Geniş tuvalde dikey sığma belirler; dar tuvalde yatay.
  assert.ok(Math.abs(cerceveUzakligi(kup, [0, 0, 1], t, 2, 1) - (1 + 1 / t)) < 1e-9);
  assert.ok(Math.abs(cerceveUzakligi(kup, [0, 0, 1], t, 0.5, 1) - (1 + 1 / (t * 0.5))) < 1e-9);
  // Yandan ve tam üstten (yukarıya paralel bakış) aynı küp aynı uzaklıkta sığar.
  assert.ok(Math.abs(cerceveUzakligi(kup, [1, 0, 0], t, 1, 1) - (1 + 1 / t)) < 1e-9);
  assert.ok(Math.abs(cerceveUzakligi(kup, [0, 1, 0], t, 1, 1) - (1 + 1 / t)) < 1e-9);
  // Uzun ve yassı bir kutu: önden boyu, üstten derinliği sığdırılır.
  const kutu = [];
  for (const x of [-1, 1]) for (const y of [-3, 3]) for (const z of [-0.5, 0.5]) kutu.push([x, y, z]);
  assert.ok(Math.abs(cerceveUzakligi(kutu, [0, 0, 1], t, 1, 1) - (0.5 + 3 / t)) < 1e-9);
  assert.ok(Math.abs(cerceveUzakligi(kutu, [0, -1, 1e-3], t, 1, 1) - (3 + 1 / t)) < 1e-3);
  // Pay uzaklığı büyütür.
  assert.ok(cerceveUzakligi(kup, [0, 0, 1], t, 1) > cerceveUzakligi(kup, [0, 0, 1], t, 1, 1));
});
