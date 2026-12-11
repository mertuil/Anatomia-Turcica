// @ts-check
// Hata bildirme bağlantısı: adres ayarlardan gelir, başlık ve gövde doldurulur, sayfa
// kendisi hiçbir yere veri göndermez (bağlantı yalnız tıklanınca açılır).
import test from 'node:test';
import assert from 'node:assert/strict';
import { AYAR } from '../site/js/ayar.js';
import { ceviriOlustur } from '../site/js/dil.js';
import { hataAdresi, hataBagHedefi } from '../site/js/hata-bildir.js';

const tr = ceviriOlustur('tr');
const en = ceviriOlustur('en');
const sayfa = 'https://turcica.mertocak.com/?dil=en#/yapi/femur/sag';

const SORUN = 'https://github.com/mertuil/Anatomia-Turcica/issues/new';

test('adres sahibinin seçtiği e-posta adresidir (209. karar); yeni sekme istenmez', () => {
  assert.equal(AYAR.hataBildirimAdresi, 'mailto:mocak@ankara.edu.tr');
  assert.deepEqual(hataBagHedefi(AYAR.hataBildirimAdresi), { target: null, rel: null });
  assert.deepEqual(hataBagHedefi(SORUN), { target: '_blank', rel: 'noopener noreferrer' });
});

test('yapı kartından: başlıkta Latince ad, gövdede kimlik, taraf, sayfa ve sürüm', () => {
  const adres = hataAdresi({ adres: SORUN, t: tr, sayfa, surum: '0.1.0', yapi: { kimlik: 'femur', ad: 'Os femoris', taraf: 'sag' } });
  assert.ok(adres);
  const url = new URL(adres);
  assert.equal(`${url.origin}${url.pathname}`, SORUN);
  assert.equal(url.searchParams.get('title'), 'Hata: Os femoris');
  const govde = url.searchParams.get('body') ?? '';
  assert.match(govde, /^Ne yanlış\?/);
  assert.ok(govde.includes('Yapı: Os femoris (femur, Sağ)'));
  assert.ok(govde.includes(`Sayfa: ${sayfa}`));
  assert.ok(govde.includes('Sürüm: 0.1.0'));
  assert.ok(!adres.includes('+'), 'boşluklar %20 olarak yazılır');
});

test('menüden, yapı seçili değilken: genel başlık; İngilizce arayüzde İngilizce', () => {
  const adres = hataAdresi({ adres: SORUN, t: en, sayfa, surum: '0.1.0' });
  const url = new URL(/** @type {string} */ (adres));
  assert.equal(url.searchParams.get('title'), 'Error report');
  const govde = url.searchParams.get('body') ?? '';
  assert.ok(!govde.includes('Structure:'));
  assert.ok(govde.includes('Version: 0.1.0'));
});

test('iki tarafı birden seçili yapıda taraf yazılmaz', () => {
  const adres = hataAdresi({ adres: SORUN, t: tr, sayfa, surum: '0.1.0', yapi: { kimlik: 'sternum', ad: 'Sternum', taraf: null } });
  assert.ok(new URL(/** @type {string} */ (adres)).searchParams.get('body')?.includes('Yapı: Sternum (sternum)'));
});

test('e-posta adresinde konu alanı kullanılır; adres boşsa bağlantı yok', () => {
  const adres = hataAdresi({ adres: 'mailto:ornek@example.org', t: tr, sayfa, surum: '0.1.0' });
  assert.match(/** @type {string} */ (adres), /^mailto:ornek@example\.org\?subject=Hata%20bildirimi&body=/);
  assert.equal(hataAdresi({ adres: '', t: tr, sayfa, surum: '0.1.0' }), null);
});

test('çizimler ekranından: başlıkta çizimin adı, gövdede çizim ve seçili öğe (337)', () => {
  const adres = hataAdresi({ adres: SORUN, t: tr, sayfa, surum: '0.1.0', cizim: { ad: 'El kemikleri, önden', oge: 'Os scaphoideum' } });
  const url = new URL(/** @type {string} */ (adres));
  assert.equal(url.searchParams.get('title'), 'Hata: El kemikleri, önden');
  const govde = url.searchParams.get('body') ?? '';
  assert.ok(govde.includes('Çizim: El kemikleri, önden'));
  assert.ok(govde.includes('Seçili: Os scaphoideum'));
  assert.ok(govde.includes(`Sayfa: ${sayfa}`));
  // Seçili öğe yoksa yalnız çizim yazılır; İngilizce arayüzde İngilizce.
  const ing = new URL(/** @type {string} */ (hataAdresi({ adres: SORUN, t: en, sayfa, surum: '0.1.0', cizim: { ad: 'Bones of the hand, anterior', oge: null } })));
  assert.equal(ing.searchParams.get('title'), 'Error: Bones of the hand, anterior');
  const ingGovde = ing.searchParams.get('body') ?? '';
  assert.ok(ingGovde.includes('Plate: Bones of the hand, anterior'));
  assert.ok(!ingGovde.includes('Selected:'));
});
