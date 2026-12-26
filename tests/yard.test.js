/** Taller, semáforo y estaciones conectadas, en todos los tableros que los traen: que sean justos, claros y nunca empeoren la partida. Las otras tres mecánicas, en mecanicas.test.js. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, toggle, tapSignal, shopSign, behindSignal, finalColor, trainPoint, LOST } from '../js/engine/game.js';
import { decisions } from '../js/engine/fair.js';
import { MAPS, MODES, SHOP, SIGNAL, PASSING, levelDef, mechanicsOf } from '../js/engine/levels.js';
import { pointAt } from '../js/engine/track.js';
import { createRng } from '../js/engine/rng.js';
import { nextTap, act, playAs, PEOPLE } from './robot.js';
import { each as boards } from './tableros.js';

/** Recorre los tableros que traen esa mecánica: 'shop', 'signal' o 'swap'. */
const each = (what, fn) => boards((_, { mode, level, version }) => levelDef(level, mode, version)[what], fn);
const until = (game, ok, dt = 1 / 60) => { for (let i = 0; i < 1e5; i++) { const ev = step(game, dt); if (ok(ev)) return ev; if (game.done) break; } throw new Error('no pasó'); };

test('las tres de siempre llegan de a una en Normal: taller en el 4, semáforo en el 7 y estaciones conectadas en el 10', () => {
  const has = (what) => MAPS.flatMap((_, i) => (mechanicsOf(levelDef(i)).includes(what) ? [i + 1] : []));
  assert.deepEqual(has('shop'), [4, 5, 6, 8, 9, 11, 13, 14, 15]); assert.deepEqual(has('signal'), [7, 8, 9, 10, 11, 12, 13, 14, 15]); assert.deepEqual(has('swap'), [10, 11, 12, 13, 14, 15]);
  for (const what of ['second', 'rescue', 'link']) assert.deepEqual(has(what), [], `${what} no está en Normal`);
});
test('el taller queda sobre la vía, con espacio antes y después, y todo color de más allá tiene su estación', () => each('shop', (v, name) => {
  const g = createGame(v), { edge, at, reach, spot } = g.def.shop, e = g.net.edges[edge], p = pointAt(e, at);
  assert.ok(Math.hypot(p.x - spot[0], p.y - spot[1]) < 0.05, `${name}: el taller está sobre la vía`);
  assert.ok(e.length - at >= 2.4 && at >= 1.1, `${name}: vía libre antes y después`);
  assert.ok(g.stationColors.every((c, id) => !c || c === PASSING || reach.includes(id)), `${name}: queda un color antes del taller`);
  for (const o of [...g.net.stations, ...g.net.switches]) assert.ok(Math.hypot(o.x - p.x, o.y - p.y) > 1.4, `${name}: pegado a otra cosa`);
  if (g.signal && edge === g.net.root) assert.ok(at - SIGNAL.at >= 1.3, `${name}: encima del semáforo`);
}));
test('taller: siempre sale de otro color, con estación propia, y el negro nunca se pinta', () => each('shop', (v, name) => {
  const g = createGame(v);
  for (const t of g.queue) {
    if (t.color === PASSING) assert.equal(t.paints.length, 0);
    let color = t.color;
    for (const { edge, to } of t.paints) {
      assert.ok(to !== color && to !== PASSING && g.stationColors.includes(to) && g.stationColors.includes(color), name);
      // Hasta cada taller basta con seguir el color que se ve: los dos quedan más allá.
      for (const c of [color, to]) assert.ok(g.def.shops.find((o) => o.edge === edge).reach.includes(g.stationColors.indexOf(c)), name);
      color = to;
    }
    assert.equal(color, finalColor(t), name);
  }
  assert.ok(g.queue.slice(0, 6).some((t) => t.paints.length), `${name}: la novedad se ve luego`);
}));
test('letrero: mientras el tren llega o cruza, muestra el color con que sale, y nunca hay dos trenes a la vez', () => each('shop', (v, name) => {
  const g = createGame({ ...v, lives: 99 });
  while (!g.done) {
    const ev = step(g, 1 / 60);
    for (const shop of g.def.shops) {
      const { edge, at, reach } = shop, here = g.trains.filter((t) => t.route.at(-1) === edge && t.d >= at - SHOP.ahead && t.d < at + SHOP.seen);
      assert.ok(here.length <= 1, `${name}: dos trenes para un letrero`);
      const [t] = here, sign = shopSign(g, shop);
      if (!t) { assert.equal(sign, null); continue; }
      if (sign === LOST) { assert.ok(!reach.includes(g.stationColors.indexOf(finalColor(t))), name); continue; }
      assert.equal(sign, t.paints[0]?.edge === edge ? t.paints[0].to : t.color, name);
    }
    for (const e of ev) if (e.type === 'paint') assert.notEqual(e.train.color, e.train.was);
  }
}));
test('desde que se sabe el color queda tiempo para decidir, sin usar el semáforo', () => each('shop', (v, name) => {
  const least = { normal: 1, dificil: 0.8, experto: 0.6 }[v.mode];
  for (const { from, by } of decisions(createGame(v))) assert.ok(by - from >= least, `${name}: ${(by - from).toFixed(2)} s`);
}));

