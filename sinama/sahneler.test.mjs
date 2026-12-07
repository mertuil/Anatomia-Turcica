// @ts-check
// Hazır sahneler: sistem sahnelerinin katmanları, bölge sahnelerinin süzgeci, odağı ve
// sunulan çeşitleri. Kuralların bir bölümü küçük örnek kayıtlarla, bölge tanımlarının veriyle
// uyumu yayınlanan veri dosyasıyla sınanır.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { METINLER } from '../site/js/dil.js';
import { agKatmanlari, katmanlariKur } from '../site/js/katman.js';
import {
  BOLGELER, SAHNE_CESITLERI, UZUN_YAPI_SISTEMLERI, bolgeCesitleri, bolgeDisi, bolgeKayitlari, bolgeTanimi, sahneCesidi, sahneKur,
} from '../site/js/sahneler.js';
import { agTarafi } from '../site/js/veri.js';

/**
 * @typedef {import('../site/js/veri.js').TemelYapi} TemelYapi
 * @typedef {import('../site/js/sahneler.js').SahneVerisi} SahneVerisi
 */

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** @type {TemelYapi[]} */
const temel = JSON.parse(readFileSync(path.join(kok, 'site/veri/yapilar.json'), 'utf8')).yapilar;
const katmanlar = katmanlariKur(temel);
/** @type {SahneVerisi} */
const veri = { temel, katmanlar, agKatmani: agKatmanlari(katmanlar) };
const kimlikten = new Map(temel.map((y) => [y.id, y]));

/** Bölge sahnesini kurar; kurulamazsa sınama düşer. @param {string} bolge @param {string} cesit @param {'sag' | 'sol' | null} [taraf] */
function bolgeSahnesi(bolge, cesit, taraf = null) {
  const s = sahneKur(veri, { tur: 'bolge', bolge, cesit, taraf });
  assert.ok(s, `${bolge} / ${cesit}`);
  return s;
}

// ---------------------------------------------------------------------------
// Küçük örnek: kural sınamaları
// ---------------------------------------------------------------------------

/**
 * @param {string} id @param {string} sistem @param {string} tur
 * @param {{ bolge?: string, altBolge?: string, cift?: boolean }} [ek]
 * @returns {TemelYapi}
 */
function kayit(id, sistem, tur, { bolge, altBolge, cift = true } = {}) {
  /** @type {TemelYapi} */
  const y = { id, ta2: null, tur, sistem, taraf: cift ? 'cift' : 'tek', denetlendi: false, model: { dosya: sistem, aglar: cift ? [`${id}_sag`, `${id}_sol`] : [id] } };
  if (bolge) y.bolge = bolge;
  if (altBolge) y.altBolge = altBolge;
  return y;
}

test('alt bölgesi yazılmamış damar ve sinir her alt bölgeye girer; öbür sistemlerinki yalnız bütün bölgeye', () => {
  const ornek = [
    kayit('humerus', 'iskelet', 'kemik', { bolge: 'ust-ekstremite', altBolge: 'kol' }),
    kayit('biceps', 'kas', 'kas', { bolge: 'ust-ekstremite', altBolge: 'kol' }),
    kayit('n_medianus', 'sinir', 'sinir', { bolge: 'ust-ekstremite' }),
    kayit('fascia_x', 'kas', 'fasya', { bolge: 'ust-ekstremite' }),
    kayit('radius', 'iskelet', 'kemik', { bolge: 'ust-ekstremite', altBolge: 'on-kol' }),
  ];
  const kol = /** @type {import('../site/js/sahneler.js').BolgeTanimi} */ (bolgeTanimi('kol'));
  const butun = /** @type {import('../site/js/sahneler.js').BolgeTanimi} */ (bolgeTanimi('ust-ekstremite'));
  const kemikKas = /** @type {import('../site/js/sahneler.js').SahneCesidi} */ (sahneCesidi('kemik-kas'));
  const kolda = bolgeKayitlari(ornek, kol, kemikKas);
  assert.deepEqual(kolda.kendi.map((y) => y.id), ['humerus', 'biceps', 'n_medianus']);
  // Radius kolun bağlam kemiğidir; alt bölgesiz kayıt bağlama girmez.
  assert.deepEqual(kolda.baglam.map((y) => y.id), ['radius']);
  assert.deepEqual(bolgeKayitlari(ornek, butun, kemikKas).kendi.map((y) => y.id), ['humerus', 'biceps', 'n_medianus', 'fascia_x', 'radius']);
  assert.deepEqual(UZUN_YAPI_SISTEMLERI, ['dolasim', 'sinir']);
});

