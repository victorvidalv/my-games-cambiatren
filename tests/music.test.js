import test from 'node:test';
import assert from 'node:assert/strict';
import { THEMES, INTRO, FORM, bar, barNotes } from '../js/audio/themes.js';
import { MAPS } from '../js/engine/levels.js';
import { LANDSCAPES } from '../js/ui/landscapes.js';

test('cada nivel tiene su música y su paisaje, con el mismo nombre', () => {
  assert.equal(THEMES.length, MAPS.length);
  assert.equal(LANDSCAPES.length, MAPS.length);
  MAPS.forEach((m, i) => assert.equal(m.name, THEMES[i].name));
});
test('todas las notas son de la escala y de un registro cómodo', () => {
  THEMES.forEach((theme, id) => {
    const allowed = new Set(theme.scale.map((s) => (theme.root + s) % 12));
    for (let bar = 0; bar < 32; bar++) for (const n of barNotes(id, bar)) {
      if (n.midi === undefined) continue;
      assert.ok(allowed.has(n.midi % 12), `${theme.name} compás ${bar}`);
      assert.ok(n.midi >= 28 && n.midi <= 96, `${theme.name}: ${n.midi}`);
    }
  });
});
test('cada compás está bien escrito y la melodía calza con su acorde', () => {
  THEMES.forEach((theme, id) => {
    for (const text of [...theme.a, theme.end, ...theme.b, theme.bass, theme.comp]) assert.equal(text.length, 8, `${theme.name}: ${text}`);
    assert.ok([8, 16].includes(theme.beat.length), theme.name);
    for (let at = 0; at < FORM; at++) {
      const { chord, notes } = bar(id, at);
      assert.ok(notes.length >= 2, `${theme.name} compás ${at + 1} casi vacío`);
      for (const n of notes) if (n.slot % 4 === 0) assert.ok([0, 2, 4].includes((((n.degree - chord) % 7) + 7) % 7), `${theme.name} compás ${at + 1}: ${n.degree} sobre ${chord}`);
      notes.forEach((n, i) => { if (i) assert.ok(Math.abs(n.degree - notes[i - 1].degree) <= 7, `${theme.name} compás ${at + 1}: salto grande`); });
    }
  });
});
test('las 15 melodías son distintas en notas y en ritmo, y más rápidas arriba', () => {
  const tune = (id, k) => Array.from({ length: FORM }, (_, at) => bar(id, at).notes.map((n) => n[k]).join()).join('|');
  for (const k of ['degree', 'slot']) assert.equal(new Set(THEMES.map((_, i) => tune(i, k))).size, THEMES.length, k);
  const pace = (from) => THEMES.slice(from, from + 5).reduce((sum, t) => sum + t.bpm, 0);
  assert.ok(pace(0) < pace(5) && pace(5) < pace(10));
});
test('la base parte sola, después entra la melodía y nunca deja de haber ritmo', () => {
  THEMES.forEach((theme, id) => {
    for (let i = 0; i < INTRO + FORM * 3; i++) {
      const parts = new Set(barNotes(id, i).map((n) => n.part));
      assert.equal(parts.has('lead'), i >= INTRO, theme.name);
      assert.ok(parts.has('drum') && parts.has('bass'), theme.name);
    }
  });
});

test('el ambiente de locomotora suena a veces, suave y sin repetir seguido', async () => {
  const { createAmbience, TRAIN } = await import('../js/audio/train.js');
  const heard = [], ambience = createAmbience((name, { gain }) => heard.push({ name, gain, at: now }));
  let now = 0;
  for (; now < 600; now += 0.1) ambience(now);
  assert.ok(heard.length >= 24 && heard.length <= 56, `${heard.length} en diez minutos`);
  heard.forEach((s, i) => { assert.ok(s.name in TRAIN && s.gain <= 0.36); if (i) assert.ok(s.name !== heard[i - 1].name && s.at - heard[i - 1].at > 10); });
});

