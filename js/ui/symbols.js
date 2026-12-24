/** Cada color lleva su símbolo, para no depender solo del color. Dibujados en una caja de -1 a 1. */
import { s } from './dom.js';
export const PAINT = {
  rojo:     { fill: '#d8232a', dark: '#9e1219', mark: '#fff', path: 'M0-.85a.85.85 0 1 0 .001 0z' },
  azul:     { fill: '#1a4fd0', dark: '#0f3391', mark: '#fff', path: 'M-.72-.72h1.44v1.44h-1.44z' },
  amarillo: { fill: '#ffd21f', dark: '#cf9d00', mark: '#3b2d00', path: 'M0-1 .29-.36.98-.29.47.17.61.85 0 .5-.61.85-.47.17-.98-.29-.29-.36z' },
  verde:    { fill: '#1f9d4d', dark: '#0f6b31', mark: '#fff', path: 'M0-.88.95.76h-1.9z' },
  morado:   { fill: '#8b32c4', dark: '#5f1b8c', mark: '#fff', path: 'M0-1 .78 0 0 1-.78 0z' },
  naranja:  { fill: '#ff8412', dark: '#c45c00', mark: '#3d1a00', path: 'M-.3-.9h.6v.6h.6v.6h-.6v.6h-.6v-.6h-.6v-.6h.6z' },
  celeste:  { fill: '#5fd8f2', dark: '#2299b8', mark: '#073546', path: 'M.35-.9A.95.95 0 1 0 .85.5.8.8 0 0 1 .35-.9z' },
  rosado:   { fill: '#ffa3d1', dark: '#d4649f', mark: '#4a0c29', path: 'M0 .88C-1.5-.2-.85-1.05-.35-.85-.12-.76 0-.5 0-.42 0-.5.12-.76.35-.85.85-1.05 1.5-.2 0 .88z' },
  negro:    { fill: '#1c2126', dark: '#000000', mark: '#fff', path: 'M.25-1-.65.15H-.05L-.25 1 .65-.2H.05z' },
  cafe:     { fill: '#7a4a26', dark: '#4f2c12', mark: '#fff', path: 'M-.75-.85h1.5L.15 0l.6.85h-1.5L-.15 0z' },
};
export const symbol = (color, size) => s('path', { d: PAINT[color].path, fill: PAINT[color].mark, transform: `scale(${size})` });
