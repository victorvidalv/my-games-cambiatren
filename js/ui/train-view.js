/**
 * El tren visto desde arriba: locomotora a vapor y dos vagones con carga, mirando hacia +x.
 * El color y el símbolo van en el techo de la cabina, que es la pieza más grande.
 */
import { s } from './dom.js';
import { PAINT, symbol } from './symbols.js';
import { trainPoint } from '../engine/game.js';

const SIZE = 1.12;
/** Ejes de cada pieza: casillas desde la punta del tren. La pieza se apoya en los dos, así dobla como un tren. */
const AXLES = [[0.3, 0.98], [1.57, 1.97], [2.33, 2.73]];
export const CHIMNEY = 0.32;
const IRON = '#2a343e', BRASS = '#f0c95a';
const box = (x, y, width, height, rx, fill, more) => s('rect', { x, y, width, height, rx, fill, ...more });
const dot = (cx, cy, r, fill, more) => s('circle', { cx, cy, r, fill, ...more });
const wheels = (xs, w) => xs.flatMap((x) => [-1, 1].map((k) => box(x - w / 2, k > 0 ? 0.23 : -0.33, w, 0.1, 0.03, IRON)));

function loco(color, lights) {
  const { fill, dark } = PAINT[color];
  const rods = s('g', { stroke: '#c9d2d9', 'stroke-width': 0.035, 'stroke-linecap': 'round' }, s('path', { d: 'M-.3-.29H.2M-.3.29H.2' }));
  const light = lights ? s('path', { d: 'M.5-.1 2-.62Q2.2 0 2 .62L.5.1z', fill: 'url(#faro)' }) : null;
  const el = s('g', {},
    light,
    s('path', { d: 'M-.62-.39H.4L.63-.14V.14L.4.39H-.62Q-.69.39-.69.32V-.32Q-.69-.39-.62-.39z', fill: '#fff' }),
    wheels([-0.42, -0.05, 0.24], 0.24), rods,
    s('path', { d: 'M.34-.27 .57-.11V.11L.34.27z', fill: IRON }), s('path', { d: 'M.4-.14H.52M.4 0H.55M.4.14H.52', stroke: '#8d9aa5', 'stroke-width': 0.03 }),
    box(-0.2, -0.21, 0.66, 0.42, 0.13, dark), box(-0.2, -0.19, 0.63, 0.34, 0.12, fill),
    box(0.03, -0.14, 0.36, 0.07, 0.035, '#fff', { opacity: 0.45 }),
    s('path', { d: 'M.2-.2V.2', stroke: BRASS, 'stroke-width': 0.035 }),
    dot(0.12, 0, 0.06, BRASS), dot(0.105, -0.015, 0.024, '#fff', { opacity: 0.8 }),
    dot(CHIMNEY, 0, 0.115, IRON), dot(CHIMNEY, 0, 0.075, '#0d1319'), dot(CHIMNEY, 0, 0.1, 'none', { stroke: BRASS, 'stroke-width': 0.025 }),
    dot(0.45, -0.13, 0.045, '#fff2b0'), dot(0.45, 0.13, 0.045, '#fff2b0'),
    box(-0.64, -0.34, 0.62, 0.68, 0.09, dark), box(-0.64, -0.34, 0.62, 0.63, 0.09, fill),
    s('path', { d: 'M.0-.25V-.07M.0 .05V.23', stroke: '#cfeaf5', 'stroke-width': 0.05 }));
  return { el, rods, light };
}
/** Carga del segundo vagón. Va en tonos del mismo color, para que todo el tren diga a dónde pertenece. */
const LIGHT = { fill: '#fff', opacity: 0.32 }, DARK = { fill: '#000', opacity: 0.2 };
const CARGO = [
  () => [[-0.23, -0.19], [0.015, -0.19], [-0.23, 0.01], [0.015, 0.01]].map(([x, y]) => s('rect', { x, y, width: 0.215, height: 0.175, rx: 0.03, ...LIGHT })),
  () => [-0.135, 0, 0.135].flatMap((y) => [s('rect', { x: -0.24, y: y - 0.055, width: 0.48, height: 0.11, rx: 0.05, ...LIGHT }), s('circle', { cx: 0.185, cy: y, r: 0.035, ...DARK })]),
  () => [[-0.12, -0.095], [0.12, -0.095], [-0.12, 0.095], [0.12, 0.095]].flatMap(([cx, cy]) => [s('circle', { cx, cy, r: 0.09, ...LIGHT }), s('circle', { cx, cy, r: 0.04, ...DARK })]),
];
function wagon(color, cargo) {
  const { fill, dark } = PAINT[color];
  return s('g', {},
    box(0.3, -0.035, 0.16, 0.07, 0.02, IRON),
    box(-0.37, -0.38, 0.74, 0.76, 0.1, '#fff'), wheels([-0.18, 0.18], 0.2),
    box(-0.33, -0.31, 0.66, 0.62, 0.08, dark), box(-0.33, -0.31, 0.66, 0.57, 0.08, fill),
    cargo === null ? null : [box(-0.27, -0.235, 0.54, 0.45, 0.05, dark, { opacity: 0.55 }), CARGO[cargo % CARGO.length]()]);
}
/** Luz de los faros, una sola vez por tablero. */
export const beam = () => s('defs', {}, s('linearGradient', { id: 'faro', gradientUnits: 'userSpaceOnUse', x1: 0.5, y1: 0, x2: 2.1, y2: 0 }, s('stop', { offset: 0, 'stop-color': '#fff0b08c' }), s('stop', { offset: 0.5, 'stop-color': '#fff0b033' }), s('stop', { offset: 0.92, 'stop-color': '#fff0b000' })));