test('el ambiente sigue la fauna y el clima del paisaje', async () => {
  const { soundscape } = await import('../js/audio/scenery.js');
  const { landscape } = await import('../js/ui/landscapes.js');
  const { createAmbience } = await import('../js/audio/train.js');
  const plain = ({ bed, detail, animals }) => ({ bed, detail, animals });
  assert.deepEqual(plain(soundscape({ ...landscape(0), skies: ['sun', 'fog', 'clouds'] }, 0)), { bed: 'sea', detail: 'gull', animals: [] });
  assert.equal(soundscape(landscape(1), 1).bed, 'field');
  const scene = soundscape({ ...landscape(2), skies: ['rain', 'sun', 'wind'] }, 2);
  assert.deepEqual(plain(scene), { bed: 'vine', detail: 'rain', animals: ['sheep'] });
  const calls = [];
  const tick = createAmbience((name, { kind }) => {
    if (name === 'animal') calls.push(kind);
  }, () => 0, scene.animals);
  for (let t = 0; t < 60; t++) tick(t);
  assert.deepEqual(calls, ['sheep', 'bell', 'sheep', 'bell']);
});

test('cada nivel tiene su ambiente y todos los climas se guardan sin conexión', async () => {
  const { soundscape } = await import('../js/audio/scenery.js');
  const { LANDSCAPES, landscape } = await import('../js/ui/landscapes.js');
  const { readFileSync } = await import('node:fs');
  const sw = readFileSync('sw.js', 'utf8'), beds = new Set();
  LANDSCAPES.forEach((land, level) => {
    for (let sky = 0; sky < 30; sky++) {
      const land = landscape(level, { sky }), scene = soundscape(land, level), { bed, detail } = scene;
      for (const kind of land.skies) { scene.change(kind); assert.ok(scene.others.includes(scene.detail), `${land.name}: ${kind}`); }
      beds.add(bed);
      assert.notEqual(bed, detail);
      for (const name of [bed, detail].filter(Boolean)) assert.ok(sw.includes(`js/audio/samples/${name}.mp3`), name);
    }
  });
  assert.equal(beds.size, 15);
});

test('el sonido sigue las coordenadas de la vía en horizontal y vertical', async () => {
  const { createGame, step, trainPoint } = await import('../js/engine/game.js');
  const { position } = await import('../js/audio/rails.js');
  const game = createGame({ level: 0 });
  for (let i = 0; i < 100 && !game.trains.length; i++) step(game, .05);
  const train = game.trains[0], { x, y } = trainPoint(game, train, 0);
  assert.equal(position(game, train, false), (x / game.net.cols - .5) * 1.6);
  assert.equal(position(game, train, true), (y / game.net.rows - .5) * 1.6);
});

test('las 135 variantes tienen muestras para cada cielo y el despejado quita la capa de clima', async () => {
  const { landscape, skiesOf } = await import('../js/ui/landscapes.js');
  const { soundscape } = await import('../js/audio/scenery.js');
  const { existsSync } = await import('node:fs');
  const kinds = new Set(), beds = new Set();
  for (const mode of ['normal', 'dificil', 'experto']) for (let version = 0; version < 3; version++) {
    LANDSCAPES.forEach((_, id) => {
      const land = landscape(id, { mode, version });
      const skies = skiesOf(id, land), scene = soundscape({ ...land, skies }, id);
      beds.add(scene.bed);
      for (const sky of skies) {
        scene.change(sky);
        assert.equal(scene.detail === null, sky === null);
        if (sky) kinds.add(sky);
        assert.ok(scene.others.includes(scene.detail));
        assert.notEqual(scene.detail, scene.bed);
      }
      for (const name of [scene.bed, ...scene.animals, ...scene.others].filter(Boolean)) {
        assert.ok(existsSync(new URL('../js/audio/samples/' + name + '.mp3', import.meta.url)), name);
      }
    });
  }
  assert.equal(kinds.size, 15);
  for (const bed of ['brook', 'harbor', 'pines', 'owl']) assert.ok(beds.has(bed), bed);
});

