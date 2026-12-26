/** Las tres mecánicas de Difícil y Experto (doble taller, rescate y desvíos unidos) y cómo se reparten por la torre. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame, step, toggle, save, together, finalColor, onSwitch } from '../js/engine/game.js';
import { MAPS, MODES, PASSING, RESCUE, levelDef, mechanicsOf, newIn, versionsOf } from '../js/engine/levels.js';
import { pointAt } from '../js/engine/track.js';
import * as sounds from '../js/audio/mechanics.js';
import { PEOPLE, whoIs, isAnimal } from '../js/ui/rescue.js';
import { landscape } from '../js/ui/landscapes.js';
import { nextTap, act } from './robot.js';
import { BOARDS, each } from './tableros.js';

const first = (mode, what) => MAPS.findIndex((_, level) => mechanicsOf(levelDef(level, mode)).includes(what)) + 1;
/** Juega perfecto. Con `blind`, no ve a quien está en la vía. */
const run = (g, onEvent, blind = false) => {
  const view = () => (blind ? { ...g, trains: g.trains.map((t) => ({ ...t, rescue: null })) } : g);
  while (!g.done) {
    for (let tap; (tap = nextTap(view())) !== null;) act(g, tap);
    for (const e of step(g, 1 / 60)) onEvent?.(e);
  }
  return g;
};

test('nunca hay más de tres mecánicas en un tablero, contando el semáforo', () => {
  for (const { mode, level, version, name } of BOARDS) { const all = mechanicsOf(levelDef(level, mode, version)); assert.ok(all.length <= 3, `${name}: ${all}`); }
});
test('cada mecánica llega cuando corresponde: en Difícil el doble taller en el 5 y el rescate en el 10; en Experto los desvíos unidos en el 5', () => {
  assert.deepEqual(['shop', 'second', 'signal', 'swap', 'rescue'].map((w) => first('dificil', w)), [4, 5, 7, 10, 10]);
  assert.equal(first('dificil', 'link'), 0, 'los desvíos unidos son de Experto');
  assert.deepEqual([first('experto', 'shop'), first('experto', 'link')], [4, 5]);
  for (const what of ['shop', 'second', 'signal', 'swap', 'rescue', 'link']) assert.ok(first('experto', what) > 0, what);
  for (let level = 4; level < MAPS.length; level++) assert.ok(mechanicsOf(levelDef(level, 'experto')).length >= 2, `experto ${level + 1}: siempre una combinación`);
  for (const mode of Object.keys(MODES)) MAPS.forEach((_, level) => { for (const what of newIn(level, mode)) assert.equal(first(mode, what === 'turn' ? 'swap' : what) <= level + 1, true, `${mode} ${level + 1}: ${what}`); });
});

test('doble taller: el segundo va en un ramal, sobre la vía, y algún tren pasa por los dos', () => {
  let both = 0;
  each((b) => b.second, (v, name) => {
    const g = createGame(v), { shop, second } = g.def, e = g.net.edges[second.edge], p = pointAt(e, second.at);
    assert.notEqual(second.edge, shop.edge); assert.ok(e.length - second.at >= 2.4 && second.at >= 1.1, `${name}: vía libre antes y después`);
    for (const o of [...g.net.stations, ...g.net.switches]) assert.ok(Math.hypot(o.x - p.x, o.y - p.y) > 1.4, `${name}: pegado a otra cosa`);
    assert.ok(second.reach.map((id) => g.stationColors[id]).filter((c) => c && c !== PASSING).length >= 2, name);
    assert.ok(g.queue.filter((t) => t.paints.some((q) => q.edge === second.edge)).length >= 4, `${name}: el segundo casi no se usa`);
    both += g.queue.filter((t) => t.paints.length === 2).length;
    let n = 0; run(g, (ev) => { if (ev.type === 'paint') { n++; assert.ok(ev.train.route.includes(g.def.shops[ev.shop].edge)); } });
    assert.equal(g.misses, 0, name); assert.ok(n > 1, name);
  });
  assert.ok(both > 30);
});

