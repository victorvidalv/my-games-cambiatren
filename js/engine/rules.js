/**
 * Un tren que va pasando sobre un desvío todavía obedece si se toca, hasta que más o menos un 30 % de él salió del círculo.
 * TURN son las casillas que lleva dentro la punta en ese momento. Si la vía que sigue es muy corta, un poco antes: nunca se
 * desvía a un tren que ya está entrando a su estación.
 */
export const TURN = 1.4;
export const turnRoom = (net, id) => Math.min(TURN, ...net.switches[id].exits.map((e) => net.edges[e.edge].length - 0.05));
