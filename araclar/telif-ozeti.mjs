// @ts-check
// Telif ve kaynak koruma aracı (KARARLAR.md, 519):
// 1. Korumalı içerik dosyalarının (© Tüm hakları saklıdır) SHA-256 özetlerini
//    TÜBİTAK KamuSM Zaman Damgası / Kültür ve Turizm Bakanlığı FSEK kaydı için
//    tek bir özet dosyasına (telif-ozeti-YYYY-AA-GG.txt) döker.
// 2. Her yapı kartı ve Türkçe ad için dijital parmak izi (5 sözcüklü kayan özet
//    dizini: telif-parmak-izi-YYYY-AA-GG.json) üretir ve şüpheli metinlerdeki
//    birebir/parçalı kopya oranını hesaplar.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const VARSAYILAN_KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VARSAYILAN_CIKTI = '/Users/mertocak/Documents/anatomia-turcica-kart-hatti/telif-kanit';

export const KORUMALI_DOSYALAR = [
  'site/veri/kartlar.json',
  'site/veri/adlar.json',
  'site/veri/levhalar.json',
  'site/veri/hareketler.json',
  'site/veri/quiz-yolu.json',
  'site/gorsel/simge.svg',
  'LISANSLAR.md',
];

/** @param {string | Buffer} girdi @returns {string} */
export function sha256(girdi) {
  return createHash('sha256').update(girdi).digest('hex');
}

/**
 * Türkçe metni noktalama ve fazla boşluktan arındırır; sözcük dizisine böler.
 * @param {string} metin
 * @returns {string[]}
 */
