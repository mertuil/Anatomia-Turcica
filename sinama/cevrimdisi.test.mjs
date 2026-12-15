// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { acilisDosyalari } from '../veri-hatti/acilis.mjs';
import {
  CEKIRDEK_ONBELLEK,
  GORUNTU_ONBELLEK,
  cevrimdisiKur,
  eskiOnbellekler,
  onbellekAnahtari,
  onbellekStratejisi,
  swDesteklenir,
} from '../site/js/cevrimdisi.js';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const swKaynak = readFileSync(path.join(kok, 'site/sw.js'), 'utf8');

test('swDesteklenir: yalnız güvenli bağlamda ve destekleyen tarayıcıda etkindir', () => {
  const swVar = { serviceWorker: {} };
  assert.equal(swDesteklenir({ protocol: 'https:', hostname: 'anatomia.example' }, swVar), true);
  assert.equal(swDesteklenir({ protocol: 'http:', hostname: 'localhost' }, swVar), true);
  assert.equal(swDesteklenir({ protocol: 'http:', hostname: '127.0.0.1' }, swVar), true);
  assert.equal(swDesteklenir({ protocol: 'http:', hostname: 'example.com' }, swVar), false);
  assert.equal(swDesteklenir({ protocol: 'file:', hostname: '' }, swVar), false);
  assert.equal(swDesteklenir({ protocol: 'https:', hostname: 'anatomia.example' }, {}), false);
  assert.equal(swDesteklenir({ protocol: 'https:', hostname: 'anatomia.example' }, null), false);
});

test('onbellekAnahtari: sorguyu ve karmayı atar, kök dizini index.html yapar, kapsam dışını reddeder', () => {
  const kokKapsam = 'https://example.org/';
  const altKapsam = 'https://example.org/anatomia/';
  assert.equal(onbellekAnahtari('https://example.org/js/ana.js?v=0.1.0#b', kokKapsam), 'https://example.org/js/ana.js');
  assert.equal(onbellekAnahtari('https://example.org/?dil=en&yapi=femur', kokKapsam), 'https://example.org/index.html');
  assert.equal(onbellekAnahtari('https://example.org/anatomia/?taslak=1', altKapsam), 'https://example.org/anatomia/index.html');
  assert.equal(onbellekAnahtari('https://example.org/anatomia/veri/yapilar.json?v=0.1.0', altKapsam), 'https://example.org/anatomia/veri/yapilar.json');
  assert.equal(onbellekAnahtari('https://other.example/js/ana.js', kokKapsam), null);
  assert.equal(onbellekAnahtari('https://example.org/baska/dosya.js', altKapsam), null);
});

test('onbellekStratejisi: varlık türüne göre ağ-önce veya önbellek-önce ile doğru kasayı seçer', () => {
  assert.deepEqual(onbellekStratejisi('index.html', true), { strateji: 'ag-once', onbellek: CEKIRDEK_ONBELLEK });
  assert.deepEqual(onbellekStratejisi('js/ana.js', false), { strateji: 'ag-once', onbellek: CEKIRDEK_ONBELLEK });
  assert.deepEqual(onbellekStratejisi('veri/kartlar.json', false), { strateji: 'ag-once', onbellek: CEKIRDEK_ONBELLEK });
  assert.deepEqual(onbellekStratejisi('goruntuleme/mr-diz-nc/set.json', false), { strateji: 'ag-once', onbellek: CEKIRDEK_ONBELLEK });
  assert.deepEqual(onbellekStratejisi('modeller/iskelet-hafif.glb', false), { strateji: 'onbellek-once', onbellek: CEKIRDEK_ONBELLEK });
  assert.deepEqual(onbellekStratejisi('modeller/levha/femur-on.webp', false), { strateji: 'onbellek-once', onbellek: CEKIRDEK_ONBELLEK });
  assert.deepEqual(onbellekStratejisi('kitaplik/three/build/three.module.js', false), { strateji: 'onbellek-once', onbellek: CEKIRDEK_ONBELLEK });
  assert.deepEqual(onbellekStratejisi('goruntuleme/vh-kadin-kesit/a/0001.webp', false), { strateji: 'onbellek-once', onbellek: GORUNTU_ONBELLEK });
  assert.deepEqual(onbellekStratejisi('goruntuleme/bt-govde/0000.bin', false), { strateji: 'onbellek-once', onbellek: GORUNTU_ONBELLEK });
});

test('eskiOnbellekler: yalnız eski Anatomia Turcica önbelleklerini temizler', () => {
  const sonuc = eskiOnbellekler([
    CEKIRDEK_ONBELLEK,
    GORUNTU_ONBELLEK,
    'anatomia-turcica-cekirdek-v0',
    'anatomia-turcica-goruntu-v0',
    'baska-uygulama-v1',
  ]);
  assert.deepEqual(sonuc, ['anatomia-turcica-cekirdek-v0', 'anatomia-turcica-goruntu-v0']);
});

