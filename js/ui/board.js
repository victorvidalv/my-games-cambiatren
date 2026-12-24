/** El tablero: dibuja vías, desvíos, estaciones y trenes, y avisa cuando se toca un desvío. */
import { s, calm } from './dom.js';
import { geometry } from './board-geometry.js';
import { scenery } from './scenery.js';
import { PAINT, symbol } from './symbols.js';
import { DIRS } from '../engine/track.js';
import { trainView, beam, LENGTH } from './train-view.js';

const PUFF_EVERY = 0.19; // segundos entre bocanadas de humo
const put = (el, p, turn) => el.setAttribute('transform', `translate(${p.x.toFixed(3)} ${p.y.toFixed(3)})${turn ? ` rotate(${p.angle.toFixed(1)})` : ''}`);

export function createBoard(game, { tall, land, onSwitch }) {
  const { net } = game;
  const geo = geometry(net, tall);
  const layer = { smoke: s('g'), trains: s('g'), effects: s('g') };

  const track = s('g', { 'aria-hidden': 'true' });
  const all = (fn) => net.edges.map(fn).join('');
  track.append(
    s('path.bed', { d: all(geo.line) }), s('path.sleepers', { d: all(geo.sleepers) }), s('path.rails', { d: all(geo.rails) }));

  const switches = net.switches.map((sw) => {
    const turns = sw.exits.map((e) => e.turn);
    const needle = s('path.needle'), tip = s('path.needle-tip', { d: 'M.13 0-.09-.17V.17z' });
    const body = s('g.switch-body', {}, s('circle.switch-disc', { r: 0.6 }),
      turns.map((t) => s('path.switch-ghost', { d: geo.needle(sw, t).d })), needle, tip);
    const el = s('g.switch', { role: 'button', tabindex: 0, 'aria-label': `Desvío ${sw.id + 1}`,
      on: { keydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSwitch(sw.id); } } } }, body);
    put(el, geo.flip(sw));
    let now = turns[game.switches[sw.id]], raf = 0;
    const draw = () => {
      const n = geo.needle(sw, now, 0.4);
      needle.setAttribute('d', n.d);
      put(tip, n, true);
    };
    draw();
    return { el, turn() {
      const from = now, to = turns[game.switches[sw.id]], t0 = performance.now();
      cancelAnimationFrame(raf);
      const tick = (t) => {
        const k = calm() ? 1 : Math.min(1, Math.max(0, t - t0) / 130);
        now = from + (to - from) * (1 - (1 - k) ** 3);
        draw();
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      tick(t0 + 16);
      if (!calm()) body.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 200, easing: 'ease-out' });
    } };
  });

  const stations = net.stations.map((st) => {
    const color = game.stationColors[st.id], paint = PAINT[color];
    const body = s('g.station-body', {},
      s('rect', { x: -0.62, y: -0.56, width: 1.24, height: 1.24, rx: 0.3, fill: '#9fb3c1' }),
      s('rect', { x: -0.62, y: -0.62, width: 1.24, height: 1.24, rx: 0.3, fill: '#fff' }),
      s('rect', { x: -0.5, y: -0.5, width: 1, height: 1, rx: 0.2, fill: paint.dark }),
      s('rect', { x: -0.5, y: -0.5, width: 1, height: 0.93, rx: 0.2, fill: paint.fill }), symbol(color, 0.29));
    const el = s('g.station', { role: 'img', 'aria-label': `Estación ${color}` }, body);
    put(el, geo.flip(st));
    return { el, body };
  });

  const t = net.tunnel;
  const mouth = geo.place({ x: t.x, y: t.y, ...Object.fromEntries([['dx', { E: 1, W: -1 }[t.dir] ?? 0], ['dy', { S: 1, N: -1 }[t.dir] ?? 0]]) });
  const tunnel = s('g.tunnel', { 'aria-hidden': 'true' },
    s('path', { d: 'M.42-.66C.15-.98-.4-1-.72-.72-1.05-.42-1.02.4-.74.7-.42 1 .15.98.42.66z', fill: '#5d7284' }),
    s('path', { d: 'M.2-.6C0-.82-.42-.82-.64-.58-.88-.3-.86.3-.64.56-.42.8 0 .8.2.6.3.4.3-.4.2-.6z', fill: `color-mix(in srgb, ${land.ground} ${land.dark ? 12 : 45}%, #fff)` }),
    s('path', { d: 'M-.5-.42C-.66-.2-.66.18-.5.4', fill: 'none', stroke: '#fff', opacity: 0.7, 'stroke-width': 0.09, 'stroke-linecap': 'round' }),
    s('rect', { x: 0.3, y: -0.5, width: 0.2, height: 1, rx: 0.08, fill: '#33475a' }),
    s('rect', { x: 0.4, y: -0.33, width: 0.1, height: 0.66, fill: '#121d28' }));
  put(tunnel, mouth, true);

  const pad = 0.8;
  const svg = s('svg.board', { viewBox: `${-pad} ${-pad} ${geo.cols - 1 + pad * 2} ${geo.rows - 1 + pad * 2}`, 'aria-label': 'Tablero de vías' }, beam(),
    scenery(net, geo, land, game.level + 1), track, switches.map((x) => x.el), layer.trains, layer.smoke, tunnel, stations.map((x) => x.el), layer.effects);

  /** El toque busca el desvío más cercano: no hace falta apuntar al centro. */
  svg.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    let best = null;
    for (const sw of net.switches) {
      const c = geo.flip(sw), d = Math.hypot(c.x - p.x, c.y - p.y);
      if (d < 1.1 && (!best || d < best.d)) best = { id: sw.id, d };
    }
    if (best) { e.preventDefault(); ripple(geo.flip(net.switches[best.id])); onSwitch(best.id); }
  });

  /** Onda en el desvío tocado: se ve alrededor del dedo. */
  function ripple(c) {
    if (calm()) return;
    const ring = s('circle.ripple', { cx: c.x, cy: c.y, r: 0.62 });
    layer.effects.append(ring);
    ring.animate([{ transform: 'scale(1)', opacity: 0.9 }, { transform: 'scale(1.9)', opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' }).finished.then(() => ring.remove());
  }

  const trains = new Map(), leaving = new Set();
  function makeTrain(train) {
    const view = trainView(game, geo, train, land.dark);
    layer.trains.prepend(view.el);
    trains.set(train.id, { ...view, puffAt: 0 });
    return trains.get(train.id);
  }
  /**
   * Humo: nace chico en la chimenea, crece y se deshace. Se va hacia el costado de la vía, así no
   * tapa el símbolo de la cabina cuando el tren le pasa por debajo.
   */
  function puff(p) {
    let sx = Math.sin(p.angle), sy = -Math.cos(p.angle);
    if (sy > 0.01 || (Math.abs(sy) <= 0.01 && sx < 0)) { sx = -sx; sy = -sy; }
    const wobble = 0.8 + Math.random() * 0.4, at = (k) => `translate(${(sx * k * wobble).toFixed(3)}px, ${(sy * k * wobble).toFixed(3)}px)`;
    const c = s('circle.puff', { cx: p.x, cy: p.y, r: 0.1 });
    layer.smoke.append(c);
    c.animate([
      { opacity: 0.95, transform: `${at(0)} scale(.7)` },
      { opacity: 0.85, transform: `${at(0.42)} scale(1.7)`, offset: 0.3 },
      { opacity: 0, transform: `${at(0.85)} scale(3)` }], { duration: 1050, easing: 'ease-out', fill: 'forwards' }).finished.then(() => c.remove());
  }
  /** Chispas del color de la estación al acertar. */
  function burst(c, color) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2, d = s('circle.spark', { cx: c.x, cy: c.y, r: 0.1, fill: PAINT[color].fill, stroke: '#fff', 'stroke-width': 0.03 });
      layer.effects.append(d);
      d.animate([{ transform: `translate(${Math.cos(a) * 0.5}px, ${Math.sin(a) * 0.5}px)`, opacity: 1 }, { transform: `translate(${Math.cos(a) * 1.25}px, ${Math.sin(a) * 1.25}px) scale(.3)`, opacity: 0 }],
        { duration: 520, easing: 'cubic-bezier(.1, .7, .3, 1)', fill: 'forwards' }).finished.then(() => d.remove());
    }
  }

  if (!calm()) [...switches.map((x) => x.el.firstChild), ...stations.map((x) => x.body)].forEach((el, i) =>
    el.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.12)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 380, delay: 60 + i * 35, easing: 'ease-out', fill: 'backwards' }));

  return {
    el: svg,
    turnSwitch: (id) => switches[id].turn(),
    hint: (id, on) => switches[id].el.classList.toggle('hint', on),
    /** Dibuja los trenes. `dt` hace avanzar a los que ya llegaron y todavía están entrando. */
    draw(dt = 0) {
      for (const v of leaving) {
        v.train.d += game.def.speed * dt;
        v.draw();
        if (v.train.d > v.end) { v.el.remove(); leaving.delete(v); }
      }
      for (const train of game.trains) {
        const v = trains.get(train.id) ?? makeTrain(train), head = v.draw();
        if (!head.inside && game.time >= v.puffAt && !calm()) { v.puffAt = game.time + PUFF_EVERY; puff(head); }
      }
    },
    arrive({ train, station, ok, points }) {
      const v = trains.get(train.id);
      trains.delete(train.id);
      if (v) leaving.add({ ...v, train, end: net.edges[train.route.at(-1)].length + LENGTH });
      const c = geo.flip(net.stations[station]);
      if (!calm()) stations[station].body.animate(ok
        ? [{ transform: 'scale(1)' }, { transform: 'scale(1.2)', offset: 0.35 }, { transform: 'scale(.96)', offset: 0.7 }, { transform: 'scale(1)' }]
        : [0, -0.1, 0.1, -0.07, 0.07, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: ok ? 380 : 360, easing: 'ease-out' });
      if (ok && !calm()) burst(c, train.color);
      // El aviso va al costado de la estación, hacia el centro del tablero, para no caer sobre el tren.
      const from = geo.flip({ x: DIRS[net.stations[station].from][0], y: DIRS[net.stations[station].from][1] });
      const nx = from.y ? (c.x > (geo.cols - 1) / 2 ? -1.5 : 1.5) : 0, ny = from.x ? (c.y < 1 ? 0.98 : -0.98) : 0;
      const inner = ok
        ? s('text.points', {}, `+${points}`)
        : s('g', {}, s('circle', { r: 0.36, fill: '#fff', stroke: '#b3261e', 'stroke-width': 0.07 }), s('path', { d: 'M-.14-.14.14.14M.14-.14-.14.14', stroke: '#b3261e', 'stroke-width': 0.1, 'stroke-linecap': 'round' }));
      const note = s('g', { transform: `translate(${Math.min(geo.cols - 1.15, Math.max(0.15, c.x + nx))} ${c.y + ny})` }, inner);
      layer.effects.append(note);
      inner.animate([{ opacity: 0, transform: `translateY(.3px) scale(.6)` }, { opacity: 1, transform: 'none', offset: 0.2 }, { opacity: 1, transform: 'none', offset: 0.75 }, { opacity: 0, transform: `translateY(-.2px)` }],
        { duration: ok ? 850 : 1200, easing: 'ease-out', fill: 'forwards' }).finished.then(() => note.remove());
    },
  };
}
