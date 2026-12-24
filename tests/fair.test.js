import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../js/engine/game.js';
import { decisions, breath } from '../js/engine/fair.js';
import { MAPS, MODES, levelDef, WARM_UP } from '../js/engine/levels.js';

for (const mode of Object.keys(MODES)) test(`${mode}: ninguna partida pide decidir más rápido de lo que promete su nivel`, () => {
  MAPS.forEach((_, level) => {
    const { calm } = levelDef(level, mode);
    for (let seed = 1; seed <= 200; seed++) {
      const game = createGame({ level, mode, seed: seed * 7907 });
      assert.ok(game.breath >= calm, `nivel ${level + 1}, semilla ${seed}: ${game.breath.toFixed(2)} s y prometía ${calm.toFixed(2)}`);
    }
  });
});
test('cada tren se ve un rato antes de tener que decidir por él', () => {
  for (const mode of Object.keys(MODES)) MAPS.forEach((_, level) => {
    for (const { from, by } of decisions(createGame({ level, mode, seed: 9 }))) assert.ok(by - from > 0.6, `${mode} ${level + 1}: ${(by - from).toFixed(2)} s`);
  });
});
test('trenes más juntos dejan menos tiempo para decidir', () => {
  const game = createGame({ level: 9, mode: 'normal', seed: 4 }), tight = { ...game, queue: game.queue.map((t) => ({ ...t, at: t.at / 2 })) };
  assert.ok(breath(tight) < breath(game));
});
test('los trenes salen con esperas variadas, siempre entre el mínimo y el máximo', () => {
  for (const mode of Object.keys(MODES)) MAPS.forEach((_, level) => {
    const { gap: [min, max] } = levelDef(level, mode);
    for (let seed = 1; seed <= 40; seed++) {
      const { queue } = createGame({ level, mode, seed }), waits = queue.slice(1).map((t, i) => t.at - queue[i].at);
      assert.ok(Math.min(...waits) >= min - 1e-9 && Math.max(...waits) <= max * WARM_UP + 1e-9, `${mode} ${level + 1}: ${Math.min(...waits).toFixed(2)} a ${Math.max(...waits).toFixed(2)} s`);
      assert.ok(Math.max(...waits) > Math.min(...waits) * 1.25, `${mode} ${level + 1}: esperas casi iguales`);
    }
  });
});
