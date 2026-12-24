/**
 * Convierte un mapa dibujado con texto en una red de vías.
 *
 *   T  túnel (uno)       o  estación
 *   ─ │ ╭ ╮ ╰ ╯  vía     ├ ┤ ┬ ┴  desvío: una entrada y dos salidas
 *
 * Todo se mide en casillas. Un tramo va de un desvío al siguiente (o a una estación) y parte en el
 * borde por donde el tren entra al desvío: así la curva del desvío es parte del tramo.
 */
export const DIRS = { E: [1, 0], S: [0, 1], W: [-1, 0], N: [0, -1] };
const ORDER = 'ESWN';
const OPPOSITE = { E: 'W', W: 'E', N: 'S', S: 'N' };
const OPEN = { '─': 'EW', '│': 'NS', '╭': 'ES', '╮': 'SW', '╰': 'EN', '╯': 'NW', '├': 'ESN', '┤': 'SWN', '┬': 'ESW', '┴': 'EWN' };
const ARC = Math.PI / 4;

/** Giro al pasar de una dirección a otra: -1 izquierda, 0 derecho, 1 derecha. */
const turnOf = (from, to) => [0, 1, null, -1][(ORDER.indexOf(to) - ORDER.indexOf(from) + 4) % 4];

export function parseMap(rows) {
  const cols = [...rows[0]].length;
  const cells = rows.map((r) => [...r]);
  const at = (x, y) => cells[y]?.[x] ?? '.';
  const fail = (msg, x, y) => { throw new Error(`${msg} en (${x}, ${y})`); };
  cells.forEach((r, y) => { if (r.length !== cols) fail(`Fila de ${r.length} casillas, se esperaban ${cols}`, 0, y); });

  const net = { cols, rows: rows.length, tunnel: null, stations: [], switches: [], edges: [] };
  const visited = new Set();
  const visit = (x, y) => {
    const key = `${x},${y}`;
    if (visited.has(key)) fail('La vía pasa dos veces', x, y);
    visited.add(key);
  };

  /** Sigue la vía desde el centro/borde de (x, y) saliendo hacia `dir`. Devuelve el id del tramo. */
  function follow(first, x, y, dir) {
    const edge = { id: net.edges.length, segs: [first], length: 0, to: null };
    net.edges.push(edge);
    for (;;) {
      x += DIRS[dir][0]; y += DIRS[dir][1];
      const ch = at(x, y);
      visit(x, y);
      if (ch === 'o') {
        edge.segs.push({ x, y, in: dir, out: dir, len: 0.5 });
        edge.to = { type: 'station', id: net.stations.length };
        net.stations.push({ id: net.stations.length, x, y, from: dir });
        break;
      }
      const open = OPEN[ch];
      if (!open?.includes(OPPOSITE[dir])) fail(`Vía cortada: «${ch}»`, x, y);
      const outs = [...open].filter((d) => d !== OPPOSITE[dir]);
      if (outs.length === 2) {
        const sw = { id: net.switches.length, x, y, heading: dir, exits: [] };
        net.switches.push(sw);
        edge.to = { type: 'switch', id: sw.id };
        outs.sort((a, b) => turnOf(dir, a) - turnOf(dir, b));
        for (const out of outs) {
          const turn = turnOf(dir, out);
          sw.exits.push({ dir: out, turn, edge: follow({ x, y, in: dir, out, len: turn ? ARC : 1 }, x, y, out) });
        }
        break;
      }
      edge.segs.push({ x, y, in: dir, out: outs[0], len: outs[0] === dir ? 1 : ARC });
      dir = outs[0];
    }
    edge.length = edge.segs.reduce((sum, s) => sum + s.len, 0);
    return edge.id;
  }

  for (let y = 0; y < rows.length; y++) for (let x = 0; x < cols; x++) {
    if (at(x, y) !== 'T') continue;
    if (net.tunnel) fail('Hay más de un túnel', x, y);
    const dirs = [...ORDER].filter((d) => OPEN[at(x + DIRS[d][0], y + DIRS[d][1])]?.includes(OPPOSITE[d]));
    if (dirs.length !== 1) fail('El túnel necesita una sola salida', x, y);
    net.tunnel = { x, y, dir: dirs[0] };
  }
  if (!net.tunnel) throw new Error('Falta el túnel');
  const { x, y, dir } = net.tunnel;
  visit(x, y);
  net.root = follow({ x, y, in: dir, out: dir, len: 0.5, fromCenter: true }, x, y, dir);
  cells.forEach((r, cy) => r.forEach((ch, cx) => {
    if (ch !== '.' && !visited.has(`${cx},${cy}`)) fail(`Vía suelta: «${ch}»`, cx, cy);
  }));

  // Estaciones a las que lleva cada salida.
  const reach = (edgeId) => {
    const { to } = net.edges[edgeId];
    if (to.type === 'station') return [to.id];
    return net.switches[to.id].exits.flatMap((e) => (e.reach = reach(e.edge)));
  };
  net.reach = reach(net.root);
  return net;
}

/** Punto y dirección a `d` casillas del inicio del tramo. */
export function pointAt(edge, d) {
  let i = 0;
  while (i < edge.segs.length - 1 && d > edge.segs[i].len) d -= edge.segs[i++].len;
  const s = edge.segs[i];
  const [ix, iy] = DIRS[s.in];
  const [ox, oy] = DIRS[s.out];
  if (s.in === s.out) {
    const k = d - (s.fromCenter ? 0 : 0.5);
    return { x: s.x + ix * k, y: s.y + iy * k, dx: ix, dy: iy };
  }
  const a = (d / s.len) * (Math.PI / 2);
  const cos = Math.cos(a), sin = Math.sin(a);
  return {
    x: s.x + (ox - ix) / 2 - (ox / 2) * cos + (ix / 2) * sin,
    y: s.y + (oy - iy) / 2 - (oy / 2) * cos + (iy / 2) * sin,
    dx: ox * sin + ix * cos, dy: oy * sin + iy * cos,
  };
}
