/** La locomotora: a vapor, de perfil, de un solo color con líneas blancas. Mira hacia +x. */
import { s, calm } from './dom.js';
import { bake, baked, sprite } from './sprites.js';
import { PAINT } from './paint.js';
import { trainPoint } from '../engine/game.js';
import { PASSING } from '../engine/levels.js';
import { MOUTH } from './tunnels.js';

const SIZE = 1.3;
const SHADE = { x: 0.05, y: 0.1 };
const CHIMNEY = { x: 0.25, y: -0.44 };
/** Ejes, en casillas desde la punta. La locomotora se apoya en los dos, así dobla siguiendo la vía. */
const AXLES = [0.3, 0.95];
/** Casillas que tarda en pasar de una vía a la otra cuando lo desvían a último momento. */
const SLIDE = 0.7;
/** Cuando recorrió esto dentro de la estación, ya no se ve. */
export const LENGTH = 1.4;

// Dibujada en centésimas: 100 de largo, con las ruedas apoyadas en y = 42.
const ROOF = 'M-50-30H-7Q-5-30-5-28V-25Q-5-23-7-23H-50Q-52-23-52-25V-28Q-52-30-50-30z', BOILER = 'M-9-7H34V16H-9z', NOSE = 'M37-9Q42 4 37 17z';
const DOME = 'M-5-9V-12A6 6 0 0 1 7-12V-9z', NECK = 'M20-9V-15H30V-9z', STACK = 'M15-31H35L30-17H20z', RIM = 'M20-42H30L35-33H15z', BASE = 'M-48 18H40V25H-48zM-55 19H-49V25H-55z';
const CAB = 'M-46-21H-12V16H-46z', LAMP = 'M42-2A6 6 0 0 1 42 10z', COW = 'M41 20H45L57 42H41z', ROD = 'M-31 29-3 29 16 24';
const BIG = [[-31, 29], [-3, 29]], SMALL = [[17.5, 35], [32.5, 35]];
const SPOKES = [0, 45, 90, 135].map((a) => { const x = 11 * Math.cos((a * Math.PI) / 180), y = 11 * Math.sin((a * Math.PI) / 180); return `M${x.toFixed(1)} ${y.toFixed(1)}L${(-x).toFixed(1)} ${(-y).toFixed(1)}`; }).join('');
/** La silueta entera, con ruedas: es el borde blanco y también la sombra. */
const SHAPE = [ROOF, BOILER, NOSE, LAMP, DOME, NECK, STACK, RIM, BASE, CAB, COW, 'M20-20H30V-5H20zM-46-24H-8V20H-46zM-9-9H38V20H-9z',
  ...[...BIG.map((c) => [...c, 13]), ...SMALL.map((c) => [...c, 7])].map(([x, y, r]) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0z`)].join('');
const shadow = () => s('path', { d: SHAPE, fill: '#0d2133', stroke: '#0d2133', 'stroke-width': 9, 'stroke-linejoin': 'round' });

/** La locomotora en tres partes: `body`, lo que no gira; `wheels`, los rayos; `rods`, las bielas, que van por delante. */
function parts(color) {
  const { fill, dark, light } = PAINT[color], shell = `url(#chapa-${color})`;
  const at = ([x, y]) => `translate(${x} ${y})`, p = (d, paint, more) => s('path', { d, fill: paint, ...more });
  const line = (d, stroke, w, more) => p(d, 'none', { stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...more });
  const body = [
    p(SHAPE, '#fff', { stroke: '#fff', 'stroke-width': 8, 'stroke-linejoin': 'round' }),
    p(BASE, dark), p(COW, fill), p('M41 20H45L48 26H41z', light, { opacity: 0.6 }), line('M44.500 27V39M48 30 50.500 39M52 35 53.500 39', '#fff', 1.5),
    // Caldera: un cilindro con su brillo, tres zunchos y la tapa de adelante.
    p(BOILER, shell), line('M-6-2.500H31', '#fff', 1.7, { opacity: 0.55 }), line('M9-7V16M27-7V16', '#fff', 2), p('M10.500-7H12V16H10.500zM28.500-7H30V16H28.500z', dark, { opacity: 0.4 }),
    p(NOSE, dark), p(LAMP, fill), s('ellipse', { cx: 43.6, cy: 4, rx: 2.1, ry: 4, fill: '#fff6d2' }),
    p(DOME, shell), line('M-3-13A4 4 0 0 1 0-16', '#fff', 1.4, { opacity: 0.7 }), p('M-6-10H8V-8H-6z', dark, { opacity: 0.55 }),
    // Chimenea.
    p(NECK, dark), p(STACK, fill), p('M27-17 30-31H35L30-17z', dark, { opacity: 0.55 }), p('M18-31H21.500L23.500-17H20.500z', light, { opacity: 0.8 }), p(RIM, fill), p('M28-42H30L35-33H31z', dark, { opacity: 0.5 }), line('M21-40 17.500-34.500', light, 1.6),
    // Cabina: muro, sombra del alero, ventana y techo.
    p(CAB, `url(#muro-${color})`), p('M-46-21H-12V-17.500H-46z', dark, { opacity: 0.55 }), p('M-17-21H-12V16H-17z', dark, { opacity: 0.3 }), line('M-43 11.500H-15.500', light, 1.2, { opacity: 0.9 }),
    s('rect', { x: -40.5, y: -16, width: 23, height: 15.5, rx: 2, fill: dark }), s('rect', { x: -38.7, y: -14.2, width: 19.4, height: 11.9, rx: 1, fill: 'url(#vidrio)' }), line('M-34-4.500-27-12M-30-4.500-25.500-9.300', '#fff', 1.7),
    p(ROOF, fill), p('M-50-30H-7Q-5-30-5-28H-52Q-52-30-50-30z', light), p('M-52-25H-5Q-5-23-7-23H-50Q-52-23-52-25z', dark, { opacity: 0.8 }),
    SMALL.map((c) => s('g', { transform: at(c) }, s('circle', { r: 7.4, fill: '#fff' }), s('circle', { r: 6.4, fill: dark }), s('circle', { r: 4.7, fill }), s('circle', { r: 2.4, fill: '#fff' }))),
    BIG.map((c) => s('g', { transform: at(c) }, s('circle', { r: 14, fill: '#fff' }), s('circle', { r: 11, fill: 'none', stroke: dark, 'stroke-width': 4.4 }), s('circle', { r: 10.4, fill: 'none', stroke: fill, 'stroke-width': 1.9 })))];
  const wheels = BIG.map((c) => s('g', { transform: at(c) }, s('g.wheel', {}, s('path', { d: SPOKES, stroke: fill, 'stroke-width': 2 }), p('M-8.500 4A9.400 9.400 0 0 0 8.500 4Q0 7.500-8.500 4z', fill))));
  const rods = [line(ROD, '#fff', 7), line(ROD, dark, 3.8), line('M-31 28.300-3 28.300 16 23.300', light, 1.1),
    BIG.map((c) => [s('circle', { cx: c[0], cy: c[1], r: 3.9, fill: dark }), s('circle', { cx: c[0] - 0.5, cy: c[1] - 0.6, r: 1.6, fill: light })]),
    s('rect', { x: 12, y: 18, width: 17, height: 11, rx: 2.5, fill: shell, stroke: '#fff', 'stroke-width': 2 })];
  return { body, wheels, rods };
}
/** Dibujo completo, para las pantallas donde se ve grande. */
export const loco = (color) => { const { body, wheels, rods } = parts(color); return s('g.loco', { transform: 'scale(.01)' }, body, wheels, rods); };
/** El mismo, armado con las imágenes ya listas (ver sprites.js). */
const quick = (color) => (baked(`${color}-rods`) ? s('g.loco', { transform: 'scale(.01)' }, sprite(`${color}-body`), parts(color).wheels, sprite(`${color}-rods`)) : loco(color));
export async function bakeTrains() {
  await bake('shadow', shadow());
  for (const color of Object.keys(PAINT)) {
    const { body, rods } = parts(color), needs = [`chapa-${color}`, `muro-${color}`, 'vidrio'];
    await bake(`${color}-body`, body, needs);
    await bake(`${color}-rods`, rods, needs);
  }
}

export function trainView(game, geo, train, color = train.color) {
  const passing = color === PASSING; // el negro alumbra el camino y se mece: va de paso
  const drawing = quick(color), dim = s('g.train-shadow', {}, s('g', { transform: 'scale(.01)' }, baked('shadow') ? sprite('shadow') : shadow())), el = s('g.train', {}, dim, passing && s('path.headlight', { d: 'M.42-.02 1.02-.2Q1.08.05 1.02.3L.42.1z' }), drawing), wheels = drawing.querySelectorAll('.wheel');
  let face = 1; // 1: mira a la derecha; -1: a la izquierda. Pasa de uno a otro en pocos cuadros.
  let toward = 1;
  let last = null, slip = null; // si lo desvían estando sobre el círculo, se desliza a la otra vía en vez de saltar
  return { el, /** Mueve el tren y devuelve dónde quedó la chimenea y hacia dónde apunta. */
    draw() {
      const front = trainPoint(game, train, AXLES[0]);
      const a = geo.place(front), b = geo.place(trainPoint(game, train, AXLES[1]));
      let x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, angle = Math.atan2(a.y - b.y, a.x - b.x);
      const way = train.route.at(-1), step = train.route.length;
      if (last && last.step === step && last.way !== way) slip = { x: last.x - x, y: last.y - y, angle: Math.atan2(Math.sin(last.angle - angle), Math.cos(last.angle - angle)), run: train.run };
      if (slip) {
        const k = (train.run - slip.run) / SLIDE, rest = k < 1 ? (1 - k) ** 2 * (1 + 2 * k) : 0;
        if (rest) { x += slip.x * rest; y += slip.y * rest; angle += slip.angle * rest; } else slip = null;
      }
      last = { x, y, angle, way, step };
      const cos = Math.cos(angle), sin = Math.sin(angle);
      // Se da vuelta como en un espejo para no quedar nunca con las ruedas hacia arriba.
      if (Math.abs(cos) > 0.3) toward = Math.sign(cos);
      face += Math.max(-0.25, Math.min(0.25, toward - face));
      // Al entrar a la estación se achica, para quedar oculto bajo ella.
      const edge = game.net.edges[train.route.at(-1)], left = edge.length - train.d + (AXLES[0] + AXLES[1]) / 2;
      const to = edge.to.type === 'station' ? game.stationColors[edge.to.id] : null, through = to === PASSING;
      const k = SIZE * (to && !through ? Math.min(1, Math.max(0, 0.3 + left / 0.85)) : 1);
      el.setAttribute('transform', `translate(${x.toFixed(3)} ${y.toFixed(3)}) rotate(${((angle * 180) / Math.PI + (passing && !calm() ? Math.sin(train.run * 5) * 1.6 : 0)).toFixed(1)}) scale(${k.toFixed(3)} ${(k * face).toFixed(3)})`);
      // La sombra cae siempre hacia el mismo lado de la pantalla, aunque el tren gire o mire al revés.
      if (k) dim.setAttribute('transform', `translate(${((SHADE.x * cos + SHADE.y * sin) / k).toFixed(3)} ${((SHADE.y * cos - SHADE.x * sin) / (k * (face || 1))).toFixed(3)})`);
      const spin = `rotate(${((train.run * 340) % 360).toFixed(0)})`;
      for (const w of wheels) w.setAttribute('transform', spin);
      const up = CHIMNEY.y * SIZE * face;
      return { x: x + cos * CHIMNEY.x * SIZE - sin * up, y: y + sin * CHIMNEY.x * SIZE + cos * up, out: { x: sin * face, y: -cos * face }, through, inside: front.inside || k < SIZE || (through && left < MOUTH + CHIMNEY.x * SIZE) };
    } };
}
