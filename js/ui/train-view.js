/** La locomotora: a vapor, de perfil, de un solo color con líneas blancas. Mira hacia +x. */
import { s, calm } from './dom.js';
import { PAINT } from './paint.js';
import { trainPoint } from '../engine/game.js';
import { PASSING } from '../engine/levels.js';
import { MOUTH } from './tunnels.js';

const SIZE = 1.3;
const CHIMNEY = { x: 0.25, y: -0.44 };
/** Ejes, en casillas desde la punta. La locomotora se apoya en los dos, así dobla siguiendo la vía. */
const AXLES = [0.3, 0.95];
/** Cuando recorrió esto dentro de la estación, ya no se ve. */
export const LENGTH = 1.4;

// Dibujada en centésimas: 100 de largo, con las ruedas apoyadas en y = 42.
const BODY = 'M-50-30H-7Q-5-30-5-28V-25Q-5-23-7-23H-50Q-52-23-52-25V-28Q-52-30-50-30z' // techo
  + 'M-9-7H34V16H-9zM37-9Q42 4 37 17zM42-2A6 6 0 0 1 42 10z' // caldera y farol
  + 'M-5-9V-12A6 6 0 0 1 7-12V-9zM20-9V-15H30V-9zM15-31H35L30-17H20zM20-42H30L35-33H15z' // domo y chimenea
  + 'M-48 18H40V25H-48zM-55 19H-49V25H-55z'; // base y enganche
const CAB = 'M-46-21H-12V16H-46z', COW = 'M41 20H45L57 42H41z';
const BIG = [[-31, 29], [-3, 29]], SMALL = [[17.5, 35], [32.5, 35]];
const SPOKES = [0, 45, 90, 135].map((a) => { const x = 11 * Math.cos((a * Math.PI) / 180), y = 11 * Math.sin((a * Math.PI) / 180); return `M${x.toFixed(1)} ${y.toFixed(1)}L${(-x).toFixed(1)} ${(-y).toFixed(1)}`; }).join('');

export function loco(color) {
  const { fill } = PAINT[color];
  const at = ([x, y]) => `translate(${x} ${y})`;
  return s('g.loco', { transform: 'scale(.01)' },
    s('g', { fill: '#fff', stroke: '#fff', 'stroke-width': 8, 'stroke-linejoin': 'round' },
      s('path', { d: BODY + CAB + COW + 'M20-20H30V-5H20zM-46-24H-8V20H-46zM-9-9H38V20H-9z' }),
      BIG.map((c) => s('circle', { cx: c[0], cy: c[1], r: 13 })), SMALL.map((c) => s('circle', { cx: c[0], cy: c[1], r: 7 }))),
    s('path', { d: BODY, fill }), s('path', { d: `${CAB}M-39-15V-2H-19V-15z`, fill, 'fill-rule': 'evenodd' }),
    s('path', { d: COW, fill }), s('path', { d: 'M9-7V16M27-7V16M46 27 50 37', stroke: '#fff', 'stroke-width': 2.4 }),
    s('path', { d: 'M-33-5-26-12M-28-5-23-10', stroke: fill, 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
    SMALL.map((c) => s('g', { transform: at(c) }, s('circle', { r: 7, fill, stroke: '#fff', 'stroke-width': 2 }), s('circle', { r: 2.6, fill: '#fff' }))),
    BIG.map((c) => s('g', { transform: at(c) }, s('circle', { r: 14, fill: '#fff' }), s('circle', { r: 11, fill: 'none', stroke: fill, 'stroke-width': 4 }),
      s('g.wheel', {}, s('path', { d: SPOKES, stroke: fill, 'stroke-width': 2 })))),
    s('path', { d: 'M-31 29-3 29 16 24', fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-linejoin': 'round' }),
    s('path', { d: 'M-31 29-3 29 16 24', fill: 'none', stroke: fill, 'stroke-width': 3.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    BIG.map((c) => s('circle', { cx: c[0], cy: c[1], r: 3.8, fill })),
    s('rect', { x: 12, y: 18, width: 17, height: 11, rx: 2.5, fill, stroke: '#fff', 'stroke-width': 2 }));
}

export function trainView(game, geo, train) {
  const passing = train.color === PASSING; // el negro alumbra el camino y se mece: va de paso
  const drawing = loco(train.color), el = s('g.train', {}, passing && s('path.headlight', { d: 'M.42-.02 1.02-.2Q1.08.05 1.02.3L.42.1z' }), drawing), wheels = drawing.querySelectorAll('.wheel');
  let face = 1; // 1: mira a la derecha; -1: a la izquierda. Pasa de uno a otro en pocos cuadros.
  let toward = 1;
  return { el, /** Mueve el tren y devuelve dónde quedó la chimenea y hacia dónde apunta. */
    draw() {
      const front = trainPoint(game, train, AXLES[0]);
      const a = geo.place(front), b = geo.place(trainPoint(game, train, AXLES[1]));
      const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, angle = Math.atan2(a.y - b.y, a.x - b.x), cos = Math.cos(angle), sin = Math.sin(angle);
      // Se da vuelta como en un espejo para no quedar nunca con las ruedas hacia arriba.
      if (Math.abs(cos) > 0.3) toward = Math.sign(cos);
      face += Math.max(-0.25, Math.min(0.25, toward - face));
      // Al entrar a la estación se achica, para quedar oculto bajo ella.
      const edge = game.net.edges[train.route.at(-1)], left = edge.length - train.d + (AXLES[0] + AXLES[1]) / 2;
      const to = edge.to.type === 'station' ? game.stationColors[edge.to.id] : null, through = to === PASSING;
      const k = SIZE * (to && !through ? Math.min(1, Math.max(0, 0.3 + left / 0.85)) : 1);
      el.setAttribute('transform', `translate(${x.toFixed(3)} ${y.toFixed(3)}) rotate(${((angle * 180) / Math.PI + (passing && !calm() ? Math.sin(game.time * 9) * 1.6 : 0)).toFixed(1)}) scale(${k.toFixed(3)} ${(k * face).toFixed(3)})`);
      const spin = `rotate(${((game.time * game.def.speed * 340) % 360).toFixed(0)})`;
      for (const w of wheels) w.setAttribute('transform', spin);
      const up = CHIMNEY.y * SIZE * face;
      return { x: x + cos * CHIMNEY.x * SIZE - sin * up, y: y + sin * CHIMNEY.x * SIZE + cos * up, out: { x: sin * face, y: -cos * face }, through, inside: front.inside || k < SIZE || (through && left < MOUTH + CHIMNEY.x * SIZE) };
    } };
}
