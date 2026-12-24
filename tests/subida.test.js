/** La torre tiene que subir siempre: cada nivel deja menos margen que el anterior (ver `margin` en robot.js), sin bajones ni saltos bruscos. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, MODES, levelDef } from '../js/engine/levels.js';
import { margin } from './robot.js';

const curve = {};
for (const mode of Object.keys(MODES)) test(`${mode}: cada nivel es más difícil que el anterior`, () => {
  const m = curve[mode] = MAPS.map((_, level) => margin(level, mode, 100, 3000));
  // Dos niveles seguidos se parecen, y la medida varía un poco: se compara cada uno también con el de dos más atrás.
  m.forEach((x, i) => {
    if (i > 0) assert.ok(x < m[i - 1] * 1.04, `${mode} ${i + 1}: ${x.toFixed(2)} después de ${m[i - 1].toFixed(2)}`);
    if (i > 0) assert.ok(x > m[i - 1] * 0.8, `${mode} ${i + 1}: salto de ${m[i - 1].toFixed(2)} a ${x.toFixed(2)}`);
    if (i > 1) assert.ok(x < m[i - 2], `${mode} ${i + 1}: ${x.toFixed(2)}, y dos antes ${m[i - 2].toFixed(2)}`);
  });
});
test('en cada nivel, difícil deja menos margen que normal y experto menos que difícil', () => {
  MAPS.forEach((_, i) => assert.ok(curve.normal[i] > curve.dificil[i] * 1.15 && curve.dificil[i] > curve.experto[i] * 1.15, `nivel ${i + 1}`));
});
test('la espera entre trenes siempre varía, y nunca se hace larga', () => {
  for (const mode of Object.keys(MODES)) MAPS.forEach((_, i) => { const d = levelDef(i, mode); assert.ok(d.gap[1] >= d.gap[0] * 1.4 && d.gap[1] <= d.gap[0] * 2.7, `${mode} ${i + 1}`); });
});
