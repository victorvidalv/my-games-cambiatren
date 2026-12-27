/**
 * Juego sin internet: guarda todos los archivos la primera vez y después abre siempre desde ahí.
 * La lista y la versión las escribe `npm run version-pwa`; una prueba avisa si quedaron atrasadas.
 * Cuando hay una versión nueva se baja entera por detrás y el juego se cambia solo a ella (ver js/app/update.js).
 */
const VERSION = '8c1c4fe59ef6';
const FILES = [
  './',
  'manifest.webmanifest',
  'css/base.css',
  'css/game.css',
  'css/landscapes.css',
  'css/menu.css',
  'css/weather.css',
  'css/yard.css',
  'iconos/icono-180.png',
  'iconos/icono-192.png',
  'iconos/icono-512.png',
  'iconos/icono-mascara-512.png',
  'js/app/app.js',
  'js/app/play.js',
  'js/app/storage.js',
  'js/app/update.js',
  'js/audio/fx.js',
  'js/audio/index.js',
  'js/audio/mechanics.js',
  'js/audio/music.js',
  'js/audio/music/0.mp3',
  'js/audio/music/1.mp3',
  'js/audio/music/10.mp3',
  'js/audio/music/11.mp3',
  'js/audio/music/12.mp3',
  'js/audio/music/13.mp3',
  'js/audio/music/14.mp3',
  'js/audio/music/2.mp3',
  'js/audio/music/3.mp3',
  'js/audio/music/4.mp3',
  'js/audio/music/5.mp3',
  'js/audio/music/6.mp3',
  'js/audio/music/7.mp3',
  'js/audio/music/8.mp3',
  'js/audio/music/9.mp3',
  'js/audio/rails.js',
  'js/audio/samples/ash.mp3',
  'js/audio/samples/aurora.mp3',
  'js/audio/samples/autumn.mp3',
  'js/audio/samples/bell.mp3',
  'js/audio/samples/blizzard.mp3',
  'js/audio/samples/brook.mp3',
  'js/audio/samples/canyon.mp3',
  'js/audio/samples/clear.mp3',
  'js/audio/samples/clouds.mp3',
  'js/audio/samples/cow.mp3',
  'js/audio/samples/engine.mp3',
  'js/audio/samples/field.mp3',
  'js/audio/samples/flurries.mp3',
  'js/audio/samples/fog.mp3',
  'js/audio/samples/forest.mp3',
  'js/audio/samples/gull.mp3',
  'js/audio/samples/hail.mp3',
  'js/audio/samples/harbor.mp3',
  'js/audio/samples/horse.mp3',
  'js/audio/samples/ice.mp3',
  'js/audio/samples/lake.mp3',
  'js/audio/samples/lava.mp3',
  'js/audio/samples/meadow.mp3',
  'js/audio/samples/meteors.mp3',
  'js/audio/samples/mist.mp3',
  'js/audio/samples/night.mp3',
  'js/audio/samples/northern.mp3',
  'js/audio/samples/owl.mp3',
  'js/audio/samples/petals.mp3',
  'js/audio/samples/pines.mp3',
  'js/audio/samples/rain.mp3',
  'js/audio/samples/rainbow.mp3',
  'js/audio/samples/sand.mp3',
  'js/audio/samples/sandstorm.mp3',
  'js/audio/samples/sea.mp3',
  'js/audio/samples/sheep.mp3',
  'js/audio/samples/sky.mp3',
  'js/audio/samples/snow.mp3',
  'js/audio/samples/station.mp3',
  'js/audio/samples/storm.mp3',
  'js/audio/samples/sun.mp3',
  'js/audio/samples/village.mp3',
  'js/audio/samples/vine.mp3',
  'js/audio/samples/wind.mp3',
  'js/audio/scenery.js',
  'js/audio/synth.js',
  'js/audio/themes.js',
  'js/audio/train.js',
  'js/engine/boards-dificil.js',
  'js/engine/boards-experto.js',
  'js/engine/colors.js',
  'js/engine/fair.js',
  'js/engine/game.js',
  'js/engine/levels.js',
  'js/engine/rng.js',
  'js/engine/rules.js',
  'js/engine/streak.js',
  'js/engine/track.js',
  'js/engine/versions.js',
  'js/main.js',
  'js/ui/alive.js',
  'js/ui/animals.js',
  'js/ui/board-geometry.js',
  'js/ui/board.js',
  'js/ui/buildings.js',
  'js/ui/dialogs.js',
  'js/ui/dom.js',
  'js/ui/hearts.js',
  'js/ui/hud.js',
  'js/ui/icons.js',
  'js/ui/landscapes.js',
  'js/ui/lesson.js',
  'js/ui/light.js',
  'js/ui/menu.js',
  'js/ui/paint.js',
  'js/ui/props.js',
  'js/ui/ready.js',
  'js/ui/rescue.js',
  'js/ui/scene.js',
  'js/ui/scenery.js',
  'js/ui/sound-buttons.js',
  'js/ui/sprites.js',
  'js/ui/terrain.js',
  'js/ui/train-view.js',
  'js/ui/tunnels.js',
  'js/ui/weather.js',
  'js/ui/yard.js',
  'js/version.js',
];

const PREFIX = 'cambiatren-', CACHE = PREFIX + VERSION, BORN = Date.now();
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  // Si falla un solo archivo no se instala nada: nunca queda una versión a medias.
  // La versión va en la dirección para que ningún servidor intermedio entregue un archivo de la versión anterior.
  await Promise.all(FILES.map(async (f) => {
    const answer = await fetch(`${f}?v=${VERSION}`, { cache: 'reload' });
    if (!answer.ok) throw new Error(`${f}: ${answer.status}`);
    await cache.put(f, answer);
  }));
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
