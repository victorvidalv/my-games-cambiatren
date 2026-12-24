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
  { name: 'Laguna', shop: [2, 4], map: [
    '......o.....o...',
    '......│.....│...',
    '......│.....│...',
    '......│.....│...',
    'T─────┴──┬──┴──o',
    '.........│......',
    '.........│......',
    '.........╰────o.',
    '................'] },
  { name: 'Desierto', shop: [3, 4], map: [
    '................',
    '..o───┬─────o...',
    '......│.........',
    '......│.........',
    'T─────┤.........',
    '......│.........',
    '......│.........',
    '..o───┴─────o...',
    '................'] },
  { name: 'Otoño', shop: [7, 4], map: [
    '................',
    '....o.....╭──┬─o',
    '....│.....│..│..',
    '....│.....│..o..',
    'T───┴─────┤.....',
    '..........│.....',
    '..........│.....',
    '......o───┴────o',
    '................'] },
  { name: 'Cañón', shop: [2, 4], map: [
    '.....o......o...',
    '.....│......│...',
    '.....├──────┴──o',
    '.....│..........',
    'T────┤..........',
    '.....│..........',
    '.....├──────o...',
    '.....│..........',
    '.....o..........'] },
  { name: 'Nevado', shop: [6.9, 4], map: [
    '.....o.......o..',
    '.....│.......│..',
    '.....│.......│..',
    '.....│.......│..',
    'T────┴─────┬─┴─o',
    '...........│....',
    '...........├───o',
    '...........│....',
    '...........o....'] },
  { name: 'Glaciar', shop: [6.9, 4], map: [
    '...........o....',
    '...........│....',
    '.......o───┤....',
    '...........│....',
    'T────┬─────┤....',
    '.....│.....│....',
    '.....│.....├───o',
    '.....o.....│....',
    '...........o....'] },
  { name: 'Volcán', shop: [2.6, 4], map: [
    '................',
    '.........o......',
    '.........│......',
    '.........│......',
    'T─────┬──┴──┬──o',
    '......│.....│...',
    '..o───┤.....│...',
    '......│.....│...',
    '......o.....o...'] },
  { name: 'Noche', shop: [6.5, 6], map: [
    '.....o.....o....',
    '.....│.....│....',
    '.....│.....│....',
    '.....│.....├───o',
    'T────┤.....│....',
    '.....│.....│....',
    '.....╰─────┴─┬─o',
    '.............│..',
    '.............o..'] },
  { name: 'Aurora', shop: [7, 4], map: [
    '..........o.....',
    '..........│.....',
    '..........│.....',
    '..........│.....',
    'T───┬─────┴──┬─o',
    '....│........│..',
    '....│...o────┤..',
    '....│........│..',
    '....o........o..'] },
  { name: 'Cielo', shop: [2.6, 4], map: [
    '................',
    '........o....o..',
    '........│....│..',
    '........│....│..',
    'T─────┬─┴──┬─┴─o',
    '......│....│....',
    '......│....│....',
    '......o....o....',
    '................'] },
];

/**
 * Las dos novedades de la torre. `from`: nivel en que aparecen (0 es el primero).
 * Taller: pinta algunos trenes de otro color. Cada mapa dice en qué casilla va (`shop`), a veces en la salida y a veces
 * después del túnel del negro. Pasado el taller están siempre las estaciones de todos los colores: cualquier tren que salga
 * de él, pintado o no, tiene adónde ir.
 * `share`: parte de los trenes que pinta, en su primer nivel y en el último, de los que pasan por él.
 * En casillas desde el centro del taller: `ahead`, cuánto antes se enciende el letrero; `seen`, cuánto después se apaga, cuando el tren ya se ve casi entero.
 * Semáforo: va a la salida del túnel, a `at` casillas. Por `hold` segundos no sale ningún tren y los
 * que ya salieron van más lento (`slow`: a qué parte de su velocidad). Cada nivel parte con un uso listo
 * y se recupera cuando llegan `refill` trenes.
 */
export const SHOP = { from: 5, ahead: 2.1, seen: 1.1, share: [0.35, 0.5] };
export const SIGNAL = { from: 10, at: 1.2, hold: 4, slow: 0.5, refill: 10 };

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
    gap: [2.5, 2.5, 2.49, 2.48, 2.48, 2.47, 2.46, 2.8, 2.45, 2.44, 2.43, 2.43, 2.42, 2.86, 2.4] },
  dificil: { label: 'Difícil', pace: 'rápidos', trains: [14, 40], speed: [1.8, 2.75], calm: [1.05, 0.76], space: [2.2, 1.8],
    gap: [2.21, 2.18, 2.15, 2.12, 2.09, 2.06, 2.03, 2.55, 1.98, 1.95, 1.92, 1.89, 2.11, 2.43, 1.8] },
  experto: { label: 'Experto', pace: 'muy rápidos', trains: [18, 50], speed: [2.4, 3.6], calm: [0.7, 0.55], space: [1.3, 1.3],
    gap: [1.3, 1.3, 1.61, 1.3, 1.3, 1.3, 1.3, 1.96, 1.3, 1.51, 1.46, 1.3, 1.71, 1.91, 1.3] },
};
/** Al empezar el nivel los trenes salen más espaciados que al terminar. */
const WARM_UP = 1.2;

export function levelDef(level, mode = 'normal') {
  const m = MODES[mode];
  const at = ([from, to]) => from + ((to - from) * level) / (MAPS.length - 1);
  const last = MAPS.length - 1, share = SHOP.share[0] + ((SHOP.share[1] - SHOP.share[0]) * (level - SHOP.from)) / (last - SHOP.from);
  return { ...MAPS[level], mode, shop: level >= SHOP.from && { ...SHOP, share, spot: MAPS[level].shop }, signal: level >= SIGNAL.from && SIGNAL, trains: Math.round(at(m.trains)), speed: at(m.speed), calm: at(m.calm), space: at(m.space), gap: [m.gap[level] * WARM_UP, m.gap[level]] };
}
/** Cinco colores y no más, para reconocerlos al tiro. El negro está en todos los niveles: no va a una estación, cruza otro túnel. */
export const COLORS = ['rojo', 'azul', 'amarillo', 'verde', 'negro'];
export const PASSING = 'negro';
export const levelColors = (count) => [...COLORS.filter((c) => c !== PASSING).slice(0, count - 1), PASSING];
