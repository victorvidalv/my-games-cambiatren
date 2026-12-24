/** Explica una novedad la primera vez que aparece: un dibujo que la muestra funcionando y dos frases. */
import { h, s } from './dom.js';
import { loco } from './train-view.js';
import { paintShop, signalPost, barrier, link } from './yard.js';
import { station } from './buildings.js';
import { SIGNAL } from '../engine/levels.js';

const rail = (y) => [s('path.bed', { d: `M-1 ${y}H9` }), s('path.sleepers', { d: Array.from({ length: 40 }, (_, i) => `M${i * 0.25 - 1} ${y - 0.23}v.46`).join('') }), s('path.rails', { d: `M-1 ${y - 0.13}H9M-1 ${y + 0.13}H9` })];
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
  swap: () => {
    const a = { x: 8.2, y: 1.15 }, b = { x: 8.2, y: 3.15 }, joined = link(a, b, { x: 5.4, y: 2.15 });
    const roads = ['M-1 2.15H3.9', 'M3.9 2.15C5.2 2.15 4.8 1.15 6.1 1.15H8.2', 'M3.9 2.15C5.2 2.15 4.8 3.15 6.1 3.15H8.2'].map((d) => [s('path.bed', { d }), s('path.demo-rail', { d })]);
    const home = (c, first, second) => place(c.x, c.y, [s('g.demo-first', {}, station(first)), s('g.demo-second', {}, station(second))]);
    const needle = (y) => s('path.demo-needle', { d: `M-.38 0Q0 0 .3 ${y}` });
    return { title: 'Estaciones conectadas', art: s('svg.lesson-art', { viewBox: '0 0 10 4.3', role: 'img', 'aria-label': 'Entra un tren rojo y las dos estaciones se cambian el color' }, joined.plate, roads,
      s('g.demo-up', {}, loco('rojo')), s('g.demo-down', {}, loco('rojo')), place(3.9, 2.15, [s('circle.switch-disc', { r: 0.6 }), s('g.demo-first', {}, needle(-0.3)), s('g.demo-second', {}, needle(0.3))]),
      home(a, 'rojo', 'amarillo'), home(b, 'amarillo', 'rojo'), joined.badge),
      text: ['Estas dos estaciones están unidas. Cada vez que entra un tren a una, se cambian los colores entre ellas.', 'Mira dónde quedó el color antes de mover el desvío.'] };
  },
};

export function lessonDialog(root, kind, onClose) {
  const { title, art, text } = LESSONS[kind]();
  const go = h('button.btn.solid.big', { on: { click: () => { el.close(); el.remove(); onClose(); } } }, '¡Entendido!');
  const el = h('dialog.lesson', { 'aria-label': `Novedad: ${title}` }, h('small', {}, 'Novedad'), h('h2', {}, title), h('div.lesson-frame', {}, art), text.map((t) => h('p.note', {}, t)), h('div.actions', {}, go));
  el.addEventListener('cancel', (e) => { e.preventDefault(); go.click(); });
  root.append(el);
  el.showModal();
}