test('sw.js ACILIS_DOSYALARI listesi veri-hatti/acilis.mjs çıktısı ile birebir eşleşir', () => {
  const match = swKaynak.match(/const ACILIS_DOSYALARI = (\[[\s\S]*?\]);/);
  assert.ok(match, 'ACILIS_DOSYALARI bulunamadı');
  /** @type {string[]} */
  const swListesi = vm.runInNewContext(match[1]);
  const { dosyalar, hatalar } = acilisDosyalari(path.join(kok, 'site'));
  assert.deepEqual(hatalar, []);
  assert.equal(new Set(swListesi).size, swListesi.length, 'sw.js yinelenen dosya içermemeli');
  assert.deepEqual([...swListesi].sort(), [...dosyalar].sort());
});

test('sw.js yaşam döngüsü: kurulum, temizlik, çevrimdışı gezinme ve önbellek stratejileri', async () => {
  /** @type {Map<string, Map<string, any>>} */
  const kasalar = new Map([
    ['anatomia-turcica-cekirdek-v0', new Map()],
    ['baska-kasa', new Map()],
  ]);
  /** @type {Map<string, Function>} */
  const dinleyiciler = new Map();
  let skipWaitingSayisi = 0;
  let claimSayisi = 0;
  let agCevrimdisi = false;
  /** @type {string[]} */
  const agIstekleri = [];

  const yapYanit = (/** @type {string} */ govde, status = 200, type = 'basic') => ({
    ok: status >= 200 && status < 300,
    status,
    type,
    govde,
    clone() {
      return yapYanit(govde, status, type);
    },
  });

  const sahteSelf = {
    registration: { scope: 'https://example.org/atlas/' },
    addEventListener(/** @type {string} */ ad, /** @type {Function} */ fn) {
      dinleyiciler.set(ad, fn);
    },
    async skipWaiting() {
      skipWaitingSayisi++;
    },
    clients: {
      async claim() {
        claimSayisi++;
      },
    },
  };

  const sahteCaches = {
    async open(/** @type {string} */ ad) {
      if (!kasalar.has(ad)) kasalar.set(ad, new Map());
      const depo = /** @type {Map<string, any>} */ (kasalar.get(ad));
      return {
        async put(/** @type {string} */ anahtar, /** @type {any} */ yanit) {
          depo.set(anahtar, yanit);
        },
        async match(/** @type {string} */ anahtar) {
          return depo.get(anahtar) ?? undefined;
        },
      };
    },
    async keys() {
      return [...kasalar.keys()];
    },
    async delete(/** @type {string} */ ad) {
      return kasalar.delete(ad);
    },
  };

  const sahteFetch = async (/** @type {string | { url: string }} */ girdi) => {
    const url = typeof girdi === 'string' ? girdi : girdi.url;
    agIstekleri.push(url);
    if (agCevrimdisi) throw new Error('offline');
    return yapYanit(`net:${url}`);
  };

  vm.runInNewContext(swKaynak, {
    self: sahteSelf,
    caches: sahteCaches,
    fetch: sahteFetch,
    URL,
  });

  const bekle = async (/** @type {string} */ ad, /** @type {Record<string, unknown>} */ ek = {}) => {
    /** @type {Promise<unknown>[]} */
    const isler = [];
    const fn = dinleyiciler.get(ad);
    assert.ok(fn, `${ad} dinleyicisi yok`);
    fn({
      ...ek,
      waitUntil(/** @type {Promise<unknown>} */ p) {
        isler.push(p);
      },
    });
    await Promise.all(isler);
  };

  // 1. Kurulum: 53 açılış dosyası önbelleğe alınır
  await bekle('install');
  assert.equal(skipWaitingSayisi, 1);
  const cekirdek = kasalar.get(CEKIRDEK_ONBELLEK);
  assert.ok(cekirdek);
  assert.equal(cekirdek.size, acilisDosyalari(path.join(kok, 'site')).dosyalar.length);
  assert.ok(cekirdek.has('https://example.org/atlas/index.html'));
  assert.ok(cekirdek.has('https://example.org/atlas/veri/yapilar.json'));
  assert.ok(cekirdek.has('https://example.org/atlas/modeller/iskelet-hafif.glb'));

  // 2. Etkinleştirme: eski önbellek silinir, başka uygulamanın önbelleği kalır
  await bekle('activate');
  assert.equal(claimSayisi, 1);
  assert.equal(kasalar.has('anatomia-turcica-cekirdek-v0'), false);
  assert.equal(kasalar.has('baska-kasa'), true);

  /** @returns {Promise<any>} */
  const istekAt = async (/** @type {{ url: string, method?: string, mode?: string, range?: boolean }} */ ayar) => {
    /** @type {Promise<any> | null} */
    let yanitSozu = null;
    const fn = dinleyiciler.get('fetch');
    assert.ok(fn);
    fn({
      request: {
        url: ayar.url,
        method: ayar.method ?? 'GET',
        mode: ayar.mode ?? 'cors',
        headers: { has: (/** @type {string} */ k) => Boolean(ayar.range && k.toLowerCase() === 'range') },
      },
      respondWith(/** @type {Promise<any>} */ p) {
        yanitSozu = p;
      },
    });
    return yanitSozu ? await yanitSozu : null;
  };

  // 3. Çevrimdışı gezinme ve ?v= sürümüyle veri isteği önbellekten döner
  agCevrimdisi = true;
  const gezintiYaniti = await istekAt({ url: 'https://example.org/atlas/?dil=en&yapi=femur', mode: 'navigate' });
  assert.ok(gezintiYaniti);
  assert.equal(gezintiYaniti.govde, 'net:https://example.org/atlas/index.html');

  const veriYaniti = await istekAt({ url: 'https://example.org/atlas/veri/yapilar.json?v=0.1.0' });
  assert.ok(veriYaniti);
  assert.equal(veriYaniti.govde, 'net:https://example.org/atlas/veri/yapilar.json');

  // 4. Önbellek-önce: model önbellekten ağa çıkmadan döner
  const oncekiSayi = agIstekleri.length;
  const modelYaniti = await istekAt({ url: 'https://example.org/atlas/modeller/iskelet-hafif.glb?v=0.1.0' });
  assert.ok(modelYaniti);
  assert.equal(modelYaniti.govde, 'net:https://example.org/atlas/modeller/iskelet-hafif.glb');
  assert.equal(agIstekleri.length, oncekiSayi);

  // 5. İlk kez çekilen görüntüleme kesiti önce ağdan alınıp görüntü önbelleğine yazılır, sonra çevrimdışı döner
  agCevrimdisi = false;
  const kesit1 = await istekAt({ url: 'https://example.org/atlas/goruntuleme/vh-kadin-kesit/a/0001.webp?v=0.1.0' });
  assert.ok(kesit1);
  assert.equal(kesit1.govde, 'net:https://example.org/atlas/goruntuleme/vh-kadin-kesit/a/0001.webp?v=0.1.0');
  assert.ok(kasalar.get(GORUNTU_ONBELLEK)?.has('https://example.org/atlas/goruntuleme/vh-kadin-kesit/a/0001.webp'));

  agCevrimdisi = true;
  const kesit2 = await istekAt({ url: 'https://example.org/atlas/goruntuleme/vh-kadin-kesit/a/0001.webp?v=0.1.0' });
  assert.ok(kesit2);
  assert.equal(kesit2.govde, kesit1.govde);

  // 6. Dış köken, kapsam dışı, POST ve Range istekleri tutulmaz
  assert.equal(await istekAt({ url: 'https://other.example/atlas/index.html' }), null);
  assert.equal(await istekAt({ url: 'https://example.org/baska/x.js' }), null);
  assert.equal(await istekAt({ url: 'https://example.org/atlas/veri/yapilar.json', method: 'POST' }), null);
  assert.equal(await istekAt({ url: 'https://example.org/atlas/goruntuleme/bt-govde/0000.bin', range: true }), null);
});

