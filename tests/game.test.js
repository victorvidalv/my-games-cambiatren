import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, toggle, finalColor, trainPoint, LIVES } from '../js/engine/game.js';
import { turnRoom } from '../js/engine/rules.js';
import { MAPS, MODES, levelDef, versionsOf, PASSING } from '../js/engine/levels.js';
import { play, climb, PEOPLE } from './robot.js';

const run = (game, seconds) => { const ev = []; for (let t = 0; t < seconds; t += 1 / 60) ev.push(...step(game, 1 / 60)); return ev; };

test('cada nivel está programado: siempre igual en su modo, y distinto en cada modo', () => {
  MAPS.forEach((_, level) => {
    const [a, b, c] = Object.keys(MODES).map((mode) => createGame({ level, mode })), order = (g) => g.queue.map((t) => t.color).join();
    assert.deepEqual(a.queue, createGame({ level, mode: 'normal' }).queue); assert.deepEqual(a.stationColors, createGame({ level }).stationColors);
    assert.ok(order(a) !== order(b) && order(b) !== order(c), `nivel ${level + 1}`);
  });
});
/** Lleva el primer tren hasta `d` casillas dentro del primer desvío, bien o mal encaminado. */
const over = (d, well) => {
  const g = createGame({ level: 0 });
  step(g, 1.6);
  const [train] = g.trains, { exits } = g.net.switches[0], good = exits.findIndex((e) => e.reach.includes(g.stationColors.indexOf(train.color)));
  if ((g.switches[0] === good) !== well) toggle(g, 0);
  while (train.route.length < 2 || train.d < d) step(g, 1 / 240);
  g.time += 1; // para que el toque de preparación no cuente como último momento
  return { g, train, good: exits[good].edge, bad: exits[1 - good].edge };
};
test('un tren que va pasando sobre el círculo se desvía al tocarlo, hasta que salió un 30 %', () => {
  const room = turnRoom(createGame({ level: 0 }).net, 0);
  for (const d of [0, 0.5, 1, room - 0.05]) {
    const wrong = over(d, false); assert.equal(toggle(wrong.g, 0), 'saved'); assert.equal(wrong.train.route.at(-1), wrong.good);
    const right = over(d, true); assert.equal(toggle(right.g, 0), true); assert.equal(right.train.route.at(-1), right.bad);
    toggle(right.g, 0); assert.equal(right.train.route.at(-1), right.good, 'y se puede volver atrás');
  }
  const gone = over(room + 0.02, false); assert.equal(toggle(gone.g, 0), true); assert.equal(gone.train.route.at(-1), gone.bad, 'ya salió del círculo');
  assert.equal(toggle(gone.g, 99), false);
});
test('en todos los mapas se puede desviar al menos hasta la mitad del tren, nunca hay dos sobre el mismo círculo, y el taller queda más allá', () => {
  for (const mode of Object.keys(MODES)) MAPS.forEach((_, level) => versionsOf(level).forEach((_, version) => {
    const g = createGame({ level, version, mode }), name = `${mode} ${level + 1}${'ABCDE'[version]}`;
    g.net.switches.forEach((sw, id) => {
      const room = turnRoom(g.net, id);
      assert.ok(room > 1.125, `${name}: ${room}`); assert.ok(room < g.def.gap[0] * g.def.speed, name);
      for (const { edge } of sw.exits) if (g.def.shop?.edge === edge) assert.ok(g.def.shop.at > room, `taller ${name}: ${g.def.shop.at}`);
    });
  }));
});
test('cada error cuesta una vida; al perder la última se termina y dice qué pasó', () => {
  const game = createGame({ level: 0 }), all = [];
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
  const game = createGame({ level: 1, lives: 1 });
  while (!game.done) step(game, 1 / 60);
  assert.equal(game.misses, 1);
  assert.equal(game.lives, 0);
});
test('un salto grande de tiempo no pierde trenes', () => {
  const game = createGame({ level: 14, mode: 'experto' });
  while (!game.done) step(game, 2.5);
  assert.equal(game.hits + game.misses + game.trains.length + game.queue.length, levelDef(14, 'experto').trains);
});
for (const mode of Object.keys(MODES)) MAPS.forEach((_, i) => {
  test(`${mode}, nivel ${i + 1}: siempre se puede hacer perfecto y salen todos los colores`, () => {
    const seen = new Set();
    const r = play({ level: i, mode, onStep: (_, ev) => ev.forEach((e) => e.type === 'arrive' && seen.add(e.train.color)) });
    assert.ok(r.passed && r.hits === r.total);
    assert.equal(seen.size, createGame({ level: i }).net.stations.length);
  });
  test(`${mode}, nivel ${i + 1}: los trenes nunca se montan uno sobre otro`, () => {
    play({ level: i, mode, dt: 1 / 20, onStep: (game) => {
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
    assert.ok(a.trains < b.trains && b.trains < c.trains && a.speed < b.speed && b.speed < c.speed && a.gap[0] > b.gap[0] && b.gap[0] > c.gap[0] && a.calm > b.calm && b.calm > c.calm);
  }
});
/** Segundos por toque con los que cada modo se tiene que poder ganar hasta el último nivel. */
const REST = { normal: 1, dificil: 0.75, experto: 0.55 };
test('ningún nivel es imposible: a un ritmo de toques razonable se ganan casi todas las partidas', () => {
  for (const mode of Object.keys(MODES)) for (let i = 0; i < MAPS.length; i++) {
    let wins = 0;
    for (let k = 0; k < 20; k++) wins += play({ level: i, mode, rest: REST[mode] * (0.8 + k * 0.01), look: 3, dt: 1 / 30 }).misses < 3;
    assert.ok(wins >= 17, `${mode} ${i + 1}: ${wins} de 20`);
  }
});
/** Subidas completas de personas de mentira (ver robot.js): cada modo tiene que costar lo que promete. */
test('normal se termina, difícil pide jugar bien, experto pide ser experto, y no perder ni un corazón cuesta en todos', () => {
  const done = {}, runs = (who, mode) => (done[who + mode] ??= Array.from({ length: 300 }, (_, i) => climb(PEOPLE[who], mode, i + 500)));
  const rate = (who, mode, ok) => runs(who, mode).filter(ok).length / 300;
  const top = (r) => r.top, clean = (r) => r.top && r.lives === LIVES;
  const between = (x, a, b, what) => assert.ok(x >= a && x <= b, `${what}: ${x.toFixed(2)}`);
  between(rate('casual', 'normal', top), 0.55, 0.92, 'normal, jugador tranquilo termina');
  between(rate('buena', 'normal', top), 0.9, 1, 'normal, buen jugador termina');
  between(rate('casual', 'dificil', top), 0, 0.12, 'difícil, jugador tranquilo termina');
  between(rate('buena', 'dificil', top), 0.7, 0.98, 'difícil, buen jugador termina');
  between(rate('buena', 'experto', top), 0, 0.1, 'experto, buen jugador termina');
  between(rate('experta', 'experto', top), 0.7, 0.98, 'experto, jugador experto termina');
  // La subida perfecta es el gran reto de cada modo.
  between(rate('casual', 'normal', clean), 0, 0.1, 'normal, jugador tranquilo sin perder un corazón');
  between(rate('buena', 'dificil', clean), 0, 0.15, 'difícil, buen jugador sin perder un corazón');
  between(rate('experta', 'experto', clean), 0, 0.15, 'experto, jugador experto sin perder un corazón');
});

test('el tren negro está en los 15 niveles y su destino no es una estación más', async () => {
  for (const mode of Object.keys(MODES)) for (let level = 0; level < MAPS.length; level++) {
    const g = createGame({ level, mode });
    assert.equal(g.stationColors.filter((c) => c === PASSING).length, 1);
    assert.equal(new Set(g.stationColors).size, g.net.stations.length);
    assert.ok(g.queue.some((t) => finalColor(t) === PASSING), `${mode} ${level + 1} sin tren negro`);
  }
});
