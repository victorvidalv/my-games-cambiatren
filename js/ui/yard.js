/** Las novedades de la torre: el taller de pintura, el semáforo, las estaciones conectadas y los desvíos unidos (los rescates están en rescue.js). Mismo papel recortado que estaciones y túneles. */
import { s, calm } from './dom.js';
import { PAINT } from './paint.js';
import { cast } from './light.js';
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
  const sign = s('g.shop-sign', { transform: 'translate(0 0)' }, s('circle.shop-disc', { r: 0.47 }), s('circle', { r: 0.43, fill: 'url(#brillo)' }), drop, s('path.shop-lost', { d: 'M-.2-.2.2.2M.2-.2-.2.2' }));
  const body = s('g.shop-body', {}, s('g', { transform: 'scale(.74)' },
    cast(0, 0.74, 1.05, 0.26), p('M-.8.76V-.42Q-.92-.4-.9-.54L-.06-.97Q0-1 .06-.97L.9-.54Q.92-.4.8-.42V.76z', '#fff', { stroke: '#fff', 'stroke-width': 0.04, 'stroke-linejoin': 'round' }),
    p('M-.7.68V-.46L0-.82.7-.46V.68z', '#ece3d4'), p('M.45-.58.7-.46V.68H.45z', '#d2c4ae'), [-0.52, -0.34, 0.34, 0.52].map((x) => p(`M${x}-.5V.6`, 'none', { stroke: '#cdbea7', 'stroke-width': 0.022 })),
    p('M-.7-.4 0-.76.7-.4V-.26L0-.62-.7-.26z', '#5b4a3e', { opacity: 0.35 }), p('M-.7.56H.7V.68H-.7z', '#a8937a'), p('M-.7.56H.7V.585H-.7z', '#c9b69d'),
    p('M-.85-.5 0-.93.85-.5V-.4L0-.8-.85-.4z', '#7b6a5d'), p('M-.85-.5 0-.93.85-.5V-.47L0-.9-.85-.47z', '#a89585'), s('circle', { cx: 0.03, cy: 0.05, r: 0.54, fill: 'url(#sombra-disco)' }), sign));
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
  const face = s('g.signal-face', {}, s('circle.signal-disc', { r: 0.6 }), ring, s('path.switch-glint', { d: 'M-.5-.33A.6.6 0 0 1-.08-.594' }),
    s('g.lamps', {}, s('rect', { x: -0.215, y: -0.415, width: 0.43, height: 0.83, rx: 0.205, fill: '#0e1d2c' }), s('rect', { x: -0.2, y: -0.4, width: 0.4, height: 0.8, rx: 0.19, fill: INK }), s('path', { d: 'M-.165-.2A.165.165 0 0 1-.05-.36', fill: 'none', stroke: '#55708a', 'stroke-width': 0.02, 'stroke-linecap': 'round' }),
      s('circle.light.red', { cy: -0.19, r: 0.135 }), s('circle.light.green', { cy: 0.19, r: 0.135 }), [-0.19, 0.19].map((cy) => s('circle', { cy, r: 0.135, fill: 'url(#brillo)' }))), left);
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
  p('M-.07-.3H.07V-.12H-.07zM-.07.06H.07V.24H-.07z', '#fff'), p('M.02-.56H.07V.44H.02z', '#0d2133', { opacity: 0.2 })));

/**
 * Estaciones conectadas: un andén morado las une por debajo y, entre las dos vías, un disco con dos flechas que apuntan a
 * una y a otra. El morado no es color de ningún tren. `a` y `b` son los centros de las estaciones y `from`, el del desvío.
 */
