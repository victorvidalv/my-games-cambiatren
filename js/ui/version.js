/** La versión del juego, en el inicio. Cuando viene una nueva, el mismo cartel muestra la barra de la descarga (ver js/app/update.js). */
import { h } from './dom.js';
import { icons } from './icons.js';
import { VERSION } from '../version.js';
import { updateState, onUpdateChange } from '../app/update.js';

const STAY = 7000; // cuánto se queda un aviso que no pide nada

/** Lo que dice el cartel. `state`: ver `progress` en js/app/update.js. `null`: solo la versión. */
export function versionText(state, online = true) {
  if (!state) return null;
  if (state.step === 'lista') return { title: 'Abriendo la versión nueva', note: 'Tus récords y logros siguen igual', percent: 100 };
  const percent = state.total ? Math.min(99, Math.floor(100 * state.done / state.total)) : 99;
  if (state.step === 'baja') return { title: `Bajando la versión ${state.name}`, note: 'Puedes jugar mientras tanto', percent };
  if (state.why === 'espacio') return { title: 'Falta espacio para actualizar', note: `Sigues con la ${VERSION}`, percent, stuck: true };
  return { title: online ? 'La descarga se detuvo' : 'Sin internet', note: `Sigues con la ${VERSION}. Continúa sola después`, percent, stuck: true };
}

/** Un solo cartel que pasa de un inicio a otro. `updated`: si el juego se acaba de actualizar, lo celebra un momento. */
export function versionSign(updated) {
  const title = h('b'), percent = h('span.num'), note = h('small'), fill = h('i');
  const bar = h('div.update-bar', { role: 'progressbar', 'aria-label': 'Descarga de la versión nueva', 'aria-valuemin': 0, 'aria-valuemax': 100 }, fill);
  const plain = h('span.version-name', {}, `Versión ${VERSION}`), news = h('span.version-name', { role: 'status' }, icons.check(), `Actualizado a la versión ${VERSION}`);
  const update = h('div.update', {}, h('div.update-title', {}, title, percent), bar, note), sign = h('div.version');
  let away = null, fresh = updated;
  const paint = () => {
    const now = versionText(updateState(), navigator.onLine);
    clearTimeout(away);
    if (!now) { sign.replaceChildren(fresh ? news : plain); return; }
    title.textContent = now.title;
    note.textContent = now.note;
    percent.textContent = `${now.percent} %`;
    bar.setAttribute('aria-valuenow', now.percent);
    fill.style.width = `${now.percent}%`;
    update.classList.toggle('stuck', !!now.stuck);
    if (!update.isConnected) sign.replaceChildren(update);
    if (now.stuck) away = setTimeout(() => sign.replaceChildren(plain), STAY);
  };
  if (fresh) setTimeout(() => { fresh = false; paint(); }, STAY);
  onUpdateChange(paint);
  paint();
  return sign;
}
