/** Reglas de una partida. No sabe nada de la pantalla: recibe tiempo y toques, y devuelve avisos. */
import { createRng, shuffle } from './rng.js';
import { parseMap, pointAt } from './track.js';
import { levelDef, levelColors, PASSING, tension } from './levels.js';
import { breath } from './fair.js';
import { turnRoom } from './rules.js';

/** Vidas para toda la subida: no se recuperan al pasar de nivel. */
export const LIVES = 5;
const FIRST_TRAIN = 1.5;
/** Cambiar bien un desvío con menos de estos segundos de sobra es un «¡Justo!». Solo se celebra: no da ventaja. */
export const CLOSE = 0.4;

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

/** En qué tramo está el taller, a qué distancia de su comienzo y qué estaciones quedan más allá. */
function placeShop(net, shop) {
  const [x, y] = shop.spot;
  let best = { far: Infinity };
  for (const edge of net.edges) for (let d = 0; d <= edge.length; d += 0.05) {
    const p = pointAt(edge, d), far = Math.hypot(p.x - x, p.y - y);
    if (far < best.far) best = { far, edge: edge.id, at: d, to: edge.to };
  }
  const { edge, at, to } = best;
  return { ...shop, edge, at, reach: to.type === 'switch' ? net.switches[to.id].exits.flatMap((e) => e.reach) : [to.id] };
}

/** Las dos estaciones conectadas (`pair`), su desvío y `far`: casillas desde el desvío hasta la más lejana. */
function placeSwap(net, swap) {
  const sw = net.switches.find(({ x, y }) => x === swap.spot[0] && y === swap.spot[1]), ends = sw.exits.map((e) => net.edges[e.edge]);
  return { ...swap, switch: sw.id, pair: ends.map((e) => e.to.id), far: Math.max(...ends.map((e) => e.length)) };
}

/**
 * Taller: elige qué trenes llegan de otro color. `paint` es el color con que salen, el que manda para su destino.
 * El negro nunca pasa por la pintura. Uno de los primeros siempre se pinta, para que la novedad se vea luego y en calma;
 * los demás se reparten por todo el nivel y se juntan un poco más en los momentos intensos.
 * Todos los colores tienen su estación pasado el taller: hasta llegar a él, el tren va hacia donde dice el color que se ve.
 */
function visitShop(queue, colors, { share }, rng) {
  const plain = colors.filter((c) => c !== PASSING), can = queue.filter((t) => plain.includes(t.color)), early = can.find((t) => t.id > 0);
  const rest = can.filter((t) => t !== early).map((t) => ({ t, k: tension(t.id / (queue.length - 1), queue.length) * 0.6 + rng() })).sort((a, b) => b.k - a.k);
  for (const t of [early, ...rest.slice(0, Math.round(can.length * share) - 1).map((r) => r.t)]) {
    const others = plain.filter((c) => c !== t.color);
    t.paint = t.color; t.color = others[Math.floor(rng() * others.length)];
  }
}
export const finalColor = (train) => train.paint ?? train.color;

/** Espera hasta el tren siguiente: la marca la intensidad de ese momento, con una variación chica para que no suene a reloj. */
const wait = ({ gap: [min, max], trains }, i, rng) => Math.min(max, Math.max(min, (max - (max - min) * tension(i / Math.max(1, trains - 1), trains)) * (0.9 + rng() * 0.2)));

