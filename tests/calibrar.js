/**
 * Busca, para cada nivel, la espera máxima entre trenes (`max`) con la que su dificultad cae justo en la curva del modo (`marginOf`).
 * Nunca baja de lo justo: al menos una de cada ocho partidas al azar tiene que dar el tiempo para decidir que promete (`calm`).
 * `npm run calibrar`, o un solo modo: `node tests/calibrar.js normal`. Con un nivel al final, solo ese: `... normal 8`.
 */
import { MAPS, MODES, levelDef, marginOf } from '../js/engine/levels.js';
import { createGame } from '../js/engine/game.js';
import { margin } from './robot.js';
const GAMES = 150, WIDE = [1.45, 2.5]; // WIDE: cuántas veces el mínimo puede ser el máximo, para que siempre varíe y nunca se haga largo
for (const [mode, { max }] of Object.entries(MODES)) {
  if (process.argv[2] && process.argv[2] !== mode) continue;
  const out = [];
  MAPS.forEach((_, level) => {
    if (process.argv[3] && Number(process.argv[3]) !== level + 1) return;
    const { calm, gap: [min] } = levelDef(level, mode), want = marginOf(level, mode);
    const fair = () => { let n = 0; for (let seed = 1; seed <= GAMES; seed++) n += createGame({ level, mode, seed, tries: 1 }).breath >= calm; return n >= GAMES / 8; };
    let lo = min * WIDE[0], hi = min * WIDE[1];
    for (max[level] = lo; lo < hi && !fair(); max[level] = lo) lo += 0.05;
    for (let i = 0; i < 6; i++) { max[level] = (lo + hi) / 2; if (margin(level, mode, 500) < want) lo = max[level]; else hi = max[level]; }
    max[level] = Math.round(((lo + hi) / 2) * 100) / 100;
    out.push(max[level]);
    if (process.argv[3]) console.log(JSON.stringify({ mode, level: level + 1, min, max: max[level], quiere: want, sale: margin(level, mode, 500, 1000) }));
  });
  if (!process.argv[3]) console.log(`${mode}: [${out.join(', ')}]`);
}
