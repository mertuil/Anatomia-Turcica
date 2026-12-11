// @ts-check
// Çizimlerin küçük resimleri (belgeler/KARARLAR.md, 339): Çizimler ekranının kataloğunda her
// çizimin solunda duran küçük resmi üretir. Her çizim sayfanın kendi çizim koduyla, başsız
// Chrome'da, sayfada olduğu gibi modellerden çizilir. Çizimin tuvalinden (adlar, çizgiler ve
// noktalar tuvalde değildir, ayrı katmandadır) boş kenarlar kesilir; resim uzun kenarı ENUZUN
// pikseli geçmeyecek biçimde küçültülür ve site/modeller/levha/<çizim>.webp olarak yazılır.
//
// Kullanım (depo kökünde):  node veri-hatti/levha-resimleri.mjs [çizim kimliği ...]
//   Kimlik verilmezse bütün çizimler yeniden çizilir ve listede olmayan eski resimler silinir.
//   Chrome'un yeri CHROME ortam değişkeniyle değiştirilebilir.
//
// Gerekenler: Node.js 22 (yerleşik WebSocket) ve Google Chrome. Betik site/ klasörünü kendi
// küçük sunucusuyla yalnız bu bilgisayara (127.0.0.1) sunar; dışarıya istek atılmaz.
//
// Resimler çizildikleri modellerin türevidir; onların lisansını (CC BY-SA 4.0) ve atıflarını
// taşır (LISANSLAR.md, 3. bölüm). Betik sonunda çizimlere giren modellerin atıflarını yazar.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { levhaResmiAdi } from '../site/js/ayar.js';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(kok, 'site');
/** Resimlerin klasörü: modellerin yanında (site/modeller/levha/). */
const MODEL_KLASORU = path.join(site, 'modeller');
/** Küçük resmin uzun kenarı (piksel): katalogda 48 CSS pikselidir; üç kat yoğun ekranda da keskin kalır. */
export const ENUZUN = 144;
/** WebP kalitesi (0-1). */
const KALITE = 0.82;
/** Bir çizimin hazırlanması için en uzun bekleme (ms). */
const SURE = 120_000;
/** Çizimler masaüstü boyunda, iki kat yoğun ekranda çizilir: tuval resmin birkaç katı büyüklüktedir. */
const EKRAN = { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false };
const CHROME = process.env.CHROME
  ?? (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');

/** @type {Record<string, string>} */
const TURLER = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
};

const uyu = (/** @type {number} */ ms) => new Promise((r) => setTimeout(r, ms));

/** site/ klasörünü 127.0.0.1'de, işletim sisteminin verdiği kapıda sunar. @returns {Promise<http.Server>} */
function sunucuAc() {
  const sunucu = http.createServer((istek, yanit) => {
    const adres = new URL(istek.url ?? '/', 'http://127.0.0.1');
    let goreli = decodeURIComponent(adres.pathname);
    if (goreli.endsWith('/')) goreli += 'index.html';
    const yol = path.normalize(path.join(site, goreli));
    if (!yol.startsWith(site + path.sep) || !existsSync(yol) || !statSync(yol).isFile()) {
      yanit.writeHead(404).end();
      return;
    }
    yanit.writeHead(200, { 'Content-Type': TURLER[path.extname(yol)] ?? 'application/octet-stream', 'Cache-Control': 'max-age=3600' });
    yanit.end(readFileSync(yol));
  });
  return new Promise((coz) => sunucu.listen(0, '127.0.0.1', () => coz(sunucu)));
}

/**
 * Chrome'u ayrı bir profille başsız açar ve DevTools'a bağlanır.
 * @param {string} profil
 */
