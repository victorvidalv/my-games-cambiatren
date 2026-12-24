/**
 * Un paisaje por nivel, subiendo de la playa al cielo. Todos se arman igual, como papel recortado en capas:
 * ground: suelo. layers: capas apiladas, de afuera hacia adentro. marks: trazos finos (ver terrain.js).
 * water: si las capas son agua o lava, donde no crece nada. props: adornos y su frecuencia.
 * life: lo que se mueve en el suelo (ver alive.js). air: lo que flota (ver css/landscapes.css). dark: suelo oscuro.
 */
export const LANDSCAPES = [
  { ground: '#f4e3b8', layers: ['#fbf1d6', '#a9dfe6', '#86cfdb'], marks: 'wave', water: true, props: { palm: 4, umbrella: 1.2, shell: 2 }, life: ['sea', 'boat'], air: 'gull' },
  { ground: '#cde3a9', layers: ['#d9ebbb', '#e4f1cb'], marks: 'tuft', props: { roundTree: 3, flower: 4 }, life: ['butterfly'], air: 'petal' },
  { ground: '#e3dfab', layers: ['#d5d795', '#c8cf86'], marks: 'row', props: { cypress: 3, vine: 3, stone: 0.4 }, life: ['butterfly'], air: 'petal' },
  { ground: '#e9decb', layers: ['#dbe2bd', '#cddaa9'], marks: 'tuft', props: { house: 4, roundTree: 2 }, life: ['smoke'], air: 'petal' },
  { ground: '#b5d1a8', layers: ['#a7c79b', '#99bd8e'], marks: 'tuft', props: { pine: 6, roundTree: 1.5, mushroom: 1 }, life: ['beam'], air: 'firefly' },
  { ground: '#cfe2c0', layers: ['#e0ecd2', '#a3d6e2', '#83c5d6'], marks: 'wave', water: true, props: { reeds: 4, roundTree: 2, stone: 1 }, life: ['sea', 'ripple'], air: 'petal' },
  { ground: '#f0d5a3', layers: ['#f6e1b8', '#fae9c9'], marks: 'dune', props: { cactus: 4, stone: 2, bones: 0.4 }, life: ['tumble'], air: 'dust' },
  { ground: '#eedbb2', layers: ['#e6cb9a', '#debb84'], marks: 'tuft', props: { autumnTree: 6, mushroom: 1 }, life: ['beam'], air: 'leaf' },
  { ground: '#e5c09b', layers: ['#d9aa82', '#cc966c', '#be8259'], marks: 'dune', props: { mesa: 3, cactus: 1.5, stone: 1 }, life: ['eagle'], air: 'dust' },
  { ground: '#ebf2f6', layers: ['#dce8ef', '#cddde7'], marks: 'dune', props: { snowPine: 6, stone: 0.5 }, life: ['sparkle'], air: 'snow' },
  { ground: '#cbe6ef', layers: ['#e6f5f9', '#aad5e6', '#8fc5da'], marks: 'crack', water: true, props: { crystal: 5, snowPine: 1.5 }, life: ['sparkle'], air: 'snow' },
  { ground: '#5a4f59', layers: ['#483e49', '#8c4336', '#b8603f'], marks: 'none', water: true, props: { crater: 2, darkStone: 4 }, life: ['lava', 'smoke'], air: 'ember', dark: true },
  { ground: '#2d425b', layers: ['#354d69', '#3e5977'], marks: 'tuft', props: { nightPine: 6, lantern: 1.8 }, life: ['halo', 'comet'], air: 'starry', dark: true },
  { ground: '#244555', layers: ['#2d5563', '#39707a', '#47888c'], marks: 'crack', water: true, props: { nightPine: 4, crystal: 2 }, life: ['sparkle'], air: 'aurora', dark: true },
  { ground: '#a6d4f1', layers: ['#c0e1f6', '#d8edfa', '#ecf6fd'], marks: 'none', props: { cloud: 4, goldStar: 2 }, life: ['balloon', 'sparkle'], air: 'cloud' },
];
