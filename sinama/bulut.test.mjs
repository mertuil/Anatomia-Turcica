// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { csvOlustur, ilerlemeBirlestir, ozetMetrikler, pkceHazirla } from '../site/js/bulut.js';
import { depoAnahtarlar, depoDinle, depoSil, depoYaz } from '../site/js/depo.js';

test('ilerlemeBirlestir: yerel ve bulut oyun, quiz ve ek skorları kayıpsız birleştirir', () => {
  const yerel = {
    oyun: {
      surum: 1,
      toplam: 120,
      hedef: 50,
      sureli: false,
      gunler: { '2026-12-16': { puan: 50, tamam: true } },
      uniteler: { u1: { enIyi: 0.8, gecti: true } },
      gunluk: { gun: '2026-12-16', dogru: 8, toplam: 10, puan: 80 },
      dersler: { 'u1/1': { asama: 2, enIyi: [0.9, 0.85, 0] } },
    },
    ilerleme: {
      surum: 1,
      turlar: [{ zaman: 1000, dil: 'la', dogru: 8, toplam: 10 }],
      yapilar: { femur: { dogru: 4, yanlis: 1, son: 1000 } },
    },
    ek_skorlar: { 'levha:femur-on': 5, 'goruntu:bt-karin-pelvis': 3 },
  };
  const bulut = {
    oyun: {
      surum: 1,
      toplam: 200,
      hedef: 100,
      sureli: true,
      gunler: { '2026-12-16': { puan: 40, tamam: false }, '2026-12-17': { puan: 60, tamam: true } },
      uniteler: { u1: { enIyi: 0.9, gecti: false }, u2: { enIyi: 1, gecti: true } },
      gunluk: { gun: '2026-12-17', dogru: 10, toplam: 10, puan: 120 },
      dersler: { 'u1/1': { asama: 1, enIyi: [0.8, 0.95, 0] }, 'u2/1': { asama: 3, enIyi: [1, 1, 1] } },
    },
    ilerleme: {
      surum: 1,
      turlar: [
        { zaman: 1000, dil: 'la', dogru: 8, toplam: 10 },
        { zaman: 2000, dil: 'tr', dogru: 9, toplam: 10 },
      ],
      yapilar: { femur: { dogru: 2, yanlis: 2, son: 2000 }, tibia: { dogru: 3, yanlis: 0, son: 1500 } },
    },
    ek_skorlar: { 'levha:femur-on': 8, 'levha:kafatasi-on': 6 },
  };

  const b = ilerlemeBirlestir(yerel, bulut);
  assert.equal(b.oyun.toplam, 200);
  assert.equal(b.oyun.gunler['2026-12-16'].puan, 50);
  assert.equal(b.oyun.gunler['2026-12-16'].tamam, true);
  assert.equal(b.oyun.gunler['2026-12-17'].puan, 60);
  assert.equal(b.oyun.uniteler.u1.enIyi, 0.9);
  assert.equal(b.oyun.uniteler.u1.gecti, true);
  assert.equal(b.oyun.uniteler.u2.gecti, true);
  assert.equal(b.oyun.dersler['u1/1'].asama, 2);
  assert.equal(b.oyun.dersler['u1/1'].enIyi[1], 0.95);
  assert.equal(b.oyun.dersler['u2/1'].asama, 3);
  assert.equal(b.oyun.gunluk?.gun, '2026-12-17');
  assert.equal(b.ilerleme.turlar.length, 2);
  assert.equal(b.ilerleme.turlar[1].zaman, 2000);
  assert.equal(b.ilerleme.yapilar.femur.dogru, 4);
  assert.equal(b.ilerleme.yapilar.femur.son, 2000);
  assert.equal(b.ilerleme.yapilar.tibia.dogru, 3);
  assert.deepEqual(b.ek_skorlar, {
    'levha:femur-on': 8,
    'goruntu:bt-karin-pelvis': 3,
    'levha:kafatasi-on': 6,
  });
});

test('ozetMetrikler: puan, tamamlanan ders ve seriyi hesaplar', () => {
  const oyun = {
    surum: /** @type {const} */ (1),
    toplam: 340,
    hedef: 50,
    sureli: false,
    gunler: {
      '2026-12-15': { puan: 50, tamam: true },
      '2026-12-16': { puan: 70, tamam: true },
      '2026-12-17': { puan: 60, tamam: true },
    },
    uniteler: {},
    gunluk: null,
    dersler: {
      'u1/1': { asama: 2, enIyi: [1, 0.9, 0] },
      'u1/2': { asama: 0, enIyi: [0.4, 0, 0] },
      'u2/1': { asama: 1, enIyi: [0.8, 0, 0] },
    },
  };
  const ozet = ozetMetrikler(oyun, new Date(2026, 11, 17, 12, 0, 0));
  assert.deepEqual(ozet, { toplam_puan: 340, tamamlanan_ders: 2, gunluk_seri: 3 });
});

test('csvOlustur: UTF-8 BOM ekler, tırnak ve formül enjeksiyonunu temizler', () => {
  const csv = csvOlustur([
    { ad_soyad: 'Ayşe Yılmaz', formula: '=CMD()', eksi: '-10', not: 'Ankara, "Tıp"' },
  ], ['ad_soyad', 'formula', 'eksi', 'not']);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"\'=CMD()"'));
  assert.ok(csv.includes('"\'-10"'));
  assert.ok(csv.includes('"Ankara, ""Tıp"""'));
});

test('pkceHazirla: geçerli base64url verifier ve challenge üretir', async () => {
  const { verifier, challenge } = await pkceHazirla();
  assert.match(verifier, /^[A-Za-z0-9_-]{43}$/);
  assert.match(challenge, /^[A-Za-z0-9_-]{43}$/);
  assert.notEqual(verifier, challenge);
});

test('depoDinle ve depoAnahtarlar: tarayıcı yoksa da hata vermez, dinleyiciyi çalıştırır', () => {
  const onceki = globalThis.localStorage;
  const depo = new Map();
  /** @type {any} */ (globalThis).localStorage = {
    get length() { return depo.size; },
    key(/** @type {number} */ i) { return [...depo.keys()][i] ?? null; },
    getItem(/** @type {string} */ k) { return depo.get(k) ?? null; },
    setItem(/** @type {string} */ k, /** @type {unknown} */ v) { depo.set(k, String(v)); },
    removeItem(/** @type {string} */ k) { depo.delete(k); },
  };
  try {
    /** @type {string[]} */
    const olaylar = [];
    const birak = depoDinle((a) => olaylar.push(a));
    depoYaz('oyun', { toplam: 10 });
    depoYaz('levha:femur', 4);
    assert.deepEqual(depoAnahtarlar('levha:'), ['levha:femur']);
    depoSil('oyun');
    birak();
    assert.deepEqual(olaylar, ['oyun', 'levha:femur', 'oyun']);
  } finally {
    globalThis.localStorage = onceki;
  }
});
