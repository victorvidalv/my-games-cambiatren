import { VERSIONS } from './versions.js';
import { DIFICIL } from './boards-dificil.js';
import { EXPERTO } from './boards-experto.js';

/**
 * La torre: 15 niveles por modo, y cada modo tiene los suyos. Aquí están los de Normal (la versión A; las otras, en versions.js);
 * los de Difícil y Experto, en boards-dificil.js y boards-experto.js. El lugar de cada piso es el mismo en los tres, con otra cara y otro nombre (ver `nameOf`).
 * El túnel está siempre en el mismo lugar (a la izquierda, al centro): lo que cambia son las vías.
 * Los mapas se dibujan con texto (ver js/engine/track.js).
 */
export const MAPS = [
  { name: 'Playa', program: [4.62, 14], map: [
    '................',
    '.......╭──────o.',
    '.......│........',
    '.......│........',
    'T──────┤........',
    '.......│........',
    '.......╰──┬───o.',
    '..........│.....',
    '..........o.....'] },
  { name: 'Pradera', program: [4.11, 3], map: [
    '................',
    '...........o....',
    '...........│....',
    '...........│....',
    'T────┬─────┴───o',
    '.....│..........',
    '.....│..........',
    '.....╰────o.....',
    '................'] },
  { name: 'Viñedo', program: [3.62, 11], map: [
    '................',
    '....╭─────o.....',
    '....│...........',
    '....│...........',
    'T───┴────╮......',
    '.........│......',
    '.........├─────o',
    '.........│......',
    '.........o......'] },
  { name: 'Pueblo', program: [4.6, 2350], shop: [2, 4], map: [
    '................',
    '.....╭───┬─────o',
    '.....│...│......',
    '.....│...o......',
    'T────┤..........',
    '.....│...o......',
    '.....│...│......',
    '.....╰───┴─────o',
    '................'] },
  { name: 'Bosque', program: [5.45, 1250], shop: [2, 4], map: [
    '.........o......',
    '.........│......',
    '.........│......',
    '.........│......',
    'T────┬───┴─────o',
    '.....│..........',
    '.....├─────╮....',
    '.....│.....│....',
    '.....o.....o....'] },
  { name: 'Laguna', program: [4.45, 1207], shop: [2.6, 4], map: [
    '......o.....o...',
    '......│.....│...',
    '......│.....│...',
    '......│.....│...',
    'T─────┴──┬──┴──o',
    '.........│......',
    '.........│......',
    '.........╰────o.',
    '................'] },
  { name: 'Desierto', program: [5.26, 1], map: [
    '................',
    '..o───┬─────o...',
    '......│.........',
    '......│.........',
    'T─────┤.........',
    '......│.........',
    '......│.........',
    '..o───┴─────o...',
    '................'] },
  { name: 'Otoño', program: [3.8, 47], shop: [7.2, 4], map: [
    '................',
    '.....o.....╭─┬─o',
    '.....│.....│.│..',
    '.....│.....│.o..',
    'T────┴─────┤....',
    '...........│....',
    '...........│....',
    '.......o───┴───o',
    '................'] },
  { name: 'Cañón', program: [4.21, 2330], shop: [2.6, 4], map: [
    '................',
    '......╭───┬────o',
    '......│...│.....',
    '......│...o.....',
    'T─────┤.........',
    '......│.........',
    '......╰─┬──┬───o',
    '........│..│....',
    '........o..o....'] },
  { name: 'Nevado', program: [3.66, 70], swap: [12, 4], map: [
    '................',
    '.........o......',
    '.........│......',
    '.........│..╭─o.',
    'T────┬───┴──┤...',
    '.....│......╰─o.',
    '.....├────o.....',
    '.....│..........',
    '.....o..........'] },
  { name: 'Glaciar', program: [4.05, 180], shop: [2.6, 4], swap: [11, 6], map: [
    '................',
    '......╭──┬────o.',
    '......│..│......',
    '......│..o......',
    'T─────┤.........',
    '......│....╭─o..',
    '......╰─┬──┤....',
    '........│..╰─o..',
    '........o.......'] },
  { name: 'Volcán', program: [2.62, 1098], swap: [9, 6], map: [
    '.....o.......o..',
    '.....│.......│..',
    '.....│.......│..',
    '.....│.......│..',
    'T────┴───┬───┴─o',
    '.........│......',
    '........╭┴╮.....',
    '........│.│.....',
    '........o.o.....'] },
  { name: 'Noche', program: [3.45, 30], shop: [7.1, 4], swap: [13, 6], map: [
    '..........o.....',
    '..........│.....',
    '......o───┤.....',
    '..........│.....',
    'T────┬────┴──╮..',
    '.....│.......│..',
    '.....│......╭┴╮.',
    '.....│......│.│.',
    '.....o......o.o.'] },
  { name: 'Aurora', program: [2.95, 36], shop: [7.8, 4], swap: [11, 6], map: [
    '...........o....',
    '...........│....',
    '...........├───o',
    '...........│....',
    'T────┬─────┤....',
    '.....│.....│....',
    '.....│....╭┴╮...',
    '.....│....│.│...',
    '.....o....o.o...'] },
  { name: 'Cielo', program: [3.32, 24], shop: [2.6, 4], swap: [6, 2], map: [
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
 * Las seis mecánicas de la torre. `from`: nivel en que aparece cada una en Normal (0 es el primero). En Difícil y Experto cada
 * tablero dice cuáles trae, nunca más de tres contando el semáforo.
 *
 * 1. Taller (`shop`): pinta algunos trenes de otro color. Cada mapa dice en qué casilla va, a veces en la salida y a veces
 * después del túnel del negro. Pasado el taller están siempre las estaciones de todos los colores: cualquier tren que salga
 * de él, pintado o no, tiene adónde ir.
 * `share`: parte de los trenes que pinta, en su primer nivel y en el último, de los que pasan por él.
 * En casillas desde el centro del taller: `ahead`, cuánto antes se enciende el letrero; `seen`, cuánto después se apaga, cuando el tren ya se ve casi entero.
 *
 * 2. Semáforo (`signal`): va a la salida del túnel, a `at` casillas. Por `hold` segundos no sale ningún tren y los
 * que ya salieron van más lento (`slow`: a qué parte de su velocidad). Cada nivel parte con un uso listo
 * y se recupera cuando llegan `refill` trenes.
 *
 * 3. Estaciones conectadas (`swap`): las dos que salen de ese desvío. Cada vez que entra un tren a una, se intercambian los
 * colores. Como cuelgan del mismo desvío, los dos colores siguen siempre a mano y nadie queda sin destino.
 * Las que se turnan (`turns`) son la misma mecánica con un solo color: una abierta y otra cerrada, que se relevan con cada tren.
 * Así hay 5 y 6 desvíos sin pasar de cinco colores.
 * `show`: segundos que se le dan a quien juega para ver el cambio antes de contarle el tiempo para decidir.
 *
 * 4. Doble taller (`second`): un segundo taller en un ramal. `share`: parte de los trenes de ese ramal que pinta.
 *
 * 5. Rescate (`rescue`, casillas donde puede pasar): una persona o un animal aparece en la vía y hay que tocarlo. Si no, un
 * fantasma se sube al tren y al llegar cuesta una vida. Se ve al menos `least` segundos antes, o `calm` veces el tiempo para
 * decidir del nivel si es más. `every`: trenes entre un rescate y otro, como mínimo.
 *
 * 6. Desvíos unidos (`link`): un toque mueve los dos. Van siempre en ramas distintas.
 */
export const SHOP = { from: 3, ahead: 2.1, seen: 1.1, share: [0.35, 0.5] };
export const SIGNAL = { from: 6, at: 1.2, hold: 4, slow: 0.5, refill: 10 };
export const SWAP = { from: 9, show: 0.5 };
export const SECOND = { share: 0.45 };
export const RESCUE = { least: 1.8, calm: 2.8, every: 5 };

/**
 * Modos de juego: cambian la cantidad de trenes, la velocidad y el tiempo para decidir. Los pares son [nivel 1, nivel 15].
 * switches: cuántos desvíos, del nivel más simple al más grande. trains: cuántos trenes. speed: casillas por segundo.
 * calm: segundos que hay, como mínimo, para cada decisión; el motor descarta las partidas que piden más (ver fair.js).
 * Cada nivel está programado entero, y aparte en cada modo: los colores de estaciones y trenes, el orden de salida, los
 * momentos de calma y de esfuerzo, qué trenes pasan por la pintura y cuándo se cambian las estaciones. Siempre es igual.
 *   min: segundos entre dos trenes en lo más intenso. max: en lo más tranquilo. Nunca salen más juntos ni más separados.
 *   Cada tablero trae su `program`, [max, plan]: plan es el número del programa, elegido y medido con `npm run calibrar`.
 * margin: la curva de dificultad. Segundos que se puede demorar alguien en cada toque perdiendo cerca de un tren por nivel.
 * Baja en cada nivel, así la torre siempre sube. `npm run calibrar` elige el `program` que la cumple, porque cada mapa pide distinto.
 */
export const MODES = {
  normal: { label: 'Normal', switches: [2, 4], pace: 'a buen ritmo', trains: [10, 28], speed: [1.5, 2.3], calm: [1.3, 0.96], min: [2.2, 1.7], margin: [2.75, 1.25] },
  dificil: { label: 'Difícil', switches: [3, 5], pace: 'rápidos', trains: [15, 38], speed: [2, 2.9], calm: [1.05, 0.71], min: [1.8, 1.4], margin: [1.8, 1.02] },
  experto: { label: 'Experto', switches: [4, 6], pace: 'muy rápidos', trains: [20, 48], speed: [2.6, 3.65], calm: [0.7, 0.52], min: [1.3, 1.12], margin: [1.2, 0.78] },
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

/** Cómo se llama cada piso en Difícil y en Experto, del 1 al 15. Son otras caras del mismo lugar; los de Normal están en MAPS. */
const NAMES = {
  dificil: ['Costa', 'Colina', 'Parral', 'Aldea', 'Arboleda', 'Lago', 'Dunas', 'Hojarasca', 'Quebrada', 'Ventisquero', 'Témpano', 'Cráter', 'Medianoche', 'Boreal', 'Nubes'],
  experto: ['Marea', 'Estepa', 'Vendimia', 'Villa', 'Selva', 'Pantano', 'Espejismo', 'Vendaval', 'Abismo', 'Avalancha', 'Iceberg', 'Erupción', 'Eclipse', 'Tormenta solar', 'Cosmos'],
};
export const nameOf = (level, mode = 'normal') => NAMES[mode]?.[level] ?? MAPS[level].name;

/** Las tres versiones de un nivel (A, B y C) en un modo. */
const BOARDS = { normal: MAPS.map((map, level) => [map, ...VERSIONS[level]]), dificil: DIFICIL, experto: EXPERTO };
export const versionsOf = (level, mode = 'normal') => BOARDS[mode][level];

export function levelDef(level, mode = 'normal', version = 0) {
  const m = MODES[mode], last = MAPS.length - 1, board = versionsOf(level, mode)[version], [max, plan] = board.program;
  const at = ([from, to]) => from + ((to - from) * level) / last;
  const share = SHOP.share[0] + ((SHOP.share[1] - SHOP.share[0]) * (level - SHOP.from)) / (last - SHOP.from);
  return { name: nameOf(level, mode), map: board.map, mode, version, shop: !!board.shop && { ...SHOP, share, spot: board.shop },
    second: !!board.second && { ...SHOP, ...SECOND, spot: board.second }, swap: !!board.swap && { spot: board.swap }, turns: board.turns ?? [], link: board.link ?? null,
    rescue: !!board.rescue && { ...RESCUE, spots: board.rescue }, signal: (mode === 'normal' ? level >= SIGNAL.from : !!board.signal) && SIGNAL,
    trains: Math.round(at(m.trains)), speed: at(m.speed), calm: at(m.calm), gap: [at(m.min), max], plan };
}
/** Las mecánicas de un tablero, por nombre, en el orden en que se explican. */
export const mechanicsOf = (def) => [def.shop && !def.second && 'shop', def.second && 'second', def.signal && 'signal', (def.swap || def.turns.length) && 'swap', def.rescue && 'rescue', def.link && 'link'].filter(Boolean);
/** Las que aparecen por primera vez en ese nivel del modo: se anuncian antes de jugarlo. */
export const newIn = (level, mode) => { const at = (l) => mechanicsOf(levelDef(l, mode)); return at(level).filter((name) => !Array.from({ length: level }, (_, l) => at(l)).flat().includes(name)); };
/** Margen que le toca a cada nivel: baja siempre en la misma proporción. */
export const marginOf = (level, mode) => { const [from, to] = MODES[mode].margin; return from * (to / from) ** (level / (MAPS.length - 1)); };
/** Cinco colores y no más, para reconocerlos al tiro. El negro está en todos los niveles: no va a una estación, cruza otro túnel. */
export const COLORS = ['rojo', 'azul', 'amarillo', 'verde', 'negro'];
export const PASSING = 'negro';
export const levelColors = (count) => [...COLORS.filter((c) => c !== PASSING).slice(0, count - 1), PASSING];
