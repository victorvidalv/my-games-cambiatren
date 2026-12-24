import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMap, pointAt } from '../js/engine/track.js';
import { MAPS, COLORS, versionsOf } from '../js/engine/levels.js';

const near = (a, b, msg) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 1e-6, msg);
const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

test('lee un mapa mínimo y ordena las salidas de izquierda a derecha', () => {
  const net = parseMap(['....o', 'T───┤', '....o']);
  assert.equal(net.stations.length, 2);
  assert.deepEqual(net.switches[0].exits.map((e) => [e.dir, e.turn]), [['N', -1], ['S', 1]]);
  assert.equal(net.edges[net.root].length, 3.5);
});
test('rechaza vías cortadas, sueltas y mapas sin túnel', () => {
  assert.throws(() => parseMap(['T──.']), /cortada/);
  assert.throws(() => parseMap(['T──o', '─...']), /suelta/);
  assert.throws(() => parseMap(['.──o']), /túnel/);
});

MAPS.flatMap((_, i) => versionsOf(i).map((level, v) => ({ level, i, v }))).forEach(({ level, i, v }) => {
  const net = parseMap(level.map);
  const name = `mapa ${i + 1}${'ABCDE'[v]} (${level.name})`;
  test(`${name}: se llega a cada estación por un camino único`, () => {
    assert.equal(new Set(net.reach).size, net.stations.length);
    assert.equal(net.reach.length, net.stations.length);
    assert.equal(net.switches.length, net.stations.length - 1);
    assert.ok(net.stations.length <= 5 && COLORS.length === 5, 'cinco colores como máximo');
    for (const s of net.stations) {
      let edge = net.edges[net.root];
      while (edge.to.type === 'switch') edge = net.edges[net.switches[edge.to.id].exits.find((e) => e.reach.includes(s.id)).edge];
      near(pointAt(edge, edge.length), s, `el tramo termina en la estación ${s.id}`);
    }
  });
  test(`${name}: los trenes salen siempre del mismo lugar`, () => {
    assert.deepEqual([net.cols, net.rows, net.tunnel], [16, 9, { x: 0, y: 4, dir: 'E' }]);
  });
  test(`${name}: las curvas no dan saltos`, () => {
    for (const edge of net.edges) {
      let prev = pointAt(edge, 0);
      for (let d = 0.01; d <= edge.length; d += 0.01) {
        const p = pointAt(edge, d);
        assert.ok(Math.abs(Math.hypot(p.x - prev.x, p.y - prev.y) - 0.01) < 1e-3, `tramo ${edge.id} a ${d}`);
        prev = p;
      }
      if (edge.to.type === 'switch') for (const e of net.switches[edge.to.id].exits) near(pointAt(edge, edge.length), pointAt(net.edges[e.edge], 0));
    }
  });
  test(`${name}: desvíos y estaciones con espacio para el dedo`, () => {
    const spots = [net.tunnel, ...net.switches];
    spots.forEach((a, k) => spots.slice(k + 1).forEach((b) => assert.ok(cheb(a, b) >= 2, `${a.x},${a.y} y ${b.x},${b.y}`)));
    net.stations.forEach((a, k) => net.stations.slice(k + 1).forEach((b) => assert.ok(cheb(a, b) >= 2, `${a.x},${a.y} y ${b.x},${b.y}`)));
    assert.ok(net.edges[net.root].length >= 3.5, 'el primer desvío queda lejos del túnel');
  });
});
