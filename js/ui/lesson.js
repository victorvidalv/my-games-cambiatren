/** Explica una novedad la primera vez que aparece: un dibujo que la muestra funcionando y dos frases. */
import { h, s } from './dom.js';
import { loco } from './train-view.js';
import { paintShop, signalPost, barrier, link, coupling } from './yard.js';
import { victim, ghost } from './rescue.js';
import { station, stationFor } from './buildings.js';
import { SIGNAL } from '../engine/levels.js';

/** Vía completa sobre una línea de puntos `[x, y]`: balasto, durmientes cada cuarto de casilla y dos rieles. */
const track = (...lines) => {
  const side = (points, k) => points.map(([x, y], i) => { const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - ((b[1] - a[1]) / l) * k, y + ((b[0] - a[0]) / l) * k]; });
  const path = (points) => `M${points.map((q) => q.map((n) => n.toFixed(3)).join(' ')).join('L')}`, all = (k) => lines.map((l) => path(side(l, k))).join('');
  const ties = lines.map((l) => { const a = side(l, -0.23), b = side(l, 0.23); let gone = 0.125, d = ''; l.forEach((q, i) => { if (i) gone += Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]); if (gone >= 0.25) { gone -= 0.25; d += path([a[i], b[i]]); } }); return d; }).join('');
  return [s('path.bed-shadow', { d: all(0) }), s('path.bed-edge', { d: all(0) }), s('path.bed', { d: all(0) }), s('path.sleepers-shadow', { d: ties }), s('path.sleepers', { d: ties }), s('path.sleepers-shine', { d: ties }),
    ...['rails-shadow', 'rails', 'rails-shine'].map((c) => s(`path.${c}`, { d: all(-0.13) + all(0.13) }))];
};
const points = (n, at) => Array.from({ length: n + 1 }, (_, i) => at(i / n));
const flat = (x1, x2, y) => points(Math.round((x2 - x1) / 0.05), (k) => [x1 + (x2 - x1) * k, y]);
/** Desvío suave entre dos alturas, como las curvas del tablero. */
const bend = (x1, y1, x2, y2) => points(60, (k) => { const m = 1 - k, q = 3 * m * m * k, r = 3 * m * k * k; return [m ** 3 * x1 + q * (x1 + 1.3) + r * (x2 - 1.3) + k ** 3 * x2, (m ** 3 + q) * y1 + (r + k ** 3) * y2]; });
const rail = (y) => track(flat(-1, 9, y));
const big = (color, cls) => s(`g.${cls}`, {}, s('g', { transform: 'scale(1.3)' }, loco(color)));
const picture = (label, ...kids) => s('svg.lesson-art', { viewBox: '0 0 8 2.6', role: 'img', 'aria-label': label }, kids);
const half = (id, x, width) => s('clipPath', { id }, s('rect', { x, y: 0, width, height: 3 }));
const place = (x, y, el) => s('g', { transform: `translate(${x} ${y})` }, el);

