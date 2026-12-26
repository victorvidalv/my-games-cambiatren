import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../js/engine/game.js';
import { decisions, breath } from '../js/engine/fair.js';
import { MAPS, MODES, levelDef, tension, waves } from '../js/engine/levels.js';
import { each } from './tableros.js';
import { idle, IDLE } from './robot.js';

for (const mode of Object.keys(MODES)) test(`${mode}: ninguna partida pide decidir más rápido de lo que promete su nivel`, () => {
  each((_, b) => b.mode === mode, (v, name) => {
    const { calm } = levelDef(v.level, mode), { breath: least } = createGame(v);
    assert.ok(least >= calm, `${name}: ${least.toFixed(2)} s y prometía ${calm.toFixed(2)}`);
  });
});
test('cada tren se ve un rato antes de tener que decidir por él', () => {
  each(() => true, (v, name) => { for (const { from, by } of decisions(createGame(v))) assert.ok(by - from > 0.6, `${name}: ${(by - from).toFixed(2)} s`); });
});
test(`desde el nivel 4 nunca pasan más de ${IDLE} segundos sin nada que tocar`, () => {
  each((_, b) => b.level >= 3, (v, name) => { const still = idle(decisions(createGame(v))); assert.ok(still <= IDLE, `${name}: ${still.toFixed(1)} s`); });
});
test('trenes más juntos dejan menos tiempo para decidir', () => {
  const game = createGame({ level: 9, mode: 'normal' }), tight = { ...game, queue: game.queue.map((t) => ({ ...t, at: t.at / 2 })) };
  assert.ok(breath(tight) < breath(game));
});
test('la salida está programada: olas de calma y esfuerzo, siempre entre el mínimo y el máximo, cada una más intensa', () => {
  for (const mode of Object.keys(MODES)) MAPS.forEach((_, level) => {
    const { queue, def: { gap: [min, max], pairs, trains } } = createGame({ level, mode }), waits = queue.slice(1).map((t, i) => t.at - queue[i].at);
    assert.ok(waits.every((w) => w >= min - 1e-9 && w <= Math.max(max, ...pairs.map((p) => p.room)) + 1e-9), `${mode} ${level + 1}`);
    assert.ok(Math.max(...waits) > Math.min(...waits) * 1.3, `${mode} ${level + 1}: ritmo plano`);
    const k = Array.from({ length: 200 }, (_, i) => tension(i / 199, trains)), n = waves(trains), peaks = Array.from({ length: n }, (_, w) => Math.max(...k.filter((_, i) => Math.floor((i / 199) * n) === w)));
    assert.ok(k[0] < 0.1 && peaks.every((p, i) => !i || p > peaks[i - 1]) && peaks.at(-1) > 0.95);
  });
});
