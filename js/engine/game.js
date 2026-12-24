/** Reglas de una partida. No sabe nada de la pantalla: recibe tiempo y toques, y devuelve avisos. */
import { createRng, shuffle } from './rng.js';
import { parseMap, pointAt } from './track.js';
import { levelDef, levelColors } from './levels.js';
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
    const deal = { net, def, stationColors: colors, queue, switches: net.switches.map(() => (rng() < 0.5 ? 0 : 1)) };
    return { ...deal, breath: breath(deal) };
  };
  // Se sortea hasta dar con una partida justa: que siempre haya al menos `def.calm` segundos para decidir.
  let deal = draw();
  for (let i = 1; i < tries && deal.breath < def.calm; i++) { const other = draw(); if (other.breath > deal.breath) deal = other; }
  return { level, ...deal, trains: [], time: 0, hits: 0, misses: 0, lives, miss: null, done: false };
}

/** Cambia un desvío. El tren que ya entró a él sigue por donde iba. */
export function toggle(game, id) {
  if (game.done || !(id in game.switches)) return false;
  game.switches[id] = 1 - game.switches[id];
  return true;
}

function arrive(game, train, station) {
  const ok = game.stationColors[station] === train.color;
  if (ok) game.hits++;
  else {
    game.misses++; game.lives--;
    game.miss = { train: train.color, station: game.stationColors[station] };
  }
  return { type: 'arrive', train, station, ok };
}

/** Avanza `dt` segundos. Cada tren mal llevado cuesta una vida; sin vidas, se termina. Devuelve lo que pasó: spawn, turn, arrive, end. */
export function step(game, dt) {
  const events = [];
  if (game.done) return events;
  game.time += dt;
  for (const t of game.trains) t.d += game.def.speed * dt;
  while (game.queue.length && game.queue[0].at <= game.time) {
    const { id, color, at } = game.queue.shift();
    const train = { id, color, route: [game.net.root], d: (game.time - at) * game.def.speed };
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