test('cevrimdisiKur: çevrimdışı/çevrimiçi ve yeni sürüm olaylarında kullanıcıya bilgi verir', async () => {
  /** @type {[string | null, number | undefined][]} */
  const bildirimler = [];
  /** @type {Map<string, Function>} */
  const pencereOlaylari = new Map();
  /** @type {Map<string, Function>} */
  const kayitOlaylari = new Map();
  /** @type {Map<string, Function>} */
  const yeniOlaylari = new Map();
  const yeniWorker = {
    state: 'installing',
    addEventListener(/** @type {string} */ ad, /** @type {Function} */ fn) {
      yeniOlaylari.set(ad, fn);
    },
  };
  const kayit = {
    installing: yeniWorker,
    addEventListener(/** @type {string} */ ad, /** @type {Function} */ fn) {
      kayitOlaylari.set(ad, fn);
    },
  };

  let registered = null;
  await cevrimdisiKur({
    bildir: (m, s) => bildirimler.push([m, s]),
    t: (k) => k,
    pencere: {
      addEventListener(/** @type {string} */ ad, /** @type {Function} */ fn) {
        pencereOlaylari.set(ad, fn);
      },
    },
    tarayici: {
      onLine: false,
      serviceWorker: {
        controller: {},
        async register(/** @type {string} */ adres, /** @type {{ scope: string }} */ secenek) {
          registered = [adres, secenek];
          return kayit;
        },
      },
    },
    konum: { protocol: 'https:', hostname: 'anatomia.example' },
  });

  assert.deepEqual(registered, ['./sw.js', { scope: './' }]);
  assert.deepEqual(bildirimler[0], ['ag.cevrimdisi', 5000]);

  pencereOlaylari.get('online')?.();
  assert.deepEqual(bildirimler[1], ['ag.cevrimici', 3000]);

  kayitOlaylari.get('updatefound')?.();
  yeniWorker.state = 'installed';
  yeniOlaylari.get('statechange')?.();
  assert.deepEqual(bildirimler[2], ['ag.guncelleme', 6000]);
});
