import { h } from './dom.js';
import { stars } from './icons.js';
import { soundButtons } from './sound-buttons.js';
const button = (label, fn, kind = 'soft') => h(`button.btn.${kind}.big`, { on: { click: fn } }, label);

function dialog(root, label, body, actions, onCancel) {
  const el = h('dialog', { 'aria-label': label }, body, h('div.actions', {}, actions(() => { el.close(); el.remove(); })));
  el.addEventListener('cancel', (e) => { e.preventDefault(); onCancel?.(); });
  root.append(el);
  el.showModal();
  return el;
}

export function pauseDialog(root, { onResume, onRestart, onMenu }) {
  let shut;
  dialog(root, 'Pausa', [h('h2', {}, 'Pausa'), soundButtons()], (close) => {
    shut = (fn) => () => { close(); fn(); };
    return [button('Seguir', shut(onResume), 'solid'), button('Empezar de nuevo', shut(onRestart)), button('Niveles', shut(onMenu))];
  }, () => shut(onResume)());
}

export function resultDialog(root, r, { last, record, allowed, onNext, onRetry, onMenu }) {
  const over = r.misses - allowed;
  const title = !r.passed ? 'Casi, inténtalo otra vez' : r.stars === 3 ? 'Perfecto' : last ? 'Llegaste al final' : 'Nivel superado';
  const note = !r.passed ? `Se permiten ${allowed} errores: te pasaste por ${over}.`
    : r.stars === 3 ? 'Todos los trenes llegaron a su estación.'
    : `Sin errores ganas las tres estrellas.`;
  dialog(root, 'Resultado', [
    h(`div.big-stars`, { role: 'img', 'aria-label': `${r.stars} de 3 estrellas` }, stars(r.stars)),
    h('h2', {}, title), h('p.note', {}, note),
    h('dl.stats', {}, [['Aciertos', `${r.hits} de ${r.total}`], ['Mejor racha', r.bestStreak], [record ? 'Puntos, récord' : 'Puntos', r.score.toLocaleString('es-CL')]]
      .map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))),
  ], (close) => {
    const go = (fn) => () => { close(); fn(); };
    const next = r.passed && !last;
    return [next && button('Siguiente nivel', go(onNext), 'solid'), button('Repetir', go(onRetry), next ? 'soft' : 'solid'), button('Niveles', go(onMenu))].filter(Boolean);
  }, onMenu && (() => {}));
}
