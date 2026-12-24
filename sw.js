/**
 * Juego sin internet: guarda todos los archivos la primera vez y después abre siempre desde ahí.
 * La lista y la versión las escribe `npm run version-pwa`; una prueba avisa si quedaron atrasadas.
 * Cuando hay una versión nueva se baja entera por detrás y aparece la próxima vez que se abre el juego.
 */
const VERSION = 'dc20e32358f8';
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
  'js/audio/fx.js',
  'js/audio/index.js',
  'js/audio/music.js',
  'js/audio/synth.js',
  'js/audio/themes.js',
  'js/audio/train.js',
  'js/engine/fair.js',
  'js/engine/game.js',
  'js/engine/levels.js',
  'js/engine/rng.js',
  'js/engine/streak.js',
  'js/engine/track.js',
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
  'js/ui/menu.js',
  'js/ui/paint.js',
  'js/ui/props.js',
  'js/ui/ready.js',
  'js/ui/scene.js',
  'js/ui/scenery.js',
  'js/ui/sound-buttons.js',
  'js/ui/terrain.js',
  'js/ui/train-view.js',
  'js/ui/tunnels.js',
  'js/ui/weather.js',
  'js/ui/yard.js',
  'js/version.js',
];

const PREFIX = 'cambiatren-', CACHE = PREFIX + VERSION;
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  // Si falla un solo archivo no se instala nada: nunca queda una versión a medias.
  await cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })));
  await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  // En la misma dirección puede haber otros juegos: solo se borran las versiones viejas de este.
  for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(request.mode === 'navigate' ? './' : request, { ignoreSearch: true })) ?? fetch(request);
  })());
});