const held = () => { const g = createGame({ level: 10, lives: 99 }); until(g, () => g.trains.some((t) => behindSignal(g, t))); return g; };
test('semáforo: detiene a los de atrás, deja a media velocidad a los que pasaron y vuelve solo a verde', () => {
  const g = createGame({ level: 10, lives: 99 });
  until(g, () => g.trains.length >= 2 && g.trains.some((t) => behindSignal(g, t)) && g.trains.some((t) => !behindSignal(g, t)));
  const back = g.trains.find((t) => behindSignal(g, t)), front = g.trains.findLast((t) => !behindSignal(g, t));
  assert.equal(tapSignal(g), 'stop');
  for (let i = 0; i < 12; i++) step(g, 1 / 60);
  const [a, b] = [back.run, front.run];
  for (let i = 0; i < 30; i++) step(g, 1 / 60);
  assert.equal(back.run, a); assert.ok(Math.abs(front.run - b - 0.5 * g.def.speed * SIGNAL.slow) < 0.03);
  until(g, (ev) => ev.some((e) => e.type === 'go'));
  for (let i = 0; i < 30; i++) step(g, 1 / 60);
  assert.ok(back.run > a + 0.5);
});
test('semáforo: un uso al empezar, un toque doble no lo gasta, otro da verde antes y vuelve a los 10 trenes', () => {
  const g = held();
  assert.equal(tapSignal(g), 'stop'); assert.equal(tapSignal(g), false);
  for (let i = 0; i < 40; i++) step(g, 1 / 60);
  assert.equal(tapSignal(g), 'go'); assert.equal(tapSignal(g), false);
  const before = g.hits + g.misses;
  until(g, (ev) => ev.some((e) => e.type === 'ready'));
  assert.equal(g.hits + g.misses - before, SIGNAL.refill); assert.equal(tapSignal(g), 'stop');
});
test('tocar el semáforo a cualquier hora nunca hace imposible la partida ni junta trenes', () => each('signal', (v, name) => {
  for (let seed = 1; seed <= 4; seed++) {
    const g = createGame(v), rng = createRng(seed), total = g.queue.length;
    while (!g.done) {
      if (rng() < 0.08) tapSignal(g);
      for (let id; (id = nextTap(g)) !== null;) act(g, id);
      step(g, 1 / 30);
      const p = g.trains.map((t) => trainPoint(g, t, 0.4)).filter((q) => !q.inside);
      p.forEach((a, k) => p.slice(k + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 0.9, `${name}: trenes encimados`)));
    }
    assert.equal(g.hits, total);
  }
}));
test('el juego se comporta igual con pantallas lentas o rápidas', () => {
  const end = (dt) => { const g = createGame({ level: 12, mode: 'experto', lives: 99 }); let used = false; while (!g.done) { if (!used && g.time > 6) used = !!tapSignal(g); step(g, dt); } return g; };
  const a = end(1 / 120), b = end(1 / 30);
  assert.equal(a.hits, b.hits); assert.ok(Math.abs(a.time - b.time) < 0.15);
});
test('usar bien el semáforo se nota: quita errores en vez de sumarlos', () => {
  const misses = (who, mode, signal) => { let n = 0; for (let level = SIGNAL.from; level < MAPS.length; level++) for (let seed = 1; seed <= 200; seed++) n += playAs(PEOPLE[who], { level, mode, seed, lives: 99, signal }).misses; return n; };
  for (const [who, mode] of [['casual', 'dificil'], ['buena', 'dificil'], ['experta', 'experto']]) { const [no, yes] = [misses(who, mode, false), misses(who, mode, true)]; assert.ok(yes < no, `${mode}, ${who}: ${no} sin y ${yes} con`); }
});
test('el color cambia justo en el taller, también en un ramal y con saltos grandes de tiempo', () => each('shop', (v, name) => {
  for (const dt of [1 / 60, 0.4]) {
    const g = createGame({ ...v, lives: 99 }); let n = 0;
    while (!g.done) {
      for (let id; (id = nextTap(g)) !== null;) act(g, id);
      for (const e of step(g, dt)) if (e.type === 'paint') { n++; assert.ok(e.train.route.includes(g.def.shops[e.shop].edge)); }
    }
    assert.ok(n > 0, `${name}`);
  }
}));
/** Desvíos que faltan desde donde va el tren hasta la estación de su color; -1 si ya no hay cómo llegar. */
const canArrive = (g, t) => { const end = g.net.edges[t.route.at(-1)].to, home = g.stationColors.indexOf(t.color); return end.type === 'station' ? end.id === home : g.net.switches[end.id].exits.some((e) => e.reach.includes(home)); };
test('aunque uno se equivoque en todo, ningún tren de color sale del taller sin destino', () => each('shop', (v, name) => {
  let out = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const g = createGame({ ...v, lives: 999 }), seen = new Set(), { edge, at } = g.def.shop;
    for (let i = 0; !g.done; i++) {
      if (i % 40 === 0) toggle(g, (i / 40 + seed) % g.switches.length); // toques al azar: pasa de todo
      step(g, 1 / 30);
      for (const t of g.trains) if (t.route.at(-1) === edge && t.d >= at && !seen.has(t.id)) {
        seen.add(t.id); out++;
        if (t.color !== PASSING) assert.ok(canArrive(g, t), `${name}: ${t.color} sin destino`);
        else if (!canArrive(g, t)) assert.equal(shopSign(g), LOST);
      }
    }
  }
  assert.ok(out > 20);
}));

