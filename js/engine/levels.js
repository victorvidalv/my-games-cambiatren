/**
 * La torre: 15 niveles. Cada uno tiene su mapa; el modo pone la cantidad de trenes y la velocidad.
 * El túnel está siempre en el mismo lugar (a la izquierda, al centro): lo que cambia son las vías.
 * Los mapas se dibujan con texto (ver js/engine/track.js).
 */
export const MAPS = [
  { name: 'Playa', map: [
    '................',
    '.......╭──────o.',
    '.......│........',
    '.......│........',
    'T──────┤........',
    '.......│........',
    '.......╰──┬───o.',
    '..........│.....',
    '..........o.....'] },
  { name: 'Pradera', map: [
    '................',
    '...........o....',
    '...........│....',
    '...........│....',
    'T────┬─────┴───o',
    '.....│..........',
    '.....│..........',
    '.....╰────o.....',
    '................'] },
  { name: 'Viñedo', map: [
    '................',
    '....╭─────o.....',
    '....│...........',
    '....│...........',
    'T───┴────╮......',
    '.........│......',
    '.........├─────o',
    '.........│......',
    '.........o......'] },
  { name: 'Pueblo', map: [
    '................',
    '.....╭───┬─────o',
    '.....│...│......',
    '.....│...o......',
    'T────┤..........',
    '.....│...o......',
    '.....│...│......',
    '.....╰───┴─────o',
    '................'] },
  { name: 'Bosque', map: [
    '.........o......',
    '.........│......',
    '.........│......',
    '.........│......',
    'T───┬────┴─────o',
    '....│...........',
    '....├──────╮....',
    '....│......│....',
    '....o......o....'] },
  { name: 'Laguna', map: [
    '....o.....o.....',
    '....│.....│.....',
    '....│.....│.....',
    '....│.....│.....',
    'T───┴──┬──┴────o',
    '.......│........',
    '.......│........',
    '.......╰────o...',
    '................'] },
  { name: 'Desierto', map: [
    '................',
    '..o───┬─────o...',
    '......│.........',
    '......│.........',
    'T─────┤.........',
    '......│.........',
    '......│.........',
    '..o───┴─────o...',
    '................'] },
  { name: 'Otoño', map: [
    '................',
    '.....╭────┬────o',
    '.....│....│.....',
    '.....│....o.....',
    'T────┤..........',
    '.....│...o...o..',
    '.....│...│...│..',
    '.....╰───┴───┴─o',
    '................'] },
  { name: 'Cañón', map: [
    '....o......o....',
    '....│......│....',
    '....│......│....',
    '....│......│....',
    'T───┴──┬───┴───o',
    '.......│........',
    '.......├─────o..',
    '.......│........',
    '.......o........'] },
  { name: 'Nevado', map: [
    '......o....o....',
    '......│....│....',
    '......├────┴───o',
    '......│.........',
    'T─────┤.........',
    '......│.........',
    '......├─────o...',
    '......│.........',
    '......o.........'] },
  { name: 'Glaciar', map: [
    '................',
    '.........o......',
    '.........│......',
    '.........│......',
    'T────┬───┴──┬──o',
    '.....│......│...',
    '..o──┤......│...',
    '.....│......│...',
    '.....o......o...'] },
  { name: 'Volcán', map: [
    '.....o..........',
    '.....│..........',
    '..o──┤..........',
    '.....│....o.....',
    'T────┤....│.....',
    '.....│....│.....',
    '.....├────┴────o',
    '.....│..........',
    '.....o..........'] },
  { name: 'Noche', map: [
    '................',
    '.......o.....o..',
    '.......│.....│..',
    '.......│.....│..',
    'T───┬──┴──┬──┴─o',
    '....│.....│.....',
    '....│.....│.....',
    '....o.....o.....',
    '................'] },
  { name: 'Aurora', map: [
    '..........o.....',
    '..........│.....',
    '......o───┤.....',
    '..........│.....',
    'T───┬─────┤.....',
    '....│.....│.....',
    '....│.....├────o',
    '....o.....│.....',
    '..........o.....'] },
  { name: 'Cielo', map: [
    '....o...........',
    '....│........o..',
    '....├───o....│..',
    '....│........│..',
    'T───┴─────┬──┴─o',
    '..........│.....',
    '..........│.....',
    '..........o.....',
    '................'] },
];

/** Cómo salen los trenes en cada nivel: parejos, de a dos, de a tres o en ráfagas, con un respiro entre grupos. */
const EVEN = [1], PAIRS = [1.15, 0.85], TRIOS = [1.3, 0.85, 0.85], BURST = [1.36, 0.88, 0.88, 0.88], STORM = [1.4, 0.9, 0.9, 0.9, 0.9];
const RHYTHMS = [EVEN, EVEN, PAIRS, EVEN, TRIOS, PAIRS, EVEN, TRIOS, PAIRS, BURST, TRIOS, PAIRS, BURST, TRIOS, STORM];

/**
 * Modos de juego: cambian la cantidad de trenes, la velocidad y el tiempo para decidir.
 * trains: trenes del nivel 1 y del último. speed: casillas por segundo, igual.
 * calm: segundos que hay, como mínimo, para cada decisión; el motor descarta las partidas que piden más (ver fair.js).
 * space: separación mínima entre trenes, en segundos, para que no salgan amontonados.
 * gap: segundos entre trenes, nivel por nivel. Los calcula `npm run calibrar` a partir de lo anterior, porque cada
 * mapa pide distinto: así la exigencia sube pareja aunque cambien las vías.
 */
export const MODES = {
  normal: { label: 'Normal', pace: 'a buen ritmo', trains: [10, 28], speed: [1.5, 2.1], calm: [1.3, 1.02], space: [2.5, 2.4],
    gap: [2.5, 2.5, 2.49, 2.48, 2.48, 2.52, 2.46, 2.7, 2.45, 2.44, 2.58, 2.48, 2.62, 2.66, 3.05] },
  dificil: { label: 'Difícil', pace: 'rápidos', trains: [14, 36], speed: [1.8, 2.5], calm: [1.05, 0.76], space: [2.2, 1.8],
    gap: [2.21, 2.18, 2.15, 2.12, 2.09, 2.21, 2.03, 2.05, 2.13, 1.95, 1.97, 1.94, 2.11, 2.13, 2.15] },
  experto: { label: 'Experto', pace: 'muy rápidos', trains: [18, 45], speed: [2.4, 3.2], calm: [0.7, 0.55], space: [1.3, 1.3],
    gap: [1.3, 1.3, 1.4, 1.3, 1.51, 1.3, 1.3, 1.4, 1.4, 1.3, 1.4, 1.35, 1.66, 1.66, 1.66] },
};
/** Al empezar el nivel los trenes salen más espaciados que al terminar. */
const WARM_UP = 1.2;

export function levelDef(level, mode = 'normal') {
  const m = MODES[mode];
  const at = ([from, to]) => from + ((to - from) * level) / (MAPS.length - 1);
  return { ...MAPS[level], mode, trains: Math.round(at(m.trains)), speed: at(m.speed), calm: at(m.calm), space: at(m.space), gap: [m.gap[level] * WARM_UP, m.gap[level]], rhythm: RHYTHMS[level] };
}
/** Cinco colores y no más, para reconocerlos al tiro. Cada nivel usa los primeros que necesita. */
export const COLORS = ['rojo', 'azul', 'amarillo', 'verde', 'negro'];
