// @ts-check
// Kas kartı aktarımının (veri-hatti/kas-kartlari.mjs) sınaması: eşleme yolları, alanların
// metni değiştirilmeden taşınması, tablolar ve var olan kartlarla birleştirme. Örnek metinler
// yer tutucudur; simülatörün içeriği buraya yazılmaz (lisans sınırı, KARARLAR.md 57).
import test from 'node:test';
import assert from 'node:assert/strict';
import { kartDosyasiMetni, kasKartlariUret, sozcukler } from '../veri-hatti/kas-kartlari.mjs';

/** Bizdeki kayıtlar: üç kas, biri eş anlamlıyla bulunur; bir sinir. */
const yapilar = [
  { id: 'kas_bir', ta2: 1, tur: 'kas', sistem: 'kas', ad: { la: 'Musculus bir' } },
  { id: 'kas_iki', ta2: 2, tur: 'kas', sistem: 'kas', ad: { la: 'Iki ornek' }, esanlam: { la: ['Musculus ornek iki'] } },
  { id: 'kas_uc', ta2: 3, tur: 'kas', sistem: 'kas', ad: { la: 'Musculus uc manus' } },
  { id: 'kemik_bir', ta2: 4, tur: 'kemik', sistem: 'iskelet', ad: { la: 'Os bir' } },
  { id: 'nervus_bir', ta2: 5, tur: 'sinir', sistem: 'sinir', ad: { la: 'Nervus bir ornek' } },
];

/** @param {string} id @param {string} la @param {Record<string, unknown>} [ek] */
const simKas = (id, la, ek = {}) => ({
  id,
  ad: { la },
  origo: [{ la: 'yer a', en: 'site a', kemik: 'os bir', not: 'not a' }],
  insersiyo: [{ la: 'yer b', en: 'site b', kemik: '' }],
  sinir: [{ id: 'n_bir', kok: 'C5–C6', not: 'not s' }, { id: 'n_yok', kok: '' }],
  hareket: [{ eklem: 'dirsek', hareket: 'fleksiyon', rol: 'ana', not: 'not h' }],
  klinik: '',
  kaynak: [{ eser: 'Örnek kaynak', sayfa: '10' }],
  dogrulandi: true,
  ...ek,
});

const sim = () => ({
  kaslar: [
    simKas('kas_bir', 'Musculus bir'),
    simKas('ornek_iki', 'Musculus iki ornek'),
    simKas('ornek_iki_es', 'Musculus ornek iki', { dogrulandi: false }),
    simKas('uc', 'Musculus uc', { klinik: 'Örnek klinik.' }),
    simKas('dort', 'Musculus dort'),
  ],
  sinirler: [
    { id: 'n_bir', la: 'n. bir', tam: 'nervus ornek bir', en: 'sample nerve', dogrulandi: true },
    { id: 'n_yok', la: 'n. yok', tam: 'nervus yok', en: '', dogrulandi: true },
    { id: 'n_kullanilmayan', la: 'n. x', tam: 'nervus x', en: 'x', dogrulandi: true },
  ],
  terimler: {
    roller: { ana: { tr: 'örnek rol', en: 'sample role' }, yardimci: { tr: 'kullanılmayan', en: 'unused' } },
    eklemler: { dirsek: { tr: 'örnek eklem', en: '' } },
    hareketler: { fleksiyon: { tr: 'örnek hareket', en: 'sample movement' } },
  },
});

const kurallar = { kas: { uc: 'kas_uc' }, sinir: {}, not: { uc: 'Örnek gerekçe.' } };

test('sozcukler: büyük harf, sıra, parantez ve sayılmayan sözcükler önemsizdir', () => {
  assert.equal(sozcukler('Musculus Flexor (carpi) radialis', new Set(['musculus'])), 'carpi flexor radialis');
  assert.equal(sozcukler('Flexor radialis carpi'), sozcukler('flexor carpi radialis'));
  assert.equal(sozcukler(undefined), '');
});

test('eşleme yolları: aynı kimlik, Latince ad, eş anlamlı, elle; karşılığı yoksa kart açılmaz', () => {
  const { satirlar, hatalar, uyarilar, dosya } = kasKartlariUret(sim(), yapilar, kurallar, { kartlar: [] });
  assert.deepEqual(hatalar, []);
  const yol = Object.fromEntries(satirlar.filter((s) => s.tur === 'kas').map((s) => [s.simulator_id, `${s.yapi_id}:${s.yontem}`]));
  assert.deepEqual(yol, { kas_bir: 'kas_bir:ayni-kimlik', ornek_iki: 'kas_iki:ad', uc: 'kas_uc:elle', dort: ':kaydi-yok' });
  assert.ok(uyarilar.some((u) => u.includes('ornek_iki_es')), 'onaysız kayıt alınmaz, uyarı verilir');
  assert.deepEqual(dosya.kartlar.map((k) => k.id), ['kas_bir', 'kas_iki', 'kas_uc'], 'kartlar kayıtların sırasıyla');
  assert.equal(satirlar.find((s) => s.simulator_id === 'uc')?.not, 'Örnek gerekçe.');
  const sinir = Object.fromEntries(satirlar.filter((s) => s.tur === 'sinir').map((s) => [s.simulator_id, `${s.yapi_id}:${s.yontem}`]));
  assert.deepEqual(sinir, { n_bir: 'nervus_bir:ad', n_yok: ':kaydi-yok' }, 'yalnız anılan sinirler; sözcük sırası önemsiz');
});

