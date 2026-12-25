/** Las vidas de la subida: un corazón por vida. Los perdidos quedan partidos y vacíos. Mientras no se pierde ninguno, llevan borde dorado. */
import { h, s, calm } from './dom.js';
import { LIVES } from '../engine/game.js';

const LEFT = 'M16 28C6 21 3 16 3 11A7 7 0 0 1 16 8L13 13 18 17 14 21z', RIGHT = 'M16 28C26 21 29 16 29 11A7 7 0 0 0 16 8L13 13 18 17 14 21z';
const heart = () => s('svg.heart', { viewBox: '0 0 32 32', 'aria-hidden': 'true' },
  s('path.heart-back', { d: 'M16 28C6 21 3 16 3 11A7 7 0 0 1 16 8 7 7 0 0 1 29 11C29 16 26 21 16 28z' }),
  s('g.heart-full', {}, s('path.heart-whole', { d: 'M16 28C6 21 3 16 3 11A7 7 0 0 1 16 8 7 7 0 0 1 29 11C29 16 26 21 16 28z' }), s('path.heart-l', { d: LEFT }), s('path.heart-r', { d: RIGHT }), s('path.heart-shine', { d: 'M7.5 11.500a3 3 0 0 1 2.500-3' })),
  s('path.heart-crack', { d: 'M16 9.500 13 13 18 17 14 21 16 26' }));

export function hearts(lives) {
  const all = Array.from({ length: LIVES }, heart), el = h('div.hearts', { role: 'img' }, all);
  const set = (n, animate) => {
    el.setAttribute('aria-label', n === 1 ? 'Queda 1 vida' : `Quedan ${n} vidas`);
    el.classList.toggle('last', n === 1); el.classList.toggle('clean', n === LIVES);
    all.forEach((x, i) => {
      if (animate && i === n && !calm()) x.classList.add('breaking');
      x.classList.toggle('lost', i >= n);
    });
  };
  set(lives);
  return { el, set };
}
const plural = (lost) => (lost === 1 ? '1 corazón' : `${lost} corazones`);
export const lostText = (lost) => (lost ? `Perdiste ${plural(lost)}` : 'Sin perder un corazón');
/** Marca de un nivel superado en la torre: corazón dorado si salió limpio; si no, un corazón roto por cada uno perdido. */
export const levelHearts = (lost) => h('span', { class: `floor-hearts${lost ? '' : ' gold'}`, role: 'img', 'aria-label': `Superado: ${lostText(lost).toLowerCase()}` },
  Array.from({ length: lost || 1 }, () => s('svg', { viewBox: '0 0 32 32' }, s('path', { d: 'M16 28C6 21 3 16 3 11A7 7 0 0 1 16 8 7 7 0 0 1 29 11C29 16 26 21 16 28z' }), lost > 0 && s('path.floor-crack', { d: 'M16 8 12 13 19 17 13 21 16 28' }))));
/** Resumen chico de una subida terminada, para el inicio: los corazones que quedaron. Dorados si no se perdió ninguno. */
export const climbHearts = (lost) => h('span', { class: `mini-hearts${lost ? '' : ' gold'}`, role: 'img', 'aria-label': `Mejor subida: ${lostText(lost).toLowerCase()}` },
  Array.from({ length: LIVES }, (_, i) => s('svg', { viewBox: '0 0 32 32', class: i < LIVES - lost ? '' : 'gone' }, s('path', { d: 'M16 28C6 21 3 16 3 11A7 7 0 0 1 16 8 7 7 0 0 1 29 11C29 16 26 21 16 28z' }))));
