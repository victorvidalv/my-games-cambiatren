/** Las estaciones de llegada. */
import { s } from './dom.js';
import { PAINT } from './paint.js';
import { cast } from './light.js';
const p = (d, fill, more) => s('path', { d, fill, ...more });
const line = (d, stroke, w, more) => p(d, 'none', { stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...more });

/** La que está cerrada: gris, sin luces y con la barrera puesta, para que se vea que ahí no se entra. */
export const closedStation = (house) => s('g.station-body.closed', {}, station('cerrada', house),
  line('M-.68.3H.68', '#fff', 0.24), line('M-.68.3H.68', '#c9402f', 0.17), line('M-.48.3H-.32M-.08.3H.08M.32.3H.48', '#fff', 0.17, { 'stroke-linecap': 'butt' }));
/** Lo que se ve en una estación según su color; `null` es que está cerrada. */
export const stationFor = (color, house) => (color ? station(color, house) : closedStation(house));

const GOLD = '#e0a92e', DEEP = '#9a6a10', LEAF = '#3f8f4f';
/**
 * Los diseños de las estaciones. Todos son la misma estación con algún adorno blanco, dorado o verde: el muro y el techo siguen siendo
 * enteros del color del tren que recibe. `clasica` sale desde el primer día y las demás se desbloquean con logros (ver js/engine/awards.js).
 */
export const HOUSES = {
  clasica: () => [],
  banderines: () => [line('M-.76.03Q-.38.13 0 .06T.76.03', '#1d3146', 0.02), [-0.66, -0.5, -0.34, -0.18, 0.18, 0.34, 0.5, 0.66].map((x, i) => p(`M${x - 0.07} .06H${x + 0.07}L${x} .21z`, i % 2 ? GOLD : '#fff', { stroke: '#1d3146', 'stroke-width': 0.012 }))],
  flores: () => [[-0.39, 0.39].map((x) => [p(`M${x - 0.17} .37H${x + 0.17}L${x + 0.14} .46H${x - 0.14}z`, '#8a5a34'), [-0.12, -0.04, 0.04, 0.12].map((k, i) => [s('circle', { cx: x + k, cy: 0.345, r: 0.055, fill: LEAF }), s('circle', { cx: x + k, cy: 0.325, r: 0.03, fill: i % 2 ? '#ffe27a' : '#fff' })])]),
    [-0.7, 0.7].map((x) => [s('circle', { cx: x, cy: 0.42, r: 0.11, fill: '#2f7440' }), s('circle', { cx: x - 0.025, cy: 0.39, r: 0.08, fill: '#55a865' }), s('circle', { cx: x - 0.03, cy: 0.36, r: 0.025, fill: '#fff' }), s('circle', { cx: x + 0.04, cy: 0.43, r: 0.025, fill: '#ffe27a' })])],
  toldo: (dark) => [[-0.39, 0, 0.39].map((x) => { const w = 0.17; return [p(`M${x - w + 0.03} .06H${x + w - 0.03}L${x + w} .19H${x - w}z`, '#fff'), [-0.1, 0.035].map((k) => p(`M${x + k} .06H${x + k + 0.06}L${x + k + 0.065} .19H${x + k - 0.005}z`, dark)), p(`M${x - w} .19H${x + w}V.21Q${x + w * 0.75} .25 ${x + w * 0.5} .21 ${x + w * 0.25} .25 ${x} .21 ${x - w * 0.25} .25 ${x - w * 0.5} .21 ${x - w * 0.75} .25 ${x - w} .21z`, '#e3eaee')]; })],
  faroles: () => [-0.74, 0.74].map((x) => [s('circle', { cx: x, cy: 0.1, r: 0.27, fill: 'url(#farol)' }), line(`M${x} .56V.18`, '#fff', 0.09), line(`M${x} .56V.18`, '#1d3146', 0.045), line(`M${x - 0.05} .57H${x + 0.05}`, '#1d3146', 0.05), p(`M${x - 0.075} .02H${x + 0.075}L${x + 0.05} .2H${x - 0.05}z`, '#ffe08a', { stroke: '#1d3146', 'stroke-width': 0.025 }), p(`M${x - 0.1} .02 ${x} -.07 ${x + 0.1} .02z`, '#1d3146')]),
  gala: () => [line('M-.52-.4H-.27M.27-.4H.52M-.27-.42 0-.735.27-.42', GOLD, 0.05), line('M-.72.03H.72', GOLD, 0.05), s('circle', { cx: 0, cy: -0.27, r: 0.155, fill: 'none', stroke: GOLD, 'stroke-width': 0.04 }), p(star(0, -0.84, 0.19), '#fff', { stroke: '#fff', 'stroke-width': 0.06, 'stroke-linejoin': 'round' }), p(star(0, -0.84, 0.17), GOLD, { stroke: DEEP, 'stroke-width': 0.015 }),
    [-0.62, 0.62].map((x) => p(`M${x - 0.03} .08H${x + 0.03}V.48H${x - 0.03}z`, GOLD))],
  campana: (dark) => [p('M-.17-.62V-.94L0-1.1.17-.94V-.62z', '#fff', { stroke: '#fff', 'stroke-width': 0.07, 'stroke-linejoin': 'round' }), p('M-.13-.6V-.92H.13V-.6L0-.72z', dark), p('M-.09-.64V-.86A.09.09 0 0 1 .09-.86V-.64L0-.72z', '#fff6dc'), p('M-.2-.9 0-1.09.2-.9z', dark), p('M-.065-.72Q-.05-.75-.045-.8A.045.045 0 0 1 .045-.8Q.05-.75.065-.72z', GOLD, { stroke: DEEP, 'stroke-width': 0.012 }), s('circle', { cx: 0, cy: -0.705, r: 0.018, fill: DEEP })],
};
/** Estrella de cinco puntas. */
export function star(cx, cy, r) {
  return `M${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, k = i % 2 ? r * 0.45 : r; return `${(cx + k * Math.cos(a)).toFixed(3)} ${(cy + k * Math.sin(a)).toFixed(3)}`; }).join('L')}z`;
}

/** Estación: andén, muro y techo del mismo color, con reloj, puerta y ventanas encendidas. `house`: el diseño. */
export function station(color, house = 'clasica') {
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
    pane(-0.39), pane(0.39), (HOUSES[house] ?? HOUSES.clasica)(dark));
}
