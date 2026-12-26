/** Sonidos de locomotora a vapor, generados al momento: silbato, resoplidos, vapor y campana. */
import { hiss, slide, tone } from './synth.js';

const CHIME = [311, 370, 415, 494, 622]; // las cinco notas de un silbato a vapor clásico
/** Un toque de silbato: sube al abrir la válvula, tiembla un poco y cae al cerrarla. */
function blow(c, out, t, seconds, gain, pitch = 1) {
  const g = c.createGain(), f = c.createBiquadFilter(), shake = c.createOscillator(), depth = c.createGain(), end = t + seconds;
  f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2400, t + 0.18); f.frequency.linearRampToValueAtTime(800, end + 0.25);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + 0.1); g.gain.setValueAtTime(gain, end); g.gain.exponentialRampToValueAtTime(0.0001, end + 0.4);
  shake.frequency.value = 5.5; depth.gain.value = 7; shake.connect(depth); shake.start(t); shake.stop(end + 0.5);
  f.connect(g).connect(out);
  CHIME.forEach((hz, i) => {
    const o = c.createOscillator(), level = c.createGain(), base = hz * pitch;
    o.type = i % 2 ? 'triangle' : 'sawtooth'; level.gain.value = i % 2 ? 0.26 : 0.11;
    o.frequency.setValueAtTime(base * 0.93, t); o.frequency.linearRampToValueAtTime(base, t + 0.16); o.frequency.setValueAtTime(base, end); o.frequency.linearRampToValueAtTime(base * 0.9, end + 0.38);
    depth.connect(o.detune); o.connect(level).connect(f); o.start(t); o.stop(end + 0.5);
  });
  hiss(c, out, t, seconds + 0.35, gain * 0.35, 'bandpass', 2300);
}
/** Un resoplido: golpe grave y soplido de vapor. */
function chuff(c, out, t, gain, strong) {
  hiss(c, out, t, 0.17, gain * (strong ? 1 : 0.65), 'bandpass', strong ? 520 : 760, 300);
  hiss(c, out, t, 0.1, gain * 0.3, 'highpass', 3200);
  slide(c, out, t, 0.12, gain * (strong ? 0.5 : 0.3), 95, 55);
}
/** Fila de resoplidos, con acento cada cuatro; `from` y `to` son los segundos entre uno y otro. */
function chuffs(c, out, t, count, from, to, gain, fade = 0) {
  for (let i = 0; i < count; i++) {
    const k = i / (count - 1);
    chuff(c, out, t, gain * (1 - fade * k), i % 4 === 0);
    t += from + (to - from) * k;
  }
}
/** Los dos ejes pasan por cada junta de la vía. */
function wheels(c, out, t, gain) {
  for (const delay of [0, 0.045]) {
    slide(c, out, t + delay, 0.095, gain, 220, 85, 'triangle');
    hiss(c, out, t + delay, 0.055, gain * 0.75, 'bandpass', 1750, 620);
  }
}

export const TRAIN = {
  whistle: (c, o, t, { gain = 0.2, pitch = 1 }) => { blow(c, o, t, 0.22, gain, pitch); blow(c, o, t + 0.5, 0.85, gain, pitch); },
  toot: (c, o, t, { gain = 0.18, pitch = 1 }) => blow(c, o, t, 0.3, gain, pitch),
  chuffing: (c, o, t, { gain = 0.3 }) => chuffs(c, o, t, 12, 0.24, 0.2, gain, 0.8),
  steam: (c, o, t, { gain = 0.2 }) => { hiss(c, o, t, 1.5, gain, 'highpass', 2600, 1200); hiss(c, o, t + 0.05, 1.1, gain * 0.7, 'bandpass', 900, 500); },
  bell: (c, o, t, { gain = 0.16 }) => { for (let i = 0; i < 4; i++) tone(c, o, 'bell', t + i * 0.42, 0.5, i % 2 ? 79 : 81, gain); },
  /** El tren negro cruza su túnel: un toque corto y resoplidos que se alejan. */
  pass: (c, o, t) => { blow(c, o, t + 0.05, 0.16, 0.11, 0.8); chuffs(c, o, t, 9, 0.1, 0.16, 0.26, 0.92); },
  /** La entrada de la pantalla entre niveles dura 1,2 s (train-in). */
  arriving: (c, o, t) => {
    chuffs(c, o, t, 6, 0.11, 0.31, 0.29, 0.55);
    for (const at of [0.05, 0.2, 0.41, 0.7, 1.09]) wheels(c, o, t + at, 0.17);
    // Freno neumático, enganche al detenerse y descarga de vapor.
    hiss(c, o, t + 0.75, 0.6, 0.19, 'bandpass', 3400, 850);
    slide(c, o, t + 1.18, 0.21, 0.22, 150, 48);
    TRAIN.steam(c, o, t + 1.2, { gain: 0.14 });
    tone(c, o, 'bell', t + 1.34, 0.55, 81, 0.11);
  },
  /** Al pulsar ¡Vamos! el tren sale en 0,55 s (train-out). */
  leaving: (c, o, t) => {
    blow(c, o, t, 0.16, 0.17);
    chuffs(c, o, t + 0.04, 4, 0.19, 0.07, 0.34, 0.65);
    wheels(c, o, t + 0.11, 0.18);
    wheels(c, o, t + 0.32, 0.13);
    wheels(c, o, t + 0.46, 0.08);
  },
};

const AMBIENT = [['whistle', 0.16], ['toot', 0.16], ['chuffing', 0.36], ['chuffing', 0.36], ['steam', 0.11], ['bell', 0.08]];
/** Ambiente al azar mientras se juega: cada tanto un sonido suave, nunca el mismo dos veces seguidas. `play(nombre, opciones)` lo toca. */
export function createAmbience(play, random = Math.random, animals = []) {
  const herd = [...animals];
  if (animals.includes('cow') || animals.includes('sheep')) herd.push('bell');
  let animal = 0, turn = 0;
  let next = 7 + random() * 7, last = '';
  return (time) => {
    if (time < next) return;
    // En la granja se alternan los animales y el tren sin superponer llamadas.
    if (herd.length && turn++ % 2 === 0) {
      if (play('animal', { kind: herd[animal % herd.length] }) === false) {
        turn--; next = time + 2;
        return;
      }
      animal++;
      next = time + 8 + random() * 5;
      return;
    }
    const options = AMBIENT.filter(([name]) => name !== last), [name, gain] = options[Math.floor(random() * options.length)];
    last = name; next = time + (herd.length ? 8 + random() * 5 : 11 + random() * 13);
    play(name, { gain, pitch: 0.9 + random() * 0.16 });
  };
}
