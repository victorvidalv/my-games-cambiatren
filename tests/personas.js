/**
 * La dificultad de un modo, medida con personas de mentira (ver robot.js). Son las pruebas más largas: cada modo va en su archivo
 * (personas-normal, personas-dificil y personas-experto) para que corran a la vez.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, LIVES } from '../js/engine/game.js';
import { MAPS, marginOf } from '../js/engine/levels.js';
import { climb, costOf, margin, playAs, PEOPLE, FOR } from './robot.js';

const CLIMBS = 300, LETTERS = [0, 1, 2];
/** Parte de las subidas de esa persona que cumplen algo. */
export function climbs(who, mode) {
  const runs = Array.from({ length: CLIMBS }, (_, i) => climb(PEOPLE[who], mode, i + 500)), rate = (ok) => runs.filter(ok).length / CLIMBS;
  return { top: rate((r) => r.top), clean: rate((r) => r.top && r.lives === LIVES), usual: runs.map((r) => r.reached).sort((a, b) => a - b)[CLIMBS / 2] };
}
export const between = (x, a, b, what) => assert.ok(x >= a && x <= b, `${what}: ${x.toFixed(2)}`);

export function difficulty(mode) {
  const who = FOR[mode], m = MAPS.map((_, level) => LETTERS.map((version) => margin(level, mode, 60, 3000, undefined, version))), show = (list) => list.map((x) => x.toFixed(2)).join(', ');
  test(`${mode}: las tres versiones de cada nivel son igual de difíciles, y cuestan lo que se quería`, () => MAPS.forEach((_, level) => {
    const want = marginOf(level, mode), cost = costOf(level, mode), name = `${mode} ${level + 1}`;
    m[level].forEach((x) => between(x / want, 0.84, 1.16, `${name}: margen ${show(m[level])}, se quería ${want.toFixed(2)}`));
    const lost = LETTERS.map((version) => { const dealt = createGame({ level, mode, version, lives: 99 }); let n = 0; for (let seed = 1; seed <= 200; seed++) n += playAs(PEOPLE[who], { level, mode, seed, dealt, lives: 99 }).misses; return n / 200; });
    lost.forEach((x) => assert.ok(Math.abs(x - cost) < 0.12 + 0.4 * cost, `${name}: pierde ${show(lost)}, se quería ${cost.toFixed(2)}`));
  }));
  test(`${mode}: cada nivel es más difícil que el anterior, sin bajones ni saltos bruscos`, () => {
    // Dos niveles seguidos se parecen, y la medida varía un poco: se compara cada uno también con el de dos más atrás.
    const mean = m.map((list) => list.reduce((a, b) => a + b) / list.length);
    mean.forEach((x, i) => {
      if (i > 0) between(x / mean[i - 1], 0.8, 1.05, `${mode} ${i + 1}: de ${mean[i - 1].toFixed(2)} a ${x.toFixed(2)}`);
      if (i > 1) assert.ok(x < mean[i - 2], `${mode} ${i + 1}: ${x.toFixed(2)}, y dos antes ${mean[i - 2].toFixed(2)}`);
    });
  });
  /** Exige, y se logra: la primera subida de quien juega el modo pensado para él termina más o menos la mitad de las veces. */
  test(`${mode}: exige y se logra; no perder ni un corazón es el gran reto`, () => {
    const { top, clean } = climbs(who, mode);
    between(top, 0.35, 0.65, `${who} termina`); between(clean, 0, 0.08, `${who} sin perder un corazón`);
  });
}
