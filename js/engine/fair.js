/**
 * Justicia de una partida. Con las vías y la fila de trenes ya sorteadas se sabe qué toques hacen falta y entre qué
 * momentos se puede dar cada uno: desde que pasó el tren anterior (y el que viene ya se ve) hasta que llega al desvío.
 * Si el taller lo pinta, para los desvíos que siguen el rato se cuenta desde que el letrero muestra el color nuevo.
 * En el desvío de las estaciones que cambian, lo que hace falta depende de cuántos trenes entraron antes, y el rato se cuenta
 * desde que se ve el último cambio.
 * Mientras un tren va sobre el desvío, un toque lo mueve a él (rules.js): su rato dura eso más y el del siguiente empieza después.
 * Dos desvíos unidos cuentan como uno por el que pasan los trenes de las dos ramas. Salvar a alguien es un toque más, desde que se ve.
 * El semáforo no se cuenta: es una ayuda, y toda partida tiene que poder ganarse sin usarlo.
 */
import { turnRoom } from './rules.js';
const SEE = 0.35; // segundos para reconocer el color de un tren que recién asoma

/** Toques necesarios, cada uno con el rato en que sirve: { from, by }. Los de rescate llevan además `rescue`. */
export function decisions({ net, stationColors, switches, queue, def }) {
  // Dos desvíos unidos son uno solo: `key`, el que lleva la cuenta, y `odd`, si el otro está siempre al revés que él.
  const { link, speed } = def, key = (id) => (link?.includes(id) ? link[0] : id), odd = (id) => (key(id) === id ? 0 : switches[id] ^ switches[key(id)]);
  const over = switches.map((_, id) => turnRoom(net, id) / speed), state = [...switches], out = [];
  if (link) over[link[0]] = Math.max(...link.map((id) => over[id]));
  const passed = over.map((o) => -o), change = new Map(def.pairs.map((p) => [p.switch, { ...p, turned: 0, seen: 0 }]));
  const path = (color) => {
    const home = stationColors.indexOf(color), steps = [];
    let edge = net.edges[net.root], d = 0;
    while (edge.to.type === 'switch') {
      const id = edge.to.id, want = net.switches[id].exits.findIndex((e) => e.reach.includes(home));
      steps.push({ id, want, edge: edge.id, start: d, d: d += edge.length });
      edge = net.edges[net.switches[id].exits[want].edge];
    }
    return steps;
  };
  const paths = Object.fromEntries(stationColors.filter(Boolean).map((c) => [c, path(c)]));
  const passes = queue.flatMap(({ final, paints, at }) => {
    let known = 0; // hasta dónde hay que llegar para saber el color que manda desde ahí
    return paths[final].map(({ id, want, edge, start, d }) => {
      const shop = paints.some((p) => p.edge === edge) && def.shops.find((o) => o.edge === edge);
      if (shop) known = start + Math.max(0, shop.at - shop.ahead);
      return { id, want, by: at + d / speed, seen: at + known / speed + SEE };
    });
  });
  if (link) passes.sort((a, b) => a.by - b.by);
  for (const { id: real, want: first, by, seen } of passes) {
    const id = key(real), pair = change.get(real), want = first ^ odd(real) ^ (pair?.turned ?? 0);
    if (state[id] !== want) { out.push({ from: Math.max(seen, passed[id] + over[id], pair?.seen ?? 0), by: by + over[id] }); state[id] = want; }
    passed[id] = by;
    if (pair) { pair.turned ^= 1; pair.seen = by + net.edges[net.switches[real].exits[want].edge].length / speed + pair.show; }
  }
  for (const { rescue, at } of queue) if (rescue) out.push({ from: at + (rescue.run - def.rescue.lead) / speed + SEE, by: at + rescue.run / speed, rescue: true });
  return out;
}

/** ¿Se alcanzan todos los toques si cada uno toma `pace` segundos? Siempre se atiende el más urgente. */
function fits(taps, pace) {
  const left = [...taps].sort((a, b) => a.from - b.from), ready = [];
  let now = 0;
  while (left.length || ready.length) {
    if (!ready.length) now = Math.max(now, left[0].from);
    while (left.length && left[0].from <= now) ready.push(left.shift());
    ready.sort((a, b) => a.by - b.by);
    now += pace;
    if (now > ready.shift().by) return false;
  }
  return true;
}

/** Segundos que hay para cada decisión en el momento más apretado de la partida. */
export function breath(game) {
  const taps = decisions(game);
  let lo = 0, hi = 4;
  for (let i = 0; i < 9; i++) { const mid = (lo + hi) / 2; if (fits(taps, mid)) lo = mid; else hi = mid; }
  return lo;
}
