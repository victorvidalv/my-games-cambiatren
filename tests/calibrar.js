/**
 * Elige el programa de cada nivel: la espera de los momentos tranquilos (`max`) y el número de programa (`plan`).
 * Solo sirven los justos: que siempre den el tiempo para decidir que promete el nivel (`calm`) y que salgan todos los colores.
 * De esos, gana el que cae más cerca de la curva de dificultad del modo (`marginOf`) y no tiene un momento que castigue de más:
 * la persona para la que está pensado el modo pierde lo que toca (`COST`, trenes en el nivel 1 y en el 15) y quien juega mejor, menos.
 * Las otras versiones de un nivel tienen que costar lo mismo que su A.
 * `npm run calibrar`, o un solo modo: `node tests/calibrar.js normal`. Con un nivel al final, solo ese: `... normal 8`;
 * y con la versión (B a E, ver versions.js), solo esa: `... normal 3 C`.
 */
import { MAPS, MODES, levelDef, marginOf, versionsOf } from '../js/engine/levels.js';
import { VERSIONS } from '../js/engine/versions.js';
import { decisions } from '../js/engine/fair.js';
import { createGame, finalColor } from '../js/engine/game.js';
import { margin, playAs, PEOPLE } from './robot.js';
const WIDE = [1.5, 1.7, 1.9, 2.1, 2.3, 2.5], PLANS = 400, TRY = 14; // WIDE: cuántas veces el mínimo es el máximo

const COST = { normal: ['casual', 0.06, 0.6, 'buena'], dificil: ['buena', 0.05, 0.7, 'experta'], experto: ['experta', 0.03, 0.8, null] };
const misses = (who, game, n = 300) => { let lost = 0; for (let seed = 1; seed <= n; seed++) lost += playAs(PEOPLE[who], { ...game, seed: seed + 9000 }).misses; return lost / n; };

function best(level, mode, version = 0) {
  const set = (max, plan = 1) => { if (version) VERSIONS[level][version - 1].programs[mode] = [max, plan]; else { MODES[mode].max[level] = max; MODES[mode].plan[level] = plan; } };
  const { calm, gap: [min] } = levelDef(level, mode, version), want = marginOf(level, mode), found = [];
  for (const wide of WIDE) {
    const max = Math.round(min * wide * 100) / 100;
    set(max);
    for (let plan = 1, n = 0; plan <= PLANS && n < TRY; plan++) {
      const g = createGame({ level, mode, plan, version });
      if (g.breath < calm || decisions(g).some((d) => d.by - d.from < 0.65) || new Set(g.queue.map(finalColor)).size < g.stationColors.length) continue;
      n++; found.push({ plan, max, off: Math.abs(margin(level, mode, 40, 1, plan, version) / want - 1) });
    }
  }
  const twin = version ? misses(COST[mode][0], { level, mode, dealt: createGame({ level, mode, lives: 99 }) }, 800) : 0;
  // Los mejores se miden de nuevo con muchas más partidas.
  for (const f of found.sort((a, b) => a.off - b.off).slice(0, 16)) {
    set(f.max); f.sale = margin(level, mode, 200, 500, f.plan, version);
    const [who, from, to, better] = COST[mode], k = level / (MAPS.length - 1), cost = version ? twin : from * (to / from) ** k, game = { level, mode, dealt: createGame({ level, mode, plan: f.plan, lives: 99, version }) };
    f.pierde = misses(who, game);
    const spike = better ? Math.max(0, misses(better, game) - cost * 0.35 - 0.04) : 0;
    f.off = Math.abs(f.sale / want - 1) + Math.abs(Math.log((f.pierde + 0.05) / (cost + 0.05))) * (version ? 0.4 : 0.2) + spike;
  }
  const [top] = found.filter((f) => f.sale).sort((a, b) => a.off - b.off);
  set(top.max, top.plan);
  return { mode, level: level + 1, version: 'ABCDE'[version], min, max: top.max, plan: top.plan, quiere: want, sale: top.sale, pierde: top.pierde };
}
for (const mode of Object.keys(MODES)) {
  if (process.argv[2] && process.argv[2] !== mode) continue;
  const only = Number(process.argv[3]), version = Math.max(0, 'ABCDE'.indexOf(process.argv[4] ?? 'A'));
  if (version >= versionsOf(only - 1 || 0).length) throw new Error('Ese nivel no tiene esa versión');
  MAPS.forEach((_, level) => { if (!only || only === level + 1) { const r = best(level, mode, version); if (only) console.log(JSON.stringify(r)); } });
  if (!only) console.log(`${mode}\n    max: [${MODES[mode].max.join(', ')}],\n    plan: [${MODES[mode].plan.join(', ')}]`);
}
