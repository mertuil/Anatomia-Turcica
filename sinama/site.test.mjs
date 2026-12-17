// @ts-check
// Yayınlanan klasörün (site/) kurallara uyduğunu dosyalara bakarak sınar:
// dış sunucuya istek yok, adresler göreli, alt çizgi ya da noktayla başlayan
// ad yok, başvurulan her dosya yerinde. Tarayıcıdaki ağ sekmesi denetiminin
// yerini tutmaz; onu tamamlar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SONRADAN_INEN_KOD, dosyaListesi } from '../veri-hatti/dogrula.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(kok, 'site');
const dosyalar = dosyaListesi(site);
const oku = (/** @type {string} */ goreli) => readFileSync(path.join(site, goreli), 'utf8');

/** Kendi yazdığımız dosyalar (depoda tutulan kitaplıklar dışında) */
const kendi = dosyalar.filter((d) => !d.startsWith('kitaplik/') && /\.(html|css|js|svg|json)$/.test(d));
const kendiJs = kendi.filter((d) => d.endsWith('.js'));

const html = oku('index.html');
const haritaEslesme = html.match(/<script type="importmap">([\s\S]*?)<\/script>/);
/** @type {Record<string, string>} */
const iceAktarmaHaritasi = haritaEslesme ? JSON.parse(haritaEslesme[1]).imports : {};

/**
 * Bir dosyadaki içe aktarma adresleri: import ... from '...', export ... from
 * '...', import('...') ve JSDoc içindeki import('...') tür başvuruları.
 * @param {string} kaynak
 * @returns {string[]}
 */
function iceAktarilanlar(kaynak) {
  const adresler = new Set();
  for (const m of kaynak.matchAll(/\b(?:import|export)\b[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]/g)) adresler.add(m[1]);
  for (const m of kaynak.matchAll(/\bimport\s*['"]([^'"]+)['"]/g)) adresler.add(m[1]);
  for (const m of kaynak.matchAll(/\bimport\(\s*['"]([^'"]+)['"]\s*\)/g)) adresler.add(m[1]);
  return [...adresler];
}

/**
 * İçe aktarma adresini site/ içindeki dosyaya çözer; çözülemiyorsa null.
 * @param {string} adres @param {string} dosya İçe aktaran dosya (site/ klasörüne göre)
 * @returns {string | null}
 */
function coz(adres, dosya) {
  if (adres.startsWith('./') || adres.startsWith('../')) return path.posix.normalize(path.posix.join(path.posix.dirname(dosya), adres));
  for (const [onek, hedef] of Object.entries(iceAktarmaHaritasi)) {
    if (adres === onek) return path.posix.normalize(hedef);
    if (onek.endsWith('/') && adres.startsWith(onek)) return path.posix.normalize(hedef + adres.slice(onek.length));
  }
  return null;
}

test('site/ içinde alt çizgi ya da noktayla başlayan dosya ve klasör adı yok', () => {
  const kotu = dosyalar.filter((d) => d.split('/').some((parca) => parca.startsWith('_') || parca.startsWith('.')));
  assert.deepEqual(kotu, []);
});

