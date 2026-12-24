/** La racha: trenes bien llevados seguidos. Sigue de un nivel al otro y se corta con cada error. */
/** Cuánto se celebra: 0 al partir, 1 desde 5 seguidos, 2 desde 10 y 3 desde 20. */
export const tier = (streak) => (streak >= 20 ? 3 : streak >= 10 ? 2 : streak >= 5 ? 1 : 0);
/** Se anuncian los 5, los 10 y después cada 10. */
export const milestone = (streak) => streak === 5 || (streak > 0 && streak % 10 === 0);