test('bölge süzgeci dışında kalanlar: tek tek eklenenler süzgece takılmaz', () => {
  const suzgec = new Set(['a', 'b']);
  assert.deepEqual(bolgeDisi(['a', 'b', 'c', 'd'], suzgec, new Set(['d'])), ['c']);
  assert.deepEqual(bolgeDisi(new Set(['a']), suzgec, new Set()), []);
});

test('bilinmeyen sistem, bölge ya da çeşit kurulmaz', () => {
  assert.equal(sahneKur(veri, { tur: 'sistem', sistem: 'yok' }), null);
  assert.equal(sahneKur(veri, { tur: 'bolge', bolge: 'yok', cesit: 'kemik-kas', taraf: null }), null);
  assert.equal(sahneKur(veri, { tur: 'bolge', bolge: 'kol', cesit: 'yok', taraf: null }), null);
});

// ---------------------------------------------------------------------------
// Tanımlar
// ---------------------------------------------------------------------------

test('bölge ve çeşit kimlikleri tektir; üst bölge listede kendi altlarından önce gelir', () => {
  const bolgeler = BOLGELER.map((b) => b.id);
  assert.equal(new Set(bolgeler).size, bolgeler.length);
  assert.equal(new Set(SAHNE_CESITLERI.map((c) => c.id)).size, SAHNE_CESITLERI.length);
  for (const [i, b] of BOLGELER.entries()) {
    if (!b.ust) continue;
    const ust = BOLGELER.findIndex((u) => u.id === b.ust);
    assert.ok(ust >= 0 && ust < i, `${b.id}: üst bölge ${b.ust}`);
    assert.equal(bolgeTanimi(b.ust)?.tarafli ?? false, b.tarafli ?? false, `${b.id}: taraf seçimi üst bölgesiyle aynı olmalı`);
  }
});

test('her bölgenin ve çeşidin iki dilde arayüz adı var', () => {
  for (const dil of /** @type {const} */ (['tr', 'en'])) {
    const tanimli = new Set(Object.keys(METINLER[dil]));
    for (const b of BOLGELER) assert.ok(tanimli.has(`bolge.${b.id}`), `${dil}: bolge.${b.id}`);
    for (const c of SAHNE_CESITLERI) assert.ok(tanimli.has(`sahneCesidi.${c.id}`), `${dil}: sahneCesidi.${c.id}`);
  }
});

test('bölge seçicilerinin bölge ve alt bölge adları veride geçer', () => {
  const bolgeler = new Set(temel.map((y) => y.bolge).filter(Boolean));
  const altlar = new Set(temel.map((y) => y.altBolge).filter(Boolean));
  for (const b of BOLGELER) {
    for (const s of [...b.secici, ...(b.kemik ?? [])]) {
      if (typeof s === 'string') continue;
      assert.ok(bolgeler.has(s.bolge), `${b.id}: bölge ${s.bolge}`);
      for (const a of s.alt ?? []) assert.ok(altlar.has(a), `${b.id}: alt bölge ${a}`);
    }
  }
});

test('adıyla yazılan bölge yapıları ve bağlam kemikleri veride var; bağlamdakiler modelli iskelet kayıtlarıdır', () => {
  for (const b of BOLGELER) {
    for (const s of b.secici) if (typeof s === 'string') assert.ok(kimlikten.get(s)?.model, `${b.id}: ${s}`);
    for (const s of b.kemik ?? []) {
      if (typeof s !== 'string') continue;
      const y = kimlikten.get(s);
      assert.ok(y?.model?.aglar.length, `${b.id}: ${s} modelli olmalı`);
      assert.equal(y.sistem, 'iskelet', `${b.id}: ${s}`);
    }
  }
  for (const c of SAHNE_CESITLERI) {
    for (const id of c.baglam ?? []) {
      const y = kimlikten.get(id);
      assert.ok(y?.model?.aglar.length, `${c.id}: ${id} modelli olmalı`);
      assert.equal(y.sistem, 'iskelet', `${c.id}: ${id}`);
    }
    for (const s of [...c.sistemler, ...c.asil, ...Object.keys(c.opaklik ?? {})]) assert.ok(katmanlar.some((k) => k.sistem === s), `${c.id}: ${s}`);
  }
});