/** Un nivel está programado entero: en el mismo modo es siempre igual. `plan` se pasa a mano solo al calibrar. */
export function createGame({ level, mode = 'normal', lives = LIVES, streak = 0, best = streak, plan, version = 0 }) {
  const def = levelDef(level, mode, version);
  const rng = createRng((plan ?? def.plan) * 104729 + level + version * 1009);
  const net = parseMap(def.map);
  if (def.shop) def.shop = placeShop(net, def.shop);
  if (def.swap) { def.swap = placeSwap(net, def.swap); def.swap.room = def.swap.far / def.speed + def.swap.show + def.calm; }
  let colors = shuffle(levelColors(net.stations.length), rng);
  // Pasado el taller tienen que estar todas las estaciones de color: lo único que puede quedar antes es el túnel del negro.
  // Y las dos conectadas son de color: el túnel del negro nunca cambia.
  const fits = () => (!def.shop || colors.every((c, id) => c === PASSING || def.shop.reach.includes(id))) && !(def.swap && def.swap.pair.some((id) => colors[id] === PASSING));
  while (!fits()) colors = shuffle(colors, rng);
  const queue = trainColors(colors, def.trains, rng).map((color, id) => ({ id, color, at: FIRST_TRAIN }));
  if (def.shop) visitShop(queue, colors, def.shop, rng);
  // Entre dos trenes seguidos que van a las estaciones conectadas hay más espacio: el segundo tiene que alcanzar a ver el cambio.
  const linked = (t) => def.swap && def.swap.pair.includes(colors.indexOf(finalColor(t)));
  queue.forEach((t, i) => {
    if (!i) return;
    const before = queue[i - 1], pause = wait(def, i - 1, rng);
    t.at = before.at + (linked(before) && linked(t) ? Math.max(pause, def.swap.room) : pause);
  });
  const deal = { net, def, stationColors: colors, queue, switches: net.switches.map(() => (rng() < 0.5 ? 0 : 1)) };
  deal.breath = breath(deal);
  // `line` es el reloj de la fila que sale del túnel: con el semáforo en rojo se detiene.
  const signal = def.signal && { hold: 0, count: def.signal.refill, flow: 1 };
  return { level, version, ...deal, signal, line: 0, trains: [], flips: net.switches.map(() => ({ at: -9, before: 0 })), streak, best, time: 0, hits: 0, misses: 0, lives, miss: null, done: false };
}

/** El tren que está sobre el desvío `id` y que todavía se puede desviar. */
export const onSwitch = (game, id) => game.trains.find((t) => t.route.length > 1 && game.net.switches[id].exits.some((e) => e.edge === t.route.at(-1)) && t.d < turnRoom(game.net, id));

/** Cambia un desvío, y con él al tren que va pasando por encima. Devuelve 'saved' si eso lo salvó a último momento. */
export function toggle(game, id) {
  if (game.done || !(id in game.switches)) return false;
  // Se recuerda cómo estaba antes de los últimos toques: ir y volver no cuenta como salvada.
  const flip = game.flips[id];
  if (game.time - flip.at > CLOSE) flip.before = game.switches[id];
  flip.at = game.time;
  const way = game.switches[id] = 1 - game.switches[id], exit = game.net.switches[id].exits[way], train = onSwitch(game, id);
  if (!train || train.route.at(-1) === exit.edge) return true;
  train.route[train.route.length - 1] = exit.edge;
  return flip.before !== way && exit.reach.includes(game.stationColors.indexOf(finalColor(train))) ? 'saved' : true;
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
  if (signal.count < def.signal.refill) return false;
  signal.hold = def.signal.hold; signal.count = 0;
  return 'stop';
}

/** Lo que muestra el letrero del taller: el color con que va a salir el tren que llega o cruza, se pinte o no; null si no hay ninguno. LOST: es el negro y su túnel quedó atrás. */
export const LOST = 'perdido';
export function shopSign(game) {
  if (!game.def.shop) return null;
  const { edge, at, ahead, seen, reach } = game.def.shop, here = game.trains.find((t) => t.route.at(-1) === edge && t.d >= at - ahead && t.d < at + seen);
  if (!here) return null;
  return reach.includes(game.stationColors.indexOf(finalColor(here))) ? finalColor(here) : LOST;
}

