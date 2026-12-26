/**
 * Jugador automático. `rest` es lo que tarda entre un toque y otro; `look`, cuántos segundos antes
 * del desvío empieza a atender un tren. Con rest 0 juega perfecto.
 */
import { createGame, step, toggle, save, together, tapSignal, behindSignal, onSwitch, finalColor, LIVES } from '../js/engine/game.js';
import { createRng } from '../js/engine/rng.js';
import { MAPS, versionsOf } from '../js/engine/levels.js';

/** Un toque: el número de un desvío, o `{ save }` con el tren que hay que frenar para salvar a alguien. */
export const act = (game, tap) => (typeof tap === 'object' ? save(game, tap.save) : toggle(game, tap));
/** Dónde queda en el tablero lo que hay que tocar. */
const placeOf = (game, tap) => { if (typeof tap !== 'object') return game.net.switches[tap]; const [x, y] = game.def.rescue.spots[game.trains.find((t) => t.id === tap.save).rescue.spot]; return { x, y }; };

/** Cuántos trenes van entrando a esas dos estaciones: si son impares, el tren siguiente las va a encontrar cambiadas. */
const arriving = (game, { pair }) => (game.all ?? game.trains).filter((t) => { const { to } = game.net.edges[t.route.at(-1)]; return to.type === 'station' && pair.includes(to.id); }).length;

/** Segundos que faltan para que un tren recorra `left`: con el semáforo en rojo, los de atrás esperan y los demás van más lento. */
function eta(game, t, left) {
  const { def, signal } = game;
  if (!(signal?.hold > 0)) return left / def.speed;
  if (behindSignal(game, t)) return signal.hold + left / def.speed;
  const slow = def.speed * def.signal.slow;
  return left <= signal.hold * slow ? left / slow : signal.hold + (left - signal.hold * slow) / def.speed;
}

/** Los desvíos que tiene por delante un tren, según el color que se le ve, y cuál salida le sirve en cada uno. Pasado un taller ya no se sabe, salvo que se vea el letrero. */
function wayOf(game, t, plan) {
  const { net, def, switches, stationColors } = game, out = [], next = t.paints[0], here = t.route.at(-1);
  let color = t.color, edge = net.edges[here], left = edge.length - t.d;
  for (;;) {
    const shop = def.shops.find((o) => o.edge === edge.id && (edge.id !== here || t.d < o.at)), lit = shop && edge.id === here && t.d >= shop.at - shop.ahead;
    if (shop && !lit) return out;
    if (lit && next?.edge === edge.id) color = next.to;
    if (edge.to.type !== 'switch') return out;
    const { id } = edge.to, sw = net.switches[id], home = stationColors.indexOf(color), pair = def.pairs.find((p) => p.switch === id), coming = pair ? arriving(game, pair) : 0;
    let exit = sw.exits.findIndex((e) => e.reach.includes(home));
    if (exit < 0 || (coming && plan < 2)) return out;
    if (coming % 2) exit = 1 - exit;
    out.push({ id, exit, left });
    edge = net.edges[sw.exits[exit].edge]; left += edge.length;
  }
}

/**
 * Próximo toque necesario: el desvío mal puesto al que antes llega un tren, o alguien en la vía si es más urgente. `look`:
 * segundos antes de la llegada en que se empieza a mirar. `plan`: 0 espera a que el desvío esté libre; 1 ya va llevando el dedo;
 * 2, además, cuenta con el cambio de estaciones que va a provocar un tren que está por entrar.
 */
