/** Paisaje de perfil para el inicio y las pantallas entre niveles: cerros, vía y una locomotora con humo. */
import { s } from './dom.js';
import { loco } from './train-view.js';
import { PROPS } from './props.js';
import { createRng } from '../engine/rng.js';

/** Colores de cada paisaje visto de perfil: cielo, cerros del fondo y suelo. */
export const sky = (land) => (land.dark ? `color-mix(in srgb, ${land.ground} 72%, #000)` : `color-mix(in srgb, ${land.ground} 20%, #d2eaf7)`);
/** El cielo de fondo: más hondo arriba y claro hacia el horizonte. */
export const heaven = (land) => (land.dark ? `linear-gradient(color-mix(in srgb, ${sky(land)} 78%, #02060c), ${sky(land)} 45%, color-mix(in srgb, ${sky(land)} 72%, ${land.layers.at(-1)}))` : `linear-gradient(color-mix(in srgb, ${sky(land)} 72%, #8cc4e6), ${sky(land)} 38%, color-mix(in srgb, ${sky(land)} 45%, #fffaf0) 74%)`);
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
  const paper = (d, fill) => [[-10, -6, -3].map((y) => s('path', { d, transform: `translate(0 ${y})`, fill: '#12283c', opacity: land.dark ? 0.1 : 0.03 })), s('path', { d, fill, stroke: land.dark ? '#ffffff26' : '#ffffff8c', 'stroke-width': 2.5 }), s('path', { d, fill: `url(#${land.dark ? 'loma-noche' : 'loma'})` })];
  // Pasto suelto en los cerros y en el borde de la vía.
  const tufts = (n, top, tall) => { let d = ''; for (let i = 0; i < n; i++) { const px = rng() * W, py = top + rng() * tall; d += `M${px.toFixed(0)} ${py.toFixed(0)}q-1-8-8-12m9 12q0-9 1-16m1 16q1-8 9-11`; } return d; };
  const cloud = (px, py, k) => s('path.scene-cloud', { d: 'M0 0a26 26 0 0 1 8-50 40 40 0 0 1 74-14 34 34 0 0 1 52 22 21 21 0 0 1 2 42z', transform: `translate(${px} ${py}) scale(${k})`, fill: 'url(#nube)', opacity: land.dark ? 0.13 : 0.95 });
  return s('svg.scene', { viewBox: `0 -300 ${W} 400`, 'aria-hidden': 'true' },
    s('g', {}, [0, 1, 2, 3, 4, 5].map((i) => cloud(i * 560 + rng() * 260, -270 - rng() * 130, 0.7 + rng() * 0.6))),
    paper(hills(rng, -40, 150, 540), `color-mix(in srgb, ${far} 55%, ${sky(land)})`),
    paper(hills(rng, -22, 80, 400), far),
    row(-46, 62, 150),
    paper('M0-26Q800-40 1600-26T3200-26V100H0z', land.ground),
    s('path', { d: tufts(110, 34, 60), fill: 'none', stroke: land.dark ? '#ffffff24' : '#1d314626', 'stroke-width': 2, 'stroke-linecap': 'round' }),
    row(-14, 96, 260),
    s('path', { d: `M0 26H${W}`, stroke: '#0d2133', 'stroke-width': 10, opacity: 0.14 }), s('path', { d: `M0 2H${W}V22H0z`, fill: '#c3cdd4' }), s('path', { d: `M0 21H${W}`, stroke: '#95a3ae', 'stroke-width': 4 }),
    ...[['#a3b0ba', 15, '.1 13 .1 21 .1 9'], ['#eff4f7', 18, '.1 17 .1 11 .1 25']].map(([stroke, y, dash]) => s('path', { d: `M0 ${y}H${W}`, stroke, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-dasharray': dash })),
    s('path', { d: sleepers, stroke: '#7b6350', 'stroke-width': 10 }), s('path', { d: sleepers, stroke: '#a88b70', 'stroke-width': 3, transform: 'translate(0 -3)' }),
    s('path', { d: `M0 3H${W}`, stroke: '#1a2a38', 'stroke-width': 4, opacity: 0.45 }), s('path', { d: `M0 0H${W}`, stroke: '#45566a', 'stroke-width': 6 }), s('path', { d: `M0-1.500H${W}`, stroke: '#e4ecf1', 'stroke-width': 1.8 }),
    s('g.scene-train', {}, s('ellipse', { cx: x + 6, cy: 1, rx: 165, ry: 11, fill: 'url(#sombra)' }), s('g', { transform: `translate(${x} ${-42 * SCALE - 3}) scale(${SCALE * 100})` },
      [0, 1, 2].map((i) => s('circle.scene-puff', { cx: 0.25, cy: -0.5, r: 0.1, style: `animation-delay:${i * 0.7}s` })), loco(color, land.loco))));
}
