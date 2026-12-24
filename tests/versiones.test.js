/** Versiones B a E de los niveles: tan justas y tan difíciles como la A, de verdad distintas, y sin repetirse en una partida nueva. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, finalColor, trainPoint, step, shopSign } from '../js/engine/game.js';
import { decisions } from '../js/engine/fair.js';
import { MAPS, MODES, PASSING, SHOP, levelDef, marginOf, versionsOf } from '../js/engine/levels.js';
import { VERSIONS, pickVersion, playedVersion } from '../js/engine/versions.js';
import { pointAt } from '../js/engine/track.js';
import { createRng } from '../js/engine/rng.js';
import { landscape } from '../js/ui/landscapes.js';
import { play, playAs, margin, PEOPLE } from './robot.js';

const modes = Object.keys(MODES), levels = Object.keys(VERSIONS).map(Number), ALL = [0, 1, 2, 3, 4];
const each = (fn) => { for (const level of levels) for (const mode of modes) for (let version = 1; version < versionsOf(level).length; version++) fn({ level, mode, version }, `${mode} ${level + 1}${'ABCDE'[version]}`); };

test('los niveles 1 a 5 tienen cinco versiones, con las mismas reglas que la A', () => {
  assert.deepEqual(levels, [0, 1, 2, 3, 4]);
  each(({ level, mode, version }, name) => {
    const a = createGame({ level, mode }), b = createGame({ level, mode, version });
    assert.equal(versionsOf(level).length, 5);
    for (const k of ['name', 'trains', 'speed', 'calm', 'signal']) assert.deepEqual(b.def[k], a.def[k], `${name}: ${k}`);
    assert.equal(b.stationColors.length, a.stationColors.length, name); assert.equal(!!b.def.shop, !!a.def.shop, name); assert.equal(!!b.def.swap, !!a.def.swap, name);
    assert.ok(b.def.gap[1] >= b.def.gap[0] * 1.4 && b.def.gap[1] <= b.def.gap[0] * 2.7, name);
    assert.deepEqual(b.queue, createGame({ level, mode, version }).queue);
  });
});
test('se notan distintas: otras vías, otras estaciones, otro orden de trenes y otro paisaje', () => {
  const maps = MAPS.flatMap((_, l) => versionsOf(l).map((v) => v.map.join()));
  assert.equal(new Set(maps).size, maps.length);
  for (const level of levels) {
    const grounds = ALL.map((v) => landscape(level, v).ground); assert.equal(new Set(grounds).size, 5);
    for (const mode of modes) assert.equal(new Set(ALL.map((version) => createGame({ level, mode, version }).queue.map((t) => t.color).join())).size, 5, `${mode} ${level + 1}`);
    const places = ALL.map((version) => createGame({ level, version }).net.stations.map((s) => `${s.x},${s.y}`));
    for (const a of ALL) for (const b of ALL) if (a < b) assert.ok(places[a].filter((p) => places[b].includes(p)).length <= 1, `nivel ${level + 1}${'ABCDE'[a]} y ${'ABCDE'[b]}`);
  }
});
test('justas: dan el tiempo para decidir que promete el nivel y todos los colores salen', () => each((v, name) => {
  const g = createGame(v), { calm } = levelDef(v.level, v.mode);
  assert.ok(g.breath >= calm, `${name}: ${g.breath.toFixed(2)} s`);
  for (const { from, by } of decisions(g)) assert.ok(by - from > 0.6, name);
  assert.equal(new Set(g.queue.map(finalColor)).size, g.stationColors.length, name);
  assert.equal(g.stationColors.filter((c) => c === PASSING).length, 1);
}));
test('siempre se pueden hacer perfectas, sin trenes encimados', () => each((v, name) => {
  const r = play({ ...v, dt: 1 / 30, onStep: (game) => {
    const p = game.trains.map((t) => trainPoint(game, t, 0.4)).filter((q) => !q.inside);
    p.forEach((a, k) => p.slice(k + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 0.9, name)));
  } });
  assert.ok(r.passed && r.hits === r.total, name);
}));
test('taller: sobre la vía, con espacio, y todo tren que sale tiene su estación adelante', () => each((v, name) => {
  const g = createGame({ ...v, lives: 99 });
  if (!g.def.shop) return;
  const { edge, at, reach, spot } = g.def.shop, e = g.net.edges[edge], p = pointAt(e, at);
  assert.ok(Math.hypot(p.x - spot[0], p.y - spot[1]) < 0.05 && e.length - at >= 2.4 && at >= 1.1, name);
  for (const o of [...g.net.stations, ...g.net.switches]) assert.ok(Math.hypot(o.x - p.x, o.y - p.y) > 1.4, name);
  assert.ok(g.stationColors.every((c, id) => c === PASSING || reach.includes(id)), name);
  assert.ok(g.queue.slice(0, 6).some((t) => t.paint), `${name}: la novedad se ve luego`);
  while (!g.done) { step(g, 1 / 30); assert.ok(g.trains.filter((t) => t.route.at(-1) === edge && t.d >= at - SHOP.ahead && t.d < at + SHOP.seen).length <= 1, name); shopSign(g); }
}));
test('igual de difíciles: la suerte de qué versión toca no decide la partida', () => {
  for (const mode of modes) for (const level of levels) {
    const m = ALL.map((version) => margin(level, mode, 100, 3000, undefined, version)), want = marginOf(level, mode);
    assert.ok(Math.max(...m) / Math.min(...m) < 1.1, `${mode} ${level + 1}: ${m.map((x) => x.toFixed(2))}`);
    m.forEach((x) => assert.ok(Math.abs(x / want - 1) < 0.08, `${mode} ${level + 1}: ${x.toFixed(2)}, se quería ${want.toFixed(2)}`));
    const who = { normal: 'casual', dificil: 'buena', experto: 'experta' }[mode];
    const lost = ALL.map((version) => { const dealt = createGame({ level, mode, version, lives: 99 }); let n = 0; for (let seed = 1; seed <= 300; seed++) n += playAs(PEOPLE[who], { level, mode, seed, dealt }).misses; return n / 300; });
    assert.ok(Math.max(...lost) - Math.min(...lost) < 0.09, `${mode} ${level + 1}: pierde ${lost}`);
  }
});
test('en una partida nueva nunca se repite: una versión no vuelve hasta 3 partidas después, salen todas y el orden no es fijo', () => {
  const orders = new Set();
  for (let seed = 1; seed <= 200; seed++) {
    const rng = createRng(seed), out = []; let recent = seed % 2 ? [] : [0];
    for (let i = 0; i < 40; i++) { const v = pickVersion(recent, 5, rng); assert.equal(pickVersion(recent, 1, rng), 0); recent = JSON.parse(JSON.stringify(playedVersion(recent, 5, v))); out.push(v); }
    if (seed % 2 === 0) assert.notEqual(out[0], 0, 'quien ya conocía la A parte con otra');
    out.forEach((v, i) => assert.ok(!out.slice(Math.max(0, i - 3), i).includes(v), out.join('')));
    assert.equal(new Set(out).size, 5); orders.add(out.slice(20, 30).join(''));
  }
  assert.ok(orders.size > 150);
});