async function chromeAc(profil) {
  const surec = spawn(CHROME, [
    '--headless=new', `--user-data-dir=${profil}`, '--remote-debugging-port=0', '--window-size=1440,900',
    '--hide-scrollbars', '--mute-audio', '--no-first-run', '--no-default-browser-check', '--disable-features=Translate',
    '--lang=tr-TR', '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows', 'about:blank',
  ], { stdio: 'ignore' });
  surec.on('error', (hata) => { console.error(`Chrome açılamadı (${CHROME}): ${hata.message}`); });
  const kapiDosyasi = path.join(profil, 'DevToolsActivePort');
  let kapi = '';
  for (let i = 0; i < 300 && !kapi; i++) {
    if (existsSync(kapiDosyasi)) kapi = readFileSync(kapiDosyasi, 'utf8').split('\n')[0].trim();
    if (!kapi) await uyu(100);
  }
  if (!kapi) throw new Error(`Chrome açılmadı: ${CHROME}`);
  /** @type {string | undefined} */
  let wsAdresi;
  for (let i = 0; i < 100 && !wsAdresi; i++) {
    try {
      const hedefler = /** @type {{ type: string, webSocketDebuggerUrl: string }[]} */ (await (await fetch(`http://127.0.0.1:${kapi}/json/list`)).json());
      wsAdresi = hedefler.find((h) => h.type === 'page')?.webSocketDebuggerUrl;
    } catch { /* henüz hazır değil */ }
    if (!wsAdresi) await uyu(100);
  }
  if (!wsAdresi) throw new Error('Chrome sayfası bulunamadı');
  const ws = new WebSocket(wsAdresi);
  await new Promise((coz, red) => {
    ws.addEventListener('open', coz, { once: true });
    ws.addEventListener('error', () => red(new Error('DevTools bağlantısı kurulamadı')), { once: true });
  });
  let sayac = 0;
  /** @type {Map<number, { coz: (s: any) => void, red: (h: Error) => void }>} */
  const bekleyen = new Map();
  /** @type {Set<(m: any) => void>} */
  const dinleyiciler = new Set();
  ws.addEventListener('message', (olay) => {
    const m = JSON.parse(String(olay.data));
    const b = m.id ? bekleyen.get(m.id) : undefined;
    if (b) {
      bekleyen.delete(m.id);
      if (m.error) b.red(new Error(m.error.message));
      else b.coz(m.result);
    } else if (m.method) for (const f of dinleyiciler) f(m);
  });
  /** @param {string} yontem @param {Record<string, unknown>} [degerler] @returns {Promise<any>} */
  const cdp = (yontem, degerler = {}) => {
    const id = ++sayac;
    ws.send(JSON.stringify({ id, method: yontem, params: degerler }));
    return new Promise((coz, red) => bekleyen.set(id, { coz, red }));
  };
  /** @param {string} ad @param {number} ms @returns {Promise<boolean>} */
  const olayBekle = (ad, ms) => new Promise((coz) => {
    const f = (/** @type {any} */ m) => {
      if (m.method !== ad) return;
      clearTimeout(z);
      dinleyiciler.delete(f);
      coz(true);
    };
    const z = setTimeout(() => { dinleyiciler.delete(f); coz(false); }, ms);
    dinleyiciler.add(f);
  });
  const kapat = () => {
    try { ws.close(); } catch { /* kapalı */ }
    surec.kill();
  };
  return { cdp, olayBekle, dinleyiciler, kapat };
}

// ---------------------------------------------------------------------------------------------
// Sayfada çalışan iki işlev (metinleri sayfaya gönderilir; dış değişken kullanmazlar).
// ---------------------------------------------------------------------------------------------

/**
 * Çizim hazır mı: adres istenen çizimi gösteriyor ve çizimin gövdesi açık (sayfa gövdeyi
 * çizim bitince açar; tuval aynı adımda çizilir).
 * @param {string} id
 */
function cizimHazir(id) {
  const adres = decodeURIComponent(location.hash);
  if (!adres.startsWith(`#/levha/${id}`) || !/^(\/|$)/.test(adres.slice(`#/levha/${id}`.length))) return false;
  const govde = document.querySelector('.levhaGovde');
  return govde instanceof HTMLElement && !govde.hidden && document.querySelector('canvas.levhaTuval') instanceof HTMLCanvasElement;
}

/**
 * Çizimin tuvalinden küçük resim: boş kenarlar kesilir, resim yarıya yarıya küçültülür (tek
 * adımda çok küçültmek ince yapıları kırpar), WebP olarak verilir. Çizime giren modellerin
 * atıfları da okunur (çizimin altındaki kaynak satırı).
 * @param {number} enUzun @param {number} kalite
 */
