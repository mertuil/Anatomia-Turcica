// @ts-check
// Eklem hareketleri (site/js/hareket.js) ve açıklık verisi (site/veri/hareketler.json).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  EKLEMLER, acikliklar, dondur, donusIsareti, eklemOnayli, katilanKaslar, kureUydur, sunulanEklemler,
  surguSiniri, tarifGerekleri, yanaCevir, yapilanHareket, yayinHareketleri,
} from '../site/js/hareket.js';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** @param {string} ad */
const oku = (ad) => JSON.parse(readFileSync(path.join(kok, 'site', 'veri', ad), 'utf8'));

/** @type {import('../site/js/hareket.js').HareketDosyasi} */
const dosya = oku('hareketler.json');

test('kureUydur: küre üstündeki noktalardan merkezi ve yarıçapı bulur', () => {
  /** @type {[number, number, number][]} */
  const noktalar = [];
  const m = [0.1, 1.4, -0.02];
  for (let i = 0; i < 40; i++) {
    const u = (i * 2.4) % (2 * Math.PI);
    const v = Math.acos(1 - (2 * (i + 0.5)) / 40);
    // Yarım küre: eklem başı gibi yalnız bir yanı görülen yüzey
    if (Math.cos(v) < -0.2) continue;
    noktalar.push([m[0] + 0.025 * Math.sin(v) * Math.cos(u), m[1] + 0.025 * Math.cos(v), m[2] + 0.025 * Math.sin(v) * Math.sin(u)]);
  }
  const k = kureUydur(noktalar);
  assert.ok(k);
  for (let i = 0; i < 3; i++) assert.ok(Math.abs(k.merkez[i] - m[i]) < 1e-9);
  assert.ok(Math.abs(k.yaricap - 0.025) < 1e-9);
  assert.equal(kureUydur([[0, 0, 0], [1, 0, 0], [0, 1, 0]]), null);
  assert.equal(kureUydur([[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [2, 3, 0]]), null, 'düzlemdeki noktalar');
});

test('dondur ve donusIsareti: sağ el kuralı', () => {
  const p = dondur([1, 0, 0], [0, 0, 0], [0, 0, 1], Math.PI / 2);
  assert.ok(Math.abs(p[0]) < 1e-12 && Math.abs(p[1] - 1) < 1e-12);
  // X ekseni çevresinde artı dönüşte aşağıdaki nokta (dirsek) öne gider
  assert.equal(donusIsareti([1, 0, 0], [0, 0, 0], [0, -1, 0], [0, 0, 1]), -1);
  assert.equal(donusIsareti([-1, 0, 0], [0, 0, 0], [0, -1, 0], [0, 0, 1]), 1);
  assert.deepEqual(yanaCevir([-1, 0, 0.5], 'sol'), [1, 0, 0.5]);
  assert.deepEqual(yanaCevir([-1, 0, 0.5], 'sag'), [-1, 0, 0.5]);
});

test('tarifler: kemik işaretleri ve kemikler veride var', () => {
  const isaretler = new Set(oku('isaretler.json').isaretler.map((/** @type {{ id: string }} */ i) => i.id));
  const yapilar = new Set(oku('yapilar.json').yapilar.map((/** @type {{ id: string }} */ y) => y.id));
  const kasTerimleri = oku('kartlar.json').kasTerimleri;
  for (const e of EKLEMLER) {
    assert.ok(kasTerimleri.eklemler[e.id], `${e.id}: kas kartlarında eklem kimliği yok`);
    const g = tarifGerekleri(e);
    for (const i of g.isaretler) assert.ok(isaretler.has(i), `${e.id}: ${i} işareti yok`);
    for (const k of g.kemikler) assert.ok(yapilar.has(k), `${e.id}: ${k} yapısı yok`);
    for (const h of e.eksenler) {
      for (const hareket of [h.arti, h.eksi].filter(Boolean)) assert.ok(kasTerimleri.hareketler[/** @type {string} */ (hareket)], `${e.id}: ${hareket} terimi yok`);
    }
  }
});

test('hareketler.json: her eklem tarifte var, her hareket bir eksenin ucu, kaynak sayfalı', () => {
  for (const e of dosya.eklemler) {
    const tarif = EKLEMLER.find((x) => x.id === e.id);
    assert.ok(tarif, `${e.id} tarifte yok`);
    const uclar = new Set(tarif.eksenler.flatMap((h) => [h.arti, h.eksi]));
    for (const h of e.hareketler) {
      assert.ok(uclar.has(h.hareket), `${e.id}/${h.hareket} hiçbir eksenin ucu değil`);
      assert.match(h.kaynak.sayfa, /\d/);
    }
  }
});

test('açıklıklar: onaysız eklem yalnız taslak görünümünde gelir', () => {
  /** @type {import('../site/js/hareket.js').HareketDosyasi} */
  const d = {
    surum: 1, haklar: 'x',
    eklemler: [
      { id: 'dirsek', dogrulandi: false, hareketler: [{ hareket: 'fleksiyon', aci: 150, kaynak: { eser: 'k', sayfa: '1' } }] },
      { id: 'diz', dogrulandi: true, hareketler: [{ hareket: 'fleksiyon', aci: 120, kaynak: { eser: 'k', sayfa: '2' } }, { hareket: 'ekstansiyon', aci: 10, kaynak: { eser: 'k', sayfa: '2' } }] },
    ],
  };
  assert.equal(acikliklar(d, 'dirsek', false).size, 0);
  assert.equal(acikliklar(d, 'dirsek', true).get('fleksiyon')?.aci, 150);
  assert.equal(eklemOnayli(d, 'diz'), true);
  assert.equal(eklemOnayli(d, 'dirsek'), false);
  const diz = /** @type {import('../site/js/hareket.js').EklemTarifi} */ (EKLEMLER.find((e) => e.id === 'diz'));
  assert.deepEqual(surguSiniri(diz.eksenler[0], acikliklar(d, 'diz', false)), { en: -10, enCok: 120 });
  assert.deepEqual(sunulanEklemler(d, false).map((x) => x.eklem.id), ['diz']);
  assert.deepEqual(sunulanEklemler(d, true).map((x) => x.eklem.id), ['dirsek', 'diz']);
  assert.equal(yapilanHareket(diz.eksenler[0], 30), 'fleksiyon');
  assert.equal(yapilanHareket(diz.eksenler[0], -5), 'ekstansiyon');
  assert.equal(yapilanHareket(diz.eksenler[0], 0), null);
  assert.deepEqual(sunulanEklemler(null, true), []);

  // Yayın kopyası: onaysız eklem çıkar; taslak görünümü de yalnız onaylıyı sunar (276).
  const yayin = yayinHareketleri(d);
  assert.deepEqual(yayin.eklemler.map((e) => e.id), ['diz']);
  assert.deepEqual(sunulanEklemler(yayin, true).map((x) => x.eklem.id), ['diz']);
  assert.deepEqual(yayin.eklemler[0], d.eklemler[1], 'onaylı eklem olduğu gibi kalır');
  assert.equal(d.eklemler.length, 2, 'süzgeç girdiyi değiştirmez');
});

test('katılan kaslar: rol sırası, onay süzgeci, tek kayıt', () => {
  const yapilar = [
    { id: 'a', kart: { dogrulandi: true, kas: { hareket: [{ eklem: 'dirsek', hareket: 'fleksiyon', rol: 'yardimci' }] } } },
    { id: 'b', kart: { dogrulandi: true, kas: { hareket: [{ eklem: 'dirsek', hareket: 'fleksiyon', rol: 'ana' }, { eklem: 'dirsek', hareket: 'fleksiyon', rol: 'yardimci' }] } } },
    { id: 'c', kart: { dogrulandi: false, kas: { hareket: [{ eklem: 'dirsek', hareket: 'fleksiyon', rol: 'ana' }] } } },
    { id: 'd', kart: { dogrulandi: true, kas: { hareket: [{ eklem: 'omuz', hareket: 'fleksiyon', rol: 'ana' }] } } },
    { id: 'e' },
  ];
  assert.deepEqual(katilanKaslar(yapilar, 'dirsek', 'fleksiyon').map((k) => `${k.yapi}:${k.rol}`), ['b:ana', 'a:yardimci']);
  assert.deepEqual(katilanKaslar(yapilar, 'dirsek', 'fleksiyon', true).map((k) => k.yapi), ['b', 'c', 'a']);
});

test('katılan kaslar: gerçek kartlarda her sunulan hareketin en az bir kası var', () => {
  const kartlar = oku('kartlar.json').kartlar.map((/** @type {{ id: string }} */ k) => ({ id: k.id, kart: k }));
  for (const { eklem, eksenler } of sunulanEklemler(dosya, true)) {
    for (const h of eksenler) {
      for (const hareket of [h.arti, h.eksi]) {
        if (!hareket || !acikliklar(dosya, eklem.id, true).has(hareket)) continue;
        assert.ok(katilanKaslar(kartlar, eklem.id, hareket).length > 0, `${eklem.id}/${hareket}: kas yok`);
      }
    }
  }
});

test('hareket düğmesi yalnız içerik yayındaysa görünür: AYAR.hareket.yayinda verideki onaylarla aynıdır', async () => {
  const { AYAR } = await import('../site/js/ayar.js');
  const dosya = oku('hareketler.json');
  const onayli = dosya.eklemler.some((/** @type {{ dogrulandi: boolean }} */ e) => e.dogrulandi === true);
  assert.equal(AYAR.hareket.yayinda, onayli, 'bir eklemin hareketleri onaylanınca site/js/ayar.js içinde hareket.yayinda true yapılmalı (KARARLAR 304)');
});