test('index.html: bütün adresler göreli ve dosyalar yerinde', () => {
  const adresler = [...html.matchAll(/\b(?:src|href)\s*=\s*"([^"]*)"/g)].map((m) => m[1]);
  assert.ok(adresler.length >= 3, 'en azından simge, stil ve betik beklenir');
  for (const adres of adresler) {
    assert.ok(!/^[a-z][a-z0-9+.-]*:/i.test(adres) && !adres.startsWith('/'), `göreli olmalı: ${adres}`);
    const dosya = adres.split(/[?#]/)[0];
    assert.ok(existsSync(path.join(site, dosya)), `dosya yok: ${adres}`);
  }
  assert.ok(!/<base\b/i.test(html), '<base> kullanılmaz; sayfa alt klasörde de çalışmalı');
});

test('içe aktarma haritası depodaki kitaplığı gösterir', () => {
  assert.deepEqual(Object.keys(iceAktarmaHaritasi).sort(), ['three', 'three/addons/']);
  for (const hedef of Object.values(iceAktarmaHaritasi)) {
    assert.ok(hedef.startsWith('./'), `göreli olmalı: ${hedef}`);
    assert.ok(existsSync(path.join(site, hedef)), `yok: ${hedef}`);
  }
});

test('kendi modüllerimiz yalnız göreli dosyaları ve depodaki three.js\'i içe aktarır', () => {
  let sayi = 0;
  for (const dosya of kendiJs) {
    for (const adres of iceAktarilanlar(oku(dosya))) {
      const hedef = coz(adres, dosya);
      assert.ok(hedef, `${dosya}: çözülemeyen içe aktarma "${adres}"`);
      assert.ok(existsSync(path.join(site, hedef)) && statSync(path.join(site, hedef)).isFile(), `${dosya}: "${adres}" yerinde değil`);
      sayi++;
    }
  }
  assert.ok(sayi > 20);
});

test('sonradan inen modüller (kesit, eklem hareketleri) ilk açılışın içe aktarmalarına girmez', () => {
  // ana.js'ten durağan içe aktarmalarla (import ... from) ulaşılan dosyalar ilk açılışta iner.
  // Sonradan inenler yalnız import() ile yüklenir; açılış ölçüsü onları saymaz (dogrula.mjs).
  const durgun = (/** @type {string} */ kaynak) => [
    ...[...kaynak.matchAll(/^\s*(?:import|export)\b[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]/gm)].map((m) => m[1]),
    ...[...kaynak.matchAll(/^\s*import\s*['"]([^'"]+)['"]/gm)].map((m) => m[1]),
  ];
  const ulasilan = new Set(['js/ana.js']);
  const yigin = ['js/ana.js'];
  while (yigin.length) {
    const dosya = /** @type {string} */ (yigin.pop());
    for (const adres of durgun(oku(dosya))) {
      const hedef = coz(adres, dosya);
      if (hedef && hedef.startsWith('js/') && !ulasilan.has(hedef)) {
        ulasilan.add(hedef);
        yigin.push(hedef);
      }
    }
  }
  assert.ok(ulasilan.size > 10);
  for (const dosya of SONRADAN_INEN_KOD) {
    assert.ok(existsSync(path.join(site, dosya)), `${dosya} yok`);
    assert.ok(!ulasilan.has(dosya), `${dosya} ilk açılışta iner`);
  }
});

test('depodaki kitaplık kendi içinde tamdır: eksik dosyaya ya da dış adrese başvurmaz', () => {
  for (const dosya of dosyalar.filter((d) => d.startsWith('kitaplik/') && d.endsWith('.js'))) {
    for (const adres of iceAktarilanlar(oku(dosya))) {
      const hedef = coz(adres, dosya);
      assert.ok(hedef, `${dosya}: çözülemeyen içe aktarma "${adres}"`);
      assert.ok(existsSync(path.join(site, hedef)), `${dosya}: "${adres}" yerinde değil`);
    }
  }
});

test('kendi dosyalarımızdaki tam adresler yalnız tıklanınca açılan bağlantılar ve SVG ad alanıdır', () => {
  const izinli = new Set([
    'http://www.w3.org/2000/svg',
    'https://creativecommons.org/licenses/by/4.0/',
    'https://creativecommons.org/licenses/by-sa/4.0/',
    'https://creativecommons.org/licenses/by-nc/4.0/',
    'https://github.com/Z-Anatomy/Models-of-human-anatomy',
    'https://github.com/mertuil/Anatomia-Turcica',
    'https://github.com/mertuil/Anatomia-Turcica/issues/new',
    'https://mertocak.com/',
    'https://griujllywplokwbgprjk.supabase.co',
  ]);
  for (const dosya of kendi) {
    // Veri dosyaları (veri/ ve görüntüleme setlerinin kayıtları) kaynak adresini bağlantı olarak taşır
    if (dosya.startsWith('veri/') || /^goruntuleme\/[a-z0-9-]+\/set\.json$/.test(dosya)) continue;
    for (const m of oku(dosya).matchAll(/\b(?:https?:)?\/\/[a-z0-9][a-z0-9.-]*\.[a-z]{2,}[^\s'"`)<>]*/gi)) {
      assert.ok(izinli.has(m[0]), `${dosya}: beklenmeyen adres ${m[0]}`);
    }
  }
});

test('dış adresler yalnız kaynaklar sayfasında ve ayarlarda (hata bildirme) yazılır', () => {
  for (const dosya of kendiJs) {
    if (/https:\/\//.test(oku(dosya))) assert.ok(['js/kaynaklar.js', 'js/ayar.js'].includes(dosya), `${dosya}: dış adres`);
  }
});

test('yeni sekmede açılan her bağlantı açan sayfaya erişemez; dış bağlantılar başvuran bilgisi göndermez', () => {
  let sayi = 0;
  for (const dosya of kendiJs) {
    const kaynak = oku(dosya);
    for (const satir of kaynak.split('\n').filter((s) => s.includes("target: '_blank'"))) {
      // Depodaki bir dosyayı (kitaplik/...) açan bağlantıda noopener yeter; öbürleri dış adrestir.
      const yerel = /href: '(?!https?:)[^']*'/.test(satir);
      assert.match(satir, yerel ? /rel: 'noopener( noreferrer)?'/ : /rel: 'noopener noreferrer'/, `${dosya}: ${satir.trim()}`);
      sayi++;
    }
  }
  assert.ok(sayi >= 3, 'kaynaklar sayfası, kart ve menü');
});

test('kendi modüllerimizin hepsi tip denetimine girer (// @ts-check ile başlar)', () => {
  const betikler = ['sinama', 'veri-hatti'].flatMap((klasor) => dosyaListesi(path.join(kok, klasor)).filter((d) => d.endsWith('.mjs')).map((d) => path.join(kok, klasor, d)));
  for (const yol of [...kendiJs.map((d) => path.join(site, d)), ...betikler]) {
    assert.ok(readFileSync(yol, 'utf8').startsWith('// @ts-check'), `${path.relative(kok, yol)}: ilk satır "// @ts-check" olmalı`);
  }
});

test('stil dosyası dışarıdan bir şey çekmez', () => {
  for (const dosya of kendi.filter((d) => d.endsWith('.css'))) {
    const css = oku(dosya);
    assert.ok(!/@import/i.test(css), `${dosya}: @import kullanılmaz`);
    for (const m of css.matchAll(/url\(\s*['"]?([^'")]+)/gi)) {
      assert.ok(!/^([a-z][a-z0-9+.-]*:|\/)/i.test(m[1]) || m[1].startsWith('data:'), `${dosya}: göreli olmalı: ${m[1]}`);
    }
  }
});

test('veri ve model yalnız ayarlardaki taban adresinden indirilir', () => {
  for (const dosya of kendiJs) {
    const kaynak = oku(dosya);
    for (const m of kaynak.matchAll(/\bfetch\(\s*([^),]*)/g)) {
      assert.ok(['js/veri.js', 'js/model.js', 'js/bulut.js', 'sw.js'].includes(dosya), `${dosya}: beklenmeyen fetch`);
      assert.ok(!/['"`]/.test(m[1]), `${dosya}: fetch adresi sabit yazılmamalı: ${m[1]}`);
    }
    assert.ok(!/\b(XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b/.test(kaynak), `${dosya}: beklenmeyen ağ çağrısı`);
  }
});
