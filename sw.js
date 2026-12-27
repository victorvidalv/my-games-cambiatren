/**
 * Juego sin internet: guarda todos los archivos la primera vez y después abre siempre desde ahí.
 * FILES (cada archivo con la huella de su contenido y su peso en bytes), VERSION y NAME (la que se ve en el inicio) los escribe
 * `npm run version-pwa`; una prueba avisa si quedaron atrasadas. La versión en uso lee esas líneas de la publicada: no cambiarles la forma.
 *
 * Cuando la página pide 'buscar', la versión en uso baja la nueva, solo lo que cambió, y va contando cuánto lleva. Recién con todo
 * guardado se instala, en un instante, y el juego se cambia solo a ella (ver js/app/update.js). Bajar al contestar un mensaje, y no al
 * instalar, es lo que hace Carioca: en Safari una instalación interrumpida queda pegada; un mensaje se repite y sigue donde iba.
 */
const VERSION = 'c8d06005441c';
const NAME = '2.10';
const FILES = {
  './': ['f714bf99af', 1359],
  'manifest.webmanifest': ['9e626a959f', 691],
  'css/awards.css': ['541a568105', 6606],
  'css/base.css': ['48fb3a1759', 6667],
  'css/game.css': ['11469d7e81', 9440],
  'css/install.css': ['325342c3c4', 2330],
  'css/landscapes.css': ['4cee0274d5', 7688],
  'css/menu.css': ['852b6ee7be', 10976],
  'css/phone.css': ['2df13e941d', 2463],
  'css/weather.css': ['75020f7b35', 16318],
  'css/yard.css': ['a3fd8a1ad8', 8152],
  'iconos/icono-180.png': ['c5d7cf0789', 6070],
  'iconos/icono-192.png': ['5b72042e69', 7332],
  'iconos/icono-512.png': ['35b0f928fe', 19393],
  'iconos/icono-mascara-512.png': ['556c456b6b', 16101],
  'js/app/app.js': ['1cc54fa899', 10167],
  'js/app/install.js': ['cecb38a7f4', 3125],
  'js/app/play.js': ['a9dbaa54da', 12037],
  'js/app/storage.js': ['06d55c7771', 6717],
  'js/app/update.js': ['1a9ed0e069', 5486],
  'js/audio/fx.js': ['84941178b1', 4846],
  'js/audio/index.js': ['c79c61e749', 4925],
  'js/audio/mechanics.js': ['ab5a32ea65', 8342],
  'js/audio/music.js': ['a2d67d1a7b', 6743],
  'js/audio/music/0.mp3': ['753c0f43af', 746324],
  'js/audio/music/1.mp3': ['c31913b78f', 722924],
  'js/audio/music/10.mp3': ['b9d8bc016b', 711764],
  'js/audio/music/11.mp3': ['ea624f5fd5', 652004],
  'js/audio/music/12.mp3': ['0d677b38a7', 722924],
  'js/audio/music/13.mp3': ['c15769db02', 680444],
  'js/audio/music/14.mp3': ['1df0dfaa6a', 634364],
  'js/audio/music/2.mp3': ['c1b97d9f40', 734444],
  'js/audio/music/3.mp3': ['8a51645942', 690524],
  'js/audio/music/4.mp3': ['8b584e6031', 771524],
  'js/audio/music/5.mp3': ['b67b1b9920', 784844],
  'js/audio/music/6.mp3': ['03404d58ac', 722924],
  'js/audio/music/7.mp3': ['951273cc5c', 734444],
  'js/audio/music/8.mp3': ['1c2afc822c', 670724],
  'js/audio/music/9.mp3': ['088fc3d5e1', 700964],
  'js/audio/rails.js': ['c0ef82d16f', 3178],
  'js/audio/samples/ash.mp3': ['36749920ea', 116684],
  'js/audio/samples/aurora.mp3': ['d048b140a2', 104876],
  'js/audio/samples/autumn.mp3': ['9ec149a107', 104876],
  'js/audio/samples/bell.mp3': ['a08a3b2b35', 31004],
  'js/audio/samples/blizzard.mp3': ['a4d4a5f3da', 116684],
  'js/audio/samples/brook.mp3': ['51e4fef371', 116684],
  'js/audio/samples/canyon.mp3': ['c94dd9f004', 104876],
  'js/audio/samples/clear.mp3': ['e4e10d97f4', 116684],
  'js/audio/samples/clouds.mp3': ['4851ac276f', 116684],
  'js/audio/samples/cow.mp3': ['9f00c888cc', 31004],
  'js/audio/samples/engine.mp3': ['c9439e33f7', 50804],
  'js/audio/samples/field.mp3': ['bfdbd26cb0', 104876],
  'js/audio/samples/flurries.mp3': ['f92323eb42', 116684],
  'js/audio/samples/fog.mp3': ['784e5ec320', 116684],
  'js/audio/samples/forest.mp3': ['94469773d6', 104876],
  'js/audio/samples/gull.mp3': ['0451eaa122', 104876],
  'js/audio/samples/hail.mp3': ['55631ca5e5', 116684],
  'js/audio/samples/harbor.mp3': ['a53eccf4bd', 116684],
  'js/audio/samples/horse.mp3': ['23e7e4c26a', 31004],
  'js/audio/samples/ice.mp3': ['938ea93f62', 104876],
  'js/audio/samples/lake.mp3': ['1cd180cf80', 104876],
  'js/audio/samples/lava.mp3': ['d201a2052a', 104876],
  'js/audio/samples/meadow.mp3': ['35c5464ebc', 190844],
  'js/audio/samples/meteors.mp3': ['b3d0ea2943', 116684],
  'js/audio/samples/mist.mp3': ['4f61092b31', 116684],
  'js/audio/samples/night.mp3': ['b95a464a8c', 104876],
  'js/audio/samples/northern.mp3': ['27b0ac2cf6', 116684],
  'js/audio/samples/owl.mp3': ['ef9f0ea0e4', 116684],
  'js/audio/samples/petals.mp3': ['fba7b8e7c9', 116684],
  'js/audio/samples/pines.mp3': ['718e226924', 116684],
  'js/audio/samples/rain.mp3': ['6620713b61', 190844],
  'js/audio/samples/rainbow.mp3': ['5f390d7d92', 116684],
  'js/audio/samples/sand.mp3': ['66fe73583a', 104876],
  'js/audio/samples/sandstorm.mp3': ['fa51d35c23', 116684],
  'js/audio/samples/sea.mp3': ['1fda12dd8e', 190844],
  'js/audio/samples/sheep.mp3': ['05296b004c', 25964],
  'js/audio/samples/sky.mp3': ['3ea2de6c8d', 104876],
  'js/audio/samples/snow.mp3': ['c59d01b289', 104876],
  'js/audio/samples/station.mp3': ['ad2d56ee6d', 48716],
  'js/audio/samples/storm.mp3': ['6a4ce6f3c4', 104876],
  'js/audio/samples/sun.mp3': ['7e7f912431', 116684],
  'js/audio/samples/village.mp3': ['c067821eaa', 104876],
  'js/audio/samples/vine.mp3': ['a37c90a7f1', 104876],
  'js/audio/samples/wind.mp3': ['ec6dee18e3', 116684],
  'js/audio/scenery.js': ['7b5d06cfbf', 6736],
  'js/audio/synth.js': ['20981d3a84', 5985],
  'js/audio/themes.js': ['e33b0a75c3', 10649],
  'js/audio/train.js': ['6d2bfeceab', 5209],
  'js/engine/awards.js': ['5a291223f1', 7413],
  'js/engine/boards-dificil.js': ['025510f780', 16852],
  'js/engine/boards-experto.js': ['a76e1db021', 17957],
  'js/engine/colors.js': ['e0e35bdb3e', 3049],
  'js/engine/daily.js': ['14a6f30c57', 1760],
  'js/engine/fair.js': ['5f29dabbb5', 4281],
  'js/engine/game.js': ['565f90c091', 18794],
  'js/engine/levels.js': ['8c474f8a82', 13010],
  'js/engine/rng.js': ['baebc30dad', 553],
  'js/engine/rules.js': ['5f8df71270', 473],
  'js/engine/streak.js': ['7ffec43174', 420],
  'js/engine/track.js': ['5c30bbd085', 4721],
  'js/engine/versions.js': ['e47e8612b4', 11659],
  'js/main.js': ['8f0a1b1e96', 893],
  'js/ui/alive.js': ['a584eee6bc', 5991],
  'js/ui/animals.js': ['53b45f34a4', 6607],
  'js/ui/awards.js': ['5b32f21134', 4733],
  'js/ui/board-geometry.js': ['84647ce8b1', 2144],
  'js/ui/board.js': ['6cf39b860f', 29585],
  'js/ui/buildings.js': ['8664db3a5e', 6689],
  'js/ui/daily.js': ['29601051f3', 3580],
  'js/ui/dialogs.js': ['df3bbfe87d', 1472],
  'js/ui/dom.js': ['89c79255d7', 1148],
  'js/ui/hearts.js': ['aa3704d0c8', 2632],
  'js/ui/hud.js': ['6f33297fe3', 2209],
  'js/ui/icons.js': ['205c153d7f', 2307],
  'js/ui/install.js': ['98c7f44dfa', 4264],
  'js/ui/landscapes.js': ['64897bb3bb', 18323],
  'js/ui/lesson.js': ['108d1b965f', 8607],
  'js/ui/light.js': ['2105e161d4', 4517],
  'js/ui/menu.js': ['18324e7397', 5011],
  'js/ui/paint.js': ['bf972f0155', 1490],
  'js/ui/props.js': ['86c3b892fd', 12213],
  'js/ui/ready.js': ['e5f358745f', 6647],
  'js/ui/rescue.js': ['622947ff21', 7128],
  'js/ui/scene.js': ['936f268dc9', 4763],
  'js/ui/scenery.js': ['42da3c444a', 3728],
  'js/ui/sound-buttons.js': ['52b65b9105', 1829],
  'js/ui/sprites.js': ['d4e98f55b5', 1740],
  'js/ui/terrain.js': ['66b92d96d8', 6440],
  'js/ui/track-paint.js': ['56b6e63e1d', 4135],
  'js/ui/train-view.js': ['3f55938d78', 12361],
  'js/ui/tunnels.js': ['b5b5346a16', 9486],
  'js/ui/turn.js': ['e1fdb29fee', 2990],
  'js/ui/version.js': ['d14e96880a', 2638],
  'js/ui/weather.js': ['1059c90911', 2880],
  'js/ui/yard.js': ['14ac508111', 10282],
  'js/version.js': ['567bf067ca', 97],
};