const move = (el, x, y, angle, k) => el.setAttribute('transform', `translate(${x.toFixed(3)} ${y.toFixed(3)}) rotate(${angle.toFixed(1)}) scale(${(SIZE * k).toFixed(3)})`);
/** Tamaño de una pieza que entra a la estación: `d` es lo que le falta a su centro para llegar. */
const entering = (d) => Math.min(1, Math.max(0, 0.35 + d / 0.75));
/** Largo del tren en casillas: cuando recorrió esto dentro de la estación, ya no se ve. */
export const LENGTH = 3.1;

export function trainView(game, geo, train, lights) {
  const endOf = () => game.net.edges[train.route.at(-1)];
  const engine = loco(train.color, lights);
  // El símbolo va dos veces: en el techo de la cabina y en la lona del primer vagón.
  const marks = [s('g', {}, symbol(train.color, 0.245)), s('g', {}, symbol(train.color, 0.225))];
  const wagons = [wagon(train.color, null), wagon(train.color, train.id)];
  const el = s('g.train', {}, wagons, marks[1], engine.el, marks[0]);
  const pieces = [engine.el, ...wagons];
  return { el, /** Mueve el tren. Devuelve dónde quedó la chimenea y cuánto lleva andado. */
    draw() {
      let head;
      pieces.forEach((piece, i) => {
        const front = trainPoint(game, train, AXLES[i][0]), back = trainPoint(game, train, AXLES[i][1]);
        const a = geo.place(front), b = geo.place(back);
        const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, angle = Math.atan2(a.y - b.y, a.x - b.x);
        const edge = endOf(), left = edge.length - train.d + (AXLES[i][0] + AXLES[i][1]) / 2;
        const k = edge.to.type === 'station' ? entering(left) : 1;
        if (i) piece.style.display = back.inside || !k ? 'none' : '';
        else {
          head = { x: x + Math.cos(angle) * CHIMNEY * SIZE, y: y + Math.sin(angle) * CHIMNEY * SIZE, angle, inside: front.inside || k < 1 };
          if (engine.light) engine.light.style.opacity = edge.to.type === 'station' ? Math.min(1, Math.max(0, left - 1.6)) : 1;
        }
        if (i < 2) { // siempre derecho, aunque el tren doble
          const c = i ? 0 : -0.33 * SIZE * k;
          marks[i].setAttribute('transform', `translate(${(x + Math.cos(angle) * c).toFixed(3)} ${(y + Math.sin(angle) * c).toFixed(3)}) scale(${(SIZE * k).toFixed(3)})`);
          marks[i].style.display = piece.style.display;
        }
        move(piece, x, y, (angle * 180) / Math.PI, k);
      });
      const turn = game.time * game.def.speed * 5;
      engine.rods.setAttribute('transform', `translate(${(Math.cos(turn) * 0.06).toFixed(3)} 0)`);
      return head;
    } };
}
