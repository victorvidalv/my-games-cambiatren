import { stereo } from './rails.js';

// Ambientes por nivel. El clima se superpone a menor volumen y cambia durante la partida, igual que en la pantalla.
const PLACES = ['sea', 'field', 'vine', 'village', 'forest', 'lake', 'sand', 'autumn',
  'canyon', 'snow', 'ice', 'lava', 'night', 'aurora', 'sky'];
const WEATHER = {
  storm: 'storm', rain: 'rain', sand: 'sandstorm', snowfall: 'flurries', blizzard: 'blizzard',
  hail: 'hail', wind: 'wind', ash: 'ash', northern: 'northern', sun: 'sun', clouds: 'clouds',
  petals: 'petals', rainbow: 'rainbow', meteors: 'meteors', fog: 'mist',
};
const quiet = new Set(['night', 'sky', 'field', 'owl', 'fog', 'northern', 'hail', 'flurries', 'sun']);

function place(land, level, cold) {
  if (level === 3 && land.life?.includes('boat')) return 'harbor';
  if (cold && (level < 9 || land.props?.house)) return 'pines';
  if ([1, 4, 8].includes(level) && land.life?.includes('ripple')) return 'brook';
  if (land.dark && [1, 2, 3, 4, 7].includes(level)) return 'owl';
  if ([2, 3, 5].includes(level) && land.props?.autumnTree) return 'autumn';
  if (level === 1 && land.marks === 'row') return 'meadow';
  if (level === 13 && land.life?.includes('ripple')) return 'lake';
  return PLACES[level];
}

export function soundscape(land, level) {
  const animals = Object.keys(land.animals ?? {});
  const cold = land.cold || land.air === 'snow', bed = place(land, level, cold);
  function of(kind) {
    if (kind === 'fog' && (level === 0 || bed === 'harbor')) return 'fog';
    if (kind === 'sun') {
      if (level === 0) return 'gull';
      if (cold || level === 14) return 'clear';
    }
    return WEATHER[kind] ?? null;
  }
  const skies = land.skies ?? [land.weather];
  const rate = land.dark ? .93 : cold ? .97 : 1;
  return { bed, rate, animals, detail: of(skies[0]), others: [...new Set(skies.map(of))], change(kind) { this.detail = of(kind); } };
}

export function createScenery(ctx, output, trains) {
  const active = new Set(), buffers = new Map(), bus = ctx.createGain();
  bus.connect(output);
  let current = null, background = null, detail = null, sounding = null, voice = null, nextEngine = 0;

  // Dos decodificaciones en paralelo como máximo. Al cambiar de mapa
  // se descarta la cola anterior y se da prioridad al clima visible.
  let pendingNames = [], decoding = 0;
  function pump() {
    while (decoding < 2 && pendingNames.length) {
      const name = pendingNames.shift();
      if (!name || buffers.has(name)) continue;
      decoding++;
      load(name).finally(() => { decoding--; pump(); });
    }
  }
  async function load(name) {
    const pending = {};
    buffers.set(name, pending);
    try {
      const response = await fetch(new URL('./samples/' + name + '.mp3', import.meta.url));
      if (!response.ok) throw Error();
      const data = await response.arrayBuffer();
      if (buffers.get(name) !== pending) return;
      const audio = await ctx.decodeAudioData(data);
      if (buffers.get(name) === pending) buffers.set(name, audio);
    } catch {
      if (buffers.get(name) === pending) buffers.delete(name); // Reintentar al cambiar de paisaje. Los efectos sintetizados siguen activos.
    }
  }

  const ready = name => buffers.get(name)?.duration;
  const bedGain = scene => scene.detail ? .12 : .16;
  const trim = name => quiet.has(name) ? .55 : 1;
  function start(name, loop, level = .15, pan = null) {
    const source = ctx.createBufferSource(), volume = ctx.createGain();
    source.buffer = buffers.get(name);
    source.loop = loop;
    source.playbackRate.value = loop ? current.rate : .94 + Math.random() * .12;
    volume.gain.value = loop ? 0 : name === 'bell' ? 0.42 : 0.68;
    if (loop) volume.gain.setTargetAtTime(level * trim(name), ctx.currentTime, .75);
    if (name === 'station') volume.gain.value = .22;
    source.connect(volume).connect(name === 'engine' ? trains : pan === null ? bus : stereo(ctx, output, pan));
    const track = { source, volume };
    active.add(track);
    source.onended = () => {
      active.delete(track);
      if (voice === track) voice = null;
      if (platform === track) platform = null;
      source.disconnect();
      volume.disconnect();
    };
    source.start(0, loop ? Math.random() * source.buffer.duration : 0);
    return track;
  }

  function stop() {
    for (const track of active) {
      if (track === platform) continue;
      active.delete(track);
      track.volume.gain.setTargetAtTime(0, ctx.currentTime, 0.025);
      track.source.stop(ctx.currentTime + 0.15);
    }
    current = background = detail = sounding = voice = null;
    pendingNames = [];
    nextEngine = 0;
  }

  function tick(scene) {
    if (scene !== current) {
      stop();
      current = scene;
      const needed = new Set([scene.bed, scene.detail, 'engine', ...scene.animals, ...scene.others, scene.animals.length && 'bell', 'station']);
      for (const name of buffers.keys()) if (!needed.has(name)) buffers.delete(name);
      pendingNames = [...needed];
      pump();
    }
    if (!background && ready(scene.bed)) background = start(scene.bed, true, bedGain(scene));
    if (sounding === scene.detail || (scene.detail && !ready(scene.detail))) return;
    if (detail) {
      detail.volume.gain.setTargetAtTime(0, ctx.currentTime, 1.1);
      detail.source.stop(ctx.currentTime + 5);
    }
    sounding = scene.detail;
    detail = sounding ? start(sounding, true, .105) : null;
    background?.volume.gain.setTargetAtTime(bedGain(scene) * trim(scene.bed), ctx.currentTime, 1);
  }

  function play(name) {
    if (!current || voice || !ready(name)) return false;
    if (name === 'engine') {
      if (ctx.currentTime < nextEngine) return false;
      nextEngine = ctx.currentTime + 15 + Math.random() * 6;
    }
    voice = start(name, false);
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
  function call(kind, pan = 0) {
    if (current && ready(kind)) start(kind, false, 0, pan).volume.gain.value = .57;
  }
  let platform;
  function station(on) {
    if (platform) {
      platform.volume.gain.setTargetAtTime(0, ctx.currentTime, .04);
      platform.source.stop(ctx.currentTime + .2);
      platform = null;
    }
    if (on && ready('station')) platform = start('station', false);
  }
  return { tick, stop, play, animal, call, duck, station };
}
