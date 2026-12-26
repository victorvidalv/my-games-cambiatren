/** Los cinco colores del juego, elegidos por ser los que más se distinguen entre sí. `light` y `dark` son el mismo color a la luz y a la sombra. */
export const PAINT = {
  rojo: { fill: '#d8232a', dark: '#9e1219', light: '#f0565a' },
  azul: { fill: '#1a4fd0', dark: '#0f3391', light: '#4a7df0' },
  amarillo: { fill: '#ffd21f', dark: '#cf9d00', light: '#ffe975' },
  verde: { fill: '#2fb457', dark: '#1b7f39', light: '#5fd484' },
  cerrada: { fill: '#a9b4bc', dark: '#6f7d87', light: '#c8d0d6' }, // no es un color: la estación que espera su turno (ver `turns` en levels.js)
  negro: { fill: '#1c2126', dark: '#000000', light: '#55606a' },
};
