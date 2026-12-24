/**
 * Busca, para cada nivel, la menor separación entre trenes con la que salen partidas justas sin problema:
 * que una de cada tres al azar ya dé el tiempo para decidir que promete el modo (`calm`).
 * `npm run calibrar`, o un solo modo: `node tests/calibrar.js normal`.
 */
import { MAPS, MODES, levelDef } from '../js/engine/levels.js';
import { createGame } from '../js/engine/game.js';
const GAMES = 150, SPACE = 2; // SPACE: casillas mínimas entre dos trenes, para que no se monten
for (const [mode, { gap: gaps }] of Object.entries(MODES)) {
  if (process.argv[2] && process.argv[2] !== mode) continue;
  const out = [];
  MAPS.forEach((_, level) => {
    gaps[level] = 1;
    const { rhythm, speed, calm, space } = levelDef(level, mode);
    const fair = (gap) => {
      gaps[level] = gap;
      let n = 0;
      for (let seed = 1; seed <= GAMES; seed++) n += createGame({ level, mode, seed, tries: 1 }).breath >= calm;
      return n / GAMES;
    };
    let gap = Math.max(space, SPACE / speed / Math.min(...rhythm));
    while (gap < 5 && fair(gap) < 1 / 3) gap += 0.05;
    gaps[level] = Math.ceil(gap * 100) / 100;
    out.push(gaps[level]);
  });
  console.log(`${mode}: [${out.join(', ')}]`);
}
