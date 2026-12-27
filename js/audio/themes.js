/**
 * Un tema por nivel, escrito nota por nota. Cada compás tiene 8 corcheas y cada letra es una:
 * 0-9 y a-e son grados de la escala (7 es la tónica, e la tónica de arriba), - alarga la nota y . es silencio.
 * a: frase de 4 compases; end: su final cuando se repite, ya en la tónica; b: el puente.
 * chords: grado del acorde de cada compás. bass: grados sobre el acorde. comp: golpes de acorde (x).
 * beat: batería en semicorcheas o corcheas (k bombo, s caja suave, w madera, h platillo, r maraca).
 * swing: cuánto se atrasa cada segunda corchea. level: iguala el volumen entre temas.
 */
const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10], DORIAN = [0, 2, 3, 5, 7, 9, 10], LYDIAN = [0, 2, 4, 6, 7, 9, 11], MIXO = [0, 2, 4, 5, 7, 9, 10], PHRYGIAN = [0, 1, 4, 5, 7, 8, 10];
export const THEMES = [
  { name: 'Playa', bpm: 116, root: 60, scale: MAJOR, lead: 'marimba', second: 'flute', chordVoice: 'pluck', swing: 0, level: 1.11,
    chords: { a: [0, 3, 4, 0], b: [3, 0, 3, 4] }, bass: '0..0..4.', comp: '..x..x..', beat: 'k.r.r.k.w.r.k.r.',
    a: ['7.79.b.9', 'a.ac.b.a', 'b.b8.9.8', '7..9b...'], end: '7..77...', b: ['c-.ac.ba', 'b-.9b.97', 'a.ab.cb.', 'b..db...'] },
  { name: 'Pradera', bpm: 120, root: 60, scale: MAJOR, lead: 'flute', second: 'pluck', chordVoice: 'pizz', swing: 0.24, level: 1.21,
    chords: { a: [0, 4, 5, 3], b: [5, 3, 0, 4] }, bass: '0...4...', comp: '..x...x.', beat: 'k.h.s.h.',
    a: ['9.b9.78.', '8.b8.67.', '7.c7.9b.', 'a-9a7...'], end: '7.9.7...', b: ['c-c.9.b.', 'a-a.c.a.', '9-9.b.9.', '8.9.b-..'] },
  { name: 'Viñedo', bpm: 118, root: 57, scale: DORIAN, lead: 'accordion', second: 'pizz', chordVoice: 'pizz', swing: 0, level: 1.27,
    chords: { a: [0, 3, 0, 6], b: [2, 6, 3, 4] }, bass: '0...4...', comp: '..xx..x.', beat: 'k...s.r.k.r.s...',
    a: ['7.9b.9.7', 'a.9a.c.a', 'b.a9.7.8', '8..68...'], end: '7.4.7...', b: ['b-.b9.b.', 'a-.a8.a.', 'c-.ca.cb', 'b.d.8...'] },
  { name: 'Pueblo', bpm: 126, root: 60, scale: MAJOR, lead: 'piano', second: 'reed', chordVoice: 'pluck', swing: 0.2, level: 0.98,
    chords: { a: [0, 5, 1, 4], b: [3, 0, 1, 4] }, bass: '0.4.0.4.', comp: '.x.x.x.x', beat: 'k.s.k.sh',
    a: ['9b.9b.9.', '9c.9c.9.', '8a.8c.a.', '8b.d8...'], end: '9b.97...', b: ['c.ca.7..', 'b.b9.7..', 'a.ac.8a.', 'b.a.8.6.'] },
  { name: 'Bosque', bpm: 112, root: 58, scale: MIXO, lead: 'reed', second: 'marimba', chordVoice: 'pizz', swing: 0.18, level: 1.06,
    chords: { a: [0, 6, 3, 0], b: [6, 3, 6, 4] }, bass: '0.0.4.2.', comp: '..x..xx.', beat: 'k.wh.kw.',
    a: ['7.9.b.97', '6.8.a.86', 'a.7.a.c.', 'b--.9-..'], end: '7.8.7...', b: ['d-a.8.a.', 'c-a.7.a.', 'd-a.8.d.', 'b.b.8b..'] },
  { name: 'Laguna', bpm: 110, root: 58, scale: LYDIAN, lead: 'bell', second: 'flute', chordVoice: 'pluck', swing: 0, level: 1.05,
    chords: { a: [0, 1, 0, 4], b: [5, 1, 5, 4] }, bass: '0..4..0.', comp: 'x..x..x.', beat: 'k.r.h.r.r.k.h.r.',
    a: ['b.9.b.9b', 'c.a.c.ac', 'b.97.9..', 'd..b8...'], end: '7.b.7...', b: ['c--97.9.', 'a--c8.a.', '9.7.9.c.', 'b.d.b...'] },
  { name: 'Desierto', bpm: 120, root: 57, scale: PHRYGIAN, lead: 'pluck', second: 'reed', chordVoice: 'marimba', swing: 0, level: 1.08,
    chords: { a: [0, 1, 0, 6], b: [3, 1, 3, 0] }, bass: '0.00.4..', comp: '...x..x.', beat: 'k..wk.w.k.w.s.ww',
    a: ['7.89.b.9', 'a.98.a.8', '9.87.4.7', '8.a86...'], end: '98787...', b: ['c.ba.c.a', 'c.a8.a.8', 'a.b.c.ba', 'b.9.b...'] },
  { name: 'Otoño', bpm: 118, root: 57, scale: MINOR, lead: 'piano', second: 'reed', chordVoice: 'pizz', swing: 0.26, level: 1.09,
    chords: { a: [0, 3, 6, 2], b: [5, 6, 0, 4] }, bass: '0.2.4.2.', comp: '..x..x..', beat: 'k.hsh.hs',
    a: ['b.b9.7.9', 'a.ac.a.7', 'a.a8.6.8', '9..b9...'], end: '7..47...', b: ['c.9.c.9b', 'd.a.d.ac', 'e.b.e.b9', 'b.a.8...'] },
  { name: 'Cañón', bpm: 130, root: 57, scale: MINOR, lead: 'whistle', second: 'accordion', chordVoice: 'pluck', swing: 0, level: 0.99,
    chords: { a: [0, 0, 5, 6], b: [2, 6, 5, 6] }, bass: '0.0.4.0.', comp: '.xx..xx.', beat: 'k.hhw.hhk.hhw.hh',
    a: ['b--ab-9-', '7.7.9-..', 'c--bc-9-', 'a.a.8-..'], end: '9.8.7-..', b: ['b-b9b-d-', 'd-d8a-..', 'c-cbc-9-', '8-9-a-..'] },
  { name: 'Nevado', bpm: 124, root: 60, scale: MAJOR, lead: 'bell', second: 'marimba', chordVoice: 'pizz', swing: 0, level: 1.05,
    chords: { a: [0, 5, 3, 4], b: [3, 0, 1, 4] }, bass: '0..00.4.', comp: '..x...x.', beat: 'k.r.r.r.s.r.r.r.',
    a: ['b9b.7.9.', 'c9c.7.9.', 'cac.7.a.', 'b.ab8...'], end: 'b.987...', b: ['a.c.e.ca', 'b.9.e.b9', 'a.8.c.a8', 'b.b.d...'] },
  { name: 'Glaciar', bpm: 122, root: 58, scale: DORIAN, lead: 'marimba', second: 'bell', chordVoice: 'pluck', swing: 0, level: 1.16,
    chords: { a: [0, 2, 6, 3], b: [3, 6, 0, 6] }, bass: '0..0..0.', comp: 'x..x..x.', beat: 'k.h.h.k.h.h.k.h.',
    a: ['7..b..9.', 'b..9..b.', 'a..8..a.', 'c..a7...'], end: '9..87...', b: ['c.c.a.7a', 'a.a.8.68', 'b.b.9.79', '8.a.d...'] },
  { name: 'Volcán', bpm: 134, root: 57, scale: MINOR, lead: 'brass', second: 'piano', chordVoice: 'marimba', swing: 0, level: 0.96,
    chords: { a: [0, 0, 5, 6], b: [3, 0, 5, 4] }, bass: '00.00.4.', comp: '..x..x.x', beat: 'k.hhs.h.k.k.s.hh',
    a: ['7.77.9.b', '7.77.b.9', 'c.cc.b.9', '8.8a8...'], end: '9.897...', b: ['a.a.c.ca', 'b.b.9.97', 'c.c.9.7c', 'b.b.8...'] },
  { name: 'Noche', bpm: 120, root: 57, scale: MINOR, lead: 'reed', second: 'bell', chordVoice: 'pizz', swing: 0.2, level: 1.03,
    chords: { a: [0, 6, 5, 4], b: [3, 6, 2, 5] }, bass: '0.4.0.4.', comp: '.x..x..x', beat: 'k.hws.h.',
    a: ['7-.9b.a9', '8-.ad.ca', 'c-.9c.b9', 'b-.a8...'], end: '9.8.7-..', b: ['c-a.7-..', 'd-a.8-..', 'b-9.d-.b', 'c.9.7...'] },
  { name: 'Aurora', bpm: 128, root: 57, scale: LYDIAN, lead: 'bell', second: 'whistle', chordVoice: 'pluck', swing: 0, level: 0.92,
    chords: { a: [0, 1, 5, 4], b: [1, 5, 1, 4] }, bass: '0.0..0.4', comp: 'x.xx.xx.', beat: 'k.h.s.hhk.k.s.h.',
    a: ['e-b9b-9-', 'c-a8a-c-', 'c-97c-9-', 'b-d.8-..'], end: 'b-987-..', b: ['8.a.c-.a', '7.9.c-.9', '8.a.c.ac', 'd-b.8-..'] },
  { name: 'Cielo', bpm: 138, root: 60, scale: MAJOR, lead: 'marimba', second: 'brass', chordVoice: 'pizz', swing: 0, level: 0.96,
    chords: { a: [0, 4, 5, 3], b: [3, 4, 2, 5] }, bass: '0.00.04.', comp: '..x..x.x', beat: 'k.hhs.hhk.khs.hh',
    a: ['7.9be--b', 'd.b8.b.8', 'c.9c.e.c', 'c.ac7...'], end: 'b.9be...', b: ['a-c.e.ca', 'b-d.b.8b', 'b-d.b.9b', 'c.c.9...'] },
];
// Respuesta a la primera frase. El cuarto compás resuelve en «end».
const ANSWERS = [
  ['9-bcba.9', 'c-.ba.79', '8-b.d-b.'], // Playa
  ['b-97.9b.', 'd-b.8-67', '9--bc.97'], // Pradera
  ['9-7.4.79', 'a-c.e-ca', 'b-.97-89'], // Viñedo
  ['b.9-789b', 'c.9-7.89', 'a-8.c-a.'], // Pueblo
  ['9--b.97.', '8.a-d-a8', '7-a.c-b.'], // Bosque
  ['9--.b-cd', 'c--.a-89', 'b-9.7-9.'], // Laguna
  ['b-98.7.9', 'a-8.5.68', '9-87.4.7'], // Desierto
  ['9-.7b-cb', 'c-a.7-89', 'a-86.8.a'], // Otoño
  ['7--9b-ab', '9-7.4-79', 'c--e.9bc'], // Cañón
  ['9.b-e-b9', '7.9-c-97', 'a-c.7.9a'], // Nevado
  ['b--.9-78', '9-b.d--b', 'a--.8-68'], // Glaciar
  ['7.9-b.47', '9.b-e-db', 'c-9.7-89'], // Volcán
  ['b--.9.78', 'a-8.6-8a', '9--.7.9c'], // Noche
  ['9-b.e--d', 'c-8.a--b', 'c-9.7--9'], // Aurora
  ['b-e.9-7b', 'd-b.8-9b', 'c-e.c-97'], // Cielo
];
/** Cuánto hay que subir o bajar cada timbre para que la melodía se escuche siempre sobre la base. */
const SING = { bell: 0.95, marimba: 1.35, pluck: 1.6, accordion: 1.6, piano: 1.35, reed: 1.35, brass: 1.5, pizz: 2, flute: 1.3, whistle: 1 };
export const INTRO = 2, FORM = 16;
export const pitch = ({ root, scale }, degree) => root + scale[((degree % 7) + 7) % 7] + 12 * Math.floor(degree / 7);