const PREFIX = 'cambiatren-', CACHE = PREFIX + VERSION, BORN = Date.now();
const AT_ONCE = 8, PATIENCE = 20e3; // descargas a la vez, y cuánto se espera sin que llegue nada antes de dar una por perdida
const DONE = 'completa';            // marca que se pone en lo guardado de una versión cuando no le falta nada

const stamp = async (data) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', data)).slice(0, 5)].map((b) => b.toString(16).padStart(2, '0')).join('');
const isRight = async (answer, mark) => await stamp(await answer.clone().arrayBuffer()) === mark;
const send = async (message) => { for (const page of await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })) page.postMessage(message); };

/** Baja un archivo. `got`: se le avisa cada pedazo que llega, en bytes. */
async function download(f, mark, got) {
  const stop = new AbortController();
  let timer;
  const wait = () => { clearTimeout(timer); timer = setTimeout(() => stop.abort(), PATIENCE); };
  try {
    wait();
    // La huella va en la dirección para que ningún servidor intermedio entregue el archivo de antes. Si igual llega otro, no se guarda.
    const answer = await fetch(`${f}?v=${mark}`, { cache: 'reload', signal: stop.signal });
    if (!answer.ok) throw new Error(`${f}: ${answer.status}`);
    const parts = [], reader = answer.clone().body.getReader();
    for (let { done, value } = await reader.read(); !done; { done, value } = await reader.read()) { wait(); parts.push(value); got(value.length); }
    if (await stamp(await new Blob(parts).arrayBuffer()) !== mark) throw new Error(`${f}: no es de esta versión`);
    return answer;
  } finally { clearTimeout(timer); }
}
/**
 * Deja completa la copia de una versión: esta o la que viene. Lo que no cambió se copia de lo ya guardado; solo se baja lo distinto.
 * `tell`: se le avisa cuánto va de lo que hay que bajar, en bytes.
 */
