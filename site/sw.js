// @ts-check
// Çevrimdışı çalışma için klasik Service Worker (9. faz): derleme adımı olmadan
// açılış dosyalarını önbelleğe alır, ziyaret edilen modelleri, veriyi ve görüntüleri
// kapsama özel önbelleklerde saklar.

const ONBELLEK_SURUMU = 'v1';
const ONBELLEK_ONEKI = 'anatomia-turcica-';
const CEKIRDEK_ONBELLEK = `${ONBELLEK_ONEKI}cekirdek-${ONBELLEK_SURUMU}`;
const GORUNTU_ONBELLEK = `${ONBELLEK_ONEKI}goruntu-${ONBELLEK_SURUMU}`;

/** İlk açılışta indirilen dosyalar (veri-hatti/acilis.mjs listesi ile birebir eşleşir). */
const ACILIS_DOSYALARI = [
  'index.html',
  'gorsel/simge.svg',
  'manifest.webmanifest',
  'gorsel/simge-apple.png',
  'css/ana.css',
  'js/tema-ilk.js',
  'js/ana.js',
  'kitaplik/three/build/three.module.js',
  'js/adres.js',
  'js/ayar.js',
  'js/arama.js',
  'js/depo.js',
  'js/dil.js',
  'js/dom.js',
  'js/gorunum.js',
  'js/hata-bildir.js',
  'js/isaret.js',
  'js/bolge.js',
  'js/isaret-arayuz.js',
  'js/kabuk-arayuz.js',
  'js/kart.js',
  'js/karsilastirma-arayuz.js',
  'js/katman.js',
  'js/katman-arayuz.js',
  'js/kaynaklar.js',
  'js/hakkinda.js',
  'js/liste-arayuz.js',
  'js/model.js',
  'js/quiz-arayuz.js',
  'js/sahne.js',
  'js/sahneler.js',
  'js/sahneler-arayuz.js',
  'js/cubuk-arayuz.js',
  'js/tema.js',
  'js/rehber-arayuz.js',
  'js/veri.js',
  'js/yapisma.js',
  'js/yapisma-arayuz.js',
  'js/cevrimdisi.js',
  'kitaplik/three/examples/jsm/controls/OrbitControls.js',
  'js/ders-arayuz.js',
  'js/ders.js',
  'js/quiz.js',
  'js/yol.js',
  'kitaplik/three/examples/jsm/loaders/GLTFLoader.js',
  'kitaplik/three/examples/jsm/libs/meshopt_decoder.module.js',
  'kitaplik/three/examples/jsm/utils/BufferGeometryUtils.js',
  'kitaplik/three/examples/jsm/utils/SkeletonUtils.js',
  'js/liste.js',
  'kitaplik/three/build/three.core.js',
  'veri/yapilar.json',
  'veri/adlar.json',
  'modeller/iskelet-hafif.glb',
];

const sw = /** @type {any} */ (self);

/** @param {string} istekAdresi */
function anahtarKur(istekAdresi) {
  let kapsam;
  let adres;
  try {
    kapsam = new URL(sw.registration.scope);
    adres = new URL(istekAdresi, kapsam);
  } catch {
    return null;
  }
  if (adres.origin !== kapsam.origin) return null;
  if (!adres.pathname.startsWith(kapsam.pathname)) return null;
  adres.search = '';
  adres.hash = '';
  if (adres.pathname === kapsam.pathname || adres.pathname.endsWith('/')) {
    const kokAnahtar = new URL('index.html', adres.href).href;
    return { anahtar: kokAnahtar, goreli: 'index.html' };
  }
  const goreli = adres.pathname.slice(kapsam.pathname.length);
  return { anahtar: adres.href, goreli };
}

/** @param {string} goreli @param {boolean} gezinmeMi */
function hedefOnbellek(goreli, gezinmeMi) {
  if (gezinmeMi) return { strateji: 'ag-once', onbellek: CEKIRDEK_ONBELLEK };
  if (goreli.startsWith('goruntuleme/') && !goreli.endsWith('.json')) {
    return { strateji: 'onbellek-once', onbellek: GORUNTU_ONBELLEK };
  }
  if (goreli.startsWith('kitaplik/') || goreli.startsWith('modeller/') || goreli.startsWith('gorsel/')) {
    return { strateji: 'onbellek-once', onbellek: CEKIRDEK_ONBELLEK };
  }
  return { strateji: 'ag-once', onbellek: CEKIRDEK_ONBELLEK };
}

