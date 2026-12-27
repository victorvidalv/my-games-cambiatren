import { startApp } from './app/app.js';
import { installLight } from './ui/light.js';
import { bakeTrains } from './ui/train-view.js';
import { hasPlayed } from './app/storage.js';
import { keepTurned } from './ui/turn.js';
import { keepUpdated } from './app/update.js';
installLight();
bakeTrains().catch(() => { /* sin imágenes se usan los dibujos */ });
const root = document.getElementById('app');
startApp(root);
keepTurned(root, hasPlayed); // al final, para que tape lo que se haya abierto al empezar

// Jugar sin internet (ver sw.js). Mientras se desarrolla no se usa, para ver siempre los archivos recién cambiados.
const local = ['localhost', '127.0.0.1'].includes(location.hostname) && !new URLSearchParams(location.search).has('pwa');
if ('serviceWorker' in navigator && !local) {
  keepUpdated();
  navigator.storage?.persist?.().catch(() => { /* el navegador decide */ });
}