async function fill(version, files, tell = () => {}) {
  const key = PREFIX + version, cache = await caches.open(key), keys = (await caches.keys()).filter((k) => k.startsWith(PREFIX) && k !== key);
  const others = await Promise.all(keys.map((k) => caches.open(k))), missing = [], going = { done: 0, total: 0 };
  let failure = null, full = false;
  const save = (f, answer) => cache.put(f, answer).catch((error) => { full = true; throw error; });
  const all = (list, work) => Promise.all(Array.from({ length: AT_ONCE }, async () => {
    while (list.length && !full) await work(list.shift()).catch((error) => { failure = error; });
  }));
  await all(Object.entries(files), async ([f, [mark, size]]) => {
    // Si una descarga anterior se cortó, lo que alcanzó a llegar ya está aquí: se guarda comprobado.
    const own = await cache.match(f);
    for (const other of others) {
      const kept = await other.match(f);
      if (kept && await isRight(kept, mark)) { if (!own) await save(f, kept); return; }
    }
    going.total += size;
    if (own) going.done += size; else missing.push([f, mark]);
  });
  tell(going);
  await all(missing, async ([f, mark]) => {
    let came = 0;
    try { await save(f, await download(f, mark, (bytes) => { came += bytes; going.done += bytes; tell(going); })); } catch (error) { going.done -= came; throw error; }
  });
  // Si falla un solo archivo no se instala nada: nunca queda una versión a medias. Lo bajado queda para el próximo intento.
  if (!failure) await save(DONE, new Response('')).catch((error) => { failure = error; });
  if (failure) throw Object.assign(failure, { full });
}

