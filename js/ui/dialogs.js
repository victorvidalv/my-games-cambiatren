import { h } from './dom.js';
import { soundButtons } from './sound-buttons.js';

export function pauseDialog(root, { level, onResume, onRestart, onMenu }) {
  const el = h('dialog', { 'aria-label': 'Pausa' });
  const button = (label, fn, kind = 'soft') => h(`button.btn.${kind}.big`, { on: { click: () => { el.close(); el.remove(); fn(); } } }, label);
  const resume = button('Seguir', onResume, 'solid');
  el.append(h('h2', {}, 'Pausa'), ...(level ? [h('p.note', {}, 'Si sales, la próxima vez partes del nivel 1.')] : []), soundButtons(),
    h('div.actions', {}, resume, button('Empezar de nuevo', onRestart), button('Salir', onMenu)));
  el.addEventListener('cancel', (e) => { e.preventDefault(); resume.click(); });
  root.append(el);
  el.showModal();
}
