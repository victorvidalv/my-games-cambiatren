/** Toca el tema de un nivel: programa cada compás un poco antes de que suene, contra el reloj de audio. */
import { tone, drum } from './synth.js';
import { barNotes, slotSeconds, FORM, INTRO } from './themes.js';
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
export function createSynthPlayer(ctx, out) {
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

// Cada archivo contiene la introducción y dos vueltas con distinto solista.
// El margen deja terminar los instrumentos mientras entra el siguiente pulso.
const PAD = .2, TAIL = 2;
export function passage(id, turn) {
  const bar = slotSeconds(id) * 8, intro = INTRO * bar, loop = FORM * bar;
  const offset = turn === 0 ? PAD : PAD + intro + (turn % 3 === 2 ? loop + TAIL : 0);
  return { offset, duration: loop + (turn === 0 ? intro : 0), bar };
}

export function createPlayer(ctx, out) {
  const fallback = createSynthPlayer(ctx, out);
  let active = null, drive = false, cached = null;

  async function prepare(session) {
    const { id, cancel } = session;
    try {
      if (cached?.id !== id) {
        cached = null;
        const response = await fetch(new URL('./music/' + id + '.mp3', import.meta.url), { signal: cancel.signal });
        if (!response.ok) throw Error('Música no disponible');
        const bytes = await response.arrayBuffer();
        if (session !== active) return;
        const buffer = await ctx.decodeAudioData(bytes);
        if (session !== active) return;
        const last = passage(id, 2);
        if (buffer.duration < last.offset + last.duration) throw Error('Grabación incompleta');
        cached = { id, buffer };
      }
      session.buffer = cached.buffer;
      session.next = ctx.currentTime + .08;
      queue(session);
    } catch {
      if (session === active) fallback.play(id);
    }
  }

  function queue(session) {
    if (session !== active) return;
    // El reloj del sistema puede avanzar mientras el de audio está suspendido.
    const wait = session.next - ctx.currentTime - 2;
    if (wait > .01) {
      session.timer = setTimeout(() => queue(session), wait * 1000);
      return;
    }
    const { id, bus, buffer, turn } = session;
    const { offset, duration, bar } = passage(id, turn);
    const at = Math.max(session.next, ctx.currentTime);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(bus);
    session.sources.add(src);
    src.onended = () => { src.disconnect(); session.sources.delete(src); };
    src.start(at, offset, duration + TAIL - .05);
    // Los ecos solo entran en vueltas impares. La batería final responde al juego.
    if (turn % 2) {
      for (let k = 3; k < FORM; k += 4) {
        for (const n of barNotes(id, INTRO + FORM + k)) {
          if (n.part === 'echo') playNote(ctx, bus, n, at + (k + n.slot / 8) * bar, bar / 8);
        }
      }
    }
    session.next = at + duration;
    session.turn++;
    session.timer = setTimeout(() => queue(session), Math.max(100, (session.next - ctx.currentTime - 2) * 1000));
    if (!turn) {
      session.origin = at;
      if (drive) accent(session);
    }
  }

  function accent(session) {
    if (!drive || session !== active || !session.buffer) return;
    const slot = slotSeconds(session.id), bar = slot * 8;
    const n = Math.max(session.lastBeat + 1, Math.ceil((ctx.currentTime - session.origin) / bar));
    const at = session.origin + n * bar;
    if (at - ctx.currentTime > .4) {
      session.beat = setTimeout(() => accent(session), (at - ctx.currentTime - .3) * 1000);
      return;
    }
    session.lastBeat = n;
    for (const note of DRIVE) playNote(ctx, session.bus, note, at + note.slot * slot, slot);
    session.beat = setTimeout(() => accent(session), (at + bar - ctx.currentTime - .3) * 1000);
  }

  return {
    drive(on) {
      if (drive === on) return;
      drive = on;
      fallback.drive(on);
      if (!active) return;
      clearTimeout(active.beat);
      if (on) accent(active);
    },
    play(id) {
      if ((active?.id ?? null) === id) return;
      if (active) {
        const old = active;
        old.cancel.abort();
        clearTimeout(old.timer);
        clearTimeout(old.beat);
        old.bus.gain.setTargetAtTime(0, ctx.currentTime, .07);
        for (const src of old.sources) src.stop(ctx.currentTime + .4);
        setTimeout(() => old.bus.disconnect(), 500);
        fallback.play(null);
        active = null;
      }
      if (id === null) return;
      const bus = ctx.createGain();
      bus.connect(out);
      active = { id, bus, turn: 0, lastBeat: -1, sources: new Set(), cancel: new AbortController() };
      prepare(active);
    },
  };
}
