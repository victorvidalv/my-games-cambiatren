/** El suelo, como papel recortado: manchas orgánicas en capas, cada una con su sombra, y trazos finos encima. */
import { s } from './dom.js';

const n2 = (n) => n.toFixed(2);
/** Curva cerrada y suave que pasa entre los puntos. */
function smooth(points) {
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(points.at(-1), points[0]);
  return `M${n2(start[0])} ${n2(start[1])}${points.map((p, i) => { const m = mid(p, points[(i + 1) % points.length]); return `Q${n2(p[0])} ${n2(p[1])} ${n2(m[0])} ${n2(m[1])}`; }).join('')}z`;
}

/** Una mancha: su radio cambia con el ángulo. `at(k)` da el borde a escala k e `inside` dice si un punto cae en ella. */
function blob(rng, x, y, r) {
  const a = rng() * 6.28, b = rng() * 6.28, wide = 1.15 + rng() * 0.45;
  const radius = (t) => r * (1 + 0.16 * Math.sin(2 * t + a) + 0.1 * Math.sin(3 * t + b) + 0.05 * Math.sin(5 * t + a));
  return {
    x, y, r, wide,
    at: (k) => smooth(Array.from({ length: 18 }, (_, i) => { const t = (i / 18) * 6.283, q = radius(t) * k; return [x + Math.cos(t) * q * wide, y + Math.sin(t) * q]; })),
    /** El borde a escala k, solo en los tramos donde `free(x, y)`. Así se recorta sin máscara, que en Safari redibuja la pantalla entera en cada cuadro. */
    shore: (k, free) => {
      let d = '', on = false;
      for (let i = 0; i <= 96; i++) {
        const t = (i / 96) * 2 * Math.PI, q = radius(t) * k, px = x + Math.cos(t) * q * wide, py = y + Math.sin(t) * q, ok = free(px, py);
        if (ok) d += `${on ? 'L' : 'M'}${n2(px)} ${n2(py)}`;
        on = ok;
      }
      return d;
    },
    inside: (px, py, k = 1) => { const dx = (px - x) / wide, dy = py - y; return Math.hypot(dx, dy) < radius(Math.atan2(dy, dx)) * k; },
  };
}

/** Busca los huecos grandes entre las vías: ahí van las manchas, así el paisaje acompaña al trazado. */
export function blobs(rng, busy, cols, rows, count = 5) {
  const far = [...busy], out = [];
  for (let i = 0; i < count; i++) {
    let best = null;
    for (let k = 0; k < 90; k++) {
      const x = -1.5 + rng() * (cols + 2), y = -1.5 + rng() * (rows + 2);
      const room = Math.min(3.6, ...far.map(([bx, by]) => Math.hypot(bx - x, by - y)));
      if (!best || room > best.room) best = { x, y, room };
    }
    out.push(blob(rng, best.x, best.y, 0.9 + best.room * 0.78));
    for (let t = 0; t < 6.28; t += 0.8) far.push([best.x + Math.cos(t) * best.room * 0.9, best.y + Math.sin(t) * best.room * 0.7]);
  }
  return out;
}

const stroke = (d, color, w, more) => s('path', { d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...more });

