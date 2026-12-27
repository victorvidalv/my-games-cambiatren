/** El tablero: dibuja vías, desvíos, estaciones y trenes, y avisa cuando se toca un desvío. */
import { h, s, calm } from './dom.js';
import { geometry } from './board-geometry.js';
import { DIRS, pointAt } from '../engine/track.js';
import { scenery } from './scenery.js';
import { PAINT, saidOf } from './paint.js';
import { trackStyle } from './track-paint.js';
import { stationFor } from './buildings.js';
import { startTunnel, passTunnel, MOUTH } from './tunnels.js';
import { PASSING } from '../engine/levels.js';
import { tier } from '../engine/streak.js';
import { trainView, LENGTH } from './train-view.js';
import { paintShop, signalPost, barrier, link, coupling, SHED } from './yard.js';
import { victim, ghost, whoIs, hop } from './rescue.js';
import { behindSignal, shopSign, trainPoint } from '../engine/game.js';

const PUFF_EVERY = 0.3, PASSING_PUFF = 0.17; // segundos entre bocanadas de humo; el tren negro echa más
const center = (c) => ({ cx: c.x + 0.05, cy: c.y + 0.09 });
const put = (el, p, turn) => el.setAttribute('transform', `translate(${p.x.toFixed(3)} ${p.y.toFixed(3)})${turn ? ` rotate(${p.angle.toFixed(1)})` : ''}`);

const nameOf = (color) => (color ? `Estación ${saidOf(color)}` : 'Estación cerrada');