test('cada tema tiene una respuesta musical distinta y cabe en el compás', () => {
  THEMES.forEach(({ name }, id) => {
    assert.notDeepEqual(bar(id, 4).notes, bar(id, 0).notes, name);
    for (let i = 0; i < INTRO + FORM * 3; i++) {
      for (const n of barNotes(id, i)) assert.ok(n.slot >= 0 && n.slot < 8, name);
    }
  });
});

test('el cambio de lugar descarta cargas antiguas y la pausa corta también las colas del clima', async t => {
  const { createScenery, soundscape } = await import('../js/audio/scenery.js');
  const pending = [], sources = [];
  const gain = () => ({ gain: { setTargetAtTime() {} }, connect() {} });
  const ctx = {
    currentTime: 0, createGain: gain,
    decodeAudioData: async name => ({ name, duration: 14 }),
    createBufferSource() {
      const source = {
        playbackRate: {}, connect(node) { return node; },
        start() { sources.push(source); }, stop(time) { this.until = time; },
      };
      return source;
    },
  };
  t.mock.method(globalThis, 'fetch', url => new Promise(resolve => {
    const name = url.pathname.split('/').at(-1).split('.')[0];
    pending.push(() => resolve({ ok: true, arrayBuffer: async () => name }));
  }));
  const player = createScenery(ctx, gain(), gain());
  const old = soundscape({ skies: ['wind', 'storm'] }, 3);
  const scene = soundscape({ skies: ['rain', 'hail', null] }, 2);
  player.tick(old);
  player.tick(scene);
  assert.equal(pending.length, 2);
  for (let i = 0; i < 12 && pending.length; i++) {
    assert.ok(pending.length <= 2);
    pending.shift()();
    await new Promise(resolve => setImmediate(resolve));
  }
  assert.equal(pending.length, 0);
  player.tick(scene);
  scene.change('hail');
  player.tick(scene);
  scene.change(null);
  player.tick(scene);
  assert.deepEqual(sources.map(s => s.buffer.name), ['vine', 'rain', 'hail']);
  assert.equal(sources[1].until, 5);
  player.stop();
  assert.ok(sources.every(s => s.until <= .15));
});

test('las dos interpretaciones de cada nivel están en la copia sin conexión', async () => {
  const { passage } = await import('../js/audio/music.js');
  const { readFileSync, statSync } = await import('node:fs');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  THEMES.forEach((_, id) => {
    const name = 'js/audio/music/' + id + '.mp3';
    assert.ok(sw.includes(name));
    const first = passage(id, 0), repeat = passage(id, 1), alt = passage(id, 2);
    assert.equal(first.duration, (INTRO + FORM) * first.bar);
    assert.equal(repeat.duration, FORM * first.bar);
    assert.ok(alt.offset > first.offset + first.duration);
    assert.deepEqual(repeat, passage(id, 3));
    assert.deepEqual(alt, passage(id, 5));
    // MP3 a 80 kbit/s. Detecta cortes antes de que termine la segunda toma.
    assert.ok(statSync(new URL('../' + name, import.meta.url)).size >= (alt.offset + alt.duration) * 10000);
  });
});

test('solo arranca el último tema solicitado y cambiar volumen no lo reinicia', async t => {
  const { createPlayer } = await import('../js/audio/music.js');
  const starts = [], stops = [], pending = [];
  t.mock.method(globalThis, 'fetch', url => new Promise(resolve => {
    pending.push(() => resolve({ ok: true, arrayBuffer: async () => url.pathname }));
  }));
  const c = {
    currentTime: 0, decodeAudioData: async name => ({ name, duration: 90 }),
    createGain: () => ({ gain: { setTargetAtTime() {} }, connect() {}, disconnect() {} }),
    createBufferSource: () => ({
      connect() {}, start() { starts.push(this.buffer.name); }, stop() { stops.push(this.buffer.name); },
    }),
  };
  const player = createPlayer(c, {});
  player.play(1);
  player.play(5);
  pending.reverse().forEach(finish => finish());
  await new Promise(resolve => setImmediate(resolve));
  player.play(5);
  player.play(null);
  assert.equal(starts.length, 1);
  assert.ok(starts[0].endsWith('/5.mp3'));
  assert.deepEqual(stops, starts);
});