/** Lee la versión publicada: su huella, su nombre y sus archivos. */
function published(code) {
  const text = (name) => code.match(new RegExp(`^const ${name} = '([^']+)';`, 'm'))?.[1];
  return { version: text('VERSION'), name: text('NAME'), files: Object.fromEntries([...code.matchAll(/^ {2}'([^']+)': \['(\w+)', (\d+)\],$/gm)].map(([, f, mark, size]) => [f, [mark, Number(size)]])) };
}
let looking = null, last = null; // la búsqueda en curso y lo último que se contó de ella
async function look() {
  try {
    const answer = await fetch('sw.js', { cache: 'no-store' });
    if (!answer.ok) throw new Error(`sw.js: ${answer.status}`);
    const { version, name, files } = published(await answer.text());
    if (!version || !files['./'] || version === VERSION) return await send({ busca: 'nada' });
    let told = 0;
    await fill(version, files, ({ done, total }) => {
      last = { baja: { name, done, total } };
      if (Date.now() - told > 150 || done === total) { told = Date.now(); send(last); }
    });
    await send({ busca: 'lista', name });
  } catch (error) { await send({ busca: error.full ? 'espacio' : 'red' }); }
}
self.addEventListener('message', (e) => {
  if (e.data !== 'buscar') return;
  if (looking && last) send(last);
  looking ??= look().finally(() => { looking = last = null; });
  e.waitUntil(looking);
});

/** ¿Hay otra versión en uso que sepa bajar esta? Las que saben dejan su marca; hasta la 2.9 no sabían y hay que bajarla aquí mismo. */
async function willBring() {
  if (!self.registration.active) return false;
  for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE && await (await caches.open(key)).match(DONE)) return true;
  return false;
}
self.addEventListener('install', (e) => e.waitUntil((async () => {
  // El navegador a veces intenta instalar por su cuenta antes de que esté bajada: se rechaza, y se instala cuando esté lista.
  if (!await (await caches.open(CACHE)).match(DONE)) {
    if (await willBring()) throw new Error('Todavía no está bajada');
    await fill(VERSION, FILES);
  }
  await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  // En la misma dirección puede haber otros juegos: solo se borran las versiones viejas de este.
  let old = false;
  for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) { old = true; await caches.delete(key); }
  await self.clients.claim();
  // Hasta la 1.4 el juego no sabía cambiarse solo. A esas páginas se las recarga desde aquí, solo si recién se abrieron:
  // más tarde podría cortar una partida, y entonces cambian la próxima vez que se abran.
  if (!old) return;
  for (const client of await self.clients.matchAll({ type: 'window' })) {
    const answers = await new Promise((done) => {
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = () => done(true);
      client.postMessage('nueva', [port2]);
      setTimeout(done, 1200, false);
    });
    // Sin `await`: la recarga espera a que termine esta activación, y se quedarían esperando la una a la otra.
    if (!answers && client.visibilityState === 'visible' && Date.now() - BORN < 12000) client.navigate(client.url).catch(() => { /* cambia al abrirla de nuevo */ });
  }
})()));
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(request.mode === 'navigate' ? './' : request, { ignoreSearch: true })) ?? fetch(request);
  })());
});
