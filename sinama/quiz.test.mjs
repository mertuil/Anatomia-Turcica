// @ts-check
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  agirlik, bosIlerleme, cevabiIsle, cevapla, gecerliSoru, genelOzet, ilerlemeOku, sonrakiSoru, soruSec,
  turBaslat, turBitti, turOku, turOzeti, turuKaydet,
} from '../site/js/quiz.js';
import { tohumluRastgele } from './ornekler.mjs';

const ADAYLAR = Array.from({ length: 25 }, (_, i) => `yapi_${i + 1}`);

test('turBaslat: istenen sayıda, yinelemesiz ve adaylardan soru seçer', () => {
  const tur = turBaslat(ADAYLAR, bosIlerleme(), { sayi: 10, dil: 'tr', rastgele: tohumluRastgele(1) });
  assert.equal(tur.sorular.length, 10);
  assert.equal(new Set(tur.sorular.map((s) => s.yapiId)).size, 10);
  assert.ok(tur.sorular.every((s) => ADAYLAR.includes(s.yapiId) && s.cevap === null && s.dogru === null));
  assert.equal(tur.sira, 0);
  assert.equal(tur.dil, 'tr');
  assert.equal(turBitti(tur), false);
});

test('turBaslat: aday azsa tur kısalır; aday yoksa tur boş başlar ve bitmiş sayılır', () => {
  assert.equal(turBaslat(['a', 'b', 'a'], bosIlerleme(), { sayi: 10, dil: 'la' }).sorular.length, 2);
  const bos = turBaslat([], bosIlerleme(), { dil: 'la' });
  assert.equal(bos.sorular.length, 0);
  assert.equal(turBitti(bos), true);
  assert.equal(gecerliSoru(bos), null);
});

test('aynı tohumla aynı tur, farklı tohumla farklı tur çıkar', () => {
  const sec = (/** @type {number} */ tohum) => soruSec(ADAYLAR, bosIlerleme(), 10, tohumluRastgele(tohum)).join(',');
  assert.equal(sec(7), sec(7));
  assert.notEqual(sec(7), sec(8));
});

test('agirlik: sorulmamış ve yanlış yapılmış yapı daha sık, iyi bilinen daha seyrek gelir', () => {
  const yeni = agirlik(undefined);
  const yanlis = agirlik({ dogru: 0, yanlis: 3, son: 0 });
  const bilinen = agirlik({ dogru: 6, yanlis: 0, son: 0 });
  assert.ok(yanlis > yeni);
  assert.ok(yeni > bilinen);
  assert.ok(bilinen > 0);
  assert.ok(agirlik({ dogru: 1000, yanlis: 0, son: 0 }) > 0);
});

test('soruSec: ağırlığı yüksek yapı belirgin biçimde daha sık seçilir', () => {
  /** @type {import('../site/js/quiz.js').Ilerleme} */
  const ilerleme = { surum: 1, turlar: [], yapilar: { zor: { dogru: 0, yanlis: 4, son: 0 }, kolay: { dogru: 6, yanlis: 0, son: 0 } } };
  const rastgele = tohumluRastgele(42);
  let zor = 0;
  for (let i = 0; i < 2000; i++) if (soruSec(['zor', 'kolay'], ilerleme, 1, rastgele)[0] === 'zor') zor++;
  assert.ok(zor > 1700, `zor yapı 2000 seçimde ${zor} kez geldi`);
  assert.ok(zor < 2000);
});

test('cevapla: cevap yapının kimliğidir; sağ ya da sol tıklanması fark etmez', () => {
  const tur = turBaslat(['femur'], bosIlerleme(), { dil: 'la' });
  const sonuc = cevapla(tur, 'femur');
  assert.ok(sonuc);
  assert.equal(sonuc.dogru, true);
  assert.equal(sonuc.beklenen, 'femur');
  assert.deepEqual(sonuc.tur.sorular[0], { yapiId: 'femur', cevap: 'femur', dogru: true });
  // Girdi değişmez
  assert.equal(tur.sorular[0].cevap, null);
});

test('cevapla: yanlış cevap kaydedilir; aynı soru ikinci kez cevaplanamaz', () => {
  const tur = turBaslat(['femur'], bosIlerleme(), { dil: 'la' });
  const sonuc = cevapla(tur, 'tibia');
  assert.ok(sonuc);
  assert.equal(sonuc.dogru, false);
  assert.equal(sonuc.beklenen, 'femur');
  assert.equal(cevapla(sonuc.tur, 'femur'), null);
});

