/**
 * Un paisaje por nivel, subiendo de la playa al cielo. Todos se arman igual, como papel recortado en capas:
 * ground: suelo. layers: capas apiladas, de afuera hacia adentro. marks: trazos finos (ver terrain.js).
 * water: si las capas son agua o lava, donde no crece nada. props: adornos y su frecuencia.
 * life: lo que se mueve en el suelo (ver alive.js). air: lo que flota (ver css/landscapes.css). dark: suelo oscuro.
 * tunnel: forma del cerro (peak, round, mesa), sus colores y su arco (ver tunnels.js).
 * weather: clima (ver weather.js). farm y animals: la granja y cuántos animales hay (ver animals.js).
 */
import { createRng, shuffle } from '../engine/rng.js';

export const LANDSCAPES = [
  { ground: '#f4e3b8', layers: ['#fbf1d6', '#a9dfe6', '#86cfdb'], marks: 'wave', water: true, props: { palm: 4, umbrella: 1.2, shell: 2 }, life: ['sea', 'boat'], air: 'gull', weather: 'sun',
    tunnel: { shape: 'round', rock: '#d8bb82', dark: '#bf9f67', cap: '#9cc78a', arch: 'stone' } },
  { ground: '#cde3a9', layers: ['#d9ebbb', '#e4f1cb'], marks: 'tuft', props: { roundTree: 3, flower: 4 }, life: ['butterfly'], air: 'petal', weather: 'sun', farm: true, animals: { cow: 3, horse: 1 },
    tunnel: { shape: 'round', rock: '#8fbd78', dark: '#76a561', cap: '#b4d999', arch: 'stone' } },
  { ground: '#e3dfab', layers: ['#d5d795', '#c8cf86'], marks: 'row', props: { cypress: 3, vine: 3, stone: 0.4 }, life: ['butterfly'], air: 'petal', weather: 'rain', farm: true, animals: { sheep: 3 },
    tunnel: { shape: 'round', rock: '#a9ab66', dark: '#8d8f50', cap: '#c8ca86', arch: 'brick' } },
  { ground: '#e9decb', layers: ['#dbe2bd', '#cddaa9'], marks: 'tuft', props: { house: 4, roundTree: 2 }, life: ['smoke'], air: 'petal', animals: { horse: 1, sheep: 2 },
    tunnel: { shape: 'peak', rock: '#a99a86', dark: '#8d7f6d', cap: '#b5cf94', arch: 'brick' } },
  { ground: '#b5d1a8', layers: ['#a7c79b', '#99bd8e'], marks: 'tuft', props: { pine: 6, roundTree: 1.5, mushroom: 1 }, life: ['beam'], air: 'firefly', weather: 'rain',
    tunnel: { shape: 'peak', rock: '#64856d', dark: '#4f6d58', cap: '#8db591', arch: 'wood' } },
  { ground: '#cfe2c0', layers: ['#e0ecd2', '#a3d6e2', '#83c5d6'], marks: 'wave', water: true, props: { reeds: 4, roundTree: 2, stone: 1 }, life: ['sea', 'ripple'], air: 'petal', weather: 'rain', animals: { cow: 2 },
    tunnel: { shape: 'round', rock: '#7fa08c', dark: '#688975', cap: '#b3d2a6', arch: 'stone' } },
  { ground: '#f0d5a3', layers: ['#f6e1b8', '#fae9c9'], marks: 'dune', props: { cactus: 4, stone: 2, bones: 0.4 }, life: ['tumble'], air: 'dust', weather: 'sun',
    tunnel: { shape: 'mesa', rock: '#cfa267', dark: '#b38750', cap: '#e9ca98', arch: 'wood' } },
  { ground: '#eedbb2', layers: ['#e6cb9a', '#debb84'], marks: 'tuft', props: { autumnTree: 6, mushroom: 1 }, life: ['beam'], air: 'leaf', weather: 'storm', farm: true, animals: { horse: 2, cow: 1 },
    tunnel: { shape: 'peak', rock: '#a9825c', dark: '#8c6847', cap: '#dfa367', arch: 'brick' } },
  { ground: '#e5c09b', layers: ['#d9aa82', '#cc966c', '#be8259'], marks: 'dune', props: { mesa: 3, cactus: 1.5, stone: 1 }, life: ['eagle'], air: 'dust', weather: 'sun', animals: { horse: 2 },
    tunnel: { shape: 'mesa', rock: '#b8714e', dark: '#985a3c', cap: '#dda07a', arch: 'wood' } },
  { ground: '#ebf2f6', layers: ['#dce8ef', '#cddde7'], marks: 'dune', props: { snowPine: 6, stone: 0.5 }, life: ['sparkle'], air: 'snow', weather: 'snowfall', animals: { sheep: 2 },
    tunnel: { shape: 'peak', rock: '#6b7f91', dark: '#52667a', cap: '#ffffff', arch: 'stone' } },
  { ground: '#cbe6ef', layers: ['#e6f5f9', '#aad5e6', '#8fc5da'], marks: 'crack', water: true, props: { crystal: 5, snowPine: 1.5 }, life: ['sparkle'], air: 'snow', weather: 'blizzard',
    tunnel: { shape: 'peak', rock: '#8fbcd2', dark: '#73a3bc', cap: '#ffffff', arch: 'ice' } },
  { ground: '#5a4f59', layers: ['#483e49', '#8c4336', '#b8603f'], marks: 'none', water: true, props: { crater: 2, darkStone: 4 }, life: ['lava', 'smoke'], air: 'ember', dark: true,
    tunnel: { shape: 'peak', rock: '#4a3f4b', dark: '#362e38', cap: '#dd7a45', arch: 'stone' } },
  { ground: '#2d425b', layers: ['#354d69', '#3e5977'], marks: 'tuft', props: { nightPine: 6, lantern: 1.8 }, life: ['halo', 'comet'], air: 'starry', dark: true,
    tunnel: { shape: 'round', rock: '#46607c', dark: '#374d66', cap: '#6d8cab', arch: 'stone' } },
  { ground: '#244555', layers: ['#2d5563', '#39707a', '#47888c'], marks: 'crack', water: true, props: { nightPine: 4, crystal: 2 }, life: ['sparkle'], air: 'aurora', dark: true,
    tunnel: { shape: 'peak', rock: '#3f6f7c', dark: '#305863', cap: '#93dcc8', arch: 'ice' } },
  { ground: '#a6d4f1', layers: ['#c0e1f6', '#d8edfa', '#ecf6fd'], marks: 'none', props: { cloud: 4, goldStar: 2 }, life: ['balloon', 'sparkle'], air: 'cloud',
    tunnel: { shape: 'round', rock: '#cfe3f3', dark: '#b3cfe5', cap: '#ffffff', arch: 'gold' } },
];

