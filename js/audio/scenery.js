// Ambientes por nivel. El clima se superpone a menor volumen y cambia durante la partida, igual que en la pantalla.
const PLACES = ['sea', 'field', 'vine', 'village', 'forest', 'lake', 'sand', 'autumn',
  'canyon', 'snow', 'ice', 'lava', 'night', 'aurora', 'sky'];
const WEATHER = { storm: 'storm', rain: 'rain', sand: 'sand', snowfall: 'snow', blizzard: 'ice', hail: 'rain', wind: 'autumn', ash: 'sand', northern: 'aurora' };
export function soundscape(land, level) {
  const animals = Object.keys(land.animals ?? {});
  const bed = PLACES[level];
  const calm = level === 0 ? 'gull' : null, of = (kind) => { const detail = WEATHER[kind] ?? calm; return detail === bed ? null : detail; };
  const skies = land.skies ?? [land.weather];
  // `others`: los que faltan, para tenerlos cargados antes de que toque.
  return { bed, animals, detail: of(skies[0]), others: [...new Set(skies.map(of))], change(kind) { this.detail = of(kind); } };
}

export function createScenery(ctx, output, trains) {
  const buffers = new Map(), bus = ctx.createGain();
  bus.connect(output);
  let current = null, background = null, detail = null, sounding = null, voice = null, nextEngine = 0;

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

  function start(name, loop, level = .15) {
    const source = ctx.createBufferSource(), volume = ctx.createGain();
    source.buffer = buffers.get(name);
    source.loop = loop;
    if (!loop) source.playbackRate.value = 0.94 + Math.random() * 0.12;
    volume.gain.value = loop ? 0 : name === 'bell' ? 0.42 : 0.68;
    if (loop) volume.gain.setTargetAtTime(level * (['night', 'sky', 'field'].includes(name) ? .55 : 1), ctx.currentTime, 0.35);
    if (name === 'station') volume.gain.value = .22;
    source.connect(volume).connect(name === 'engine' ? trains : bus);
    source.start();
    return { source, volume };
  }

  function stop() {
    for (const track of [background, detail, voice]) {
      if (!track) continue;
      track.volume.gain.setTargetAtTime(0, ctx.currentTime, 0.025);
      track.source.stop(ctx.currentTime + 0.15);
    }
    current = background = detail = sounding = voice = null;
    nextEngine = 0;
  }

  function tick(scene) {
    if (scene !== current) {
      stop();
      current = scene;
      for (const name of ['engine', 'station', scene.bed, ...scene.others, ...scene.animals, scene.animals.length && 'bell']) {
        if (name) load(name);
      }
    }
    if (!background && buffers.get(scene.bed)) background = start(scene.bed, true, scene.detail ? .12 : .16);
    if (detail && sounding !== scene.detail) { // cambió el clima: el sonido de antes se va despacio
      detail.volume.gain.setTargetAtTime(0, ctx.currentTime, 1.1);
      detail.source.stop(ctx.currentTime + 5);
      detail = null;
    }
    if (!detail && buffers.get(scene.detail)) { detail = start(scene.detail, true, .105); sounding = scene.detail; }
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
  /** Un animal en la vía llama ya, aunque otro sonido del paisaje esté a medias. */
  function call(kind) {
    if (current && buffers.get(kind)) start(kind, false).volume.gain.value = 1;
  }
  let platform;
  function station(on) {
    if (platform) {
      platform.volume.gain.setTargetAtTime(0, ctx.currentTime, .04);
      platform.source.stop(ctx.currentTime + .2);
      platform = null;
    }
    if (on && buffers.get('station')) {
      const track = platform = start('station', false);
      track.source.onended = () => { if (platform === track) platform = null; };
    }
  }
  return { tick, stop, play, animal, call, duck, station };
}
