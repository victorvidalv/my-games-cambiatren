/** Reglas de una partida. No sabe nada de la pantalla: recibe tiempo y toques, y devuelve avisos. */
import { createRng, shuffle } from './rng.js';
import { parseMap, pointAt } from './track.js';
import { levelDef, levelColors, COLORS, PASSING, RESCUE, SWAP, tension } from './levels.js';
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

/** Lugar de la vía más cercano a una casilla: en qué tramo está y a qué distancia de su comienzo. */
function locate(net, [x, y]) {
  let best = { far: Infinity };
  for (const edge of net.edges) for (let d = 0; d <= edge.length; d += 0.05) {
    const p = pointAt(edge, d), far = Math.hypot(p.x - x, p.y - y);
    if (far < best.far) best = { far, edge: edge.id, at: d, to: edge.to };
  }
  return best;
}

/** En qué tramo está un taller, a qué distancia de su comienzo y qué estaciones quedan más allá. */
function placeShop(net, shop) {
  const { edge, at, to } = locate(net, shop.spot);
  return { ...shop, edge, at, reach: to.type === 'switch' ? net.switches[to.id].exits.flatMap((e) => e.reach) : [to.id] };
}

const switchAt = (net, [x, y]) => net.switches.find((sw) => sw.x === x && sw.y === y);
/** Dos estaciones que cambian con cada tren (`pair`), su desvío y `far`: casillas desde el desvío hasta la más lejana. */
function placeSwap(net, swap) {
  const sw = switchAt(net, swap.spot), ends = sw.exits.map((e) => net.edges[e.edge]);
  return { ...swap, switch: sw.id, pair: ends.map((e) => e.to.id), far: Math.max(...ends.map((e) => e.length)) };
}

/**
 * Taller: elige qué trenes llegan de otro color. `paint` es el color con que salen, el que manda para su destino.
 * El negro nunca pasa por la pintura. Uno de los primeros siempre se pinta, para que la novedad se vea luego y en calma;
 * los demás se reparten por todo el nivel y se juntan un poco más en los momentos intensos.
 * Todos los colores tienen su estación pasado el taller: hasta llegar a él, el tren va hacia donde dice el color que se ve.
 */
function visitShop(queue, plain, shop, rng) {
  const { share } = shop, can = queue.filter((t) => plain.includes(t.color)), early = can.find((t) => t.id > 0);
  const rest = can.filter((t) => t !== early).map((t) => ({ t, k: tension(t.id / (queue.length - 1), queue.length) * 0.6 + rng() })).sort((a, b) => b.k - a.k);
  for (const t of [early, ...rest.slice(0, Math.round(can.length * share) - 1).map((r) => r.t)]) {
    const others = plain.filter((c) => c !== t.color);
    t.paints = [{ edge: shop.edge, at: shop.at, to: t.color }]; t.color = others[Math.floor(rng() * others.length)];
  }
}
/**
 * Segundo taller: está en un ramal y solo usa los colores que tienen su estación más allá, así hasta llegar a él alcanza con
 * seguir el color que se ve. Un tren puede pasar por los dos: del primero sale con un color de ese ramal y del segundo, con el suyo.
 */
function visitSecond(queue, colors, shop, rng) {
  const near = shop.reach.map((id) => colors[id]).filter((c) => c && c !== PASSING);
  let some = false;
  for (const t of queue) {
    const others = near.filter((c) => c !== t.final && !(t.paints.length && c === t.color));
    if (!near.includes(t.final) || !others.length || (some && rng() >= shop.share)) continue;
    const via = others[Math.floor(rng() * others.length)];
    if (t.paints.length) t.paints[0].to = via; else t.color = via;
    t.paints.push({ edge: shop.edge, at: shop.at, to: t.final });
    some = true;
  }
}
/** El color con que el tren va a llegar: manda para su destino. */
export const finalColor = (train) => train.final;

