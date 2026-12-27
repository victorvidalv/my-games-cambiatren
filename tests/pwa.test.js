import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { createHash, webcrypto } from 'node:crypto';
import { stamp } from '../herramientas/version.js';
import { canSwap, progress } from '../js/app/update.js';
import { versionText } from '../js/ui/version.js';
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

const mark = (text) => createHash('sha256').update(text).digest('hex').slice(0, 10), size = (text) => Buffer.byteLength(text);
const publish = (files, version, name) => read('sw.js').replace(/const VERSION = .*;/, `const VERSION = '${version}';`).replace(/const NAME = .*;/, `const NAME = '${name}';`)
  .replace(/const FILES = \{[^}]*\};/, `const FILES = {\n${Object.entries(files).map(([f, text]) => `  '${f}': ['${mark(text)}', ${size(text)}],`).join('\n')}\n};`);
/** Pone a andar sw.js en un navegador de mentira. `caches`: lo guardado, por versión; `server`: lo que entrega la red; `active`: si ya había una versión en uso. */
function worker(files, caches, server, { version = 'nueva', active = false } = {}) {
  const asked = [], told = [], hooks = {};
  const open = async (key) => {
    if (!caches.has(key)) caches.set(key, new Map());
    const box = caches.get(key);
    return { match: async (f) => (box.has(f) ? new Response(box.get(f)) : undefined), put: async (f, answer) => { box.set(f, await answer.text()); } };
  };
  vm.runInNewContext(publish(files, version, version), { crypto: webcrypto, AbortController, Blob, Response, setTimeout, clearTimeout, Uint8Array, caches: { open, keys: async () => [...caches.keys()] },
    fetch: async (url) => { const f = url.split('?')[0]; asked.push(f); return new Response(server[f] ?? '', { status: f in server ? 200 : 404 }); },
    self: { addEventListener: (name, fn) => { hooks[name] = fn; }, skipWaiting: async () => { asked.push('lista'); }, registration: { active }, clients: { matchAll: async () => [{ postMessage: (m) => told.push(structuredClone(m)) }] } } });
  const fire = (name, data) => { let done; hooks[name]({ data, waitUntil: (p) => { done = p; } }); return done; };
  return { asked, told, run: () => fire('install'), look: () => fire('message', 'buscar') };
}
const FILES = { './': 'inicio 2', 'a.js': 'igual', 'tema.mp3': 'música' };
const OLD = () => new Map([['cambiatren-vieja', new Map([['./', 'inicio 1'], ['a.js', 'igual'], ['tema.mp3', 'música']])], ['otro-juego', new Map()]]);
/** Lo guardado por una versión que ya sabe bajar la siguiente. */
const KNOWS = () => { const caches = OLD(); caches.get('cambiatren-vieja').set('completa', ''); return caches; };
const saved = (caches) => Object.fromEntries([...caches.get('cambiatren-nueva')].filter(([f]) => f !== 'completa'));

test('desde una versión que no sabía contar la descarga, se baja al instalar solo lo que cambió', async () => {
  const caches = OLD(), { asked, run } = worker(FILES, caches, FILES, { active: true });
  await run();
  assert.deepEqual(asked, ['./', 'lista']);
  assert.deepEqual(saved(caches), FILES);
});
test('si se corta o llega un archivo de otra versión no se instala, y después sigue donde iba', async () => {
  const caches = new Map();
  const cut = worker(FILES, caches, { './': 'inicio 1', 'a.js': 'igual' });
  await assert.rejects(cut.run());
  assert.ok(!cut.asked.includes('lista'));
  assert.deepEqual([...caches.get('cambiatren-nueva').keys()], ['a.js']);
  const again = worker(FILES, caches, FILES);
  await again.run();
  assert.deepEqual(again.asked.sort(), ['./', 'lista', 'tema.mp3']);
});
test('la versión en uso baja la nueva contando los bytes reales, y recién entonces se instala', async () => {
  const caches = KNOWS(), next = { ...FILES, 'nuevo.js': 'x'.repeat(5000) }, total = size(next['./']) + 5000;
  const early = worker(next, caches, next, { active: true });
  await assert.rejects(early.run(), /Todavía no está bajada/);
  assert.deepEqual(early.asked, []);
  const old = worker({ './': 'inicio 1' }, caches, { ...next, 'sw.js': publish(next, 'nueva', '9.1') }, { version: 'vieja', active: true });
  await old.look();
  assert.deepEqual(old.asked.sort(), ['./', 'nuevo.js', 'sw.js']);
  const steps = old.told.filter((m) => m.baja).map((m) => m.baja);
  assert.deepEqual(steps[0], { name: '9.1', done: 0, total });
  assert.deepEqual(steps.at(-1), { name: '9.1', done: total, total });
  assert.deepEqual(old.told.at(-1), { busca: 'lista', name: '9.1' });
  const ready = worker(next, caches, {}, { active: true });
  await ready.run();
  assert.deepEqual(ready.asked, ['lista']);
});
test('una descarga cortada avisa, no toca la versión en uso y después sigue donde iba', async () => {
  const caches = KNOWS(), next = { './': 'inicio 2', 'a.js': 'otro', 'tema.mp3': 'música' }, sw = publish(next, 'nueva', '9.1'), before = new Map(caches.get('cambiatren-vieja'));
  const cut = worker({ './': 'inicio 1' }, caches, { './': next['./'], 'sw.js': sw }, { version: 'vieja', active: true });
  await cut.look();
  assert.deepEqual(cut.told.at(-1), { busca: 'red' });
  assert.deepEqual(caches.get('cambiatren-vieja'), before);
  await assert.rejects(worker(next, caches, next, { active: true }).run());
  const again = worker({ './': 'inicio 1' }, caches, { ...next, 'sw.js': sw }, { version: 'vieja', active: true });
  await again.look();
  assert.deepEqual(again.asked, ['sw.js', 'a.js']);
  assert.equal(again.told[0].baja.done, size(next['./']));
});
test('sin versión nueva o sin internet no se baja nada', async () => {
  const same = worker(FILES, KNOWS(), { 'sw.js': publish(FILES, 'vieja', '9') }, { version: 'vieja', active: true });
  await same.look();
  assert.deepEqual(same.told, [{ busca: 'nada' }]);
  const off = worker(FILES, KNOWS(), {}, { version: 'vieja', active: true });
  await off.look();
  assert.deepEqual(off.told, [{ busca: 'red' }]);
});
test('la barra avanza, no retrocede y no queda pegada si se corta', () => {
  const go = (state, done) => progress(state, { step: 'baja', name: '9.1', done, total: 200 });
  let state = go(null, 50);
  assert.equal(versionText(state).percent, 25);
  assert.equal(go(state, 20).done, 50);
  state = progress(state, { step: 'corte', why: 'red' });
  assert.ok(versionText(state).stuck);
  assert.equal(progress(state, { step: 'corte', why: 'red' }), state, 'el aviso no se repite en cada intento');
  assert.equal(go(state, 40), state, 'un reintento que no avanza no vuelve a mostrar la barra');
  assert.equal(go(state, 80).step, 'baja');
  assert.equal(versionText(go(state, 200)).percent, 99, 'el 100 es solo cuando ya se puede abrir');
  assert.equal(versionText(progress(state, { step: 'lista', name: '9.1' })).percent, 100);
  assert.equal(progress(null, { step: 'corte', why: 'red' }), null, 'sin una versión nueva a la vista no hay nada que avisar');
  assert.equal(versionText(null), null);
});
