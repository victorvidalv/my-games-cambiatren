/** Las novedades de la torre: el taller de pintura, el semáforo y las estaciones conectadas. Mismo papel recortado que estaciones y túneles. */
import { s, calm } from './dom.js';
import { PAINT } from './paint.js';
import { LOST } from '../engine/game.js';
const p = (d, fill, more) => s('path', { d, fill, ...more });
const INK = '#1d3146';

/** Medio largo del taller, en casillas sobre la vía: lo que tapa mientras el tren cambia de color. */
export const SHED = 0.5;

/**
 * Taller: un galpón a caballo de la vía. El letrero redondo es lo más grande: siempre muestra el color con que
 * va a salir el tren que está llegando o cruzando, se pinte o no, porque el galpón lo tapa. Sin trenes queda gris.
 */
export function paintShop() {
  const drop = s('path.shop-drop', { d: 'M0-.29C.13-.11.2-.01.2.08A.2.2 0 0 1-.2.08C-.2-.01-.13-.11 0-.29z' });
  const sign = s('g.shop-sign', { transform: 'translate(0 0)' }, s('circle.shop-disc', { r: 0.47 }), drop, s('path.shop-lost', { d: 'M-.2-.2.2.2M.2-.2-.2.2' }));
  const body = s('g.shop-body', {}, s('g', { transform: 'scale(.74)' },
    p('M-.76.76V-.5Q-.76-.6-.68-.64L-.06-.94Q0-.97.06-.94L.68-.64Q.76-.6.76-.5V.76z', '#fff'),
    p('M-.68.68V-.46L0-.8.68-.46V.68z', '#e9dfcf'), p('M-.68-.46 0-.8.68-.46V-.3L0-.62-.68-.3z', '#7b6a5d'),
    [-0.5, 0.5].map((x) => p(`M${x}-.32V.68`, 'none', { stroke: '#d6c8b3', 'stroke-width': 0.04 })),
    p('M-.68.56H.68V.68H-.68z', '#b9a58d'), sign));
  let now;
  return { el: s('g.shop', { role: 'img', 'aria-label': 'Taller de pintura' }, body), body, sign,
    /** Muestra el color con que va a salir el tren, o nada. */
    show(color) {
      if (color === now) return;
      const first = now === undefined;
      now = color;
      sign.classList.toggle('on', !!color && color !== LOST); sign.classList.toggle('lost', color === LOST);
      sign.style.setProperty('--paint', PAINT[color]?.fill ?? '');
      if (color && !first && !calm()) sign.animate([{ transform: 'scale(.7)' }, { transform: 'scale(1.18)', offset: 0.5 }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
    } };
}

/**
 * Semáforo: disco blanco con borde oscuro, como los desvíos, porque también se toca. En rojo, el anillo muestra cuánto falta
 * para el verde; gastado, el número dice cuántos trenes faltan para recuperarlo. La barrera cruza la vía mientras no salen trenes.
 */
export function signalPost() {
  const ring = s('circle.signal-ring', { r: 60, pathLength: 100, transform: 'rotate(-90) scale(.01)' }) /* en centésimas: con radios chicos el navegador mide mal el largo */;
  const left = s('text.signal-left', { x: 0, y: 21, transform: 'scale(.01)' }, '');
  const face = s('g.signal-face', {}, s('circle.signal-disc', { r: 0.6 }), ring,
    s('g.lamps', {}, s('rect', { x: -0.2, y: -0.4, width: 0.4, height: 0.8, rx: 0.19, fill: INK }),
      s('circle.light.red', { cy: -0.19, r: 0.135 }), s('circle.light.green', { cy: 0.19, r: 0.135 })), left);
  const el = s('g.signal.ready', { role: 'button', tabindex: 0, 'aria-label': 'Semáforo, listo' }, face);
  const NAMES = { ready: 'listo', stop: 'en rojo', wait: 'gastado' };
  let now = 'ready';
  const pop = (frames, duration) => { if (!calm()) face.animate(frames, { duration, easing: 'ease-out' }); };
  return { el, body: face,
    /** `state`: ready, stop o wait. `k`: cuánto anillo se ve, de 0 a 1. `missing`: trenes que faltan para recuperarlo. */
    show(state, k, missing = 0) {
      if (state === 'wait' && left.textContent !== String(missing)) {
        left.textContent = missing;
        pop([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], 180);
      }
      ring.style.strokeDashoffset = (100 - 100 * k).toFixed(1);
      if (state === now) return;
      el.classList.replace(now, state);
      el.setAttribute('aria-label', `Semáforo, ${NAMES[state]}`);
      if (state === 'ready') pop([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], 300);
      now = state;
    },
    press: () => pop([{ transform: 'scale(1)' }, { transform: 'scale(.86)', offset: 0.3 }, { transform: 'scale(1.1)', offset: 0.7 }, { transform: 'scale(1)' }], 220),
    refuse: () => pop([0, -0.07, 0.07, -0.04, 0].map((x) => ({ transform: `translateX(${x}px)` })), 240) };
}

/** Barrera sobre la vía. Se dibuja para una vía que va hacia la derecha; el tablero la gira en vertical. */
export const barrier = () => s('g.barrier', { 'aria-hidden': 'true' }, s('g.barrier-arm', {},
  p('M-.09-.56H.09V.46H-.09z', '#fff', { stroke: '#fff', 'stroke-width': 0.08, 'stroke-linejoin': 'round' }), p('M-.07-.56H.07V.44H-.07z', '#d8232a'),
  p('M-.07-.3H.07V-.12H-.07zM-.07.06H.07V.24H-.07z', '#fff')));

/**
 * Estaciones conectadas: un andén morado las une por debajo y, entre las dos vías, un disco con dos flechas que apuntan a
 * una y a otra. El morado no es color de ningún tren. `a` y `b` son los centros de las estaciones y `from`, el del desvío.
 */
export function link(a, b, from) {
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, away = Math.hypot(from.x - mid.x, from.y - mid.y);
  const at = { x: mid.x + ((from.x - mid.x) / away) * 0.82, y: mid.y + ((from.y - mid.y) / away) * 0.82 }, flat = Math.abs(a.x - b.x) > 0.1;
  const box = { x: Math.min(a.x, b.x) - 0.93, y: Math.min(a.y, b.y) - 0.95, width: Math.abs(a.x - b.x) + 1.86, height: Math.abs(a.y - b.y) + 1.86, rx: 0.34 };
  const arrows = s('g.link-arrows', {}, s('g', { transform: flat ? 'rotate(90)' : '' }, p('M-.16.24V-.2M.16-.24V.2', 'none', { class: 'link-line' }), p('M-.16-.36-.32-.12H0zM.16.36 0 .12H.32z', '#fff')));
  const disc = s('g.link-disc', {}, s('circle', { r: 0.47 }), arrows);
  const plate = s('g.link-plate', { 'aria-hidden': 'true' }, s('path.link-stem', { d: `M${at.x} ${at.y}L${mid.x} ${mid.y}` }), s('rect.link-edge', box), s('rect.link-floor', box));
  return { plate, badge: s('g.link', { role: 'img', 'aria-label': 'Estaciones conectadas: cambian de color entre ellas', transform: `translate(${at.x} ${at.y})` }, disc),
    /** Va a entrar un tren: el disco late, porque el cambio viene. */
    soon: (on) => disc.classList.toggle('soon', on),
    spin: () => { if (!calm()) arrows.animate([{ transform: 'rotate(-180deg) scale(1.25)' }, { transform: 'rotate(0) scale(1)' }], { duration: 460, delay: 120, easing: 'cubic-bezier(.3, 0, .2, 1)', fill: 'backwards' }); } };
}
