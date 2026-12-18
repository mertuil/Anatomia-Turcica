// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { atlasEnBagla, atlasKartDizini, kartlarEnBagla, kartlariBagla, yapilariBirlestir } from '../site/js/veri.js';
import { semaDogrula } from '../veri-hatti/sema-dogrula.mjs';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const oku = (/** @type {string} */ yol) => JSON.parse(readFileSync(path.join(kok, yol), 'utf8'));

test('kartlarEnBagla ve atlasEnBagla: İngilizce metinleri onaylı kartlara bağlar', () => {
  const temel = [{ id: 'femur', ta2: 1360, tur: 'kemik', sistem: 'iskelet', taraf: /** @type {const} */ ('cift'), ad: { la: 'Femur', en: 'Femur' }, denetlendi: true }];
  const adlar = { surum: 1, haklar: 'x', kaliplar: [], adlar: [{ id: 'femur', la: 'Femur', en: 'Femur', tr: 'Uyluk kemiği', dogrulandi: true }] };
  const yapilar = yapilariBirlestir(temel, adlar, null);
  const kartDosya = {
    surum: 2,
    haklar: 'x',
    kartlar: [{ id: 'femur', kisaca: { tr: 'Türkçe özet.' }, klinik: { tr: 'Türkçe klinik.' }, kaynak: [{ eser: 'Gray', sayfa: '1' }], dogrulandi: true }],
  };
  kartlariBagla(yapilar, kartDosya, false);
  kartlarEnBagla(yapilar, { kartlar: { femur: { kisaca: 'English summary.', klinik: 'English clinical note.' } } });

  assert.equal(yapilar[0].kart?.kisaca?.tr, 'Türkçe özet.');
  assert.equal(yapilar[0].kart?.kisaca?.en, 'English summary.');
  assert.equal(yapilar[0].kart?.klinik?.en, 'English clinical note.');

  const atlasHarita = atlasKartDizini({
    surum: 1,
    lisans: 'CC BY-SA 4.0',
    atif: 'x',
    kartlar: [{
      id: 'mandibula',
      atlas: 'mandibula',
      kisaca: { tr: 'Türkçe özet.' },
      bolumler: [{ tur: 'konum', tr: 'Türkçe konum.' }],
      ekler: [{ tur: 'kesitte', tr: 'Türkçe kesit.' }],
      dogrulandi: true,
      kaynak: [{ eser: 'Gray', sayfa: '2' }],
    }],
  }, false);
  atlasEnBagla(atlasHarita, {
    kartlar: {
      mandibula: {
        kisaca: 'English summary.',
        bolumler: ['English location.'],
        ekler: ['English cross-section.'],
      },
    },
  });
  const m = atlasHarita.get('mandibula');
  assert.equal(m?.kisaca?.en, 'English summary.');
  assert.equal(m?.bolumler[0].en, 'English location.');
  assert.equal(m?.ekler?.[0].en, 'English cross-section.');
});

test('İngilizce kart şema örnekleri şemalarına uyar', () => {
  assert.deepEqual(semaDogrula(oku('sema/kartlar-en.schema.json'), oku('sema/ornek/kartlar-en.ornek.json')), []);
  assert.deepEqual(semaDogrula(oku('sema/atlas-kartlari-en.schema.json'), oku('sema/ornek/atlas-kartlari-en.ornek.json')), []);
});
