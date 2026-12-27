/**
 * La app instalada se actualiza sola. Busca una versión nueva al abrir, al volver a la app, al recuperar internet y cada
 * media hora. La versión en uso (sw.js) baja la nueva por detrás y avisa cuánto lleva: es la barra del inicio (js/ui/version.js).
 * Recién cuando está completa se instala, y el juego se recarga, pero solo cuando no se pierde nada:
 *   'now'   en el menú: de inmediato.
 *   'away'  en la pantalla de fin de la subida: cuando la app queda en segundo plano.
 *   'never' jugando o entre niveles: espera.
 */
const EVERY = 30 * 60e3, REST = 60e3;
const AGAIN = [5, 15, 30, 60]; // segundos de espera cada vez que la descarga se corta
const SILENCE = 30e3;          // sin noticias por este tiempo, la descarga se da por cortada
const SETTLE = 20e3;           // lo que puede tardar en instalarse una versión ya bajada
const GLANCE = 900;            // para alcanzar a ver la barra llena antes de recargar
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

/**
 * Cómo va la actualización, después de una novedad. `null`: no hay nada que mostrar.
 * `step`: 'baja', 'corte' (se detuvo; `why`: 'red' o 'espacio') o 'lista'. `done` y `total`, en bytes. `name`: la versión que viene.
 * Un reintento que todavía no avanza más que antes del corte sigue como corte, para que la barra no parpadee ni retroceda.
 */
export function progress(state, news) {
  const same = state?.name === news.name ? state : null;
  switch (news.step) {
    case 'baja': return same?.step === 'corte' && news.done <= same.done ? same : { step: 'baja', name: news.name, total: news.total, done: Math.max(news.done, same?.done ?? 0) };
    case 'corte': return !state || (state.step === 'corte' && state.why === news.why) ? state : { ...state, step: 'corte', why: news.why };
    case 'lista': return { step: 'lista', name: news.name, total: 1, done: 1 };
    default: return null;
  }
}
let state = null;
const watchers = [];
export const updateState = () => state;
export const onUpdateChange = (fn) => { watchers.push(fn); };
const tell = (news) => { const next = progress(state, news); if (next !== state) { state = next; watchers.forEach((fn) => fn()); } };

export function keepUpdated() {
  const sw = navigator.serviceWorker;
  let had = !!sw.controller, last = Date.now(), cuts = 0, reg = null, soon = null, silence = null;
  /** Si no llega otra novedad en este tiempo, se hace esto. */
  const expect = (ms, fn) => { clearTimeout(silence); silence = setTimeout(fn, ms); };
  const cut = (why) => {
    clearTimeout(silence);
    tell({ step: 'corte', name: state?.name, why });
    clearTimeout(soon);
    // Sin espacio no sirve insistir: se prueba de nuevo la próxima vez que toque buscar.
    if (why === 'red') soon = setTimeout(look, AGAIN[Math.min(cuts++, AGAIN.length - 1)] * 1000, true);
  };
  const register = () => sw.register('sw.js', { updateViaCache: 'none' }).then((r) => { reg = r; });
  const install = () => { expect(SETTLE, () => cut('red')); reg.update().catch(() => cut('red')); };
  /** `now`: sin fijarse en cuándo se buscó la última vez. Sin internet no se busca: se hace apenas vuelve. */
  function look(now) {
    if (ready || document.hidden || !navigator.onLine || (now !== true && Date.now() - last < REST)) return;
    last = Date.now();
    clearTimeout(soon);
    if (!reg?.active) { register().catch(() => { /* sin guardado: se juega con conexión */ }); return; }
    expect(SILENCE, install); // si la versión en uso no contesta, el navegador busca por su cuenta
    reg.active.postMessage('buscar');
  }
  sw.addEventListener('controllerchange', () => {
    // La primera vez solo se guardó para jugar sin internet: no hay nada que cambiar.
    if (had) {
      clearTimeout(silence);
      clearTimeout(soon);
      if (state) tell({ step: 'lista', name: state.name });
      setTimeout(() => { ready = true; swap(); }, state ? GLANCE : 0);
    }
    had = true;
  });
  sw.addEventListener('message', ({ data, ports }) => {
    // Las páginas que contestan se encargan solas de cambiar (ver «activate» en sw.js).
    if (data === 'nueva') { ports[0]?.postMessage('yo me encargo'); return; }
    if (data?.baja) { expect(SILENCE, () => cut('red')); tell({ step: 'baja', ...data.baja }); }
    if (data?.busca === 'nada') { clearTimeout(silence); cuts = 0; tell({ step: 'nada' }); }
    if (data?.busca === 'lista') { cuts = 0; tell({ step: 'lista', name: data.name }); install(); }
    if (data?.busca === 'red' || data?.busca === 'espacio') cut(data.busca);
  });
  sw.startMessages();
  // La primera vez no hay nada que buscar: recién se está guardando.
  register().then(() => { if (had) look(true); }, () => { /* sin guardado: se juega con conexión */ });
  const back = () => look(!!state || cuts > 0); // con algo a medio bajar no se espera
  document.addEventListener('visibilitychange', () => { swap(); if (!document.hidden) back(); });
  addEventListener('pageshow', () => look());
  addEventListener('online', back);
  addEventListener('offline', () => { if (state?.step === 'baja') cut('red'); });
  setInterval(look, EVERY);
}
