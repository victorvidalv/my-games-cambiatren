/**
 * Hace los iconos de la app a partir de herramientas/icono.svg: `npm run iconos nombre` escribe iconos/nombre-180.png, -192, -512 y -mascara-512.
 * Si el dibujo cambia, usa un nombre nuevo y ponlo en manifest.webmanifest e index.html: Chrome solo ofrece el icono nuevo a quien ya
 * instaló el juego si cambia su dirección. Necesita Playwright con Chromium; si está instalado aparte, indica su carpeta en NODE_PATH.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('../', import.meta.url), svg = readFileSync(new URL('herramientas/icono.svg', root), 'utf8'), name = process.argv[2];
if (!/^[a-z0-9-]+$/.test(name ?? '')) throw new Error('falta el nombre: npm run iconos nombre');
/** iPhone y Android recortan solos los cuadrados. `mascara` va más chico: Android solo asegura el círculo del centro, de 80 % del ancho. */
const SIZES = [
  { end: '180', size: 180, corner: 0, scale: 1 }, { end: '192', size: 192, corner: 0.22, scale: 1 },
  { end: '512', size: 512, corner: 0.22, scale: 1 }, { end: 'mascara-512', size: 512, corner: 0, scale: 0.9 },
];
const browser = await chromium.launch();
for (const { end, size, corner, scale } of SIZES) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>body{margin:0}div{width:${size}px;height:${size}px;overflow:hidden;border-radius:${corner * size}px}svg{display:block;width:100%;height:100%;overflow:visible;transform:scale(${scale})}</style><div>${svg}</div>`);
  await page.screenshot({ path: fileURLToPath(new URL(`iconos/${name}-${end}.png`, root)), omitBackground: true });
  await page.close();
}
await browser.close();
