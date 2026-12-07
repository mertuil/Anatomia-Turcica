// @ts-check
// Açık ve koyu görünüm: seçimin çözülmesi ve saklanması (tema.js), açılışta çalışan
// betiğin (tema-ilk.js) aynı anahtarı ve renkleri kullanması, stil dosyasında her rengin
// iki görünümde de tanımlı olması.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AYAR } from '../site/js/ayar.js';
import { TEMA_ANAHTARI, TEMA_RENGI, saklanacakTema, temaCoz } from '../site/js/tema.js';

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const oku = (/** @type {string} */ goreli) => readFileSync(path.join(site, goreli), 'utf8');

test('kayıtlı seçim cihazın tercihinden önce gelir; kayıt yoksa ya da bozuksa cihaz izlenir', () => {
  assert.equal(temaCoz('acik', false), 'acik');
  assert.equal(temaCoz('koyu', true), 'koyu');
  assert.equal(temaCoz(null, true), 'acik');
  assert.equal(temaCoz(null, false), 'koyu');
  assert.equal(temaCoz('mor', true), 'acik');
  assert.equal(temaCoz(42, false), 'koyu');
});

test('cihazın tercihiyle aynı seçim saklanmaz: görünüm yeniden cihazı izler', () => {
  assert.equal(saklanacakTema('acik', true), null);
  assert.equal(saklanacakTema('koyu', false), null);
  assert.equal(saklanacakTema('acik', false), 'acik');
  assert.equal(saklanacakTema('koyu', true), 'koyu');
});

test('açılış betiği tema.js ile aynı saklama anahtarını ve renkleri kullanır', () => {
  const ilk = oku('js/tema-ilk.js');
  assert.ok(ilk.includes(`'${AYAR.depoOneki}${TEMA_ANAHTARI}'`), 'saklama anahtarı farklı');
  assert.ok(ilk.includes(`'${TEMA_RENGI.acik}'`) && ilk.includes(`'${TEMA_RENGI.koyu}'`), 'çubuk renkleri farklı');
  assert.ok(!/\bimport\b|\bexport\b/.test(ilk), 'açılış betiği modül değildir');
});

test('index.html açılış betiğini stil dosyasından sonra, modülden önce okur', () => {
  const html = oku('index.html');
  const stil = html.indexOf('href="css/ana.css"');
  const ilk = html.indexOf('<script src="js/tema-ilk.js"></script>');
  const modul = html.indexOf('<script type="module"');
  assert.ok(stil > 0 && ilk > stil && modul > ilk);
  assert.ok(html.indexOf('name="theme-color"') < ilk, 'betik çubuk rengini değiştirebilsin diye meta önce gelir');
  assert.match(html, /<meta name="color-scheme" content="dark light">/);
  assert.match(html, new RegExp(`<meta name="theme-color" content="${TEMA_RENGI.koyu}">`));
});

/**
 * Stil dosyasındaki bir bloğun değişkenleri.
 * @param {string} css @param {string} secici
 * @returns {Map<string, string>}
 */
function degiskenler(css, secici) {
  const bas = css.indexOf(`${secici} {`);
  assert.ok(bas >= 0, `${secici} bloğu yok`);
  const govde = css.slice(bas, css.indexOf('\n}', bas));
  return new Map([...govde.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

test('her renk değişkeni açık görünümde de tanımlıdır; renkler yalnız değişkenlerdedir', () => {
  const css = oku('css/ana.css');
  const koyu = degiskenler(css, ':root');
  const acik = degiskenler(css, ':root[data-tema="acik"]');
  // Karşılaştırma, kas yapışma alanı, kemik işareti ve kas çizgisi renkleri modeldeki renklerle aynıdır; iki görünümde de değişmez.
  const ortak = new Set([
    '--renk-a', '--renk-b', '--renk-origo', '--renk-insersiyo', '--renk-tutunma', '--renk-belirsiz', '--renk-isaret', '--renk-isaret-kenar',
    '--renk-rol-ana', '--renk-rol-baslatici', '--renk-rol-yardimci', '--renk-rol-stabilizator',
  ]);
  const renkMi = (/** @type {string} */ d) => /#[0-9a-f]{3,8}\b|rgba?\(/i.test(d);
  const renkler = [...koyu].filter(([ad, deger]) => renkMi(deger) && !ortak.has(ad)).map(([ad]) => ad);
  assert.ok(renkler.length > 20);
  for (const ad of renkler) assert.ok(acik.has(ad), `açık görünümde yok: ${ad}`);
  for (const ad of acik.keys()) assert.ok(koyu.has(ad), `koyu görünümde yok: ${ad}`);
  assert.equal(acik.get('--zemin-2'), TEMA_RENGI.acik, 'üst çubuk rengi tarayıcı çubuğuyla aynı');
  assert.equal(koyu.get('--zemin-2'), TEMA_RENGI.koyu);

  // İki :root bloğu dışında sabit renk yazılmaz: yoksa açık görünümde koyu kalır.
  const disari = css.replace(/:root(\[data-tema="acik"\])? \{[\s\S]*?\n\}/g, '');
  const sabit = [...disari.matchAll(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi)].map((m) => m[0]);
  assert.deepEqual(sabit, []);
});
