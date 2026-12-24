/** Racha, «¡Justo!» y último tren: lo que se celebra tiene que ser cierto. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, toggle, CLOSE } from '../js/engine/game.js';
import { tier, milestone } from '../js/engine/streak.js';
import { MODES } from '../js/engine/levels.js';
import { nextTap } from './robot.js';

const perfect = (game, onEvent) => { while (!game.done) { for (let id; (id = nextTap(game)) !== null;) toggle(game, id); for (const e of step(game, 1 / 60)) onEvent?.(e); } return game; };

test('la racha suma con cada acierto, se corta con el error y recuerda la mejor', () => {
  const g = createGame({ level: 0, seed: 1, streak: 7 }); let n = 7, best = 7;
  while (!g.done) for (const e of step(g, 1 / 60)) if (e.type === 'arrive') { n = e.ok ? n + 1 : 0; best = Math.max(best, n); assert.equal(e.streak, n); }
  assert.equal(g.best, best); assert.ok(g.misses > 0);
});
test('la racha pasa al nivel siguiente', () => {
  let end; const g = perfect(createGame({ level: 2, seed: 3, streak: 21 }), (e) => { if (e.type === 'end') end = e.result; });
  assert.equal(end.streak, 21 + g.def.trains); assert.equal(end.best, end.streak);
});
test('se celebra más mientras más larga, y se anuncian 5, 10 y cada 10', () => {
  assert.deepEqual([1, 5, 10, 20, 50].map(tier), [0, 1, 2, 3, 3]);
  assert.deepEqual(Array.from({ length: 41 }, (_, i) => i).filter(milestone), [5, 10, 20, 30, 40]);
});
/** Lleva el primer tren hasta `left` segundos antes del desvío, con el desvío puesto al revés. */
const almost = (left) => {
  const g = createGame({ level: 0, seed: 1, lives: 99 });
  step(g, 1.6);
  const home = g.stationColors.indexOf(g.trains[0].color), want = g.net.switches[0].exits.findIndex((e) => e.reach.includes(home));
  if (g.switches[0] === want) toggle(g, 0);
  const edge = g.net.edges[g.net.root];
  while ((edge.length - g.trains[0].d) / g.def.speed > left) step(g, 1 / 120);
  return g;
};
const turn = (g) => { for (;;) for (const e of step(g, 1 / 120)) if (e.type === 'turn') return e; };
test('¡Justo!: solo si el cambio de último momento salvó al tren', () => {
  const late = almost(CLOSE - 0.1); toggle(late, 0); assert.equal(turn(late).close, true);
  const early = almost(CLOSE + 0.2); toggle(early, 0); assert.equal(turn(early).close, false);
  const idle = almost(CLOSE - 0.1); assert.equal(turn(idle).close, false, 'no se tocó');
  const wrong = almost(0.6); toggle(wrong, 0); while (wrong.time - wrong.flips[0].at < CLOSE + 0.05) step(wrong, 1 / 120);
  toggle(wrong, 0); assert.equal(turn(wrong).close, false, 'quedó mal puesto');
  const twice = almost(0.8); toggle(twice, 0); for (let i = 0; i < 58; i++) step(twice, 1 / 120);
  toggle(twice, 0); toggle(twice, 0); assert.equal(turn(twice).close, false, 'ir y volver no cuenta');
});
test('hay un solo último tren, y es el último en salir', () => {
  for (const mode of Object.keys(MODES)) for (const level of [0, 7, 14]) {
    const out = []; perfect(createGame({ level, mode, seed: 5 }), (e) => { if (e.type === 'spawn') out.push(e.train.last); });
    assert.equal(out.filter(Boolean).length, 1); assert.equal(out.at(-1), true);
  }
});