test('sonrakiSoru: cevap verilmeden ilerlemez; son sorudan sonra tur biter', () => {
  let tur = turBaslat(['a', 'b'], bosIlerleme(), { dil: 'la', rastgele: tohumluRastgele(3) });
  assert.equal(sonrakiSoru(tur), tur);
  tur = /** @type {NonNullable<ReturnType<typeof cevapla>>} */ (cevapla(tur, 'a')).tur;
  tur = sonrakiSoru(tur);
  assert.equal(tur.sira, 1);
  assert.equal(turBitti(tur), false);
  tur = /** @type {NonNullable<ReturnType<typeof cevapla>>} */ (cevapla(tur, 'a')).tur;
  tur = sonrakiSoru(tur);
  assert.equal(turBitti(tur), true);
  assert.equal(gecerliSoru(tur), null);
  assert.equal(cevapla(tur, 'a'), null);
  assert.equal(sonrakiSoru(tur), tur);
});

test('on soruluk tur: özet doğruları, yanlışları ve yanlış yapılan yapıları verir', () => {
  let tur = turBaslat(ADAYLAR, bosIlerleme(), { sayi: 10, dil: 'en', rastgele: tohumluRastgele(11) });
  let ilerleme = bosIlerleme();
  const beklenenYanlis = [];
  for (let i = 0; i < 10; i++) {
    const soru = /** @type {NonNullable<ReturnType<typeof gecerliSoru>>} */ (gecerliSoru(tur));
    const dogruMu = i % 3 !== 0;
    if (!dogruMu) beklenenYanlis.push(soru.yapiId);
    const sonuc = /** @type {NonNullable<ReturnType<typeof cevapla>>} */ (cevapla(tur, dogruMu ? soru.yapiId : 'baska_yapi'));
    assert.equal(sonuc.dogru, dogruMu);
    ilerleme = cevabiIsle(ilerleme, sonuc.beklenen, sonuc.dogru, 1000 + i);
    tur = sonrakiSoru(sonuc.tur);
  }
  assert.equal(turBitti(tur), true);
  assert.deepEqual(turOzeti(tur), { toplam: 10, cevaplanan: 10, dogru: 6, yanlislar: beklenenYanlis, puan: 0 });

  ilerleme = turuKaydet(ilerleme, tur, 2000);
  assert.deepEqual(genelOzet(ilerleme), { calisilan: 10, dogru: 6, yanlis: 4, tur: 1 });
  assert.deepEqual(ilerleme.turlar, [{ zaman: 2000, dil: 'en', dogru: 6, toplam: 10 }]);
});

test('cevabiIsle: sayaçları artırır, eski kaydı değiştirmez', () => {
  const ilk = bosIlerleme();
  const bir = cevabiIsle(ilk, 'femur', true, 5);
  const iki = cevabiIsle(bir, 'femur', false, 9);
  assert.deepEqual(ilk.yapilar, {});
  assert.deepEqual(bir.yapilar.femur, { dogru: 1, yanlis: 0, son: 5 });
  assert.deepEqual(iki.yapilar.femur, { dogru: 1, yanlis: 1, son: 9 });
});

test('turuKaydet: geçmişte en çok 30 tur tutulur', () => {
  let ilerleme = bosIlerleme();
  const tur = turBaslat(['a'], ilerleme, { dil: 'la' });
  for (let i = 0; i < 35; i++) ilerleme = turuKaydet(ilerleme, tur, i);
  assert.equal(ilerleme.turlar.length, 30);
  assert.equal(ilerleme.turlar[0].zaman, 5);
  assert.equal(ilerleme.turlar[29].zaman, 34);
});

test('ilerleme tarayıcıda saklandığı gibi (JSON) yazılıp okununca korunur', () => {
  let ilerleme = cevabiIsle(cevabiIsle(bosIlerleme(), 'femur', true, 10), 'tibia', false, 20);
  ilerleme = turuKaydet(ilerleme, turBaslat(['femur'], ilerleme, { dil: 'tr' }), 30);
  const okunan = ilerlemeOku(JSON.parse(JSON.stringify(ilerleme)));
  assert.deepEqual(okunan, ilerleme);
});

test('ilerlemeOku: bozuk ya da eski biçimli veri boş kayıt sayılır', () => {
  for (const ham of [null, undefined, 'x', 3, [], {}, { surum: 2, yapilar: {} }, { surum: 1, yapilar: null }]) {
    assert.deepEqual(ilerlemeOku(ham), bosIlerleme());
  }
  const okunan = ilerlemeOku({
    surum: 1,
    yapilar: { iyi: { dogru: 2.9, yanlis: 1, son: 7 }, eksi: { dogru: -1, yanlis: 0 }, bos: null, yazi: { dogru: 'x', yanlis: 0 } },
    turlar: [{ zaman: 1, dil: 'la', dogru: 3, toplam: 10 }, { dogru: 1, toplam: 0 }, null, 'x'],
  });
  assert.deepEqual(okunan.yapilar, { iyi: { dogru: 2, yanlis: 1, son: 7 } });
  assert.deepEqual(okunan.turlar, [{ zaman: 1, dil: 'la', dogru: 3, toplam: 10 }]);
});