const LESSONS = {
  shop: () => {
    const shed = paintShop(), home = station('azul');
    shed.show('azul');
    return { title: 'Taller de pintura', art: picture('Un tren rojo entra al taller y sale azul', half('antes', -2, 5.2), half('despues', 3.2, 8), rail(1.5),
      s('g', { 'clip-path': 'url(#antes)' }, big('rojo', 'demo-in')), s('g', { 'clip-path': 'url(#despues)' }, big('azul', 'demo-out')), place(3.2, 1.5, shed.el), place(7, 1.4, home)),
      text: ['Algunos trenes entran de un color y salen de otro.', 'El letrero siempre muestra el color con que van a salir. Llévalos a esa estación.'] };
  },
  signal: () => {
    const post = signalPost(), stop = barrier();
    return { title: 'Semáforo', art: picture('Un toque detiene al tren y luego sigue', rail(1.85), place(4.5, 1.85, stop), big('verde', 'demo-wait'),
      place(4.5, 0.72, s('g.demo-signal', {}, post.el, s('circle.demo-red', { cy: -0.19, r: 0.135 }), s('circle.demo-off', { cy: 0.19, r: 0.135 }))), place(4.5, 0.72, s('circle.demo-tap', { r: 0.6 }))),
      text: [`Tócalo y por ${SIGNAL.hold} segundos no sale ningún tren del túnel. Los que ya salieron van más lento.`, `Partes con un uso y recuperas otro cada ${SIGNAL.refill} trenes. ¡Guárdalo para el momento justo!`] };
  },
  second: () => {
    const [one, two] = [paintShop(), paintShop()], home = station('azul');
    one.show('amarillo'); two.show('azul');
    return { title: 'Doble taller', art: picture('Un tren rojo sale amarillo del primer taller y azul del segundo', half('antes', -2, 4), half('entre', 2, 2.7), half('despues', 4.7, 8), rail(1.5),
      s('g', { 'clip-path': 'url(#antes)' }, big('rojo', 'demo-in')), s('g', { 'clip-path': 'url(#entre)' }, big('amarillo', 'demo-in')), s('g', { 'clip-path': 'url(#despues)' }, big('azul', 'demo-out')), place(2, 1.5, one.el), place(4.7, 1.5, two.el), place(7.1, 1.4, home)),
      text: ['Ahora hay dos talleres, y un tren puede pasar por los dos.', 'Sigue el color que se ve hasta el taller siguiente: su letrero avisa con cuál va a salir.'] };
  },
  rescue: () => {
    const who = victim('boy');
    who.left(0.7);
    return { title: '¡Alguien en la vía!', art: picture('Un toque salva a un niño que está en la vía antes de que llegue el tren', rail(1.6), big('verde', 'demo-in'), place(4.6, 1.6, s('g.demo-saved', {}, who.el)), place(4.6, 1.6, s('circle.demo-tap', { r: 0.68 })), place(7.2, 1.25, s('g', { transform: 'scale(1.5)' }, ghost()))),
      text: ['A veces una persona o un animal queda en la vía. Tócalo antes de que llegue el tren y se pone a salvo.', 'Si no alcanzas, un fantasma se sube al tren, y cuando llegue pierdes una vida.'] };
  },
  link: () => {
    const [a, b] = [{ x: 2.6, y: 1.35 }, { x: 6.4, y: 2.95 }], rod = coupling(a, b, []);
    const fork = ({ x, y }, ends) => [flat(-1, x, y), ...ends.map((to) => [...bend(x, y, x + 2, to), ...flat(x + 2, 11, to).slice(1)])], roads = track(...fork(a, [0.55, 1.75]), ...fork(b, [2.6, 3.75]));
    const needle = (k) => [s('path.needle', { d: `M-.4 0Q0 0 .3 ${k * 0.22}` }), s('path.needle-tip', { d: 'M.13 0-.09-.17V.17z', transform: `translate(.32 ${k * 0.24}) rotate(${k * 35})` })];
    const disc = ({ x, y }, k) => place(x, y, s('g.switch.coupled', {}, s('circle.switch-disc', { r: 0.6 }), s('g.demo-first', {}, needle(k)), s('g.demo-second', {}, needle(-k))));
    return { title: 'Desvíos unidos', art: s('svg.lesson-art', { viewBox: '0 0 10 4.3', role: 'img', 'aria-label': 'Se toca un desvío y el otro también cambia' }, roads, rod.el, disc(a, -1), disc(b, 1), place(a.x, a.y, s('circle.demo-tap.twice', { r: 0.6 }))),
      text: ['Estos dos desvíos están unidos por una barra: tocas uno y se mueven los dos.', 'Mira qué tren llega primero a cada uno antes de tocar.'] };
  },
  turn: () => swapping(['rojo', null], 'Estaciones que se turnan', 'Entra un tren rojo a la estación roja: se cierra y se abre la otra', ['Estas dos son la misma estación: una abierta y la otra cerrada. Cada vez que entra un tren, se turnan.', 'A la cerrada no se puede entrar. Mira cuál quedó abierta antes de mover el desvío.']),
  swap: () => swapping(['rojo', 'amarillo'], 'Estaciones conectadas', 'Entra un tren rojo y las dos estaciones se cambian el color', ['Estas dos estaciones están unidas. Cada vez que entra un tren a una, se cambian los colores entre ellas.', 'Mira dónde quedó el color antes de mover el desvío.']),
};
/** Dos estaciones que cambian con cada tren: `colors` son los de arriba y abajo al empezar. */
function swapping([up, down], title, label, text) {
  const a = { x: 8.2, y: 1.15 }, b = { x: 8.2, y: 3.15 }, joined = link(a, b, { x: 5.4, y: 2.15 }, !down);
  const roads = track(flat(-1, 3.9, 2.15), ...[1.15, 3.15].map((y) => [...bend(3.9, 2.15, 6.1, y), ...flat(6.1, 8.2, y).slice(1)]));
  const home = (c, first, second) => place(c.x, c.y, [s('g.demo-first', {}, stationFor(first)), s('g.demo-second', {}, stationFor(second))]);
  const needle = (y) => [s('path.needle', { d: `M-.4 0Q0 0 .24 ${y * 0.8}` }), s('path.needle-tip', { d: 'M.13 0-.09-.17V.17z', transform: `translate(.27 ${y * 0.9}) rotate(${Math.sign(y) * 45})` })];
  return { title, art: s('svg.lesson-art', { viewBox: '0 0 10 4.3', role: 'img', 'aria-label': label }, joined.plate, roads,
    s('g.demo-up', {}, loco('rojo')), s('g.demo-down', {}, loco('rojo')), place(3.9, 2.15, [s('circle.switch-disc', { r: 0.6 }), s('g.demo-first', {}, needle(-0.3)), s('g.demo-second', {}, needle(0.3))]),
    home(a, up, down), home(b, down, up), joined.badge), text };
}

export function lessonDialog(root, kind, onClose) {
  const { title, art, text } = LESSONS[kind]();
  const go = h('button.btn.solid.big', { on: { click: () => { el.close(); el.remove(); onClose(); } } }, '¡Entendido!');
  const el = h('dialog.lesson', { 'aria-label': `Novedad: ${title}` }, h('small', {}, 'Novedad'), h('h2', {}, title), h('div.lesson-frame', {}, art), text.map((t) => h('p.note', {}, t)), h('div.actions', {}, go));
  el.addEventListener('cancel', (e) => { e.preventDefault(); go.click(); });
  root.append(el);
  el.showModal();
  go.focus();
}