/** Las conectadas y las que se turnan son la misma mecánica: se revisan juntas. */
const paired = (fn) => boards((b) => b.swap || b.turns?.length, fn);
const toPair = (g, t, pair) => { const { to } = g.net.edges[t.route.at(-1)]; return to.type === 'station' && pair.includes(to.id); };
test('conectadas: son dos estaciones juntas y del mismo desvío, y el túnel negro nunca es una de ellas', () => paired((v, name) => {
  const g = createGame(v);
  for (const { kind, pair, switch: id, spot, far } of g.def.pairs) {
    const sw = g.net.switches[id], [a, b] = pair.map((i) => g.net.stations[i]);
    assert.deepEqual([sw.x, sw.y], spot); assert.deepEqual(sw.exits.flatMap((e) => e.reach), pair);
    assert.equal(Math.hypot(a.x - b.x, a.y - b.y), 2, name);
    const colors = pair.map((i) => g.stationColors[i]);
    assert.ok(!colors.includes(PASSING), name);
    assert.equal(colors.filter(Boolean).length, kind === 'turn' ? 1 : 2, `${name}: de las que se turnan hay una abierta y una cerrada`);
    assert.ok(g.queue.filter((t) => colors.includes(finalColor(t))).length >= 3, `${name}: casi no se usan`);
    assert.ok(far < g.def.gap[0] * g.def.speed * 0.95, `${name}: nunca caben dos trenes entre el desvío y las estaciones`);
  }
}));
test('conectadas: cada tren que entra cambia las dos entre sí, y se juzga con lo que vio', () => paired((v, name) => {
  const g = createGame({ ...v, lives: 999 });
  for (let i = 0, before = [...g.stationColors]; !g.done; i++) {
    if (i % 35 === 0) toggle(g, (i / 35) % g.switches.length);
    for (const e of step(g, 1 / 30)) {
      if (e.type === 'arrive') {
        assert.equal(e.ok, before[e.station] === e.train.color && !e.train.ghost, name);
        const [a, b] = g.def.pairs.find((p) => p.pair.includes(e.station))?.pair ?? [];
        if (a !== undefined) [before[a], before[b]] = [before[b], before[a]];
      }
      if (e.type === 'swap') assert.ok(!g.trains.some((t) => toPair(g, t, e.pair)), 'no cambia con otro tren ya en camino');
    }
    assert.deepEqual(g.stationColors, before);
  }
}));
test('conectadas: aunque uno se equivoque y use el semáforo a cualquier hora, siempre queda destino', () => paired((v) => {
  for (let seed = 1; seed <= 4; seed++) {
    const g = createGame({ ...v, lives: 999 }), ids = g.def.pairs.map((p) => p.switch);
    for (let i = 0; !g.done; i++) {
      if (i % 25 === 0) toggle(g, (i / 25 + seed) % g.switches.length);
      if (i % 90 === 0) tapSignal(g);
      const near = g.trains.filter((t) => { const { to } = g.net.edges[t.route.at(-1)]; return to.type === 'switch' && ids.includes(to.id) && canArrive(g, t); });
      step(g, 1 / 30);
      for (const t of near) if (g.net.edges[t.route.at(-1)].to.type === 'switch') assert.ok(canArrive(g, t), 'el cambio dejó un tren sin destino');
    }
  }
}));
test('conectadas: después de ver el cambio queda el tiempo prometido antes del tren siguiente', () => paired((v, name) => {
  const g = createGame(v), since = new Map();
  while (!g.done) {
    for (let tap; (tap = nextTap(g)) !== null;) act(g, tap);
    for (const e of step(g, 1 / 60)) {
      if (e.type === 'swap') since.set(g.def.pairs.find((p) => p.pair === e.pair).switch, g.time);
      const last = e.type === 'turn' && since.get(e.switch), pair = g.def.pairs.find((p) => p.switch === e.switch);
      if (last) assert.ok(g.time - last >= pair.show + g.def.calm - 0.05, `${name}: ${(g.time - last).toFixed(2)} s`);
    }
  }
  assert.equal(g.misses, 0, name);
}));
