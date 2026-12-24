/** Reglas de una partida. No sabe nada de la pantalla: recibe tiempo y toques, y devuelve avisos. */
import { createRng, shuffle } from './rng.js';
import { parseMap, pointAt } from './track.js';
import { levelDef, levelColors, PASSING } from './levels.js';
import { breath } from './fair.js';

/** Vidas para toda la subida: no se recuperan al pasar de nivel. */
export const LIVES = 3;
const FIRST_TRAIN = 1.5, TRIES = 120;

/** Colores de salida: se reparten por mazos con todos los colores, sin tres iguales seguidos. */
function trainColors(colors, count, rng) {
  const out = [];
  while (out.length < count) {
    const bag = shuffle(colors, rng);
    if (bag[0] === out.at(-1) && rng() < 0.7) bag.push(bag.shift());
    out.push(...bag);
  }
  return out.slice(0, count);
}

/**
 * Taller: sortea qué trenes llegan de otro color. `paint` es el color con que salen, el que manda para su destino.
 * El negro nunca pasa por la pintura. Uno de los tres primeros siempre se pinta, para que la novedad se vea luego.
 */
function visitShop(queue, colors, { share }, rng) {
  const plain = colors.filter((c) => c !== PASSING), can = queue.filter((t) => t.color !== PASSING), early = can.find((t) => t.id > 0);
  for (const t of can) {
    if (t !== early && rng() >= share) continue;
    const others = plain.filter((c) => c !== t.color);
    t.paint = t.color; t.color = others[Math.floor(rng() * others.length)];
  }
}
export const finalColor = (train) => train.paint ?? train.color;

/** Espera hasta el tren siguiente: distinta cada vez, a veces corta y a veces larga, pero nunca menor que `space`. */
const wait = (def, k, rng) => Math.max(def.space, (def.gap[0] + (def.gap[1] - def.gap[0]) * k) * (0.9 + rng() * 0.65));

export function createGame({ level, mode = 'normal', seed = 1, lives = LIVES, tries = TRIES }) {
  const def = levelDef(level, mode);
  const rng = createRng(seed);
  const net = parseMap(def.map);
  const colors = shuffle(levelColors(net.stations.length), rng);
  const draw = () => {
    let at = FIRST_TRAIN;
    const queue = trainColors(colors, def.trains, rng).map((color, i) => {
      const item = { id: i, color, at };
      at += wait(def, i / Math.max(1, def.trains - 1), rng);
      return item;
    });
    if (def.shop) visitShop(queue, colors, def.shop, rng);
    const deal = { net, def, stationColors: colors, queue, switches: net.switches.map(() => (rng() < 0.5 ? 0 : 1)) };
    return { ...deal, breath: breath(deal) };
  };
  // Se sortea hasta dar con una partida justa: que siempre haya al menos `def.calm` segundos para decidir.
  let deal = draw();
  for (let i = 1; i < tries && deal.breath < def.calm; i++) { const other = draw(); if (other.breath > deal.breath) deal = other; }
  // `line` es el reloj de la fila que sale del túnel: con el semáforo en rojo se detiene.
  const signal = def.signal && { hold: 0, charge: 1, flow: 1 };
  return { level, ...deal, signal, line: 0, trains: [], time: 0, hits: 0, misses: 0, lives, miss: null, done: false };
}

/** Cambia un desvío. El tren que ya entró a él sigue por donde iba. */
export function toggle(game, id) {
  if (game.done || !(id in game.switches)) return false;
  game.switches[id] = 1 - game.switches[id];
  return true;
}

/** ¿Este tren todavía está antes del semáforo? Los que ya lo pasaron, o van cruzando, siguen. */
export const behindSignal = (game, train) => train.route.length === 1 && train.d < game.def.signal.at - 0.3;

/**
 * Toca el semáforo. Listo: pasa a rojo y toda la fila espera, así los trenes nunca se juntan. En rojo: da verde antes de tiempo.
 * Un segundo toque muy seguido no cuenta, para que un toque doble no lo gaste. Devuelve 'stop', 'go' o false.
 */
