// @ts-check
// Kesit, eklem hareketi ve küp görünümü panellerinin metinleri (site/js/arac-dil.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARAC_METINLERI, aracCevirisi } from '../site/js/arac-dil.js';
import { DUZLEM_SIRASI } from '../site/js/kesit.js';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ARAYUZLER = ['site/js/kesit-arayuz.js', 'site/js/hareket-arayuz.js', 'site/js/voksel-arayuz.js'];

/** @param {string} metin */
const yerTutucular = (metin) => [...metin.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test('iki dilde aynı anahtarlar ve yer tutucular var, metin boş değil', () => {
  assert.deepEqual(Object.keys(ARAC_METINLERI.en).sort(), Object.keys(ARAC_METINLERI.tr).sort());
  for (const [anahtar, metin] of Object.entries(ARAC_METINLERI.tr)) {
    assert.ok(metin.trim() && ARAC_METINLERI.en[anahtar].trim(), anahtar);
    assert.deepEqual(yerTutucular(ARAC_METINLERI.en[anahtar]), yerTutucular(metin), anahtar);
  }
});

test('panellerde kullanılan her anahtar tanımlı, tanımlı her anahtar kullanılıyor', () => {
  const kullanilan = new Set();
  for (const dosya of ARAYUZLER) {
    const kaynak = readFileSync(path.join(kok, dosya), 'utf8');
    for (const m of kaynak.matchAll(/'((?:kesit|hareket|voksel)\.[a-zA-Z]+)'/g)) kullanilan.add(m[1]);
  }
  // Adı çalışma anında kurulanlar
  for (const tur of DUZLEM_SIRASI) kullanilan.add(`kesit.${tur}`);
  for (const yan of ['sag', 'sol']) kullanilan.add(`hareket.${yan}`);
  for (const boy of ['kaba', 'orta', 'ince']) kullanilan.add(`voksel.${boy}`);
  const tanimli = new Set(Object.keys(ARAC_METINLERI.tr));
  assert.deepEqual([...kullanilan].filter((k) => !tanimli.has(k)), [], 'tanımsız');
  assert.deepEqual([...tanimli].filter((k) => !kullanilan.has(k)), [], 'kullanılmayan');
});

test('aracCevirisi yer tutucuları doldurur, bilinmeyen dilde Türkçeye düşer', () => {
  const m = aracCevirisi('en');
  assert.equal(m('hareket.kaynak', { eser: 'X', sayfa: '5' }), 'Source: X, p. 5');
  assert.equal(aracCevirisi(/** @type {any} */ ('de'))('kesit.duzlem'), 'Düzlem');
});
