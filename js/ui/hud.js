import { h } from './dom.js';
import { icons } from './icons.js';
import { MODES } from '../engine/levels.js';
export function createHud(game, { onPause }) {
  const score = h('b.num', {}, '0'), left = h('b.num', {}), bar = h('i');
  const pips = Array.from({ length: game.def.misses }, () => h('i.pip'));
  const errors = h('span.pips', { role: 'img' }, pips);
  const extra = h('b.extra');
  const el = h('header.hud', {},
    h('button.btn.soft.round-btn', { 'aria-label': 'Pausa', on: { click: onPause } }, icons.pause()),
    h('div.hud-title', {}, h('small', {}, `Nivel ${game.level + 1}, ${MODES[game.def.mode].label.toLowerCase()}`), h('b', {}, game.def.name)),
    h('div.hud-item.hud-trains', {}, h('small', {}, 'Trenes'), left, h('span.bar', {}, bar)),
    h('div.hud-item', {}, h('small', {}, 'Errores'), h('span.errors', {}, errors, extra)),
    h('div.hud-item.hud-score', {}, h('small', {}, 'Puntos'), score));
  const update = (bump) => {
    const done = game.hits + game.misses;
    left.textContent = `${done} de ${game.def.trains}`;
    bar.style.transform = `scaleX(${done / game.def.trains})`;
    score.textContent = game.score.toLocaleString('es-CL');
    pips.forEach((p, i) => p.classList.toggle('on', i < game.misses));
    const over = game.misses - game.def.misses;
    extra.textContent = over > 0 ? `+${over}` : '';
    errors.setAttribute('aria-label', `${game.misses} errores, se permiten ${game.def.misses}`);
    if (bump === 'miss') pips[Math.min(game.misses, pips.length) - 1]?.animate([{ transform: 'scale(1.9)' }, { transform: 'scale(1)' }], { duration: 350, easing: 'ease-out' });
  };
  update();
  return { el, update };
}
