/** Efectos. Las notas salen de la escala del nivel, para que calcen con su música. */
import { tone, hiss, slide } from './synth.js';
import { THEMES, pitch } from './themes.js';
import { TRAIN } from './train.js';
import { MECHANICS } from './mechanics.js';
import { tier } from '../engine/streak.js';
const SCALE_STEPS = [0, 2, 4, 7, 9, 11, 14]; // notas de acorde: el acierto sube con la racha y vuelve a partir con más brillo
export const FX = {
  ...TRAIN,
  ...MECHANICS, // los sonidos de cada mecánica, en mechanics.js
  count: (c, o, t, { level = 0, go = false } = {}) => {
    if (go) tone(c, o, 'marimba', t, .25, pitch(THEMES[level], 7), .105);
    else slide(c, o, t, .065, .085, 790, 410, 'triangle');
  },
  transition: (c, o, t) => hiss(c, o, t, .34, .13, 'bandpass', 420, 2400),
  record: (c, o, t) => {
    for (let i = 0; i < 3; i++) tone(c, o, 'bell', t + .76 + .08 * i, .32, 84, .058);
  },
  /** Logro desbloqueado: dos campanas que suben y un brillo. Suena después del final del nivel. */
  award: (c, o, t) => {
    [72, 79, 84, 88].forEach((note, i) => tone(c, o, 'bell', t + 1.5 + i * 0.1, 0.7, note, 0.13));
    hiss(c, o, t + 1.8, 0.8, 0.07, 'highpass', 5200, 8200);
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