export function tapSignal(game) {
  const { signal, def } = game;
  if (!signal || game.done) return false;
  if (signal.hold > 0) {
    if (signal.hold > def.signal.hold - 0.35) return false;
    signal.hold = 0;
    return 'go';
  }
  if (signal.charge < 1) return false;
  signal.hold = def.signal.hold; signal.charge = 0;
  return 'stop';
}

/** Lo que muestra el letrero del taller: el color con que va a salir el tren que llega o cruza, se pinte o no; null si no hay ninguno. */
export function shopSign(game) {
  if (!game.def.shop) return null;
  const here = game.trains.find((t) => t.route.length === 1 && t.d < game.def.shop.seen);
  return here ? finalColor(here) : null;
}

function arrive(game, train, station) {
  const ok = game.stationColors[station] === train.color;
  if (ok) game.hits++;
  else {
    game.misses++; game.lives--;
    game.miss = { train: train.color, station: game.stationColors[station], ...(train.was && { was: train.was }) };
  }
  return { type: 'arrive', train, station, ok };
}

/** Avanza `dt` segundos. Cada tren mal llevado cuesta una vida; sin vidas, se termina. Devuelve lo que pasó: spawn, paint, turn, go, ready, arrive, end. */
export function step(game, dt) {
  const events = [], { signal, def } = game;
  if (game.done) return events;
  if (signal && signal.charge < 1 && dt > 0.05) { // con el semáforo en uso, los saltos grandes se dan de a poco
    for (let left = dt; left > 1e-9; left -= 0.05) events.push(...step(game, Math.min(0.05, left)));
    return events;
  }
  game.time += dt;
  if (signal) {
    // Frena y parte en pocos cuadros, no de golpe.
    signal.flow = signal.hold > 0 ? Math.max(0, signal.flow - dt / 0.09) : Math.min(1, signal.flow + dt / 0.2);
    if (signal.hold > 0) { signal.hold = Math.max(0, signal.hold - dt); if (!signal.hold) events.push({ type: 'go' }); }
    else if (signal.charge < 1) { signal.charge = Math.min(1, signal.charge + dt / def.signal.refill); if (signal.charge === 1) events.push({ type: 'ready' }); }
  }
  const flow = signal ? signal.flow : 1;
  game.line += dt * flow;
  for (const t of game.trains) {
    const move = def.speed * dt * (signal && behindSignal(game, t) ? flow : 1);
    t.d += move; t.run += move;
    if (t.paint && (t.route.length > 1 || t.d >= def.shop.at)) { t.was = t.color; t.color = t.paint; t.paint = null; events.push({ type: 'paint', train: t }); }
  }
  while (game.queue.length && game.queue[0].at <= game.line) {
    const { id, color, at, paint = null } = game.queue.shift(), d = (game.line - at) * def.speed;
    const train = { id, color, paint, route: [game.net.root], d, run: d };
    game.trains.push(train);
    events.push({ type: 'spawn', train });
  }
  game.trains = game.trains.filter((train) => {
    if (!game.lives) return true;
    for (;;) {
      const edge = game.net.edges[train.route.at(-1)];
      if (train.d < edge.length) return true;
      if (edge.to.type === 'station') { events.push(arrive(game, train, edge.to.id)); return false; }
      train.d -= edge.length;
      const exit = game.net.switches[edge.to.id].exits[game.switches[edge.to.id]];
      train.route.push(exit.edge);
      events.push({ type: 'turn', train, switch: edge.to.id });
    }
  });
  if (!game.lives || (!game.queue.length && !game.trains.length)) {
    game.done = true;
    events.push({ type: 'end', result: result(game) });
  }
  return events;
}

/** Punto a `back` casillas detrás de la punta del tren, siguiendo la vía que recorrió. */
export function trainPoint(game, train, back) {
  let i = train.route.length - 1;
  let d = train.d - back;
  while (d < 0 && i > 0) d += game.net.edges[train.route[--i]].length;
  return { ...pointAt(game.net.edges[train.route[i]], d), inside: d < 0 };
}

export const result = ({ hits, misses, lives, miss, def }) => ({ hits, misses, lives, miss, total: def.trains, passed: lives > 0 });
