/** Los colores de un tablero: se distinguen al tiro, también con daltonismo, nunca se repiten y no cambian nada del juego. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALIKE, COLORS, EXTRA, PASSING, combos, pickColors } from '../js/engine/colors.js';
import { createGame, step, toggle } from '../js/engine/game.js';
import { createRng } from '../js/engine/rng.js';
import { PAINT, said, saidOf } from '../js/ui/paint.js';
import { nextTap, act } from './robot.js';
import { apart } from './vista.js';
import { BOARDS, each } from './tableros.js';

const pairs = (list) => list.flatMap((a, i) => list.slice(i + 1).map((b) => [a, b]));
const least = (set, sight) => Math.min(...pairs(set).map(([a, b]) => apart(PAINT[a].fill, PAINT[b].fill, sight)));

test('son diez colores más el negro y dos que se desbloquean, y todos salen', () => {
  assert.equal(new Set(COLORS).size, 13); assert.equal(COLORS.at(-1), PASSING);
  for (const c of COLORS) assert.ok(PAINT[c], c);
  assert.equal(new Set(combos({}, []).flat()).size, 10); assert.equal(new Set(combos({}).flat()).size, 12);
  for (const c of EXTRA) assert.ok(!combos({}, []).flat().includes(c), `${c} no sale sin desbloquearlo`);
});
test('los que van juntos se distinguen al menos tanto como los cuatro de siempre, también con daltonismo', () => {
  const old = ['rojo', 'azul', 'amarillo', 'verde', PASSING], common = least(old, 'comun'), blind = Math.min(least(old, 'protanopia'), least(old, 'deuteranopia'));
  for (const set of combos({})) {
    const all = [...set, PASSING];
    assert.ok(least(all, 'comun') >= common - 1, `${set}: ${least(all, 'comun').toFixed(1)}, y antes ${common.toFixed(1)}`);
    for (const sight of ['protanopia', 'deuteranopia']) assert.ok(least(all, sight) >= blind - 1, `${set}, ${sight}: ${least(all, sight).toFixed(1)}, y antes ${blind.toFixed(1)}`);
  }
});
test('ningún tablero usa un color que se confunda con algo que hay en él', () => {
  for (const { board, name } of BOARDS) {
    const all = combos(board), used = new Set(all.flat());
    assert.ok(combos(board, []).length >= 10, `${name}: ${all.length} combinaciones`);
    if (board.turns?.length) for (const set of all) for (const c of set) assert.ok(apart(PAINT[c].fill, PAINT.cerrada.fill, 'comun') > 25, `${name}: ${c} se parece a la estación cerrada`);
    if (board.link) assert.ok(!used.has('turquesa'), name);
    if (board.swap || board.turns?.length) assert.ok(!used.has('morado'), name);
  }
});
test('el sorteo da cuatro distintos, que casi no se repiten de un nivel al siguiente, y con el tiempo salen todos', () => {
  const rng = createRng(4), seen = new Set(); let last = [], same = 0;
  for (let i = 0; i < 400; i++) {
    const set = pickColors(BOARDS[(i * 7) % BOARDS.length].board, last, rng);
    assert.equal(new Set(set).size, 4); assert.ok(!ALIKE.some(([a, b]) => set.includes(a) && set.includes(b)), set.join());
    same += set.filter((c) => last.includes(c)).length; set.forEach((c) => seen.add(c)); last = set;
  }
  assert.equal(seen.size, 10); assert.ok(same / 400 < 1.5, `${same / 400} repetidos`);
});
test('cambiar los colores no cambia nada más: mismos momentos, mismos toques y mismo resultado', () => {
  each((_, b) => b.version === 0, (v, name) => {
    const paints = pickColors(BOARDS.find((b) => b.name === name).board, [], createRng(v.level + 1)), a = createGame(v), b = createGame({ ...v, paints });
    assert.deepEqual(b.queue.map(({ at, rescue }) => [at, rescue]), a.queue.map(({ at, rescue }) => [at, rescue])); assert.equal(b.breath, a.breath);
    const order = (g) => { const all = g.stationColors.filter(Boolean); return g.queue.map((t) => [t.color, t.final, ...t.paints.map((p) => p.to)].map((c) => all.indexOf(c))); };
    assert.deepEqual(order(b), order(a), name);
    const colors = b.stationColors.filter(Boolean); assert.equal(new Set(colors).size, colors.length); for (const c of colors) assert.ok(c === PASSING || paints.includes(c));
    while (!b.done) { for (let tap; (tap = nextTap(b)) !== null;) act(b, tap); step(b, 1 / 30); }
    assert.equal(b.misses, 0, name);
  });
  assert.ok(toggle(createGame({ level: 0 }), 0));
});
test('un color recién desbloqueado sale apenas puede', () => {
  for (const c of EXTRA) assert.ok(pickColors({}, [], createRng(2), [c], [c]).includes(c));
});
test('los nombres se dicen bien', () => {
  assert.deepEqual(['rojo', 'cafe', 'rosa'].map(said), ['rojo', 'café', 'rosa']);
  assert.deepEqual(['rojo', 'morado', 'cafe', 'azul'].map(saidOf), ['roja', 'morada', 'café', 'azul']);
});