export function link(a, b, from, turns = false) {
  const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, away = Math.hypot(from.x - mid.x, from.y - mid.y);
  const at = { x: mid.x + ((from.x - mid.x) / away) * 0.82, y: mid.y + ((from.y - mid.y) / away) * 0.82 }, flat = Math.abs(a.x - b.x) > 0.1;
  const box = { x: Math.min(a.x, b.x) - 0.93, y: Math.min(a.y, b.y) - 0.95, width: Math.abs(a.x - b.x) + 1.86, height: Math.abs(a.y - b.y) + 1.86, rx: 0.34 };
  const arrows = s('g.link-arrows', {}, s('g', { transform: flat ? 'rotate(90)' : '' }, p('M-.16.24V-.2M.16-.24V.2', 'none', { class: 'link-line' }), p('M-.16-.36-.32-.12H0zM.16.36 0 .12H.32z', '#fff')));
  const disc = s('g.link-disc', {}, s('circle', { r: 0.47 }), s('circle.link-shine', { r: 0.44, fill: 'url(#brillo)' }), arrows);
  const plate = s('g.link-plate', { 'aria-hidden': 'true' }, [0.05, 0.1, 0.15].map((k) => s('rect.link-shadow', { ...box, transform: `translate(${k * 0.6} ${k})` })), s('path.link-stem', { d: `M${at.x} ${at.y}L${mid.x} ${mid.y}` }), s('rect.link-edge', box), s('rect.link-floor', box), s('rect.link-lines', { ...box, x: box.x + 0.14, y: box.y + 0.14, width: box.width - 0.28, height: box.height - 0.28, rx: 0.2 }));
  return { plate, badge: s('g.link', { role: 'img', 'aria-label': turns ? 'Estaciones que se turnan: una abierta y la otra cerrada' : 'Estaciones conectadas: cambian de color entre ellas', transform: `translate(${at.x} ${at.y})` }, disc),
    /** Va a entrar un tren: el disco late, porque el cambio viene. */
    soon: (on) => disc.classList.toggle('soon', on),
    spin: () => { if (!calm()) arrows.animate([{ transform: 'rotate(-180deg) scale(1.25)' }, { transform: 'rotate(0) scale(1)' }], { duration: 460, delay: 120, easing: 'cubic-bezier(.3, 0, .2, 1)', fill: 'backwards' }); } };
}

/**
 * Desvíos unidos: una barra turquesa que va de un desvío al otro, con un eslabón en el camino, y los dos discos con el mismo borde.
 * `busy`: lo que no conviene tapar, cada cosa con su lugar y lo que molesta (`k`). La barra se curva hacia donde menos estorba.
 * La disposición es la de siempre para el mismo tablero.
 */
export function coupling(a, b, busy) {
  const far = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / far, ny = (b.x - a.x) / far;
  const at = (bow, k) => { const m = 1 - k, cx = (a.x + b.x) / 2 + nx * bow * 2, cy = (a.y + b.y) / 2 + ny * bow * 2; return { x: m * m * a.x + 2 * m * k * cx + k * k * b.x, y: m * m * a.y + 2 * m * k * cy + k * k * b.y }; };
  const harm = (q, room) => busy.reduce((sum, o) => sum + o.k * Math.max(0, room - Math.hypot(o.x - q.x, o.y - q.y)), 0);
  const cost = (bow) => { let sum = Math.abs(bow) * 0.9; for (let i = 3; i <= 17; i++) { const q = at(bow, i / 20); sum += harm(q, 0.95) + (q.x < -0.3 || q.y < -0.3 ? 2 : 0); } return sum; };
  const bow = [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6].map((n) => ({ n, c: cost(n) })).sort((p1, p2) => p1.c - p2.c)[0].n;
  const mid = [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7].map((k) => ({ q: at(bow, k), c: harm(at(bow, k), 1.15) + Math.abs(k - 0.5) })).sort((p1, p2) => p1.c - p2.c)[0].q;
  const c = at(bow, 0.5), ctrl = { x: 2 * c.x - (a.x + b.x) / 2, y: 2 * c.y - (a.y + b.y) / 2 }, d = `M${a.x} ${a.y}Q${ctrl.x.toFixed(3)} ${ctrl.y.toFixed(3)} ${b.x} ${b.y}`;
  const flow = s('path.couple-flow', { d }), turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  const chain = s('g.couple-chain', {}, s('circle', { r: 0.31 }), s('g', { transform: `rotate(${turn.toFixed(0)})` }, s('rect', { x: -0.215, y: -0.085, width: 0.25, height: 0.17, rx: 0.085 }), s('rect', { x: -0.035, y: -0.085, width: 0.25, height: 0.17, rx: 0.085 })));
  return { el: s('g.couple', { role: 'img', 'aria-label': 'Dos desvíos unidos: se mueven juntos' }, s('path.couple-shadow', { d }), s('path.couple-edge', { d }), s('path.couple-rod', { d }), s('path.couple-shine', { d }), flow, s('g', { transform: `translate(${mid.x.toFixed(3)} ${mid.y.toFixed(3)})` }, chain)),
    /** El movimiento pasa de un desvío al otro. */
    pull() {
      if (calm()) return;
      flow.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340, easing: 'ease-out' });
      chain.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)', offset: 0.35 }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
    } };
}
