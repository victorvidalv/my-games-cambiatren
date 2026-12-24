import { h } from './dom.js';
import { icons } from './icons.js';
import { audioPrefs, setAudioPref } from '../audio/index.js';
/** Dos botones: música y efectos. Apagados se ven tachados. */
export const soundButtons = () => h('div.sound-buttons', {}, [['music', 'Música', icons.note], ['fx', 'Efectos de sonido', icons.speaker]].map(([id, label, icon]) => {
  const b = h('button.btn.round-btn', { 'aria-label': label, 'aria-pressed': String(audioPrefs()[id]), on: { click: () => {
    const on = !audioPrefs()[id];
    setAudioPref(id, on);
    b.setAttribute('aria-pressed', String(on));
  } } }, icon());
  return b;
}));
