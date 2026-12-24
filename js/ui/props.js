/** Adornos del paisaje, dibujados en una caja de 1 × 1 con el centro en 0,0 y la base cerca de y = .4. */
import { s } from './dom.js';
const p = (d, fill, more) => s('path', { d, fill, ...more });
const line = (d, stroke, w = 0.07) => s('path', { d, fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const dot = (cx, cy, r, fill) => s('circle', { cx, cy, r, fill });
const shade = (rx = 0.34) => s('ellipse', { cx: 0.08, cy: 0.42, rx, ry: 0.09, fill: '#000', opacity: 0.13 });
const pine = (leaf, snow) => () => [shade(), p('M0-.62.24-.12H.13L.36.4H-.36L-.13-.12H-.24z', leaf), snow && p('M0-.62.24-.12Q.1-.2 0-.1-.1-.2-.24-.12z', snow)];
const tree = (a, b) => () => [shade(), line('M0 .4V0', '#80604a', 0.1), dot(0, -0.16, 0.34, a), dot(-0.09, -0.25, 0.17, b)];
const stone = (a, b) => () => [shade(), p('M-.36.4-.28.05-.02-.1.26.02.38.4z', a), p('M-.28.05-.02-.1.26.02 0 .14z', b)];
export const PROPS = {
  pine: pine('#5d8a63'), snowPine: pine('#4d7168', '#f8fbfd'), nightPine: pine('#1b2d40', '#7d97ad'),
  roundTree: tree('#7fae6b', '#97c182'), autumnTree: tree('#c98d55', '#dba972'),
  cypress: () => [shade(0.2), p('M0-.65C.2-.3.17.1.12.4H-.12C-.17.1-.2-.3 0-.65z', '#5f8558')],
  palm: () => [shade(0.24), line('M-.05.4Q.1.05 0-.25', '#a5805a', 0.09), ...['M0-.25Q-.25-.5-.45-.2', 'M0-.25Q.25-.5.45-.2', 'M0-.25Q-.1-.6-.32-.55', 'M0-.25Q.1-.6.32-.55'].map((d) => line(d, '#5e9e6a', 0.1))],
  shell: () => [p('M0 .2-.17 0A.18.18 0 0 1 .17 0z', '#fff6e6'), line('M0 .15V-.08M0 .15-.09-.03M0 .15.09-.03', '#d9b892', 0.025)],
  umbrella: () => [shade(0.3), line('M0 .4V-.3', '#8b6b52', 0.05), p('M-.42-.05A.42.36 0 0 1 .42-.05z', '#fff'), p('M-.14-.05Q-.1-.36 0-.41.1-.36.14-.05z', '#7fb8c4')],
  flower: () => [[-0.2, 0.05], [0.12, 0.18], [0.1, -0.15]].flatMap(([x, y]) => [dot(x, y, 0.085, '#fff'), dot(x, y, 0.035, '#d9b34a')]),
  vine: () => [shade(0.4), line('M-.4.38V0M0 .38V0M.4.38V0', '#94745a', 0.05), line('M-.42.04Q-.2-.16 0 .04T.42.04', '#7d9a55', 0.2), dot(-0.2, 0.16, 0.06, '#7c6284'), dot(0.2, 0.16, 0.06, '#7c6284')],
  house: () => [shade(0.42), p('M-.32-.05H.32V.4H-.32z', '#fffaf0'), p('M-.42-.03 0-.45.42-.03z', '#ad7f6c'), p('M-.08.12H.08V.4H-.08z', '#7f6a5c'), p('M.14.04h.11v.12H.14z', '#9fc0c9')],
  mushroom: () => [p('M-.06.3V.08H.06V.3z', '#fff4e4'), p('M-.2.1A.2.2 0 0 1 .2.1z', '#b98672'), dot(-0.07, 0.02, 0.03, '#fff'), dot(0.07, 0.04, 0.025, '#fff')],
  reeds: () => [line('M-.18.4V-.2M0 .4V-.35M.18.4V-.1', '#6f9660', 0.05), line('M-.18-.2V-.02M0-.35V-.15M.18-.1V.08', '#a07c56', 0.1)],
  stone: stone('#aeb3ac', '#c8ccc5'), darkStone: stone('#3a3340', '#4c4350'),
  cactus: () => [shade(0.24), line('M0 .38V-.35M0 .12H-.24V-.1M0 .02H.24V-.2', '#6f9a72', 0.15)],
  bones: () => [line('M-.2.1.2-.05', '#fff8ea', 0.07), dot(-0.22, 0.05, 0.05, '#fff8ea'), dot(-0.2, 0.15, 0.05, '#fff8ea'), dot(0.2, -0.1, 0.05, '#fff8ea'), dot(0.22, 0, 0.05, '#fff8ea')],
  mesa: () => [shade(0.45), p('M-.46.4-.3-.3H.28L.46.4z', '#b9805a'), p('M-.3-.3H.28L.32-.14H-.34z', '#d6a27a'), line('M-.38.1H.37', '#a56e4b', 0.05)],
  crystal: () => [shade(0.3), p('M-.05.4-.2-.1-.05-.5.12-.1.05.4z', '#8fc7dc'), p('M-.05-.5.12-.1.05.4-.02-.08z', '#d5f0f9'), p('M.08.4.12.05.24-.12.32.1.26.4z', '#a9d7e7')],
  crater: () => [p('M-.46.4-.2-.22H.2L.46.4z', '#3a3340'), s('ellipse', { cx: 0, cy: -0.22, rx: 0.2, ry: 0.07, fill: '#f0a05c' }), line('M.05-.2Q.02.02.12.14', '#e08a50', 0.06)],
  lantern: () => [dot(0, -0.15, 0.32, '#ffdf9a26'), line('M0 .4V-.1', '#8598a8', 0.05), dot(0, -0.17, 0.12, '#ffe3a3')],
  cloud: () => [p('M-.36.2A.2.2 0 0 1-.3-.18.26.26 0 0 1 .17-.24.22.22 0 0 1 .34.2z', '#fff')],
  goldStar: () => [p('M0-.3Q.04-.04.3 0 .04.04 0 .3-.04.04-.3 0-.04-.04 0-.3z', '#fff6c9')],
};
