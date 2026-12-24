import { h } from './dom.js';
import { icons } from './icons.js';
import { MODES } from '../engine/levels.js';
import { hearts } from './hearts.js';

export function createHud(game, { best, onPause }) {
  const left = h('b.num', {}), bar = h('i'), total = game.def.trains, life = hearts(game.lives);
  const label = h('small', {}, `Nivel ${game.level + 1}, ${MODES[game.def.mode].label.toLowerCase()}`), name = h('b', {}, game.def.name);
  const title = h('div.hud-title', { role: 'status' }, label, name), alert = [h('small', {}, 'Vida perdida'), h('b', {}, '')];
  let timer;
  const el = h('header.hud', {},
    h('button.btn.soft.round-btn', { 'aria-label': 'Pausa', on: { click: onPause } }, icons.pause()),
    title,
    life.el,
    best > 0 && h('div.hud-best', {}, h('small', {}, 'Récord'), h('b.num', {}, Math.min(best, total))),
    h('div.hud-trains', {}, h('small', {}, 'Trenes'), left, h('span.bar', {}, bar)));
  const update = () => {
    left.textContent = `${game.hits} de ${total}`;
    bar.style.transform = `scaleX(${(game.hits + game.misses) / total})`;
  };
  /** Aviso corto en el lugar del nombre del nivel. */
  const say = (text) => {
    alert[1].textContent = text;
    title.replaceChildren(...alert);
    title.classList.add('alert');
    clearTimeout(timer);
    timer = setTimeout(() => { title.classList.remove('alert'); title.replaceChildren(label, name); }, 2200);
  };
  update();
  return { el, update, say, lose: () => life.set(game.lives, true) };
}