const read = (bar) => [...bar].flatMap((c, slot) => (c === '.' || c === '-' ? [] : [{ slot, degree: parseInt(c, 15), len: 1 + bar.slice(slot + 1).match(/^-*/)[0].length }]));
/** Compás de la forma A A' B A: qué melodía suena y sobre qué acorde. */
export function bar(id, at) {
  const { chords, a, b, end } = THEMES[id], part = Math.floor(at / 4), k = at % 4, bridge = part === 2;
  if (part !== 0 && !bridge && k === 3) return { chord: 0, notes: read(end), bridge };
  const phrase = bridge ? b : part === 1 ? ANSWERS[id] : a;
  return { chord: (bridge ? chords.b : chords.a)[k], notes: read(phrase[k]), bridge };
}
/** Notas de un compás. Parte la base sola, entra la melodía y en cada vuelta cambia algo para que no canse. */
export function barNotes(id, index) {
  const theme = THEMES[id], at = index < INTRO ? index : (index - INTRO) % FORM, turn = index < INTRO ? -1 : Math.floor((index - INTRO) / FORM);
  const { chord, notes, bridge } = bar(id, at), low = chord > 3 ? -1 : 0, out = [];
  const time = (slot) => slot + (slot % 2 === 1 ? theme.swing : 0);
  const add = (part, voice, slot, degree, len, gain, octave = 0, delay = 0) => out.push({ part, voice, slot: time(slot) + delay, len, gain: gain * theme.level, midi: pitch(theme, degree) + (octave - 1) * 12 });
  [...theme.bass].forEach((c, slot) => { if (c !== '.') add('bass', 'bass', slot, chord + Number(c), 1.4, slot ? 0.2 : 0.26, chord > 4 ? -1 : 0); });
  // Inversiones cercanas al centro del registro. En el puente se arpegian
  // las mismas tres voces y se deja respirar el instrumento solista.
  const open = bridge || turn < 0 || (at >= 4 && at < 8);
  [...theme.comp].forEach((c, slot) => {
    if (c !== 'x') return;
    for (const [i, k] of [0, 2, 4].entries()) {
      const degree = chord + k;
      const delay = (open ? .27 : .038) * i;
      add('comp', theme.chordVoice, slot, 7 + degree, .8, (open ? .055 : .047) * (1 - i * .1), degree > 5 ? -1 : 0, delay);
    }
  });
  if (turn >= 0) {
    // En el puente y cada tercera vuelta canta el otro instrumento.
    const voice = bridge !== (turn % 3 === 2) ? theme.second : theme.lead;
    for (const n of notes) add('lead', voice, n.slot, n.degree, n.len * .94, (n.slot % 4 === 0 ? .17 : .137) * (at % 4 === 3 ? .92 : 1) * SING[voice]);
    // Desde la segunda vuelta, un eco suave contesta en los huecos de la melodía.
    if (turn % 2 === 1 && at % 4 === 3) [2, 4, 7].forEach((k, i) => add('echo', theme.second, 5 + i, 7 + chord + k, 0.8, 0.07, low));
  }
  const step = 8 / theme.beat.length;
  [...theme.beat].forEach((c, i) => { if (c !== '.') out.push({ part: 'drum', voice: c, slot: step === 1 ? time(i) : i * step, len: 1, gain: (bridge ? .078 : .098) * theme.level }); });
  // Un redoble corto de madera anuncia cada frase nueva.
  if (at % 8 === 7) for (const slot of [6, 6.5, 7, 7.5]) out.push({ part: 'drum', voice: 'w', slot, len: 1, gain: (0.05 + (slot - 6) * 0.04) * theme.level });
  return out;
}
export const slotSeconds = (id) => 30 / THEMES[id].bpm;
