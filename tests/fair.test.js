import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../js/engine/game.js';
import { decisions, breath } from '../js/engine/fair.js';
import { MAPS, MODES, levelDef, tension, waves } from '../js/engine/levels.js';

for (const mode of Object.keys(MODES)) test(`${mode}: ninguna partida pide decidir más rápido de lo que promete su nivel`, () => {
  MAPS.forEach((_, level) => {
    const { calm } = levelDef(level, mode);
    const { breath: least } = createGame({ level, mode });
    assert.ok(least >= calm, `nivel ${level + 1}: ${least.toFixed(2)} s y prometía ${calm.toFixed(2)}`);
  });
});
test('cada tren se ve un rato antes de tener que decidir por él', () => {
  for (const mode of Object.keys(MODES)) MAPS.forEach((_, level) => {
    for (const { from, by } of decisions(createGame({ level, mode }))) assert.ok(by - from > 0.6, `${mode} ${level + 1}: ${(by - from).toFixed(2)} s`);
  });
});
test('trenes más juntos dejan menos tiempo para decidir', () => {
  const game = createGame({ level: 9, mode: 'normal' }), tight = { ...game, queue: game.queue.map((t) => ({ ...t, at: t.at / 2 })) };
  assert.ok(breath(tight) < breath(game));
});
test('la salida está programada: olas de calma y esfuerzo, siempre entre el mínimo y el máximo, cada una más intensa', () => {
  for (const mode of Object.keys(MODES)) MAPS.forEach((_, level) => {
    const { queue, def: { gap: [min, max], swap, trains } } = createGame({ level, mode }), waits = queue.slice(1).map((t, i) => t.at - queue[i].at);
    assert.ok(waits.every((w) => w >= min - 1e-9 && w <= Math.max(max, swap ? swap.room : 0) + 1e-9), `${mode} ${level + 1}`);
    assert.ok(Math.max(...waits) > Math.min(...waits) * 1.3, `${mode} ${level + 1}: ritmo plano`);
    const k = Array.from({ length: 200 }, (_, i) => tension(i / 199, trains)), n = waves(trains), peaks = Array.from({ length: n }, (_, w) => Math.max(...k.filter((_, i) => Math.floor((i / 199) * n) === w)));
    assert.ok(k[0] < 0.1 && peaks.every((p, i) => !i || p > peaks[i - 1]) && peaks.at(-1) > 0.95);
  });
});
