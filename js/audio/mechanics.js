/**
 * Los sonidos de las seis mecánicas, un bloque por cada una. Todos se generan al momento, salvo las voces de los animales,
 * que son las muestras de la carpeta samples (cow, horse y sheep). Quién los toca: js/app/play.js.
 * Cada función recibe el audio (`c`), por dónde sale (`o`), cuándo (`t`) y lo que necesite saber.
 */
import { tone, hiss, slide, noise } from './synth.js';
import { THEMES, pitch } from './themes.js';
import { TRAIN } from './train.js';

/* ---- 1. TALLER DE PINTURA: paintGate (entra), paintSpray (se pinta), paint (asoma el color nuevo) ---- */
const shop = {
  /** El pestillo se engancha al entrar la locomotora al taller. */
  paintGate: (c, o, t, { shop = 0 } = {}) => {
    const ratio = shop ? 1.26 : 1;
    slide(c, o, t, .09, .19, 230 * ratio, 76 * ratio, 'triangle');
    hiss(c, o, t, .07, .24, 'bandpass', 1700, 750);
    slide(c, o, t + .055, .075, .12, 580 * ratio, 185 * ratio, 'triangle');
    hiss(c, o, t + .055, .06, .17, 'highpass', 3200);
  },
  /** La boquilla barre el tren al cambiar de color en el centro. */
  paintSpray: (c, o, t, { speed = 2, shop = 0 } = {}) => {
    const duration = Math.min(.58, .54 / speed);
    const src = c.createBufferSource(), filter = c.createBiquadFilter(), volume = c.createGain();
    src.buffer = noise(c);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(shop ? 2700 : 1900, t);
    filter.frequency.linearRampToValueAtTime(shop ? 5800 : 4400, t + duration * .55);
    filter.frequency.linearRampToValueAtTime(shop ? 2900 : 2100, t + duration);
    volume.gain.setValueAtTime(0, t);
    volume.gain.linearRampToValueAtTime(.22, t + .018);
    volume.gain.linearRampToValueAtTime(.16, t + duration * .72);
    volume.gain.linearRampToValueAtTime(0, t + duration);
    src.connect(filter).connect(volume).connect(o);
    src.start(t, Math.random() * .35, duration);
  },
  /** Salpicadura y destello al asomar el nuevo color. */
  paint: (c, o, t, { level = 0 }) => {
    hiss(c, o, t, .16, .24, 'bandpass', 1850, 590);
    for (const [i, hz] of [370, 620, 510].entries()) {
      slide(c, o, t + i * .031, .082, .095, hz, hz * 1.9);
    }
    tone(c, o, 'marimba', t + 0.05, 0.2, pitch(THEMES[level], 2) + 12, 0.15); tone(c, o, 'marimba', t + 0.13, 0.2, pitch(THEMES[level], 4) + 12, 0.15);
  },
};

/* ---- 2. SEMÁFORO: brake (rojo), green (verde), charged (uso recuperado), refuse (todavía no) ---- */
const signal = {
  /** Semáforo: frenos, vuelta a partir, uso recuperado y «todavía no». */
  brake: (c, o, t) => { slide(c, o, t, 0.06, 0.3, 700, 420, 'triangle'); hiss(c, o, t + 0.03, 0.3, 0.16, 'bandpass', 3000, 1500); slide(c, o, t + 0.03, 0.12, 0.3, 120, 60); },
  green: (c, o, t) => { TRAIN.toot(c, o, t + 0.04, { gain: 0.2, pitch: 1.05 }); hiss(c, o, t, 0.5, 0.14, 'highpass', 2600, 1400); slide(c, o, t, 0.08, 0.26, 460, 720, 'triangle'); hiss(c, o, t + 0.06, 0.16, 0.18, 'bandpass', 700, 1200); },
  charged: (c, o, t, { level = 0 }) => tone(c, o, 'bell', t, 0.3, pitch(THEMES[level], 7) + 12, 0.1),
  refuse: (c, o, t) => { slide(c, o, t, 0.05, 0.2, 210, 170, 'triangle'); slide(c, o, t + 0.07, 0.05, 0.16, 190, 150, 'triangle'); },
};

/* ---- 3. ESTACIONES CONECTADAS Y LAS QUE SE TURNAN: swap ---- */
const stations = {
  /** Las conectadas se cambian el color: dos notas que se cruzan. */
  swap: (c, o, t, { level = 0, turn = false }) => {
    if (turn) { // Baja una persiana, se destraba la otra y abre el andén.
      slide(c, o, t, .13, .16, 290, 75, 'triangle');
      hiss(c, o, t + .03, .21, .14, 'bandpass', 2400, 740);
      slide(c, o, t + .21, .055, .16, 640, 240, 'triangle');
      tone(c, o, 'bell', t + .26, .24, pitch(THEMES[level], 11), .12);
      return;
    }
    hiss(c, o, t + 0.1, 0.22, 0.1, 'bandpass', 1500, 2900);
    [[4, 7], [7, 4]].forEach((pair, i) => pair.forEach((d) => tone(c, o, i ? 'bell' : 'marimba', t + 0.12 + i * 0.16, 0.22, pitch(THEMES[level], d) + 12, 0.09)));
  },
};