test('eş anlamlıyla eşleme ve birden çok adaylı ad', () => {
  const s = sim();
  s.kaslar = [simKas('baska', 'Musculus ornek iki')];
  const r = kasKartlariUret(s, yapilar, { kas: {}, sinir: {}, not: {} }, { kartlar: [] });
  assert.equal(r.satirlar[0].yontem, 'ad', 'ana adla eş anlamlı aynı sözcüklerse ana ad önce gelir');
  const ikiAday = [...yapilar, { id: 'kas_bes', tur: 'kas', sistem: 'kas', ad: { la: 'Musculus ornek iki' } }];
  const r2 = kasKartlariUret(s, ikiAday, { kas: {}, sinir: {}, not: {} }, { kartlar: [] });
  assert.ok(r2.hatalar.some((h) => h.includes('birden çok')), 'belirsiz eşleme kural ister');
  const s3 = sim();
  s3.kaslar = [simKas('x', 'Musculus yalniz es')];
  const esli = [{ id: 'kas_x', tur: 'kas', sistem: 'kas', ad: { la: 'Baska ad' }, esanlam: { la: ['Musculus yalniz es'] } }];
  assert.equal(kasKartlariUret(s3, esli, { kas: {}, sinir: {}, not: {} }, { kartlar: [] }).satirlar[0].yontem, 'esanlam');
});

test('kart: metin aynen taşınır; değerlerdeki not "aciklama" olur, boş metin yazılmaz', () => {
  const { dosya } = kasKartlariUret(sim(), yapilar, kurallar, { kartlar: [] });
  const kart = /** @type {any} */ (dosya.kartlar.find((k) => k.id === 'kas_bir'));
  assert.deepEqual(kart, {
    id: 'kas_bir',
    kas: {
      origo: [{ la: 'yer a', en: 'site a', kemik: 'os bir', aciklama: 'not a' }],
      insersiyo: [{ la: 'yer b', en: 'site b' }],
      sinir: [{ id: 'n_bir', kok: 'C5–C6', aciklama: 'not s' }, { id: 'n_yok' }],
      hareket: [{ eklem: 'dirsek', hareket: 'fleksiyon', rol: 'ana', aciklama: 'not h' }],
    },
    kaynak: [{ eser: 'Örnek kaynak', sayfa: '10' }],
    dogrulandi: true,
  });
  assert.deepEqual(/** @type {any} */ (dosya.kartlar.find((k) => k.id === 'kas_uc')).klinik, { tr: 'Örnek klinik.' });
});

test('tablolar: yalnız kullanılan kodlar ve anılan sinirler; bağlı sinir kaydını taşır', () => {
  const { dosya } = kasKartlariUret(sim(), yapilar, kurallar, { kartlar: [] });
  assert.deepEqual(dosya.kasTerimleri, {
    roller: { ana: { tr: 'örnek rol', en: 'sample role' } },
    eklemler: { dirsek: { tr: 'örnek eklem' } },
    hareketler: { fleksiyon: { tr: 'örnek hareket', en: 'sample movement' } },
  });
  assert.deepEqual(dosya.sinirler, { n_bir: { tam: 'nervus ornek bir', en: 'sample nerve', yapi: 'nervus_bir' }, n_yok: { tam: 'nervus yok' } });
  const eksik = /** @type {any} */ (sim());
  eksik.terimler.roller = {};
  assert.ok(kasKartlariUret(eksik, yapilar, kurallar, { kartlar: [] }).hatalar.some((h) => h.includes('"ana"')), 'adı olmayan kod hata');
});

test('birleştirme: öbür kartlar kalır, elle yazılmış kas kartı ezilmez, karşılığı kalmayan kas kartı çıkar', () => {
  const metinKarti = { id: 'kemik_bir', kisaca: { tr: 'Örnek.' }, dogrulandi: false };
  const eski = { id: 'kas_eski', kas: { origo: [], insersiyo: [], sinir: [], hareket: [] }, dogrulandi: true };
  const r = kasKartlariUret(sim(), yapilar, kurallar, { haklar: 'Örnek haklar', kartlar: [metinKarti, eski] });
  assert.deepEqual(r.hatalar, []);
  assert.deepEqual(r.dosya.kartlar.map((k) => k.id), ['kas_bir', 'kas_iki', 'kas_uc', 'kemik_bir']);
  assert.ok(r.uyarilar.some((u) => u.includes('kas_eski')));
  assert.equal(r.dosya.haklar, 'Örnek haklar');
  const elle = { id: 'kas_bir', kisaca: { tr: 'Elle yazılmış.' }, dogrulandi: false };
  assert.ok(kasKartlariUret(sim(), yapilar, kurallar, { kartlar: [elle] }).hatalar.some((h) => h.includes('kas_bir')), 'elle yazılmış kart ezilmez');
  const yeniden = kasKartlariUret(sim(), yapilar, kurallar, r.dosya);
  assert.equal(yeniden.metin, r.metin, 'betik ikinci kez çalışınca aynı dosyayı üretir');
});

test('kartDosyasiMetni: geçerli JSON, her kayıt bir satırda', () => {
  const { dosya, metin } = kasKartlariUret(sim(), yapilar, kurallar, { kartlar: [] });
  assert.deepEqual(JSON.parse(metin), dosya);
  assert.ok(metin.split('\n').some((satir) => satir.startsWith('    {"id":"kas_bir"')));
  assert.deepEqual(JSON.parse(kartDosyasiMetni({ surum: 1, haklar: 'x', sinirler: {}, kartlar: [] })), { surum: 1, haklar: 'x', sinirler: {}, kartlar: [] });
});
