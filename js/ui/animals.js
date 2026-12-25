/**
 * La granja y sus animales, en una caja de 1 × 1 con la base cerca de y = .4, como los demás adornos (ver props.js).
 * Los animales pastan, se quedan quietos y de vez en cuando caminan un poco. Todo por debajo de las vías.
 */
import { s } from './dom.js';
import { cast } from './light.js';
const p = (d, fill, more) => s('path', { d, fill, ...more });
const line = (d, stroke, w, opacity) => s('path', { d, fill: 'none', stroke, opacity, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const dot = (cx, cy, r, fill) => s('circle', { cx, cy, r, fill });
const shade = (rx, cx = 0) => cast(cx + 0.03, 0.4, rx * 1.2, 0.1);

export const ANIMALS = {
  cow: () => [shade(0.42),
    line('M-.38-.08Q-.48.06-.43.2', '#e6d8c2', 0.03), dot(-0.43, 0.22, 0.035, '#6a4a38'),
    line('M-.17.1V.36M.23.1V.36', '#cdbda6', 0.075), line('M-.17.35V.38M.23.35V.38', '#483930', 0.08), line('M-.28.1V.37M.12.12V.37', '#f1e6d6', 0.08), line('M-.28.36V.385M.12.36V.385', '#5c4a40', 0.085),
    p('M-.12.19Q-.06.27.02.19z', '#eab7a9'),
    p('M-.3-.16H.22Q.36-.16.36-.02V.08Q.36.2.22.2H-.26Q-.4.2-.4.06V-.04Q-.4-.16-.3-.16z', '#fffaf0'), p('M-.4.05Q0 .13.36.03V.08Q.36.2.22.2H-.26Q-.4.2-.4.06z', '#e2d5c1'),
    p('M-.32-.16H-.1Q-.08.03-.23.03-.38.04-.39-.07-.38-.16-.32-.16zM.06.2Q.02.03.14.05.27.05.25.2z', '#6a4a38'), line('M-.3-.14H.2', '#ffffff', 0.02, 0.8), line('M-.33-.13H-.13', '#8a6650', 0.02),
    s('g.graze', {}, line('M.38-.31.35-.4M.46-.32.49-.4', '#cdbb9f', 0.035), p('M.24-.16.36-.3Q.42-.34.5-.3L.58-.12Q.6-.02.5 0L.36.02z', '#fffaf0'), p('M.27-.11.36.02 .5 0Q.6-.02.58-.12L.55-.08.38-.05z', '#e2d5c1'), p('M.36-.3Q.42-.34.48-.31L.46-.16.36-.18z', '#6a4a38'), p('M.48-.1.58-.12Q.61-.01.5.01L.45 0z', '#eab0a1'), dot(0.555, -0.055, 0.01, '#a86f62'),
      p('M.35-.27.24-.32.29-.21z', '#573a2b'), dot(0.49, -0.19, 0.02, '#2d2520'), dot(0.485, -0.197, 0.006, '#fff'))],
  horse: () => [shade(0.4),
    p('M-.34-.1Q-.52-.06-.48.22-.4.1-.32.04z', '#5e3f2d'), line('M-.38-.05Q-.46.0-.45.13', '#7d5740', 0.014),
    line('M-.15.1V.36M.25.06V.36', '#7d5237', 0.06), line('M-.15.35V.38M.25.35V.38', '#3b2a20', 0.068), line('M-.26.06V.37M.14.1V.37', '#9c6a48', 0.068), line('M-.26.29V.33M.14.29V.33', '#fff3e0', 0.066), line('M-.26.355V.385M.14.355V.385', '#4a3428', 0.075),
    p('M-.3-.14Q0-.09.18-.16.34-.16.33.02.3.16.14.15-.02.1-.18.15-.36.16-.36-.02-.36-.12-.3-.14z', '#ad7852'), p('M-.36.01Q-.1.07.05.03.24.08.33.0.3.16.14.15-.02.1-.18.15-.36.16-.36.01z', '#8f5f40'), line('M-.29-.12Q-.05-.08.12-.12', '#c8956c', 0.02),
    s('g.graze', {}, p('M.35-.45.36-.56.42-.45z', '#8f5f40'), p('M.12-.1.3-.42Q.36-.5.44-.44L.6-.27Q.62-.17.52-.18L.42-.24.33.06z', '#ad7852'), p('M.33.06.42-.24.52-.18Q.6-.17.6-.24L.5-.24.4-.32.24 0z', '#8f5f40'), p('M.08-.13Q.14-.42.34-.5L.36-.42Q.22-.3.2-.08z', '#5e3f2d'), line('M.14-.18Q.2-.36.31-.44', '#7d5740', 0.014),
      p('M.45-.42.6-.27.56-.22.44-.35z', '#fff3e0', { opacity: 0.85 }), dot(0.43, -0.36, 0.019, '#2d2520'), dot(0.425, -0.367, 0.006, '#fff'), dot(0.575, -0.225, 0.009, '#4a3428'))],
  sheep: () => [shade(0.34),
    line('M-.06.18V.37M.18.16V.37', '#463c35', 0.05), line('M-.15.16V.38M.1.18V.38', '#5d5148', 0.055),
    ...[[-0.2, 0.07, 0.13], [-0.05, 0.12, 0.15], [0.1, 0.12, 0.13], [0.18, 0.05, 0.14]].map(([x, y, r]) => dot(x, y, r, '#e0d8c8')),
    ...[[-0.21, 0.03, 0.125], [-0.1, -0.08, 0.145], [0.07, -0.09, 0.145], [0.16, 0.01, 0.13], [-0.04, 0.06, 0.15]].map(([x, y, r]) => dot(x, y, r, '#fffcf4')),
    line('M-.2.0q.04-.05.09-.01M-.05-.12q.05-.04.1.0M.02.03q.05-.04.1.0M-.1.1q.04-.04.09 0', '#e0d8c8', 0.018),
    s('g.graze', {}, line('M.23-.05.17 0', '#463c35', 0.05), p('M.22-.13Q.36-.18.4-.02.42.1.33.1.22.08.22-.13z', '#5d5148'), p('M.4-.02Q.42.1.33.1.27.09.24.03.34.05.4-.02z', '#463c35'), dot(0.25, -0.13, 0.075, '#fffcf4'), dot(0.345, -0.04, 0.019, '#fff'), dot(0.35, -0.036, 0.009, '#2d2520'))],
};
/** Granero, silo, cerco y fardos. */
export const farm = () => [
  cast(0.08, 0.41, 1.15, 0.13),
  p('M.5-.5Q.5-.72.67-.72T.84-.5V.4H.5z', '#cdd3d6'), p('M.72-.71Q.84-.68.84-.5V.4H.72z', '#a4aeb4'), p('M.53-.48H.58V.38H.53z', '#eef2f4'), p('M.48-.5Q.5-.74.67-.74T.86-.5z', '#8b99a1'), p('M.5-.52Q.53-.7.65-.72.58-.62.57-.52z', '#b3bec5'), line('M.5-.24H.84M.5.02H.84M.5.24H.84', '#9aa5ac', 0.02),
  p('M-.55-.12-.4-.44-.08-.66.24-.44.39-.12V.4H-.55z', '#bb7f67'), p('M.2-.47.24-.44.39-.12V.4H.2z', '#97614d'), line('M-.45-.1V.39M-.35-.3V.39M.15-.3V.39M.29-.2V.39', '#a26a54', 0.014), p('M-.55.34H.39V.4H-.55z', '#8c8379'),
  p('M-.55-.08-.4-.4-.08-.62.24-.4.39-.08V-.02L.22-.35-.08-.55-.38-.35-.55-.02z', '#6d3f30', { opacity: 0.45 }),
  p('M-.63-.08-.45-.49-.08-.75.29-.49.47-.08.37-.04.21-.41-.08-.61-.37-.41-.53-.04z', '#7f5a4b'), line('M-.6-.1-.43-.475-.08-.72', '#a88070', 0.022),
  p('M-.27-.03H.11V.4H-.27z', '#fff4e2'), p('M-.22.02H.06V.4H-.22z', '#8f5a47'), line('M-.22.02.06.4M.06.02-.22.4M-.08.02V.4', '#fff4e2', 0.03),
  p('M-.17-.37H.01V-.19H-.17z', '#fff4e2'), p('M-.13-.33H-.03V-.23H-.13z', '#5b3c31'), line('M-.08-.33V-.23', '#fff4e2', 0.014),
  line('M-1.02.22H-.62M-1.02.34H-.62', '#d9cdb8', 0.04), line('M-1.02.2H-.62M-1.02.32H-.62M-1 .12V.4M-.82.12V.4M-.64.12V.4', '#fff8ea', 0.036),
  ...[[0.98, 0.3], [0.62, 0.32]].flatMap(([x, y]) => [dot(x + 0.03, y + 0.012, 0.115, '#c0933f'), dot(x, y, 0.115, '#e6c06a'), ...[0.08, 0.045].map((r) => s('circle', { cx: x, cy: y, r, fill: 'none', stroke: '#c39a45', 'stroke-width': 0.016 })), line(`M${x - 0.08} ${y - 0.06}Q${x - 0.03} ${y - 0.11} ${x + 0.03} ${y - 0.1}`, '#f6dc9b', 0.018)])];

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
