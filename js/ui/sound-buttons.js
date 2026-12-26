import { h, s } from './dom.js';
import { icons } from './icons.js';
import { audioPrefs, setAudioPref } from '../audio/index.js';

function volumes() {
  const prefs = audioPrefs();
  const rows = [['musicLevel', 'Música'], ['trains', 'Trenes'], ['nature', 'Ambiente']].map(([key, label]) => {
    const value = h('output', {}, prefs[key] + '%');
    const input = h('input', { type: 'range', min: 0, max: 100, step: 5, value: prefs[key], 'aria-label': label,
      on: { input: (e) => {
        value.textContent = e.target.value + '%';
        setAudioPref(key, Number(e.target.value));
      } } });
    return h('label', {}, label, input, value);
  });
  const dlg = h('dialog.volumes', { 'aria-label': 'Volumen' }, h('h2', {}, 'Volumen'), rows,
    h('button.btn.solid.big', { on: { click: () => dlg.close() } }, 'Listo'));
  dlg.addEventListener('close', () => dlg.remove(), { once: true });
  document.body.append(dlg);
  dlg.showModal();
}

export const soundButtons = () => h('div.sound-buttons', {},
  [['music', 'Música', icons.note], ['fx', 'Efectos de sonido', icons.speaker]].map(([id, label, icon]) =>
    h('button.btn.round-btn', { 'aria-label': label, 'aria-pressed': String(audioPrefs()[id]), on: { click: (e) => {
      const on = !audioPrefs()[id];
      setAudioPref(id, on);
      e.currentTarget.setAttribute('aria-pressed', String(on));
    } } }, icon())),
  h('button.btn.round-btn', { 'aria-label': 'Ajustar volumen', 'aria-haspopup': 'dialog', on: { click: volumes } },
    s('svg', { viewBox: '0 0 24 24', width: 25, height: 25, stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', fill: 'none', 'aria-hidden': 'true' },
      s('path', { d: 'M3 5h3m5 0h10M3 12h10m5 0h3M3 19h4m5 0h9' }),
      [[8.5,5],[15.5,12],[9.5,19]].map(([cx, cy]) => s('circle', { cx, cy, r: 2.5 })))));
