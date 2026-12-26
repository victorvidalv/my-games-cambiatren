/** Las versiones de los niveles: tan justas y tan difíciles como la A, de verdad distintas, y sin repetirse en una partida nueva. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame, finalColor, trainPoint } from '../js/engine/game.js';
import { MAPS, MODES, PASSING, levelDef, mechanicsOf, versionsOf } from '../js/engine/levels.js';
import { pickVersion, playedVersion } from '../js/engine/versions.js';
import { createRng } from '../js/engine/rng.js';
import { landscape, SKIES } from '../js/ui/landscapes.js';
import { play } from './robot.js';
import { BOARDS, each } from './tableros.js';

const modes = Object.keys(MODES), LETTERS = 'ABC';
const every = (fn) => each(() => true, fn);
/** Un mapa y su reflejo de arriba abajo se juegan igual: cuentan como el mismo. */
const FLIP = { '╭': '╰', '╰': '╭', '╮': '╯', '╯': '╮', '┬': '┴', '┴': '┬' };
const mirror = (map) => [...map].reverse().map((row) => [...row].map((c) => FLIP[c] ?? c).join(''));

test('son 135 tableros: 15 niveles por modo con tres versiones, y ninguno se repite, ni en otro modo ni dado vuelta', () => {
  assert.equal(BOARDS.length, 135);
  for (const mode of modes) MAPS.forEach((_, level) => assert.equal(versionsOf(level, mode).length, 3));
  const seen = new Map();
  for (const { board, name } of BOARDS) {
    const key = [board.map.join(), mirror(board.map).join()].sort()[0];
    assert.ok(!seen.has(key), `${name} es igual a ${seen.get(key)}`); seen.set(key, name);
  }
});
test('las tres versiones de un nivel siguen las mismas reglas', () => every((v, name) => {
  const a = createGame({ ...v, version: 0 }), b = createGame(v);
  for (const k of ['name', 'trains', 'speed', 'calm', 'signal']) assert.deepEqual(b.def[k], a.def[k], `${name}: ${k}`);
  assert.deepEqual(mechanicsOf(b.def), mechanicsOf(a.def), name);
  assert.equal(b.def.turns.length, a.def.turns.length, name); assert.equal(b.stationColors.length, a.stationColors.length, name);
  assert.ok(b.def.gap[1] >= b.def.gap[0] * 1.4 && b.def.gap[1] <= b.def.gap[0] * 2.7, name);
  assert.deepEqual(b.queue, createGame(v).queue);
}));
test('se notan distintas: otras estaciones, otro orden de trenes y otro paisaje', () => {
  for (const mode of modes) MAPS.forEach((_, level) => {
    const games = [0, 1, 2].map((version) => createGame({ level, mode, version })), name = `${mode} ${level + 1}`;
    assert.equal(new Set(games.map((g) => g.queue.map((t) => t.color).join())).size, 3, name);
    const places = games.map((g) => g.net.stations.map((s) => `${s.x},${s.y}`));
    for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) assert.ok(places[a].filter((p) => places[b].includes(p)).length <= 1, `${name}${LETTERS[a]} y ${LETTERS[b]}`);
  });
  MAPS.forEach((_, level) => assert.equal(new Set(modes.flatMap((mode) => [0, 1, 2].map((version) => landscape(level, { mode, version }).ground))).size, 9, `nivel ${level + 1}: nueve caras del lugar`));
});
test('justas: dan el tiempo para decidir que promete el nivel y todos los colores salen', () => every((v, name) => {
  const g = createGame(v), { calm } = levelDef(v.level, v.mode);
  assert.ok(g.breath >= calm, `${name}: ${g.breath.toFixed(2)} s`);
  assert.equal(new Set(g.queue.map(finalColor)).size, g.stationColors.filter(Boolean).length, name);
  assert.equal(g.stationColors.filter((c) => c === PASSING).length, 1);
}));
test('siempre se pueden hacer perfectas, sin trenes encimados', () => every((v, name) => {
  const r = play({ ...v, dt: 1 / 30, onStep: (game) => {
    const p = game.trains.map((t) => trainPoint(game, t, 0.4)).filter((q) => !q.inside);
    p.forEach((a, k) => p.slice(k + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 0.9, name)));
  } });
  assert.ok(r.passed && r.hits === r.total, name);
}));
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
test('con dos versiones se alternan', () => {
  const rng = createRng(3), out = []; let recent = [0];
  for (let i = 0; i < 6; i++) { const v = pickVersion(recent, 2, rng); recent = playedVersion(recent, 2, v); out.push(v); }
  assert.deepEqual(out, [1, 0, 1, 0, 1, 0]);
});
test('en cada partida el clima pasa por tres que se distinguen y calzan con el lugar', () => {
  const css = readFileSync(new URL('../css/weather.css', import.meta.url), 'utf8');
  every(({ mode, level, version }, name) => {
    const faces = Array.from({ length: SKIES }, (_, sky) => landscape(level, { mode, version, sky })), [{ skies: kinds }] = faces;
    assert.equal(new Set(kinds).size, 3, name);
    assert.equal(new Set(faces.map((f) => f.weather)).size, 3, `${name}: siempre parte igual`);
    for (const f of faces) { assert.deepEqual([...f.skies].sort(), [...kinds].sort()); assert.equal(f.ground, faces[0].ground); }
    for (const k of kinds) assert.ok(k === null || css.includes(`.${k}`), k);
    assert.ok(!(kinds.includes('rain') && kinds.includes('storm')) && !(kinds.includes('snowfall') && kinds.includes('blizzard')), 'se parecen demasiado');
    if (faces[0].dark) assert.ok(!kinds.includes('sun'), 'de noche no hay sol');
  });
});
