/**
 * Los dos túneles: el de salida, por donde aparecen todos los trenes, y el del tren negro, que lo cruza y sigue de largo.
 * Van en dos capas, `back` bajo los trenes y `front` encima, así el tren cruza la boca de verdad.
 * El cerro queda siempre derecho; la boca mira hacia donde llega o sale la vía (`open`: E, W, S o N en la pantalla).
 * Cada paisaje elige su cerro y su arco (`land.tunnel`), pero el del tren negro tiene siempre el arco negro.
 */
import { s } from './dom.js';
const p = (d, fill, more) => s('path', { d, fill, ...more });
/** Dónde está la boca, en casillas desde el centro de la casilla hacia donde abre. */
export const MOUTH = 0.34;
const HOLE = '#0a1118'; // igual en las dos capas, para que no se note la unión
const TURN = { E: 0, S: 90, W: 180, N: 270 };
/** Arcos. dash: largo y separación de las juntas. */
const ARCH = {
  stone: { ring: '#a9b5be', joint: '#6f7f8c', deep: '#7b8a96', rim: '#d5dde2', dash: '.03 .175' },
  brick: { ring: '#b9836d', joint: '#efdccb', deep: '#8d5f4e', rim: '#e3c0ad', dash: '.022 .085' },
  wood: { ring: '#a27a54', joint: '#5f432c', deep: '#7a5839', rim: '#cfa97d', dash: '.035 .29' },
  ice: { ring: '#d3ecf7', joint: '#86b7cf', deep: '#9cc7dc', rim: '#ffffff', dash: '.025 .21' },
  gold: { ring: '#f0d594', joint: '#b98f3c', deep: '#cfae66', rim: '#fff6d8', dash: '.025 .14' },
  black: { ring: '#20272e', joint: '#93a0ab', deep: '#0a0e12', rim: '#7d8994', dash: '.03 .175' },
};

// hill: silueta, abierta en la boca para que el borde blanco no cruce por delante del tren.
// shade: lado en sombra. cap: cumbre. lines: vetas de la roca.
const BIG = {
  peak: {
    E: { hill: 'M.34.76Q.16.94-.1.94H-1.16Q-1.34.94-1.3.74L-1.16-.2-.98-.5-.84-.56-.6-1.2-.42-1.02-.12-1.6.1-1.24.22-1 .34-.76', shade: 'M-.12-1.6.1-1.24.22-1 .34-.76V.76Q.16.94-.02.94L-.2.1-.06-.6z',
      cap: 'M-.12-1.6.1-1.24.02-1.06-.08-1.16-.18-.98-.28-1.12-.35-1.14-.42-1.02-.48-.92-.58-1-.7-.86-.71-.92-.6-1.2-.42-1.02z', lines: 'M-1.08.3-.86.1-.7.18M-.98.66-.74.5M-.74-.3-.56-.44-.46-.38' },
    S: { hill: 'M-.76.34-1.6.36Q-1.76.36-1.68.24L-1.3-.3-1.06-.44-.6-1.14-.34-.92.12-1.42.52-.92.72-1 1.2-.38 1.68.24Q1.76.36 1.6.36L.76.34', shade: 'M.12-1.42.52-.92.72-1 1.2-.38 1.68.24Q1.76.36 1.6.36H.86L.4-.4z',
      cap: 'M.12-1.42.52-.92.42-.8.3-.94.18-.74.04-.92-.08-.8-.2-.94-.34-.8-.46-.7-.56-.84-.74-.72-.8-.84-.6-1.14-.34-.92z', lines: 'M-1.28.1-1.08-.1-.9-.04M-.98-.28-.8-.42M1.02-.1 1.2.06' } },
  round: {
    E: { hill: 'M.34.76Q.16.94-.1.94H-1.16Q-1.36.94-1.34.7C-1.34-.5-.9-1.3-.42-1.34-.02-1.36.2-1.1.34-.76', shade: 'M-.42-1.34C-.02-1.36.2-1.1.34-.76V.76Q.16.94-.02.94C.1.2.1-.8-.42-1.34z',
      cap: 'M-1.1-.6C-.9-1.1-.66-1.32-.42-1.34-.02-1.36.2-1.1.34-.76L.2-.72.06-.9-.08-.76-.24-.98-.42-.8-.58-.98-.72-.74-.88-.82z', lines: 'M-1.14.36Q-1-.02-.8.02M-1 .7Q-.86.5-.68.54M-.74-.36Q-.6-.5-.46-.42' },
    S: { hill: 'M-.76.34-1.55.36Q-1.72.36-1.66.2C-1.5-.7-.8-1.36 0-1.36S1.5-.7 1.66.2Q1.72.36 1.55.36L.76.34', shade: 'M0-1.36C.8-1.36 1.5-.7 1.66.2Q1.72.36 1.55.36H.9C1-.4.6-1 0-1.36z',
      cap: 'M-1.02-.86C-.7-1.18-.36-1.36 0-1.36S.7-1.18 1.02-.86L.84-.76.66-.9.46-.7.24-.92 0-.74-.24-.94-.46-.72-.66-.9-.84-.76z', lines: 'M-1.38.1Q-1.28-.16-1.08-.16M-1-.36Q-.88-.54-.7-.5M1.1-.2Q1.26-.1 1.32.08' } },
  mesa: {
    E: { hill: 'M.34.76Q.16.94-.1.94H-1.2Q-1.36.94-1.32.76L-1.2.1-1.06.04-1-.84-.88-.9-.84-1.26H0L.1-.94.34-.76', shade: 'M-.24-1.26H0L.1-.94.34-.76V.76Q.16.94-.02.94L-.16.1z',
      cap: 'M-.84-1.26H0L.07-1.02H-.87z', lines: 'M-.94-.5H-.46M-1.04-.12H-.7M-1.14.42H-.72M-1.2.7H-.9' },
    S: { hill: 'M-.76.34-1.6.36Q-1.76.36-1.7.2L-1.46-.2-1.3-.26-1.2-.8-1-.86-.94-1.26H.94L1-.86 1.2-.8 1.3-.26 1.46-.2 1.7.2Q1.76.36 1.6.36L.76.34', shade: 'M.5-1.26H.94L1-.86 1.2-.8 1.3-.26 1.46-.2 1.7.2Q1.76.36 1.6.36H.9z',
      cap: 'M-.94-1.26H.94L.98-1.04H-.98z', lines: 'M-1.12-.56H-.62M-1.4 0H-.98M.84-.6H1.08' } },
};
const RIM_N = { hill: 'M.74-.34Q.8-.5.9-.4L1 .66Q1.02.84.86.84H-.86Q-1.02.84-1 .66L-.9-.4Q-.8-.5-.74-.34', shade: 'M.74-.34Q.8-.5.9-.4L1 .66Q1.02.84.86.84H.46L.62.3z',
  cap: 'M-.92-.2-.9-.4Q-.8-.5-.74-.34L-.7-.2-.8-.1zM.92-.2.9-.4Q.8-.5.74-.34L.7-.2.8-.1z', lines: 'M-.74.4-.58.56M-.1.6.12.66' };