export const nextTap = (game, look) => choose(game, look, 0)?.tap ?? null;
function choose(game, look = Infinity, plan = 0) {
  const first = new Map(), over = new Set(), { net, def, switches } = game;
  for (const t of game.trains) {
    const id = t.route.length > 1 ? net.switches.findIndex((sw) => sw.exits.some((e) => e.edge === t.route.at(-1))) : -1;
    if (id >= 0 && onSwitch(game, id) === t) { // va sobre un desvío: si se está yendo mal, nada es más urgente
      const exit = net.switches[id].exits.findIndex((e) => e.reach.includes(game.stationColors.indexOf(finalColor(t))));
      if (exit >= 0 && exit !== switches[id] && net.switches[id].exits[exit].edge !== t.route.at(-1)) return { tap: id, train: t.id };
      over.add(id);
    }
    for (const { id: to, exit, left } of wayOf(game, t, plan)) { const s = eta(game, t, left); if (!(first.get(to)?.left <= s)) first.set(to, { t, exit, left: s }); }
  }
  // De dos desvíos unidos manda el del tren que pasa antes.
  if (def.link?.every((id) => first.has(id))) { const [a, b] = def.link; first.delete(first.get(a).left <= first.get(b).left ? b : a); }
  let best = null;
  for (const [id, { t, exit, left }] of first) {
    if (exit === switches[id] || left > look || (best && left >= best.left)) continue;
    if (!plan && together(game, id).some((one) => over.has(one))) continue; // todavía hay uno encima: tocar ahora lo desviaría a él
    best = { tap: id, left, train: t.id };
  }
  for (const t of game.trains) if (t.rescue?.here) { const left = eta(game, t, t.rescue.run - t.run); if (left <= look && (!best || left < best.left)) best = { tap: { save: t.id }, left, train: t.id }; }
  return best;
}

export function play({ level, mode, version, rest = 0, look = Infinity, onStep, dt = 1 / 60 }) {
  const game = createGame({ level, mode, version });
  let ready = 0, most = 0, taps = 0, end = null;
  while (!end) {
    if (game.time > 600) throw new Error('La partida no termina');
    if (rest === 0) for (let tap; (tap = nextTap(game, look)) !== null;) { act(game, tap); taps++; }
    else if (game.time >= ready) {
      const tap = nextTap(game, look);
      if (tap !== null) { act(game, tap); taps++; ready = game.time + rest; }
    }
    const events = step(game, dt);
    most = Math.max(most, game.trains.length);
    onStep?.(game, events);
    end = events.find((e) => e.type === 'end');
  }
  return { ...end.result, time: game.time, most, taps };
}

/**
 * Personas de mentira, armadas con mediciones de personas de verdad. Cada toque cuesta dos cosas:
 *
 * Ver y elegir. Deary, Liewald y Nissan (2011), «A free, easy-to-use, computer-based simple and four-choice reaction time
 * programme»: 274 ms para reaccionar a una sola cosa y 475 (desviación 100) para elegir entre cuatro, o sea unos 100 ms por
 * cada vez que se duplican las opciones. Aquí las opciones son lo que se puede tocar en el tablero (`SEE` y `CHOOSE`). Con la
 * edad se demora más: 472 ms a los 18-24 años y 590 a los 59-65 (Woods y otros, 2015, «Age-related slowing of response selection»).
 *
 * Mover el dedo. Bi, Li y Zhai (2013), «FFitts law»: 148 ms más 105 por cada bit de dificultad, que crece con la distancia y
 * baja con el tamaño de lo que se toca (`REACH` y `BIT`). El tamaño es el círculo donde el juego acepta el toque.
 *
 * Además: `track`, cuántos trenes se siguen a la vez: 4 sin jugar seguido y 4,6 quienes juegan (Dye y Bavelier, 2009); los demás
 * no se atienden hasta que se acerquen. `blink`, segundos que después de un toque cuesta notar algo nuevo, como alguien en la vía:
 * 0,41 y 0,30 (el mismo estudio). `slow`, cuánto más lenta que el promedio es la persona. `miss`, toques que se pierden y hay que
 * repetir (6 % en el primer estudio). `slip`, trenes en que no se fija nunca. `plan`, cuánto se adelanta: 1 espera ver cada cambio de estación y 2 ya cuenta con él.
 * `slow` en quien juega mucho, `slip` y `plan` son una estimación nuestra; lo demás está medido.
 */
