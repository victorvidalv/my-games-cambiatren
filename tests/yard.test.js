/** Taller de pintura y semáforo: que sean justos, claros y nunca empeoren la partida. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, toggle, tapSignal, shopSign, behindSignal, finalColor, trainPoint, LOST } from '../js/engine/game.js';
import { decisions } from '../js/engine/fair.js';
import { MAPS, MODES, SHOP, SIGNAL, PASSING, levelDef } from '../js/engine/levels.js';
import { pointAt } from '../js/engine/track.js';
import { createRng } from '../js/engine/rng.js';
import { nextTap, playAs, PEOPLE } from './robot.js';

const each = (from, fn) => { for (const mode of Object.keys(MODES)) for (let level = from; level < MAPS.length; level++) fn(mode, level); };
const until = (game, ok, dt = 1 / 60) => { for (let i = 0; i < 1e5; i++) { const ev = step(game, dt); if (ok(ev)) return ev; if (game.done) break; } throw new Error('no pasó'); };

test('el taller aparece en el nivel 6 y el semáforo en el 11, no antes', () => {
  for (const mode of Object.keys(MODES)) MAPS.forEach((_, i) => {
    const g = createGame({ level: i, mode, seed: 2 });
    assert.equal(!!g.def.shop, i >= 5); assert.equal(!!g.signal, i >= 10);
    assert.equal(g.queue.some((t) => t.paint), i >= 5);
  });
});
test('el taller queda sobre la vía, con espacio antes y después, y no siempre en el mismo lugar', () => {
  MAPS.slice(SHOP.from).forEach((m, k) => {
    const g = createGame({ level: k + SHOP.from, seed: 1 }), { edge, at, reach, spot } = g.def.shop, e = g.net.edges[edge], p = pointAt(e, at);
    assert.ok(Math.hypot(p.x - spot[0], p.y - spot[1]) < 0.05, `${m.name}: el taller está sobre la vía`);
    assert.ok(e.length - at >= 2.4 && at >= 1.1, `${m.name}: vía libre antes y después`);
    assert.ok(g.stationColors.every((c, id) => c === PASSING || reach.includes(id)), `${m.name}: queda un color antes del taller`);
    for (const o of [...g.net.stations, ...g.net.switches]) assert.ok(Math.hypot(o.x - p.x, o.y - p.y) > 1.4, `${m.name}: pegado a otra cosa`);
    if (g.signal && edge === g.net.root) assert.ok(at - SIGNAL.at >= 1.3, `${m.name}: encima del semáforo`);
  });
});
test('taller: siempre sale de otro color, con estación propia, y el negro nunca se pinta', () => each(SHOP.from, (mode, level) => {
  for (let seed = 1; seed <= 30; seed++) {
    const g = createGame({ level, mode, seed });
    for (const t of g.queue) {
      if (t.color === PASSING) assert.ok(!t.paint);
      if (t.paint) assert.ok(t.paint !== t.color && t.paint !== PASSING && g.stationColors.includes(t.paint) && g.stationColors.includes(t.color));
      // Hasta el taller basta con seguir el color que se ve: los dos quedan más allá.
      if (t.paint) for (const c of [t.color, t.paint]) assert.ok(g.def.shop.reach.includes(g.stationColors.indexOf(c)));
    }
    assert.ok(g.queue.slice(0, 6).some((t) => t.paint), 'la novedad se ve luego');
  }
}));
test('letrero: mientras el tren llega o cruza, muestra el color con que sale, y nunca hay dos trenes a la vez', () => each(SHOP.from, (mode, level) => {
  const g = createGame({ level, mode, seed: 6, lives: 99 });
  while (!g.done) {
    const ev = step(g, 1 / 60), { edge, at } = g.def.shop, here = g.trains.filter((t) => t.route.at(-1) === edge && t.d >= at - SHOP.ahead && t.d < at + SHOP.seen);
    assert.ok(here.length <= 1, `${mode} ${level + 1}: dos trenes para un letrero`);
    const lost = here[0] && !g.def.shop.reach.includes(g.stationColors.indexOf(finalColor(here[0])));
    if (lost) assert.equal(finalColor(here[0]), PASSING);
    assert.equal(shopSign(g), lost ? LOST : here[0] ? finalColor(here[0]) : null);
    for (const e of ev) if (e.type === 'paint') { assert.equal(e.train.paint, null); assert.notEqual(e.train.color, e.train.was); }
  }
}));
test('desde que se sabe el color queda tiempo para decidir, sin usar el semáforo', () => each(SHOP.from, (mode, level) => {
  const least = { normal: 1, dificil: 0.8, experto: 0.6 }[mode];
  for (let seed = 1; seed <= 40; seed++) for (const { from, by } of decisions(createGame({ level, mode, seed }))) assert.ok(by - from >= least, `${mode} ${level + 1}: ${(by - from).toFixed(2)} s`);
}));

const held = () => { const g = createGame({ level: 10, seed: 4, lives: 99 }); until(g, () => g.trains.some((t) => behindSignal(g, t))); return g; };
test('semáforo: detiene a los de atrás, deja a media velocidad a los que pasaron y vuelve solo a verde', () => {
  const g = createGame({ level: 10, seed: 4, lives: 99 });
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
test('tocar el semáforo a cualquier hora nunca hace imposible la partida ni junta trenes', () => each(SIGNAL.from, (mode, level) => {
  for (let seed = 1; seed <= 4; seed++) {
    const g = createGame({ level, mode, seed }), rng = createRng(seed), total = g.queue.length;
    while (!g.done) {
      if (rng() < 0.08) tapSignal(g);
      for (let id; (id = nextTap(g)) !== null;) toggle(g, id);
      step(g, 1 / 30);
      const p = g.trains.map((t) => trainPoint(g, t, 0.4)).filter((q) => !q.inside);
      p.forEach((a, k) => p.slice(k + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 0.9, `${mode} ${level + 1}: trenes encimados`)));
    }
    assert.equal(g.hits, total);
  }
}));
test('el juego se comporta igual con pantallas lentas o rápidas', () => {
  const end = (dt) => { const g = createGame({ level: 12, mode: 'experto', seed: 8, lives: 99 }); let used = false; while (!g.done) { if (!used && g.time > 6) used = !!tapSignal(g); step(g, dt); } return g; };
  const a = end(1 / 120), b = end(1 / 30);
  assert.equal(a.hits, b.hits); assert.ok(Math.abs(a.time - b.time) < 0.15);
});
test('usar bien el semáforo se nota: quita errores en vez de sumarlos', () => {
  const misses = (who, mode, signal) => { let n = 0; for (let level = SIGNAL.from; level < MAPS.length; level++) for (let seed = 1; seed <= 200; seed++) n += playAs(PEOPLE[who], { level, mode, seed, lives: 99, signal }).misses; return n; };
  for (const [who, mode] of [['casual', 'dificil'], ['buena', 'dificil'], ['experta', 'experto']]) { const [no, yes] = [misses(who, mode, false), misses(who, mode, true)]; assert.ok(yes < no, `${mode}, ${who}: ${no} sin y ${yes} con`); }
});
test('el color cambia justo en el taller, también en un ramal y con saltos grandes de tiempo', () => each(SHOP.from, (mode, level) => {
  for (const dt of [1 / 60, 0.4]) {
    const g = createGame({ level, mode, seed: 11, lives: 99 }); let n = 0;
    while (!g.done) {
      for (let id; (id = nextTap(g)) !== null;) toggle(g, id);
      for (const e of step(g, dt)) if (e.type === 'paint') { n++; assert.ok(e.train.route.includes(g.def.shop.edge)); }
    }
    assert.ok(n > 0, `${mode} ${level + 1}`);
  }
}));
/** Desvíos que faltan desde donde va el tren hasta la estación de su color; -1 si ya no hay cómo llegar. */
const canArrive = (g, t) => { const end = g.net.edges[t.route.at(-1)].to, home = g.stationColors.indexOf(t.color); return end.type === 'station' ? end.id === home : g.net.switches[end.id].exits.some((e) => e.reach.includes(home)); };
test('aunque uno se equivoque en todo, ningún tren de color sale del taller sin destino', () => each(SHOP.from, (mode, level) => {
  let out = 0;
  for (let seed = 1; seed <= 6; seed++) {
    const g = createGame({ level, mode, seed, lives: 999 }), seen = new Set(), { edge, at } = g.def.shop;
    for (let i = 0; !g.done; i++) {
      if (i % 40 === 0) toggle(g, (i / 40 + seed) % g.switches.length); // toques al azar: pasa de todo
      step(g, 1 / 30);
      for (const t of g.trains) if (t.route.at(-1) === edge && t.d >= at && !seen.has(t.id)) {
        seen.add(t.id); out++;
        if (t.color !== PASSING) assert.ok(canArrive(g, t), `${mode} ${level + 1}: ${t.color} sin destino`);
        else if (!canArrive(g, t)) assert.equal(shopSign(g), LOST);
      }
    }
  }
  assert.ok(out > 20);
}));
