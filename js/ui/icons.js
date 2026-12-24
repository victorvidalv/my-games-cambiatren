import { s } from './dom.js';
const icon = (d, solid) => s(`svg.icon${solid ? '.solid-icon' : ''}`, { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, s('path', { d }));
export const icons = {
  pause: () => icon('M8 5v14M16 5v14'),
  note: () => icon('M9 18V6l10-2v12M9 18a2.6 2.6 0 1 1-5 0 2.6 2.6 0 0 1 5 0zM19 16a2.6 2.6 0 1 1-5 0 2.6 2.6 0 0 1 5 0z'),
  speaker: () => icon('M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11'),
  lock: () => icon('M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3'),
};
export const star = (on) => s(`svg.star${on ? '.on' : ''}`, { viewBox: '-1.1 -1.1 2.2 2.1', 'aria-hidden': 'true' }, s('path', { d: 'M0-1 .29-.36.98-.29.47.17.61.85 0 .5-.61.85-.47.17-.98-.29-.29-.36z' }));
export const stars = (n) => [1, 2, 3].map((i) => star(i <= n));