export function createBoard(game, { tall, land, sky, onSwitch, onSignal, onSave, onPaint }) {
  const { net } = game, signalDef = game.def.signal || null, coupled = game.def.link || []; // solo en los niveles que los tienen
  const geo = geometry(net, tall);
  const layer = { smoke: s('g'), trains: s('g'), through: s('g'), ghosts: s('g'), victims: s('g'), effects: s('g') };

  const track = s('g', { 'aria-hidden': 'true', style: trackStyle(land.track) });
  const all = (fn) => net.edges.map(fn).join('');
  // La vía completa, de abajo hacia arriba: sombra, balasto con piedritas, durmientes y rieles con su brillo.
  const lines = all(geo.line), wood = all(geo.sleepers), steel = all(geo.rails);
  track.append(
    s('path.bed-shadow', { d: lines }), s('path.bed-edge', { d: lines }), s('path.bed', { d: lines }), s('path.gravel', { d: all(geo.gravel) }), s('path.gravel.up', { d: all(geo.gravelUp) }),
    s('path.sleepers-shadow', { d: wood }), s('path.sleepers', { d: wood }), s('path.sleepers-shine', { d: wood }),
    s('path.rails-shadow', { d: steel }), s('path.rails', { d: steel }), s('path.rails-shine', { d: steel }),
    net.switches.map((sw) => s('circle', { ...center(geo.flip(sw)), r: 0.82, fill: 'url(#sombra-disco)' })), signalDef ? s('circle', { ...center(geo.flip({ x: net.tunnel.x + signalDef.at, y: net.tunnel.y - 1.12 })), r: 0.86, fill: 'url(#sombra-disco)' }) : []);

  const switches = net.switches.map((sw) => {
    const turns = sw.exits.map((e) => e.turn);
    const needle = s('path.needle'), tip = s('path.needle-tip', { d: 'M.13 0-.09-.17V.17z' });
    const body = s('g.switch-body', {}, s('circle.switch-disc', { r: 0.6 }), s('circle.switch-rim', { r: 0.545 }), s('path.switch-glint', { d: 'M-.5-.33A.6.6 0 0 1-.08-.594' }),
      turns.map((t) => s('path.switch-ghost', { d: geo.needle(sw, t).d })), needle, tip);
    const joined = coupled.includes(sw.id), el = s(`g.switch${joined ? '.coupled' : ''}`, { role: 'button', tabindex: 0, 'aria-label': `Desvío ${sw.id + 1}${joined ? `, unido al ${coupled.find((id) => id !== sw.id) + 1}` : ''}`,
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

  let pass = null;
  const stations = net.stations.map((st) => {
    const color = game.stationColors[st.id];
    if (color === PASSING) {
      // Su boca mira hacia la vía que llega. Pasada la boca, el tren ya no se ve.
      const { x, y } = geo.flip(st), [dx, dy] = [DIRS[st.from]].map(([a, b]) => (tall ? [b, a] : [a, b]))[0];
      const open = dx ? (dx > 0 ? 'W' : 'E') : dy > 0 ? 'N' : 'S', art = passTunnel(land, open);
      art.back.setAttribute('transform', `translate(${x} ${y})`);
      const el = s('g', { role: 'img', 'aria-label': 'Túnel del tren negro', transform: `translate(${x} ${y})` }, art.front);
      const far = 2, near = -MOUTH, box = dx ? [dx > 0 ? x + near : x - near - far, y - 1, far, 2] : [x - 1, dy > 0 ? y + near : y - near - far, 2, far];
      pass = { x: x - dx * MOUTH, y: y - dy * MOUTH, out: { x: -dx, y: -dy }, back: art.back, lamp: art.lamp, hide: `M${box[0]} ${box[1]}h${box[2]}v${box[3]}h${-box[2]}z` };
      return { el, body: art.front };
    }
    const body = stationFor(color, land.house);
    const el = s('g.station', { role: 'img', 'aria-label': nameOf(color) }, body);
    put(el, geo.flip(st));
    return { el, body };
  });

  const linked = game.def.pairs.map(({ pair, switch: id, kind }) => ({ pair, ...link(...pair.map((one) => geo.flip(net.stations[one])), geo.flip(net.switches[id]), kind === 'turn') }));

  // El taller va a caballo de la vía, y el semáforo al lado de la salida, donde ningún tren lo tapa.
  const spot = (d, aside = 0) => geo.flip({ x: net.tunnel.x + d, y: net.tunnel.y - aside });
  const shops = game.def.shops.map((def) => ({ ...paintShop(), def, at: geo.place(pointAt(net.edges[def.edge], def.at)), unpainted: s('g'), painted: s('g') })), signal = signalDef && { ...signalPost(), at: spot(signalDef.at, 1.12) }, gateArm = signalDef && barrier();
  for (const shop of shops) put(shop.el, shop.at);
  if (signal) {
    put(signal.el, signal.at);
    signal.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSignal(); } });
    const c = spot(signalDef.at - 0.12);
    gateArm.setAttribute('transform', `translate(${c.x} ${c.y})${tall ? ' matrix(0 1 1 0 0 0)' : ''}`);
  }

  const mouth = startTunnel(land, tall ? 'S' : 'E'), from = geo.flip(net.tunnel);
  for (const part of [mouth.back, mouth.front]) part.setAttribute('transform', `translate(${from.x} ${from.y})`);

  // Antes de la boca del túnel los trenes no se ven: si no, la cola asoma por detrás del cerro.
  const gate = tall ? { x: -9, y: 0, width: 40, height: 40 } : { x: 0, y: -9, width: 40, height: 40 };
  const clip = s('clipPath', { id: 'boca' }, s('rect', gate));
  layer.trains.setAttribute('clip-path', 'url(#boca)');
  const passClip = s('clipPath', { id: 'paso' }, s('path', { 'clip-rule': 'evenodd', d: `M${gate.x} ${gate.y}h40v49h-40z${pass.hide}` }));
  layer.through.setAttribute('clip-path', 'url(#paso)');

  // Mientras cruza el taller, el tren se dibuja dos veces: hasta la mitad con el color viejo y desde ahí con el nuevo.
  const half = (id, x, { at }) => s('clipPath', { id }, s('rect', { x, y: -1.3, width: 2.6, height: 2.6, transform: `translate(${at.x} ${at.y}) rotate(${at.angle})` }));
  const shopClips = shops.flatMap((shop, i) => [half(`sin-pintar-${i}`, -2.6, shop), half(`pintado-${i}`, 0, shop)]);
  shops.forEach((shop, i) => { shop.unpainted.setAttribute('clip-path', `url(#sin-pintar-${i})`); shop.painted.setAttribute('clip-path', `url(#pintado-${i})`); });

  // Desvíos unidos: la barra esquiva estaciones, talleres y los demás desvíos, y si puede no va por encima de otra vía.
  const couple = coupled.length ? coupling(...coupled.map((id) => geo.flip(net.switches[id])), [...net.stations.map((o) => ({ ...geo.flip(o), k: 3 })), ...net.switches.filter((o) => !coupled.includes(o.id)).map((o) => ({ ...geo.flip(o), k: 4 })), ...shops.map((o) => ({ ...o.at, k: 4 })),
    ...net.edges.flatMap((e) => Array.from({ length: Math.floor(e.length) }, (_, i) => ({ ...geo.flip(pointAt(e, i + 0.5)), k: 0.5 })))]) : null;

  // Margen alrededor de las vías; del lado del túnel va más, para que se vea el cerro entero.
  const pad = 0.98, left = tall ? pad : 1.42, top = tall ? 1.42 : pad;
  const viewBox = `${-left} ${-top} ${geo.cols - 1 + left + pad} ${geo.rows - 1 + top + pad}`;
  // Capas de abajo hacia arriba: suelo fijo, lo que se mueve, lo que flota y, siempre encima, las vías y los trenes.
  // Los trenes y el humo van solos en la suya (.rails-layer). Lo quieto queda abajo (vías, desvíos) o arriba (estaciones, túneles, taller):
  // así, con cada paso de un tren, el navegador no vuelve a pintar nada de eso.
  const { ground, life } = scenery(net, geo, land, game.level + 1 + game.version * 40);
  const back = (cls, kids) => s('svg', { viewBox, class: `board ${cls}`, 'aria-hidden': 'true' }, kids);
  const svg = s('svg.board.rails-layer', { viewBox, 'aria-hidden': 'true' },
    clip, passClip, shopClips, gateArm || [], shops.map((o) => [o.unpainted, o.painted]), layer.trains, layer.through, layer.smoke, layer.ghosts);
  const still = (cls, ...kids) => s('svg', { viewBox, class: `board ${cls}` }, kids);
  const below = still('track-layer', linked.map((o) => o.plate), track, mouth.back, pass.back, couple ? couple.el : [], switches.map((x) => x.el)),
    above = still('front-layer', shops.map((x) => x.el), mouth.front, stations.map((x) => x.el), linked.map((o) => o.badge)), sparks = still('spark-layer', signal ? signal.el : [], layer.victims, layer.effects); // el semáforo va aquí: su anillo cambia en cada cuadro y arriba obligaría a repintar estaciones y túneles

  /** El toque busca el desvío más cercano: no hace falta apuntar al centro. */
  function onTouch(e) {
    if (e.button) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    let best = null;
    for (const sw of net.switches) {
      const c = geo.flip(sw), d = Math.hypot(c.x - p.x, c.y - p.y);
      if (d < 1.1 && (!best || d < best.d)) best = { id: sw.id, d };
    }
    if (signal) {
      const d = Math.hypot(signal.at.x - p.x, signal.at.y - p.y);
      if (d < 1.1 && (!best || d < best.d)) { e.preventDefault(); onSignal(); return; }
    }
    // Salvar a alguien pesa un poco más que un desvío a la misma distancia: solo está ahí un momento.
    for (const [id, v] of victims) {
      const d = Math.hypot(v.at.x - p.x, v.at.y - p.y) - 0.2;
      if (d < 1.1 && (!best || d < best.d)) { e.preventDefault(); onSave(id); return; }
    }
    if (best) { e.preventDefault(); ripple(geo.flip(net.switches[best.id])); onSwitch(best.id); }
  }

  /** Onda en el desvío tocado: se ve alrededor del dedo. */
  function ripple(c) {
    if (calm()) return;
    const ring = s('circle.ripple', { cx: c.x, cy: c.y, r: 0.62 });
    layer.effects.append(ring);
    ring.animate([{ transform: 'scale(1)', opacity: 0.9 }, { transform: 'scale(1.9)', opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' }).finished.then(() => ring.remove());
  }

  /** Cuenta regresiva: el número va sobre el cerro del túnel de salida, donde no tapa vías, desvíos ni estaciones. */
  let counter = null;
  function count(n) {
    if ((counter?.textContent ?? '0') === String(n)) return;
    counter?.remove(); counter = null;
    if (!n) return;
    const c = tall ? { x: from.x, y: from.y - 0.62 } : { x: from.x - 0.68, y: from.y };
    counter = s('text.count', { x: c.x, y: c.y + 0.34 }, String(n));
    layer.effects.append(counter);
    if (!calm()) counter.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 220, easing: 'ease-out' });
  }

  const trains = new Map(), leaving = new Set(), victims = new Map();
  function makeTrain(train) {
    // Al girar el aparato puede haber un tren a medio pintar: se retoma con los dos dibujos.
    const view = trainView(game, geo, train, train.color, land.loco), since = train.was ? train.run - train.mark : 9;
    layer.trains.prepend(view.el);
    trains.set(train.id, { ...view, puffAt: 0, color: train.color });
    if (since < LENGTH) { const v = trains.get(train.id); v.old = trainView(game, geo, train, train.was, land.loco); v.splashed = since > SHED - 0.08; shops[train.shop].unpainted.prepend(v.old.el); shops[train.shop].painted.prepend(v.el); }
    return trains.get(train.id);
  }
  /** Quien está en la vía aparece de un salto. Al irse el tren por otro camino, se baja solo. */
  const spotOf = (rescue) => geo.place(pointAt(net.edges[rescue.edge], rescue.at));
  function rescues() {
    for (const t of game.trains) {
      if (!t.rescue?.here) continue;
      let v = victims.get(t.id);
      if (!v) {
        const at = spotOf(t.rescue);
        v = { ...victim(whoIs(land, t.id)), at };
        const holder = s('g', { transform: `translate(${at.x.toFixed(3)} ${at.y.toFixed(3)})` }, v.el);
        v.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSave(t.id); } });
        layer.victims.append(holder); victims.set(t.id, v);
        if (!calm()) { v.body.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.18)', opacity: 1, offset: 0.65 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, easing: 'ease-out' }); wave(at, '#e0701a', 2.2); }
      }
      v.left((t.rescue.run - t.run) / game.def.rescue.lead);
    }
  }
  /** Ya no hay nadie: se lo salvó o el tren se fue por otro lado (`safe`), o el tren lo alcanzó. */
  function leave(id, safe) {
    const v = victims.get(id);
    if (!v) return null;
    victims.delete(id);
    if (safe) hop(v.el, Math.abs(Math.cos((v.at.angle * Math.PI) / 180)) > 0.5 ? { x: 0, y: 1 } : { x: 1, y: 0 }); else v.el.parentNode.remove();
    return v.at;
  }
  /** El fantasma va sobre la locomotora, siempre derecho, y se mece. */
  function haunt(v, train, head) {
    if (!v.ghost) { v.ghost = ghost(); layer.ghosts.append(v.ghost); if (!calm()) v.ghost.firstChild.animate([{ transform: 'translateY(.5px) scale(.2)', opacity: 0 }, { transform: 'scale(1.35)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'ease-out' }); }
    const p = geo.place(trainPoint(game, train, 0.75)), sway = calm() ? 0 : Math.sin(train.run * 2.6) * 0.06;
    v.ghost.setAttribute('transform', `translate(${(p.x + sway).toFixed(3)} ${(p.y - 0.62 + sway * 0.6).toFixed(3)})`);
    v.ghost.style.opacity = head.inside ? 0 : 1;
  }
  /** Llegó: el fantasma se lleva una vida y se deshace hacia arriba. */
  function vanish(el, c) {
    el.setAttribute('transform', `translate(${c.x} ${c.y - 0.5})`); el.style.opacity = 1;
    layer.effects.append(el);
    el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(() => el.remove());
    if (!calm()) el.firstChild.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.7) translateY(-.25px)', offset: 0.4 }, { transform: 'scale(1.9) translateY(-.9px)' }], { duration: 900, easing: 'ease-out' });
  }
  /** Humo: nace chico en la chimenea, sale hacia donde ella apunta y se deshace subiendo. */
  function puff(p, kind) {
    const wobble = 0.8 + Math.random() * 0.4, at = (k) => `translate(${(p.out.x * k * wobble).toFixed(3)}px, ${((p.out.y * 0.8 - 0.2) * k * wobble).toFixed(3)}px)`;
    const c = s('circle.puff', { cx: p.x, cy: p.y, r: kind ? 0.16 : 0.135, class: `puff ${kind}` });
    layer.smoke.append(c);
    c.animate([
      { opacity: 0.8, transform: `${at(0)} scale(.6)` },
      { opacity: 0.65, transform: `${at(0.4)} scale(1.4)`, offset: 0.35 },
      { opacity: 0, transform: `${at(0.85)} scale(2.2)` }], { duration: 950, easing: 'ease-out', fill: 'forwards' }).finished.then(() => c.remove());
  }
  /** Sale del taller: gotas del color nuevo hacia los lados y el galpón que se sacude. */
  function splash(shop, color) {
    const along = (shop.at.angle * Math.PI) / 180, flat = Math.abs(Math.cos(along)) > 0.5;
    if (calm()) return;
    for (let i = 0; i < 9; i++) {
      const a = along + (i / 8 - 0.5) * 2.2, far = 0.95 + Math.random() * 0.5, d = s('circle.fleck', { cx: shop.at.x, cy: shop.at.y, r: 0.07 + Math.random() * 0.06, fill: PAINT[color].fill, stroke: '#fff', 'stroke-width': 0.025 });
      layer.effects.append(d);
      d.animate([{ transform: `translate(${Math.cos(a) * 0.6}px, ${Math.sin(a) * 0.6}px)`, opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px, ${Math.sin(a) * far}px) scale(.35)`, opacity: 0 }],
        { duration: 460 + Math.random() * 160, easing: 'cubic-bezier(.1, .7, .3, 1)', fill: 'forwards' }).finished.then(() => d.remove());
    }
    shop.body.animate([{ transform: 'scale(1)' }, { transform: !flat ? 'scale(1.05, .95)' : 'scale(.95, 1.06)', offset: 0.3 }, { transform: 'scale(1.03, .98)', offset: 0.65 }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
  }
  /** Texto corto que salta y se deshace: el número de la racha o «¡Justo!». */
  function pop(c, text, cls, rise = 0.55) {
    const t = s(`text.pop.${cls}`, { x: c.x, y: c.y + 0.2 }, text);
    layer.effects.append(t);
    const still = calm();
    t.animate([{ transform: still ? 'none' : 'scale(.3)', opacity: 0 }, { transform: still ? 'none' : `translateY(${-rise * 0.6}px) scale(1.2)`, opacity: 1, offset: 0.2 }, { transform: still ? 'none' : `translateY(${-rise * 0.8}px) scale(1)`, opacity: 1, offset: 0.65 }, { transform: still ? 'none' : `translateY(${-rise}px) scale(.95)`, opacity: 0 }],
      { duration: 780, easing: 'ease-out', fill: 'forwards' }).finished.then(() => t.remove());
  }
  /** Anillo que se abre: acompaña a las rachas largas y al cierre. */
  function wave(c, color, to = 2.6) {
    const r = s('circle.wave', { cx: c.x, cy: c.y, r: 0.7, stroke: color });
    layer.effects.append(r);
    r.animate([{ transform: 'scale(.8)', opacity: 0.9 }, { transform: `scale(${to})`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.1, .7, .3, 1)', fill: 'forwards' }).finished.then(() => r.remove());
  }
  /** Chispas del color de la estación al acertar; con racha son más y llegan más lejos. */
  function burst(c, color, power = 0) {
    const n = 10 + power * 3, far = 1.25 + power * 0.2;
    if (power > 1) wave(c, PAINT[color].fill, 1.8 + power * 0.3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, d = s('circle.spark', { cx: c.x, cy: c.y, r: 0.1, fill: power > 2 && i % 2 ? '#ffd21f' : PAINT[color].fill, stroke: '#fff', 'stroke-width': 0.03 });
      layer.effects.append(d);
      d.animate([{ transform: `translate(${Math.cos(a) * 0.5}px, ${Math.sin(a) * 0.5}px)`, opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px, ${Math.sin(a) * far}px) scale(.3)`, opacity: 0 }],
        { duration: 520, easing: 'cubic-bezier(.1, .7, .3, 1)', fill: 'forwards' }).finished.then(() => d.remove());
    }
  }

  /** El tren negro ya pasó: la boca suelta humo hacia afuera y el farol destella. */
  function gust() {
    for (let i = 0; i < 9; i++) {
      const side = (i / 8 - 0.5) * 1.1, reach = 0.5 + Math.random() * 0.6, c = s('circle', { cx: pass.x - pass.out.y * side * 0.8, cy: pass.y + pass.out.x * side * 0.8, r: 0.15, class: i % 2 ? 'puff' : 'puff dark' });
      layer.effects.append(c);
      c.animate([{ transform: 'scale(.4)', opacity: 0.95 }, { transform: `translate(${pass.out.x * reach - pass.out.y * side * 0.7}px, ${pass.out.y * reach + pass.out.x * side * 0.7 - 0.15}px) scale(2.1)`, opacity: 0 }],
        { duration: 700 + Math.random() * 350, easing: 'cubic-bezier(.1, .6, .3, 1)', fill: 'forwards' }).finished.then(() => c.remove());
    }
    pass.lamp.animate([{ transform: 'scale(1)' }, { transform: 'scale(2.6)', offset: 0.25 }, { transform: 'scale(1)' }], { duration: 600, easing: 'ease-out' });
  }

  // Aparecen saltando al empezar; al girar el aparato en plena partida ya están ahí.
  if (!calm() && !game.time) [pass.back.firstChild, ...switches.map((x) => x.el.firstChild), ...stations.map((x) => x.body), ...shops.map((o) => o.body), ...linked.map((o) => o.badge.firstChild), ...(signal ? [signal.body] : [])].forEach((el, i) =>
    el.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.12)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 380, delay: 60 + i * 35, easing: 'ease-out', fill: 'backwards' }));

  const stage = h('div.layers', {}, h('div.ground-layer', {}, back('ground', ground)), back('life-layer', life), sky, below, svg, above, sparks);
  stage.addEventListener('pointerdown', onTouch);
  return {
    el: stage, count,
    turnSwitch(id) { for (const one of coupled.includes(id) ? coupled : [id]) switches[one].turn(); if (coupled.includes(id)) couple.pull(); },
    /** Respuesta del semáforo al dedo: 'stop', 'go' o false si ya se gastó. */
    signal(done) { if (done) { ripple(signal.at); signal.press(); } else signal.refuse(); },
    /** Un desvío cambiado a último momento. */
    close(id) { const c = geo.flip(net.switches[id]); if (!calm()) wave(c, '#1f9d57', 2.1); pop({ x: c.x, y: c.y - 0.55 }, '¡Justo!', 'close'); },
    /** Al dar verde, el túnel suelta vapor. El paisaje sigue siempre a su ritmo: si se frena, parece que el juego se trabó. */
    steam() {
      if (calm()) return;
      const m = geo.flip({ x: net.tunnel.x + 0.6, y: net.tunnel.y }), out = tall ? { x: 0, y: 1 } : { x: 1, y: 0 };
      for (let i = 0; i < 8; i++) {
        const side = (i / 7 - 0.5) * 1.3, far = 0.6 + Math.random() * 0.7, c = s('circle.puff', { cx: m.x, cy: m.y, r: 0.16 });
        layer.effects.append(c);
        c.animate([{ transform: 'scale(.4)', opacity: 0.95 }, { transform: `translate(${out.x * far - out.y * side}px, ${out.y * far + out.x * side}px) scale(2.2)`, opacity: 0 }], { duration: 560 + Math.random() * 300, easing: 'cubic-bezier(.1, .6, .3, 1)', fill: 'forwards' }).finished.then(() => c.remove());
      }
    },
    /** Cierre del nivel: las estaciones saltan una tras otra, cada una con sus chispas. */
    finale() {
      if (calm()) return;
      stations.forEach((st, i) => setTimeout(() => {
        const c = geo.flip(net.stations[i]), color = game.stationColors[i];
        if (!color) return;
        st.body.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-.22px) scale(1.1)', offset: 0.4 }, { transform: 'translateY(0) scale(.97)', offset: 0.75 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
        if (color === PASSING) gust(); else burst(c, color, 3);
      }, 260 + i * 110));
    },
    /** Se cambian los colores: una bola de cada color cruza a la otra estación, y las dos se dan vuelta al recibirla. De las que se turnan, solo cruza una. */
    swap(pair) {
      linked.find((o) => o.pair.includes(pair[0])).spin();
      const [a, b] = pair, ends = [[a, b], [b, a]];
      for (const [id, other] of ends) {
        const st = stations[id], color = game.stationColors[id], c = geo.flip(net.stations[other]), to = geo.flip(net.stations[id]);
        const turn = () => {
          const body = stationFor(color, land.house);
          st.el.replaceChildren(body); st.body = body;
          st.el.setAttribute('aria-label', nameOf(color));
          if (!calm()) body.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1.12)', offset: 0.7 }, { transform: 'scaleX(1)' }], { duration: 230, easing: 'ease-out' });
        };
        if (calm()) { turn(); continue; }
        const side = id === a ? 0.35 : -0.35, dx = to.x - c.x, dy = to.y - c.y;
        const ball = s('circle.link-ball', { cx: c.x, cy: c.y, r: 0.24, fill: PAINT[color]?.fill });
        if (color) layer.effects.append(ball);
        if (color) ball.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: `translate(${dx / 2 + (dy ? side : 0)}px, ${dy / 2 + (dx ? side : 0)}px) scale(1.2)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) scale(.8)`, opacity: 1 }], { duration: 260, delay: 90, easing: 'ease-in-out', fill: 'backwards' }).finished.then(() => ball.remove());
        st.body.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 150, delay: 200, easing: 'ease-in', fill: 'forwards' }).finished.then(turn);
      }
    },
    /** Lo que pasó con quien estaba en la vía: 'saved', 'leave' (el tren tomó otro camino) o 'ghost'. */
    rescued(id, how) {
      const at = leave(id, how !== 'ghost');
      if (!at) return;
      if (how === 'saved') { wave(at, '#1f9d57', 2.1); pop({ x: at.x, y: at.y - 0.6 }, '¡Salvado!', 'close', 0.8); }
      if (how === 'ghost') wave(at, '#7a4fc4', 2.4);
    },
    hintSignal: (on) => signal?.el.classList.toggle('hint', on),
    hint: (id, on) => switches[id].el.classList.toggle('hint', on),
    /** Dibuja los trenes. `dt` hace avanzar a los que ya llegaron y todavía están entrando. */
    draw(dt = 0) {
      for (const v of leaving) {
        v.train.d += game.def.speed * dt; v.train.run += game.def.speed * dt;
        v.draw();
        if (v.train.d > v.end) { v.el.remove(); leaving.delete(v); }
      }
      for (const shop of shops) shop.show(shopSign(game, shop.def));
      for (const o of linked) o.soon(game.trains.some((t) => { const { to } = net.edges[t.route.at(-1)]; return to.type === 'station' && o.pair.includes(to.id); }));
      rescues();
      if (signal) {
        const { hold, count } = game.signal, { refill } = signalDef;
        signal.show(hold > 0 ? 'stop' : count < refill ? 'wait' : 'ready', hold > 0 ? hold / signalDef.hold : count / refill, refill - count);
        gateArm.classList.toggle('down', hold > 0);
      }
      for (const train of game.trains) {
        const v = trains.get(train.id) ?? makeTrain(train);
        const next = train.paints[0], door = next && shops.findIndex((o) => o.def.edge === next.edge);
        if (next && train.route.at(-1) === next.edge && train.d >= next.at - SHED && v.entered !== door) {
          v.entered = door;
          onPaint('paintGate', train, door);
        }
        if (v.color !== train.color) { // recién pintado: el dibujo que había queda detrás y uno nuevo asoma por delante
          v.old = { el: v.el, draw: v.draw };
          Object.assign(v, trainView(game, geo, train, train.color, land.loco), { color: train.color });
          v.splashed = false; shops[train.shop].unpainted.prepend(v.old.el); shops[train.shop].painted.prepend(v.el);
        }
        const head = v.draw(), dark = train.color === PASSING;
        if (v.old) {
          v.old.draw();
          // La pintura salta justo cuando asoma la punta.
          if (!v.splashed && train.run - train.mark > SHED - 0.08) { v.splashed = true; splash(shops[train.shop], train.color); onPaint('paint', train, train.shop); }
          if (train.run - train.mark > LENGTH) { v.old.el.remove(); v.old = null; layer.trains.prepend(v.el); }
        }
        const still = game.signal?.hold > 0 && behindSignal(game, train), hidden = shops.some(({ at }) => Math.abs(head.x - at.x) < SHED && Math.abs(head.y - at.y) < SHED);
        if (head.through && v.el.parentNode !== layer.through) layer.through.append(v.el);
        else if (!head.through && v.el.parentNode === layer.through) layer.trains.prepend(v.el); // lo desviaron antes de llegar
        if (!head.inside && !hidden && game.time >= v.puffAt && !calm()) { v.puffAt = game.time + (still ? 0.6 : dark || train.last ? PASSING_PUFF : PUFF_EVERY); puff(head, train.ghost ? 'spooky' : train.last ? 'gold' : dark ? 'dark' : ''); }
        if (train.ghost) haunt(v, train, head);
      }
    },
    arrive({ train, station: at, ok, streak }) {
      const v = trains.get(train.id);
      trains.delete(train.id);
      if (v?.old) { v.old.el.remove(); layer.trains.prepend(v.el); }
      if (v?.ghost) vanish(v.ghost, geo.flip(net.stations[at]));
      if (v) leaving.add({ ...v, train, end: net.edges[train.route.at(-1)].length + LENGTH });
      const c = geo.flip(net.stations[at]);
      const through = game.stationColors[at] === PASSING;
      if (!calm()) stations[at].body.animate(ok && through
        ? [0, 0.03, -0.03, 0.02, -0.02, 0].map((y) => ({ transform: `translateY(${y}px)` })) : ok
        ? [{ transform: 'scale(1)' }, { transform: 'scale(1.2)', offset: 0.35 }, { transform: 'scale(.96)', offset: 0.7 }, { transform: 'scale(1)' }]
        : [0, -0.1, 0.1, -0.07, 0.07, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: ok ? 380 : 360, easing: 'ease-out' });
      if (ok && !calm()) { if (through) gust(); else burst(c, train.color, tier(streak)); }
      if (ok && streak >= 3) pop(c, String(streak), `t${tier(streak)}`);
      if (ok) return;
      const cross = s('g', {}, s('circle', { r: 0.42, fill: '#fff', stroke: '#b3261e', 'stroke-width': 0.08 }), s('path', { d: 'M-.16-.16.16.16M.16-.16-.16.16', stroke: '#b3261e', 'stroke-width': 0.12, 'stroke-linecap': 'round' }));
      layer.effects.append(s('g', { transform: `translate(${c.x} ${c.y})` }, cross));
      cross.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.14 }, { opacity: 1, transform: 'none', offset: 0.75 }, { opacity: game.lives ? 0 : 1, transform: 'none' }], { duration: 1500, easing: 'ease-out', fill: 'forwards' }).finished.then(() => { if (game.lives) cross.parentNode?.remove(); });
    },
  };
}