// ---------------------------------------------------------------------------
// Sistem sahneleri
// ---------------------------------------------------------------------------

test('sistem sahnesi sistemi varsayılan alt katmanlarıyla ve iskeletle açar; süzgeç yoktur', () => {
  for (const k of katmanlar) {
    const s = sahneKur(veri, { tur: 'sistem', sistem: k.sistem });
    if (!s) {
      // Yalnız varsayılanda kapalı alt katmanları olan sistemin sahnesi olmaz.
      assert.ok(k.altlar.every((a) => !a.varsayilan || !a.aglar.length), k.sistem);
      continue;
    }
    assert.equal(s.suzgec, null);
    assert.equal(s.yon, 'on');
    assert.ok(s.odak.length > 0);
    assert.ok(s.odak.every((ag) => veri.agKatmani.get(ag)?.sistem === k.sistem), `${k.sistem}: odak yalnız sistemin ağları`);
    for (const a of k.altlar) assert.equal(s.durum.altKapali.has(a.id), !a.varsayilan, a.id);
    if (k.sistem === 'iskelet') {
      assert.deepEqual([...s.durum.acik], ['iskelet']);
      assert.equal(s.durum.opaklik.size, 0);
    } else {
      assert.deepEqual([...s.durum.acik].sort(), [k.sistem, 'iskelet'].sort());
      // Kaslar ve eklemler kemiklere tutunur: iskelet opaktır. Öbür sistemlerde saydamdır.
      const beklenen = k.sistem === 'kas' || k.sistem === 'eklem' ? undefined : 0.3;
      assert.equal(s.durum.opaklik.get('iskelet'), beklenen, k.sistem);
    }
  }
  const kas = sahneKur(veri, { tur: 'sistem', sistem: 'kas' });
  assert.ok(kas?.durum.altKapali.has('kas/fasya') && kas.durum.altKapali.has('kas/bursa'), 'fasya ve bursalar kapalı');
});

// ---------------------------------------------------------------------------
// Bölge sahneleri (yayınlanan veriyle)
// ---------------------------------------------------------------------------

test('her bölge en az bir çeşit sunar; ana bölgeler kemik-kas ve damar-sinir sunar; dişler yalnız baştadır', () => {
  for (const b of BOLGELER) {
    const cesitler = bolgeCesitleri(veri, b.id);
    assert.ok(cesitler.length > 0, b.id);
    if (!b.ust) for (const c of ['kemik-kas', 'damar-sinir']) assert.ok(cesitler.includes(c), `${b.id}: ${c}`);
    assert.equal(cesitler.includes('dis'), b.id === 'bas', `${b.id}: dişler`);
    // Sunulan çeşitler panel sırasındadır.
    assert.deepEqual(cesitler, SAHNE_CESITLERI.map((c) => c.id).filter((c) => cesitler.includes(c)));
  }
});

test('alt bölgenin yapıları üst bölgesinin yapıları arasındadır', () => {
  for (const b of BOLGELER) {
    if (!b.ust) continue;
    const ust = /** @type {import('../site/js/sahneler.js').BolgeTanimi} */ (bolgeTanimi(b.ust));
    for (const c of SAHNE_CESITLERI) {
      const ustteki = new Set(bolgeKayitlari(temel, ust, c).kendi.map((y) => y.id));
      const disarida = bolgeKayitlari(temel, b, c).kendi.filter((y) => !ustteki.has(y.id)).map((y) => y.id);
      assert.deepEqual(disarida, [], `${b.id} ⊄ ${b.ust} (${c.id})`);
    }
  }
});

