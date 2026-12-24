/** Reglas de una partida. No sabe nada de la pantalla: recibe tiempo y toques, y devuelve avisos. */
import { createRng, shuffle } from './rng.js';
import { parseMap, pointAt } from './track.js';
import { levelDef, COLORS } from './levels.js';

const FIRST_TRAIN = 1.5;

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

export function createGame({ level, mode = 'medio', seed = 1 }) {
  const def = levelDef(level, mode);
  const rng = createRng(seed);
  const net = parseMap(def.map);
  const colors = shuffle(COLORS.slice(0, net.stations.length), rng);
  let at = FIRST_TRAIN;
  const queue = trainColors(colors, def.trains, rng).map((color, i) => {
    const item = { id: i, color, at };
    at += def.gap[0] + (def.gap[1] - def.gap[0]) * (i / Math.max(1, def.trains - 1));
    return item;
  });
  return {
    level, def, net, queue, stationColors: colors,
    switches: net.switches.map(() => (rng() < 0.5 ? 0 : 1)),
    trains: [], time: 0, hits: 0, miss: null, done: false,
  };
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
  else game.miss = { train: train.color, station: game.stationColors[station] };
  return { type: 'arrive', train, station, ok };
}

/** Avanza `dt` segundos. Con el primer tren mal llevado, el nivel termina. Devuelve lo que pasó: spawn, turn, arrive, end. */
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
    if (game.miss) return true;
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
  if (game.miss || (!game.queue.length && !game.trains.length)) {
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

export const result = ({ hits, miss, def }) => ({ hits, miss, total: def.trains, passed: !miss });
