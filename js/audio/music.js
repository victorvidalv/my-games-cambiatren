/** Toca el tema de un nivel: programa cada compás un poco antes de que suene, contra el reloj de audio. */
import { tone, drum } from './synth.js';
import { barNotes, slotSeconds } from './themes.js';
/** Empuje para el final del nivel: bombo en cada pulso y platillo entre medio, sin cambiar la melodía ni el tempo. */
const DRIVE = [0, 2, 4, 6].flatMap((slot) => [{ voice: 'k', slot, gain: 0.13 }, { voice: 'h', slot: slot + 1, gain: 0.1 }]).concat([7, 7.5].map((slot) => ({ voice: 's', slot, gain: 0.07 })));
function score(id, index, drive) {
  const notes = barNotes(id, index);
  if (drive) notes.push(...DRIVE);
  return notes.sort((a, b) => a.slot - b.slot);
}
function playNote(ctx, out, n, at, slot) {
  if (n.midi === undefined) drum(ctx, out, n.voice, at, n.gain);
  else tone(ctx, out, n.voice, at, n.len * slot, n.midi, n.gain);
}
export function scheduleBar(ctx, out, id, index, t, drive = false) {
  const slot = slotSeconds(id);
  for (const n of score(id, index, drive)) playNote(ctx, out, n, t + n.slot * slot, slot);
  return slot * 8;
}
export function createPlayer(ctx, out) {
  let drive = false, id = null, bus = null, index = 0, next = 0, timer = 0;
  let notes = [], cursor = 0;
  const fill = () => {
    if (ctx.state !== 'running' || id === null) return;
    const now = ctx.currentTime, slot = slotSeconds(id);
    // La ventana avanza con el reloj de audio. Después de una suspensión
    // larga se descarta el resto del compás, sin acumular golpes atrasados.
    if (next + 8 * slot <= now) {
      notes = [];
      next = now + .08;
    }
    while (next < now + .38) {
      if (!notes.length) {
        notes = score(id, index++, drive);
        cursor = 0;
      }
      while (cursor < notes.length) {
        const n = notes[cursor], at = next + n.slot * slot;
        if (at >= now + .38) return;
        if (at >= now) playNote(ctx, bus, n, at, slot);
        cursor++;
      }
      next += 8 * slot;
      notes = [];
    }
  };
  return { drive(on) { drive = on; }, play(theme) {
    if (theme === id) return;
    clearInterval(timer);
    if (bus) { const old = bus; old.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15); setTimeout(() => old.disconnect(), 1200); }
    id = theme; bus = null; notes = [];
    if (id === null) return;
    bus = ctx.createGain(); bus.connect(out);
    index = 0; next = ctx.currentTime + 0.25;
    fill();
    timer = setInterval(fill, 85);
  } };
}
