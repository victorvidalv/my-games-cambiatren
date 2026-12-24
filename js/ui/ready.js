/** Las pantallas entre niveles: «¡Vamos al nivel 8!» y el final de la subida. */
import { h, calm } from './dom.js';
import { LANDSCAPES } from './landscapes.js';
import { air } from './scenery.js';
import { scene, sky } from './scene.js';
import { hearts } from './hearts.js';
import { MAPS, COLORS, PASSING, SHOP, SIGNAL, levelDef } from '../engine/levels.js';
import { LIVES } from '../engine/game.js';

function screen(kind, at, color, { above, title, below, lives, main, onMain, onMenu }) {
  const land = LANDSCAPES[at];
  return h('section.ready', { style: `background:${sky(land)}`, class: `ready ${kind}${land.dark ? ' dark' : ''}` },
    air(land.air), scene(land, at + 3, color, 1600),
    h('div.ready-text', {}, h('p.ready-above', {}, above), h('h1.title-paper', {}, title), h('p.ready-below', {}, below), hearts(lives).el,
      h('div.ready-actions', {}, h('button.btn.solid.play', { on: { click: onMain } }, main), onMenu && h('button.btn.soft.big', { on: { click: onMenu } }, 'Salir'))));
}

const seguidos = (n, what = 'Racha') => h('b', {}, `${what}: ${n} seguidos`);
export function readyView({ level, mode, lives, streak, best, onLeave, onNext, onMenu }) {
  const color = COLORS[(level + 1) % COLORS.length];
  if (level === MAPS.length - 1) return screen('top', level, color, { above: ['Nivel 15 superado', best >= 5 && seguidos(best, 'Mejor racha')], title: '¡Llegaste a la cima!', below: lives === LIVES ? 'Subiste los 15 niveles sin perder una vida' : 'Subiste los 15 niveles', lives, main: 'Ver la torre', onMain: onMenu });
  let leaving = false;
  const view = screen('next', level + 1, color, {
    above: [`Nivel ${level + 1} superado`, streak >= 5 && seguidos(streak)], title: `¡Vamos al nivel ${level + 2}!`, below: `${MAPS[level + 1].name}, ${levelDef(level + 1, mode).trains} trenes${{ [SHOP.from]: ' y un taller de pintura', [SIGNAL.from]: ' y un semáforo' }[level + 1] ?? ''}`, lives, main: '¡Vamos!',
    onMain: () => {
      if (leaving) return;
      leaving = true;
      view.classList.add('leaving');
      onLeave();
      setTimeout(onNext, calm() ? 0 : 560);
    },
  });
  return view;
}

export const overView = ({ level, result: { hits, total, miss, best }, record, onRestart, onMenu }) => screen('over', level, miss.train, {
  above: [`Llevaste ${hits} de ${total} trenes`, best >= 5 && seguidos(best, 'Mejor racha'), record && h('b', {}, 'Nuevo récord')],
  title: `Llegaste al nivel ${level + 1}`, lives: 0, below: `Sin vidas: el tren ${miss.was ? `${miss.was}, pintado de ${miss.train},` : miss.train} entró ${miss.station === PASSING ? 'al túnel del tren negro' : `a la estación ${miss.station === 'rojo' ? 'roja' : miss.station === 'amarillo' ? 'amarilla' : miss.station}`}`,
  main: 'Empezar de nuevo', onMain: onRestart, onMenu,
});
