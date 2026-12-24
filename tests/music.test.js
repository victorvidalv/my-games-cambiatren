import test from 'node:test';
import assert from 'node:assert/strict';
import { THEMES, barNotes } from '../js/audio/themes.js';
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
test('no hay dos melodías iguales y cada una se repite igual', () => {
  const lead = (id) => [2, 3, 4, 5, 6, 7].map((b) => barNotes(id, b).filter((n) => n.gain === 0.17).map((n) => `${n.slot}:${n.midi}`).join()).join('|');
  assert.equal(new Set(THEMES.map((_, i) => lead(i))).size, THEMES.length);
  assert.equal(lead(4), lead(4));
});

test('el ambiente de locomotora suena a veces, suave y sin repetir seguido', async () => {
  const { createAmbience, TRAIN } = await import('../js/audio/train.js');
  const heard = [], ambience = createAmbience((name, { gain }) => heard.push({ name, gain, at: now }));
  let now = 0;
  for (; now < 600; now += 0.1) ambience(now);
  assert.ok(heard.length >= 24 && heard.length <= 56, `${heard.length} en diez minutos`);
  heard.forEach((s, i) => { assert.ok(s.name in TRAIN && s.gain <= 0.36); if (i) assert.ok(s.name !== heard[i - 1].name && s.at - heard[i - 1].at > 10); });
});
