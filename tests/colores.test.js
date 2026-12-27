/** Los colores de un tablero: se distinguen al tiro, también con daltonismo, nunca se repiten y no cambian nada del juego. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { ALIKE, COLORS, PASSING, combos, pickColors } from '../js/engine/colors.js';
import { createGame, step, toggle } from '../js/engine/game.js';
import { createRng } from '../js/engine/rng.js';
import { PAINT, said, saidOf } from '../js/ui/paint.js';
import { nextTap, act } from './robot.js';
import { BOARDS, each } from './tableros.js';

// Diferencia entre dos colores (CIEDE2000), con la vista de cualquiera y como los ve alguien con daltonismo rojo-verde completo (Machado y otros, 2009).
const SIGHT = {
  comun: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
};
const times = (m, v) => m.map((row) => row.reduce((sum, a, i) => sum + a * v[i], 0));
const linear = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
function lab(hex, sight) {
  const seen = times(SIGHT[sight], linear(hex)).map((c) => Math.min(1, Math.max(0, c)));
  const [x, y, z] = times([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]], seen).map((c, i) => c / [0.95047, 1, 1.08883][i]).map((t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116));
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const RAD = Math.PI / 180;
function apart(one, two, sight) {
  const [L1, a1, b1] = lab(one, sight), [L2, a2, b2] = lab(two, sight), mean = ((Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2) ** 7, G = 1.5 - 0.5 * Math.sqrt(mean / (mean + 25 ** 7));
  const c1 = Math.hypot(a1 * G, b1), c2 = Math.hypot(a2 * G, b2), hue = (a, b) => (Math.atan2(b, a * G) / RAD + 360) % 360, h1 = hue(a1, b1), h2 = hue(a2, b2);
  let turn = h2 - h1; if (turn > 180) turn -= 360; if (turn < -180) turn += 360;
  let h = (h1 + h2) / 2; if (Math.abs(h1 - h2) > 180) h += h < 180 ? 180 : -180;
  const L = (L1 + L2) / 2, c = (c1 + c2) / 2, T = 1 - 0.17 * Math.cos((h - 30) * RAD) + 0.24 * Math.cos(2 * h * RAD) + 0.32 * Math.cos((3 * h + 6) * RAD) - 0.2 * Math.cos((4 * h - 63) * RAD);
  const dL = (L2 - L1) / (1 + (0.015 * (L - 50) ** 2) / Math.sqrt(20 + (L - 50) ** 2)), dC = (c2 - c1) / (1 + 0.045 * c), dH = (2 * Math.sqrt(c1 * c2) * Math.sin((turn / 2) * RAD)) / (1 + 0.015 * c * T);
  const twist = -2 * Math.sqrt(c ** 7 / (c ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((h - 275) / 25) ** 2)) * RAD);
  return Math.sqrt(dL ** 2 + dC ** 2 + dH ** 2 + twist * dC * dH);
}
const pairs = (list) => list.flatMap((a, i) => list.slice(i + 1).map((b) => [a, b]));
const least = (set, sight) => Math.min(...pairs(set).map(([a, b]) => apart(PAINT[a].fill, PAINT[b].fill, sight)));

test('son diez colores más el negro, y todos salen', () => {
  assert.equal(new Set(COLORS).size, 11); assert.equal(COLORS.at(-1), PASSING);
  for (const c of COLORS) assert.ok(PAINT[c], c);
  assert.equal(new Set(combos({}).flat()).size, 10);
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
    assert.ok(all.length >= 10, `${name}: ${all.length} combinaciones`);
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
test('los nombres se dicen bien', () => {
  assert.deepEqual(['rojo', 'cafe', 'rosa'].map(said), ['rojo', 'café', 'rosa']);
  assert.deepEqual(['rojo', 'morado', 'cafe', 'azul'].map(saidOf), ['roja', 'morada', 'café', 'azul']);
});
