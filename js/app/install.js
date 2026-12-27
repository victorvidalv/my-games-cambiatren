/** Instalar el juego: en qué aparato y navegador se está, y el aviso con que Android deja instalar con un botón. */

/** Navegadores que viven dentro de otra app (Instagram, Facebook, el buscador de Google…): ninguno deja instalar. */
const INSIDE = /FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly|BytedanceWebview|Twitter|Snapchat|GSA\/|; wv\)/;

/**
 * Cómo se instala aquí. `touch`: cuántos dedos reconoce la pantalla (el iPad se presenta como un Mac, pero los Mac no tienen pantalla táctil).
 * `way`: 'menu27' y 'menu26' (Safari del iPhone según su versión), 'share' (Safari con el botón Compartir a la vista), 'chrome' y 'other' (otros navegadores del iPhone o iPad),
 * 'safari' (hay que cambiarse a Safari), 'leave' (hay que salir de la app donde se abrió) y 'android'. En un computador no hay guía: null.
 */
export function guideFor(ua, touch = 0) {
  const phone = /iPhone|iPod/.test(ua), pad = /iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
  if (!phone && !pad) return /Android/.test(ua) ? { system: 'android', way: INSIDE.test(ua) ? 'leave' : 'android' } : null;
  const system = phone ? 'iphone' : 'ipad', way = (name) => ({ system, way: name });
  if (INSIDE.test(ua) || (phone && !/Safari\//.test(ua))) return way('leave');
  if (/CriOS|FxiOS|EdgiOS|OPT\/|OPiOS|DuckDuckGo|Brave/.test(ua)) {
    // Los otros navegadores pueden instalar desde iOS 16.4.
    const [, major, minor] = ua.match(/OS (\d+)_(\d+)/) ?? [0, 17, 0];
    return way(Number(major) + Number(minor) / 100 < 16.04 ? 'safari' : /CriOS/.test(ua) ? 'chrome' : 'other');
  }
  // La versión del sistema viene congelada desde iOS 26; la de Safari sí es la verdadera.
  const version = Number(ua.match(/Version\/(\d+)/)?.[1] ?? 0);
  return way(pad || version < 26 ? 'share' : version === 26 ? 'menu26' : 'menu27');
}
export const guide = () => guideFor(navigator.userAgent, navigator.maxTouchPoints);

/** ¿Ya se abrió como app? */
export const installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;

let offer = null, done = false;
const watchers = [];
const changed = () => watchers.forEach((fn) => fn());
/** ¿Corresponde ofrecer la instalación? En un computador, solo si el navegador la ofrece. */
export const canInstall = () => !done && !installed() && !!(offer || guide());
/** Avisa cuando cambia lo que responde `canInstall`. */
export const onInstallChange = (fn) => { watchers.push(fn); };
/** Abre la ventana de instalar del navegador. Devuelve false si no hay: entonces toca explicar cómo se hace. */
export async function askInstall() {
  if (!offer) return false;
  const event = offer;
  offer = null; // sirve una sola vez; si dicen que no, el navegador manda otra cuando corresponde
  try { await event.prompt(); await event.userChoice; } catch { return false; }
  changed();
  return true;
}
if (typeof addEventListener === 'function') {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; changed(); });
  addEventListener('appinstalled', () => { offer = null; done = true; changed(); });
}