/** Tramos por los que pasa un tren hasta la estación `home`, cada uno con las casillas que hay desde el túnel hasta su comienzo. */
function routeTo(net, home) {
  const out = [];
  for (let edge = net.edges[net.root], from = 0; ;) {
    out.push({ edge: edge.id, from });
    if (edge.to.type === 'station') return out;
    from += edge.length;
    edge = net.edges[net.switches[edge.to.id].exits.find((e) => e.reach.includes(home)).edge];
  }
}

/**
 * Rescates: delante de algunos trenes aparece una persona o un animal en la vía, a `lead` casillas o menos del tren.
 * Nunca hay dos a la vez, ni aparece con otro tren por pasar antes: tocarlo siempre salva al que se ve.
 */
function placeRescues(net, def, queue, colors, rng) {
  const spots = def.rescue.spots.map((spot) => ({ spot, ...locate(net, spot) })), last = spots.map(() => -9);
  let since = def.rescue.every - 2, busy = -9;
  for (const t of queue) {
    const way = routeTo(net, colors.indexOf(t.final)), here = [];
    since++;
    spots.forEach((s, i) => {
      const part = way.find((w) => w.edge === s.edge);
      if (!part) return;
      const run = part.from + s.at, by = t.at + run / def.speed, from = by - def.rescue.lead / def.speed;
      if (from >= Math.max(t.at + 0.2, last[i] + 1.5 / def.speed, busy)) here.push({ spot: i, edge: s.edge, at: s.at, run, by });
      last[i] = by;
    });
    if (!here.length || since < def.rescue.every || rng() < 0.25) continue;
    const { by, ...rescue } = here[Math.floor(rng() * here.length)];
    t.rescue = rescue; busy = by; since = 0;
  }
}

/** Cambia los colores de un tablero ya armado, uno por otro. Nada más se mueve: los trenes salen igual y van a las mismas estaciones. */
function repaint(board, paints) {
  const base = levelColors(COLORS.length).filter((c) => c !== PASSING), to = (c) => (paints[base.indexOf(c)] ?? c);
  board.stationColors = board.stationColors.map(to);
  board.queue = board.queue.map((t) => ({ ...t, color: to(t.color), final: to(t.final), paints: t.paints.map((p) => ({ ...p, to: to(p.to) })) }));
}

/** Espera hasta el tren siguiente: la marca la intensidad de ese momento, con una variación chica para que no suene a reloj. */
const wait = ({ gap: [min, max], trains }, i, rng) => Math.min(max, Math.max(min, (max - (max - min) * tension(i / Math.max(1, trains - 1), trains)) * (0.9 + rng() * 0.2)));

