import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, toggle, trainPoint, LIVES } from '../js/engine/game.js';
import { MAPS, MODES, levelDef } from '../js/engine/levels.js';
import { play, climb, PEOPLE } from './robot.js';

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
test('cada error cuesta una vida; al perder la última se termina y dice qué pasó', () => {
  const game = createGame({ level: 0, seed: 1 }), all = [];
  while (!game.done) all.push(...step(game, 1 / 60)); // sin tocar nada
  const arrivals = all.filter((e) => e.type === 'arrive'), last = arrivals.at(-1), { result } = all.at(-1);
  assert.equal(arrivals.filter((e) => !e.ok).length, LIVES);
  assert.equal(last.ok, false);
  assert.equal(result.lives, 0);
  assert.equal(result.passed, false);
  assert.equal(result.hits, arrivals.length - LIVES);
  assert.deepEqual(result.miss, { train: last.train.color, station: game.stationColors[last.station] });
  assert.deepEqual(step(game, 1), []);
  assert.equal(toggle(game, 0), false);
});
test('las vidas que quedan pasan al nivel siguiente', () => {
  const game = createGame({ level: 1, seed: 1, lives: 1 });
  while (!game.done) step(game, 1 / 60);
  assert.equal(game.misses, 1);
  assert.equal(game.lives, 0);
});
test('un salto grande de tiempo no pierde trenes', () => {
  const game = createGame({ level: 14, mode: 'experto', seed: 3 });
  while (!game.done) step(game, 2.5);
  assert.equal(game.hits + game.misses + game.trains.length + game.queue.length, levelDef(14, 'experto').trains);
});
for (const mode of Object.keys(MODES)) MAPS.forEach((_, i) => {
  test(`${mode}, nivel ${i + 1}: siempre se puede hacer perfecto y salen todos los colores`, () => {
    for (let seed = 1; seed <= 8; seed++) {
      const seen = new Set();
      const r = play({ level: i, mode, seed, onStep: (_, ev) => ev.forEach((e) => e.type === 'spawn' && seen.add(e.train.color)) });
      assert.ok(r.passed && r.hits === r.total, `semilla ${seed}`);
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
test('son 15 niveles y cada uno trae más trenes y más rápidos', () => {
  assert.equal(MAPS.length, 15);
  const stations = (l) => l.map.join('').split('o').length;
  for (const mode of Object.keys(MODES)) for (let i = 1; i < MAPS.length; i++) {
    const a = levelDef(i - 1, mode), b = levelDef(i, mode);
    assert.ok(b.trains > a.trains && b.speed > a.speed && stations(b) >= stations(a), `${mode} ${i + 1}`);
  }
});
test('en el mismo nivel, experto pide más que difícil, y difícil más que normal', () => {
  for (let i = 0; i < MAPS.length; i++) {
    const [a, b, c] = ['normal', 'dificil', 'experto'].map((m) => levelDef(i, m));
    assert.ok(a.trains < b.trains && b.trains < c.trains && a.speed < b.speed && b.speed < c.speed && a.gap[1] > b.gap[1] && b.gap[1] > c.gap[1] && a.calm > b.calm && b.calm > c.calm);
  }
});
/** Segundos por toque con los que cada modo se tiene que poder ganar hasta el último nivel. */
const REST = { normal: 1, dificil: 0.75, experto: 0.55 };
test('ningún nivel es imposible: a un ritmo de toques razonable se ganan casi todas las partidas', () => {
  for (const mode of Object.keys(MODES)) for (let i = 0; i < MAPS.length; i++) {
    let wins = 0;
    for (let seed = 100; seed < 120; seed++) wins += play({ level: i, mode, seed, rest: REST[mode], look: 3, dt: 1 / 30 }).misses < LIVES;
    assert.ok(wins >= 17, `${mode} ${i + 1}: ${wins} de 20`);
  }
});
/** Subidas completas de personas de mentira (ver robot.js): cada modo tiene que costar lo que promete. */
test('normal cuesta un poco, en difícil cuesta llegar al 15 y experto es muy exigente pero se logra', () => {
  const rate = (who, mode, ok) => Array.from({ length: 60 }, (_, i) => climb(PEOPLE[who], mode, i + 500)).filter(ok).length / 60;
  const top = (r) => r.top, last = (r) => r.reached === MAPS.length;
  const between = (x, a, b, what) => assert.ok(x >= a && x <= b, `${what}: ${x.toFixed(2)}`);
  between(rate('casual', 'normal', last), 0.2, 0.65, 'normal, jugador tranquilo llega al 15');
  between(rate('buena', 'normal', last), 0.8, 1, 'normal, buen jugador llega al 15');
  between(rate('buena', 'dificil', last), 0.3, 0.7, 'difícil, buen jugador llega al 15');
  between(rate('experta', 'experto', top), 0.12, 0.5, 'experto, jugador experto termina');
  between(rate('buena', 'experto', last), 0, 0.05, 'experto, buen jugador llega al 15');
});

test('el tren negro está en los 15 niveles y su destino no es una estación más', async () => {
  const { MAPS, PASSING, MODES } = await import('../js/engine/levels.js');
  for (const mode of Object.keys(MODES)) for (let level = 0; level < MAPS.length; level++) for (let seed = 1; seed <= 5; seed++) {
    const g = createGame({ level, mode, seed });
    assert.equal(g.stationColors.filter((c) => c === PASSING).length, 1);
    assert.equal(new Set(g.stationColors).size, g.net.stations.length);
    assert.ok(g.queue.some((t) => t.color === PASSING), `${mode} ${level + 1} sin tren negro`);
  }
});
