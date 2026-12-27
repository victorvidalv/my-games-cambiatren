import { pickDesign } from '../engine/awards.js';
/**
 * Los colores de la vía: balasto, durmientes y rieles. En cada nivel se sortea una combinación entre las que calzan con el lugar.
 * Solo cambia cómo se ve. Todas son tonos apagados, con el riel siempre oscuro, para que lo que resalte sean los trenes, las estaciones
 * y los desvíos; tests/vias.test.js mide que se distingan de los trenes y del suelo. Cada valor llega a css/game.css como `--bed`, `--tie`…
 * bed: balasto, con su borde (edge) y sus piedritas en sombra (grit) y a la luz (glint). tie: durmientes y su brillo. rail: rieles.
 */
export const TRACKS = {
  acero: { bed: '#cfd8de', edge: '#a3b0ba', grit: '#aab7c0', glint: '#eff4f7', tie: '#94775d', 'tie-shine': '#b99c80', rail: '#45566a' }, // la de siempre
  arena: { bed: '#e8d9b8', edge: '#b39c72', grit: '#c4b089', glint: '#fbf3df', tie: '#7d5c44', 'tie-shine': '#a5836a', rail: '#54483f' },
  arcilla: { bed: '#dcbca9', edge: '#a67d68', grit: '#bd9682', glint: '#f3dfd3', tie: '#6b5a55', 'tie-shine': '#93817b', rail: '#4a3a3a' },
  musgo: { bed: '#c5cfb4', edge: '#87946f', grit: '#a0ac8a', glint: '#e6ecd9', tie: '#7a6248', 'tie-shine': '#a1886c', rail: '#3d4f47' },
  hormigon: { bed: '#a19b93', edge: '#6f6a63', grit: '#827c74', glint: '#bfbab2', tie: '#e4dfd3', 'tie-shine': '#f8f5ee', rail: '#3b4048' },
  pizarra: { bed: '#999fa9', edge: '#666d7a', grit: '#7b8594', glint: '#bcc4ce', tie: '#5b4c45', 'tie-shine': '#83726a', rail: '#2c3a4c' },
  lavanda: { bed: '#d6cde2', edge: '#998bae', grit: '#b3a6c6', glint: '#f0ebf6', tie: '#75657f', 'tie-shine': '#9d8ca7', rail: '#4a4364' },
  // Estas se desbloquean con logros (ver js/engine/awards.js).
  menta: { bed: '#cfe9df', edge: '#84ab9b', grit: '#9fc4b5', glint: '#e8f6f0', tie: '#5d6f6a', 'tie-shine': '#86a099', rail: '#2c4a46' },
  rosada: { bed: '#ecd0d3', edge: '#b58c91', grit: '#cfabaf', glint: '#fbedee', tie: '#7d5a60', 'tie-shine': '#a88088', rail: '#4a3038' },
  nieve: { bed: '#f2f6f8', edge: '#b4c4cf', grit: '#cfdbe3', glint: '#ffffff', tie: '#6f8496', 'tie-shine': '#9bb0c1', rail: '#33475c' },
  cielo: { bed: '#c3d3ea', edge: '#8799b8', grit: '#a3b5d2', glint: '#e8effa', tie: '#6a5f7a', 'tie-shine': '#968aa8', rail: '#2f4260' },
  trigo: { bed: '#e9e2b4', edge: '#b0a56a', grit: '#c9bf88', glint: '#f9f6df', tie: '#7b6a3c', 'tie-shine': '#a5925e', rail: '#4a4227' },
  ladrillo: { bed: '#b98f80', edge: '#7f574a', grit: '#97695b', glint: '#d8b5a8', tie: '#efe2d2', 'tie-shine': '#ffffff', rail: '#3a2624' },
};

/** Las que salen desde el primer día. */
export const OPEN_TRACKS = Object.keys(TRACKS).slice(0, 7);
const DEFAULT = 'acero', CLEAR = 0.085;
/** Diferencia a la vista entre dos colores `#rrggbb` (distancia en OKLab: 0 es igual, y negro con blanco es 1). */
function gap(...pair) {
  const [a, b] = pair.map((hex) => {
    const [r, g, u] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * u), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * u), n = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * u);
    return [0.2105 * l + 0.7936 * m - 0.0041 * n, 1.978 * l - 2.4286 * m + 0.4506 * n, 0.0259 * l + 0.7828 * m - 0.8087 * n];
  });
  return Math.hypot(...a.map((v, i) => v - b[i]));
}
/** Las que se ven bien en un paisaje: las que no se pierden en su suelo. */
export const tracksOn = (land) => Object.keys(TRACKS).filter((name) => gap(TRACKS[name].bed, land.ground) >= CLEAR);
/** Sortea la de un nivel, distinta de la del nivel anterior (`last`). `extra`: las desbloqueadas; `fresh`: las que todavía no han salido, que van primero. */
export function pickTrack(land, last, random, extra = [], fresh = []) {
  const can = tracksOn(land).filter((name) => name !== last && (OPEN_TRACKS.includes(name) || extra.includes(name)));
  return pickDesign(can, last, fresh, random) ?? DEFAULT;
}
/** Para el atributo `style` de la vía. */
export const trackStyle = (name) => Object.entries(TRACKS[name] ?? TRACKS[DEFAULT]).map(([key, color]) => `--${key}:${color}`).join(';');