/** Al llegar al medio del taller, el tren cambia de color. `mark` guarda cuánto llevaba recorrido en ese momento. */
function paint({ def: { shop } }, train, events) {
  if (!train.paint || train.route.at(-1) !== shop.edge || train.d < shop.at) return;
  train.was = train.color; train.color = train.paint; train.paint = null;
  train.mark = train.run - (train.d - shop.at);
  events.push({ type: 'paint', train });
}

function arrive(game, train, station) {
  const ok = game.stationColors[station] === train.color;
  if (ok) { game.hits++; game.streak++; game.best = Math.max(game.best, game.streak); }
  else {
    game.streak = 0; game.misses++; game.lives--;
    game.miss = { train: train.color, station: game.stationColors[station], ...(train.was && { was: train.was }) };
  }
  return { type: 'arrive', train, station, ok, streak: game.streak };
}

/** Entró un tren a una de las estaciones conectadas: las dos se cambian el color. El que entró ya fue juzgado con el color que tenía. */
function trade({ def: { swap }, stationColors }, station, events) {
  if (!swap || !swap.pair.includes(station)) return;
  const [a, b] = swap.pair;
  [stationColors[a], stationColors[b]] = [stationColors[b], stationColors[a]];
  events.push({ type: 'swap', pair: swap.pair });
}

/** Avanza `dt` segundos. Cada tren mal llevado cuesta una vida; sin vidas, se termina. Devuelve lo que pasó: spawn, paint, turn, go, ready, arrive, swap, end. */
export function step(game, dt) {
  const events = [], { signal, def } = game;
  if (game.done) return events;
  if (signal && (signal.hold > 0 || signal.flow < 1) && dt > 0.05) { // con el semáforo en uso, los saltos grandes se dan de a poco
    for (let left = dt; left > 1e-9; left -= 0.05) events.push(...step(game, Math.min(0.05, left)));
    return events;
  }
  game.time += dt;
  if (signal) {
    // Frena y parte en pocos cuadros, no de golpe.
    signal.flow = signal.hold > 0 ? Math.max(0, signal.flow - dt / 0.09) : Math.min(1, signal.flow + dt / 0.2);
    if (signal.hold > 0) { signal.hold = Math.max(0, signal.hold - dt); if (!signal.hold) events.push({ type: 'go' }); }
  }
  const flow = signal ? signal.flow : 1, out = signal ? def.signal.slow + (1 - def.signal.slow) * flow : 1;
  game.line += dt * flow;
  for (const t of game.trains) {
    const move = def.speed * dt * (signal && behindSignal(game, t) ? flow : out);
    t.d += move; t.run += move;
  }
  while (game.queue.length && game.queue[0].at <= game.line) {
    const { id, color, at, paint = null } = game.queue.shift(), d = (game.line - at) * def.speed;
    const train = { id, color, paint, route: [game.net.root], d, run: d, last: !game.queue.length };
    game.trains.push(train);
    events.push({ type: 'spawn', train });
  }
  game.trains = game.trains.filter((train) => {
    if (!game.lives) return true;
    for (;;) {
      paint(game, train, events);
      const edge = game.net.edges[train.route.at(-1)];
      if (train.d < edge.length) return true;
      if (edge.to.type === 'station') {
        events.push(arrive(game, train, edge.to.id));
        trade(game, edge.to.id, events);
        // Cada tren que llega acerca el próximo uso del semáforo.
        if (signal && signal.count < def.signal.refill && ++signal.count === def.signal.refill) events.push({ type: 'ready' });
        return false;
      }
      train.d -= edge.length;
      const id = edge.to.id, way = game.switches[id], exit = game.net.switches[id].exits[way], flip = game.flips[id];
      train.route.push(exit.edge);
      const close = game.time - flip.at <= CLOSE && flip.before !== way && exit.reach.includes(game.stationColors.indexOf(train.color));
      events.push({ type: 'turn', train, switch: id, close });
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

export const result = ({ hits, misses, lives, miss, streak, best, def }) => ({ hits, misses, lives, miss, streak, best, total: def.trains, passed: lives > 0 });
