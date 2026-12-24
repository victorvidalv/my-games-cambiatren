/**
 * Un tema por nivel, compuesto por reglas: acordes, bajo, arpegio y una melodía que siempre es la misma.
 * scale: semitonos de la escala. chords: grado de cada compás (8). lead/arp: timbres de js/audio/synth.js.
 * beat: golpe de acompañamiento por corcheas (k bombo suave, h platillo, w madera, . silencio).
 */
import { createRng } from '../engine/rng.js';
const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10], LYDIAN = [0, 2, 4, 6, 7, 9, 11], MIXO = [0, 2, 4, 5, 7, 9, 10];
export const THEMES = [
  { name: 'Playa', bpm: 96, root: 60, scale: MAJOR, chords: [0, 3, 0, 4, 0, 3, 4, 0], lead: 'marimba', arp: 'pluck', arpUp: [0, 2, 1, 2], beat: 'k.hhk.h.', density: 0.55 },
  { name: 'Pradera', bpm: 100, root: 62, scale: MAJOR, chords: [0, 5, 3, 4, 0, 5, 3, 4], lead: 'flute', arp: 'pluck', arpUp: [0, 1, 2, 1], beat: 'k...h...', density: 0.45 },
  { name: 'Viñedo', bpm: 104, root: 57, scale: DORIAN, chords: [0, 3, 0, 6, 0, 3, 4, 0], lead: 'accordion', arp: 'pluck', arpUp: [0, 2, 1, 2], beat: 'k.h.w.h.', density: 0.45 },
  { name: 'Pueblo', bpm: 108, root: 65, scale: MAJOR, chords: [0, 0, 3, 4, 5, 3, 4, 0], lead: 'piano', arp: 'pluck', arpUp: [0, 2, 1, 2], beat: 'k.w.k.w.', density: 0.6 },
  { name: 'Bosque', bpm: 100, root: 55, scale: MIXO, chords: [0, 6, 3, 0, 0, 6, 4, 0], lead: 'flute', arp: 'marimba', arpUp: [0, 1, 2, 1], beat: 'k..w..w.', density: 0.5 },
  { name: 'Laguna', bpm: 92, root: 63, scale: LYDIAN, chords: [0, 1, 0, 4, 5, 1, 4, 0], lead: 'bell', arp: 'pluck', arpUp: [0, 1, 2, 1], beat: '....h...', density: 0.4 },
  { name: 'Desierto', bpm: 104, root: 57, scale: [0, 1, 4, 5, 7, 8, 10], chords: [0, 1, 0, 6, 0, 1, 6, 0], lead: 'pluck', arp: 'marimba', arpUp: [0, 2, 0, 1], beat: 'k..wk.w.', density: 0.6 },
  { name: 'Otoño', bpm: 96, root: 62, scale: MINOR, chords: [0, 5, 2, 6, 0, 5, 3, 4], lead: 'piano', arp: 'pluck', arpUp: [0, 1, 2, 1], beat: 'k...h.h.', density: 0.5 },
  { name: 'Cañón', bpm: 112, root: 64, scale: MINOR, chords: [0, 6, 5, 6, 0, 6, 3, 0], lead: 'accordion', arp: 'pluck', arpUp: [0, 2, 1, 2], beat: 'k.hhk.hw', density: 0.5 },
  { name: 'Nevado', bpm: 104, root: 67, scale: MAJOR, chords: [0, 2, 5, 3, 0, 2, 3, 4], lead: 'bell', arp: 'marimba', arpUp: [0, 1, 2, 1], beat: 'h.h.h.h.', density: 0.55 },
  { name: 'Glaciar', bpm: 108, root: 59, scale: DORIAN, chords: [0, 2, 3, 6, 0, 2, 6, 0], lead: 'bell', arp: 'pluck', arpUp: [0, 2, 1, 2], beat: 'k.h.h.h.', density: 0.5 },
  { name: 'Volcán', bpm: 120, root: 60, scale: MINOR, chords: [0, 0, 5, 6, 0, 0, 3, 4], lead: 'accordion', arp: 'marimba', arpUp: [0, 0, 2, 1], beat: 'k.wkk.w.', density: 0.6 },
  { name: 'Noche', bpm: 112, root: 57, scale: MINOR, chords: [0, 3, 6, 2, 5, 3, 4, 0], lead: 'flute', arp: 'bell', arpUp: [0, 1, 2, 1], beat: 'k...h...', density: 0.45 },
  { name: 'Aurora', bpm: 116, root: 66, scale: LYDIAN, chords: [0, 1, 5, 4, 0, 1, 2, 4], lead: 'bell', arp: 'pluck', arpUp: [0, 2, 1, 2], beat: 'k.h.k.h.', density: 0.55 },
  { name: 'Cielo', bpm: 124, root: 60, scale: MAJOR, chords: [0, 4, 5, 3, 0, 4, 3, 4], lead: 'marimba', arp: 'bell', arpUp: [0, 2, 1, 2], beat: 'k.hhk.hh', density: 0.7 },
];
export const pitch = ({ root, scale }, degree) => root + scale[((degree % 7) + 7) % 7] + 12 * Math.floor(degree / 7);