/**
 * El mismo lugar en otro momento, para las demás versiones. Cada una dice solo lo que cambia de su paisaje;
 * el suelo, los adornos y los animales se reparten de nuevo alrededor de sus vías.
 */
const LOOKS = {
  0: [ // atardecer; día de lluvia; noche; mar turquesa
    { ground: '#f3cfa4', layers: ['#fae2bd', '#a9b4d8', '#8d9bc9'], props: { palm: 5, shell: 2, stone: 0.6 }, tunnel: { shape: 'round', rock: '#c99a78', dark: '#ab7d60', cap: '#e6bf8e', arch: 'stone' } },
    { ground: '#dfd8c2', layers: ['#ebe6d6', '#94c0c4', '#78a9b1'], props: { palm: 3, reeds: 2.5, stone: 1.2, shell: 1 }, weather: 'rain', tunnel: { shape: 'mesa', rock: '#aaa58f', dark: '#8c8874', cap: '#94b88d', arch: 'stone' } },
    { ground: '#4d5f7c', layers: ['#5b6f8e', '#34507a', '#2b4570'], props: { palm: 4, lantern: 1.5, stone: 1 }, life: ['sea', 'boat', 'halo'], air: 'starry', weather: null, dark: true, tunnel: { shape: 'round', rock: '#64799a', dark: '#51668a', cap: '#8ba2c0', arch: 'stone' } },
    { ground: '#f6e3d3', layers: ['#fcf1e7', '#98ddd3', '#76cdc3'], props: { umbrella: 3, palm: 3, shell: 2 }, tunnel: { shape: 'peak', rock: '#c9ab93', dark: '#ad8e77', cap: '#a5cf9b', arch: 'wood' } }],
  1: [ // primavera con lluvia; campo de trigo; tarde rosada; estanques
    { ground: '#bddcb0', layers: ['#cde7c1', '#dcefd2'], props: { flower: 6, roundTree: 2, stone: 0.4 }, weather: 'rain', farm: false, animals: { sheep: 4 }, tunnel: { shape: 'peak', rock: '#83a98a', dark: '#6b9073', cap: '#c3e0b6', arch: 'stone' } },
    { ground: '#ecdca6', layers: ['#e2ce8c', '#d8c178'], marks: 'row', props: { roundTree: 3, cypress: 1, flower: 1.5 }, animals: { horse: 3 }, tunnel: { shape: 'round', rock: '#b9a266', dark: '#9c8650', cap: '#dccb8d', arch: 'wood' } },
    { ground: '#f0d2be', layers: ['#f6e0d1', '#e8c3ac'], props: { roundTree: 2, autumnTree: 2, flower: 3 }, weather: null, animals: { cow: 2, sheep: 2 }, tunnel: { shape: 'mesa', rock: '#c08f78', dark: '#a3755f', cap: '#e3b8a0', arch: 'brick' } },
    { ground: '#cbe0b0', layers: ['#dcebc7', '#aad6de', '#8fc9d5'], marks: 'wave', water: true, props: { roundTree: 3, reeds: 3, flower: 2 }, life: ['ripple', 'butterfly', 'sea'], farm: false, animals: { cow: 3 }, tunnel: { shape: 'round', rock: '#7ea57a', dark: '#688e65', cap: '#acd09c', arch: 'wood' } }],
  2: [ // vendimia de otoño; mañana fresca; helada; lavanda
    { ground: '#ecd6b0', layers: ['#dfbf95', '#d3ab80'], props: { vine: 4, autumnTree: 2.5, cypress: 1 }, air: 'leaf', weather: 'sun', animals: { horse: 2 }, tunnel: { shape: 'round', rock: '#b38a62', dark: '#96704c', cap: '#dab389', arch: 'brick' } },
    { ground: '#cfdfc6', layers: ['#bdd1b3', '#aec5a3'], props: { cypress: 5, vine: 2, house: 0.8 }, weather: null, farm: false, animals: { cow: 2, sheep: 1 }, tunnel: { shape: 'peak', rock: '#7f9a7c', dark: '#698366', cap: '#b9d0ae', arch: 'stone' } },
    { ground: '#e0e9e6', layers: ['#d0dcd8', '#c1d0cb'], props: { cypress: 4, vine: 3, stone: 0.4 }, life: ['sparkle'], air: 'snow', weather: 'snowfall', animals: { sheep: 3 }, tunnel: { shape: 'peak', rock: '#82958f', dark: '#6b7f79', cap: '#ffffff', arch: 'brick' } },
    { ground: '#dcd6e6', layers: ['#cdc3df', '#beb2d6'], props: { cypress: 3, flower: 3, house: 0.6 }, weather: 'sun', farm: true, animals: { horse: 1, sheep: 1 }, tunnel: { shape: 'round', rock: '#9489ab', dark: '#7a7093', cap: '#c3b9d8', arch: 'stone' } }],
  3: [ // pueblo nevado; de noche; de la costa; en otoño
    { ground: '#e8eef2', layers: ['#dae4ea', '#cbd8e0'], marks: 'dune', props: { house: 4, snowPine: 2.5 }, air: 'snow', weather: 'snowfall', animals: { sheep: 2 }, tunnel: { shape: 'peak', rock: '#8794a0', dark: '#6d7a87', cap: '#ffffff', arch: 'brick' } },
    { ground: '#3b4d62', layers: ['#455a71', '#506781'], props: { house: 4, lantern: 2, nightPine: 1.5 }, life: ['halo', 'smoke'], air: 'starry', animals: {}, dark: true, tunnel: { shape: 'round', rock: '#566c84', dark: '#455a70', cap: '#7f98b1', arch: 'brick' } },
    { ground: '#efe3c8', layers: ['#f8f0dc', '#a8d8e2', '#8ac8d6'], marks: 'wave', water: true, props: { house: 4, palm: 1.5, shell: 1 }, life: ['sea', 'boat', 'smoke'], air: 'gull', weather: 'sun', animals: {}, tunnel: { shape: 'round', rock: '#c0a988', dark: '#a48d6d', cap: '#a9cc96', arch: 'brick' } },
    { ground: '#e6cda8', layers: ['#dcbd92', '#d0ad7f'], props: { house: 4, autumnTree: 3 }, air: 'leaf', weather: 'rain', animals: { horse: 2 }, tunnel: { shape: 'mesa', rock: '#ab8259', dark: '#8e6945', cap: '#dba76c', arch: 'brick' } }],
  4: [ // claro con laguna; bosque hondo con tormenta; nevado; de noche
    { ground: '#c6dbab', layers: ['#d6e6bf', '#a6d3d0', '#8bc2c3'], marks: 'wave', water: true, props: { pine: 4, roundTree: 2.5, reeds: 1.5, flower: 1 }, life: ['sea', 'ripple', 'butterfly'], air: 'petal', weather: 'sun', tunnel: { shape: 'round', rock: '#7d9d74', dark: '#67865f', cap: '#aacb95', arch: 'wood' } },
    { ground: '#93b59b', layers: ['#84a68d', '#769880'], props: { pine: 7, mushroom: 2, stone: 0.6 }, life: ['beam'], weather: 'storm', animals: { horse: 1 }, tunnel: { shape: 'peak', rock: '#56745f', dark: '#435e4c', cap: '#7ba284', arch: 'wood' } },
    { ground: '#e0eae9', layers: ['#cfdddb', '#bfd0cd'], marks: 'dune', props: { snowPine: 7, stone: 0.5 }, life: ['sparkle'], air: 'snow', weather: 'snowfall', animals: { horse: 1 }, tunnel: { shape: 'peak', rock: '#728a86', dark: '#5b726e', cap: '#ffffff', arch: 'wood' } },
    { ground: '#33504e', layers: ['#3d5d5b', '#486b68'], props: { nightPine: 6, mushroom: 1.5, lantern: 1 }, life: ['halo'], weather: null, dark: true, tunnel: { shape: 'round', rock: '#55736c', dark: '#435e58', cap: '#80a397', arch: 'wood' } }],
  5: [ // laguna en otoño
    { ground: '#e4dab6', layers: ['#eee7ca', '#a4cdd6', '#86b9ca'], props: { reeds: 5, autumnTree: 2.5, stone: 1 }, animals: { horse: 2 }, tunnel: { shape: 'peak', rock: '#a89873', dark: '#8b7c5a', cap: '#d5c48f', arch: 'wood' } }],
  6: [ // dunas rosadas con palmeras
    { ground: '#eec6b4', layers: ['#e6b5a1', '#dda48f'], props: { palm: 3, cactus: 3, stone: 1.5 }, tunnel: { shape: 'round', rock: '#b87a68', dark: '#9b6253', cap: '#ecbba8', arch: 'stone' } }],
  7: [ // bosque de arces
    { ground: '#e7c5a8', layers: ['#dbae8b', '#ce9a77'], props: { autumnTree: 5, cypress: 1.5, stone: 1 }, farm: false, animals: { sheep: 3 }, tunnel: { shape: 'round', rock: '#a06d53', dark: '#845640', cap: '#d39473', arch: 'wood' } }],
  8: [ // cañón con río
    { ground: '#e0b18c', layers: ['#cf9973', '#8abfc6', '#6fabb5'], marks: 'wave', water: true, props: { mesa: 3, stone: 1.5, reeds: 1 }, life: ['ripple', 'eagle'], animals: { horse: 1 }, tunnel: { shape: 'peak', rock: '#a9694b', dark: '#8b5339', cap: '#d8a07c', arch: 'brick' } }],
  9: [ // aldea en la nieve, al caer la tarde
    { ground: '#d5dfee', layers: ['#c5d2e6', '#b4c4dd'], props: { snowPine: 5, house: 1.5 }, life: ['sparkle', 'smoke'], animals: { horse: 1, sheep: 1 }, tunnel: { shape: 'round', rock: '#74859f', dark: '#5c6d88', cap: '#ffffff', arch: 'brick' } }],
  10: [ // hielo verde
    { ground: '#bfe0dd', layers: ['#dcf0ee', '#97cfcb', '#7dbdba'], props: { crystal: 3, snowPine: 4 }, tunnel: { shape: 'round', rock: '#7fb3b0', dark: '#669a97', cap: '#ffffff', arch: 'stone' } }],
  11: [ // volcán despierto
    { ground: '#4a4a53', layers: ['#3b3b44', '#9b4a31', '#c96c3b'], props: { crater: 3, darkStone: 3 }, tunnel: { shape: 'mesa', rock: '#5c5058', dark: '#453b43', cap: '#e08a4c', arch: 'stone' } }],
  12: [ // noche violeta
    { ground: '#3c3759', layers: ['#48426a', '#554e7b'], props: { nightPine: 5, lantern: 2.5, house: 0.7 }, tunnel: { shape: 'peak', rock: '#5d5680', dark: '#49436a', cap: '#8d86b3', arch: 'brick' } }],
  13: [ // aurora sobre el lago azul
    { ground: '#2b3560', layers: ['#354173', '#4b5f98', '#5b74ad'], marks: 'wave', props: { nightPine: 3, crystal: 3 }, life: ['sparkle', 'ripple'], tunnel: { shape: 'round', rock: '#4a5b8c', dark: '#394875', cap: '#9fb4e6', arch: 'ice' } }],
  14: [ // cielo al atardecer
    { ground: '#f2cdbb', layers: ['#f7dccd', '#fbe9de', '#fdf3ec'], props: { cloud: 4, goldStar: 3 }, tunnel: { shape: 'peak', rock: '#e6b7a6', dark: '#cf9b8a', cap: '#ffffff', arch: 'gold' } }],
};
/**
 * Otra luz sobre el mismo lugar: mezcla sus colores con uno solo, sin tocar los dibujos. Así alcanzan para que cada modo tenga caras
 * propias: Normal usa las tres primeras de cada lugar, Difícil las tres siguientes y Experto las últimas.
 * [color, cuánto]. `noche` cambia además los adornos y deja encendidos los faroles.
 */
