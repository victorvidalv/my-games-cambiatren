/** Récords guardados: por modo y nivel, cuántos trenes se llevaron bien, si se pasó y con cuántos corazones perdidos (la mejor vez). */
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
export const loadMode = () => read().elegido ?? 'normal';
export const saveMode = (mode) => write({ ...read(), elegido: mode });
/** Mejor subida completa de un modo: cuántos corazones se perdieron. `null` si todavía no se termina con cuenta de corazones. */
export const loadClimb = (mode) => read().cima?.[mode] ?? null;
/** Guarda una subida completa. Devuelve la mejor de antes (o null). */
export function saveClimb(mode, lost) {
  const all = read(), before = all.cima?.[mode] ?? null;
  if (before === null || lost < before) write({ ...all, cima: { ...all.cima, [mode]: lost } });
  return before;
}
/**
 * Lo último que salió en cada nivel de cada modo (ver pickVersion). `what`: 'versiones' o 'climas'. Los de Normal se guardan sin el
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
