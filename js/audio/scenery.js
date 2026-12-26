/** Una cama de ambiente y un solo efecto natural en primer plano. */
export function soundscape(land) {
  const animals = Object.keys(land.animals ?? {});
  const rain = ['rain', 'storm'].includes(land.weather);
  const bed = rain ? 'rain' : land.air === 'gull' ? 'sea'
    : !land.dark && ['tuft', 'row'].includes(land.marks) ? 'meadow' : null;
  return { bed, animals };
}

export function createScenery(ctx, output) {
  const buffers = new Map(), bus = ctx.createGain();
  bus.connect(output);
  let current = null, background = null, voice = null, nextEngine = 0;

  async function load(name) {
    if (buffers.has(name)) return;
    buffers.set(name, null);
    try {
      const response = await fetch(new URL('./samples/' + name + '.mp3', import.meta.url));
      if (!response.ok) throw Error();
      buffers.set(name, await ctx.decodeAudioData(await response.arrayBuffer()));
    } catch {
      buffers.delete(name); // Reintentar al cambiar de paisaje. Los efectos sintetizados siguen activos.
    }
  }

  function start(name, loop) {
    const source = ctx.createBufferSource(), volume = ctx.createGain();
    source.buffer = buffers.get(name);
    source.loop = loop;
    if (!loop) source.playbackRate.value = 0.94 + Math.random() * 0.12;
    volume.gain.value = loop ? 0 : name === 'bell' ? 0.42 : 0.68;
    if (loop) volume.gain.setTargetAtTime(0.15, ctx.currentTime, 0.35);
    source.connect(volume).connect(bus);
    source.start();
    return { source, volume };
  }

  function stop() {
    for (const track of [background, voice]) {
      if (!track) continue;
      track.volume.gain.setTargetAtTime(0, ctx.currentTime, 0.025);
      track.source.stop(ctx.currentTime + 0.15);
    }
    current = background = voice = null;
    nextEngine = 0;
  }

  function tick(scene) {
    if (scene !== current) {
      stop();
      current = scene;
      for (const name of ['engine', scene.bed, ...scene.animals, scene.animals.length && 'bell']) {
        if (name) load(name);
      }
    }
    if (!background && buffers.get(scene.bed)) background = start(scene.bed, true);
  }

  function play(name) {
    if (!current || voice || !buffers.get(name)) return false;
    if (name === 'engine') {
      if (ctx.currentTime < nextEngine) return false;
      nextEngine = ctx.currentTime + 15 + Math.random() * 6;
    }
    const track = voice = start(name, false);
    track.source.onended = () => { if (voice === track) voice = null; };
    return true;
  }

  function duck() {
    const t = ctx.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setTargetAtTime(0.32, t, 0.025);
    bus.gain.setTargetAtTime(1, t + 0.42, 0.22);
  }
  // Si falta la muestra se omite ese turno. Solo se reintenta si el tren está sonando.
  function animal(kind) {
    if (voice) return false;
    play(kind);
    return true;
  }
  return { tick, stop, play, animal, duck };
}
