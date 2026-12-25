/**
 * Justicia de una partida. Con las vías y la fila de trenes ya sorteadas se sabe qué toques hacen falta y entre qué
 * momentos se puede dar cada uno: desde que pasó el tren anterior (y el que viene ya se ve) hasta que llega al desvío.
 * Si el taller lo pinta, para los desvíos que siguen el rato se cuenta desde que el letrero muestra el color nuevo.
 * En el desvío de las estaciones conectadas, lo que hace falta depende de cuántos trenes entraron antes, y el rato se cuenta
 * desde que se ve el último cambio.
 * Mientras un tren va sobre el desvío, un toque lo mueve a él (rules.js): su rato dura eso más y el del siguiente empieza después.
 * El semáforo no se cuenta: es una ayuda, y toda partida tiene que poder ganarse sin usarlo.
 */
import { turnRoom } from './rules.js';
const SEE = 0.35; // segundos para reconocer el color de un tren que recién asoma

/** Toques necesarios, cada uno con el rato en que sirve: { from, by }. */
export function decisions({ net, stationColors, switches, queue, def }) {
  const over = switches.map((_, id) => turnRoom(net, id) / def.speed), state = [...switches], passed = over.map((o) => -o), out = [];
  const path = (color) => {
    const home = stationColors.indexOf(color), steps = [];
    let edge = net.edges[net.root], d = 0, shop = null; // `shop`: hasta dónde hay que llegar para saber el color nuevo
    while (edge.to.type === 'switch') {
      if (edge.id === def.shop?.edge) shop = d + Math.max(0, def.shop.at - def.shop.ahead);
      d += edge.length;
      const id = edge.to.id, want = net.switches[id].exits.findIndex((e) => e.reach.includes(home));
      steps.push({ id, want, d, shop });
      edge = net.edges[net.switches[id].exits[want].edge];
    }
    return steps;
  };
  const { swap } = def;
  let turned = false, changed = 0; // si las conectadas están al revés que al empezar, y desde cuándo se ve
  const paths = Object.fromEntries(stationColors.map((c) => [c, path(c)]));
  for (const { color, paint, at } of queue) for (const { id, want: first, d, shop } of paths[paint ?? color]) {
    const by = at + d / def.speed, seen = at + (paint && shop ? shop / def.speed : 0) + SEE, linked = swap && id === swap.switch, want = linked && turned ? 1 - first : first;
    if (state[id] !== want) { out.push({ from: Math.max(seen, passed[id] + over[id], linked ? changed : 0), by: by + over[id] }); state[id] = want; }
    passed[id] = by;
    if (linked) { turned = !turned; changed = by + net.edges[net.switches[id].exits[want].edge].length / def.speed + swap.show; }
  }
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