function kucukResim(enUzun, kalite) {
  const tuval = document.querySelector('canvas.levhaTuval');
  if (!(tuval instanceof HTMLCanvasElement)) return null;
  const { width: w, height: h } = tuval;
  const veri = tuval.getContext('2d')?.getImageData(0, 0, w, h).data;
  if (!veri) return null;
  let x0 = w;
  let y0 = h;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (veri[(y * w + x) * 4 + 3] <= 8) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
  }
  if (x1 < 0) return null;
  /** @param {HTMLCanvasElement} kaynak @param {number} en @param {number} boy @param {number[]} [kesit] */
  const kopya = (kaynak, en, boy, kesit) => {
    const c = document.createElement('canvas');
    c.width = en;
    c.height = boy;
    const x = c.getContext('2d');
    if (!x) return c;
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    if (kesit) x.drawImage(kaynak, kesit[0], kesit[1], kesit[2], kesit[3], 0, 0, en, boy);
    else x.drawImage(kaynak, 0, 0, en, boy);
    return c;
  };
  let resim = kopya(tuval, x1 - x0 + 1, y1 - y0 + 1, [x0, y0, x1 - x0 + 1, y1 - y0 + 1]);
  const oran = Math.min(1, enUzun / Math.max(resim.width, resim.height));
  const en = Math.max(1, Math.round(resim.width * oran));
  const boy = Math.max(1, Math.round(resim.height * oran));
  while (Math.max(resim.width, resim.height) > 2 * Math.max(en, boy)) {
    resim = kopya(resim, Math.ceil(resim.width / 2), Math.ceil(resim.height / 2));
  }
  resim = kopya(resim, en, boy);
  const atiflar = [...document.querySelectorAll('.levhaAtiflar li')].map((li) => (li.textContent ?? '').trim());
  return { veri: resim.toDataURL('image/webp', kalite), en, boy, atiflar };
}

// ---------------------------------------------------------------------------------------------

