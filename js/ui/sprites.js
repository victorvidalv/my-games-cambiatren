/**
 * Las locomotoras del tablero, convertidas en imágenes al abrir el juego. Un tren tiene decenas de piezas y se vuelve a pintar
 * en cada cuadro: como imagen cuesta lo mismo que un rectángulo, tenga el detalle que tenga. Las ruedas siguen girando aparte.
 * Mientras una imagen no está lista (los primeros instantes) se usa el dibujo de siempre.
 */
import { s } from './dom.js';

/** Caja del dibujo, en centésimas de casilla, y cuántos puntos por centésima: el doble de lo que muestra un iPad grande. */
const BOX = { x: -64, y: -52, width: 128, height: 104 }, DENSITY = 4;
const ready = new Map();

/** `name` identifica la imagen, `nodes` es el dibujo y `needs`, los degradados que usa. */
export async function bake(name, nodes, needs = []) {
  const { x, y, width, height } = BOX, w = width * DENSITY, h = height * DENSITY;
  const svg = s('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: `${x} ${y} ${width} ${height}`, width: w, height: h }, s('defs', {}, needs.map((id) => document.getElementById(id).cloneNode(true))), nodes);
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  canvas.getContext('2d').drawImage(img, 0, 0, w, h);
  const blob = await new Promise((done) => canvas.toBlob(done));
  const url = URL.createObjectURL(blob), check = new Image();
  check.src = url;
  await check.decode(); // recién aquí se puede usar sin que el tren parpadee
  ready.set(name, url);
}
export const baked = (name) => ready.has(name);
export const sprite = (name) => s('image', { href: ready.get(name), ...BOX });