/** @param {Response | undefined} yanit */
function saklanabilir(yanit) {
  return Boolean(yanit && yanit.ok && yanit.status === 200 && yanit.type === 'basic' && !yanit.redirected);
}

/** @param {string} anahtar @param {string} onbellekAdi @param {Response} yanit */
async function onbellegeYaz(anahtar, onbellekAdi, yanit) {
  try {
    const kasa = await caches.open(onbellekAdi);
    await kasa.put(anahtar, yanit);
  } catch {
    // Depolama kotası aşılırsa yanıt yine kullanıcıya döner.
  }
}

/** @param {Request} istek @param {{ anahtar: string, goreli: string }} bilgi @param {string} onbellekAdi @param {boolean} gezinmeMi */
async function agOnceYanitla(istek, bilgi, onbellekAdi, gezinmeMi) {
  try {
    const yanit = await fetch(istek);
    if (saklanabilir(yanit)) await onbellegeYaz(bilgi.anahtar, onbellekAdi, yanit.clone());
    return yanit;
  } catch (agHatasi) {
    const kasa = await caches.open(onbellekAdi);
    const kayit = await kasa.match(bilgi.anahtar);
    if (kayit) return kayit;
    if (gezinmeMi && (!bilgi.goreli.includes('.') || bilgi.goreli.endsWith('.html'))) {
      const anaSayfa = await kasa.match(new URL('index.html', sw.registration.scope).href);
      if (anaSayfa) return anaSayfa;
    }
    throw agHatasi;
  }
}

/** @param {Request} istek @param {{ anahtar: string, goreli: string }} bilgi @param {string} onbellekAdi */
async function onbellekOnceYanitla(istek, bilgi, onbellekAdi) {
  const kasa = await caches.open(onbellekAdi);
  const kayit = await kasa.match(bilgi.anahtar);
  if (kayit) return kayit;
  const yanit = await fetch(istek);
  if (saklanabilir(yanit)) await onbellegeYaz(bilgi.anahtar, onbellekAdi, yanit.clone());
  return yanit;
}

sw.addEventListener('install', (/** @type {any} */ olay) => {
  olay.waitUntil(
    (async () => {
      const kasa = await caches.open(CEKIRDEK_ONBELLEK);
      const kapsam = sw.registration.scope;
      await Promise.all(
        ACILIS_DOSYALARI.map(async (goreli) => {
          const tamAdres = new URL(goreli, kapsam).href;
          try {
            const yanit = await fetch(tamAdres);
            if (saklanabilir(yanit)) await kasa.put(tamAdres, yanit);
          } catch {
            // Tek bir açılış dosyasının anlık hatası diğerlerinin saklanmasını engellemesin.
          }
        }),
      );
      await sw.skipWaiting();
    })(),
  );
});

sw.addEventListener('activate', (/** @type {any} */ olay) => {
  olay.waitUntil(
    (async () => {
      const adlar = await caches.keys();
      await Promise.all(
        adlar
          .filter((ad) => ad.startsWith(ONBELLEK_ONEKI) && ad !== CEKIRDEK_ONBELLEK && ad !== GORUNTU_ONBELLEK)
          .map((ad) => caches.delete(ad)),
      );
      await sw.clients.claim();
    })(),
  );
});

sw.addEventListener('fetch', (/** @type {any} */ olay) => {
  const istek = olay.request;
  if (!istek || istek.method !== 'GET') return;
  if (istek.headers && istek.headers.has('range')) return;
  const bilgi = anahtarKur(istek.url);
  if (!bilgi) return;
  const gezinmeMi = istek.mode === 'navigate';
  const { strateji, onbellek } = hedefOnbellek(bilgi.goreli, gezinmeMi);
  olay.respondWith(
    strateji === 'onbellek-once'
      ? onbellekOnceYanitla(istek, bilgi, onbellek)
      : agOnceYanitla(istek, bilgi, onbellek, gezinmeMi),
  );
});