async function ana() {
  const dosya = JSON.parse(readFileSync(path.join(site, 'veri', 'levhalar.json'), 'utf8'));
  /** @type {string[]} */
  const butun = dosya.bolumler.flatMap((/** @type {{ levhalar: { id: string }[] }} */ b) => b.levhalar.map((l) => l.id));
  const istenen = process.argv.slice(2);
  for (const id of istenen) if (!butun.includes(id)) throw new Error(`bilinmeyen çizim: ${id}`);
  const kimlikler = istenen.length ? istenen : butun;
  const hedefKlasor = path.join(MODEL_KLASORU, path.dirname(levhaResmiAdi('x')));
  mkdirSync(hedefKlasor, { recursive: true });

  const sunucu = await sunucuAc();
  const adres = sunucu.address();
  const taban = `http://127.0.0.1:${typeof adres === 'object' && adres ? adres.port : 0}/`;
  const profil = mkdtempSync(path.join(os.tmpdir(), 'levha-resimleri-'));
  const chrome = await chromeAc(profil);
  const { cdp, olayBekle } = chrome;
  /** @type {string[]} */
  const hatalar = [];
  chrome.dinleyiciler.add((m) => {
    if (m.method === 'Runtime.exceptionThrown') hatalar.push(m.params.exceptionDetails?.exception?.description ?? m.params.exceptionDetails?.text);
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') hatalar.push(m.params.args.map((/** @type {any} */ a) => a.value ?? a.description ?? '').join(' '));
  });
  /** @param {string} ifade */
  const degerlendir = async (ifade) => {
    const s = await cdp('Runtime.evaluate', { expression: ifade, returnByValue: true, awaitPromise: true });
    if (s.exceptionDetails) throw new Error(s.exceptionDetails.exception?.description ?? s.exceptionDetails.text);
    return s.result.value;
  };
  /** @param {string} hedef */
  const git = async (hedef) => {
    const yuklendi = olayBekle('Page.loadEventFired', 60_000);
    await cdp('Page.navigate', { url: hedef });
    if (!(await yuklendi)) throw new Error(`sayfa yüklenmedi: ${hedef}`);
  };

  /** @type {Map<string, number>} */
  const atiflar = new Map();
  /** @type {string[]} */
  const basarisiz = [];
  let toplam = 0;
  let enBuyuk = { id: '', bayt: 0 };
  try {
    await cdp('Page.enable');
    await cdp('Runtime.enable');
    // Sayfa görünür ve odakta sayılsın: yoksa başsız Chrome'da kareler gelmeyebilir.
    await cdp('Page.bringToFront');
    await cdp('Emulation.setFocusEmulationEnabled', { enabled: true });
    try { await cdp('Page.setWebLifecycleState', { state: 'active' }); } catch { /* eski sürüm */ }
    await cdp('Emulation.setDeviceMetricsOverride', EKRAN);
    for (const [sira, id] of kimlikler.entries()) {
      try {
        hatalar.length = 0;
        // Her çizim yeni bir sayfada açılır: önceki çizimin durumu (seçim, yakınlık) taşınmaz.
        await git('about:blank');
        await git(`${taban}#/levha/${encodeURIComponent(id)}`);
        const bitis = Date.now() + SURE;
        while (!(await degerlendir(`(${cizimHazir})(${JSON.stringify(id)})`))) {
          if (hatalar.length) throw new Error(hatalar.join(' | '));
          if (Date.now() > bitis) throw new Error('çizim süresinde hazırlanmadı');
          await uyu(250);
        }
        // Hazırlıktan sonraki iki kare: düzen oturur, gecikmeli bir çizim varsa biter.
        await degerlendir('new Promise((r) => { requestAnimationFrame(() => requestAnimationFrame(() => r(true))); setTimeout(() => r(false), 500); })');
        const sonuc = await degerlendir(`(${kucukResim})(${ENUZUN}, ${KALITE})`);
        if (hatalar.length) throw new Error(hatalar.join(' | '));
        const onek = 'data:image/webp;base64,';
        if (!sonuc || typeof sonuc.veri !== 'string' || !sonuc.veri.startsWith(onek)) throw new Error('WebP resmi üretilemedi');
        const bayt = Buffer.from(sonuc.veri.slice(onek.length), 'base64');
        writeFileSync(path.join(MODEL_KLASORU, levhaResmiAdi(id)), bayt);
        for (const a of sonuc.atiflar) atiflar.set(a, (atiflar.get(a) ?? 0) + 1);
        toplam += bayt.length;
        if (bayt.length > enBuyuk.bayt) enBuyuk = { id, bayt: bayt.length };
        console.log(`${String(sira + 1).padStart(3)}/${kimlikler.length}  ${id}  ${sonuc.en}×${sonuc.boy}  ${(bayt.length / 1024).toFixed(1)} KB`);
      } catch (hata) {
        basarisiz.push(id);
        console.error(`${String(sira + 1).padStart(3)}/${kimlikler.length}  ${id}  HATA: ${hata instanceof Error ? hata.message : hata}`);
      }
    }
  } finally {
    chrome.kapat();
    sunucu.close();
    // Chrome profil klasörünü kapanırken bırakır; biraz beklenip silinir.
    await uyu(500);
    rmSync(profil, { recursive: true, force: true });
  }

  if (!istenen.length) {
    const beklenen = new Set(butun.map((id) => path.basename(levhaResmiAdi(id))));
    for (const ad of readdirSync(hedefKlasor)) {
      if (!ad.endsWith('.webp') || beklenen.has(ad)) continue;
      unlinkSync(path.join(hedefKlasor, ad));
      console.log(`silindi (listede yok): ${path.relative(kok, path.join(hedefKlasor, ad))}`);
    }
  }
  const yazilan = kimlikler.length - basarisiz.length;
  console.log(`\n${yazilan} resim yazıldı, toplam ${(toplam / 1024).toFixed(1)} KB; en büyüğü ${enBuyuk.id} (${(enBuyuk.bayt / 1024).toFixed(1)} KB).`);
  console.log('Çizimlere giren modellerin atıfları (çizim sayısıyla):');
  for (const [a, n] of [...atiflar].sort((x, y) => y[1] - x[1])) console.log(`  ${n}  ${a}`);
  if (basarisiz.length) {
    console.error(`\nÇizilemeyenler: ${basarisiz.join(', ')}`);
    process.exitCode = 1;
  }
}

await ana();
