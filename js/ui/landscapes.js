/**
 * Un paisaje por nivel, subiendo de la playa al cielo. ground: suelo. patch: manchas del suelo (nieve, agua,
 * dunas). props: adornos y su frecuencia. air: lo que flota (ver css/landscapes.css). dark: suelo oscuro.
 */
export const LANDSCAPES = [
  { ground: '#f3e4bf', patch: '#a5dbe4', props: { palm: 3, shell: 3, umbrella: 1 }, air: 'none' },
  { ground: '#cde2ae', patch: '#dcebc3', props: { roundTree: 3, flower: 5 }, air: 'petal' },
  { ground: '#e4e0b2', patch: '#d3d79a', props: { vine: 5, cypress: 2 }, air: 'petal' },
  { ground: '#e6dccb', patch: '#d5dfb9', props: { house: 3, roundTree: 2, flower: 1 }, air: 'none' },
  { ground: '#b7d1ac', patch: '#c7ddbb', props: { pine: 5, roundTree: 2, mushroom: 1 }, air: 'firefly' },
  { ground: '#cfe0c2', patch: '#96cfdf', props: { reeds: 4, roundTree: 1, stone: 2 }, air: 'none' },
  { ground: '#efd3a4', patch: '#f6e0ba', props: { cactus: 3, stone: 2, bones: 0.3 }, air: 'dust' },
  { ground: '#ecdcb9', patch: '#e2c99a', props: { autumnTree: 5, mushroom: 1 }, air: 'leaf' },
  { ground: '#e2bd9b', patch: '#d3a57f', props: { mesa: 3, cactus: 1, stone: 2 }, air: 'dust' },
  { ground: '#edf3f7', patch: '#d9e5ed', props: { snowPine: 5 }, air: 'snow' },
  { ground: '#c6e2ed', patch: '#e6f4f9', props: { crystal: 4, snowPine: 1 }, air: 'snow' },
  { ground: '#574d57', patch: '#6b5a60', props: { crater: 2, darkStone: 4 }, air: 'ember', dark: true },
  { ground: '#2c4159', patch: '#34506a', props: { nightPine: 5, lantern: 1.5 }, air: 'starry', dark: true },
  { ground: '#234353', patch: '#2f6b69', props: { nightPine: 3, crystal: 2 }, air: 'aurora', dark: true },
  { ground: '#a9d5f2', patch: '#d3eafa', props: { cloud: 5, goldStar: 1.5 }, air: 'cloud' },
];
