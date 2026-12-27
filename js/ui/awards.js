/** Los logros en la pantalla: la medalla, la lista completa, el aviso al ganar uno y el dibujo de cada premio. */
import { h, s } from './dom.js';
import { icons } from './icons.js';
import { loco } from './train-view.js';
import { station } from './buildings.js';
import { trackStyle } from './track-paint.js';
import { LANDSCAPES } from './landscapes.js';
import { heaven } from './scene.js';
import { said } from './paint.js';

const TIERS = { bronce: 'Bronce', plata: 'Plata', oro: 'Oro' };
/** La medalla: cinta, disco de su metal y el dibujo de lo que premia. Sin ganar se ve gris. */
export const medal = ({ medal: tier, icon }, won = true) => h(`span.medal.${won ? tier : 'off'}`, { role: 'img', 'aria-label': won ? `Medalla de ${TIERS[tier].toLowerCase()}` : 'Sin ganar' }, icons[icon]());

const TIES = Array.from({ length: 7 }, (_, i) => `M${i * 0.25 + 0.25}-.23V.23`).join('');
const rails = (name) => s('svg.prize-art', { viewBox: '0 -.75 2 1.5', style: trackStyle(name), 'aria-hidden': 'true' },
  s('path.bed-edge', { d: 'M.31 0H1.69' }), s('path.bed', { d: 'M.31 0H1.69' }), s('path.sleepers', { d: TIES }), s('path.sleepers-shine', { d: TIES }), s('path.rails', { d: 'M.1-.13H1.9M.1.13H1.9' }), s('path.rails-shine', { d: 'M.1-.13H1.9M.1.13H1.9' }));
const engine = (color, design) => s('svg.prize-art', { viewBox: '-.66 -.56 1.32 1.08', 'aria-hidden': 'true' }, loco(color, design));
const PRIZES = {
  via: { what: () => 'Nueva vía', art: rails },
  tren: { what: () => 'Nuevos trenes', art: (name) => engine('rojo', name) },
  estacion: { what: () => 'Nuevas estaciones', art: (name) => s('svg.prize-art', { viewBox: '-1 -1.2 2 2.1', 'aria-hidden': 'true' }, station('azul', name)) },
  color: { what: (name) => `Nuevo color: ${said(name)}`, art: (name) => engine(name) },
};
const prize = (one) => one && h(`div.prize.${one.kind}`, {}, PRIZES[one.kind].art(one.name), h('small', {}, PRIZES[one.kind].what(one.name)));
const number = (n) => n.toLocaleString('es-CL');

function card(award) {
  const { day, now, goal, name, text } = award, won = !!day;
  return h('li', { class: `award${won ? ' won' : ''}` }, medal(award, won),
    h('div.award-text', {}, h('b', {}, name), h('p', {}, text),
      !won && goal > 1 && h('div.award-bar', {}, h('span.bar', {}, h('i', { style: `transform:scaleX(${now / goal})` })), h('small.num', {}, `${number(now)} de ${number(goal)}`))),
    prize(award.prize));
}
/** `awards`: los de loadAwards. */
export function awardsView(awards, { onBack }) {
  const won = awards.filter((a) => a.day).length, groups = [...new Set(awards.map((a) => a.group))];
  const gifts = awards.filter((a) => a.prize);
  return h('section.awards', { style: `background:${heaven(LANDSCAPES[1])}` },
    h('header.awards-top', {}, h('button.btn.round-btn.play', { 'aria-label': 'Volver', on: { click: onBack } }, icons.back()), h('h1.title-paper', {}, 'Logros'),
      h('div.awards-count', {}, h('b.num', {}, `${won} de ${awards.length}`), h('small', {}, `${gifts.filter((a) => a.day).length} de ${gifts.length} diseños`))),
    h('div.awards-list', { tabindex: 0 }, h('p.awards-note', {}, 'Los diseños que desbloqueas salen al azar en tus partidas.'),
      groups.map((group) => { const mine = awards.filter((a) => a.group === group); return h('section', {}, h('h2', {}, group, h('small.num', {}, `${mine.filter((a) => a.day).length} de ${mine.length}`)), h('ul', {}, mine.map(card))); })));
}

/** La lista de los recién ganados. */
export function wonDialog(root, won, title) {
  const el = h('dialog.won', { 'aria-label': title }), close = () => { el.close(); el.remove(); };
  el.append(h('h2', {}, title), h('ul', { tabindex: 0 }, won.map((a) => card({ ...a, day: true }))),
    won.some((a) => a.prize) ? h('p.note', {}, 'Tus diseños nuevos salen en las próximas partidas.') : '', h('div.actions', {}, h('button.btn.solid.big', { on: { click: close } }, '¡Qué bien!')));
  el.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  root.append(el);
  el.showModal();
}
const titleOf = (won) => (won.length > 1 ? `¡${won.length} logros desbloqueados!` : '¡Logro desbloqueado!');
/** El aviso al terminar un nivel: no detiene nada, y al tocarlo se ve qué se ganó. */
export function wonNotice(root, won) {
  const gifts = won.filter((a) => a.prize).length, top = won.find((a) => a.prize) ?? won[0];
  return h('button.won-notice', { on: { click: () => wonDialog(root, won, titleOf(won)) } }, medal(top),
    h('span', {}, h('b', {}, titleOf(won)), h('small', {}, won.length > 1 ? won.map((a) => a.name).join(', ') : top.name, gifts ? h('em', {}, gifts > 1 ? ` +${gifts} diseños` : ' +1 diseño') : '')), top.prize && PRIZES[top.prize.kind].art(top.prize.name));
}
