/** Las pantallas entre niveles: «¡Vamos al nivel 8!», el final de la subida, la práctica y el viaje del día. */
import { h, calm } from './dom.js';
import { landscape } from './landscapes.js';
import { air } from './scenery.js';
import { scene, heaven } from './scene.js';
import { hearts, lostText } from './hearts.js';
import { said, saidOf } from './paint.js';
import { MAPS, COLORS, PASSING, MODES, levelDef, newIn } from '../engine/levels.js';
import { LIVES } from '../engine/game.js';

function screen(kind, at, color, { above, title, below, lives, main, onMain, onMenu, face, more }) {
  const land = landscape(at, face);
  return h('section.ready', { style: `background:${heaven(land)}`, class: `ready ${kind}${land.dark ? ' dark' : ''}` },
    air(land.air), scene(land, at + 3, color, 1600),
    h('div.ready-text', {}, h('p.ready-above', {}, above), h('h1.title-paper', {}, title), h('p.ready-below', {}, below), hearts(lives).el,
      h('div.ready-actions', {}, h('button.btn.solid.play', { on: { click: onMain } }, main), more, onMenu && h('button.btn.soft.big', { on: { click: onMenu } }, 'Salir'))));
}

const seguidos = (n, what = 'Racha') => h('b', {}, `${what}: ${n} seguidos`);
/**
 * La cima: cuántos corazones costó la subida y cómo queda frente a la mejor de antes (`before`, null si es la primera).
 * `opened`: el modo que se abrió al terminar este, si es la primera vez.
 * Sin perder ninguno es la subida perfecta: corazones dorados y papel picado.
 */
function topView({ level, mode, lives, before, opened, best, onMenu }) {
  const lost = LIVES - lives, { label } = MODES[mode], color = COLORS[(level + 1) % COLORS.length];
  const news = !lost ? (before === 0 ? 'Otra vez perfecta' : 'Récord imposible de superar') : before === null ? 'Tu primera subida completa' : lost < before ? 'Nuevo récord' : `Tu mejor: ${before ? `${before} ${before === 1 ? 'perdido' : 'perdidos'}` : 'perfecta'}`;
  const view = screen(lost ? 'top' : 'top perfect', level, color, { above: ['15 niveles superados', h('b', {}, opened ? `¡Abriste ${opened}!` : news), best >= 5 && seguidos(best, 'Mejor racha')], title: lost ? `¡Terminaste ${label}!` : '¡Subida perfecta!',
    below: lost ? lostText(lost) : `${label} completo, sin perder un corazón`, lives, main: 'Ver la torre', onMain: onMenu });
  if (!lost) view.append(h('div.confetti', { 'aria-hidden': 'true' }, Array.from({ length: 36 }, (_, i) =>
    h('i', { style: `left:${(i * 37) % 100}%;--w:${((i * 53) % 40) / 10}s;--t:${3.2 + ((i * 29) % 20) / 10}s;background:${['#ffd21f', '#d8232a', '#1f55d8', '#1f9d57', '#fff'][i % 5]}` }))));
  return view;
}

/** Lo que se estrena en un nivel, para anunciarlo. */
const NAMES = { shop: 'un taller de pintura', second: 'doble taller', signal: 'un semáforo', swap: 'estaciones conectadas', rescue: 'alguien en la vía', link: 'desvíos unidos' };
const news = (level, mode) => { const list = newIn(level, mode).map((name) => NAMES[name]); return list.length ? `${list.length > 1 ? `, ${list.slice(0, -1).join(', ')}` : ''} y ${list.at(-1)}` : ''; };
/** Qué pasó con el tren que costó la última vida. */
const ending = ({ ghost, was, train, station }) => (ghost ? `un fantasma se subió al tren ${said(train)}` : `el tren ${was ? `${said(was)}, pintado de ${said(train)},` : said(train)} entró ${station === PASSING ? 'al túnel del tren negro' : station ? `a la estación ${saidOf(station)}` : 'a una estación cerrada'}`);

/** El tren se va y, cuando salió de la pantalla, empieza el nivel siguiente. */
function departing(build, onLeave, onNext) {
  let leaving = false;
  const view = build(() => {
    if (leaving) return;
    leaving = true;
    view.classList.add('leaving');
    onLeave();
    setTimeout(onNext, calm() ? 0 : 560);
  });
  return view;
}
/** Fin de un nivel practicado. */
export function practiceView({ level, face, result: { hits, total, misses, passed, lives, miss }, onAgain, onMenu }) {
  return screen(passed ? 'next' : 'over', level, passed ? face.paints[0] : miss.train, { face, above: [`Práctica del nivel ${level + 1}`, passed && !misses && h('b', {}, 'Corazón dorado')], title: passed ? (misses ? '¡Superado!' : '¡Perfecto!') : 'Casi, casi',
    below: passed ? lostText(misses) : `Llevaste ${hits} de ${total} trenes: ${ending(miss)}`, lives, main: 'Otra vez', onMain: onAgain, onMenu });
}
/** Entre dos niveles del viaje del día. `stop`: el que viene, contando desde 1. */
export const stopView = ({ stop, stops, level, face, mode, lives, streak, onLeave, onNext, onMenu }) => departing((onMain) => screen('next', level, face.paints[0], {
  face, above: ['Viaje del día', streak >= 5 && seguidos(streak)], title: `Parada ${stop} de ${stops}`, below: `${levelDef(level, mode).name}, ${levelDef(level, mode).trains} trenes`, lives, main: '¡Vamos!', onMain, onMenu }), onLeave, onNext);
/** Fin del viaje del día. `share`: el botón para compartir. */
export const tripView = ({ level, face, trip, text, miss, lives, share, onAgain, onMenu }) => screen(trip.passed ? 'next' : 'over', level, trip.passed ? face.paints[0] : miss.train, {
  face, above: ['Viaje del día', trip.passed && !trip.lost && h('b', {}, 'Sin perder vidas')], title: trip.passed ? '¡Buen viaje!' : 'Hasta aquí llegaste', below: text, lives, more: share, main: trip.passed && !trip.lost ? 'Volver al inicio' : 'Otra vez', onMain: trip.passed && !trip.lost ? onMenu : onAgain, onMenu: trip.passed && !trip.lost ? null : onMenu });

/** `face`: la versión y el clima que tocan en el nivel siguiente, para que su pantalla ya muestre ese paisaje. */
export function readyView({ level, face, mode, lives, before, opened, streak, best, onLeave, onNext, onMenu }) {
  if (level === MAPS.length - 1) return topView({ level, mode, lives, before, opened, best, onMenu });
  const color = face.paints[0];
  return departing((onMain) => screen('next', level + 1, color, {
    face,
    above: [`Nivel ${level + 1} superado`, streak >= 5 && seguidos(streak)], title: `¡Vamos al nivel ${level + 2}!`, below: `${levelDef(level + 1, mode).name}, ${levelDef(level + 1, mode).trains} trenes${news(level + 1, mode)}`, lives, main: '¡Vamos!', onMain,
  }), onLeave, onNext);
}

export const overView = ({ level, face, result: { hits, total, miss, best }, record, onRestart, onMenu }) => screen('over', level, miss.train, {
  face,
  above: [`Llevaste ${hits} de ${total} trenes`, best >= 5 && seguidos(best, 'Mejor racha'), record && h('b', {}, 'Nuevo récord')],
  title: `Llegaste al nivel ${level + 1}`, lives: 0, below: `Sin vidas: ${ending(miss)}`,
  main: 'Empezar de nuevo', onMain: onRestart, onMenu,
});
