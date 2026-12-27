/** Los colores de la vía: cambian de un nivel a otro, y nunca se confunden con los trenes ni se pierden en el suelo. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { COLORS } from '../js/engine/colors.js';
import { createRng } from '../js/engine/rng.js';
import { PAINT } from '../js/ui/paint.js';
import { TRACKS, tracksOn, pickTrack, trackStyle } from '../js/ui/track-paint.js';
import { landscape } from '../js/ui/landscapes.js';
import { readFileSync } from 'node:fs';
import { apart } from './vista.js';

const LANDS = ['normal', 'dificil', 'experto'].flatMap((mode) => Array.from({ length: 45 }, (_, i) => {
  const level = i % 15, version = Math.floor(i / 15);
  return { name: `${mode} ${level + 1} ${'ABC'[version]}`, land: landscape(level, { mode, version }) };
}));

test('el balasto se distingue de todos los trenes, también con daltonismo tanto como el de siempre', () => {
  const least = (bed, sight) => Math.min(...COLORS.map((c) => apart(bed, PAINT[c].fill, sight)));
  for (const [name, { bed }] of Object.entries(TRACKS)) {
    assert.ok(least(bed, 'comun') >= 18, `${name}: ${least(bed, 'comun').toFixed(1)}`);
    for (const sight of ['protanopia', 'deuteranopia']) assert.ok(least(bed, sight) >= least(TRACKS.acero.bed, 'protanopia') - 1, `${name}, ${sight}: ${least(bed, sight).toFixed(1)}`);
  }
});
test('en la vía se ven los durmientes y los rieles', () => {
  for (const [name, { bed, tie, rail }] of Object.entries(TRACKS)) {
    assert.ok(apart(bed, tie, 'comun') >= 17, `${name}: durmientes`);
    assert.ok(apart(bed, rail, 'comun') >= 35 && apart(tie, rail, 'comun') >= 8, `${name}: rieles`);
  }
});
test('en cada paisaje hay para elegir, y ninguna se pierde en el suelo', () => {
  const seen = new Set();
  for (const { name, land } of LANDS) {
    const can = tracksOn(land); can.forEach((c) => seen.add(c));
    assert.ok(can.length >= 2, `${name}: ${can}`);
    for (const c of can) assert.ok(apart(TRACKS[c].bed, land.ground, 'comun') >= 9, `${name}: ${c}`);
  }
  assert.deepEqual([...seen].sort(), Object.keys(TRACKS).sort());
});
test('nunca se repite la del nivel anterior', () => {
  const rng = createRng(3); let last;
  for (let i = 0; i < 900; i++) { const { land } = LANDS[(i * 7) % LANDS.length], now = pickTrack(land, last, rng); assert.notEqual(now, last); assert.ok(tracksOn(land).includes(now)); last = now; }
});
test('los dibujos que explican usan la vía de siempre', () => {
  const css = readFileSync(new URL('../css/game.css', import.meta.url), 'utf8').replaceAll(' ', '');
  for (const rule of trackStyle('acero').split(';')) assert.ok(css.includes(`${rule};`), rule);
});
