// @ts-check
// Quiz yolu ve puanlama (site/js/yol.js) ile yol dosyası (site/veri/quiz-yolu.json).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  ASAMA_PUANI, bunuBiliyorum, dersBoylari, dersBul, dersDurumlari, dersSonucu, dersler, siradakiDers, uniteDersOzeti,
  GECME_ORANI, HEDEFLER, PUAN, VARSAYILAN_HEDEF, bosOyun, bugunkuDurum, cevapPuani, duzeyEsigi, duzeyHesapla, gunAnahtari,
  gunlukSonucu, gunlukUnite, gunluguKaydet, hedefAyarla, oncekiGun, oyunOku, puanEkle, seriHesapla, siradakiUnite,
  tohumluRastgele, tumUniteler, uniteDurumlari, uniteSonucu, yildiz,
} from '../site/js/yol.js';

/** @type {import('../site/js/yol.js').YolDosyasi} */
const YOL = {
  surum: 1,
  bolumler: [
    {
      id: 'a', ad: { tr: 'A', en: 'A' },
      uniteler: [
        { id: 'a1', ad: { tr: 'A1', en: 'A1' }, sahne: 'sistem/iskelet', yapilar: ['x', 'y', 'z', 'w'] },
        { id: 'a2', ad: { tr: 'A2', en: 'A2' }, sahne: 'sistem/iskelet', yapilar: ['x', 'y', 'z', 'w'] },
        { id: 'a3', ad: { tr: 'A3', en: 'A3' }, sahne: 'sistem/iskelet', yapilar: ['x', 'y', 'z', 'w'] },
      ],
    },
    { id: 'b', ad: { tr: 'B', en: 'B' }, uniteler: [{ id: 'b1', ad: { tr: 'B1', en: 'B1' }, sahne: 'sistem/kas', yapilar: ['x', 'y', 'z', 'w'] }] },
  ],
};

test('gunAnahtari ve oncekiGun: yerel takvim günü; ay, yıl ve artık yıl geçişleri', () => {
  assert.equal(gunAnahtari(new Date(2026, 11, 7, 23, 59)), '2026-12-07');
  assert.equal(gunAnahtari(new Date(2026, 0, 1, 0, 0)), '2026-01-01');
  assert.equal(oncekiGun('2026-03-01'), '2026-02-28');
  assert.equal(oncekiGun('2028-03-01'), '2028-02-29');
  assert.equal(oncekiGun('2027-01-01'), '2026-12-31');
  assert.equal(oncekiGun('2026-03-30'), '2026-03-29', 'yaz saati geçişi');
});

test('cevapPuani: doğru 10; süreli turda kalan her 2 saniye 1 puan (en çok 10); günlükte iki kat; yanlış 0', () => {
  assert.equal(cevapPuani({ dogru: false, sureli: true, kalan: 20, gunluk: true }), 0);
  assert.equal(cevapPuani({ dogru: true }), PUAN.dogru);
  assert.equal(cevapPuani({ dogru: true, sureli: true, kalan: 7.9 }), 13);
  assert.equal(cevapPuani({ dogru: true, sureli: true, kalan: 60 }), 20);
  assert.equal(cevapPuani({ dogru: true, sureli: true, kalan: -3 }), 10);
  assert.equal(cevapPuani({ dogru: true, gunluk: true }), 20);
});

test('puanEkle: toplam ve günün puanı artar, hedefi geçen gün tamam olur; eski kayıt değişmez', () => {
  const bos = bosOyun();
  assert.equal(bos.hedef, VARSAYILAN_HEDEF);
  const o1 = puanEkle(bos, 30, '2026-12-07');
  assert.deepEqual(o1.gunler['2026-12-07'], { puan: 30, tamam: false });
  const o2 = puanEkle(o1, 20, '2026-12-07');
  assert.deepEqual(o2.gunler['2026-12-07'], { puan: 50, tamam: true });
  assert.equal(o2.toplam, 50);
  assert.equal(bos.toplam, 0);
  assert.equal(puanEkle(o2, 0, '2026-12-07'), o2, 'sıfır puan bir şey değiştirmez');
  assert.deepEqual(bugunkuDurum(o2, '2026-12-07'), { puan: 50, hedef: 50, tamam: true });
  assert.deepEqual(bugunkuDurum(o2, '2026-12-08'), { puan: 0, hedef: 50, tamam: false });
});

