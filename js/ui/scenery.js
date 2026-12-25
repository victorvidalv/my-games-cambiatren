/**
 * El paisaje del nivel, siempre igual para el mismo mapa. Devuelve dos capas: `ground`, el suelo y los adornos, que no
 * se mueven y el navegador dibuja una sola vez; y `life`, lo poco que se mueve (ver alive.js).
 */
import { s, h } from './dom.js';
import { PROPS } from './props.js';
import { blobs, terrain } from './terrain.js';
import { alive } from './alive.js';
import { farm, herd, settle } from './animals.js';
import { createRng } from '../engine/rng.js';

export function scenery(net, geo, land, seed) {
  const rng = createRng(seed * 977 + 13), cells = [net.tunnel, ...net.edges.flatMap((e) => e.segs)].map((c) => geo.flip(c));
  const key = (x, y) => `${x},${y}`, busy = new Set(cells.map((c) => key(c.x, c.y)));
  const clear = (x, y, r) => {
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (busy.has(key(x + i, y + j))) return false;
    return true;
  };
  const spots = blobs(rng, cells.map((c) => [c.x, c.y]), geo.cols, geo.rows);
  const dry = (x, y) => !land.water || !spots.some((b) => b.inside(x, y, 0.95));
  const kinds = Object.entries(land.props), total = kinds.reduce((n, [, w]) => n + w, 0);
  const pick = () => { let r = rng() * total; return kinds.find(([, w]) => (r -= w) < 0)?.[0] ?? kinds[0][0]; };
  // Los adornos van en grupos, con claros entre medio, en vez de repartidos parejo.
  const a = rng() * 6, b = rng() * 6, grove = (x, y) => Math.sin(x * 0.85 + a) * Math.cos(y * 0.95 + b) + Math.sin((x + y) * 0.5 + b) * 0.5;
  const items = [];
  for (let y = -3; y < geo.rows + 3; y++) for (let x = -3; x < geo.cols + 3; x++) {
    if (!clear(x, y, 1)) continue;
    const g = grove(x, y), main = kinds[0][0];
    const many = g > 0.55 ? 2 : g > -0.1 ? 1 : rng() < 0.16 ? 1 : 0;
    for (let i = 0; i < many; i++) {
      const p = { x: x + (rng() - 0.5) * 0.8, y: y + (rng() - 0.5) * 0.7 };
      if (dry(p.x, p.y)) items.push({ ...p, k: (many === 2 ? 0.85 : 0.7) + rng() * 0.35, kind: g > 0.55 && rng() < 0.7 ? main : pick() });
    }
  }
  // La granja y los animales se instalan al final y los adornos les hacen lugar.
  const homes = settle(land, rng, clear, dry, geo.cols, geo.rows), open = items.filter((t) => homes.every((o) => Math.hypot(o.x - t.x, o.y - t.y) > o.room));
  items.splice(0, items.length, ...open);
  for (const o of homes) if (o.kind === 'farm') items.push({ x: o.x, y: o.y, k: 0.95, kind: 'farm' });
  items.sort((p, q) => p.y - q.y);
  const free = (x, y) => clear(Math.round(x), Math.round(y), 0) && dry(x, y);
  const shades = createRng(seed + 5), tone = () => shades(); // aparte, para que las formas de los adornos no cambien el reparto
  const ground = s('g', {}, terrain(rng, land, spots, free, geo.cols, geo.rows), items.map((t) =>
    s('g', { transform: `translate(${t.x.toFixed(2)} ${t.y.toFixed(2)}) scale(${t.k.toFixed(2)})` }, (t.kind === 'farm' ? farm : PROPS[t.kind])(tone, land.dark).filter(Boolean))));
  const life = alive(land, { rng, spots, items, cols: geo.cols, rows: geo.rows });
  life.append(...herd(homes, rng));
  return { ground, life };
}

/** Lo que flota sobre el paisaje: nieve, hojas, gaviotas… Son pocas piezas y las mueve solo CSS. */
export function air(kind, shades = false) {
  const count = { none: 0, cloud: 4, aurora: 3, starry: 22, gull: 3 }[kind] ?? 12;
  const rng = createRng(count + kind.length);
  return h(`div.air.${kind}`, { 'aria-hidden': 'true' }, shades && [0, 1].map((i) => h('span.shade', { style: `top:${i * 46 - 4}%;--w:${-i * 23 - 9}s` })), Array.from({ length: count }, () =>
    h('i', { style: `left:${(rng() * 100).toFixed(1)}%;top:${(rng() * 100).toFixed(1)}%;--t:${(7 + rng() * 9).toFixed(1)}s;--w:${(-rng() * 16).toFixed(1)}s;--k:${(0.6 + rng() * 0.8).toFixed(2)}` })));
}