const SMALL = {
  peak: {
    W: { hill: 'M-.34.76Q-.22.86 0 .86H.72Q.9.86.88.68L.82-.24.56-.98.4-.9.16-1.3-.1-1-.34-.76', shade: 'M.16-1.3.4-.9.56-.98.82-.24.88.68Q.9.86.72.86H.42L.5.1.3-.5z',
      cap: 'M.16-1.3.4-.9.32-.8.22-.92.12-.76.02-.92-.1-.84-.14-.95z', lines: 'M.22-.44.34-.3M.24.4.38.3' },
    S: { hill: 'M-.74.34H-.92Q-1.04.34-.98.2L-.82-.18-.62-.3-.26-.84-.06-.6.2-.8.56-.34.76-.26.98.2Q1.04.34.92.34H.74', shade: 'M.2-.8.56-.34.76-.26.98.2Q1.04.34.92.34H.62L.34-.3z',
      cap: 'M-.26-.84-.06-.6.2-.8.42-.52.3-.46.2-.56.08-.42-.06-.52-.2-.42-.3-.56-.42-.46-.46-.54z', lines: 'M-.84.1-.74 0' }, N: RIM_N },
  round: {
    W: { hill: 'M-.34.76Q-.22.86 0 .86H.72Q.9.86.9.66C.9-.5.6-1.16.2-1.18-.06-1.18-.24-1-.34-.76', shade: 'M.2-1.18C.6-1.16.9-.5.9.66Q.9.86.72.86H.5C.62.1.6-.7.2-1.18z',
      cap: 'M.2-1.18C-.06-1.18-.24-1-.34-.76L-.2-.72-.06-.88.1-.72.28-.9.42-.72.62-.72C.5-1 .36-1.17.2-1.18z', lines: 'M.24-.44Q.36-.46.4-.3M.24.4Q.36.36.42.5' },
    S: { hill: 'M-.74.34H-.9Q-1.04.34-1 .18C-.9-.5-.5-.88 0-.88S.9-.5 1 .18Q1.04.34.9.34H.74', shade: 'M0-.88C.5-.88.9-.5 1 .18Q1.04.34.9.34H.7C.7-.2.4-.6 0-.88z',
      cap: 'M-.66-.6C-.46-.78-.24-.88 0-.88S.46-.78.66-.6L.5-.5.34-.62.16-.46 0-.62-.18-.46-.34-.62-.5-.5z', lines: 'M-.86.1Q-.82-.06-.72-.1' }, N: RIM_N },
  mesa: {
    W: { hill: 'M-.34.76Q-.22.86 0 .86H.72Q.9.86.88.68L.82.06.74 0 .68-1.1H-.08L-.14-.9-.34-.76', shade: 'M.36-1.1H.68L.74 0 .82.06.88.68Q.9.86.72.86H.46z',
      cap: 'M-.08-1.1H.68L.69-.9H-.14z', lines: 'M.2-.5H.44M.26.34H.48' },
    S: { hill: 'M-.74.34H-.94Q-1.04.34-1 .2L-.9-.1-.82-.14-.74-.82H.74L.82-.14.9-.1 1 .2Q1.04.34.94.34H.74', shade: 'M.4-.82H.74L.82-.14.9-.1 1 .2Q1.04.34.94.34H.72z',
      cap: 'M-.74-.82H.74L.76-.64H-.76z', lines: 'M-.7-.34H-.5' }, N: RIM_N },
};
/** La boca hacia la derecha es la misma pieza en espejo, con la sombra del otro lado. */
const mirrored = (shape) => ({ ...shape, shade: 'M-.34-.76V.76Q-.22.86.04.86L.18.1.04-.6-.1-.9z', mirror: true });

