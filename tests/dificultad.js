/** Mide si los niveles suben de verdad: `npm run dificultad`. */
import { MAPS, MODES, levelDef } from '../js/engine/levels.js';
import { play } from './robot.js';
const SEEDS = 40;
const RESTS = [0.3, 0.4, 0.5, 0.6, 0.8, 1, 1.2, 1.5, 2];
for (const [mode, { label }] of Object.entries(MODES)) {
  console.log(`\n${label}: partidas ganadas (%) según los segundos que tarda el jugador en cada toque`);
  console.log('nivel          estac. trenes  juntos  dura  toques/s |', RESTS.map((r) => `${r}s`.padStart(5)).join(''));
  MAPS.forEach((l, level) => {
    const base = play({ level, mode, seed: 1 });
    const wins = RESTS.map((rest) => {
      let n = 0;
      for (let seed = 1; seed <= SEEDS; seed++) n += play({ level, mode, seed, rest, look: 3, dt: 1 / 30 }).passed;
      return `${Math.round((n / SEEDS) * 100)}`.padStart(5);
    });
    console.log(`${level + 1} ${l.name}`.padEnd(15), String(l.map.join('').split('o').length - 1).padStart(4), String(levelDef(level, mode).trains).padStart(6), String(base.most).padStart(7),
      `${Math.round(base.time)}s`.padStart(6), (base.taps / base.time).toFixed(2).padStart(8), ' |', wins.join(''));
  });
}
