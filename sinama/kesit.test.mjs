// @ts-check
// Kesit düzlemleri (site/js/kesit.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { DUZLEM_SIRASI, duzlemKur, kalanda, ortaSeviye, seviyeAraligi } from '../site/js/kesit.js';

test('transvers düzlem alt yarıyı, ters çevrilince üst yarıyı bırakır', () => {
  const d = duzlemKur('transvers', 1.2);
  assert.ok(kalanda(d, [0, 1.0, 0]));
  assert.ok(!kalanda(d, [0, 1.4, 0]));
  const t = duzlemKur('transvers', 1.2, true);
  assert.ok(!kalanda(t, [0, 1.0, 0]));
  assert.ok(kalanda(t, [0, 1.4, 0]));
});

test('koronal düzlem arka yarıyı, sagital düzlem hastanın sol yarısını bırakır', () => {
  const k = duzlemKur('koronal', 0);
  assert.ok(kalanda(k, [0, 1, -0.05]) && !kalanda(k, [0, 1, 0.05]));
  const s = duzlemKur('sagital', 0);
  assert.ok(kalanda(s, [0.05, 1, 0]) && !kalanda(s, [-0.05, 1, 0]));
});

test('sürgünün aralığı kutunun o eksenini biraz payla kapsar', () => {
  /** @type {{ min: [number, number, number], max: [number, number, number] }} */
  const kutu = { min: [-0.3, 0, -0.15], max: [0.3, 1.8, 0.15] };
  for (const tur of DUZLEM_SIRASI) {
    const a = seviyeAraligi(tur, kutu);
    assert.ok(a.en < a.enCok && a.adim > 0);
  }
  const a = seviyeAraligi('transvers', kutu);
  assert.ok(a.en < 0 && a.enCok > 1.8);
  assert.ok(Math.abs(ortaSeviye(a) - 0.9) < 1e-9);
});