function build(shape, open, { rock, dark, cap }, { ring, joint, deep, rim, dash }) {
  const turn = { transform: `rotate(${TURN[open]})` }, x = MOUTH;
  /** Media elipse de la boca: `side` 0 es la mitad de adelante y 1 la de atrás. */
  const arc = (at, rx, ry, side, stroke, w, more) => p(`M${at} ${-ry}A${rx} ${ry} 0 0 ${side} ${at} ${ry}`, 'none', { stroke, 'stroke-width': w, ...more });
  const vein = `color-mix(in srgb, ${rock} 72%, #fff)`;
  // Sombra del cerro sobre el suelo: tres siluetas corridas que se van deshaciendo.
  const ground = s('g', shape.mirror ? { transform: 'scale(-1 1)' } : {}, [0.05, 0.1, 0.16].map((k) => p(shape.hill, '#0d2133', { opacity: 0.09, stroke: '#0d2133', 'stroke-width': 0.13 + k * 0.3, 'stroke-linejoin': 'round', transform: `translate(${shape.mirror ? -k * 0.6 : k * 0.6} ${k})` })));
  const back = s('g', {}, s('g.tunnel-front', {}, ground, s('g', turn,
    arc(x, 0.38, 0.68, 1, '#fff', 0.3), arc(x, 0.38, 0.68, 1, ring, 0.18), arc(x, 0.38, 0.68, 1, joint, 0.18, { 'stroke-dasharray': dash, 'stroke-dashoffset': -0.09 }),
    arc(x, 0.45, 0.75, 1, deep, 0.035), s('ellipse', { cx: x, cy: 0, rx: 0.31, ry: 0.6, fill: HOLE }), arc(x, 0.27, 0.55, 1, '#2a3845', 0.05), arc(x, 0.31, 0.6, 1, rim, 0.03))));
  const [lx, ly] = { E: [x - 0.12, -0.84], W: [0.12 - x, -0.84], S: [0, -0.2], N: [0, 0.2] }[open];
  const lamp = s('circle.tunnel-lamp', { cx: lx, cy: ly, r: 0.075, fill: 'url(#foco)', stroke: '#fff', 'stroke-width': 0.026 }), glow = s('circle', { cx: lx, cy: ly, r: 0.3, fill: 'url(#halo-foco)' });
  const round = { 'stroke-width': 0.03, 'stroke-linejoin': 'round' };
  const front = s('g.tunnel-front', {},
    s('g', shape.mirror ? { transform: 'scale(-1 1)' } : {},
      p(shape.hill, '#fff', { stroke: '#fff', 'stroke-width': 0.13, 'stroke-linejoin': 'round' }), p(shape.hill, rock, { stroke: rock, ...round }),
      p(shape.shade, dark),
      p(shape.lines, 'none', { stroke: dark, 'stroke-width': 0.05, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'translate(.012 .03)' }), p(shape.lines, 'none', { stroke: vein, 'stroke-width': 0.035, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
      // La cumbre es otra hoja de papel: deja su sombra en la roca.
      p(shape.cap, dark, { transform: 'translate(.015 .06)', opacity: 0.75 }), p(shape.cap, cap, { stroke: cap, ...round }), p(shape.hill, 'url(#luz)')),
    s('g', turn,
      // Arco con grosor: el borde oscuro de atrás le da profundidad.
      arc(x - 0.16, 0.4, 0.71, 0, '#0d2133', 0.2, { opacity: 0.2 }), arc(x - 0.12, 0.38, 0.68, 0, deep, 0.2), arc(x, 0.38, 0.68, 0, ring, 0.18), arc(x, 0.38, 0.68, 0, joint, 0.18, { 'stroke-dasharray': dash, 'stroke-dashoffset': -0.09 }),
      arc(x, 0.45, 0.75, 0, rim, 0.022, { opacity: 0.8 }), p(`M${x + 0.01}-.6A.31.6 0 0 0 ${x + 0.01} .6z`, HOLE),
      p(`M${x}-.6A.31.6 0 0 1 ${x} .6z`, 'url(#boca-oscura)'), // el tren sale de la oscuridad de a poco
      arc(x, 0.31, 0.6, 0, rim, 0.03)),
    glow, lamp);
  return { back, front, lamp };
}
export const startTunnel = ({ tunnel }, open) => build(BIG[tunnel.shape][open], open, tunnel, ARCH[tunnel.arch]);
export const passTunnel = ({ tunnel }, open) => build(open === 'E' ? mirrored(SMALL[tunnel.shape].W) : SMALL[tunnel.shape][open], open, tunnel, ARCH.black);
