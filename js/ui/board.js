/** El tablero: dibuja vías, desvíos, estaciones y trenes, y avisa cuando se toca un desvío. */
import { h, s, calm } from './dom.js';
import { geometry } from './board-geometry.js';
import { scenery } from './scenery.js';
import { PAINT } from './paint.js';
import { tunnel, station } from './buildings.js';
import { trainView, LENGTH } from './train-view.js';

const PUFF_EVERY = 0.3; // segundos entre bocanadas de humo
const put = (el, p, turn) => el.setAttribute('transform', `translate(${p.x.toFixed(3)} ${p.y.toFixed(3)})${turn ? ` rotate(${p.angle.toFixed(1)})` : ''}`);

export function createBoard(game, { tall, land, sky, onSwitch }) {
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
    const color = game.stationColors[st.id], body = station(color);
    const el = s('g.station', { role: 'img', 'aria-label': `Estación ${color}` }, body);
    put(el, geo.flip(st));
    return { el, body };
  });

  const mouth = tunnel(land, tall);
  for (const part of [mouth.back, mouth.front]) {
    const { x, y } = geo.flip(net.tunnel);
    part.setAttribute('transform', `translate(${x} ${y})${part === mouth.back && tall ? ' rotate(90)' : ''}`);
  }

  // Antes de la boca del túnel los trenes no se ven: si no, la cola asoma por detrás del cerro.
  const gate = tall ? { x: -9, y: 0, width: 40, height: 40 } : { x: 0, y: -9, width: 40, height: 40 };
  const clip = s('clipPath', { id: 'boca' }, s('rect', gate));
  layer.trains.setAttribute('clip-path', 'url(#boca)');

  // Margen alrededor de las vías; del lado del túnel va más, para que se vea el cerro entero.
  const pad = 0.86, left = tall ? pad : 1.36, top = tall ? 1.3 : pad;
  const viewBox = `${-left} ${-top} ${geo.cols - 1 + left + pad} ${geo.rows - 1 + top + pad}`;
  // Capas de abajo hacia arriba: suelo fijo, lo que se mueve, lo que flota y, siempre encima, las vías y los trenes.
  const { ground, life } = scenery(net, geo, land, game.level + 1);
  const back = (cls, kids) => s('svg', { viewBox, class: `board ${cls}`, 'aria-hidden': 'true' }, kids);
  const svg = s('svg.board.rails-layer', { viewBox, 'aria-label': 'Tablero de vías' },
    clip, track, switches.map((x) => x.el), mouth.back, layer.trains, layer.smoke, mouth.front, stations.map((x) => x.el), layer.effects);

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
    const view = trainView(game, geo, train);
    layer.trains.prepend(view.el);
    trains.set(train.id, { ...view, puffAt: 0 });
    return trains.get(train.id);
  }
  /** Humo: nace chico en la chimenea, sale hacia donde ella apunta y se deshace subiendo. */
  function puff(p) {
    const wobble = 0.8 + Math.random() * 0.4, at = (k) => `translate(${(p.out.x * k * wobble).toFixed(3)}px, ${((p.out.y * 0.8 - 0.2) * k * wobble).toFixed(3)}px)`;
    const c = s('circle.puff', { cx: p.x, cy: p.y, r: 0.1 });
    layer.smoke.append(c);
    c.animate([
      { opacity: 0.8, transform: `${at(0)} scale(.6)` },
      { opacity: 0.65, transform: `${at(0.4)} scale(1.4)`, offset: 0.35 },
      { opacity: 0, transform: `${at(0.85)} scale(2.2)` }], { duration: 950, easing: 'ease-out', fill: 'forwards' }).finished.then(() => c.remove());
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
    el: h('div.layers', {}, back('ground-layer', ground), back('life-layer', life), sky, svg),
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
    arrive({ train, station: at, ok }) {
      const v = trains.get(train.id);
      trains.delete(train.id);
      if (v) leaving.add({ ...v, train, end: net.edges[train.route.at(-1)].length + LENGTH });
      const c = geo.flip(net.stations[at]);
      if (!calm()) stations[at].body.animate(ok
        ? [{ transform: 'scale(1)' }, { transform: 'scale(1.2)', offset: 0.35 }, { transform: 'scale(.96)', offset: 0.7 }, { transform: 'scale(1)' }]
        : [0, -0.1, 0.1, -0.07, 0.07, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: ok ? 380 : 360, easing: 'ease-out' });
      if (ok && !calm()) burst(c, train.color);
      if (ok) return;
      const cross = s('g', {}, s('circle', { r: 0.42, fill: '#fff', stroke: '#b3261e', 'stroke-width': 0.08 }), s('path', { d: 'M-.16-.16.16.16M.16-.16-.16.16', stroke: '#b3261e', 'stroke-width': 0.12, 'stroke-linecap': 'round' }));
      layer.effects.append(s('g', { transform: `translate(${c.x} ${c.y})` }, cross));
      cross.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.14 }, { opacity: 1, transform: 'none', offset: 0.75 }, { opacity: game.lives ? 0 : 1, transform: 'none' }], { duration: 1500, easing: 'ease-out', fill: 'forwards' }).finished.then(() => { if (game.lives) cross.parentNode?.remove(); });
    },
  };
}
