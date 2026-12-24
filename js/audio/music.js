/** Toca el tema de un nivel: programa cada compás un poco antes de que suene, contra el reloj de audio. */
import { tone, drum } from './synth.js';
import { barNotes, slotSeconds } from './themes.js';
/** Empuje para el final del nivel: bombo en cada pulso y platillo entre medio, sin cambiar la melodía ni el tempo. */
const DRIVE = [0, 2, 4, 6].flatMap((slot) => [{ voice: 'k', slot, gain: 0.13 }, { voice: 'h', slot: slot + 1, gain: 0.1 }]).concat([7, 7.5].map((slot) => ({ voice: 's', slot, gain: 0.07 })));
export function scheduleBar(ctx, out, id, index, t, drive = false) {
  const slot = slotSeconds(id);
  for (const n of drive ? [...barNotes(id, index), ...DRIVE] : barNotes(id, index)) {
    const at = t + n.slot * slot;
    if (n.midi === undefined) drum(ctx, out, n.voice, at, n.gain);
    else tone(ctx, out, n.voice, at, n.len * slot, n.midi, n.gain);
  }
  return slot * 8;
}
export function createPlayer(ctx, out) {
  let drive = false, id = null, bus = null, index = 0, next = 0, timer = 0;
  const fill = () => {
    if (ctx.state !== 'running') return;
    // Si el equipo se quedó dormido, sigue desde ahora en vez de tocar todo lo atrasado.
    if (next < ctx.currentTime) next = ctx.currentTime + 0.08;
    while (next < ctx.currentTime + 0.6) next += scheduleBar(ctx, bus, id, index++, next, drive);
  };
  return { drive(on) { drive = on; }, play(theme) {
    if (theme === id) return;
    clearInterval(timer);
    if (bus) { const old = bus; old.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15); setTimeout(() => old.disconnect(), 1200); }
    id = theme; bus = null;
    if (id === null) return;
    bus = ctx.createGain(); bus.connect(out);
    index = 0; next = ctx.currentTime + 0.25;
    fill();
    timer = setInterval(fill, 120);
  } };
}
