/** Récords guardados: por modo y nivel, cuántos trenes se llevaron bien, si se pasó y con cuántos corazones perdidos (la mejor vez). */
import { AWARDS, earned, progress, prizes, totalTrains } from '../engine/awards.js';
import { better, dayOf } from '../engine/daily.js';

const KEY = 'cambiavia.subida';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
/** Los modos cambiaron de nombre: los récords viejos se pasan una sola vez. */
const OLD = 'cambiavia.torre', RENAMED = { facil: 'normal', medio: 'dificil', dificil: 'experto' };
const write = (all) => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* modo privado */ } };
try {
  const old = JSON.parse(localStorage.getItem(OLD));
  if (old && !localStorage.getItem(KEY)) write(Object.fromEntries(Object.entries(old).map(([k, v]) => (k === 'elegido' ? [k, RENAMED[v] ?? 'normal'] : [RENAMED[k] ?? k, v]))));
} catch { /* sin récords viejos */ }
export const loadRecords = (mode) => read()[mode] ?? {};
/** ¿Hay algún nivel jugado? */
export const hasPlayed = () => ['normal', 'dificil', 'experto'].some((mode) => Object.keys(loadRecords(mode)).length);
export const loadMode = () => read().elegido ?? 'normal';
export const saveMode = (mode) => write({ ...read(), elegido: mode });
/** Mejor subida completa de un modo: cuántos corazones se perdieron. `null` si todavía no se termina con cuenta de corazones. */
export const loadClimb = (mode) => read().cima?.[mode] ?? null;
/** ¿Ya se terminó la torre de ese modo alguna vez? Vale también lo que se terminó en versiones anteriores del juego. */
const completed = (mode, last) => loadClimb(mode) !== null || !!loadRecords(mode)[last]?.passed;
/** Los modos se abren en orden: cada uno, al completar el anterior. El que ya se completó sigue abierto. `order`: del primero al último; `last`: el último nivel, desde 0. */
export const openModes = (order, last) => order.filter((mode, i) => !i || completed(order[i - 1], last) || completed(mode, last));
/** Guarda una subida completa. Devuelve la mejor de antes (o null). */
export function saveClimb(mode, lost) {
  const all = read(), before = all.cima?.[mode] ?? null;
  if (before === null || lost < before) write({ ...all, cima: { ...all.cima, [mode]: lost } });
  return before;
}
/**
 * Lo último que salió en cada nivel de cada modo (ver pickVersion). `what`: 'versiones'. Los de Normal se guardan sin el
 * nombre del modo, como cuando los tres compartían tableros; quien ya había jugado un nivel de Normal conoce su primera versión.
 */
const shelf = (what, mode) => (mode === 'normal' ? what : `${what}-${mode}`);
export const loadRecent = (what, mode, level) => { const all = read(); return all[shelf(what, mode)]?.[level] ?? (mode === 'normal' && all.normal?.[level] ? [0] : []); };
export const saveRecent = (what, mode, level, recent) => { const all = read(), key = shelf(what, mode); write({ ...all, [key]: { ...all[key], [level]: recent } }); };
/** Novedades que ya se explicaron en este aparato. */
export const seenLesson = (name) => !!read().visto?.[name];
export const markLesson = (name) => { const all = read(); write({ ...all, visto: { ...all.visto, [name]: true } }); };
/** Guarda el resultado de un nivel. Devuelve si mejoró un récord anterior. */
export function saveResult(mode, level, { hits, passed, misses }) {
  const all = read(), levels = (all[mode] ??= {}), old = levels[level];
  levels[level] = { ...old, trains: Math.max(old?.trains ?? 0, hits), passed: !!old?.passed || passed };
  if (passed) levels[level].lost = Math.min(old?.lost ?? Infinity, misses);
  write(all);
  return hits > (old?.trains ?? 0) || (passed && !old?.passed);
}

/** Corazones perdidos al pasar cada nivel subiendo desde el 1: se guarda la mejor vez. Con esto se miden los logros «hasta el nivel 10 con una vida perdida». */
export function saveReach(mode, level, lost) {
  const all = read(), best = all.tramo?.[mode]?.[level] ?? Infinity;
  if (lost < best) write({ ...all, tramo: { ...all.tramo, [mode]: { ...all.tramo?.[mode], [level]: lost } } });
}
/** Suma lo que se hizo en un nivel, pasado o no. `deeds` viene de js/app/play.js. */
export function saveDeeds({ hits, best, passed }, deeds, day = dayOf()) {
  const all = read(), s = all.suma ?? {}, mark = (box, names) => ({ ...box, ...Object.fromEntries(names.map((n) => [n, true])) });
  write({ ...all, suma: {
    trenes: totalTrains(all) + hits,
    racha: Math.max(s.racha ?? 0, best),
    justos: (s.justos ?? 0) + deeds.close,
    rescates: (s.rescates ?? 0) + deeds.saved.length,
    salvados: mark(s.salvados, deeds.saved),
    climas: passed ? mark(s.climas, deeds.skies.map((kind) => kind ?? 'clear')) : s.climas ?? {},
    sinSemaforo: (s.sinSemaforo ?? 0) + (passed && deeds.signal && !deeds.braked ? 1 : 0),
    dias: s.dias?.ultimo === day ? s.dias : { n: (s.dias?.n ?? 0) + 1, ultimo: day },
  } });
}
/** Entrega los logros que ya se cumplieron y todavía no se habían dado. Devuelve los nuevos. */
export function grantAwards(day = dayOf()) {
  const all = read(), won = earned(all);
  if (won.length) write({ ...all, logros: { ...all.logros, ...Object.fromEntries(won.map((a) => [a.id, day])) } });
  return won;
}
/** Cómo va cada logro, para la pantalla: [{ ...logro, now, day }]. `day` es cuándo se ganó. */
export const loadAwards = () => { const all = read(); return AWARDS.map((a) => ({ ...a, now: progress(a, all), day: all.logros?.[a.id] ?? null })); };
/** Los diseños desbloqueados de un tipo, y de esos, los que todavía no han salido en una partida. */
export const loadPrizes = (kind) => { const all = read(), won = prizes(all, kind); return { won, fresh: won.filter((name) => !all.estrenos?.[`${kind}-${name}`]) }; };
export function markShown(list) {
  const all = read();
  write({ ...all, estrenos: { ...all.estrenos, ...Object.fromEntries(list.map(([kind, name]) => [`${kind}-${name}`, true])) } });
}
/** Viajes del día, por modo y fecha: queda el mejor. */
export const loadTrips = () => read().diario ?? {};
export function saveTrip(mode, day, trip) {
  const all = read(), old = all.diario?.[mode]?.[day];
  if (better(trip, old)) write({ ...all, diario: { ...all.diario, [mode]: { ...all.diario?.[mode], [day]: trip } } });
}
/** Anota con qué versión del juego se abrió. Devuelve si es otra que la vez anterior: el juego se acaba de actualizar. */
const OPENED = 'cambiavia.version';
export function isUpdated(version) {
  try {
    const before = localStorage.getItem(OPENED);
    localStorage.setItem(OPENED, version);
    return before ? before !== version : hasPlayed(); // hasta la 2.9 no se anotaba
  } catch { return false; }
}
