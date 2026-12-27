/** El botón para instalar el juego, en el inicio, y la guía con dibujos para cuando hay que hacerlo a mano. */
import { h } from './dom.js';
import { icons } from './icons.js';
import { guide, canInstall, onInstallChange, askInstall } from '../app/install.js';

const ADD = ['plus', 'Baja por la lista y toca ', h.bind(null, 'b', {}, 'Agregar a Inicio'), '.'];
const MORE = ['plus', 'Toca ', h.bind(null, 'b', {}, 'Agregar a Inicio'), '. Si no aparece, toca antes ', h.bind(null, 'b', {}, 'Ver más'), '.'];
const KEEP = ['check', 'Deja encendido ', h.bind(null, 'b', {}, 'Abrir como app web'), ' y toca ', h.bind(null, 'b', {}, 'Agregar'), '.'];
const END = ['check', 'Toca ', h.bind(null, 'b', {}, 'Agregar'), ', arriba a la derecha.'];
const SHARE = h.bind(null, 'b', {}, 'Compartir');
/** Los pasos de cada camino (ver `guideFor`): el dibujo del botón que hay que buscar y qué hacer. Los nombres son los del iPhone en español de Latinoamérica. */
const STEPS = {
  menu27: [['lines', 'Toca el menú con líneas, a la izquierda de la dirección. Si ya ves ', SHARE, ', pasa al siguiente.'], ['share', 'Toca ', SHARE, '.'], MORE, KEEP],
  menu26: [['dots', 'Toca los tres puntos, junto a la dirección. Si ya ves ', SHARE, ', pasa al siguiente.'], ['share', 'Toca ', SHARE, '.'], MORE, KEEP],
  share: [['share', 'Toca ', SHARE, ', en la barra de Safari.'], ADD, END],
  chrome: [['share', 'Toca ', SHARE, ', junto a la dirección.'], MORE, END],
  other: [['lines', 'Abre el menú del navegador.'], ['share', 'Toca ', SHARE, '.'], MORE, END],
  safari: [['link', 'Copia el enlace del juego.'], ['compass', 'Ábrelo en ', h.bind(null, 'b', {}, 'Safari'), '.'], ['plus', 'Toca otra vez ', h.bind(null, 'b', {}, 'Instalar'), ' y te mostramos cómo seguir.']],
  android: [['dotsUp', 'Abre el menú del navegador, casi siempre tres puntos arriba a la derecha.'], ['plus', 'Toca ', h.bind(null, 'b', {}, 'Instalar app'), ' o ', h.bind(null, 'b', {}, 'Agregar a la pantalla principal'), '.'], ['check', 'Confirma con ', h.bind(null, 'b', {}, 'Instalar'), '.']],
};
const leave = (browser) => [['link', 'Copia el enlace del juego.'], ['compass', 'Ábrelo en ', h.bind(null, 'b', {}, browser), '. Desde aquí no se puede instalar.'], ['plus', 'Toca otra vez ', h.bind(null, 'b', {}, 'Instalar'), '.']];
const DEVICE = { iphone: 'tu iPhone', ipad: 'tu iPad', android: 'tu Android' };

/** `played`: si ya hay récords. En iPhone y iPad la app instalada no ve lo guardado en el navegador, así que se avisa. */
function guideDialog(root, { system, way }, played) {
  const title = `Instalar en ${DEVICE[system]}`, apple = system !== 'android';
  const el = h('dialog.install', { 'aria-label': title }), close = () => { el.close(); el.remove(); };
  const steps = way === 'leave' ? leave(apple ? 'Safari' : 'Chrome') : STEPS[way], link = location.origin + location.pathname;
  const copy = h('button.btn.soft.big', { on: { click: () => navigator.clipboard.writeText(link).then(() => { copy.textContent = '¡Copiado!'; }, () => { copy.textContent = 'No se pudo'; }) } }, 'Copiar enlace');
  el.append(h('h2', {}, title), h('p.note', {}, 'Se abre como una app, a pantalla completa y sin internet.'),
    h('ol', {}, steps.map(([icon, ...text]) => h('li', {}, h('span.step-icon', {}, icons[icon]()), h('p', {}, text.map((part) => (typeof part === 'function' ? part() : part)))))),
    apple && played ? h('p.install-note', {}, 'La app empieza de cero: tus récords y logros de aquí se quedan en el navegador.') : '',
    h('div.actions', {}, way === 'safari' || way === 'leave' ? copy : '', h('button.btn.solid.big', { on: { click: close } }, 'Entendido')));
  el.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  root.append(el);
  el.showModal();
}

/** Un solo botón que pasa de un inicio a otro: aparece y desaparece solo, según lo que diga el navegador. */
export function installButton(root, played) {
  const button = h('button.btn.install-btn', { on: { click: async () => { if (!await askInstall()) guideDialog(root, guide() ?? { system: 'android', way: 'android' }, played()); } } }, icons.download(), 'Instalar');
  const refresh = () => { button.hidden = !canInstall(); };
  onInstallChange(refresh);
  refresh();
  return button;
}
