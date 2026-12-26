/**
 * Elige el programa de cada tablero: la espera de los momentos tranquilos (`max`) y el número de programa (`plan`).
 * Solo sirven los justos: que siempre den el tiempo para decidir que promete el nivel (`calm`), que salgan todos los colores y, desde el
 * nivel 4, que nunca pasen más de IDLE segundos sin nada que tocar y que las mecánicas se usen de verdad (`used`).
 * De esos gana el que cae más cerca de las dos curvas del modo: el margen (`marginOf`) y los trenes que pierde la persona para la que está
 * pensado (`costOf`). Las tres versiones de un nivel apuntan a lo mismo, así cuestan igual.
 * `npm run calibrar -- dificil` calcula un modo; con un nivel y una versión, solo esos: `npm run calibrar -- dificil 8 C`.
 * Escribe una línea por tablero, con el `program` que hay que copiar.
 */
import { MODES, levelDef, marginOf, versionsOf } from '../js/engine/levels.js';
import { decisions } from '../js/engine/fair.js';
import { createGame, finalColor } from '../js/engine/game.js';
import { margin, playAs, costOf, idle, PEOPLE, FOR, IDLE } from './robot.js';
const WIDE = [1.45, 1.7, 1.95, 2.2, 2.45, 2.65], PLANS = 500, TRY = 5, GOOD = 0.1; // WIDE: cuántas veces el mínimo es el máximo

/** Las mecánicas del tablero tienen que verse varias veces, no solo estar. */
const used = ({ queue, def }) => (!def.rescue || queue.filter((t) => t.rescue).length >= 4) && (!def.second || queue.filter((t) => t.paints.some((p) => p.edge === def.second.edge)).length >= 4);

function best(level, mode, version) {
  const board = versionsOf(level, mode)[version], { calm, gap: [min] } = levelDef(level, mode, version), want = marginOf(level, mode), cost = costOf(level, mode), found = [];
  const measure = (f, games, from) => {
    board.program = [f.max, f.plan];
    const dealt = createGame({ level, mode, version, lives: 99 });
    f.sale = margin(level, mode, games, from, f.plan, version); f.pierde = 0;
    for (let seed = 1; seed <= games * 3; seed++) f.pierde += playAs(PEOPLE[FOR[mode]], { level, mode, dealt, lives: 99, seed: seed + from }).misses / (games * 3);
    f.off = Math.abs(Math.log(f.sale / want)) + 0.35 * Math.abs(Math.log((f.pierde + 0.12) / (cost + 0.12)));
  };
  const search = (tries, from) => WIDE.forEach((wide) => {
    const max = Math.round(min * wide * 100) / 100;
    board.program = [max, 1];
    for (let plan = from, n = 0; plan <= from + PLANS && n < tries; plan++) {
      const g = createGame({ level, mode, plan, version }), taps = decisions(g);
      if (g.breath < calm || taps.some((d) => d.by - d.from < 0.65) || new Set(g.queue.map(finalColor)).size < g.stationColors.filter(Boolean).length) continue;
      if ((level >= 3 && idle(taps) > IDLE) || !used(g)) continue;
      n++; const f = { max, plan }; found.push(f); measure(f, 12, 1);
    }
  });
  // Los mejores se miden de nuevo con muchas más partidas. Si ninguno queda cerca, se busca más.
  let top = [];
  for (const [tries, from] of [[TRY, 1], [TRY * 2, 1000], [TRY * 3, 2000]]) {
    search(tries, from);
    top = found.filter((f) => !f.sure).sort((a, b) => a.off - b.off).slice(0, 6).concat(top);
    for (const f of top) if (!f.sure) { f.sure = true; measure(f, 90, 5000); }
    if (top.some((f) => f.off < GOOD)) break;
  }
  if (!top.length) return { mode, level: level + 1, version: 'ABC'[version], error: 'ningún programa sirve' };
  const { max, plan, sale, pierde } = top.sort((a, b) => a.off - b.off)[0];
  return { mode, level: level + 1, version: 'ABC'[version], program: [max, plan], quiere: +want.toFixed(2), sale: +sale.toFixed(2), cuesta: +cost.toFixed(2), pierde: +pierde.toFixed(2), justos: found.length };
}
const [, , mode, only, letter] = process.argv;
if (!MODES[mode]) throw new Error(`Falta el modo: ${Object.keys(MODES).join(', ')}`);
for (let level = 0; level < 15; level++) for (let version = 0; version < 3; version++) {
  if ((only && level + 1 !== Number(only)) || (letter && 'ABC'[version] !== letter)) continue;
  console.log(JSON.stringify(best(level, mode, version)));
}
