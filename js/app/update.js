/**
 * La app instalada se actualiza sola. Busca una versión nueva al abrir, al volver a la app, al recuperar internet y cada
 * media hora; sw.js la baja entera por detrás. Se cambia a ella recargando, pero solo cuando no se pierde nada:
 *   'now'   en el menú: de inmediato.
 *   'away'  en la pantalla de fin de la subida: cuando la app queda en segundo plano.
 *   'never' jugando o entre niveles: espera.
 */
const EVERY = 30 * 60e3, REST = 60e3;
let moment = 'never', ready = false, done = false;

/** ¿Se puede cambiar de versión en este momento? */
export const canSwap = (when, hidden) => when === 'now' || (when === 'away' && hidden);
function swap() {
  if (!ready || done || !canSwap(moment, document.hidden)) return;
  done = true;
  location.reload();
}
/** La app avisa en qué momento está. */
export function updateMoment(when) { moment = when; swap(); }

export function keepUpdated() {
  const sw = navigator.serviceWorker;
  let had = !!sw.controller, last = Date.now(), reg = null;
  sw.addEventListener('controllerchange', () => {
    // La primera vez solo se guardó para jugar sin internet: no hay nada que cambiar.
    if (had) { ready = true; swap(); }
    had = true;
  });
  // Las páginas que contestan se encargan solas de cambiar (ver «activate» en sw.js).
  sw.addEventListener('message', (e) => { if (e.data === 'nueva') e.ports[0]?.postMessage('yo me encargo'); });
  sw.startMessages();
  const look = () => {
    if (!reg || document.hidden || Date.now() - last < REST) return;
    last = Date.now();
    reg.update().catch(() => { /* sin internet: se busca la próxima vez */ });
  };
  sw.register('sw.js', { updateViaCache: 'none' }).then((r) => { reg = r; if (had) r.update().catch(() => { /* sin internet */ }); }, () => { /* sin guardado: se juega con conexión */ });
  document.addEventListener('visibilitychange', () => { swap(); look(); });
  addEventListener('pageshow', look);
  addEventListener('online', look);
  setInterval(look, EVERY);
}
