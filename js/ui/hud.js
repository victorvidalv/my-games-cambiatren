import { h } from './dom.js';
import { icons } from './icons.js';
import { MODES } from '../engine/levels.js';
import { hearts } from './hearts.js';
import { calm } from './dom.js';
import { tier } from '../engine/streak.js';

export function createHud(game, { best, onPause }) {
  const left = h('b.num', {}), bar = h('i'), total = game.def.trains, life = hearts(game.lives);
  const label = h('small', {}, `Nivel ${game.level + 1}, ${MODES[game.def.mode].label.toLowerCase()}`), name = h('b', {}, game.def.name);
  const title = h('div.hud-title', { role: 'status' }, label, name), alert = [h('small', {}, ''), h('b', {}, '')];
  const count = h('b.num', {}), run = h('div.hud-run', {}, h('small', {}, 'Racha'), count);
  let timer;
  const el = h('header.hud', {},
    h('button.btn.soft.round-btn', { 'aria-label': 'Pausa', on: { click: onPause } }, icons.pause()),
    title,
    run,
    life.el,
    best > 0 && h('div.hud-best', {}, h('small', {}, 'Récord'), h('b.num', {}, Math.min(best, total))),
    h('div.hud-trains', {}, h('small', {}, 'Trenes'), left, h('span.bar', {}, bar)));
  const update = () => {
    left.textContent = `${game.hits} de ${total}`;
    const n = game.streak, grew = Number(count.textContent) < n;
    run.className = `hud-run t${tier(n)}${n < 3 ? ' off' : ''}`;
    if (n >= 3) count.textContent = n;
    if (n >= 3 && grew && !calm()) count.animate([{ transform: 'scale(1)' }, { transform: `scale(${1.25 + tier(n) * 0.1})`, offset: 0.35 }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
    bar.style.transform = `scaleX(${(game.hits + game.misses) / total})`;
  };
  /** Aviso corto en el lugar del nombre del nivel. `good`: buena noticia, en dorado. */
  const say = (above, text, good = false) => {
    alert[0].textContent = above; alert[1].textContent = text;
    title.replaceChildren(...alert);
    title.classList.remove('alert', 'good'); void title.offsetWidth; title.classList.add(good ? 'good' : 'alert');
    clearTimeout(timer);
    timer = setTimeout(() => { title.classList.remove('alert', 'good'); title.replaceChildren(label, name); }, 2200);
  };
  update();
  return { el, update, say, lose: () => life.set(game.lives, true) };
}
