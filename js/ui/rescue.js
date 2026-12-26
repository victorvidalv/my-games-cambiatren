/**
 * El rescate: la gente que puede quedar en la vía, la señal que la muestra y el fantasma que se sube al tren si nadie la salva.
 * Todo con el papel recortado del juego: borde blanco, luz desde arriba a la izquierda y la mitad derecha en sombra. Los animales
 * son los mismos de la granja (ver animals.js). Las personas van en una caja de 1 × 1 con los pies cerca de y = .4, igual que ellos.
 * Ninguna usa los colores de los trenes, para que no se confundan.
 */
import { s, calm } from './dom.js';
import { cast } from './light.js';
import { ANIMALS } from './animals.js';
const p = (d, fill, more) => s('path', { d, fill, ...more });
const line = (d, stroke, w) => s('path', { d, fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const dot = (cx, cy, r, fill) => s('circle', { cx, cy, r, fill });

const LEGS = (cloth, shoe) => [line('M-.075.16-.09.36', cloth, 0.095), line('M.075.16.09.36', cloth, 0.095), line('M-.09.375H-.135M.09.375H.135', shoe, 0.07)];
/** Los dos brazos en alto; cada uno se mece por su lado (css/yard.css). */
const ARMS = (cloth, skin) => [[-1, 'left'], [1, 'right']].map(([k, side]) => s(`g.wave-${side}`, {}, line(`M${0.12 * k}-.02Q${0.27 * k}-.06 ${0.29 * k}-.27`, cloth, 0.085), dot(0.292 * k, -0.33, 0.05, skin)));
const FACE = (skin, shade) => [dot(0, -0.24, 0.165, skin), p('M.04-.4A.165.165 0 0 1 .04-.08Q.12-.2.04-.4z', shade), dot(-0.06, -0.235, 0.023, '#2d2520'), dot(0.065, -0.235, 0.023, '#2d2520'), s('ellipse', { cx: 0.002, cy: -0.152, rx: 0.036, ry: 0.044, fill: '#8a4238' })];
const BODY = (light, dark) => [p('M-.15-.05Q0-.12.15-.05L.17.2Q0 .25-.17.2z', light), p('M.05-.085Q.11-.075.15-.05L.17.2Q.12.222.06.226z', dark)];

/** Personas: excursionista, señora mayor, niño y trabajadora de la vía. */
export const PEOPLE = {
  hiker: () => [p('M-.2-.04Q-.27.05-.22.19H-.1V-.05z', '#7a4f86'), LEGS('#6d5a4a', '#43352b'), BODY('#56a3a3', '#3c8283'), line('M-.1-.06-.06.19', '#7a4f86', 0.035), ARMS('#56a3a3', '#e9b48f'), FACE('#e9b48f', '#d59b75'),
    p('M-.25-.3Q0-.38.25-.3.2-.255 0-.265-.2-.255-.25-.3z', '#7d5a3f'), p('M-.14-.32Q-.12-.47 0-.47T.14-.32Q0-.36-.14-.32z', '#96704c'), line('M-.135-.33Q0-.37.135-.33', '#5d4230', 0.026)],
  granny: () => [LEGS('#8a7d8f', '#54424f'), p('M-.14-.05Q0-.12.14-.05L.21.26Q0 .32-.21.26z', '#a786c4'), p('M.05-.085Q.1-.075.14-.05L.21.26Q.14.285.07.29z', '#886aa6'), p('M-.1.02Q0 .05.1.02L.12.24Q0 .27-.12.24z', '#fff4e6'), ARMS('#a786c4', '#f0c6a6'),
    dot(0, -0.43, 0.075, '#d9dce0'), dot(-0.005, -0.255, 0.19, '#cfd4d9'), FACE('#f0c6a6', '#dcaa88'), p('M-.165-.25Q-.15-.41 0-.41T.165-.25Q.09-.34 0-.34T-.165-.25z', '#e8ebee'), s('circle', { cx: -0.06, cy: -0.235, r: 0.045, fill: 'none', stroke: '#6b5b70', 'stroke-width': 0.016 }), s('circle', { cx: 0.065, cy: -0.235, r: 0.045, fill: 'none', stroke: '#6b5b70', 'stroke-width': 0.016 })],
  boy: () => [LEGS('#5e7186', '#3c4753'), BODY('#ee9a5b', '#d47d40'), line('M-.155.03Q0 .075.158.03M-.162.11Q0 .155.165.11', '#fff4e6', 0.03), ARMS('#ee9a5b', '#c98d68'), FACE('#c98d68', '#b1744f'),
    p('M-.175-.24Q-.19-.43 0-.43T.175-.24Q.13-.33.05-.32-.03-.35-.09-.31-.14-.31-.175-.24z', '#4b3429'), line('M-.09-.39Q-.04-.41.02-.4', '#75564a', 0.02)],
  worker: () => [LEGS('#56657a', '#39424f'), BODY('#f08a3c', '#d06f24'), line('M-.085-.06-.075.2M.085-.06.075.2M-.16.09Q0 .13.165.09', '#fff6d8', 0.032), ARMS('#7a8696', '#a96f4e'), FACE('#a96f4e', '#8f5939'),
    p('M-.18-.29Q-.17-.46 0-.46T.18-.29Q0-.35-.18-.29z', '#fdf8ec'), p('M.06-.45Q.17-.41.18-.29.13-.31.08-.32z', '#d9d0bd'), p('M-.21-.275Q0-.345.21-.275 0-.31-.21-.275z', '#b9ae98'), line('M0-.455V-.34', '#d9d0bd', 0.03)],
};
/** Dibujos de la granja, más chicos: también se mecen, para que se note que piden ayuda. */
const animal = (kind) => [s('g.nervous', { transform: 'scale(.98)' }, ANIMALS[kind]())];

/** Quién aparece: en los lugares con animales se alternan con la gente. Siempre es el mismo para el mismo tren. */
export function whoIs(land, id) {
  const people = Object.keys(PEOPLE), animals = Object.keys(land.animals ?? {});
  return animals.length && id % 2 ? animals[(id >> 1) % animals.length] : people[(id >> 1) % people.length];
}
export const isAnimal = (who) => who in ANIMALS;
const figure = (who) => (isAnimal(who) ? animal(who) : [cast(0.03, 0.4, 0.3, 0.08), PEOPLE[who]()].flat());
/** Con borde blanco, como recortado: la misma figura debajo, gruesa y toda blanca (css/yard.css). */
export const cutout = (who) => s('g', {}, s('g.cutout', {}, figure(who).slice(1)), figure(who));

/**
 * Alguien en la vía: un disco blanco, como todo lo que se toca, con un anillo naranja que se acorta a medida que llega el tren.
 */
export function victim(who) {
  const ring = s('circle.victim-ring', { r: 62, pathLength: 100, transform: 'rotate(-90) scale(.01)' }); // en centésimas, igual que el semáforo
  const body = s('g.victim-body', {}, s('circle', { cx: 0.04, cy: 0.08, r: 0.86, fill: 'url(#sombra-disco)' }), s('circle.victim-disc', { r: 0.68 }), ring, s('g.victim-who', { transform: isAnimal(who) ? 'translate(0 -.02) scale(-1.2 1.2)' : 'translate(0 -.06) scale(1.28)' }, cutout(who)),
    s('g.victim-alert', { transform: 'translate(.52 -.52)' }, s('circle', { r: 0.2 }), s('path', { d: 'M0-.1V.02M0 .1V.101' })));
  return { el: s('g.victim', { role: 'button', tabindex: 0, 'aria-label': isAnimal(who) ? 'Un animal en la vía: tócalo para salvarlo' : 'Una persona en la vía: tócala para salvarla' }, body), body,
    /** `k`: lo que falta para que llegue el tren, de 1 a 0. */
    left(k) { ring.style.strokeDashoffset = (100 - 100 * Math.max(0, k)).toFixed(1); } };
}

/** Fantasma: se asoma sobre la locomotora y la acompaña hasta la estación. */
export const ghost = () => s('g.ghost', { 'aria-hidden': 'true' }, s('g.ghost-body', {},
  p('M-.31.3V-.07A.31.31 0 0 1 .31-.07V.3Q.26.4.18.31.1.22.05.32 0 .4-.06.32-.12.22-.19.31-.26.4-.31.3z', '#fff', { stroke: '#6b45ad', 'stroke-width': 0.075, 'stroke-linejoin': 'round' }),
  p('M.1-.36A.31.31 0 0 1 .31-.07V.3Q.26.4.18.31.21 0 .1-.36z', '#d9cbf3'), line('M-.3.0Q-.42-.02-.43-.14M.3.0Q.42-.02.43-.14', '#6b45ad', 0.15), line('M-.29.0Q-.42-.02-.43-.14M.29.0Q.42-.02.43-.14', '#fff', 0.085),
  s('ellipse', { cx: -0.105, cy: -0.1, rx: 0.058, ry: 0.082, fill: '#2f1d52' }), s('ellipse', { cx: 0.115, cy: -0.1, rx: 0.058, ry: 0.082, fill: '#2f1d52' }), dot(-0.12, -0.13, 0.02, '#fff'), dot(0.1, -0.13, 0.02, '#fff'), s('ellipse', { cx: 0.005, cy: 0.06, rx: 0.045, ry: 0.06, fill: '#2f1d52' })));

/** Salvado: da un brinco fuera de la vía y se va. */
export function hop(el, side) {
  if (calm()) { el.remove(); return; }
  el.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${side.x * 0.6}px, ${side.y * 0.6 - 0.55}px) scale(1.12)`, opacity: 1, offset: 0.45 }, { transform: `translate(${side.x * 1.15}px, ${side.y * 1.15}px) scale(.9)`, opacity: 1, offset: 0.8 }, { transform: `translate(${side.x * 1.3}px, ${side.y * 1.3}px) scale(.7)`, opacity: 0 }],
    { duration: 720, easing: 'ease-out', fill: 'forwards' }).finished.then(() => el.parentNode?.remove());
}
