/**
 * La granja y sus animales, en una caja de 1 × 1 con la base cerca de y = .4, como los demás adornos (ver props.js).
 * Los animales pastan, se quedan quietos y de vez en cuando caminan un poco. Todo por debajo de las vías.
 */
import { s } from './dom.js';
const p = (d, fill, more) => s('path', { d, fill, ...more });
const line = (d, stroke, w) => s('path', { d, fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const dot = (cx, cy, r, fill) => s('circle', { cx, cy, r, fill });
const shade = (rx, cx = 0) => s('ellipse', { cx, cy: 0.41, rx, ry: 0.07, fill: '#000', opacity: 0.13 });

export const ANIMALS = {
  cow: () => [shade(0.42),
    line('M-.38-.08Q-.48.06-.43.2', '#fffaf0', 0.035), dot(-0.43, 0.22, 0.035, '#6a4a38'),
    line('M-.27.1V.38M-.15.14V.38M.13.14V.38M.25.1V.38', '#efe4d3', 0.085), line('M-.27.36V.38M-.15.36V.38M.13.36V.38M.25.36V.38', '#5c4a40', 0.085),
    p('M-.3-.16H.22Q.36-.16.36-.02V.08Q.36.2.22.2H-.26Q-.4.2-.4.06V-.04Q-.4-.16-.3-.16z', '#fffaf0'),
    p('M-.32-.16H-.1Q-.08.03-.23.03-.38.04-.39-.07-.38-.16-.32-.16zM.06.2Q.02.03.14.05.27.05.25.2z', '#6a4a38'),
    s('g.graze', {}, p('M.24-.16.36-.3Q.42-.34.5-.3L.58-.12Q.6-.02.5 0L.36.02z', '#fffaf0'), p('M.36-.3Q.42-.34.48-.31L.46-.16.36-.18z', '#6a4a38'), p('M.48-.1.58-.12Q.61-.01.5.01L.45 0z', '#e8b3a4'),
      line('M.38-.31.35-.4M.46-.32.49-.4', '#cdbb9f', 0.035), p('M.35-.27.24-.32.29-.21z', '#6a4a38'), dot(0.49, -0.19, 0.018, '#2d2520'))],
  horse: () => [shade(0.4),
    p('M-.34-.1Q-.52-.06-.48.22-.4.1-.32.04z', '#5e3f2d'),
    line('M-.25.06V.38M-.14.1V.38M.14.1V.38M.24.06V.38', '#8c5e40', 0.07), line('M-.25.35V.38M-.14.35V.38M.14.35V.38M.24.35V.38', '#4a3428', 0.075),
    p('M-.3-.14Q0-.09.18-.16.34-.16.33.02.3.16.14.15-.02.1-.18.15-.36.16-.36-.02-.36-.12-.3-.14z', '#a87450'),
    s('g.graze', {}, p('M.12-.1.3-.42Q.36-.5.44-.44L.6-.27Q.62-.17.52-.18L.42-.24.33.06z', '#a87450'), p('M.08-.13Q.14-.42.34-.5L.36-.42Q.22-.3.2-.08z', '#5e3f2d'), p('M.35-.45.36-.56.42-.45z', '#a87450'),
      p('M.45-.42.6-.27.56-.22.44-.35z', '#fff3e0', { opacity: 0.85 }), dot(0.43, -0.36, 0.017, '#2d2520'))],
  sheep: () => [shade(0.34),
    line('M-.15.16V.38M-.06.18V.38M.1.18V.38M.18.16V.38', '#5d5148', 0.055),
    ...[[-0.2, 0.05, 0.13], [-0.1, -0.07, 0.15], [0.07, -0.08, 0.15], [0.17, 0.04, 0.14], [-0.05, 0.11, 0.15], [0.1, 0.11, 0.13]].map(([x, y, r]) => dot(x, y, r, '#fffcf4')),
    s('g.graze', {}, p('M.22-.13Q.36-.18.4-.02.42.1.33.1.22.08.22-.13z', '#5d5148'), dot(0.25, -0.12, 0.075, '#fffcf4'), line('M.23-.05.17 0', '#5d5148', 0.05), dot(0.345, -0.04, 0.016, '#fff'))],
};
/** Granero, silo, cerco y fardos. */
export const farm = () => [
  shade(0.95, 0.05),
  p('M.5-.5Q.5-.72.67-.72T.84-.5V.4H.5z', '#c9ced0'), p('M.5-.5Q.5-.72.67-.72T.84-.5z', '#94a1a8'), line('M.5-.24H.84M.5.02H.84', '#adb6bb', 0.025),
  p('M-.55-.12-.4-.44-.08-.66.24-.44.39-.12V.4H-.55z', '#b57a63'), p('M-.63-.08-.45-.49-.08-.75.29-.49.47-.08.37-.04.21-.41-.08-.61-.37-.41-.53-.04z', '#7f5a4b'),
  p('M-.26-.02H.1V.4H-.26z', '#fff4e2'), p('M-.22.02H.06V.4H-.22z', '#99634f'), line('M-.22.02.06.4M.06.02-.22.4', '#fff4e2', 0.035), p('M-.16-.36H0V-.2H-.16z', '#fff4e2'), p('M-.13-.33H-.03V-.23H-.13z', '#6b4b3f'),
  line('M-1.02.2H-.62M-1.02.32H-.62M-1 .12V.4M-.82.12V.4M-.64.12V.4', '#fff8ea', 0.04),
  ...[[0.98, 0.3], [0.62, 0.32]].flatMap(([x, y]) => [dot(x, y, 0.12, '#e2bb63'), s('circle', { cx: x, cy: y, r: 0.065, fill: 'none', stroke: '#c39a45', 'stroke-width': 0.025 })])];

/** Elige dónde van: casillas libres de vías y a la vista, separadas entre sí. Devuelve también a qué adornos hay que hacerles lugar. */
export function settle(land, rng, clear, dry, cols, rows) {
  const places = [];
  for (let y = 1; y < rows - 1; y++) for (let x = 1; x < cols - 1; x++) if (clear(x, y, 1) && dry(x, y)) places.push({ x, y, order: rng() });
  places.sort((a, b) => a.order - b.order);
  const out = [], put = (kind, room) => {
    const at = places.find((c) => out.every((o) => Math.hypot(o.x - c.x, o.y - c.y) >= (room + o.room) / 1.5));
    if (at) out.push({ kind, room, x: at.x, y: at.y, flip: rng() < 0.5 });
  };
  if (land.farm) put('farm', 1.5);
  for (const [kind, n] of Object.entries(land.animals ?? {})) for (let i = 0; i < n; i++) put(kind, 0.85);
  return out;
}
export const herd = (homes, rng) => homes.filter((o) => o.kind !== 'farm').map((o) =>
  s('g', { transform: `translate(${o.x} ${o.y}) scale(${o.flip ? -0.8 : 0.8} .8)` }, s('g.wander', { style: `--w:${(-rng() * 26).toFixed(1)}s` }, ANIMALS[o.kind]())));
