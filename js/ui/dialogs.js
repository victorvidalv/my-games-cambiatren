import { h } from './dom.js';
import { soundButtons } from './sound-buttons.js';

export function pauseDialog(root, { leave, onResume, onRestart, onMenu }) {
  const el = h('dialog', { 'aria-label': 'Pausa' });
  const button = (label, fn, kind = 'soft') => h(`button.btn.${kind}.big`, { on: { click: () => { el.close(); el.remove(); fn(); } } }, label);
  const resume = button('Seguir', onResume, 'solid');
  el.append(h('h2', {}, 'Pausa'), ...(leave ? [h('p.note', {}, leave)] : []), soundButtons(),
    h('div.actions', {}, resume, button('Empezar de nuevo', onRestart), button('Salir', onMenu)));
  el.addEventListener('cancel', (e) => { e.preventDefault(); resume.click(); });
  root.append(el);
  el.showModal();
}
/** Antes de practicar un nivel: cuál es y cómo salió la mejor vez. */
export function practiceDialog(root, { level, name, best, onPlay }) {
  const el = h('dialog', { 'aria-label': `Practicar el nivel ${level + 1}` }), button = (label, fn, kind) => h(`button.btn.${kind}.big`, { on: { click: () => { el.close(); el.remove(); fn?.(); } } }, label);
  el.append(h('h2', {}, `Nivel ${level + 1}: ${name}`), h('p.note', {}, best === 0 ? 'Ya tienes su corazón dorado.' : 'Pásalo sin perder vidas y ganas su corazón dorado.'), h('div.actions', {}, button('Practicar', onPlay, 'solid'), button('Cerrar', null, 'soft')));
  el.addEventListener('cancel', (e) => { e.preventDefault(); el.close(); el.remove(); });
  root.append(el);
  el.showModal();
}