/** Un nivel está programado entero: en el mismo modo es siempre igual. `plan` se pasa a mano solo al calibrar. `paints`: los cuatro colores que tocan (ver colors.js); solo cambian cómo se ve. */
export function createGame({ level, mode = 'normal', lives = LIVES, streak = 0, best = streak, plan, version = 0, paints }) {
  const def = levelDef(level, mode, version);
  const rng = createRng((plan ?? def.plan) * 104729 + level + version * 1009);
  const net = parseMap(def.map);
  if (def.shop) def.shop = placeShop(net, def.shop);
  if (def.second) def.second = placeShop(net, def.second);
  def.shops = [def.shop, def.second].filter(Boolean);
  const pair = (kind, spot) => { const p = placeSwap(net, { ...SWAP, kind, spot }); return { ...p, room: p.far / def.speed + p.show + def.calm }; };
  if (def.swap) def.swap = pair('swap', def.swap.spot);
  def.pairs = [...(def.swap ? [def.swap] : []), ...def.turns.map((spot) => pair('turn', spot))];
  if (def.link) def.link = def.link.map((spot) => switchAt(net, spot).id);
  if (def.rescue) def.rescue = { ...def.rescue, lead: def.speed * Math.max(RESCUE.least, def.calm * RESCUE.calm) };
  // De las que se turnan, una parte cerrada: no tiene color.
  const closed = def.pairs.filter((p) => p.kind === 'turn').map((p) => p.pair[1]);
  let bag = levelColors(net.stations.length - closed.length);
  const deal = () => { bag = shuffle(bag, rng); let i = 0; return net.stations.map(({ id }) => (closed.includes(id) ? null : bag[i++])); };
  let colors = deal();
  // Pasado el taller tienen que estar todas las estaciones de color: lo único que puede quedar antes es el túnel del negro.
  // Y las que cambian son de color: el túnel del negro nunca cambia. En el ramal del segundo taller hay al menos dos colores.
  const fits = () => (!def.shop || colors.every((c, id) => !c || c === PASSING || def.shop.reach.includes(id))) && !def.pairs.some((p) => p.pair.some((id) => colors[id] === PASSING))
    && (!def.second || def.second.reach.filter((id) => colors[id] && colors[id] !== PASSING).length >= 2);
  while (!fits()) colors = deal();
  const used = colors.filter(Boolean);
  const queue = trainColors(used, def.trains, rng).map((color, id) => ({ id, color, final: color, paints: [], at: FIRST_TRAIN }));
  if (def.shop) visitShop(queue, used.filter((c) => c !== PASSING), def.shop, rng);
  if (def.second) visitSecond(queue, colors, def.second, rng);
  // Entre dos trenes seguidos que van a estaciones que cambian hay más espacio: el segundo tiene que alcanzar a ver el cambio.
  const changing = (t) => def.pairs.find((p) => p.pair.includes(colors.indexOf(t.final)));
  queue.forEach((t, i) => {
    if (!i) return;
    const before = queue[i - 1], pause = wait(def, i - 1, rng), same = changing(t);
    t.at = before.at + (same && same === changing(before) ? Math.max(pause, same.room) : pause);
  });
  if (def.rescue) placeRescues(net, def, queue, colors, rng);
  const board = { net, def, stationColors: colors, queue, switches: net.switches.map(() => (rng() < 0.5 ? 0 : 1)) };
  board.breath = breath(board);
  if (paints) repaint(board, paints);
  // `line` es el reloj de la fila que sale del túnel: con el semáforo en rojo se detiene.
  const signal = def.signal && { hold: 0, count: def.signal.refill, flow: 1 };
  return { level, version, ...board, signal, line: 0, trains: [], flips: net.switches.map(() => ({ at: -9, before: 0 })), streak, best, time: 0, hits: 0, misses: 0, lives, miss: null, done: false };
}

/** El tren que está sobre el desvío `id` y que todavía se puede desviar. */
export const onSwitch = (game, id) => game.trains.find((t) => t.route.length > 1 && game.net.switches[id].exits.some((e) => e.edge === t.route.at(-1)) && t.d < turnRoom(game.net, id));

/** Los desvíos que se mueven con un toque: el tocado y, si está unido a otro, los dos. */
export const together = (game, id) => (game.def.link?.includes(id) ? game.def.link : [id]);

/** Cambia un desvío (o los dos, si están unidos), y con él al tren que va pasando por encima. Devuelve 'saved' si eso lo salvó a último momento. */
export function toggle(game, id) {
  if (game.done || !(id in game.switches)) return false;
  return together(game, id).map((one) => turn(game, one)).includes('saved') ? 'saved' : true;
}
function turn(game, id) {
  // Se recuerda cómo estaba antes de los últimos toques: ir y volver no cuenta como salvada.
  const flip = game.flips[id];
  if (game.time - flip.at > CLOSE) flip.before = game.switches[id];
  flip.at = game.time;
  const way = game.switches[id] = 1 - game.switches[id], exit = game.net.switches[id].exits[way], train = onSwitch(game, id);
  if (!train || train.route.at(-1) === exit.edge) return true;
  train.route[train.route.length - 1] = exit.edge;
  return flip.before !== way && exit.reach.includes(game.stationColors.indexOf(finalColor(train))) ? 'saved' : true;
}