test('ekstremitelerin kasları alt bölgelere dağılmıştır', () => {
  // Alt bölgesiz kas, hiçbir alt bölge sahnesinde görünmezdi.
  const altsiz = temel.filter((y) => y.model && (y.bolge === 'ust-ekstremite' || y.bolge === 'alt-ekstremite') && (y.tur === 'kas' || y.tur === 'kas-bolumu') && !y.altBolge);
  assert.deepEqual(altsiz.map((y) => y.id), []);
});

test('bölge sahnesi: çeşidin sistemleri açık, süzgeç bölgenin yapıları ve bağlam kemikleri, odak asıl sistemlerde', () => {
  for (const b of BOLGELER) {
    for (const cesit of bolgeCesitleri(veri, b.id)) {
      const c = /** @type {import('../site/js/sahneler.js').SahneCesidi} */ (sahneCesidi(cesit));
      const s = bolgeSahnesi(b.id, cesit);
      assert.deepEqual([...s.durum.acik].sort(), [...c.sistemler].sort(), `${b.id}/${cesit}`);
      assert.ok(s.suzgec && s.suzgec.size >= s.odak.length);
      const suzgec = /** @type {Set<string>} */ (s.suzgec);
      for (const ag of s.odak) {
        assert.ok(suzgec.has(ag), `${b.id}/${cesit}: odak süzgeçte`);
        assert.ok(c.asil.includes(/** @type {string} */ (veri.agKatmani.get(ag)?.sistem)), `${b.id}/${cesit}: odak asıl sistemde`);
      }
      assert.equal(s.yon, b.id === 'sirt' ? 'arka' : 'on', `${b.id}: kameranın yönü`);
    }
  }
  const damar = bolgeSahnesi('kol', 'damar-sinir');
  assert.equal(damar.durum.opaklik.get('iskelet'), 0.3, 'damar ve sinir sahnesinde iskelet saydam');
  assert.ok(damar.durum.altKapali.has('kas/fasya'));
  // Kolu geçen uzun sinir çizilir, ama kamera onun bütününe (ele kadar) değil, kolun yapılarına bakar.
  const medianus = /** @type {string[]} */ (kimlikten.get('nervus_medianus')?.model?.aglar);
  assert.ok(medianus.some((ag) => damar.suzgec?.has(ag)));
  assert.ok(!medianus.some((ag) => damar.odak.includes(ag)));
});

test('taraf seçilince süzgeçte öbür tarafın ağı kalmaz; taraf seçilmezse iki taraf da vardır', () => {
  for (const b of BOLGELER.filter((x) => x.tarafli)) {
    const cesit = bolgeCesitleri(veri, b.id)[0];
    const sag = /** @type {Set<string>} */ (bolgeSahnesi(b.id, cesit, 'sag').suzgec);
    const sol = /** @type {Set<string>} */ (bolgeSahnesi(b.id, cesit, 'sol').suzgec);
    const iki = /** @type {Set<string>} */ (bolgeSahnesi(b.id, cesit, null).suzgec);
    assert.ok([...sag].every((ag) => agTarafi(ag) !== 'sol'), `${b.id}: sağda sol ağ`);
    assert.ok([...sol].every((ag) => agTarafi(ag) !== 'sag'), `${b.id}: solda sağ ağ`);
    assert.ok([...iki].some((ag) => agTarafi(ag) === 'sag') && [...iki].some((ag) => agTarafi(ag) === 'sol'), b.id);
    assert.equal(iki.size, new Set([...sag, ...sol]).size, b.id);
  }
  // Taraf seçilemeyen bölgede taraf yok sayılır.
  assert.deepEqual(bolgeSahnesi('bas', 'kemik-kas', 'sag').suzgec, bolgeSahnesi('bas', 'kemik-kas', null).suzgec);
});

test('diş sahnesinde yalnız dişler ve çene kemikleri çizilir', () => {
  const s = bolgeSahnesi('bas', 'dis');
  const kayitlar = new Set([...(/** @type {Set<string>} */ (s.suzgec))].map((ag) => temel.find((y) => y.model?.aglar.includes(ag))));
  for (const y of kayitlar) assert.ok(y && (y.tur === 'dis' || y.id === 'maxilla' || y.id === 'mandibula'), y?.id);
  assert.ok([...kayitlar].some((y) => y?.tur === 'dis'));
});
