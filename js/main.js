import { startApp } from './app/app.js';
startApp(document.getElementById('app'));

// Jugar sin internet (ver sw.js). Mientras se desarrolla no se usa, para ver siempre los archivos recién cambiados.
const local = ['localhost', '127.0.0.1'].includes(location.hostname) && !new URLSearchParams(location.search).has('pwa');
if ('serviceWorker' in navigator && !local) {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { /* sin guardado: se juega con conexión */ });
  navigator.storage?.persist?.().catch(() => { /* el navegador decide */ });
}
