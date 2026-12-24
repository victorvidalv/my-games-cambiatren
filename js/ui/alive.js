/**
 * Lo que se mueve en cada escenario, con el mismo papel recortado del suelo: olas, humo, brillos, un velero.
 * Son pocas piezas, de colores apagados y siempre por debajo de las vías, para que nada compita con los trenes.
 * El movimiento es solo CSS (css/landscapes.css). `--w` desfasa cada pieza para que no vayan todas a la vez.
 */
import { s } from './dom.js';
import { waves } from './terrain.js';

const at = (x, y, ...kids) => s('g', { transform: `translate(${x.toFixed(2)} ${y.toFixed(2)})` }, kids);
const wait = (rng, max = 6) => `--w:${(-rng() * max).toFixed(2)}s`;
const some = (rng, list, n) => [...list].sort(() => rng() - 0.5).slice(0, n);
/** Puntos al azar dentro de las manchas y a la vista. */
const inside = ({ rng, spots, cols, rows }, n, k = 0.5) => {
  const out = [];
  for (let i = 0; i < 400 && out.length < n; i++) {
    const x = rng() * (cols - 1), y = rng() * (rows - 1);
    if (spots.some((b) => b.inside(x, y, k)) && out.every((p) => Math.hypot(p.x - x, p.y - y) > 1.2)) out.push({ x, y });
  }
  return out;
};

/** Águila vista desde arriba, volando hacia arriba. */
const BIRD = 'M0-.3C.06-.24.07-.16.09-.1C.3-.2.52-.14.74.06L.6.05.58.13.48.08.44.16.34.1.1.12.05.24.14.4H-.14L-.05.24-.1.12-.34.1-.44.16-.48.08-.58.13-.6.05-.74.06C-.52-.14-.3-.2-.09-.1-.07-.16-.06-.24 0-.3z';

