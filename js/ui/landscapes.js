/**
 * Un paisaje por nivel, subiendo de la playa al cielo. Todos se arman igual, como papel recortado en capas:
 * ground: suelo. layers: capas apiladas, de afuera hacia adentro. marks: trazos finos (ver terrain.js).
 * water: si las capas son agua o lava, donde no crece nada. props: adornos y su frecuencia.
 * life: lo que se mueve en el suelo (ver alive.js). air: lo que flota (ver css/landscapes.css). dark: suelo oscuro.
 * tunnel: forma del cerro (peak, round, mesa), sus colores y su arco (ver tunnels.js).
 * weather: clima (ver weather.js). farm y animals: la granja y cuántos animales hay (ver animals.js).
 */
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