/** Olas: no van en el suelo fijo, porque se mueven (ver alive.js). */
export const waves = (rng, spots, cols, rows, count) => {
  let d = '';
  for (let i = 0; i < count; i++) { const x = -2 + rng() * (cols + 3), y = -2 + rng() * (rows + 3); if (spots.some((b) => b.inside(x, y, 0.56))) d += `M${n2(x)} ${n2(y)}q.12-.12.24 0t.24 0`; }
  return d;
};
/** Trazos finos de cada paisaje. Son pocos y suaves: dan textura sin competir con los trenes. */
function marks(kind, rng, land, spots, free, cols, rows) {
  const light = land.dark ? '#ffffff1f' : '#ffffff9c', shade = land.dark ? '#ffffff1c' : '#1d314624';
  const scatter = (count, ok, draw) => { let d = ''; for (let i = 0; i < count; i++) { const x = -2 + rng() * (cols + 3), y = -2 + rng() * (rows + 3); if (ok(x, y)) d += draw(x, y); } return d; };
  const deep = (x, y) => spots.some((b) => b.inside(x, y, 0.62));
  // Matas de pasto: hojas finas y curvas, unas en sombra y otras a la luz.
  if (kind === 'tuft') return s('g', {}, [[90, shade], [70, light]].map(([n, color]) => stroke(scatter(n, free, (x, y) => `M${n2(x)} ${n2(y)}q-.01-.08-.08-.13M${n2(x + 0.02)} ${n2(y)}q0-.1.01-.19M${n2(x + 0.04)} ${n2(y)}q.01-.08.09-.12`), color, 0.024)),
    s('path', { d: scatter(120, free, (x, y) => `M${n2(x)} ${n2(y)}h.001`), stroke: light, 'stroke-width': 0.045, 'stroke-linecap': 'round' }));
  if (kind === 'dune') {
    // Cada duna: el filo claro y, justo debajo, su lado en sombra.
    const d = scatter(60, () => true, (x, y) => { const w = 0.7 + rng() * 1.1; return `M${n2(x)} ${n2(y)}q${n2(w / 2)}-.26 ${n2(w)} 0`; });
    return s('g', {}, stroke(d, shade, 0.05, { transform: 'translate(.02 .05)', opacity: 0.6 }), stroke(d, light, 0.035));
  }
  if (kind === 'crack') return stroke(scatter(46, deep, (x, y) => `M${n2(x)} ${n2(y)}l.3.14.22-.1.3.2M${n2(x + 0.3)} ${n2(y + 0.14)}l.06.24`), light, 0.035);
  if (kind === 'row') return s('g', {}, spots.map((b) => {
    let d = '';
    for (let y = -0.62; y <= 0.62; y += 0.42 / b.r) { const w = Math.sqrt(1 - y * y) * 0.7 * b.r * b.wide; d += `M${n2(b.x - w)} ${n2(b.y + y * b.r)}q${n2(w)}-.3 ${n2(w * 2)} 0`; }
    const dots = { 'stroke-dasharray': '.01 .24' };
    return s('g', {}, stroke(d, '#12283c', 0.15, { ...dots, opacity: 0.14, transform: 'translate(.03 .06)' }), stroke(d, '#8b9a4c', 0.15, dots), stroke(d, '#b4c273', 0.07, { ...dots, transform: 'translate(-.02 -.03)' }));
  }));
  return null;
}

/** Curvas finas dentro de cada mancha, como las vetas de un papel o las líneas de un mapa. */
const contours = (land, spots) => stroke(spots.flatMap((b) => [0.72, 0.5].map((k) => b.at(k))).join(''), land.dark ? '#ffffff12' : '#ffffff40', 0.022);

/**
 * Cada capa se arma con todas sus manchas juntas: primero las sombras, después el filo claro y al final el color.
 * Así dos manchas que se tocan se funden en una sola, sin líneas cruzadas.
 */
export function terrain(rng, land, spots, free, cols, rows) {
  const steps = land.layers.length, drop = land.dark ? 0.13 : 0.05, rim = land.dark ? '#ffffff24' : '#ffffffa6';
  const layers = land.layers.map((color, i) => {
    const d = spots.map((b) => b.at(1 - (i / steps) * 0.62)).join('');
    return s('g', {}, [0.05, 0.1, 0.16].map((y) => s('path', { d, transform: `translate(${y * 0.45} ${y})`, fill: '#12283c', opacity: drop })),
      s('path', { d, fill: rim, stroke: rim, 'stroke-width': land.water && i ? 0.1 : 0.055, 'stroke-linejoin': 'round' }), s('path', { d, fill: color }));
  });
  const box = { x: -5, y: -5, width: cols + 9, height: rows + 9 };
  return s('g', {}, layers, land.water || land.marks === 'dune' ? null : contours(land, spots), marks(land.marks, rng, land, spots, free, cols, rows), s('rect', { ...box, fill: 'url(#luz-suelo)', opacity: land.dark ? 0.55 : 1 }));
}
