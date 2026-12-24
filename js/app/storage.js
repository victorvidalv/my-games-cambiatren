/** Récords guardados: por modo y nivel, cuántos trenes se llevaron bien y si se pasó. */
const KEY = 'cambiavia.torre';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
const write = (all) => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* modo privado */ } };
export const loadRecords = (mode) => read()[mode] ?? {};
export const loadMode = () => read().elegido ?? 'medio';
export const saveMode = (mode) => write({ ...read(), elegido: mode });
/** Guarda el resultado de un nivel. Devuelve si mejoró un récord anterior. */
export function saveResult(mode, level, { hits, passed }) {
  const all = read(), levels = (all[mode] ??= {}), old = levels[level];
  levels[level] = { trains: Math.max(old?.trains ?? 0, hits), passed: !!old?.passed || passed };
  write(all);
  return hits > (old?.trains ?? 0) || (passed && !old?.passed);
}
