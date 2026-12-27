/**
 * El celular se usa en una sola posición. Si está en la otra, un aviso tapa todo y pide girarlo; la partida queda en pausa (ver js/app/play.js).
 * La app instalada en Android además se fija sola. El iPhone no lo permite: ahí manda el aviso. En tablets y computadores se juega como sea.
 */
import { h, s } from './dom.js';
import { installed } from '../app/install.js';
import { installButton } from './install.js';

/** La posición en que se juega. Para que sea al revés basta con poner 'portrait'. */
const WANT = 'landscape';
const SAID = { portrait: 'vertical', landscape: 'horizontal' };

/** `screen`: ancho, alto y posición que informa el aparato; `view`: ancho y alto de la ventana. Si la ventana y el aparato no dicen lo mismo (pantalla partida en dos), no se pide nada. */
export function isTurned({ touch, screen, view }, want = WANT) {
  if (!touch || Math.min(screen.width, screen.height) >= 600) return false;
  const now = view.width > view.height ? 'landscape' : 'portrait';
  return now !== want && !screen.type?.startsWith(want);
}
export const turned = () => isTurned({ touch: matchMedia('(pointer: coarse)').matches, screen: { width: screen.width, height: screen.height, type: screen.orientation?.type }, view: { width: innerWidth, height: innerHeight } });

let el = null;
/** Muestra u oculta el aviso. Con `raise` queda encima de una ventana que se abrió después de él. */
function check(raise) {
  const on = turned();
  if (el.open && (!on || raise)) el.close();
  // En el inicio también se puede instalar desde el aviso, sin girar antes; en plena partida no viene al caso.
  el.classList.toggle('home', !!document.querySelector('.menu'));
  if (on && !el.open) el.showModal();
}
export const raiseTurn = () => { if (el) check(true); };

/** `root`: donde vive el juego. `played`: ver installButton. */
export function keepTurned(root, played) {
  const phone = s('svg.turn-phone', { viewBox: '-50 -50 100 100', 'aria-hidden': 'true' },
    s('g', { class: WANT }, s('rect', { x: -23, y: -42, width: 46, height: 84, rx: 9 }), s('path', { d: 'M-6 34H6' }), s('path.turn-rails', { d: 'M-7-30V22M7-30V22M-12-22H12M-12-10H12M-12 2H12M-12 14H12' })));
  el = h('dialog.turn', { 'aria-labelledby': 'turn-title', tabindex: -1 }, phone, h('h2', { id: 'turn-title' }, 'Gira el celular'), h('p', {}, `cambiaTREN! se juega en ${SAID[WANT]}.`), installButton(root, played));
  el.addEventListener('cancel', (e) => e.preventDefault());
  // Algunos navegadores lo cierran igual al insistir con «atrás».
  el.addEventListener('close', () => check());
  document.body.append(el);
  const look = () => check();
  addEventListener('resize', look);
  addEventListener('orientationchange', look);
  screen.orientation?.addEventListener?.('change', look);
  if (installed() && matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600) screen.orientation?.lock?.(WANT).catch(() => { /* no lo permite: queda el aviso */ });
  look();
}
