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
test('las versiones y los climas vistos van por modo, y los de Normal de antes se conservan', async () => {
  const { loadRecent, saveRecent } = await import('../js/app/storage.js');
  assert.deepEqual(loadRecent('versiones', 'normal', 0), [0]); // ya tenía un récord en ese nivel
  assert.deepEqual(loadRecent('versiones', 'experto', 0), []);
  saveRecent('versiones', 'experto', 0, [2]); saveRecent('versiones', 'normal', 0, [1, 0]);
  assert.deepEqual(loadRecent('versiones', 'experto', 0), [2]); assert.deepEqual(loadRecent('versiones', 'normal', 0), [1, 0]);
  assert.deepEqual(loadRecent('climas', 'experto', 0), []);
});
test('los modos se abren en orden: Difícil al completar Normal y Experto al completar Difícil, contando lo ya completado antes', async () => {
  const { openModes } = await import('../js/app/storage.js'), order = ['normal', 'dificil', 'experto'], old = box.get('cambiavia.subida');
  const open = (saved) => { box.set('cambiavia.subida', JSON.stringify(saved)); return openModes(order, 14).join(); };
  const won = { 14: { trains: 28, passed: true } };
  assert.equal(open({}), 'normal');
  assert.equal(open({ normal: { 13: { trains: 26, passed: true }, 14: { trains: 20, passed: false } } }), 'normal', 'llegar al 15 no basta');
  assert.equal(open({ normal: won }), 'normal,dificil', 'terminado antes de contar corazones');
  assert.equal(open({ cima: { normal: 0 } }), 'normal,dificil');
  assert.equal(open({ cima: { normal: 2, dificil: 4 } }), 'normal,dificil,experto');
  assert.equal(open({ dificil: { 5: { trains: 9, passed: true } } }), 'normal', 'haberlo jugado sin completar Normal no lo abre');
  assert.equal(open({ dificil: won }), 'normal,dificil,experto', 'lo ya completado sigue abierto');
  box.set('cambiavia.subida', old);
});
