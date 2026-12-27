/** En Safari (iPad), una máscara o un filtro sobre algo que se mueve redibuja la pantalla entera en cada cuadro: el mar bajaba a 40 por segundo. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { blobs } from '../js/ui/terrain.js';
import { createRng } from '../js/engine/rng.js';

test('lo que se mueve en el tablero no usa máscaras ni filtros', () => {
  for (const file of ['alive', 'animals', 'board', 'light', 'sprites', 'train-view', 'yard']) assert.doesNotMatch(readFileSync(new URL(`../js/ui/${file}.js`, import.meta.url), 'utf8'), /s\('(mask|filter)'|mask:|filter:/, file);
});
test('las locomotoras del tablero se pintan como imágenes y no pieza por pieza', () => {
  const view = readFileSync(new URL('../js/ui/train-view.js', import.meta.url), 'utf8');
  assert.match(view, /drawing = quick\(color, design\)/);
  assert.match(readFileSync(new URL('../js/main.js', import.meta.url), 'utf8'), /bakeTrains\(\)/);
});
test('el semáforo no frena el paisaje, y su anillo no comparte capa con las estaciones', () => {
  const board = readFileSync(new URL('../js/ui/board.js', import.meta.url), 'utf8');
  assert.doesNotMatch(board, /updatePlaybackRate|playbackRate/);
  assert.match(board, /still\('spark-layer', signal/); assert.doesNotMatch(board.match(/still\('front-layer'.*/)[0], /mouth\.front, signal/);
});
test('la espuma se recorta sola donde empieza el agua vecina', () => {
  const [b] = blobs(createRng(5), [[4, 4]], 10, 7), count = (free) => (b.shore(0.86, free).match(/[ML]/g) ?? []).length;
  assert.equal(count(() => true), 97);
  assert.equal(count(() => false), 0);
  const half = b.shore(0.86, (x) => x > b.x);
  assert.ok(half.match(/[ML]-?[\d.]+/g).every((p) => Number(p.slice(1)) >= b.x - 0.01));
});
