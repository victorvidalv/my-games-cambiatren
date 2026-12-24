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
  { name: 'Otoño', shop: [6.2, 4], map: [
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
  { name: 'Nevado', shop: [6.5, 6], map: [
    '.....o.....o....',
    '.....│.....│....',
    '.....│.....│....',
    '.....│.....├───o',
    'T────┤.....│....',
    '.....│.....│....',
    '.....╰─────┴─┬─o',
    '.............│..',
    '.............o..'] },
  { name: 'Glaciar', shop: [2.6, 4], map: [
    '................',
    '.........o......',
    '.........│......',
    '.........│......',
    'T─────┬──┴──┬──o',
    '......│.....│...',
    '..o───┤.....│...',
    '......│.....│...',
    '......o.....o...'] },
  { name: 'Volcán', shop: [6.9, 4], map: [
    '.....o.......o..',
    '.....│.......│..',
    '.....│.......│..',
    '.....│.......│..',
    'T────┴─────┬─┴─o',
    '...........│....',
    '...........├───o',
    '...........│....',
    '...........o....'] },
  { name: 'Noche', shop: [6.9, 4], map: [
    '...........o....',
    '...........│....',
    '.......o───┤....',
    '...........│....',
    'T────┬─────┤....',
    '.....│.....│....',
    '.....│.....├───o',
    '.....o.....│....',
    '...........o....'] },
  { name: 'Aurora', shop: [2.6, 4], map: [
    '................',
    '........o....o..',
    '........│....│..',
    '........│....│..',
    'T─────┬─┴──┬─┴─o',
    '......│....│....',
    '......│....│....',
    '......o....o....',
    '................'] },
  { name: 'Cielo', shop: [7, 4], map: [
    '..........o.....',
    '..........│.....',
    '..........│.....',
    '..........│.....',
    'T───┬─────┴──┬─o',
    '....│........│..',
    '....│...o────┤..',
    '....│........│..',
    '....o........o..'] },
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
 * Modos de juego: cambian la cantidad de trenes, la velocidad y el tiempo para decidir. Los pares son [nivel 1, nivel 15].
 * trains: cuántos trenes. speed: casillas por segundo.
 * calm: segundos que hay, como mínimo, para cada decisión; el motor descarta las partidas que piden más (ver fair.js).
 * La espera entre un tren y el siguiente es al azar, siempre entre un mínimo y un máximo:
 *   min: nunca salen más seguidos que esto, para que haya tiempo de pensar y no se junten demasiados.
 *   max: nunca tardan más que esto, para que no se haga largo. Va nivel por nivel.
 * margin: la curva de dificultad. Segundos que se puede demorar alguien en cada toque perdiendo cerca de un tren por nivel.
 * Baja en cada nivel, así la torre siempre sube. `npm run calibrar` busca los `max` que la cumplen, porque cada mapa pide distinto.
 */
export const MODES = {
  normal: { label: 'Normal', pace: 'a buen ritmo', trains: [10, 28], speed: [1.5, 2.1], calm: [1.3, 1.02], min: [2.2, 2.1], margin: [2.75, 1.15],
    max: [3.75, 3.38, 4.08, 4.75, 5.38, 4.43, 3.89, 4.29, 5.34, 4.8, 4.12, 3.82, 3.6, 3.38, 3.98] },
  dificil: { label: 'Difícil', pace: 'rápidos', trains: [15, 40], speed: [2, 2.8], calm: [1.05, 0.76], min: [1.8, 1.65], margin: [2.12, 0.86],
    max: [3.27, 2.9, 3, 3.77, 4.38, 4.04, 3.27, 3.87, 4.27, 4.24, 3.83, 4.19, 4.17, 3.65, 4.12] },
  experto: { label: 'Experto', pace: 'muy rápidos', trains: [20, 50], speed: [2.6, 3.6], calm: [0.7, 0.55], min: [1.3, 1.25], margin: [1.42, 0.6],
    max: [2.22, 1.93, 2.23, 2.43, 3.2, 2.71, 2.14, 2.85, 3.08, 2.91, 2.28, 2.3, 2.99, 1.93, 3.16] },
};
/** Al empezar el nivel, el mínimo y el máximo son un 20 % más largos; al terminar ya son los de la tabla. */
export const WARM_UP = 1.2;

export function levelDef(level, mode = 'normal') {
  const m = MODES[mode], last = MAPS.length - 1;
  const at = ([from, to]) => from + ((to - from) * level) / last;
  const share = SHOP.share[0] + ((SHOP.share[1] - SHOP.share[0]) * (level - SHOP.from)) / (last - SHOP.from);
  return { ...MAPS[level], mode, shop: level >= SHOP.from && { ...SHOP, share, spot: MAPS[level].shop }, signal: level >= SIGNAL.from && SIGNAL,
    trains: Math.round(at(m.trains)), speed: at(m.speed), calm: at(m.calm), gap: [at(m.min), m.max[level]] };
}
/** Margen que le toca a cada nivel: baja siempre en la misma proporción. */
export const marginOf = (level, mode) => { const [from, to] = MODES[mode].margin; return from * (to / from) ** (level / (MAPS.length - 1)); };
/** Cinco colores y no más, para reconocerlos al tiro. El negro está en todos los niveles: no va a una estación, cruza otro túnel. */
export const COLORS = ['rojo', 'azul', 'amarillo', 'verde', 'negro'];
export const PASSING = 'negro';
export const levelColors = (count) => [...COLORS.filter((c) => c !== PASSING).slice(0, count - 1), PASSING];
