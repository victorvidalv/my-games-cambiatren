/**
 * El viaje del día: tres niveles, de menor a mayor, que salen de la fecha. No necesita internet: con la misma fecha y el mismo modo,
 * a todos les tocan los mismos tableros, colores y climas. Usa los tableros ya medidos, así que son igual de justos.
 */
import { MAPS, MODES, versionsOf } from './levels.js';
import { pickColors } from './colors.js';
import { createRng } from './rng.js';

const STOPS = 3;
/** La fecha del aparato, como 2026-12-27. */
export const dayOf = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
export function dailyTrip(day, mode) {
  const rng = createRng(Number(day.replaceAll('-', '')) * 7 + Object.keys(MODES).indexOf(mode)), part = MAPS.length / STOPS;
  let last = [];
  return Array.from({ length: STOPS }, (_, i) => {
    const level = i * part + Math.floor(rng() * part), boards = versionsOf(level, mode), version = Math.floor(rng() * boards.length);
    last = pickColors(boards[version], last, rng);
    return { level, version, paints: last, sky: Math.floor(rng() * 1e9) };
  });
}
/** ¿Es mejor `a` que `b`? Primero completarlo, después más trenes y después menos vidas perdidas. */
export const better = (a, b) => !b || (a.passed !== b.passed ? a.passed : a.hits !== b.hits ? a.hits > b.hits : a.lost < b.lost);
/** Lo mejor de cada día, sin importar el modo: [{ day, hits, total, lost, passed }]. */
export function best(saved = {}) {
  const out = {};
  for (const trips of Object.values(saved)) for (const [day, one] of Object.entries(trips)) if (!out[day] || (one.passed && (!out[day].passed || one.lost < out[day].lost))) out[day] = one;
  return Object.entries(out).map(([day, one]) => ({ day, ...one }));
}