export const PEOPLE = {
  casual: { slow: 1.25, track: 3, blink: 0.41, miss: 0.06, slip: 0.004, plan: 1 },
  buena: { slow: 1, track: 4, blink: 0.36, miss: 0.04, slip: 0.003, plan: 2 },
  experta: { slow: 0.8, track: 5, blink: 0.3, miss: 0.02, slip: 0.0015, plan: 2 },
};
const SEE = 0.274, CHOOSE = 0.1, SPREAD = 0.21, REACH = 0.148, BIT = 0.105, TARGET = 2.2;
/** Segundos para ver y elegir entre `options`, y para llevar el dedo a `far` casillas. */
export const thinking = (options) => SEE + CHOOSE * Math.log2(Math.max(1, options));
export const moving = (far) => REACH + BIT * Math.log2(far / TARGET + 1);

/** Buen momento para el semáforo: nada urgente, trenes por salir y varios en camino. Tocarlo ya apurado no ayuda. */
function crowded(game) {
  if (!game.signal || game.signal.count < game.def.signal.refill || nextTap(game, 0.9) !== null) return false;
  return game.trains.length >= 3 && game.queue.length > 0;
}

/** Copia de una partida sin empezar, para jugarla muchas veces. */
const fresh = (g, lives) => ({ ...g, lives, queue: [...g.queue], switches: [...g.switches], stationColors: [...g.stationColors], trains: [], flips: g.flips.map((f) => ({ ...f })), signal: g.signal && { ...g.signal } });

/** El dedo llegó: ¿todavía sirve el toque? 'wait' si hay que esperar que termine de pasar otro tren, y 'skip' si ya no hace falta o es tarde. */
function check(game, { tap, train }) {
  const t = game.trains.find((o) => o.id === train);
  if (!t) return 'skip';
  if (typeof tap === 'object') return t.rescue?.here ? null : 'skip';
  const { net, switches } = game, exitTo = (id, o) => net.switches[id].exits.findIndex((e) => e.reach.includes(game.stationColors.indexOf(finalColor(o))));
  if (onSwitch(game, tap) === t) return exitTo(tap, t) === switches[tap] ? 'skip' : null;
  const want = wayOf(game, t, 2).find((w) => w.id === tap);
  if (!want || want.exit === switches[tap]) return 'skip';
  return together(game, tap).some((id) => { const o = onSwitch(game, id); return o && o !== t && exitTo(id, o) === switches[id]; }) ? 'wait' : null;
}

/**
 * Una persona juega un nivel. `seed` cambia lo que se demora y en qué se distrae; el nivel es siempre el mismo. Con `signal` usa
 * el semáforo antes de que se le junten los trenes. Mientras va el dedo, la decisión ya está tomada: si algo cambió, se corrige después.
 * `pace`, en vez de una persona: siempre los mismos segundos por toque, para medir un tablero (ver `margin`).
 */
