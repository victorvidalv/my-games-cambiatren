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

/**
 * Modos de juego: cambian la cantidad de trenes, la velocidad y el tiempo para decidir.
 * trains: trenes del nivel 1 y del último. speed: casillas por segundo, igual.
 * calm: segundos que hay, como mínimo, para cada decisión; el motor descarta las partidas que piden más (ver fair.js).
 * space: separación mínima entre trenes, en segundos. Nunca salen más seguidos que esto: es el tiempo para pensar.
 * gap: segundos entre trenes, nivel por nivel; cada espera varía al azar alrededor (ver `wait` en game.js). Los calcula `npm run calibrar` a partir de lo anterior, porque cada
 * mapa pide distinto: así la exigencia sube pareja aunque cambien las vías.
 */
export const MODES = {
  normal: { label: 'Normal', pace: 'a buen ritmo', trains: [10, 28], speed: [1.5, 2.1], calm: [1.3, 1.02], space: [2.5, 2.4],
    gap: [2.5, 2.5, 2.49, 2.48, 2.48, 2.47, 2.46, 2.46, 2.45, 2.44, 2.43, 2.43, 2.42, 2.41, 2.4] },
  dificil: { label: 'Difícil', pace: 'rápidos', trains: [14, 40], speed: [1.8, 2.75], calm: [1.05, 0.76], space: [2.2, 1.8],
    gap: [2.21, 2.18, 2.15, 2.12, 2.09, 2.06, 2.03, 2, 1.98, 1.95, 1.92, 1.89, 1.86, 1.83, 1.96] },
  experto: { label: 'Experto', pace: 'muy rápidos', trains: [18, 50], speed: [2.4, 3.6], calm: [0.7, 0.55], space: [1.3, 1.3],
    gap: [1.3, 1.3, 1.61, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.35, 1.35, 1.46] },
};
/** Al empezar el nivel los trenes salen más espaciados que al terminar. */
const WARM_UP = 1.2;

export function levelDef(level, mode = 'normal') {
  const m = MODES[mode];
  const at = ([from, to]) => from + ((to - from) * level) / (MAPS.length - 1);
  return { ...MAPS[level], mode, trains: Math.round(at(m.trains)), speed: at(m.speed), calm: at(m.calm), space: at(m.space), gap: [m.gap[level] * WARM_UP, m.gap[level]] };
}
/** Cinco colores y no más, para reconocerlos al tiro. El negro está en todos los niveles: no va a una estación, cruza otro túnel. */
export const COLORS = ['rojo', 'azul', 'amarillo', 'verde', 'negro'];
export const PASSING = 'negro';
export const levelColors = (count) => [...COLORS.filter((c) => c !== PASSING).slice(0, count - 1), PASSING];
