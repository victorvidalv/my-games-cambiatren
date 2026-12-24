/** Récord de la subida completa: se guarda por modo la que perdió menos corazones, sin tocar los récords de antes. */
import test from 'node:test';
import assert from 'node:assert/strict';
const box = new Map([['cambiavia.subida', JSON.stringify({ elegido: 'dificil', normal: { 0: { trains: 10, passed: true } }, visto: { shop: true } })]]);
globalThis.localStorage = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) };
const { loadClimb, saveClimb, loadRecords, saveResult, loadMode, seenLesson } = await import('../js/app/storage.js');

test('solo mejora con menos corazones perdidos, y cada modo lleva el suyo', () => {
  assert.equal(loadClimb('normal'), null);
  assert.equal(saveClimb('normal', 3), null); assert.equal(loadClimb('normal'), 3);
  assert.equal(saveClimb('normal', 4), 3); assert.equal(loadClimb('normal'), 3);
  assert.equal(saveClimb('normal', 0), 3); assert.equal(loadClimb('normal'), 0);
  assert.equal(saveClimb('normal', 1), 0); assert.equal(loadClimb('normal'), 0);
  assert.equal(loadClimb('dificil'), null);
});
test('los récords, el modo elegido y las novedades vistas siguen ahí', () => {
  assert.equal(loadRecords('normal')[0].trains, 10); assert.equal(loadMode(), 'dificil'); assert.ok(seenLesson('shop'));
});
test('cada nivel guarda la vez que se perdieron menos corazones, solo si se pasó', () => {
  const lost = () => loadRecords('normal')[0].lost;
  assert.equal(lost(), undefined);
  saveResult('normal', 0, { hits: 4, passed: false, misses: 5 }); assert.equal(lost(), undefined);
  saveResult('normal', 0, { hits: 8, passed: true, misses: 2 }); assert.equal(lost(), 2);
  saveResult('normal', 0, { hits: 7, passed: true, misses: 3 }); assert.equal(lost(), 2);
  saveResult('normal', 0, { hits: 9, passed: false, misses: 1 }); assert.equal(lost(), 2);
  saveResult('normal', 0, { hits: 10, passed: true, misses: 0 }); assert.equal(lost(), 0);
  assert.equal(loadRecords('normal')[0].trains, 10);
});