/* ---- 4. DOBLE TALLER: paintSecond (asoma el color en el segundo; la entrada y la pintura son las del primero, más agudas) ---- */
const second = {
  /** Lo mismo que el primero, una tercera más arriba y con una nota más: por el oído se sabe cuál de los dos pintó. */
  paintSecond: (c, o, t, { level = 0 }) => {
    hiss(c, o, t, .15, .22, 'bandpass', 2700, 900);
    for (const [i, hz] of [520, 860, 700].entries()) slide(c, o, t + i * .028, .075, .09, hz, hz * 1.9);
    [4, 6, 9].forEach((d, i) => tone(c, o, 'marimba', t + 0.05 + i * 0.07, 0.2, pitch(THEMES[level], d) + 12, 0.14));
  },
};

/* ---- 5. RESCATE: rescueCall (alguien aparece en la vía), rescueSaved (a salvo), ghostEnter (el fantasma se sube), ghostArrive (llega) ---- */
const rescue = {
  /** Campanilla de alarma, corta y aguda, y encima una voz que llama: «¡eh, eh!». Los animales llaman con su propia muestra (ver index.js). */
  rescueCall: (c, o, t, { who = null }) => {
    for (let i = 0; i < 4; i++) tone(c, o, 'bell', t + i * 0.085, 0.12, i % 2 ? 88 : 93, 0.13);
    if (!who) for (const [at, from] of [[0.05, 430], [0.3, 500]]) voice(c, o, t + at, 0.19, from);
  },
  /** A salvo: un salto hacia arriba y dos notas contentas. */
  rescueSaved: (c, o, t, { level = 0 }) => {
    slide(c, o, t, 0.13, 0.24, 330, 880, 'triangle');
    [4, 7, 11].forEach((d, i) => tone(c, o, 'bell', t + 0.08 + i * 0.075, 0.35, pitch(THEMES[level], d) + 12, 0.17));
    hiss(c, o, t + 0.08, 0.22, 0.07, 'highpass', 5000, 7600);
  },
  /** El fantasma se sube al tren: un lamento que sube y baja con viento detrás. */
  ghostEnter: (c, o, t) => { wail(c, o, t, 0.85, [[0, 260], [0.35, 540], [1, 215]], 0.19); hiss(c, o, t, 0.8, 0.09, 'bandpass', 500, 1500); },
  /** Llega con el fantasma a bordo: una risa grave, tres sílabas que caen, antes del golpe de vida perdida. */
  ghostArrive: (c, o, t) => [0, 0.15, 0.3].forEach((at, i) => wail(c, o, t + at, 0.17, [[0, 420 - i * 60], [1, 270 - i * 50]], 0.16)),
};

/* ---- 6. DESVÍOS UNIDOS: linkedSwitch (dos agujas y la barra que las une) ---- */
const linked = {
  /** El golpe del desvío de siempre dos veces, con el roce metálico de la barra entre medio. */
  linkedSwitch: (c, o, t, { side = 0 }) => {
    for (const [i, at] of [0, 0.085].entries()) {
      slide(c, o, t + at, 0.07, 0.34, (side ? 520 : 420) * (1 + i * 0.26), (side ? 700 : 300) * (1 + i * 0.26), 'triangle');
      hiss(c, o, t + at, 0.04, 0.17, 'bandpass', 2600 + i * 700);
    }
    hiss(c, o, t + 0.015, 0.09, 0.1, 'bandpass', 4200, 5600);
    slide(c, o, t + 0.13, 0.06, 0.16, side ? 1150 : 820, side ? 1000 : 700);
  },
};

/** Tono que tiembla y sigue una curva de alturas: [[momento de 0 a 1, hercios]…]. */
function wail(c, out, t, seconds, curve, gain) {
  const o = c.createOscillator(), second = c.createOscillator(), shake = c.createOscillator(), depth = c.createGain(), g = c.createGain(), end = t + seconds;
  o.type = 'sine'; second.type = 'triangle'; second.detune.value = 14; shake.frequency.value = 7; depth.gain.value = 32;
  for (const x of [o, second]) { curve.forEach(([k, hz], i) => x.frequency[i ? 'exponentialRampToValueAtTime' : 'setValueAtTime'](hz, t + k * seconds)); shake.connect(depth); depth.connect(x.detune); x.connect(g); x.start(t); x.stop(end + 0.05); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + Math.min(0.12, seconds * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, end);
  g.connect(out); shake.start(t); shake.stop(end + 0.05);
}
/** Una sílaba: zumbido de garganta por dos filtros que hacen de boca. */
function voice(c, out, t, seconds, hz) {
  const o = c.createOscillator(), g = c.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(hz * 0.82, t); o.frequency.linearRampToValueAtTime(hz, t + 0.05); o.frequency.linearRampToValueAtTime(hz * 0.78, t + seconds);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.3, t + 0.025); g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  for (const [freq, level] of [[760, 1], [1750, 0.55]]) { const f = c.createBiquadFilter(), k = c.createGain(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 5; k.gain.value = level; o.connect(f).connect(k).connect(g); }
  g.connect(out); o.start(t); o.stop(t + seconds + 0.05);
}

export const MECHANICS = { ...shop, ...signal, ...stations, ...second, ...rescue, ...linked };
