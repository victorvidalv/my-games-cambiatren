/**
 * Juego sin internet: guarda todos los archivos la primera vez y después abre siempre desde ahí.
 * FILES (cada archivo con la huella de su contenido) y VERSION los escribe `npm run version-pwa`; una prueba avisa si quedaron atrasadas.
 * Cuando hay una versión nueva se baja por detrás solo lo que cambió, y el juego se cambia solo a ella (ver js/app/update.js).
 */
const VERSION = 'd273833b1e1b';
const FILES = {
  './': '1a15a6dc2c',
  'manifest.webmanifest': 'd241c7714a',
  'css/awards.css': '541a568105',
  'css/base.css': '48fb3a1759',
  'css/game.css': '11469d7e81',
  'css/install.css': '325342c3c4',
  'css/landscapes.css': '4cee0274d5',
  'css/menu.css': '278a06669f',
  'css/phone.css': '7bd3116ac6',
  'css/weather.css': '75020f7b35',
  'css/yard.css': 'a3fd8a1ad8',
  'iconos/tren-frente-180.png': '350fff1f9c',
  'iconos/tren-frente-192.png': '795d916513',
  'iconos/tren-frente-512.png': '4a3d04db10',
  'iconos/tren-frente-mascara-512.png': '3a6e71bc7c',
  'js/app/app.js': '973a56169e',
  'js/app/install.js': 'cecb38a7f4',
  'js/app/play.js': 'a9dbaa54da',
  'js/app/storage.js': '3c5a38e1e4',
  'js/app/update.js': '48f6590e76',
  'js/audio/fx.js': '84941178b1',
  'js/audio/index.js': 'c79c61e749',
  'js/audio/mechanics.js': 'ab5a32ea65',
  'js/audio/music.js': 'a2d67d1a7b',
  'js/audio/music/0.mp3': '753c0f43af',
  'js/audio/music/1.mp3': 'c31913b78f',
  'js/audio/music/10.mp3': 'b9d8bc016b',
  'js/audio/music/11.mp3': 'ea624f5fd5',
  'js/audio/music/12.mp3': '0d677b38a7',
  'js/audio/music/13.mp3': 'c15769db02',
  'js/audio/music/14.mp3': '1df0dfaa6a',
  'js/audio/music/2.mp3': 'c1b97d9f40',
  'js/audio/music/3.mp3': '8a51645942',
  'js/audio/music/4.mp3': '8b584e6031',
  'js/audio/music/5.mp3': 'b67b1b9920',
  'js/audio/music/6.mp3': '03404d58ac',
  'js/audio/music/7.mp3': '951273cc5c',
  'js/audio/music/8.mp3': '1c2afc822c',
  'js/audio/music/9.mp3': '088fc3d5e1',
  'js/audio/rails.js': 'c0ef82d16f',
  'js/audio/samples/ash.mp3': '36749920ea',
  'js/audio/samples/aurora.mp3': 'd048b140a2',
  'js/audio/samples/autumn.mp3': '9ec149a107',
  'js/audio/samples/bell.mp3': 'a08a3b2b35',
  'js/audio/samples/blizzard.mp3': 'a4d4a5f3da',
  'js/audio/samples/brook.mp3': '51e4fef371',
  'js/audio/samples/canyon.mp3': 'c94dd9f004',
  'js/audio/samples/clear.mp3': 'e4e10d97f4',
  'js/audio/samples/clouds.mp3': '4851ac276f',
  'js/audio/samples/cow.mp3': '9f00c888cc',
  'js/audio/samples/engine.mp3': 'c9439e33f7',
  'js/audio/samples/field.mp3': 'bfdbd26cb0',
  'js/audio/samples/flurries.mp3': 'f92323eb42',
  'js/audio/samples/fog.mp3': '784e5ec320',
  'js/audio/samples/forest.mp3': '94469773d6',
  'js/audio/samples/gull.mp3': '0451eaa122',
  'js/audio/samples/hail.mp3': '55631ca5e5',
  'js/audio/samples/harbor.mp3': 'a53eccf4bd',
  'js/audio/samples/horse.mp3': '23e7e4c26a',
  'js/audio/samples/ice.mp3': '938ea93f62',
  'js/audio/samples/lake.mp3': '1cd180cf80',
  'js/audio/samples/lava.mp3': 'd201a2052a',
  'js/audio/samples/meadow.mp3': '35c5464ebc',
  'js/audio/samples/meteors.mp3': 'b3d0ea2943',
  'js/audio/samples/mist.mp3': '4f61092b31',
  'js/audio/samples/night.mp3': 'b95a464a8c',
  'js/audio/samples/northern.mp3': '27b0ac2cf6',
  'js/audio/samples/owl.mp3': 'ef9f0ea0e4',
  'js/audio/samples/petals.mp3': 'fba7b8e7c9',
  'js/audio/samples/pines.mp3': '718e226924',
  'js/audio/samples/rain.mp3': '6620713b61',
  'js/audio/samples/rainbow.mp3': '5f390d7d92',
  'js/audio/samples/sand.mp3': '66fe73583a',
  'js/audio/samples/sandstorm.mp3': 'fa51d35c23',
  'js/audio/samples/sea.mp3': '1fda12dd8e',
  'js/audio/samples/sheep.mp3': '05296b004c',
  'js/audio/samples/sky.mp3': '3ea2de6c8d',
  'js/audio/samples/snow.mp3': 'c59d01b289',
  'js/audio/samples/station.mp3': 'ad2d56ee6d',
  'js/audio/samples/storm.mp3': '6a4ce6f3c4',
  'js/audio/samples/sun.mp3': '7e7f912431',
  'js/audio/samples/village.mp3': 'c067821eaa',
  'js/audio/samples/vine.mp3': 'a37c90a7f1',
  'js/audio/samples/wind.mp3': 'ec6dee18e3',
  'js/audio/scenery.js': '7b5d06cfbf',
  'js/audio/synth.js': '20981d3a84',
  'js/audio/themes.js': 'e33b0a75c3',
  'js/audio/train.js': '6d2bfeceab',
  'js/engine/awards.js': '5a291223f1',
  'js/engine/boards-dificil.js': '025510f780',
  'js/engine/boards-experto.js': 'a76e1db021',
  'js/engine/colors.js': 'e0e35bdb3e',
  'js/engine/daily.js': '14a6f30c57',
  'js/engine/fair.js': '5f29dabbb5',
  'js/engine/game.js': '565f90c091',
  'js/engine/levels.js': '8c474f8a82',
  'js/engine/rng.js': 'baebc30dad',
  'js/engine/rules.js': '5f8df71270',
  'js/engine/streak.js': '7ffec43174',
  'js/engine/track.js': '5c30bbd085',
  'js/engine/versions.js': 'e47e8612b4',
  'js/main.js': '8f0a1b1e96',
  'js/ui/alive.js': 'a584eee6bc',
  'js/ui/animals.js': '53b45f34a4',
  'js/ui/awards.js': '5b32f21134',
  'js/ui/board-geometry.js': '84647ce8b1',
  'js/ui/board.js': '6cf39b860f',
  'js/ui/buildings.js': '8664db3a5e',
  'js/ui/daily.js': '29601051f3',
  'js/ui/dialogs.js': 'df3bbfe87d',
  'js/ui/dom.js': '89c79255d7',
  'js/ui/hearts.js': 'aa3704d0c8',
  'js/ui/hud.js': '6f33297fe3',
  'js/ui/icons.js': '205c153d7f',
  'js/ui/install.js': '98c7f44dfa',
  'js/ui/landscapes.js': '64897bb3bb',
  'js/ui/lesson.js': '108d1b965f',
  'js/ui/light.js': '2105e161d4',
  'js/ui/menu.js': '023dcf77ec',
  'js/ui/paint.js': 'bf972f0155',
  'js/ui/props.js': '86c3b892fd',
  'js/ui/ready.js': 'e5f358745f',
  'js/ui/rescue.js': '622947ff21',
  'js/ui/scene.js': '936f268dc9',
  'js/ui/scenery.js': '42da3c444a',
  'js/ui/sound-buttons.js': '52b65b9105',
  'js/ui/sprites.js': 'd4e98f55b5',
  'js/ui/terrain.js': '66b92d96d8',
  'js/ui/track-paint.js': '56b6e63e1d',
  'js/ui/train-view.js': '3f55938d78',
  'js/ui/tunnels.js': 'b5b5346a16',
  'js/ui/turn.js': 'e1fdb29fee',
  'js/ui/weather.js': '1059c90911',
  'js/ui/yard.js': '14ac508111',
  'js/version.js': '99eebe9909',
};

