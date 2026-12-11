// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { AYAR, levhaResmiAdi, modelDosyaAdi, varlikAdresi } from '../site/js/ayar.js';

test('varlikAdresi: sayfa bir alt klasörden yayınlansa da adres doğru çözülür', () => {
  assert.equal(varlikAdresi('veri/', 'yapilar.json', 'https://ornek.test/'), 'https://ornek.test/veri/yapilar.json');
  assert.equal(varlikAdresi('veri/', 'yapilar.json', 'https://ornek.test/araclar/atlas/'), 'https://ornek.test/araclar/atlas/veri/yapilar.json');
  assert.equal(
    varlikAdresi('modeller/', 'iskelet-hafif.glb', 'http://localhost:8000/site/index.html?taslak=1#/quiz'),
    'http://localhost:8000/site/modeller/iskelet-hafif.glb',
  );
});

test('varlikAdresi: taban tam adres olabilir (modeller başka sunucuya taşınırsa)', () => {
  assert.equal(
    varlikAdresi('https://dosya.ornek.test/modeller/', 'iskelet-hafif.glb', 'https://ornek.test/'),
    'https://dosya.ornek.test/modeller/iskelet-hafif.glb',
  );
});

test('modelDosyaAdi', () => {
  assert.equal(modelDosyaAdi('iskelet', 'hafif'), 'iskelet-hafif.glb');
  assert.equal(modelDosyaAdi('iskelet', 'ayrintili'), 'iskelet-ayrintili.glb');
});

test('levhaResmiAdi: çizimin küçük resmi model klasöründe, levha/ altında (339)', () => {
  assert.equal(levhaResmiAdi('femur-isaretleri-on'), 'levha/femur-isaretleri-on.webp');
  assert.equal(varlikAdresi(AYAR.modelTabani, levhaResmiAdi('kafatasi-on'), 'https://ornek.test/atlas/'), 'https://ornek.test/atlas/modeller/levha/kafatasi-on.webp');
});

test('ayarlar tutarlı: taban adresleri göreli, ilk düzey tanımlı, her modelin her düzeyde boyutu var', () => {
  for (const taban of [AYAR.veriTabani, AYAR.modelTabani]) {
    assert.ok(taban.endsWith('/'), `${taban} bölü işaretiyle bitmeli`);
    assert.ok(!taban.startsWith('/') && !/^[a-z]+:/i.test(taban), `${taban} göreli olmalı (dış sunucu yok)`);
  }
  assert.ok(AYAR.duzeyler.includes(AYAR.ilkDuzey));
  for (const [ad, boyutlar] of Object.entries(AYAR.modelBoyutu)) {
    assert.deepEqual(Object.keys(boyutlar).sort(), [...AYAR.duzeyler].sort(), ad);
  }
  assert.ok(Number.isInteger(AYAR.quizSoruSayisi) && AYAR.quizSoruSayisi > 0);
  assert.match(AYAR.surum, /^\d+\.\d+\.\d+$/);
});