const LIGHTS = { alba: ['#ffbfa3', 0.34], oro: ['#eebb52', 0.34], bruma: ['#b9cbd8', 0.5], noche: ['#1d3150', 0.76], rosa: ['#d9809a', 0.27], menta: ['#6fbda6', 0.3], pizarra: ['#8390b8', 0.34] };
/** Para los lugares que ya son oscuros. */
const GLOWS = { violeta: ['#7a3f9c', 0.3], turquesa: ['#148080', 0.34], brasa: ['#9c4a30', 0.3], cobalto: ['#2f5cc0', 0.3], medianoche: ['#070d1a', 0.42], oliva: ['#5f7a2f', 0.28], ciruela: ['#a03868', 0.26] };
const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const blend = (hex, [to, k]) => `#${channels(hex).map((c, i) => Math.round(c + (channels(to)[i] - c) * k).toString(16).padStart(2, '0')).join('')}`;
function lit(land, name) {
  const light = LIGHTS[name] ?? GLOWS[name], { tunnel } = land, night = name === 'noche';
  return { ...land, cold: land.air === 'snow', ground: blend(land.ground, light), layers: land.layers.map((c) => blend(c, light)), tunnel: { ...tunnel, rock: blend(tunnel.rock, light), dark: blend(tunnel.dark, light), cap: blend(tunnel.cap, light) },
    ...(night && { dark: true, props: { nightPine: 5, lantern: 1.6, darkStone: 1 }, air: 'starry', life: [...land.life.filter((l) => !['butterfly', 'beam', 'eagle'].includes(l)), 'halo'], farm: false }) };
}
const MODES = ['normal', 'dificil', 'experto'];
/** Las nueve caras de un lugar: las que están dibujadas y, cuando no alcanzan, las mismas con otra luz. */
const facesOf = (level) => {
  const drawn = [LANDSCAPES[level], ...(LOOKS[level] ?? []).map((look) => ({ ...LANDSCAPES[level], ...look }))];
  return Array.from({ length: 9 }, (_, i) => {
    if (i < drawn.length) return drawn[i];
    const land = drawn[(i + level) % drawn.length], names = Object.keys(land.dark ? GLOWS : LIGHTS);
    return lit(land, names[(i - drawn.length + (level > 4 ? 0 : level)) % names.length]);
  });
};
const FACES = LANDSCAPES.map((_, level) => facesOf(level));

