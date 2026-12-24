/**
 * El clima de algunos niveles: sol, lluvia, tormenta, nieve, niebla y viento de arena. Va y viene, y queda siempre por debajo de las vías:
 * los trenes y sus colores no se tiñen. Son dos o tres láminas que solo se trasladan (css/weather.css).
 */
import { h } from './dom.js';
import { createRng } from '../engine/rng.js';
const drops = (n) => { const rng = createRng(n); return Array.from({ length: n }, () => h('i.splash', { style: `left:${(rng() * 100).toFixed(1)}%;top:${(12 + rng() * 86).toFixed(1)}%;--w:${(-rng() * 1.6).toFixed(2)}s` })); };
const PARTS = {
  sun: () => [h('span.sun-rays'), h('span.sun-glow')],
  rain: () => [h('span.tint'), h('span.sheet.far'), h('span.sheet'), drops(14)],
  storm: () => [h('span.tint'), h('span.sheet.far'), h('span.sheet'), drops(14), h('span.flash')],
  snowfall: () => [h('span.sheet.far'), h('span.sheet')],
  fog: () => [h('span.bank.far'), h('span.bank')],
  sand: () => [h('span.bank.far'), h('span.bank'), h('span.grit')],
  blizzard: () => [h('span.sheet.far'), h('span.sheet'), h('span.gust')],
};
export const weather = (kind, dark) => kind && h(`div.weather.${kind}${dark ? '.dim' : ''}`, { 'aria-hidden': 'true' }, PARTS[kind]().flat());
