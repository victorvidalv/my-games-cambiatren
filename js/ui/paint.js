/** Los colores del juego. Cuáles pueden ir juntos en un tablero está en js/engine/colors.js, y tests/colores.test.js mide que se distingan. `light` y `dark` son el mismo color a la luz y a la sombra. */
export const PAINT = {
  rojo: { fill: '#d8232a', dark: '#9e1219', light: '#f0565a' },
  azul: { fill: '#1a4fd0', dark: '#0f3391', light: '#4a7df0' },
  amarillo: { fill: '#ffd21f', dark: '#cf9d00', light: '#ffe975' },
  verde: { fill: '#2fb457', dark: '#1b7f39', light: '#5fd484' },
  naranja: { fill: '#f07f0a', dark: '#a85200', light: '#ffab52' },
  rosa: { fill: '#fd4ba4', dark: '#b31f6b', light: '#ff8cc6' },
  morado: { fill: '#8d1dab', dark: '#5c0c73', light: '#b957d4' },
  turquesa: { fill: '#0cd3d3', dark: '#068b90', light: '#7ff0ee' },
  celeste: { fill: '#4aa9fa', dark: '#1f6fb5', light: '#93cdff' },
  cafe: { fill: '#6f4520', dark: '#472a10', light: '#a3713f' },
  lima: { fill: '#a8d80b', dark: '#6b8c00', light: '#d3f25c' },
  lila: { fill: '#ad80ff', dark: '#6f43c2', light: '#d9c4ff' },
  cerrada: { fill: '#a9b4bc', dark: '#6f7d87', light: '#c8d0d6' }, // no es un color: la estación que espera su turno (ver `turns` en levels.js)
  negro: { fill: '#1c2126', dark: '#000000', light: '#55606a' },
};
/** Cómo se dice cada color de un tren y de una estación. */
const HER = { rojo: 'roja', amarillo: 'amarilla', morado: 'morada' };
export const said = (color) => (color === 'cafe' ? 'café' : color);
export const saidOf = (color) => HER[color] ?? said(color);
