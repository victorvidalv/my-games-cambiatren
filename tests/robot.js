/**
 * Jugador automático. `rest` es lo que tarda entre un toque y otro; `look`, cuántos segundos antes
 * del desvío empieza a atender un tren. Con rest 0 juega perfecto.
 */
import { createGame, step, toggle, tapSignal, onSwitch, finalColor, LIVES } from '../js/engine/game.js';
import { createRng } from '../js/engine/rng.js';
import { MAPS, versionsOf } from '../js/engine/levels.js';

/** Próximo toque necesario: el tren más cercano a un desvío que está mal puesto para él. */
export function nextTap(game, look = Infinity) {
  const first = new Map(), over = new Map();
  for (const t of game.trains) {
    const edge = game.net.edges[t.route.at(-1)];
    if (t.route.length > 1) { // si va sobre un desvío, ese es el primero que hay que mirar
      const id = game.net.switches.findIndex((sw) => sw.exits.some((e) => e.edge === edge.id));
      if (onSwitch(game, id) === t) {
        const want = game.net.switches[id].exits.findIndex((e) => e.reach.includes(game.stationColors.indexOf(finalColor(t))));
        if (want >= 0) over.set(id, want);
      }
    }
    if (edge.to.type !== 'switch') continue;
    const left = edge.length - t.d;
    if (!first.has(edge.to.id) || left < first.get(edge.to.id).left) first.set(edge.to.id, { t, left });
  }
  for (const [id, want] of over) if (want !== game.switches[id]) return id; // se está yendo mal: nada es más urgente
  let best = null;
  const { swap } = game.def, waiting = swap && game.trains.some((t) => swap.pair.includes(game.net.edges[t.route.at(-1)].to.id) && game.net.edges[t.route.at(-1)].to.type === 'station');
  for (const [id, { t, left }] of first) {
    if (over.has(id)) continue; // todavía hay uno encima: tocar ahora lo desviaría a él
    if (waiting && id === swap.switch) continue; // hay un tren por entrar: espera a ver el cambio
    const { shop } = game.def, near = t.paint && t.route.at(-1) === shop.edge; // cerca del taller manda el letrero
    if (near && t.d < shop.at - shop.ahead) continue;
    const home = game.stationColors.indexOf(near ? t.paint : t.color);
    const want = game.net.switches[id].exits.findIndex((e) => e.reach.includes(home));
    if (want < 0 || want === game.switches[id] || left / game.def.speed > look) continue;
    if (!best || left < best.left) best = { id, left };
  }
  return best?.id ?? null;
}

export function play({ level, mode, version, rest = 0, look = Infinity, onStep, dt = 1 / 60 }) {
  const game = createGame({ level, mode, version });
  let ready = 0, most = 0, taps = 0, end = null;
  while (!end) {
    if (game.time > 600) throw new Error('La partida no termina');
    if (rest === 0) for (let id; (id = nextTap(game, look)) !== null;) { toggle(game, id); taps++; }
    else if (game.time >= ready) {
      const id = nextTap(game, look);
      if (id !== null) { toggle(game, id); taps++; ready = game.time + rest; }
    }
    const events = step(game, dt);
    most = Math.max(most, game.trains.length);
    onStep?.(game, events);
    end = events.find((e) => e.type === 'end');
  }
  return { ...end.result, time: game.time, most, taps };
}

/**
 * Personas de mentira. `pace`: segundos que se demoran en promedio por toque (cada toque varía).
 * `slip`: de cada tren, la probabilidad de no fijarse en él. Son supuestos, no mediciones de gente real.
 */
export const PEOPLE = {
  casual: { pace: 1.05, slip: 0.006 },
  buena: { pace: 0.8, slip: 0.004 },
  experta: { pace: 0.6, slip: 0.002 },
};

/** Buen momento para el semáforo: nada urgente, trenes por salir y varios en camino. Tocarlo ya apurado no ayuda. */
function crowded(game) {
  if (!game.signal || game.signal.count < game.def.signal.refill || nextTap(game, 0.9) !== null) return false;
  return game.trains.length >= 3 && game.queue.length > 0;
}

/** Copia de una partida sin empezar, para jugarla muchas veces. */
const fresh = (g) => ({ ...g, queue: [...g.queue], switches: [...g.switches], stationColors: [...g.stationColors], trains: [], flips: g.flips.map((f) => ({ ...f })), signal: g.signal && { ...g.signal } });

/** Una persona juega un nivel. `seed` cambia lo que se demora y en qué se distrae; el nivel es siempre el mismo. Con `signal` usa el semáforo antes de que se le junten los trenes. Devuelve el resultado. */
export function playAs({ pace, slip }, { level, mode, version, seed, lives = LIVES, dt = 1 / 30, signal = false, dealt }) {
  const game = dealt ? fresh(dealt) : createGame({ level, mode, lives, version }), rng = createRng(seed * 7919 + level);
  const unseen = new Set();
  let ready = 0;
  for (;;) {
    if (game.time >= ready) {
      const seen = { ...game, trains: game.trains.filter((t) => !unseen.has(t.id)) };
      if (signal && crowded(seen)) { tapSignal(game); ready = game.time + pace * 0.5; continue; }
      const id = nextTap(seen, 3);
      if (id !== null) { toggle(game, id); ready = game.time + pace * (0.6 + rng() * 0.5 + rng() * 0.3); }
    }
    for (const e of step(game, dt)) {
      if (e.type === 'spawn' && rng() < slip) unseen.add(e.train.id);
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
    for (let s = 0; s < games; s++) lost += playAs({ pace, slip: 0 }, { level, mode, seed: from + s, dealt }).misses;
    if (lost < games) lo = pace; else hi = pace;
  }
  return (lo + hi) / 2;
}

/** Sube la torre desde el nivel 1 con las vidas de siempre, con versiones sorteadas en cada nivel. Devuelve hasta qué nivel llegó y si la terminó. */
export function climb(person, mode, seed, signal = false) {
  const rng = createRng(seed * 31 + 7);
  let lives = LIVES, time = 0;
  for (let level = 0; level < MAPS.length; level++) {
    const r = playAs(person, { level, mode, version: Math.floor(rng() * versionsOf(level).length), seed: seed * 100 + level, lives, signal });
    time += r.time; lives = r.lives;
    if (!r.passed) return { reached: level + 1, top: false, lives, time };
  }
  return { reached: MAPS.length, top: true, lives, time };
}
