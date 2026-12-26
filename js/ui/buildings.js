/** Las estaciones de llegada. */
import { s } from './dom.js';
import { PAINT } from './paint.js';
import { cast } from './light.js';
const p = (d, fill, more) => s('path', { d, fill, ...more });
const line = (d, stroke, w, more) => p(d, 'none', { stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...more });

/** La que está cerrada: gris, sin luces y con la barrera puesta, para que se vea que ahí no se entra. */
export const closedStation = () => s('g.station-body.closed', {}, station('cerrada'),
  line('M-.68.3H.68', '#fff', 0.24), line('M-.68.3H.68', '#c9402f', 0.17), line('M-.48.3H-.32M-.08.3H.08M.32.3H.48', '#fff', 0.17, { 'stroke-linecap': 'butt' }));
/** Lo que se ve en una estación según su color; `null` es que está cerrada. */
export const stationFor = (color) => (color ? station(color) : closedStation());

/** Estación: andén, muro y techo del mismo color, con reloj, puerta y ventanas encendidas. */
export function station(color) {
  const { fill, dark, light } = PAINT[color], glass = color === 'cerrada' ? dark : 'url(#ventana)';
  const pane = (x) => [s('rect', { x: x - 0.125, y: 0.125, width: 0.25, height: 0.23, rx: 0.035, fill: dark }), s('rect', { x: x - 0.1, y: 0.15, width: 0.2, height: 0.18, rx: 0.02, fill: glass }),
    line(`M${x} .15V.33M${x - 0.1} .235H${x + 0.1}`, dark, 0.018), line(`M${x - 0.13} .365H${x + 0.13}`, '#fff', 0.03)];
  return s('g.station-body', {},
    cast(0, 0.73, 1.08, 0.25),
    p('M-.78.5H.78V.7Q.78.78.7.78H-.7Q-.78.78-.78.7z', '#7d8c99'), p('M-.78.66H.78V.7Q.78.78.7.78H-.7Q-.78.78-.78.7z', '#66747f'), // andén
    p('M-.8.46Q-.8.43-.77.43H.77Q.8.43.8.46V.6H-.8z', '#e6ecf0'), line('M-.79.445H.79', '#fff', 0.03), line('M-.72.56H.72', '#f2bf3a', 0.03, { 'stroke-dasharray': '.09 .06', 'stroke-linecap': 'butt' }),
    p('M-.84-.04-.6-.5H-.3L0-.86.3-.5H.6L.84-.04V.1H.7V.54H-.7V.1H-.84z', '#fff', { stroke: '#fff', 'stroke-width': 0.03, 'stroke-linejoin': 'round' }), // borde que la separa del paisaje
    p('M-.62-.02H.62V.48H-.62z', `url(#muro-${color})`), p('M.42-.02H.62V.48H.42z', dark, { opacity: 0.28 }), p('M-.62.42H.62V.48H-.62z', dark, { opacity: 0.75 }),
    p('M-.62-.02H.62V.09H-.62z', dark, { opacity: 0.5 }), // sombra del alero
    p('M-.76.02-.55-.42H.55L.76.02z', dark), p('M-.71-.02-.52-.39H.52L.71-.02z', `url(#techo-${color})`), // techo
    line('M-.56-.3H.56M-.61-.2H.61M-.66-.1H.66', dark, 0.018, { opacity: 0.55 }), line('M-.51-.385H-.24', light, 0.022),
    p('M.23.02V-.4L.33-.4.36.02z', dark, { opacity: 0.35 }), // sombra del frontón
    p('M-.29.02V-.42L0-.76.29-.42V.02z', dark), p('M-.23.04V-.4L0-.67.23-.4V.04z', `url(#muro-${color})`), line('M-.27-.42 0-.735.27-.42', light, 0.03),
    s('circle', { cx: 0, cy: -0.27, r: 0.165, fill: dark }), s('circle', { cx: 0, cy: -0.27, r: 0.14, fill: 'url(#disco)' }),
    line('M0-.385V-.37M0-.17V-.155M-.115-.27H-.1M.1-.27H.115', '#8a99a6', 0.018), line('M0-.355V-.27H.07', '#1d3146', 0.032),
    p('M-.155.48V.25A.155.155 0 0 1 .155.25V.48z', dark), p('M-.12.48V.26A.12.12 0 0 1 .12.26V.48z', glass), line('M0 .16V.48M-.115.29H.115', dark, 0.018), s('circle', { cx: 0.035, cy: 0.37, r: 0.013, fill: dark }),
    pane(-0.39), pane(0.39));
}
