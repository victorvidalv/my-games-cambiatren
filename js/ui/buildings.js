/** El túnel de salida y las estaciones de llegada. */
import { s } from './dom.js';
import { PAINT } from './paint.js';
const ROCK = '#64788a', ROCK_DARK = '#4f6273', STONE = '#8b9aa6', JOINT = '#6b7b88', HOLE = '#0f1820';
const p = (d, fill, more) => s('path', { d, fill, ...more });

/**
 * Túnel en un cerro. Va en dos capas: `back` bajo los trenes y `front` encima, así el tren aparece desde
 * la mitad de la boca oscura. El cerro queda siempre derecho; la boca gira hacia donde sale la vía.
 */
export function tunnel(land, tall) {
  const turn = tall ? 'rotate(90)' : null;
  const cap = `color-mix(in srgb, ${land.ground} ${land.dark ? 25 : 8}%, #fff)`;
  const hill = tall
    ? [p('M-1.75.34-1.3-.35-.95-.55-.5-1.2-.1-.85.35-1.4.8-.75 1.15-.5 1.75.34z', ROCK), p('M.35-1.4.8-.75 1.15-.5 1.75.34H.9L.55-.5z', ROCK_DARK),
      p('M-.5-1.2-.1-.85.35-1.4.62-1.01.4-.85.22-.98 0-.62-.3-.86-.52-.72-.72-.88z', cap)]
    : [p('M.34.92H-1.12Q-1.32.92-1.27.7L-1.12-.35-.86-.62-.62-1.3-.38-1.02-.12-1.55.34-.86z', ROCK), p('M-.12-1.55.34-.86V.92H-.05L-.2-.55z', ROCK_DARK),
      p('M-.12-1.55.08-1.25-.03-1.1-.14-1.24-.24-1.08-.33-1.12-.38-1.02-.44-1.09-.56-.95-.72-1.02-.62-1.3-.38-1.02z', cap)];
  // Piedras del arco, en la mitad que queda delante del tren.
  const joints = [-0.8, -0.4, 0, 0.4, 0.8].map((k) => {
    const a = k * 1.35, x = -Math.cos(a), y = Math.sin(a);
    return `M${(0.34 + x * 0.32).toFixed(3)} ${(y * 0.56).toFixed(3)}L${(0.34 + x * 0.48).toFixed(3)} ${(y * 0.76).toFixed(3)}`;
  }).join('');
  return {
    back: s('g', { transform: turn }, s('ellipse', { cx: 0.34, cy: 0, rx: 0.42, ry: 0.76, fill: STONE }), s('ellipse', { cx: 0.34, cy: 0, rx: 0.28, ry: 0.56, fill: HOLE })),
    front: s('g', {}, hill, s('g', { transform: turn },
      p('M.35-.76A.49.76 0 0 0 .35.76z', STONE), p(joints, 'none', { stroke: JOINT, 'stroke-width': 0.035 }), p('M.35-.56A.33.56 0 0 0 .35.56z', HOLE))),
  };
}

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