export function playAs(who, { level, mode, version, seed, lives = LIVES, dt = 1 / 30, signal = false, dealt }) {
  const game = dealt ? fresh(dealt, lives) : createGame({ level, mode, lives, version }), rng = createRng(seed * 7919 + level);
  const { pace, slow = 1, track = Infinity, blink = 0, miss = 0, slip = 0, plan = 0 } = who, unseen = new Set(), helped = new Map();
  const options = game.switches.length - (game.def.link ? 1 : 0) + (game.signal ? 1 : 0) + (game.def.rescue ? 1 : 0);
  const about = () => 1 + (rng() + rng() + rng() - 1.5) * 2 * SPREAD; // campana de desviación SPREAD
  let ready = 0, finger = { x: game.net.cols / 2, y: game.net.rows / 2 }, going = null, touched = -9;
  for (;;) {
    if (going && game.time >= going.at) {
      const late = check(game, going);
      if (late !== 'wait') { const { tap } = going; going = null; ready = game.time; if (!late) { touched = game.time; if (rng() >= miss) act(game, tap); } }
    }
    if (!going && game.time >= ready) {
      // Atiende los trenes más cercanos a una decisión; de los que recién aparecen se entera un poco después.
      const near = [...game.trains].sort((a, b) => b.run - a.run).filter((t) => !unseen.has(t.id)), kept = near.filter((t) => game.net.edges[t.route.at(-1)].to.type === 'switch' || t.rescue?.here || t.d < 1.5).slice(0, track);
      const seen = { ...game, all: game.trains, trains: kept.map((t) => (t.rescue?.here && game.time < (helped.get(t.id) ?? 0) ? { ...t, rescue: null } : t)) };
      if (signal && crowded(seen)) { tapSignal(game); ready = game.time + (pace ?? slow * (SEE + REACH)) * 0.5; continue; }
      const next = choose(seen, 3, plan), tap = next?.tap;
      if (next) {
        if (pace) { act(game, tap); ready = game.time + pace * (0.6 + rng() * 0.5 + rng() * 0.3); }
        else { const spot = placeOf(game, tap); going = { ...next, at: game.time + slow * (thinking(options) * about() + moving(Math.hypot(spot.x - finger.x, spot.y - finger.y))) }; finger = spot; }
      }
    }
    for (const e of step(game, dt)) {
      if (e.type === 'spawn' && rng() < slip) unseen.add(e.train.id);
      if (e.type === 'help') helped.set(e.train.id, Math.max(game.time, touched + blink));
      if (e.type === 'end') return { ...e.result, time: game.time };
    }
  }
}

/**
 * Qué tan difícil es un nivel: segundos por toque con los que se pierde, en promedio, un tren por partida.
 * Mientras menos margen, más difícil.
 */
export function margin(level, mode, games = 120, from = 1, plan, version) {
  const dealt = createGame({ level, mode, lives: 99, plan, version });
  let lo = 0.2, hi = 5;
  for (let i = 0; i < 8; i++) {
    const pace = (lo + hi) / 2;
    let lost = 0;
    for (let s = 0; s < games && lost < games; s++) lost += playAs({ pace }, { level, mode, seed: from + s, dealt, lives: 99 }).misses;
    if (lost < games) lo = pace; else hi = pace;
  }
  return (lo + hi) / 2;
}

/** Sube la torre desde el nivel 1 con las vidas de siempre, con versiones sorteadas en cada nivel. Devuelve hasta qué nivel llegó y si la terminó. */
const dealt = new Map();
export function climb(person, mode, seed, signal = false) {
  const rng = createRng(seed * 31 + 7);
  let lives = LIVES, time = 0;
  for (let level = 0; level < MAPS.length; level++) {
    const version = Math.floor(rng() * versionsOf(level, mode).length), key = `${mode} ${level} ${version}`;
    if (!dealt.has(key)) dealt.set(key, createGame({ level, mode, version }));
    const r = playAs(person, { level, mode, version, seed: seed * 100 + level, lives, signal, dealt: dealt.get(key) });
    time += r.time; lives = r.lives;
    if (!r.passed) return { reached: level + 1, top: false, lives, time };
  }
  return { reached: MAPS.length, top: true, lives, time };
}

/**
 * La persona para la que está pensado cada modo y los trenes que pierde en promedio, en el nivel 1 y en el 15. Con cinco vidas para
 * toda la torre, eso deja que termine más o menos la mitad de las veces: cuesta de verdad, pero se logra. A quien es para un modo, el siguiente le queda grande.
 */
export const FOR = { normal: 'casual', dificil: 'buena', experto: 'experta' };
export const COST = { normal: [0.05, 1.2], dificil: [0.05, 1], experto: [0.04, 1.05] };
export const costOf = (level, mode) => { const [from, to] = COST[mode]; return from * (to / from) ** (level / (MAPS.length - 1)); };

/** Lo más que se pasa sin nada nuevo que tocar, en segundos, con los toques que da `decisions`. */
export const IDLE = 5;
export const idle = (taps) => { const from = taps.map((d) => d.from).sort((a, b) => a - b); return Math.max(0, ...from.slice(1).map((x, i) => x - from[i])); };