export function metniNormallestir(metin) {
  return String(metin || '')
    .toLocaleLowerCase('tr')
    .replace(/['’‘"“”`.,;:!?()[\]{}…—–\-/\\]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter((s) => s.length > 0);
}

/**
 * 5 sözcüklü kayan pencere (shingle) SHA-256 önek özetleri (16 hex karakter).
 * @param {string} metin
 * @param {number} [pencere=5]
 * @returns {string[]}
 */
export function besliOzetler(metin, pencere = 5) {
  const sozcukler = metniNormallestir(metin);
  if (sozcukler.length < pencere) return [];
  const sonuc = [];
  for (let i = 0; i <= sozcukler.length - pencere; i++) {
    const parca = sozcukler.slice(i, i + pencere).join(' ');
    sonuc.push(sha256(parca).slice(0, 16));
  }
  return sonuc;
}

/**
 * Bir yapı kartındaki (kartlar.json öğesi) tüm özgün Türkçe anlatım metinlerini toplar.
 * Kaynak künyeleri (`kaynak`) ve düzenleme notları (`not`) parmak izine katılmaz.
 * @param {Record<string, unknown>} kart
 * @returns {string[]}
 */
function kartMetinleri(kart) {
  /** @type {string[]} */
  const parcalar = [];
  /** @param {unknown} deger @param {string} anahtar */
  function gez(deger, anahtar) {
    if (deger === null || deger === undefined) return;
    if (anahtar === 'id' || anahtar === 'dogrulandi' || anahtar === 'kaynak' || anahtar === 'not' || anahtar === 'en') return;
    if (typeof deger === 'string') {
      const temiz = deger.trim();
      if (temiz.length >= 12) parcalar.push(temiz);
      return;
    }
    if (Array.isArray(deger)) {
      for (const oge of deger) gez(oge, anahtar);
      return;
    }
    if (typeof deger === 'object') {
      for (const [k, v] of Object.entries(/** @type {Record<string, unknown>} */ (deger))) gez(v, k);
    }
  }
  gez(kart, '');
  return parcalar;
}

/**
 * @typedef {{
 *   olusturmaTarihi: string,
 *   sahip: string,
 *   platform: string,
 *   dosyalar: Array<{ yol: string, bayt: number, sha256: string, kayitSayisi: number | null }>,
 *   paketSha256: string,
 *   kartParmakIzi: Record<string, string>,
 *   adParmakIzi: Record<string, string>,
 *   besliDizini: Record<string, string[]>,
 * }} TelifPaketi
 */

/**
 * Korumalı tüm dosyalar için SHA-256 özetleri ve kopya denetim parmak izi kurar.
 * @param {string} [depoKoku]
 * @returns {TelifPaketi}
 */
export function telifPaketiKur(depoKoku = VARSAYILAN_KOK) {
  /** @type {Array<{ yol: string, bayt: number, sha256: string, kayitSayisi: number | null }>} */
  const dosyalar = [];
  for (const goreli of KORUMALI_DOSYALAR) {
    const tam = path.join(depoKoku, goreli);
    const buf = readFileSync(tam);
    const st = statSync(tam);
    let kayitSayisi = null;
    if (goreli === 'site/veri/kartlar.json') kayitSayisi = JSON.parse(buf.toString('utf8')).kartlar.length;
    else if (goreli === 'site/veri/adlar.json') kayitSayisi = JSON.parse(buf.toString('utf8')).adlar.filter((/** @type {any} */ a) => typeof a.tr === 'string' && a.tr.length > 0).length;
    else if (goreli === 'site/veri/levhalar.json') kayitSayisi = JSON.parse(buf.toString('utf8')).bolumler.reduce((/** @type {number} */ t, /** @type {any} */ b) => t + b.levhalar.length, 0);
    else if (goreli === 'site/veri/hareketler.json') kayitSayisi = JSON.parse(buf.toString('utf8')).eklemler.length;
    else if (goreli === 'site/veri/quiz-yolu.json') kayitSayisi = JSON.parse(buf.toString('utf8')).bolumler.reduce((/** @type {number} */ t, /** @type {any} */ b) => t + b.uniteler.length, 0);
    dosyalar.push({ yol: goreli, bayt: st.size, sha256: sha256(buf), kayitSayisi });
  }

  /** @type {Record<string, string>} */
  const kartParmakIzi = {};
  /** @type {Record<string, Set<string>>} */
  const besliKumeleri = {};

  const kartVeri = JSON.parse(readFileSync(path.join(depoKoku, 'site/veri/kartlar.json'), 'utf8'));
  for (const kart of kartVeri.kartlar) {
    const metinler = kartMetinleri(kart);
    const birlesik = metinler.join(' ');
    kartParmakIzi[kart.id] = sha256(metniNormallestir(birlesik).join(' '));
    for (const cumle of metinler) {
      for (const h of besliOzetler(cumle)) {
        if (!besliKumeleri[h]) besliKumeleri[h] = new Set();
        besliKumeleri[h].add(kart.id);
      }
    }
  }

  /** @type {Record<string, string>} */
  const adParmakIzi = {};
  const adVeri = JSON.parse(readFileSync(path.join(depoKoku, 'site/veri/adlar.json'), 'utf8'));
  for (const ad of adVeri.adlar) {
    if (typeof ad.tr === 'string' && ad.tr.length > 0) {
      adParmakIzi[ad.id] = sha256(`${ad.id}:${ad.tr}:${(ad.esanlam?.tr ?? []).join('|')}`);
    }
  }

  /** @type {Record<string, string[]>} */
  const besliDizini = {};
  for (const [h, ids] of Object.entries(besliKumeleri)) {
    besliDizini[h] = [...ids];
  }

  const ozetMetni = dosyalar.map((d) => `${d.sha256}  ${d.yol}`).join('\n');
  return {
    olusturmaTarihi: new Date().toISOString(),
    sahip: 'Doç. Dr. Mert Ocak (Ankara Üniversitesi)',
    platform: 'Anatomia Turcica (https://turcica.mertocak.com)',
    dosyalar,
    paketSha256: sha256(ozetMetni),
    kartParmakIzi,
    adParmakIzi,
    besliDizini,
  };
}

/**
 * Zaman damgası ve telif tescil başvurusu için düz metin SHA-256 kanıt raporu kurar.
 * @param {TelifPaketi} paket
 * @returns {string}
 */
export function telifRaporuMetni(paket) {
  const satirlar = [
    'ANATOMIA TURCICA - KRİPTOGRAFİK TELİF VE ESER BÜTÜNLÜĞÜ KANITI',
    '================================================================',
    `Tarih (UTC)   : ${paket.olusturmaTarihi}`,
    `Eser Sahibi   : ${paket.sahip}`,
    `Yayın Adresi  : ${paket.platform}`,
    `Paket SHA-256 : ${paket.paketSha256}`,
    `Yapı Kartları : ${Object.keys(paket.kartParmakIzi).length} kart parmak izi`,
    `Türkçe Adlar  : ${Object.keys(paket.adParmakIzi).length} ad parmak izi`,
    `5-Sözcük Dizin: ${Object.keys(paket.besliDizini).length} benzersiz ifade özeti`,
    '',
    'DOSYA SHA-256 ÖZETLERİ',
    '----------------------',
    ...paket.dosyalar.map((d) => {
      const ek = d.kayitSayisi !== null ? ` (${d.kayitSayisi} kayıt)` : '';
      return `${d.sha256}  ${d.yol}  [${d.bayt} bayt${ek}]`;
    }),
    '',
    'NOT: Bu belge TÜBİTAK KamuSM Zaman Damgası veya Kültür ve Turizm Bakanlığı',
    'FSEK İsteğe Bağlı Kayıt-Tescil başvurularında dijital sahiplik ve tarih kanıtı olarak kullanılır.',
  ];
  return `${satirlar.join('\n')}\n`;
}

/**
 * Şüpheli metindeki 5 sözcüklü öbekleri telif parmak iziyle karşılaştırır.
 * @param {string} supheliMetin
 * @param {TelifPaketi} paket
 * @returns {{ toplamBesli: number, eslesenBesli: number, oranYuzde: number, etkilenenKartlar: Array<{ id: string, eslesmeSayisi: number }> }}
 */
export function supheliKarsilastir(supheliMetin, paket) {
  const adaylar = besliOzetler(supheliMetin);
  const benzersiz = [...new Set(adaylar)];
  /** @type {Map<string, number>} */
  const sayac = new Map();
  let eslesenBesli = 0;

  for (const h of benzersiz) {
    const kartlar = paket.besliDizini[h];
    if (!kartlar) continue;
    eslesenBesli++;
    for (const id of kartlar) sayac.set(id, (sayac.get(id) ?? 0) + 1);
  }

  const etkilenenKartlar = [...sayac.entries()]
    .map(([id, eslesmeSayisi]) => ({ id, eslesmeSayisi }))
    .sort((a, b) => b.eslesmeSayisi - a.eslesmeSayisi || a.id.localeCompare(b.id));

  const oranYuzde = benzersiz.length ? Math.round((eslesenBesli / benzersiz.length) * 10000) / 100 : 0;
  return { toplamBesli: benzersiz.length, eslesenBesli, oranYuzde, etkilenenKartlar };
}

/**
 * Kanıt dosyalarını hedef klasöre yazar.
 * @param {string} [hedefKlasor]
 * @param {string} [depoKoku]
 * @returns {{ ozetYolu: string, parmakIziYolu: string, paket: TelifPaketi }}
 */
export function telifDosyalariYaz(hedefKlasor = VARSAYILAN_CIKTI, depoKoku = VARSAYILAN_KOK) {
  const paket = telifPaketiKur(depoKoku);
  const tarih = paket.olusturmaTarihi.slice(0, 10);
  mkdirSync(hedefKlasor, { recursive: true });
  const ozetYolu = path.join(hedefKlasor, `telif-ozeti-${tarih}.txt`);
  const parmakIziYolu = path.join(hedefKlasor, `telif-parmak-izi-${tarih}.json`);
  writeFileSync(ozetYolu, telifRaporuMetni(paket), 'utf8');
  writeFileSync(parmakIziYolu, `${JSON.stringify(paket)}\n`, 'utf8');
  return { ozetYolu, parmakIziYolu, paket };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const komut = process.argv[2];
  if (komut === 'uret') {
    const hedef = process.argv[3] || VARSAYILAN_CIKTI;
    const { ozetYolu, parmakIziYolu, paket } = telifDosyalariYaz(hedef);
    console.log(JSON.stringify({
      ozetYolu,
      parmakIziYolu,
      paketSha256: paket.paketSha256,
      dosyaSayisi: paket.dosyalar.length,
      kartSayisi: Object.keys(paket.kartParmakIzi).length,
      adSayisi: Object.keys(paket.adParmakIzi).length,
      besliSayisi: Object.keys(paket.besliDizini).length,
    }, null, 2));
  } else if (komut === 'karsilastir') {
    const supheli = process.argv[3];
    if (!supheli) {
      console.error('Kullanım: node araclar/telif-ozeti.mjs karsilastir <supheli-dosya> [parmak-izi-json]');
      process.exit(2);
    }
    const paket = process.argv[4] ? JSON.parse(readFileSync(process.argv[4], 'utf8')) : telifPaketiKur();
    const sonuc = supheliKarsilastir(readFileSync(supheli, 'utf8'), paket);
    console.log(JSON.stringify({
      toplamBesli: sonuc.toplamBesli,
      eslesenBesli: sonuc.eslesenBesli,
      oranYuzde: sonuc.oranYuzde,
      ilkYirmiKart: sonuc.etkilenenKartlar.slice(0, 20),
    }, null, 2));
  } else {
    console.error('Kullanım:\n  node araclar/telif-ozeti.mjs uret [hedef-klasor]\n  node araclar/telif-ozeti.mjs karsilastir <supheli-dosya> [parmak-izi-json]');
    process.exit(2);
  }
}
