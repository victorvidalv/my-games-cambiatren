import { h } from './dom.js';
import { icons } from './icons.js';
import { MODES } from '../engine/levels.js';
export function createHud(game, { best, onPause }) {
  const left = h('b.num', {}), bar = h('i'), total = game.def.trains;
  const el = h('header.hud', {},
    h('button.btn.soft.round-btn', { 'aria-label': 'Pausa', on: { click: onPause } }, icons.pause()),
    h('div.hud-title', {}, h('small', {}, `Nivel ${game.level + 1}, ${MODES[game.def.mode].label.toLowerCase()}`), h('b', {}, game.def.name)),
    best > 0 && h('div.hud-best', {}, h('small', {}, 'Récord'), h('b.num', {}, best)),
    h('div.hud-trains', {}, h('small', {}, 'Trenes'), left, h('span.bar', {}, bar)));
  const update = () => {
    left.textContent = `${game.hits} de ${total}`;
    bar.style.transform = `scaleX(${game.hits / total})`;
  };
  update();
  return { el, update };
}
