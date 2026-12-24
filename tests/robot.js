/**
 * Jugador automático. `rest` es lo que tarda entre un toque y otro; `look`, cuántos segundos antes
 * del desvío empieza a atender un tren. Con rest 0 juega perfecto.
 */
import { createGame, step, toggle } from '../js/engine/game.js';

/** Próximo toque necesario: el tren más cercano a un desvío que está mal puesto para él. */
export function nextTap(game, look = Infinity) {
  const first = new Map();
  for (const t of game.trains) {
    const edge = game.net.edges[t.route.at(-1)];
    if (edge.to.type !== 'switch') continue;
    const left = edge.length - t.d;
    if (!first.has(edge.to.id) || left < first.get(edge.to.id).left) first.set(edge.to.id, { t, left });
  }
  let best = null;
  for (const [id, { t, left }] of first) {
    const home = game.stationColors.indexOf(t.color);
    const want = game.net.switches[id].exits.findIndex((e) => e.reach.includes(home));
    if (want < 0 || want === game.switches[id] || left / game.def.speed > look) continue;
    if (!best || left < best.left) best = { id, left };
  }
  return best?.id ?? null;
}

export function play({ level, mode, seed, rest = 0, look = Infinity, onStep, dt = 1 / 60 }) {
  const game = createGame({ level, mode, seed });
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
