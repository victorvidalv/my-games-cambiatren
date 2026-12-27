import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { createHash, webcrypto } from 'node:crypto';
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

/** Instala sw.js en un navegador de mentira. `caches`: lo guardado, por versión; `server`: lo que entrega la red. */
function installer(files, caches, server) {
  const asked = [], hooks = {}, mark = (text) => createHash('sha256').update(text).digest('hex').slice(0, 10);
  const open = async (key) => {
    if (!caches.has(key)) caches.set(key, new Map());
    const box = caches.get(key);
    return { match: async (f) => (box.has(f) ? new Response(box.get(f)) : undefined), put: async (f, answer) => { box.set(f, await answer.text()); } };
  };
  const list = Object.entries(files).map(([f, text]) => `'${f}': '${mark(text)}'`).join(',');
  const code = read('sw.js').replace(/const VERSION = .*;/, "const VERSION = 'nueva';").replace(/const FILES = \{[^}]*\};/, `const FILES = {${list}};`);
  vm.runInNewContext(code, { crypto: webcrypto, AbortController, setTimeout, clearTimeout, Uint8Array, caches: { open, keys: async () => [...caches.keys()] },
    fetch: async (url) => { const f = url.split('?')[0]; asked.push(f); return new Response(server[f] ?? '', { status: f in server ? 200 : 404 }); },
    self: { addEventListener: (name, fn) => { hooks[name] = fn; }, skipWaiting: async () => { asked.push('lista'); } } });
  return { asked, run() { let done; hooks.install({ waitUntil: (p) => { done = p; } }); return done; } };
}
const FILES = { './': 'inicio 2', 'a.js': 'igual', 'tema.mp3': 'música' };

test('una versión nueva baja solo lo que cambió y copia lo demás', async () => {
  const caches = new Map([['cambiatren-vieja', new Map([['./', 'inicio 1'], ['a.js', 'igual'], ['tema.mp3', 'música']])], ['otro-juego', new Map()]]);
  const { asked, run } = installer(FILES, caches, FILES);
  await run();
  assert.deepEqual(asked, ['./', 'lista']);
  assert.deepEqual(Object.fromEntries(caches.get('cambiatren-nueva')), FILES);
});
test('si se corta o llega un archivo de otra versión no se instala, y después sigue donde iba', async () => {
  const caches = new Map();
  const cut = installer(FILES, caches, { './': 'inicio 1', 'a.js': 'igual' });
  await assert.rejects(cut.run());
  assert.ok(!cut.asked.includes('lista'));
  assert.deepEqual([...caches.get('cambiatren-nueva').keys()], ['a.js']);
  const again = installer(FILES, caches, FILES);
  await again.run();
  assert.deepEqual(again.asked.sort(), ['./', 'lista', 'tema.mp3']);
});
