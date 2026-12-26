/**
 * La luz del juego: viene siempre de arriba a la izquierda. Aquí están los degradados que comparten todos los dibujos.
 * Se instalan una sola vez en la página y se usan con url(#nombre). Son degradados y nunca filtros ni sombras
 * difuminadas: el iPad los pinta casi gratis, incluso en lo que se mueve.
 */
import { s } from './dom.js';
import { PAINT } from './paint.js';

const stops = (list) => list.map(([offset, color, alpha = 1]) => s('stop', { offset, 'stop-color': color, 'stop-opacity': alpha }));
const down = (id, list, more) => s('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1, ...more }, stops(list));
const round = (id, list, more) => s('radialGradient', { id, ...more }, stops(list));
const DARK = '#0d2133';
/** El corazón tiene dos mitades (se parte al perder una vida): el degradado se mide en el dibujo entero, para que no se note la unión. */
const HEART = { gradientUnits: 'userSpaceOnUse', x1: 9, y1: 4, x2: 21, y2: 28 };

const defs = () => [
  // Lo que apoya en el suelo: una sombra que se deshace en el borde.
  round('sombra', [[0, DARK, 0.42], [0.45, DARK, 0.26], [1, DARK, 0]]),
  round('sombra-disco', [[0.8, DARK, 0.42], [0.9, DARK, 0.2], [1, DARK, 0]]),
  // Volumen: claro donde da la luz, oscuro del otro lado. Va encima de cualquier color.
  s('linearGradient', { id: 'luz', x1: 0, y1: 0, x2: 1, y2: 1 }, stops([[0, '#fff', 0.34], [0.42, '#fff', 0], [0.6, DARK, 0], [1, DARK, 0.26]])),
  s('linearGradient', { id: 'luz-suelo', x1: 0, y1: 0, x2: 1, y2: 1 }, stops([[0, '#fffbe8', 0.3], [0.45, '#fffbe8', 0], [0.62, DARK, 0], [1, DARK, 0.13]])),
  round('brillo', [[0, '#fff', 0.5], [1, '#fff', 0]], { cx: 0.36, cy: 0.3, r: 0.5 }),
  // Lo que se toca: discos blancos apenas curvos.
  s('linearGradient', { id: 'disco', x1: 0.2, y1: 0, x2: 0.8, y2: 1 }, stops([[0, '#ffffff'], [0.55, '#fbfdfe'], [1, '#dde6ec']])),
  // Ventanas con la luz encendida y vidrios.
  down('ventana', [[0, '#ffe9a8'], [1, '#fffaf0']]), s('linearGradient', { id: 'vidrio', x1: 0, y1: 0, x2: 1, y2: 1 }, stops([[0, '#ffffff'], [0.5, '#e3f1f8'], [1, '#b9d5e4']])),
  round('foco', [[0, '#fffdf0'], [0.55, '#ffe08a'], [1, '#f2b63c']]), round('halo-foco', [[0, '#ffe79c', 0.85], [0.4, '#ffdc7d', 0.32], [1, '#ffdc7d', 0]]),
  round('farol', [[0, '#ffe7a8', 0.95], [0.35, '#ffdf9a', 0.38], [1, '#ffdf9a', 0]]),
  s('linearGradient', { id: 'rayo', x1: 0, y1: 0, x2: 1, y2: 0.18 }, stops([[0, '#fffbe0', 0], [0.5, '#fffbe0'], [1, '#fffbe0', 0]])),
  s('linearGradient', { id: 'boca-oscura', gradientUnits: 'userSpaceOnUse', x1: 0.34, y1: 0, x2: 0.65, y2: 0 }, stops([[0, '#0a1118'], [0.35, '#0a1118', 0.75], [1, '#0a1118', 0]])),
  // Humo: denso al centro y sin borde.
  round('humo', [[0, '#ffffff'], [0.55, '#ffffff', 0.92], [0.8, '#eef3f6', 0.6], [1, '#dfe8ee', 0]]),
  round('humo-negro', [[0, '#48525c'], [0.55, '#5a656f', 0.9], [0.8, '#76828c', 0.5], [1, '#76828c', 0]]),
  round('humo-fantasma', [[0, '#e9dcff'], [0.55, '#b99be8', 0.92], [0.8, '#8a63cf', 0.55], [1, '#8a63cf', 0]]),
  round('humo-oro', [[0, '#fff3b8'], [0.55, '#ffdc5c', 0.95], [0.8, '#f5bd2a', 0.6], [1, '#f5bd2a', 0]]),
  // Las pantallas con cielo: cerros que se aclaran hacia abajo y nubes con panza.
  down('loma', [[0, '#fff', 0.2], [0.5, '#fff', 0], [1, DARK, 0.06]]), down('loma-noche', [[0, '#fff', 0.09], [0.6, '#fff', 0]]), down('nube', [[0, '#fff'], [0.5, '#fff'], [1, '#dbe9f3']]),
  s('linearGradient', { id: 'corazon', ...HEART }, stops([[0, '#f4545a'], [0.45, '#dc262d'], [1, '#ad151c']])),
  s('linearGradient', { id: 'corazon-oro', ...HEART }, stops([[0, '#ffe67a'], [0.5, '#ffc91f'], [1, '#e09c00']])),
  // Chapa pintada de cada color: `chapa` es un cilindro; `muro` y `techo`, superficies planas.
  Object.entries(PAINT).flatMap(([name, { fill, dark, light }]) => [
    down(`chapa-${name}`, [[0, fill], [0.2, light], [0.46, fill], [0.72, fill], [1, dark]]),
    down(`muro-${name}`, [[0, light], [0.3, fill], [1, fill]]),
    down(`techo-${name}`, [[0, light], [0.4, fill], [1, `color-mix(in srgb, ${fill} 72%, ${dark})`]])]),
];

export function installLight() {
  if (document.getElementById('luz')) return;
  // Nada de display:none: Safari dejaría de pintar los degradados.
  document.body.append(s('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }, s('defs', {}, defs())));
}
/** Sombra apoyada en el suelo, corrida hacia donde no da la luz. */
export const cast = (cx, cy, rx, ry, opacity = 1) => s('ellipse', { cx, cy, rx, ry, fill: 'url(#sombra)', opacity });
