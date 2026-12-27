import { trainPoint, behindSignal } from '../engine/game.js';
import { hiss, slide, tone } from './synth.js';
import { TRAIN } from './train.js';

export function position(game, train, tall) {
  return panAt(game, trainPoint(game, train, 0), tall);
}

export function panAt(game, { x, y }, tall) {
  const across = tall ? y / game.net.rows : x / game.net.cols;
  return Math.max(-0.8, Math.min(0.8, (across - 0.5) * 1.6));
}

export function stereo(ctx, output, pan) {
  if (!ctx.createStereoPanner) return output;
  const node = ctx.createStereoPanner();
  node.pan.value = pan;
  node.connect(output);
  return node;
}

// Un par de ejes por junta. Se oye el tren más cercano al centro de la pantalla.
export function createRails(ctx, output) {
  let last, joint, idle = 0, whistle = 0, crossing = 0;
  function tick(game, tall) {
    const t = ctx.currentTime;
    if (game.signal?.hold > 0 && t >= idle) {
      hiss(ctx, output, t, .65, .095, 'bandpass', 380, 250);
      slide(ctx, output, t, .4, .035, 81, 66);
      idle = t + .56;
    }
    // Una sola consulta de posición por tren, sin listas intermedias por cuadro.
    let train = null, pan = Infinity;
    for (const candidate of game.trains) {
      if (game.signal?.hold && behindSignal(game, candidate)) continue;
      const p = position(game, candidate, tall);
      if (Math.abs(p) < Math.abs(pan)) { train = candidate; pan = p; }
    }
    if (!train) { last = null; return; }
    const step = Math.floor(train.run / .72);
    if (train !== last) { last = train; joint = step; return; }
    if (step === joint) return;
    joint = step;
    const out = stereo(ctx, output, pan);
    const gain = .11 * (1 - .7 * Math.abs(pan));
    for (const delay of [0, .048]) {
      slide(ctx, out, t + delay, .085, gain, 185, 70, 'triangle');
      hiss(ctx, out, t + delay, .055, gain, 'bandpass', 2200, 880);
    }
  }

  function event(game, e, tall) {
    const t = ctx.currentTime;
    if (e.type === 'turn' && t < crossing) return;
    const out = stereo(ctx, output, position(game, e.train, tall));
    if (e.type === 'turn') {
      crossing = t + .16;
      for (const delay of [0, .075]) {
        slide(ctx, out, t + delay, .11, .14, 390, 105, 'triangle');
        hiss(ctx, out, t + delay, .09, .18, 'bandpass', 2800, 840);
      }
    } else if (e.type === 'spawn' || e.tunnel) {
      // Dos reflexiones cortas en la boca del túnel.
      for (const [delay, gain] of [[0, .17], [.13, .09], [.25, .04]]) {
        hiss(ctx, out, t + delay, .42, gain, 'bandpass', 630, 240);
        slide(ctx, out, t + delay, .32, gain * .5, 110, 49);
      }
      if (!e.train.last && t >= whistle) {
        const pitch = { rojo: .9, verde: 1.05, azul: .8, amarillo: 1.15, naranja: 1, rosa: 1.2, morado: .75, turquesa: 1.1, celeste: 1.25, cafe: .85 }[e.train.color] ?? .96;
        TRAIN.toot(ctx, out, t + .06, { pitch, gain: .115 });
        whistle = t + 12;
      }
    } else {
      hiss(ctx, out, t, .48, .14, 'bandpass', 3200, 660);
      slide(ctx, out, t + .14, .15, .11, 160, 52);
      if (e.ok && e.streak % 4 === 0) tone(ctx, out, 'bell', t + .23, .48, 79, .055);
    }
  }
  return { tick, event };
}
