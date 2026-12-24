import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, toggle, trainPoint, result, POINTS } from '../js/engine/game.js';
import { MAPS, MODES, levelDef } from '../js/engine/levels.js';
import { play } from './robot.js';

const run = (game, seconds) => { const ev = []; for (let t = 0; t < seconds; t += 1 / 60) ev.push(...step(game, 1 / 60)); return ev; };

test('la misma semilla repite la partida', () => {
  const a = createGame({ level: 3, seed: 7 }), b = createGame({ level: 3, seed: 7 });
  assert.deepEqual(a.queue, b.queue);
  assert.deepEqual(a.stationColors, b.stationColors);
  assert.notDeepEqual(a.queue, createGame({ level: 3, seed: 8 }).queue);
});
test('el desvío decide la vía, y no afecta al tren que ya entró', () => {
  const game = createGame({ level: 0, seed: 1 });
  let turn;
  while (!(turn = step(game, 1 / 60).find((e) => e.type === 'turn'))) { /* avanza */ }
  const chosen = game.net.switches[0].exits[game.switches[0]].edge;
  assert.equal(turn.train.route.at(-1), chosen);
  assert.ok(toggle(game, 0));
  run(game, 0.5);
  assert.equal(turn.train.route.at(-1), chosen);
  assert.equal(toggle(game, 99), false);
});
test('puntaje: acierto, racha y error que la corta', () => {
  const game = createGame({ level: 0, seed: 1 });
  const arrivals = [];
  while (!game.done) arrivals.push(...step(game, 1 / 60).filter((e) => e.type === 'arrive'));
  assert.equal(arrivals.length, game.def.trains);
  let streak = 0, score = 0;
  for (const a of arrivals) {
    assert.equal(a.ok, game.stationColors[a.station] === a.train.color);
    streak = a.ok ? streak + 1 : 0;
    if (a.ok) score += POINTS.hit + Math.min((streak - 1) * POINTS.streakStep, POINTS.streakMax);
  }
  assert.ok(game.misses > 0, 'sin tocar nada hay errores');
  assert.equal(game.score, score);
  assert.equal(game.hits + game.misses, game.def.trains);
});
test('estrellas y límite de errores', () => {
  const at = (misses) => { const r = result({ ...createGame({ level: 0 }), misses }); return [r.passed, r.stars]; };
  assert.deepEqual([0, 1, 2, 3, 4].map(at), [[true, 3], [true, 2], [true, 1], [true, 1], [false, 0]]);
});
test('un salto grande de tiempo no pierde trenes', () => {
  const game = createGame({ level: 14, mode: 'dificil', seed: 3 });
  while (!game.done) step(game, 2.5);
  assert.equal(game.hits + game.misses, levelDef(14, 'dificil').trains);
});
for (const mode of Object.keys(MODES)) MAPS.forEach((_, i) => {
  test(`${mode}, nivel ${i + 1}: siempre se puede hacer perfecto y salen todos los colores`, () => {
    for (let seed = 1; seed <= 8; seed++) {
      const seen = new Set();
      const r = play({ level: i, mode, seed, onStep: (_, ev) => ev.forEach((e) => e.type === 'spawn' && seen.add(e.train.color)) });
      assert.equal(r.misses, 0, `semilla ${seed}`);
      assert.equal(r.stars, 3);
      assert.equal(seen.size, createGame({ level: i }).net.stations.length);
    }
  });
  test(`${mode}, nivel ${i + 1}: los trenes nunca se montan uno sobre otro`, () => {
    play({ level: i, mode, seed: 5, dt: 1 / 20, onStep: (game) => {
      const p = game.trains.map((t) => trainPoint(game, t, 0.4)).filter((q) => !q.inside);
      p.forEach((a, k) => p.slice(k + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 0.9)));
    } });
  });
});
test('son 15 niveles y cada uno trae más trenes, más rápidos y más seguidos', () => {
  assert.equal(MAPS.length, 15);
  const stations = (l) => l.map.join('').split('o').length;
  for (const mode of Object.keys(MODES)) for (let i = 1; i < MAPS.length; i++) {
    const a = levelDef(i - 1, mode), b = levelDef(i, mode);
    assert.ok(b.trains > a.trains && b.speed > a.speed && b.gap[1] < a.gap[1] && stations(b) >= stations(a), `${mode} ${i + 1}`);
  }
});
test('en el mismo nivel, difícil pide más que medio, y medio más que fácil', () => {
  for (let i = 0; i < MAPS.length; i++) {
    const [a, b, c] = ['facil', 'medio', 'dificil'].map((m) => levelDef(i, m));
    assert.ok(a.trains < b.trains && b.trains < c.trains && a.speed < b.speed && b.speed < c.speed && a.gap[1] > b.gap[1] && b.gap[1] > c.gap[1]);
  }
});
test('ningún nivel es imposible: con un toque cada 0,7 s se ganan casi todas las partidas', () => {
  for (const mode of Object.keys(MODES)) for (let i = 0; i < MAPS.length; i++) {
    let wins = 0;
    for (let seed = 100; seed < 120; seed++) wins += play({ level: i, mode, seed, rest: 0.7, look: 3, dt: 1 / 30 }).passed;
    assert.ok(wins >= 17, `${mode} ${i + 1}: ${wins} de 20`);
  }
});