const rescues = (fn) => each((b) => b.rescue, fn);
test('rescate: se avisa con tiempo, nunca hay dos a la vez y hay varios por partida', () => rescues((v, name) => {
  const g = createGame(v); let n = 0;
  run(g, (e) => { if (e.type === 'help') { n++; assert.equal(g.trains.filter((t) => t.rescue?.here).length, 1, `${name}: dos a la vez`); } });
  const { queue, def } = createGame(v), many = queue.filter((t) => t.rescue);
  assert.ok(many.length >= 4, `${name}: ${many.length}`); assert.equal(n, many.length, name); assert.equal(g.misses, 0, name);
  assert.ok(def.rescue.lead / def.speed >= Math.max(RESCUE.least, def.calm * 2.5) - 1e-9, name);
  const times = many.map((t) => [t.at + (t.rescue.run - def.rescue.lead) / def.speed, t.at + t.rescue.run / def.speed]);
  times.forEach(([from], i) => i && assert.ok(from >= times[i - 1][1] - 1e-6, `${name}: aparece otro antes de resolver el anterior`));
  many.forEach((t) => assert.ok(t.rescue.run - def.rescue.lead >= 0, `${name}: aparece con su tren ya a la vista`));
}));
test('rescate: si se toca queda a salvo y el tren llega bien; si no, el fantasma se sube y cuesta una vida aunque llegue a su color', () => rescues((v, name) => {
  const ghosts = new Set(), g = createGame({ ...v, lives: 99 });
  run(g, (e) => {
    if (e.type === 'ghost') { ghosts.add(e.train.id); assert.ok(e.train.ghost); }
    if (e.type === 'arrive') { assert.equal(e.ok, !ghosts.has(e.train.id), name); assert.equal(e.ok, !e.train.ghost); if (e.train.ghost) assert.ok(g.miss.ghost); }
  }, true);
  assert.ok(ghosts.size > 0, name); assert.equal(g.misses, ghosts.size, name);
}));
test('rescate: solo se puede salvar a quien ya apareció, y una sola vez', () => {
  const { mode, level, version } = BOARDS.find((b) => b.board.rescue), g = createGame({ mode, level, version });
  while (!g.trains.some((t) => t.rescue?.here)) { for (const t of g.trains) assert.equal(save(g, t.id), false); for (let tap; (tap = nextTap(g)) !== null && typeof tap !== 'object';) act(g, tap); step(g, 1 / 60); }
  const t = g.trains.find((o) => o.rescue?.here);
  assert.equal(save(g, t.id), true); assert.equal(save(g, t.id), false); assert.equal(save(g, 999), false);
});
test('rescate: aparecen personas y también animales del lugar', () => {
  const who = new Set();
  rescues(({ mode, level, version }) => { for (let id = 0; id < 40; id++) who.add(whoIs(landscape(level, { mode, version }), id)); });
  assert.ok(Object.keys(PEOPLE).every((p) => who.has(p)), [...who].join()); assert.ok([...who].some(isAnimal));
});

const links = (fn) => each((b) => b.link, fn);
test('desvíos unidos: están en ramas distintas, un toque mueve los dos y nadie más se mueve', () => links((v, name) => {
  const g = createGame(v), [a, b] = g.def.link, before = [...g.switches];
  const below = (id) => g.net.switches[id].exits.flatMap((e) => e.reach);
  assert.ok(a !== b && !below(a).some((s) => below(b).includes(s)), `${name}: uno está después del otro`);
  assert.deepEqual([...together(g, a)].sort(), [a, b].sort());
  toggle(g, a); before.forEach((way, id) => assert.equal(g.switches[id], g.def.link.includes(id) ? 1 - way : way));
  toggle(g, b); assert.deepEqual(g.switches, before);
}));
test('desvíos unidos: cuando un tren necesita uno, ningún otro está pasando por el otro', () => links((v, name) => {
  const g = createGame(v); let used = 0;
  while (!g.done) {
    for (let tap; (tap = nextTap(g)) !== null;) {
      if (g.def.link.includes(tap)) { used++; for (const id of g.def.link) { const t = onSwitch(g, id); if (t) assert.ok(!g.net.switches[id].exits[g.switches[id]].reach.includes(g.stationColors.indexOf(finalColor(t))), `${name}: el toque saca del camino a otro tren`); } }
      act(g, tap);
    }
    step(g, 1 / 60);
  }
  assert.equal(g.misses, 0, name); assert.ok(used >= 3, `${name}: casi no se usan`);
}));

test('cada mecánica tiene sus sonidos, juntos y con su título en js/audio/mechanics.js', () => {
  const text = readFileSync(new URL('../js/audio/mechanics.js', import.meta.url), 'utf8'), fx = Object.values(sounds).find((o) => typeof o === 'object') ?? sounds;
  for (const name of ['paint', 'brake', 'green', 'charged', 'refuse', 'swap', 'paintSecond', 'rescueCall', 'rescueSaved', 'ghostEnter', 'ghostArrive', 'linkedSwitch']) assert.equal(typeof fx[name], 'function', name);
  for (const title of ['TALLER', 'SEMÁFORO', 'CONECTADAS', 'DOBLE TALLER', 'RESCATE', 'UNIDOS']) assert.ok(text.toUpperCase().includes(title), title);
});
