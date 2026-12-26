/** Mide la dificultad con personas de mentira (ver robot.js): `npm run dificultad`, o con un modo: `npm run dificultad -- experto`. Cada nivel es el promedio de sus tres versiones. */
import { MAPS, MODES, levelDef } from '../js/engine/levels.js';
import { createGame, LIVES } from '../js/engine/game.js';
import { playAs, climb, PEOPLE } from './robot.js';
const GAMES = 60, CLIMBS = 100;
const people = Object.entries(PEOPLE), cell = (x, n = 9) => String(x).padStart(n);
for (const [mode, { label }] of Object.entries(MODES)) {
  if (process.argv[2] && process.argv[2] !== mode) continue;
  console.log(`\n${label}: vidas que se pierden en promedio en cada nivel`);
  console.log('nivel            trenes  veloc.  dura ', people.map(([p]) => cell(p)).join(''));
  MAPS.forEach((_, level) => {
    let time = 0;
    const dealt = [0, 1, 2].map((version) => createGame({ level, mode, version, lives: 99 }));
    const lost = people.map(([, who]) => {
      let n = 0;
      for (let seed = 1; seed <= GAMES; seed++) { const version = seed % 3, r = playAs(who, { level, mode, version, seed, lives: 99, dealt: dealt[version] }); n += r.misses; time = r.time; }
      return cell((n / GAMES).toFixed(2));
    });
    const def = levelDef(level, mode);
    console.log(`${level + 1} ${def.name}`.padEnd(17), cell(def.trains, 5), cell(def.speed.toFixed(2), 7), cell(`${Math.round(time)}s`, 6), lost.join(''));
  });
  for (const [name, who] of people) for (const signal of [false, true]) {
    const all = Array.from({ length: CLIMBS }, (_, i) => climb(who, mode, i + 1, signal)), reach = all.map((r) => r.reached).sort((a, b) => a - b);
    const pct = (f) => `${Math.round((all.filter(f).length / CLIMBS) * 100)}%`;
    console.log(`  ${name.padEnd(8)} ${signal ? 'con' : 'sin'} semáforo: suele caer en el nivel ${reach[CLIMBS / 2]}; llega al 15: ${pct((r) => r.reached === 15)}; termina la torre: ${pct((r) => r.top)}; sin perder un corazón: ${pct((r) => r.top && r.lives === LIVES)}`);
  }
}
