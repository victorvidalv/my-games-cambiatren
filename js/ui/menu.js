/** Inicio: modo, botón para jugar y la torre, que muestra hasta dónde se ha llegado en cada nivel. */
import { h, s } from './dom.js';
import { icons } from './icons.js';
import { MAPS, MODES, levelDef } from '../engine/levels.js';
import { LANDSCAPES } from './landscapes.js';
import { soundButtons } from './sound-buttons.js';
import { scene, heaven } from './scene.js';
import { climbHearts, levelHearts } from './hearts.js';
import { PROPS } from './props.js';
import { VERSION } from '../version.js';

const HOME = 1; // el inicio se ve como la Pradera
const roof = () => s('svg.roof', { viewBox: '0 0 400 56', 'aria-hidden': 'true' },
  s('path', { d: 'M200 30V3', stroke: '#1d3146', 'stroke-width': 4, 'stroke-linecap': 'round' }), s('path', { d: 'M202 3Q210 0 216 4T229 5V17Q222 20 216 16T202 17z', fill: '#d8232a' }), s('path', { d: 'M202 12Q210 9 216 13T229 14V17Q222 20 216 16T202 17z', fill: '#a3141b' }),
  s('path', { d: 'M150 34 192 22Q200 20 208 22L250 34z', fill: '#2c4762' }), s('path', { d: 'M200 20.500Q204 20.800 208 22L250 34H200z', fill: '#1d3146' }),
  s('path', { d: 'M2 56 26 38Q30 34 36 34H364Q370 34 374 38L398 56z', fill: '#1d3146' }), s('path', { d: 'M26 38Q30 34 36 34H364Q370 34 374 38L375.500 39H24.700z', fill: '#456485' }),
  s('path', { d: 'M17 45H383M10 50.500H390', stroke: '#0e1d2c', 'stroke-width': 1.2, opacity: 0.6 }));

/** Un adorno del lugar en cada piso; se ve en gris hasta que se llega a él. */
const vignette = ({ props }) => s('svg.floor-art', { viewBox: '-1.5 -.72 3 1.16', 'aria-hidden': 'true' }, Object.keys(props).slice(0, 2).map((kind, i) => s('g', { transform: `translate(${i ? 0.62 : -0.4} ${i ? 0.08 : 0}) scale(${i ? 0.8 : 1})` }, PROPS[kind]().filter(Boolean))));

/** Lo mejor de cada modo: los corazones con que se terminó o, si no, hasta qué nivel se llegó. */
const status = ({ lost, reached }) => (lost !== null ? climbHearts(lost) : h('small', {}, !reached ? 'Sin jugar' : `Nivel ${reached}`));

/** Un modo cerrado dice cuál hay que completar para abrirlo. */
const before = (id) => { const all = Object.keys(MODES); return MODES[all[all.indexOf(id) - 1]].label; };

/** Los niveles superados antes de contar corazones llevan un visto hasta que se vuelven a jugar. La torre se lee de abajo hacia arriba: el nivel 1 está abajo (el orden lo da css/menu.css). */
export function menuView(mode, records, climbs, open, { onPlay, onMode, onLevel, onDaily, onAwards, today, awards, install }) {
  const { pace, trains: [from, to], switches: [few, many] } = MODES[mode];
  const best = Math.max(-1, ...Object.keys(records).map(Number));
  const floor = (_, i) => {
    const land = LANDSCAPES[i], got = records[i], { name, trains } = levelDef(i, mode);
    return h('li', { style: `--floor:${i};${got ? `--wall:${land.ground}` : ''}`, class: `floor${got ? ' seen' : ''}${i === best ? ' best' : ''}${got && land.dark ? ' dark' : ''}` },
      h('b.num', {}, i + 1), h('span.floor-name', {}, name), vignette(land),
      got && (got.passed ? got.lost !== undefined ? levelHearts(got.lost) : h('span.floor-done', { role: 'img', 'aria-label': 'Superado' }, icons.check()) : h('span.floor-trains', {}, `${Math.min(got.trains, trains)} de ${trains} trenes`)),
      got?.passed && h('button.floor-go', { 'aria-label': `Practicar el nivel ${i + 1}`, on: { click: () => onLevel(i) } }));
  };
  return h('section.menu', { style: `background:${heaven(LANDSCAPES[HOME])}` },
    scene(LANDSCAPES[HOME], 4, 'rojo', 420),
    h('div.side', {},
      h('div.menu-title', {}, h('h1.title-paper', {}, 'cambia', h('span.title-red', {}, 'TREN!')), h('p', {}, Object.values(records).some((r) => r.passed) ? 'Sube los 15 niveles con 5 vidas, o toca en la torre uno que ya pasaste para practicarlo.' : 'Cada tren a la estación de su color, y el negro a su túnel. Tienes 5 vidas para subir los 15 niveles.')),
      h('div.mode-box', {},
        h('div.modes', { role: 'radiogroup', 'aria-label': 'Dificultad' }, Object.entries(MODES).map(([id, m]) =>
          h('label', {}, h('input', { type: 'radio', name: 'modo', value: id, checked: id === mode, disabled: !open.includes(id), on: { change: () => onMode(id) } }),
            h('span', {}, h('b', {}, !open.includes(id) && icons.lock(), m.label), open.includes(id) ? status(climbs[id]) : h('small', {}, `Pasa ${before(id)}`))))),
        h('p.mode-note', {}, `De ${from} a ${to} trenes, ${pace}, y de ${few} a ${many} desvíos`)),
      h('button.btn.solid.play', { on: { click: onPlay } }, 'Jugar'),
      soundButtons(),
      h('div.extras', {}, h('button.btn.soft', { on: { click: onDaily } }, icons.calendar(), h('span', {}, 'Viaje del día'), today && h('i.extra-done', { role: 'img', 'aria-label': 'Completado hoy' }, icons.check())),
        h('button.btn.soft', { on: { click: onAwards } }, icons.medal(), h('span', {}, 'Logros'), h('small.num', {}, `${awards.won} de ${awards.total}`)))),
    h('div.tower', {}, roof(), h('ol', { 'aria-label': 'Récords por nivel', reversed: true }, MAPS.map(floor))),
    install,
    h('small.version', { 'aria-label': `Versión ${VERSION}` }, VERSION));
}
