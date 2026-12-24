/** Paisaje de perfil para el inicio y las pantallas entre niveles: cerros, vía y una locomotora con humo. */
import { s } from './dom.js';
import { loco } from './train-view.js';
import { PROPS } from './props.js';
import { createRng } from '../engine/rng.js';

/** Colores de cada paisaje visto de perfil: cielo, cerros del fondo y suelo. */
export const sky = (land) => (land.dark ? `color-mix(in srgb, ${land.ground} 72%, #000)` : `color-mix(in srgb, ${land.ground} 20%, #d2eaf7)`);
const W = 3200, SCALE = 2.7;

/** Una línea de cerros suaves, de alto `h` y largo de onda `w`. */
function hills(rng, base, h, w) {
  let d = `M0 100V${base}`;
  for (let x = 0; x < W; x += w) d += `Q${x + w * (0.3 + rng() * 0.4)} ${(base - h * (0.7 + rng() * 0.9)).toFixed(0)} ${x + w} ${(base - h * 0.12 * rng()).toFixed(0)}`;
  return `${d}V100z`;
}

/** `x` es dónde queda el tren, entre 0 y 3200. La vía está siempre a un cuarto del alto, desde abajo. */
export function scene(land, seed, color, x) {
  const rng = createRng(seed * 31 + 7), kinds = Object.keys(land.props);
  const row = (y, size, gap) => {
    const out = [];
    for (let px = gap * rng(); px < W; px += gap * (0.6 + rng() * 0.9)) out.push(s('g', { transform: `translate(${px.toFixed(0)} ${(y - size * 0.4 + rng() * 10).toFixed(0)}) scale(${(size * (0.8 + rng() * 0.4)).toFixed(0)})` }, PROPS[kinds[Math.floor(rng() * kinds.length)]]().filter(Boolean)));
    return out;
  };
  const far = land.dark ? `color-mix(in srgb, ${land.layers.at(-1)} 70%, ${land.ground})` : `color-mix(in srgb, ${land.layers.at(-1)} 65%, ${land.ground})`;
  const sleepers = Array.from({ length: W / 40 }, (_, i) => `M${i * 40 + 8} 8h22`).join('');
  // Cada capa deja una sombra corta sobre la de atrás, como en el tablero.
  const paper = (d, fill) => [s('path', { d, transform: 'translate(0 -7)', fill: '#12283c', opacity: land.dark ? 0.25 : 0.08 }), s('path', { d, fill })];
  const cloud = (px, py, k) => s('path.scene-cloud', { d: 'M0 0a26 26 0 0 1 8-50 40 40 0 0 1 74-14 34 34 0 0 1 52 22 21 21 0 0 1 2 42z', transform: `translate(${px} ${py}) scale(${k})`, fill: '#fff', opacity: land.dark ? 0.12 : 0.85 });
  return s('svg.scene', { viewBox: `0 -300 ${W} 400`, 'aria-hidden': 'true' },
    s('g', {}, [0, 1, 2, 3, 4, 5].map((i) => cloud(i * 560 + rng() * 260, -270 - rng() * 130, 0.7 + rng() * 0.6))),
    paper(hills(rng, -40, 150, 540), `color-mix(in srgb, ${far} 55%, ${sky(land)})`),
    paper(hills(rng, -22, 80, 400), far),
    row(-46, 62, 150),
    paper('M0-26Q800-40 1600-26T3200-26V100H0z', land.ground),
    row(-14, 96, 260),
    s('path', { d: `M0 0H${W}V20H0z`, fill: '#b9c4cc' }), s('path', { d: sleepers, stroke: '#8d7764', 'stroke-width': 9 }), s('path', { d: `M0 0H${W}`, stroke: '#4a5c6b', 'stroke-width': 6 }),
    s('g.scene-train', {}, s('g', { transform: `translate(${x} ${-42 * SCALE - 3}) scale(${SCALE * 100})` },
      [0, 1, 2].map((i) => s('circle.scene-puff', { cx: 0.25, cy: -0.5, r: 0.1, style: `animation-delay:${i * 0.7}s` })), loco(color))));
}
