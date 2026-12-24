import { h, s } from './dom.js';
import { icons, stars } from './icons.js';
import { parseMap } from '../engine/track.js';
import { geometry } from './board-geometry.js';
import { MAPS, MODES, COLORS, levelDef } from '../engine/levels.js';
import { PAINT } from './symbols.js';
import { LANDSCAPES } from './landscapes.js';
import { soundButtons } from './sound-buttons.js';

function miniMap(level) {
  const net = parseMap(level.map), geo = geometry(net, false);
  return s('svg.mini', { viewBox: '-1 -1 17 10', 'aria-hidden': 'true' },
    s('path', { d: net.edges.map(geo.line).join('') }),
    s('circle', { cx: net.tunnel.x, cy: net.tunnel.y, r: 0.6, fill: '#1d3146', stroke: '#fff', 'stroke-width': 0.25 }),
    net.stations.map((st, i) => s('circle', { cx: st.x, cy: st.y, r: 0.72, fill: PAINT[COLORS[i]].fill, stroke: '#fff', 'stroke-width': 0.25 })));
}

/** La torre se sube: el nivel 1 está abajo y el 15 arriba (el orden lo da css/menu.css). */
export function menuView(mode, progress, { onPlay, onMode }) {
  const open = (i) => i === 0 || progress[i - 1]?.stars > 0;
  const next = Math.max(0, MAPS.findIndex((_, i) => open(i) && !progress[i]?.stars));
  return h('section.menu', {},
    h('header.menu-head', {},
      h('div.menu-title', {}, h('h1', {}, 'Cambiavía'), h('p', {}, 'Lleva cada tren a la estación de su color y sube la torre.')),
      soundButtons(),
      h('div.modes', { role: 'radiogroup', 'aria-label': 'Dificultad' }, Object.entries(MODES).map(([id, m]) =>
        h('label', {}, h('input', { type: 'radio', name: 'modo', value: id, checked: id === mode, on: { change: () => onMode(id) } }), h('span', {}, m.label)))),
      h('button.btn.solid.big', { on: { click: () => onPlay(next) } }, `Jugar nivel ${next + 1}`)),
    h('div.tower', {}, MAPS.map((level, i) => {
      const got = progress[i]?.stars ?? 0, { trains } = levelDef(i, mode);
      const land = LANDSCAPES[i];
      return h(`button.level${i === next ? '.next' : ''}`, { style: open(i) && `background:${land.ground}`, class: `level${i === next ? ' next' : ''}${land.dark && open(i) ? ' dark' : ''}`, disabled: !open(i), 'aria-label': `Nivel ${i + 1}, ${level.name}, ${trains} trenes${open(i) ? `, ${got} de 3 estrellas` : ', cerrado'}`, on: { click: () => onPlay(i) } },
        h('b.level-num', {}, i + 1), miniMap(level),
        h('span.level-trains', {}, `${trains} trenes`),
        h('span.level-state', {}, open(i) ? stars(got) : icons.lock()));
    })));
}
