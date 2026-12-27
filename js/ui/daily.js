/** El viaje del día en la pantalla: el calendario, el resultado y el texto para compartirlo. */
import { h } from './dom.js';
import { icons } from './icons.js';
import { MODES, levelDef } from '../engine/levels.js';
import { LIVES } from '../engine/game.js';
import { best, dailyTrip } from '../engine/daily.js';

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const two = (n) => String(n).padStart(2, '0');

/** El mes de `day`, de lunes a domingo. Un visto si se completó el viaje, dorado si fue sin perder vidas. */
function calendar(day, trips) {
  const [year, month] = day.split('-').map(Number), done = Object.fromEntries(best(trips).map((d) => [d.day, d]));
  const blank = (new Date(year, month - 1, 1).getDay() + 6) % 7, count = new Date(year, month, 0).getDate();
  return h('div.calendar', {}, h('b.calendar-month', {}, `${MONTHS[month - 1]} ${year}`), ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d) => h('small', { 'aria-hidden': 'true' }, d)), Array.from({ length: blank }, () => h('span')),
    Array.from({ length: count }, (_, i) => {
      const date = `${year}-${two(month)}-${two(i + 1)}`, one = done[date], ok = one?.passed;
      return h('span', { class: `day${ok ? (one.lost ? ' ok' : ' ok gold') : ''}${date === day ? ' today' : ''}`, role: ok ? 'img' : false, 'aria-label': ok ? `${i + 1}: viaje completo${one.lost ? '' : ', sin perder vidas'}` : false }, ok ? icons.check() : String(i + 1));
    }));
}
export const resultText = ({ hits, total, lost, passed }) => `${hits} de ${total} trenes, ${passed ? (lost ? `${LIVES - lost} de ${LIVES} vidas` : 'sin perder vidas') : 'sin llegar al final'}`;
/** Lo que se manda al compartir. No lleva ningún dato de quien juega. */
export function shareText(day, mode, trip, link) {
  const [, month, date] = day.split('-').map(Number), left = Math.max(0, LIVES - trip.lost);
  return `cambiaTREN! Viaje del día, ${date} de ${MONTHS[month - 1]}, ${MODES[mode].label}\n${'❤️'.repeat(left)}${'🤍'.repeat(LIVES - left)}\n${resultText(trip)}. ¿Me ganas?\n${link}`;
}
/** Abre el menú de compartir del aparato; si no hay, copia el texto. */
async function share(text, button) {
  try {
    if (navigator.share) { await navigator.share({ text }); return; }
    await navigator.clipboard.writeText(text);
    button.textContent = '¡Copiado!';
  } catch (e) { if (e.name !== 'AbortError') button.textContent = 'No se pudo'; }
}
export const shareButton = (text) => { const button = h('button.btn.soft.big', { on: { click: () => share(text, button) } }, 'Compartir'); return button; };

export function dailyDialog(root, { day, mode, trips, link, onPlay }) {
  const el = h('dialog.daily', { 'aria-label': 'Viaje del día' }), close = () => { el.close(); el.remove(); }, now = trips[mode]?.[day];
  const trains = dailyTrip(day, mode).reduce((sum, { level, version }) => sum + levelDef(level, mode, version).trains, 0);
  el.append(h('h2', {}, 'Viaje del día'), h('p.note', {}, now ? `Hoy en ${MODES[mode].label}: ${resultText(now)}.` : `Tres niveles y ${trains} trenes en ${MODES[mode].label}. Hoy son los mismos para todos.`), calendar(day, trips),
    h('div.actions', {}, h('button.btn.solid.big', { on: { click: () => { close(); onPlay(); } } }, now ? 'Mejorar' : '¡A viajar!'), now && shareButton(shareText(day, mode, now, link)), h('button.btn.soft.big', { on: { click: close } }, 'Cerrar')));
  el.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  root.append(el);
  el.showModal();
}