/** Salva a quien está en la vía delante del tren `id`. */
export function save(game, id) {
  const train = game.trains.find((t) => t.id === id);
  if (game.done || !train?.rescue?.here) return false;
  train.rescue = null;
  return true;
}
/** ¿Este tramo queda más adelante en el camino que puede seguir el tren? */
const ahead = (net, from, edge) => { const { to } = net.edges[from]; return from === edge || (to.type === 'switch' && net.switches[to.id].exits.some((e) => ahead(net, e.edge, edge))); };
/** Quien está en la vía aparece cuando el tren se acerca, se va si el tren tomó otro camino y, si nadie lo salva, su fantasma se sube al tren. */
function rescue({ net, def }, train, events) {
  const r = train.rescue;
  if (!r) return;
  if (!ahead(net, train.route.at(-1), r.edge)) { train.rescue = null; if (r.here) events.push({ type: 'leave', train }); return; }
  if (!r.here && r.run - train.run <= def.rescue.lead) { r.here = true; events.push({ type: 'help', train, spot: r.spot }); }
  if (train.route.at(-1) === r.edge && train.d >= r.at) { train.rescue = null; train.ghost = true; events.push({ type: 'ghost', train }); }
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
export function shopSign(game, shop = game.def.shop) {
  if (!shop) return null;
  const { edge, at, ahead, seen, reach } = shop, here = game.trains.find((t) => t.route.at(-1) === edge && t.d >= at - ahead && t.d < at + seen);
  if (!here) return null;
  return reach.includes(game.stationColors.indexOf(finalColor(here))) ? (here.paints[0]?.edge === edge ? here.paints[0].to : here.color) : LOST;
}

/** Al llegar al medio de un taller, el tren cambia de color. `mark` guarda cuánto llevaba recorrido en ese momento. */
function paint(game, train, events) {
  const next = train.paints[0];
  if (!next || train.route.at(-1) !== next.edge || train.d < next.at) return;
  train.was = train.color; train.color = next.to; train.paints.shift();
  train.mark = train.run - (train.d - next.at);
  train.shop = game.def.shops.findIndex((o) => o.edge === next.edge);
  events.push({ type: 'paint', train, shop: train.shop });
}

function arrive(game, train, station) {
  const ok = game.stationColors[station] === train.color && !train.ghost;
  if (ok) { game.hits++; game.streak++; game.best = Math.max(game.best, game.streak); }
  else {
    game.streak = 0; game.misses++; game.lives--;
    game.miss = { train: train.color, station: game.stationColors[station], ...(train.was && { was: train.was }), ...(train.ghost && { ghost: true }) };
  }
  return { type: 'arrive', train, station, ok, streak: game.streak };
}

/** Entró un tren a una de las estaciones que cambian: las dos se pasan el color (o la que estaba abierta se cierra). El que entró ya fue juzgado con lo que se veía. */
function trade({ def, stationColors }, station, events) {
  const found = def.pairs.find((p) => p.pair.includes(station));
  if (!found) return;
  const [a, b] = found.pair;
  [stationColors[a], stationColors[b]] = [stationColors[b], stationColors[a]];
  events.push({ type: 'swap', pair: found.pair });
}

/** Avanza `dt` segundos. Cada tren mal llevado cuesta una vida; sin vidas, se termina. Devuelve lo que pasó: spawn, paint, turn, go, ready, arrive, swap, help, leave, ghost, end. */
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
    const { at, ...next } = game.queue.shift(), d = (game.line - at) * def.speed;
    const train = { ...next, paints: [...next.paints], ...(next.rescue && { rescue: { ...next.rescue } }), route: [game.net.root], d, run: d, last: !game.queue.length };
    game.trains.push(train);
    events.push({ type: 'spawn', train });
  }
  game.trains = game.trains.filter((train) => {
    if (!game.lives) return true;
    for (;;) {
      paint(game, train, events);
      rescue(game, train, events);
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