/**
 * El clima cambia durante la partida: cada una pasa por tres, sorteados entre los que calzan con su lugar (ver weather.js). Nunca toca
 * las vías, los trenes ni la gente. `null` es cielo despejado. De día no hay estrellas fugaces, de noche no hay sol, y donde hay nieve no llueve.
 */
export const SKIES = 3;
const PLACE_SKIES = [
  ['sun', 'rain', 'storm', 'wind', 'clouds', 'rainbow', 'fog'], // playa
  ['sun', 'rain', 'petals', 'wind', 'clouds', 'rainbow', 'fog'], // pradera
  ['sun', 'rain', 'storm', 'hail', 'wind', 'clouds', 'rainbow', 'fog'], // viñedo
  ['sun', 'rain', 'storm', 'petals', 'wind', 'clouds', 'rainbow', 'fog'], // pueblo
  ['sun', 'rain', 'storm', 'wind', 'clouds', 'rainbow', 'fog'], // bosque
  ['sun', 'rain', 'storm', 'petals', 'clouds', 'rainbow', 'fog'], // laguna
  ['sun', 'sand', 'storm', 'clouds', 'rainbow'], // desierto
  ['sun', 'rain', 'storm', 'hail', 'wind', 'clouds', 'fog'], // otoño
  ['sun', 'sand', 'storm', 'clouds', 'rainbow', 'fog'], // cañón
  ['sun', 'snowfall', 'blizzard', 'clouds', 'fog'], // nevado
  ['sun', 'snowfall', 'blizzard', 'hail', 'clouds', 'fog'], // glaciar
  ['ash', 'storm', 'fog', null], // volcán
  ['rain', 'storm', 'snowfall', 'fog', null], // noche
  ['snowfall', 'blizzard', 'fog', null], // aurora
  ['sun', 'rain', 'storm', 'hail', 'clouds', 'rainbow', 'fog', null], // cielo
];
const COLD = ['sun', 'snowfall', 'blizzard', 'hail', 'clouds', 'fog'], DAY = ['sun', 'clouds', 'rainbow', 'petals'];
/** Los que se parecen: nunca van en la misma partida. */
const SAME = [['rain', 'storm', 'hail'], ['snowfall', 'blizzard'], ['wind', 'petals', 'sand'], ['clouds', 'fog']];
/** Los climas que calzan con un lugar. */
export function skiesOf(level, land) {
  const cold = land.cold || land.air === 'snow', list = cold ? [...new Set([...COLD, ...(land.dark ? [null] : [])])] : PLACE_SKIES[level];
  return land.dark ? [...new Set([...list.filter((kind) => !DAY.includes(kind)), 'meteors', ...(cold || level === 13 ? ['northern'] : []), null])] : list;
}
function skiesFor(level, land, seed) {
  const out = [];
  for (const kind of shuffle(skiesOf(level, land), createRng(seed * 7919 + level))) if (out.length < SKIES && !SAME.some((group) => group.includes(kind) && group.some((k) => out.includes(k)))) out.push(kind);
  return out;
}
/** El paisaje de un nivel con la cara que toca: `mode` y `version` (ver versions.js) dan el lugar, y `sky`, la semilla de sus climas. `skies` son los tres, en orden. `track` son los colores de la vía (ver track-paint.js); `loco` y `house`, los diseños de los trenes y de las estaciones. */
export function landscape(level, { mode = 'normal', version = 0, sky = 0, track, loco, house } = {}) {
  const land = FACES[level][MODES.indexOf(mode) * 3 + version], skies = skiesFor(level, land, sky);
  return { ...land, weather: skies[0], skies, track, loco, house };
}