test('hedefAyarla: yalnız tanımlı hedefler; bugün yeni hedefi tutuyorsa gün tamam olur, geçmiş değişmez', () => {
  let o = puanEkle(bosOyun(), 30, '2026-12-06');
  o = puanEkle(o, 30, '2026-12-07');
  assert.equal(hedefAyarla(o, 35, '2026-12-07'), o);
  const yeni = hedefAyarla(o, 20, '2026-12-07');
  assert.equal(yeni.hedef, 20);
  assert.equal(yeni.gunler['2026-12-07'].tamam, true);
  assert.equal(yeni.gunler['2026-12-06'].tamam, false);
  assert.deepEqual([...HEDEFLER], [20, 50, 100]);
});

test('duzeyHesapla: eşikler 0, 100, 300, 600; düzey içindeki ilerleme', () => {
  assert.deepEqual([1, 2, 3, 4].map(duzeyEsigi), [0, 100, 300, 600]);
  assert.deepEqual(duzeyHesapla(0), { duzey: 1, bu: 0, gereken: 100 });
  assert.deepEqual(duzeyHesapla(99), { duzey: 1, bu: 99, gereken: 100 });
  assert.deepEqual(duzeyHesapla(100), { duzey: 2, bu: 0, gereken: 200 });
  assert.deepEqual(duzeyHesapla(650), { duzey: 4, bu: 50, gereken: 400 });
});