/** Melodía de 8 compases: notas del acorde en los tiempos fuertes y pasos vecinos entre medio. */
function compose(theme, seed) {
  const rng = createRng(seed * 7919 + 5);
  const chordTone = (chord, near) => {
    const all = [];
    for (let o = -1; o <= 2; o++) for (const k of [0, 2, 4]) all.push(chord + k + o * 7);
    return all.filter((d) => d >= 4 && d <= 14).sort((a, b) => Math.abs(a - near) - Math.abs(b - near))[Math.floor(rng() ** 1.6 * 3)];
  };
  // Dos frases de ritmo; se alternan para que la melodía se recuerde.
  const rhythm = [0, 1].map(() => [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => i === 0 || rng() < theme.density * (i % 2 ? 0.55 : 1.1)));
  const bars = [];
  let at = 7;
  for (let b = 0; b < 8; b++) {
    const last = b % 4 === 3;
    const slots = last ? [0, 2].filter((i) => i === 0 || rng() < 0.6) : rhythm[b % 2];
    bars.push(slots.map((slot, i) => {
      at = slot % 4 === 0 ? chordTone(theme.chords[b], at) : Math.min(14, Math.max(4, at + (rng() < 0.5 ? -1 : 1)));
      return { slot, degree: at, len: (slots[i + 1] ?? 8) - slot };
    }));
  }
  return bars;
}
const cache = new Map();
/** Notas de un compás (8 corcheas). Vueltas: entra de a poco, y cada tanto la melodía descansa. */
export function barNotes(id, index) {
  const theme = THEMES[id];
  if (!cache.has(id)) cache.set(id, compose(theme, id + 1));
  const bar = index % 8, turn = Math.floor(index / 8), chord = theme.chords[bar], out = [];
  const add = (voice, slot, degree, len, gain, octave = 0) => out.push({ voice, slot, len, gain, midi: pitch(theme, degree) + octave * 12 });
  add('bass', 0, chord, 3, 0.3, -2);
  add('bass', 4, chord + (bar % 2 ? 4 : 0), 3, 0.24, -2);
  for (const k of [0, 2, 4]) add('pad', 0, chord + k, 8, 0.035, chord > 3 ? -1 : 0);
  for (let i = 0; i < 8; i++) add(theme.arp, i, chord + theme.arpUp[i % 4] * 2, 1, i % 4 ? 0.055 : 0.075, chord > 3 ? -1 : 0);
  if (turn % 4 !== 3 && index >= 2) for (const n of cache.get(id)[bar]) add(theme.lead, n.slot, n.degree, n.len, 0.17);
  if (index >= 4) [...theme.beat].forEach((c, slot) => { if (c !== '.') out.push({ voice: c, slot, len: 1, gain: 0.1 }); });
  return out;
}
export const slotSeconds = (id) => 30 / THEMES[id].bpm;
