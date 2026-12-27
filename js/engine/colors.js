/**
 * Los colores de los trenes. Un tablero usa cinco como máximo: cuatro de estos y el negro. Cuáles tocan se sortea en cada nivel;
 * lo demás (vías, orden de salida, ritmo) no cambia, así que la dificultad es la misma. Cómo se ve cada uno está en js/ui/paint.js.
 */
export const PASSING = 'negro';
export const COLORS = ['rojo', 'azul', 'amarillo', 'verde', 'naranja', 'rosa', 'morado', 'turquesa', 'celeste', 'cafe', 'lima', 'lila', PASSING];
/** Los que no salen hasta desbloquearlos con un logro (ver awards.js). */
export const EXTRA = ['lima', 'lila'];
/** Con los que está armado cada programa; después se cambian por los que tocan. El negro está en todos los niveles: no va a una estación, cruza otro túnel. */
export const levelColors = (count) => [...COLORS.slice(0, count - 1), PASSING];

/** Los que se parecen demasiado para ir en el mismo tablero, también para quien tiene daltonismo (lo mide tests/colores.test.js). */
export const ALIKE = [['rojo', 'cafe'], ['azul', 'morado'], ['verde', 'naranja'], ['turquesa', 'celeste'], ['turquesa', 'verde'],
  ['lima', 'amarillo'], ['lima', 'verde'], ['lima', 'naranja'], ['lila', 'rosa'], ['lila', 'celeste'], ['lila', 'turquesa'], ['lila', 'morado']];
/** Los que no van en un tablero porque se confunden con algo que hay en él. */
const avoided = ({ swap, turns = [], link }) => [
  ...(turns.length ? ['celeste', 'turquesa', 'lila'] : []), // con la estación cerrada, que es gris
  ...(swap || turns.length ? ['morado', 'lila'] : []), // con el marco de las estaciones conectadas
  ...(link ? ['turquesa'] : []), // con la barra de los desvíos unidos
];
/** Todas las combinaciones de cuatro que se pueden usar en un tablero (ver los datos de cada uno en levels.js). `extra`: cuáles de los que se desbloquean se cuentan. */
export function combos(board, extra = EXTRA) {
  const no = avoided(board), can = COLORS.filter((c) => c !== PASSING && !no.includes(c) && (!EXTRA.includes(c) || extra.includes(c))), out = [];
  const add = (set, from) => { if (set.length === 4) { out.push(set); return; } can.slice(from).forEach((c, i) => { if (!ALIKE.some((two) => two.includes(c) && two.some((o) => set.includes(o)))) add([...set, c], from + i + 1); }); };
  add([], 0);
  return out;
}
/** Sortea los colores de un nivel: de las combinaciones posibles, una de las que menos repite de la anterior (`last`), en cualquier orden. `extra`: los desbloqueados; `fresh`: los que todavía no han salido, que van primero. */
export function pickColors(board, last, rng, extra = [], fresh = []) {
  const every = combos(board, extra), first = every.filter((set) => set.some((c) => fresh.includes(c)));
  const all = (first.length ? first : every).map((set) => ({ set, same: set.filter((c) => last.includes(c)).length })), least = Math.min(...all.map((o) => o.same));
  const near = all.filter((o) => o.same === least), left = [...near[Math.floor(rng() * near.length)].set], out = [];
  while (left.length) out.push(...left.splice(Math.floor(rng() * left.length), 1));
  return out;
}
