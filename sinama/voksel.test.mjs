// @ts-check
// Voksel görünümünün saf mantığı (site/js/voksel.js).
import assert from 'node:assert/strict';
import test from 'node:test';
import { EKSEN_SINIRI, disHucreler, hucreCoz, hucreOrtasi, izgaraKur, yuzeyHucreleri } from '../site/js/voksel.js';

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
