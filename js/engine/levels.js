import { VERSIONS } from './versions.js';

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
  { name: 'Pueblo', shop: [2, 4], map: [
    '................',
    '.....╭───┬─────o',
    '.....│...│......',
    '.....│...o......',
    'T────┤..........',
    '.....│...o......',
    '.....│...│......',
    '.....╰───┴─────o',
    '................'] },
  { name: 'Bosque', shop: [2, 4], map: [
    '.........o......',
    '.........│......',
    '.........│......',
    '.........│......',
    'T────┬───┴─────o',
    '.....│..........',
    '.....├─────╮....',
    '.....│.....│....',
    '.....o.....o....'] },
  { name: 'Laguna', shop: [2.6, 4], map: [
    '......o.....o...',
    '......│.....│...',
    '......│.....│...',
    '......│.....│...',
    'T─────┴──┬──┴──o',
    '.........│......',
    '.........│......',
    '.........╰────o.',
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
  { name: 'Otoño', shop: [7.2, 4], map: [
    '................',
    '.....o.....╭─┬─o',
    '.....│.....│.│..',
    '.....│.....│.o..',
    'T────┴─────┤....',
    '...........│....',
    '...........│....',
    '.......o───┴───o',
    '................'] },
  { name: 'Cañón', shop: [2.6, 4], map: [
    '................',
    '......╭───┬────o',
    '......│...│.....',
    '......│...o.....',
    'T─────┤.........',
    '......│.........',
    '......╰─┬──┬───o',
    '........│..│....',
    '........o..o....'] },
  { name: 'Nevado', swap: [12, 4], map: [
    '................',
    '.........o......',
    '.........│......',
    '.........│..╭─o.',
    'T────┬───┴──┤...',
    '.....│......╰─o.',
    '.....├────o.....',
    '.....│..........',
    '.....o..........'] },
  { name: 'Glaciar', shop: [2.6, 4], swap: [11, 6], map: [
    '................',
    '......╭──┬────o.',
    '......│..│......',
    '......│..o......',
    'T─────┤.........',
    '......│....╭─o..',
    '......╰─┬──┤....',
    '........│..╰─o..',
    '........o.......'] },
  { name: 'Volcán', swap: [9, 6], map: [
    '.....o.......o..',
    '.....│.......│..',
    '.....│.......│..',
    '.....│.......│..',
    'T────┴───┬───┴─o',
    '.........│......',
    '........╭┴╮.....',
    '........│.│.....',
    '........o.o.....'] },
  { name: 'Noche', shop: [7.1, 4], swap: [13, 6], map: [
    '..........o.....',
    '..........│.....',
    '......o───┤.....',
    '..........│.....',
    'T────┬────┴──╮..',
    '.....│.......│..',
    '.....│......╭┴╮.',
    '.....│......│.│.',
    '.....o......o.o.'] },
  { name: 'Aurora', shop: [7.8, 4], swap: [11, 6], map: [
    '...........o....',
    '...........│....',
    '...........├───o',
    '...........│....',
    'T────┬─────┤....',
    '.....│.....│....',
    '.....│....╭┴╮...',
    '.....│....│.│...',
    '.....o....o.o...'] },
  { name: 'Cielo', shop: [2.6, 4], swap: [6, 2], map: [
    '.....o.o........',
    '.....│.│........',
    '.....╰┬╯........',
    '......│.........',
    'T─────┤.........',
    '......│.........',
    '......╰──┬──┬──o',
    '.........│..│...',
    '.........o..o...'] },
];

/**
 * Las tres novedades de la torre. `from`: nivel en que aparece cada una (0 es el primero); después se mezclan.
 * Taller: pinta algunos trenes de otro color. Cada mapa dice en qué casilla va (`shop`), a veces en la salida y a veces
 * después del túnel del negro. Pasado el taller están siempre las estaciones de todos los colores: cualquier tren que salga
 * de él, pintado o no, tiene adónde ir.
 * `share`: parte de los trenes que pinta, en su primer nivel y en el último, de los que pasan por él.
 * En casillas desde el centro del taller: `ahead`, cuánto antes se enciende el letrero; `seen`, cuánto después se apaga, cuando el tren ya se ve casi entero.
 * Semáforo: va a la salida del túnel, a `at` casillas. Por `hold` segundos no sale ningún tren y los
 * que ya salieron van más lento (`slow`: a qué parte de su velocidad). Cada nivel parte con un uso listo
 * y se recupera cuando llegan `refill` trenes.
 * Estaciones conectadas: las dos que salen del último desvío `swap`. Cada vez que entra un tren a una, se intercambian los
 * colores. Como cuelgan del mismo desvío, los dos colores siguen siempre a mano y nadie queda sin destino.
 * `show`: segundos que se le dan a quien juega para ver el cambio antes de contarle el tiempo para decidir.
 */
export const SHOP = { from: 3, ahead: 2.1, seen: 1.1, share: [0.35, 0.5] };
export const SIGNAL = { from: 6, at: 1.2, hold: 4, slow: 0.5, refill: 10 };
export const SWAP = { from: 9, show: 0.5 };

/**
 * Modos de juego: cambian la cantidad de trenes, la velocidad y el tiempo para decidir. Los pares son [nivel 1, nivel 15].
 * trains: cuántos trenes. speed: casillas por segundo.
 * calm: segundos que hay, como mínimo, para cada decisión; el motor descarta las partidas que piden más (ver fair.js).
 * Cada nivel está programado entero, y aparte en cada modo: los colores de estaciones y trenes, el orden de salida, los
 * momentos de calma y de esfuerzo, qué trenes pasan por la pintura y cuándo se cambian las estaciones. Siempre es igual.
 *   min: segundos entre dos trenes en lo más intenso. max: en lo más tranquilo. Nunca salen más juntos ni más separados.
 *   plan: número del programa de cada nivel, elegido y medido con `npm run calibrar`.
 * margin: la curva de dificultad. Segundos que se puede demorar alguien en cada toque perdiendo cerca de un tren por nivel.
 * Baja en cada nivel, así la torre siempre sube. `npm run calibrar` elige el `max` y el `plan` que la cumplen, porque cada mapa pide distinto.
 */
export const MODES = {
  normal: { label: 'Normal', pace: 'a buen ritmo', trains: [10, 28], speed: [1.5, 2.3], calm: [1.3, 0.96], min: [2.2, 1.7], margin: [2.75, 1.2],
    max: [5.5, 5.41, 5.32, 4.81, 4.73, 5.05, 4.17, 4.88, 4.79, 4.7, 3.87, 4.52, 4.07, 3.3, 3.23],
    plan: [5, 1, 20, 2, 5, 10, 8, 22, 1, 1, 12, 11, 36, 3, 2] },
  dificil: { label: 'Difícil', pace: 'rápidos', trains: [15, 40], speed: [2, 3], calm: [1.05, 0.71], min: [1.8, 1.35], margin: [2.12, 0.9],
    max: [4.14, 3.36, 3.65, 3.92, 4.18, 3.44, 4.02, 3.94, 3.24, 3.17, 3.11, 3.62, 2.97, 3.46, 2.84],
    plan: [13, 20, 12, 14, 3, 6, 11, 5, 17, 13, 18, 12, 70, 76, 26] },
  experto: { label: 'Experto', pace: 'muy rápidos', trains: [20, 50], speed: [2.6, 3.8], calm: [0.7, 0.52], min: [1.3, 1.05], margin: [1.42, 0.66],
    max: [2.99, 1.92, 3.16, 2.62, 3.07, 3.03, 2.27, 2.94, 2.89, 2.39, 2.36, 2.32, 2.28, 2.46, 1.79],
    plan: [13, 10, 25, 6, 5, 10, 11, 35, 11, 13, 17, 3, 137, 98, 36] },
};
/**
 * Intensidad a lo largo del nivel, de 0 (calma) a 1 (lo más exigente). Va en olas de unos once trenes: sube de a poco, llega
 * a lo más intenso y afloja para respirar. Cada ola llega más alto que la anterior. `k` va de 0 a 1.
 */
export const waves = (trains) => Math.max(2, Math.round(trains / 11));
export function tension(k, trains) {
  const n = waves(trains), w = Math.min(n - 1, Math.floor(k * n)), p = k * n - w;
  const low = 0.05 + (0.25 * w) / n, top = 0.65 + (0.35 * (w + 1)) / n;
  return low + (top - low) * (p < 0.75 ? p / 0.75 : Math.max(0, (1 - p) / 0.25));
}

/** Las versiones de un nivel: la A y, si tiene, las demás (B, C…). */
export const versionsOf = (level) => [MAPS[level], ...(VERSIONS[level] ?? []).map((v) => ({ name: MAPS[level].name, ...v }))];

export function levelDef(level, mode = 'normal', version = 0) {
  const m = MODES[mode], last = MAPS.length - 1, map = versionsOf(level)[version];
  const [max, plan] = version ? map.programs[mode] : [m.max[level], m.plan[level]];
  const at = ([from, to]) => from + ((to - from) * level) / last;
  const share = SHOP.share[0] + ((SHOP.share[1] - SHOP.share[0]) * (level - SHOP.from)) / (last - SHOP.from);
  return { name: map.name, map: map.map, mode, version, shop: !!map.shop && { ...SHOP, share, spot: map.shop },
    swap: !!map.swap && { ...SWAP, spot: map.swap }, signal: level >= SIGNAL.from && SIGNAL,
    trains: Math.round(at(m.trains)), speed: at(m.speed), calm: at(m.calm), gap: [at(m.min), max], plan };
}
/** Margen que le toca a cada nivel: baja siempre en la misma proporción. */
export const marginOf = (level, mode) => { const [from, to] = MODES[mode].margin; return from * (to / from) ** (level / (MAPS.length - 1)); };
/** Cinco colores y no más, para reconocerlos al tiro. El negro está en todos los niveles: no va a una estación, cruza otro túnel. */
export const COLORS = ['rojo', 'azul', 'amarillo', 'verde', 'negro'];
export const PASSING = 'negro';
export const levelColors = (count) => [...COLORS.filter((c) => c !== PASSING).slice(0, count - 1), PASSING];
