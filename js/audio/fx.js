/** Efectos. Las notas salen de la escala del nivel, para que calcen con su música. */
import { tone, hiss, slide } from './synth.js';
import { THEMES, pitch } from './themes.js';
import { TRAIN } from './train.js';
const SCALE_STEPS = [0, 2, 4, 7, 9, 11, 14]; // notas de acorde: el acierto sube con la racha
export const FX = {
  ...TRAIN,
  tap: (c, o, t) => slide(c, o, t, 0.07, 0.2, 620, 480),
  switch: (c, o, t, { side = 0 }) => {
    slide(c, o, t, 0.07, 0.4, side ? 520 : 420, side ? 700 : 300, 'triangle');
    hiss(c, o, t, 0.04, 0.2, 'bandpass', 2600);
    slide(c, o, t + 0.05, 0.05, 0.22, side ? 900 : 640, side ? 800 : 560);
  },
  depart: (c, o, t) => { hiss(c, o, t, 0.18, 0.3, 'bandpass', 900, 1500); hiss(c, o, t + 0.2, 0.18, 0.22, 'bandpass', 900, 1500); },
  hit: (c, o, t, { streak = 1, level = 0 }) => {
    const d = SCALE_STEPS[Math.min(streak, SCALE_STEPS.length) - 1];
    tone(c, o, 'bell', t, 0.3, pitch(THEMES[level], d) + 12, 0.26);
    tone(c, o, 'marimba', t + 0.08, 0.3, pitch(THEMES[level], d + 2) + 12, 0.24);
  },
  miss: (c, o, t) => { slide(c, o, t, 0.2, 0.3, 230, 170, 'triangle'); slide(c, o, t + 0.17, 0.32, 0.3, 175, 110, 'triangle'); },
  /** Rociada de pintura y dos notas que suben. */
  paint: (c, o, t, { level = 0 }) => {
    hiss(c, o, t, 0.2, 0.22, 'bandpass', 3400, 1900);
    tone(c, o, 'marimba', t + 0.05, 0.2, pitch(THEMES[level], 2) + 12, 0.15); tone(c, o, 'marimba', t + 0.13, 0.2, pitch(THEMES[level], 4) + 12, 0.15);
  },
  /** Semáforo: frenos, vuelta a partir, recarga completa y «todavía no». */
  brake: (c, o, t) => { slide(c, o, t, 0.06, 0.3, 700, 420, 'triangle'); hiss(c, o, t + 0.03, 0.3, 0.16, 'bandpass', 3000, 1500); slide(c, o, t + 0.03, 0.12, 0.3, 120, 60); },
  green: (c, o, t) => { slide(c, o, t, 0.08, 0.26, 460, 720, 'triangle'); hiss(c, o, t + 0.06, 0.16, 0.18, 'bandpass', 700, 1200); },
  charged: (c, o, t, { level = 0 }) => tone(c, o, 'bell', t, 0.3, pitch(THEMES[level], 7) + 12, 0.1),
  refuse: (c, o, t) => { slide(c, o, t, 0.05, 0.2, 210, 170, 'triangle'); slide(c, o, t + 0.07, 0.05, 0.16, 190, 150, 'triangle'); },
  win: (c, o, t, { level = 0 }) => {
    [0, 2, 4, 7].forEach((d, i) => tone(c, o, 'piano', t + i * 0.11, 0.5, pitch(THEMES[level], d) + 12, 0.24));
    for (let i = 0; i < 3; i++) tone(c, o, 'bell', t + 0.5 + i * 0.16, 0.6, pitch(THEMES[level], [7, 9, 11][i]) + 12, 0.26);
  },
  lose: (c, o, t, { level = 0 }) => [4, 2, 0].forEach((d, i) => tone(c, o, 'piano', t + i * 0.2, 0.5, pitch(THEMES[level], d), 0.24)),
};
