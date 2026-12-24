import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { stamp } from '../herramientas/version.js';
import { canSwap } from '../js/app/update.js';
import { VERSION } from '../js/version.js';

const root = new URL('../', import.meta.url), read = (f) => readFileSync(new URL(f, root), 'utf8');

test('la copia para jugar sin internet está al día', () => {
  assert.equal(read('sw.js'), stamp(), 'falta correr: npm run version-pwa');
});
test('el manifiesto y la página apuntan a íconos que existen, con su tamaño real', () => {
  const { icons, start_url: start, scope } = JSON.parse(read('manifest.webmanifest'));
  assert.deepEqual([start, scope], ['./', './']);
  for (const { src, sizes } of icons) {
    const png = readFileSync(new URL(src, root));
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, sizes, src);
  }
  for (const [, file] of read('index.html').matchAll(/(?:href|src)="([^"]+)"/g)) assert.ok(existsSync(new URL(file, root)), file);
});
test('la versión del inicio es la misma de package.json', () => {
  assert.equal(`${VERSION}.0`, JSON.parse(read('package.json')).version);
});
test('la versión nueva entra sola en el menú y nunca corta una partida', () => {
  assert.equal(canSwap('now', false), true);
  assert.equal(canSwap('away', false), false);
  assert.equal(canSwap('away', true), true);
  assert.equal(canSwap('never', true) || canSwap('never', false), false);
});