test('seriHesapla: ardışık tamam günleri; bugün tutmadıysa dünden sayılır; boşluk seriyi keser', () => {
  let o = bosOyun();
  for (const g of ['2026-12-01', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']) o = puanEkle(o, 50, g);
  assert.equal(seriHesapla(o, '2026-12-06'), 4);
  assert.equal(seriHesapla(o, '2026-12-07'), 4, 'bugün henüz oynanmadı');
  assert.equal(seriHesapla(o, '2026-12-08'), 0, 'dün kaçtı');
  o = puanEkle(o, 10, '2026-12-07');
  assert.equal(seriHesapla(o, '2026-12-07'), 4, 'bugün hedefin altında');
  o = puanEkle(o, 40, '2026-12-07');
  assert.equal(seriHesapla(o, '2026-12-07'), 5);
});

test('yildiz: geçme oranının altında 0, %80 ile 1, %90 ile 2, hepsi doğru 3', () => {
  assert.equal(GECME_ORANI, 0.8);
  assert.deepEqual([0.7, 0.8, 0.85, 0.9, 0.99, 1].map(yildiz), [0, 1, 1, 2, 2, 3]);
});

test('uniteDurumlari ve uniteSonucu: her bölümün ilk ünitesi açık; geçince sıradaki açılır; en iyi oran kalır', () => {
  let o = bosOyun();
  let d = uniteDurumlari(YOL, o);
  assert.deepEqual([...d].filter(([, v]) => v.acik).map(([k]) => k), ['a1', 'b1']);
  let s = uniteSonucu(o, 'a1', 7, 10);
  assert.equal(s.gecti, false);
  assert.equal(uniteDurumlari(YOL, s.oyun).get('a2')?.acik, false);
  s = uniteSonucu(s.oyun, 'a1', 9, 10);
  assert.deepEqual([s.gecti, s.ilkGecis], [true, true]);
  o = s.oyun;
  d = uniteDurumlari(YOL, o);
  assert.deepEqual(d.get('a1'), { acik: true, gecti: true, enIyi: 0.9, yildiz: 2 });
  assert.equal(d.get('a2')?.acik, true);
  assert.equal(d.get('a3')?.acik, false);
  s = uniteSonucu(o, 'a1', 5, 10);
  assert.deepEqual([s.gecti, s.ilkGecis], [false, false]);
  assert.deepEqual(s.oyun.uniteler.a1, { enIyi: 0.9, gecti: true }, 'kötü tur geçişi geri almaz');
  assert.equal(uniteSonucu(o, 'a1', 10, 10).ilkGecis, false);
  assert.equal(siradakiUnite(YOL, o)?.id, 'a2');
  assert.equal(uniteSonucu(bosOyun(), 'a1', 0, 0).gecti, false, 'sorusuz tur geçilmez');
});

test('gunlukUnite: aynı gün aynı ünite, günler arasında değişir; günlük sonuç yalnız o gün geçerli', () => {
  assert.equal(gunlukUnite(YOL, '2026-12-07')?.id, gunlukUnite(YOL, '2026-12-07')?.id);
  const gunler = Array.from({ length: 30 }, (_, i) => `2026-11-${String(i + 1).padStart(2, '0')}`);
  assert.ok(new Set(gunler.map((g) => gunlukUnite(YOL, g)?.id)).size > 1);
  assert.equal(gunlukUnite({ surum: 1, bolumler: [] }, '2026-12-07'), null);
  const o = gunluguKaydet(bosOyun(), { gun: '2026-12-07', dogru: 8, toplam: 10, puan: 160 });
  assert.deepEqual(gunlukSonucu(o, '2026-12-07'), { gun: '2026-12-07', dogru: 8, toplam: 10, puan: 160 });
  assert.equal(gunlukSonucu(o, '2026-12-08'), null);
});

test('tohumluRastgele: aynı tohum aynı dizi; 0 ile 1 arasında', () => {
  const a = tohumluRastgele('x');
  const b = tohumluRastgele('x');
  const dizi = Array.from({ length: 50 }, () => a());
  assert.deepEqual(dizi, Array.from({ length: 50 }, () => b()));
  assert.ok(dizi.every((x) => x >= 0 && x < 1));
  assert.notDeepEqual(dizi.slice(0, 5), Array.from({ length: 5 }, tohumluRastgele('y')));
});

test('oyunOku: bozuk ve eski kayıt boş oyun; geçersiz alanlar atılır', () => {
  assert.deepEqual(oyunOku(null), bosOyun());
  assert.deepEqual(oyunOku({ surum: 2, toplam: 5 }), bosOyun());
  const ham = {
    surum: 1, toplam: 120.7, hedef: 100, sureli: true,
    gunler: { '2026-12-07': { puan: 40, tamam: true }, kotu: { puan: 1 }, '2026-12-06': { puan: -1 } },
    uniteler: { a1: { enIyi: 0.9, gecti: true }, a2: { enIyi: 3, gecti: true } },
    gunluk: { gun: '2026-12-07', dogru: 11, toplam: 10, puan: 5 },
  };
  const o = oyunOku(JSON.parse(JSON.stringify(ham)));
  assert.equal(o.toplam, 120);
  assert.equal(o.hedef, 100);
  assert.equal(o.sureli, true);
  assert.deepEqual(Object.keys(o.gunler), ['2026-12-07']);
  assert.deepEqual(Object.keys(o.uniteler), ['a1']);
  assert.equal(o.gunluk, null, 'doğru sayısı toplamı geçemez');
  assert.equal(oyunOku({ ...ham, hedef: 7 }).hedef, VARSAYILAN_HEDEF);
});

test('tumUniteler: bölüm sırasıyla, bölüm içi sırayla', () => {
  assert.deepEqual(tumUniteler(YOL).map((u) => `${u.bolum.id}/${u.unite.id}/${u.sira}`), ['a/a1/0', 'a/a2/1', 'a/a3/2', 'b/b1/0']);
});

test('quiz-yolu.json: kimlikler tekil; her bölümde en az bir ünite', () => {
  const yol = JSON.parse(readFileSync(new URL('../site/veri/quiz-yolu.json', import.meta.url), 'utf8'));
  const uniteler = tumUniteler(yol);
  assert.ok(uniteler.length >= 10);
  assert.equal(new Set(uniteler.map((u) => u.unite.id)).size, uniteler.length);
  assert.equal(new Set(yol.bolumler.map((/** @type {{ id: string }} */ b) => b.id)).size, yol.bolumler.length);
});

// Dersler (317)

/** @type {import('../site/js/yol.js').Unite} */
const UNITE12 = { id: 'u', ad: { tr: 'U', en: 'U' }, sahne: 'sistem/iskelet', yapilar: Array.from({ length: 12 }, (_, i) => `y${i}`) };
const YOL2 = { surum: 1, bolumler: [{ id: 'b', ad: { tr: 'B', en: 'B' }, uniteler: [UNITE12, { ...UNITE12, id: 'v' }] }] };

test('dersBoylari: en az ders, boylar yakın, öndekiler bir fazla', () => {
  assert.deepEqual(dersBoylari(5), [5]);
  assert.deepEqual(dersBoylari(7), [7]);
  assert.deepEqual(dersBoylari(10), [5, 5]);
  assert.deepEqual(dersBoylari(12), [6, 6]);
  assert.deepEqual(dersBoylari(13), [7, 6]);
  assert.deepEqual(dersBoylari(16), [6, 5, 5]);
  assert.deepEqual(dersBoylari(9), [5, 4]);
  assert.deepEqual(dersBoylari(0), []);
});

test('dersler: sıra bozulmaz, kimlikler ünite/n; dersBul kimlikten bulur', () => {
  const d = dersler(UNITE12);
  assert.deepEqual(d.map((x) => x.id), ['u/1', 'u/2']);
  assert.deepEqual(d.flatMap((x) => x.yapilar), UNITE12.yapilar);
  assert.equal(dersBul(YOL2, 'v/2')?.ders.yapilar[0], 'y6');
  assert.equal(dersBul(YOL2, 'v/3'), null);
});

test('dersDurumlari ve dersSonucu: ilk ders açık; Keşfet geçilince sıradaki ders ve Alıştır açılır; puan ilk geçişte', () => {
  let o = bosOyun();
  let d = dersDurumlari(UNITE12, o);
  assert.deepEqual(d.map((x) => x.acik), [true, false]);
  assert.equal(siradakiDers(YOL2, o)?.id, 'u/1');
  const [d1] = dersler(UNITE12);
  let s = dersSonucu(o, d1, 0, 4, 6);
  assert.equal(s.gecti, false);
  assert.equal(s.bonus, 0);
  s = dersSonucu(s.oyun, d1, 0, 5, 6);
  assert.equal(s.gecti, true);
  assert.equal(s.ilkGecis, true);
  assert.equal(s.bonus, ASAMA_PUANI[0]);
  o = s.oyun;
  d = dersDurumlari(UNITE12, o);
  assert.deepEqual(d.map((x) => [x.acik, x.asama]), [[true, 1], [true, 0]]);
  assert.equal(siradakiDers(YOL2, o)?.id, 'u/2');
  // Geçilmiş aşama yeniden oynanınca ilerlemez, puan vermez; açılmamış aşama ilerlemez.
  assert.equal(dersSonucu(o, d1, 0, 6, 6).bonus, 0);
  assert.equal(dersSonucu(o, d1, 2, 6, 6).oyun.dersler['u/1'].asama, 1);
  s = dersSonucu(o, d1, 1, 6, 6);
  assert.equal(s.bonus, ASAMA_PUANI[1]);
  s = dersSonucu(s.oyun, d1, 2, 6, 6);
  assert.deepEqual(uniteDersOzeti(UNITE12, s.oyun), { toplam: 2, biten: 1, tac: 1 });
  assert.deepEqual(s.oyun.dersler['u/1'].enIyi, [5 / 6, 1, 1]);
});

test('bunuBiliyorum: bütün derslerde Keşfet geçilmiş sayılır, puan eklenmez; eski geçilmiş ünite de öyle sayılır', () => {
  const o = bunuBiliyorum(bosOyun(), UNITE12);
  assert.equal(o.toplam, 0);
  assert.deepEqual(dersDurumlari(UNITE12, o).map((x) => [x.acik, x.asama]), [[true, 1], [true, 1]]);
  const eski = { ...bosOyun(), uniteler: { u: { enIyi: 0.9, gecti: true } } };
  assert.deepEqual(uniteDersOzeti(UNITE12, eski), { toplam: 2, biten: 2, tac: 0 });
});

test('oyunOku: ders kayıtlarını okur, bozuklarını atar', () => {
  const o = oyunOku({ surum: 1, dersler: { 'u/1': { asama: 2, enIyi: [1, 0.9, 0] }, 'u/2': { asama: 5 }, 'u/3': { asama: 1, enIyi: [2] } } });
  assert.deepEqual(o.dersler, { 'u/1': { asama: 2, enIyi: [1, 0.9, 0] }, 'u/3': { asama: 1, enIyi: [0, 0, 0] } });
});

test('yol dosyası: her dersin boyu 4-7; 4 yapılık ders yalnız 8-9 yapılık ünitede', () => {
  /** @type {import('../site/js/yol.js').YolDosyasi} */
  const yol = JSON.parse(readFileSync(new URL('../site/veri/quiz-yolu.json', import.meta.url), 'utf8'));
  for (const { unite } of tumUniteler(yol)) {
    for (const d of dersler(unite)) {
      assert.ok(d.yapilar.length >= 4 && d.yapilar.length <= 7, `${d.id}: ${d.yapilar.length}`);
      if (d.yapilar.length < 5) assert.ok(unite.yapilar.length <= 9, d.id);
    }
  }
});
