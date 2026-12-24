/** Avance guardado: por modo, mejor puntaje y estrellas de cada nivel. */
const KEY = 'cambiavia.avance';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
export const loadProgress = (mode) => read()[mode] ?? {};
export const loadMode = () => read().elegido ?? 'medio';
const write = (all) => { try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* modo privado */ } };
export const saveMode = (mode) => write({ ...read(), elegido: mode });
export function saveResult(mode, level, { stars, score }) {
  const all = read();
  const levels = (all[mode] ??= {});
  const old = levels[level] ?? { stars: 0, score: 0 };
  levels[level] = { stars: Math.max(old.stars, stars), score: Math.max(old.score, score) };
  write(all);
  return score > old.score && old.score > 0;
}
