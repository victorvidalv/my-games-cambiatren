/** Reparte el paisaje del nivel en las casillas libres. Siempre igual para el mismo mapa. */
import { s, h } from './dom.js';
import { PROPS } from './props.js';
import { createRng } from '../engine/rng.js';
export function scenery(net, geo, land, seed) {
  const rng = createRng(seed * 977 + 13);
  const busy = new Set([`${net.tunnel.x},${net.tunnel.y}`]);
  for (const e of net.edges) for (const c of e.segs) busy.add(`${c.x},${c.y}`);
  const free = (x, y, r) => {
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (busy.has(`${x + i},${y + j}`)) return false;
    return true;
  };
  const kinds = Object.entries(land.props), total = kinds.reduce((n, [, w]) => n + w, 0);
  const pick = () => { let r = rng() * total; return kinds.find(([, w]) => (r -= w) < 0)?.[0] ?? kinds[0][0]; };
  const patches = s('g', { fill: land.patch }), items = [];
  for (let y = -3; y < net.rows + 3; y++) for (let x = -3; x < net.cols + 3; x++) {
    const p = geo.flip({ x: x + (rng() - 0.5) * 0.5, y: y + (rng() - 0.5) * 0.5 });
    if (rng() < 0.055) patches.append(s('ellipse', { cx: p.x, cy: p.y, rx: 1.6 + rng() * 1.6, ry: 0.8 + rng() * 0.7 }));
    if (free(x, y, 1) ? rng() < 0.5 : free(x, y, 0) && rng() < 0.08) items.push({ ...p, k: 0.7 + rng() * 0.35, kind: pick() });
  }
  items.sort((a, b) => a.y - b.y);
  return s('g', { 'aria-hidden': 'true' }, patches, items.map((t) =>
    s('g', { transform: `translate(${t.x.toFixed(2)} ${t.y.toFixed(2)}) scale(${t.k.toFixed(2)})` }, PROPS[t.kind]().filter(Boolean))));
}
/** Lo que flota sobre el paisaje: nieve, hojas, nubes… Son pocas piezas y las mueve solo CSS. */
export function air(kind) {
  const count = { none: 0, cloud: 4, aurora: 3, starry: 22 }[kind] ?? 14;
  const rng = createRng(count + kind.length);
  return h(`div.air.${kind}`, { 'aria-hidden': 'true' }, Array.from({ length: count }, () =>
    h('i', { style: `left:${(rng() * 100).toFixed(1)}%;top:${(rng() * 100).toFixed(1)}%;--t:${(7 + rng() * 9).toFixed(1)}s;--w:${(-rng() * 16).toFixed(1)}s;--k:${(0.6 + rng() * 0.8).toFixed(2)}` })));
}