test('turOku: yarım kalan tur sayfa yenilenince kaldığı yerden sürer', () => {
  let tur = turBaslat(ADAYLAR, bosIlerleme(), { sayi: 5, dil: 'tr', rastgele: tohumluRastgele(5) });
  tur = sonrakiSoru(/** @type {NonNullable<ReturnType<typeof cevapla>>} */ (cevapla(tur, tur.sorular[0].yapiId)).tur);
  tur = /** @type {NonNullable<ReturnType<typeof cevapla>>} */ (cevapla(tur, 'yanlis_yapi')).tur;
  const okunan = turOku(JSON.parse(JSON.stringify(tur)), new Set(ADAYLAR));
  assert.deepEqual(okunan, tur);
});

test('turOku: uygun olmayan kayıt geri çevrilir, doğruluk saklanan bayraktan değil cevaptan hesaplanır', () => {
  const adaylar = new Set(['a', 'b']);
  const gecerli = { surum: 1, dil: 'la', sira: 0, sorular: [{ yapiId: 'a', cevap: null, dogru: null }, { yapiId: 'b', cevap: null, dogru: null }] };
  assert.ok(turOku(gecerli, adaylar));
  assert.equal(turOku(null, adaylar), null);
  assert.equal(turOku({ ...gecerli, surum: 2 }, adaylar), null);
  assert.equal(turOku({ ...gecerli, sira: 2 }, adaylar), null, 'bitmiş tur sürdürülmez');
  assert.equal(turOku({ ...gecerli, sira: -1 }, adaylar), null);
  assert.equal(turOku({ ...gecerli, sira: 0.5 }, adaylar), null);
  assert.equal(turOku({ ...gecerli, sorular: 'x' }, adaylar), null);
  assert.equal(turOku(gecerli, new Set(['a'])), null, 'artık aday olmayan yapı sorulmaz');

  const hileli = { ...gecerli, sorular: [{ yapiId: 'a', cevap: 'b', dogru: true }, { yapiId: 'b', cevap: null, dogru: true }] };
  const okunan = turOku(hileli, adaylar);
  assert.ok(okunan);
  assert.deepEqual(okunan.sorular, [{ yapiId: 'a', cevap: 'b', dogru: false }, { yapiId: 'b', cevap: null, dogru: null }]);
});

test('turBaslat ve turOku: turun kaynağı saklanır; tanınmayan kaynak süresiz serbest turdur', () => {
  const kaynak = /** @type {const} */ ({ tur: 'unite', unite: 'buyuk-kemikler', sureli: true });
  const tur = turBaslat(['a', 'b'], bosIlerleme(), { dil: 'la', kaynak });
  assert.deepEqual(tur.kaynak, kaynak);
  assert.deepEqual(turBaslat(['a'], bosIlerleme(), { dil: 'la' }).kaynak, { tur: 'serbest', sureli: false });
  const adaylar = new Set(['a', 'b']);
  assert.deepEqual(turOku(JSON.parse(JSON.stringify(tur)), adaylar)?.kaynak, kaynak);
  const eski = { surum: 1, dil: 'la', sira: 0, sorular: [{ yapiId: 'a', cevap: null, dogru: null }] };
  assert.deepEqual(turOku(eski, adaylar)?.kaynak, { tur: 'serbest', sureli: false }, 'kaynağı olmayan eski kayıt');
  const gunluk = { ...eski, kaynak: { tur: 'gunluk', unite: 'kalp', gun: '2026-12-07', sureli: true } };
  assert.deepEqual(turOku(gunluk, adaylar)?.kaynak, { tur: 'gunluk', unite: 'kalp', gun: '2026-12-07', sureli: false }, 'günlük quiz süresizdir');
});

test('cevapla: puan verilirse soruya yazılır ve özette toplanır; süresi dolan soru yanlıştır', () => {
  let tur = turBaslat(['a', 'b'], bosIlerleme(), { dil: 'la', rastgele: tohumluRastgele(2) });
  const ilk = /** @type {NonNullable<ReturnType<typeof cevapla>>} */ (cevapla(tur, tur.sorular[0].yapiId, (d) => (d ? 15 : 0)));
  assert.equal(ilk.puan, 15);
  tur = sonrakiSoru(ilk.tur);
  const ikinci = /** @type {NonNullable<ReturnType<typeof cevapla>>} */ (cevapla(tur, '', () => 99));
  assert.equal(ikinci.dogru, false, 'süre doldu');
  assert.equal(ikinci.tur.sorular[1].cevap, '');
  assert.equal(turOzeti(ikinci.tur).puan, 15 + 99);
  const okunan = turOku(JSON.parse(JSON.stringify(ikinci.tur)), new Set(['a', 'b']));
  assert.equal(okunan?.sorular[1].dogru, false);
  assert.equal(okunan && turOzeti(okunan).puan, 114);
});
