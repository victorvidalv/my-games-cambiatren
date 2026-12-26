/** La torre: cómo sube de un nivel al siguiente y de un modo al otro. Lo que cuesta de verdad se mide en personas.js. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, MODES, levelDef, marginOf, nameOf } from '../js/engine/levels.js';

test('en cada nivel, difícil deja menos margen que normal y experto menos que difícil', () => {
  MAPS.forEach((_, i) => { const [a, b, c] = Object.keys(MODES).map((mode) => marginOf(i, mode)); assert.ok(a > b * 1.15 && b > c * 1.15, `nivel ${i + 1}: ${[a, b, c].map((x) => x.toFixed(2))}`); });
});
test('la espera entre trenes siempre varía, y nunca se hace larga', () => {
  for (const mode of Object.keys(MODES)) MAPS.forEach((_, i) => { const d = levelDef(i, mode); assert.ok(d.gap[1] >= d.gap[0] * 1.4 && d.gap[1] <= d.gap[0] * 2.7, `${mode} ${i + 1}`); });
});
test('los 45 niveles tienen nombres distintos, y es el que se ve al jugar', () => {
  const names = Object.keys(MODES).flatMap((mode) => MAPS.map((_, i) => { assert.equal(levelDef(i, mode).name, nameOf(i, mode)); return nameOf(i, mode); }));
  assert.equal(new Set(names).size, 45); assert.ok(names.every(Boolean));
});
