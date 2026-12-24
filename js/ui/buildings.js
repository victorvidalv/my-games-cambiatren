/** Las estaciones de llegada. */
import { s } from './dom.js';
import { PAINT } from './paint.js';
const p = (d, fill, more) => s('path', { d, fill, ...more });

/** Estación: andén, muro y techo del mismo color, con reloj, puerta y ventanas. */
export function station(color) {
  const { fill, dark } = PAINT[color];
  const pane = '#fff6d8';
  return s('g.station-body', {},
    p('M-.78.5H.78V.7Q.78.78.7.78H-.7Q-.78.78-.78.7z', '#8c9ba8'), p('M-.78.46H.78V.64H-.78z', '#dfe5ea'), // andén
    p('M-.84-.04-.6-.5H-.3L0-.86.3-.5H.6L.84-.04V.1H.7V.54H-.7V.1H-.84z', '#fff'), // borde que la separa del paisaje
    p('M-.62-.02H.62V.48H-.62z', fill),
    p('M-.76.02-.55-.42H.55L.76.02z', dark), p('M-.7-.02-.51-.38H.51L.7-.02z', fill), // techo
    p('M-.29.02V-.42L0-.76.29-.42V.02z', dark), p('M-.23.02V-.4L0-.67.23-.4V.02z', fill), // frontón
    s('circle', { cx: 0, cy: -0.28, r: 0.15, fill: '#fff' }), p('M0-.37V-.28H.07', 'none', { stroke: '#1d3146', 'stroke-width': 0.035, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    p('M-.12.48V.26A.12.12 0 0 1 .12.26V.48z', pane),
    s('rect', { x: -0.49, y: 0.15, width: 0.2, height: 0.18, rx: 0.03, fill: pane }), s('rect', { x: 0.29, y: 0.15, width: 0.2, height: 0.18, rx: 0.03, fill: pane }));
}
