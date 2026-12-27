/** Salida de audio y timbres sintetizados. */
export function createMixer(ctx) {
  const out = ctx.createDynamicsCompressor();
  out.threshold.value = -14; out.ratio.value = 5;
  const master = ctx.createGain();
  master.gain.value = 0.8; // Margen para transitorios cuando coinciden varios avisos.
  out.connect(master).connect(ctx.destination);
  const mobile = globalThis.matchMedia?.('(pointer: coarse)').matches;
  const room = mobile ? ctx.createGain() : ctx.createConvolver();
  if (mobile) {
    // Reflexiones cortas y asimétricas. Una sola cadena para toda la mezcla.
    const warm = ctx.createBiquadFilter();
    warm.frequency.value = 3900;
    room.connect(warm);
    for (const [time, pan] of [[.029, -.68], [.047, .68]]) {
      const delay = ctx.createDelay(.05), feedback = ctx.createGain();
      delay.delayTime.value = time;
      feedback.gain.value = .32;
      warm.connect(delay).connect(feedback).connect(delay);
      if (ctx.createStereoPanner) {
        const side = ctx.createStereoPanner();
        side.pan.value = pan;
        feedback.connect(side).connect(out);
      } else feedback.connect(out);
    }
  } else {
    const length = Math.floor(ctx.sampleRate * 1.3), impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 4;
    }
    room.buffer = impulse;
    room.connect(out);
  }
  const channel = (level, wet, train = false) => {
    const g = ctx.createGain(), send = ctx.createGain();
    g.gain.value = level; send.gain.value = wet;
    if (mobile && train) {
      const body = ctx.createBiquadFilter();
      body.type = 'peaking';
      body.frequency.value = 680;
      body.Q.value = .75;
      body.gain.value = 1.6;
      g.connect(body).connect(out);
    } else g.connect(out);
    g.connect(send).connect(room);
    return g;
  };
  return { trains: channel(.8, .1, true), nature: channel(.9, .04), fx: channel(0.9, 0.12), music: channel(0.55, 0.25) };
}
const noises = new WeakMap();
export function noise(ctx) {
  if (!noises.has(ctx)) {
    const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noises.set(ctx, b);
  }
  return noises.get(ctx);
}
// parciales [múltiplo, volumen], ataque y caída en segundos, corte del filtro.
const VOICES = {
  marimba: { wave: 'sine', partials: [[1, 1], [3.9, 0.18]], attack: 0.003, decay: 0.55, cut: 5000 },
  pluck: { wave: 'triangle', partials: [[1, 1], [2, 0.3]], attack: 0.003, decay: 0.5, cut: 2600 },
  bell: { wave: 'sine', partials: [[1, 1], [2.76, 0.16], [5.4, 0.05]], attack: 0.002, decay: 1.5, cut: 7000 },
  piano: { wave: 'triangle', partials: [[1, 1], [2, 0.28], [3, 0.1]], attack: 0.004, decay: 1.1, cut: 3200 },
  flute: { wave: 'sine', partials: [[1, 0.6], [2, 0.1], [3, 0.04]], attack: 0.05, hold: true, cut: 3000 },
  accordion: { wave: 'sawtooth', partials: [[1, 0.4], [1.006, 0.35]], attack: 0.03, hold: true, cut: 1700 },
  pizz: { wave: 'triangle', partials: [[1, 1], [2, 0.45], [3, 0.12]], attack: 0.002, decay: 0.24, cut: 3000 },
  reed: { wave: 'square', partials: [[1, 0.42]], attack: 0.018, hold: true, cut: 1900 },
  whistle: { wave: 'sine', partials: [[1, 0.62], [2, 0.05]], attack: 0.03, hold: true, cut: 5000 },
  brass: { wave: 'sawtooth', partials: [[1, 0.42], [0.997, 0.3]], attack: 0.014, hold: true, cut: 2300 },
  bass: { wave: 'triangle', partials: [[1, 1], [2, 0.4]], attack: 0.006, decay: 0.42, cut: 760 },
};
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
export function tone(ctx, out, voice, t, seconds, midi, gain) {
  const v = VOICES[voice], f = ctx.createBiquadFilter(), g = ctx.createGain();
  const end = v.hold ? t + seconds + 0.1 : t + v.decay;
  f.type = 'lowpass'; f.frequency.value = v.cut;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + v.attack);
  if (v.hold) g.gain.setTargetAtTime(0.0001, Math.max(t + v.attack, end - 0.16), 0.04);
  else g.gain.exponentialRampToValueAtTime(0.0001, end);
  f.connect(g).connect(out);
  for (const [k, level] of v.partials) {
    const o = ctx.createOscillator(), p = ctx.createGain();
    o.type = v.wave; o.frequency.value = hz(midi) * k; p.gain.value = level;
    o.connect(p).connect(f);
    o.start(t); o.stop(end + 0.1);
  }
}
export function hiss(ctx, out, t, seconds, gain, type, freq, to = freq) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noise(ctx); s.loop = true;
  f.type = type; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(to, t + seconds);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  s.connect(f).connect(g).connect(out);
  s.start(t, Math.random() * 0.5); s.stop(t + seconds + 0.02);
}
/** Tono que resbala de una altura a otra: golpes de madera, bombo, avisos. */
export function slide(ctx, out, t, seconds, gain, from, to, wave = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = wave; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + seconds * 0.7);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  o.connect(g).connect(out); o.start(t); o.stop(t + seconds + 0.02);
}
export function drum(ctx, out, kind, t, gain) {
  if (kind === 'k') slide(ctx, out, t, 0.2, gain * 2.4, 120, 48);
  else if (kind === 'w') slide(ctx, out, t, 0.06, gain * 0.9, 980, 760);
  else if (kind === 's') { hiss(ctx, out, t, 0.11, gain * 0.75, 'bandpass', 1900); slide(ctx, out, t, 0.08, gain * 0.6, 240, 170); }
  else if (kind === 'r') hiss(ctx, out, t, 0.07, gain * 0.32, 'bandpass', 5200);
  else hiss(ctx, out, t, 0.05, gain * 0.42, 'highpass', 7000);
}
