/**
 * El clima: sol, lluvia, tormenta, granizo, arcoíris, nubes que pasan, viento con hojas, pétalos, nieve, ventisca, niebla, viento de
 * arena, ceniza, estrellas fugaces y aurora. Cambia durante la partida y queda siempre por debajo de las vías:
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
  hail: () => [h('span.tint'), h('span.sheet.far'), h('span.sheet'), drops(18)],
  rainbow: () => [h('span.arc'), h('span.sheet')],
  clouds: () => [h('span.bank.far'), h('span.bank')],
  wind: () => [h('span.lines'), h('span.sheet.far'), h('span.sheet')],
  petals: () => [h('span.sheet.far'), h('span.sheet')],
  ash: () => [h('span.tint'), h('span.sheet.far'), h('span.sheet'), h('span.embers')],
  meteors: () => [h('span.stars'), ...[[12, 8, 0], [48, -4, 3.1], [70, 14, 5.4], [30, 30, 7.7], [84, 2, 9.6]].map(([x, y, w]) => h('i.meteor', { style: `left:${x}%;top:${y}%;--w:${w}s` }))],
  northern: () => [h('span.veil'), h('span.veil.two'), h('span.veil.three')],
  blizzard: () => [h('span.sheet.far'), h('span.sheet'), h('span.gust')],
};
const weather = (kind, dark) => kind && h(`div.weather.${kind}${dark ? '.dim' : ''}`, { 'aria-hidden': 'true' }, PARTS[kind]().flat());
/**
 * El clima de una partida. `land.skies` son los climas por los que pasa, en orden (`null` es cielo despejado); cada uno dura una parte igual.
 * Uno se va mientras llega el otro, y el que no se ve no gasta nada: queda sin dibujar.
 */
export function climate({ skies, dark }) {
  const layers = skies.map((kind) => weather(kind, dark)), el = h('div.sky', { 'aria-hidden': 'true' }, layers);
  let now = -1;
  const show = (i) => { now = i; layers.forEach((layer, k) => layer?.classList.toggle('on', k === i)); };
  show(0);
  let told = false;
  return { el,
    /** `k`: cuánto lleva la partida, de 0 a 1. Devuelve el clima nuevo cuando cambia, y si no, undefined. */
    at(k) {
      const i = Math.min(skies.length - 1, Math.floor(Math.max(0, k) * skies.length));
      if (i === now && told) return undefined;
      told = true;
      if (i !== now) show(i);
      return skies[i];
    } };
}