const PIECES = {
  /** Espuma que respira en la orilla y olas que se mecen en dos grupos. */
  sea: (c) => [
    // La máscara deja la espuma solo en la arena: si no, cruzaría el agua de la mancha vecina.
    s('mask', { id: 'orilla', maskUnits: 'userSpaceOnUse', x: -9, y: -9, width: 40, height: 40 }, s('rect', { x: -9, y: -9, width: 40, height: 40, fill: '#fff' }), c.spots.map((b) => s('path', { d: b.at(0.8), fill: '#000' }))),
    s('g', { mask: 'url(#orilla)' }, c.spots.map((b) => s('path.foam', { d: b.at(0.86), style: wait(c.rng) }))),
    [0, 1, 2].map((i) => s('path', { d: waves(c.rng, c.spots, c.cols, c.rows, 55), class: `swell swell-${i}` }))],
  boat: (c) => inside(c, 2, 0.42).map((p) => at(p.x, p.y, s('g.boat', { style: wait(c.rng) },
    s('path', { d: 'M-.3.16H.3L.2.3H-.2z', fill: '#8a6a52' }), s('path', { d: 'M-.02.1V-.42L-.3.1z', fill: '#fff' }), s('path', { d: 'M.04.1V-.32L.26.1z', fill: '#f3ead9' })))),
  ripple: (c) => inside(c, 6).map((p) => at(p.x, p.y, [0, 1].map((i) => s('ellipse.ring', { rx: 0.42, ry: 0.24, style: `--w:${(-c.rng() * 4 + i * 0.7).toFixed(2)}s` })))),
  butterfly: (c) => some(c.rng, c.items, 5).map((p) => at(p.x, p.y - 0.3, s('g.flutter', { style: wait(c.rng, 9) },
    s('path.wing', { d: 'M0 0C-.05-.16-.2-.16-.17-.03-.2.08-.06.12 0 0z', fill: '#fffdf4' }), s('path.wing', { d: 'M0 0C.05-.16.2-.16.17-.03.2.08.06.12 0 0z', fill: '#fff3cf' })))),
  smoke: (c) => some(c.rng, c.items.filter((t) => t.kind === 'house' || t.kind === 'crater'), 7).map((t) =>
    at(t.x + (t.kind === 'house' ? 0.16 * t.k : 0), t.y - (t.kind === 'house' ? 0.4 : 0.24) * t.k, [0, 1, 2].map((i) => s('circle.chimney', { r: 0.09, style: `--w:${(-i * 1.2 - c.rng() * 0.4).toFixed(2)}s` })))),
  beam: (c) => [0, 1, 2, 3].map((i) => s('path.beam', { d: 'M0-3H1.300L-3.200 14H-5.600z', transform: `translate(${(1.5 + i * (c.cols / 3.4)).toFixed(1)} 0)`, style: wait(c.rng, 9) })),
  tumble: (c) => [0.24, 0.68].map((k, i) => at(-3, c.rows * k, s('g.tumble', { style: `--go:${c.cols + 6}px;--w:${-i * 9}s` },
    s('g.tumble-hop', {}, s('path.tumble-ball', { d: 'M-.2 0A.2.2 0 1 1 .2 0 .2.2 0 1 1-.2 0M-.14-.12Q.1 0-.1.14M.12-.14Q-.1 0 .14.12M-.18.04Q0-.12.18.02' }))))),
  eagle: (c) => [[0.3, 0.3], [0.72, 0.7]].map(([x, y], i) => at(c.cols * x, c.rows * y, s('g.circling', { style: `--w:${-i * 8}s` },
    s('path', { d: BIRD, transform: 'translate(2 .55)', fill: '#5d3d2a', opacity: 0.2 }), s('path', { d: BIRD, transform: 'translate(1.6 0)', fill: '#7a5440' }), s('path', { d: 'M0-.3.05-.2 0-.14-.05-.2z', transform: 'translate(1.6 0)', fill: '#fff6e6' })))),
  sparkle: (c) => [...some(c.rng, c.items.filter((t) => t.kind === 'crystal' || t.kind === 'snowPine' || t.kind === 'goldStar'), 9), ...inside(c, 5, 0.8)].map((t) =>
    at(t.x + 0.08, t.y - 0.18, s('path.sparkle', { d: 'M0-.26Q.03-.03.22 0 .03.03 0 .26-.03.03-.22 0-.03-.03 0-.26z', style: wait(c.rng, 5) }))),
  lava: (c) => [
    c.spots.map((b) => s('path.lava', { d: b.at(0.3), style: wait(c.rng) })),
    inside(c, 9, 0.4).map((p) => at(p.x, p.y, s('circle.bubble', { r: 0.17, style: wait(c.rng, 4) })))],
  halo: (c) => c.items.filter((t) => t.kind === 'lantern').slice(0, 10).map((t) => at(t.x, t.y - 0.16 * t.k, s('circle.halo', { r: 0.62, style: wait(c.rng, 4) }))),
  comet: (c) => [0, 1].map((i) => at(c.cols * (0.35 + i * 0.4), c.rows * (0.05 + i * 0.3), s('path.comet', { d: 'M0 0 1.700-.75 1.660-.83z', style: `--w:${-i * 6 - 3}s` }))),
  balloon: (c) => [[0.3, 0.86], [0.86, 0.32]].map(([x, y], i) => at(c.cols * x, c.rows * y, s('g.balloon', { style: `--w:${-i * 4}s` },
    s('path', { d: 'M0 .3C-.55-.05-.5-.75 0-.75S.55-.05 0 .3z', fill: '#fffaf0' }), s('path', { d: 'M0 .3C-.2-.05-.2-.75 0-.75S.2-.05 0 .3z', fill: '#e9d9bd' }),
    s('path', { d: 'M-.08.28-.07.42M.08.28.07.42', stroke: '#8a6a52', 'stroke-width': 0.02 }), s('path', { d: 'M-.1.42H.1L.07.56H-.07z', fill: '#8a6a52' })))),
};

export const alive = (land, c) => s('g', {}, (land.life ?? []).map((kind) => s('g', {}, PIECES[kind](c).flat())));