const PREFIX = 'cambiatren-', CACHE = PREFIX + VERSION, BORN = Date.now();
const AT_ONCE = 8, PATIENCE = 45e3; // descargas a la vez, y cuánto se espera cada una antes de darla por perdida

const stamp = async (data) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', data)).slice(0, 5)].map((b) => b.toString(16).padStart(2, '0')).join('');
const isRight = async (answer, mark) => await stamp(await answer.clone().arrayBuffer()) === mark;

async function download(f, mark) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), PATIENCE);
  try {
    // La huella va en la dirección para que ningún servidor intermedio entregue el archivo de antes. Si igual llega otro, no se guarda.
    const answer = await fetch(`${f}?v=${mark}`, { cache: 'reload', signal: stop.signal });
    if (!answer.ok) throw new Error(`${f}: ${answer.status}`);
    if (!await isRight(answer, mark)) throw new Error(`${f}: no es de esta versión`);
    return answer;
  } finally { clearTimeout(timer); }
}
/** Deja completa la copia de esta versión. Lo que no cambió se copia de lo ya guardado; solo se baja lo distinto. */
async function fill() {
  const cache = await caches.open(CACHE), keys = (await caches.keys()).filter((key) => key.startsWith(PREFIX) && key !== CACHE);
  const others = await Promise.all(keys.map((key) => caches.open(key))), queue = Object.entries(FILES);
  let failure = null;
  const one = async ([f, mark]) => {
    // Si una descarga anterior se cortó, lo que alcanzó a llegar ya está aquí.
    const own = await cache.match(f);
    if (own && await isRight(own, mark)) return;
    for (const other of others) {
      const kept = await other.match(f);
      if (kept && await isRight(kept, mark)) return cache.put(f, kept);
    }
    await cache.put(f, await download(f, mark));
  };
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    while (queue.length) await one(queue.shift()).catch((error) => { failure = error; });
  }));
  // Si falla un solo archivo no se instala nada: nunca queda una versión a medias. Lo bajado queda para el próximo intento.
  if (failure) throw failure;
}
self.addEventListener('install', (e) => e.waitUntil((async () => {
  await fill();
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
