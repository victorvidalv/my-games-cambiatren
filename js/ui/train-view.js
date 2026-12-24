/** El tren visto desde arriba, mirando hacia +x: una locomotora de un solo color. Nada más que mirar. */
import { s } from './dom.js';
import { PAINT } from './paint.js';
import { trainPoint } from '../engine/game.js';

const SIZE = 1.15, CHIMNEY = 0.27;
/** Ejes, en casillas desde la punta. La locomotora se apoya en los dos, así dobla siguiendo la vía. */
const AXLES = [0.25, 0.85];
/** Cuando recorrió esto dentro de la estación, ya no se ve. */
export const LENGTH = 1.2;

function loco(color) {
  const { fill, dark } = PAINT[color];
  return s('g.train', {},
    s('path', { d: 'M-.44-.36H.16Q.54-.3.54 0T.16.36H-.44Q-.54.36-.54.26V-.26Q-.54-.36-.44-.36z', fill: '#fff' }),
    s('path', { d: 'M-.4-.29H.15Q.47-.24.47 0T.15.29H-.4Q-.47.29-.47.22V-.22Q-.47-.29-.4-.29z', fill }),
    s('path', { d: 'M-.1-.29V.29', stroke: '#fff', 'stroke-width': 0.045, opacity: 0.75 }),
    s('circle', { cx: CHIMNEY, cy: 0, r: 0.12, fill: dark, stroke: '#fff', 'stroke-width': 0.035 }));
}

export function trainView(game, geo, train) {
  const el = loco(train.color);
  return { el, /** Mueve el tren y devuelve dónde quedó la chimenea. */
    draw() {
      const front = trainPoint(game, train, AXLES[0]);
      const a = geo.place(front), b = geo.place(trainPoint(game, train, AXLES[1]));
      const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, angle = Math.atan2(a.y - b.y, a.x - b.x);
      // Al entrar a la estación se achica, para quedar oculto bajo ella.
      const edge = game.net.edges[train.route.at(-1)], left = edge.length - train.d + (AXLES[0] + AXLES[1]) / 2;
      const k = edge.to.type === 'station' ? Math.min(1, Math.max(0, 0.35 + left / 0.75)) : 1;
      el.setAttribute('transform', `translate(${x.toFixed(3)} ${y.toFixed(3)}) rotate(${((angle * 180) / Math.PI).toFixed(1)}) scale(${(SIZE * k).toFixed(3)})`);
      return { x: x + Math.cos(angle) * CHIMNEY * SIZE, y: y + Math.sin(angle) * CHIMNEY * SIZE, angle, inside: front.inside || k < 1 };
    } };
}
