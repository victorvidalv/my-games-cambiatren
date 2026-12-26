/** Efectos. Las notas salen de la escala del nivel, para que calcen con su música. */
import { tone, hiss, slide, noise } from './synth.js';
import { THEMES, pitch } from './themes.js';
import { TRAIN } from './train.js';
import { tier } from '../engine/streak.js';
const SCALE_STEPS = [0, 2, 4, 7, 9, 11, 14]; // notas de acorde: el acierto sube con la racha y vuelve a partir con más brillo
export const FX = {
  ...TRAIN,
  transition: (c, o, t) => hiss(c, o, t, .34, .13, 'bandpass', 420, 2400),
  record: (c, o, t) => {
    for (let i = 0; i < 3; i++) tone(c, o, 'bell', t + .76 + .08 * i, .32, 84, .058);
  },
  clean: (c, o, t) => {
    for (let i = 0; i < 12; i++) hiss(c, o, t + .55 + i * .047, .12, .09, 'bandpass', 1900 + i * 260);
  },
  lastLife: (c, o, t) => {
    slide(c, o, t + .42, .6, .15, 145, 41);
    hiss(c, o, t + .48, .8, .11, 'lowpass', 1600, 180);
  },
  tap: (c, o, t) => slide(c, o, t, 0.07, 0.2, 620, 480),
  switch: (c, o, t, { side = 0 }) => {
    slide(c, o, t, 0.07, 0.4, side ? 520 : 420, side ? 700 : 300, 'triangle');
    hiss(c, o, t, 0.04, 0.2, 'bandpass', 2600);
    slide(c, o, t + 0.05, 0.05, 0.22, side ? 900 : 640, side ? 800 : 560);
  },
  depart: (c, o, t) => { hiss(c, o, t, 0.18, 0.3, 'bandpass', 900, 1500); hiss(c, o, t + 0.2, 0.18, 0.22, 'bandpass', 900, 1500); },
  hit: (c, o, t, { streak = 1, level = 0 }) => {
    const d = SCALE_STEPS[(Math.max(1, streak) - 1) % SCALE_STEPS.length], level2 = tier(streak);
    tone(c, o, 'bell', t, 0.3, pitch(THEMES[level], d) + 12, 0.26);
    tone(c, o, 'marimba', t + 0.08, 0.3, pitch(THEMES[level], d + 2) + 12, 0.24);
    if (level2 > 0) tone(c, o, 'marimba', t + 0.15, 0.3, pitch(THEMES[level], d + 4) + 12, 0.18);
    if (level2 > 1) tone(c, o, 'bell', t + 0.22, 0.3, pitch(THEMES[level], d + 7) + 12, 0.12);
  },
  /** Hito de la racha: escalera rápida que sube más mientras más larga. */
  streak: (c, o, t, { streak = 5, level = 0 }) => {
    const n = 4 + tier(streak);
    for (let i = 0; i < n; i++) tone(c, o, 'bell', t + 0.2 + i * 0.065, 0.4, pitch(THEMES[level], i * 2) + 12, 0.15);
    hiss(c, o, t + 0.2, 0.5, 0.1, 'highpass', 5200, 8000);
  },
  /** ¡Justo!: un silbido corto hacia arriba y un golpe seco. */
  close: (c, o, t, { level = 0 }) => {
    slide(c, o, t, 0.16, 0.22, 420, 1500, 'triangle'); hiss(c, o, t, 0.16, 0.16, 'bandpass', 1200, 4200);
    slide(c, o, t + 0.13, 0.08, 0.34, 190, 90); tone(c, o, 'bell', t + 0.14, 0.3, pitch(THEMES[level], 9) + 12, 0.16);
  },
  /** Se rompe una racha larga. */
  broken: (c, o, t, { level = 0 }) => [4, 2, 1].forEach((d, i) => tone(c, o, 'pizz', t + 0.3 + i * 0.09, 0.2, pitch(THEMES[level], d), 0.2)),
  /** Último tren: dos toques de silbato y redoble que crece. */
  last: (c, o, t) => { TRAIN.toot(c, o, t, { gain: 0.22, pitch: 1.12 }); TRAIN.toot(c, o, t + 0.42, { gain: 0.25, pitch: 1.12 }); for (let i = 0; i < 8; i++) hiss(c, o, t + 0.2 + i * 0.09, 0.06, 0.04 + i * 0.014, 'bandpass', 1900); },
  /** Entra el último tren: acorde completo que se abre. */
  finale: (c, o, t, { level = 0 }) => {
    [0, 2, 4].forEach((d) => tone(c, o, 'piano', t, 0.9, pitch(THEMES[level], d), 0.2)); slide(c, o, t, 0.24, 0.5, 130, 50);
    [4, 7, 9, 11, 14].forEach((d, i) => tone(c, o, 'bell', t + 0.08 + i * 0.075, 0.6, pitch(THEMES[level], d) + 12, 0.17)); hiss(c, o, t, 0.9, 0.12, 'highpass', 4800, 7600);
  },
  miss: (c, o, t) => { slide(c, o, t, 0.2, 0.3, 230, 170, 'triangle'); slide(c, o, t + 0.17, 0.32, 0.3, 175, 110, 'triangle'); },
  /** El pestillo se engancha al entrar la locomotora al taller. */
  paintGate: (c, o, t) => {
    slide(c, o, t, .09, .19, 230, 76, 'triangle');
    hiss(c, o, t, .07, .24, 'bandpass', 1700, 750);
    slide(c, o, t + .055, .075, .12, 580, 185, 'triangle');
    hiss(c, o, t + .055, .06, .17, 'highpass', 3200);
  },
  /** La boquilla barre el tren al cambiar de color en el centro. */
  paintSpray: (c, o, t, { speed = 2 } = {}) => {
    const duration = Math.min(.58, .54 / speed);
    const src = c.createBufferSource(), filter = c.createBiquadFilter(), volume = c.createGain();
    src.buffer = noise(c);
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, t);
    filter.frequency.linearRampToValueAtTime(4400, t + duration * .55);
    filter.frequency.linearRampToValueAtTime(2100, t + duration);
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
  /** Las conectadas se cambian el color: dos notas que se cruzan. */
  swap: (c, o, t, { level = 0 }) => {
    hiss(c, o, t + 0.1, 0.22, 0.1, 'bandpass', 1500, 2900);
    [[4, 7], [7, 4]].forEach((pair, i) => pair.forEach((d) => tone(c, o, i ? 'bell' : 'marimba', t + 0.12 + i * 0.16, 0.22, pitch(THEMES[level], d) + 12, 0.09)));
  },
  /** Semáforo: frenos, vuelta a partir, uso recuperado y «todavía no». */
  brake: (c, o, t) => { slide(c, o, t, 0.06, 0.3, 700, 420, 'triangle'); hiss(c, o, t + 0.03, 0.3, 0.16, 'bandpass', 3000, 1500); slide(c, o, t + 0.03, 0.12, 0.3, 120, 60); },
  green: (c, o, t) => { TRAIN.toot(c, o, t + 0.04, { gain: 0.2, pitch: 1.05 }); hiss(c, o, t, 0.5, 0.14, 'highpass', 2600, 1400); slide(c, o, t, 0.08, 0.26, 460, 720, 'triangle'); hiss(c, o, t + 0.06, 0.16, 0.18, 'bandpass', 700, 1200); },
  charged: (c, o, t, { level = 0 }) => tone(c, o, 'bell', t, 0.3, pitch(THEMES[level], 7) + 12, 0.1),
  refuse: (c, o, t) => { slide(c, o, t, 0.05, 0.2, 210, 170, 'triangle'); slide(c, o, t + 0.07, 0.05, 0.16, 190, 150, 'triangle'); },
  win: (c, o, t, { level = 0 }) => {
    [0, 2, 4, 7].forEach((d, i) => tone(c, o, 'piano', t + i * 0.11, 0.5, pitch(THEMES[level], d) + 12, 0.24));
    for (let i = 0; i < 3; i++) tone(c, o, 'bell', t + 0.5 + i * 0.16, 0.6, pitch(THEMES[level], [7, 9, 11][i]) + 12, 0.26);
  },
  /** Subida perfecta: la escalera del triunfo sigue subiendo, con brillo. */
  perfect: (c, o, t, { level = 0 }) => {
    for (let i = 0; i < 10; i++) tone(c, o, 'bell', t + 0.95 + i * 0.09, 0.7, pitch(THEMES[level], [0, 2, 4, 7, 9, 11, 14, 11, 14, 16][i]) + 12, 0.16);
    hiss(c, o, t + 0.95, 1.4, 0.1, 'highpass', 4800, 8200);
  },
  lose: (c, o, t, { level = 0 }) => [4, 2, 0].forEach((d, i) => tone(c, o, 'piano', t + i * 0.2, 0.5, pitch(THEMES[level], d), 0.24)),
};
