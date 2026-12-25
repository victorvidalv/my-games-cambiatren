/**
 * De la red de vías a dibujos. En pantallas altas el tablero se traspone (x por y), así el mismo mapa
 * sirve en vertical y las casillas quedan más grandes.
 */
import { pointAt, DIRS } from '../engine/track.js';
export const geometry = (net, tall) => {
  const flip = ({ x, y }) => (tall ? { x: y, y: x } : { x, y });
  const place = (p) => {
    const { x, y } = flip(p);
    const [dx, dy] = tall ? [p.dy, p.dx] : [p.dx, p.dy];
    return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
  };
  const f = (n) => n.toFixed(3);
  const sample = (edge, gap, draw) => {
    const n = Math.max(1, Math.round(edge.length / gap));
    let out = '';
    for (let i = 0; i <= n; i++) out += draw(pointAt(edge, (edge.length * i) / n), i);
    return out;
  };
  const side = (p, k) => flip({ x: p.x - p.dy * k, y: p.y + p.dx * k });
  const line = (edge, k) => sample(edge, 0.1, (p, i) => { const q = side(p, k); return `${i ? 'L' : 'M'}${f(q.x)} ${f(q.y)}`; });
  return {
    cols: tall ? net.rows : net.cols, rows: tall ? net.cols : net.rows, flip, place,
    line: (edge) => line(edge, 0),
    /** Piedritas del balasto: tres hileras de puntos a cada lado (el punteado lo pone css/game.css). */
    gravel: (edge) => [0.285, 0.05, -0.2].map((k) => line(edge, k)).join(''),
    gravelUp: (edge) => [0.2, -0.05, -0.285].map((k) => line(edge, k)).join(''),
    rails: (edge) => line(edge, 0.13) + line(edge, -0.13),
    sleepers: (edge) => sample(edge, 0.25, (p) => { const a = side(p, 0.23), b = side(p, -0.23); return `M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}`; }),
    /** Aguja del desvío para un giro entre -1 y 1; los valores intermedios sirven para animarla. */
    needle: (sw, turn, reach = 0.44) => {
      const [hx, hy] = DIRS[sw.heading];
      const a = (turn * Math.PI) / 2;
      const ox = hx * Math.cos(a) - hy * Math.sin(a), oy = hy * Math.cos(a) + hx * Math.sin(a);
      const p = flip({ x: -hx * reach, y: -hy * reach }), q = flip({ x: ox * reach, y: oy * reach });
      return { d: `M${f(p.x)} ${f(p.y)}Q0 0 ${f(q.x)} ${f(q.y)}`, x: q.x, y: q.y, angle: (Math.atan2(q.y, q.x) * 180) / Math.PI };
    },
  };
};
