/** Los logros, los premios y el viaje del día. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { AWARDS, earned, prizes, progress, pickDesign } from '../js/engine/awards.js';
import { best, better, dailyTrip, dayOf } from '../js/engine/daily.js';
import { EXTRA } from '../js/engine/colors.js';
import { MAPS, MODES, versionsOf } from '../js/engine/levels.js';
import { landscape } from '../js/ui/landscapes.js';
import { PEOPLE, whoIs } from '../js/ui/rescue.js';
import { TRACKS, OPEN_TRACKS } from '../js/ui/track-paint.js';
import { LOCOS } from '../js/ui/train-view.js';
import { HOUSES } from '../js/ui/buildings.js';
import { shareText } from '../js/ui/daily.js';
import { createRng } from '../js/engine/rng.js';

const KEY = 'cambiavia.subida', box = new Map();
globalThis.localStorage = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) };
const store = await import('../js/app/storage.js');
const start = (saved = {}) => box.set(KEY, JSON.stringify(saved));
const ids = (list) => list.map((a) => a.id);
const NONE = { close: 0, saved: [], signal: false, braked: false, skies: [null] };
const order = Object.keys(MODES);

test('cada logro es distinto y cada diseño se desbloquea con uno solo', () => {
  assert.equal(new Set(ids(AWARDS)).size, AWARDS.length);
  assert.equal(new Set(AWARDS.map((a) => a.text)).size, AWARDS.length);
  const won = (kind) => AWARDS.filter((a) => a.prize?.kind === kind).map((a) => a.prize.name).sort(), extra = (all) => Object.keys(all).filter((n) => n !== 'clasica').sort();
  assert.deepEqual(won('via'), Object.keys(TRACKS).filter((n) => !OPEN_TRACKS.includes(n)).sort());
  assert.deepEqual(won('tren'), extra(LOCOS)); assert.deepEqual(won('estacion'), extra(HOUSES)); assert.deepEqual(won('color'), [...EXTRA].sort());
});
test('sin haber jugado no hay ninguno', () => {
  assert.deepEqual(earned({}), []);
  for (const a of AWARDS) assert.equal(progress(a, {}), 0, a.id);
});
test('quien ya jugaba recibe solo los que se pueden comprobar, una sola vez', () => {
  const levels = Object.fromEntries(MAPS.map((_, i) => [i, { trains: 18, passed: true, lost: i ? 0 : 1 }]));
  start({ normal: levels, cima: { normal: 1 } });
  assert.deepEqual(ids(store.grantAwards()), ['normal-5', 'normal-10', 'normal-fin', 'normal-10-una', 'normal-fin-una', 'trenes-250']);
  assert.deepEqual(store.grantAwards(), []);
  assert.deepEqual(store.loadPrizes('tren'), { won: ['franja'], fresh: ['franja'] });
  store.markShown([['tren', 'franja']]); assert.deepEqual(store.loadPrizes('tren'), { won: ['franja'], fresh: [] });
  start({ normal: { 14: { trains: 28, passed: true } } });
  assert.deepEqual(ids(store.grantAwards()), ['normal-fin'], 'terminado antes de contar corazones');
});
test('las vidas perdidas se miden al pasar el nivel subiendo desde el 1', () => {
  start(); store.saveReach('normal', 4, 1); assert.ok(!ids(store.grantAwards()).includes('normal-5-sin'));
  store.saveReach('normal', 4, 0); store.saveReach('normal', 4, 3); assert.deepEqual(ids(store.grantAwards()), ['normal-5-sin']);
  store.saveReach('normal', 9, 2); assert.deepEqual(store.grantAwards(), []);
  store.saveReach('normal', 9, 1); assert.deepEqual(ids(store.grantAwards()), ['normal-10-una']);
  assert.deepEqual(ids(earned({ cima: { dificil: 0 } })), ['fin', '5-sin', '10-una', 'fin-una', 'perfecta'].map((x) => `dificil-${x}`));
});
test('lo que se hace en cada nivel se va sumando', () => {
  start();
  store.saveDeeds({ hits: 10, best: 10, passed: true }, { ...NONE, close: 2, saved: ['boy', 'cow'], signal: true, skies: ['rain', null, 'fog'] }, '2026-12-27');
  store.saveDeeds({ hits: 5, best: 3, passed: false }, { ...NONE, saved: ['boy'], signal: true, skies: ['sun'] }, '2026-12-27');
  store.saveDeeds({ hits: 12, best: 8, passed: true }, { ...NONE, signal: true, braked: true }, '2026-12-28');
  const { suma } = JSON.parse(box.get(KEY));
  assert.deepEqual(suma, { trenes: 27, racha: 10, justos: 2, rescates: 3, salvados: { boy: true, cow: true }, climas: { rain: true, clear: true, fog: true }, sinSemaforo: 1, dias: { n: 2, ultimo: '2026-12-28' } });
});
test('se pueden ganar todos: hay 16 climas y las cuatro personas aparecen, sin salir del modo Difícil', () => {
  const skies = new Set(), people = new Set();
  for (const mode of order.slice(0, 2)) for (let level = 0; level < MAPS.length; level++) versionsOf(level, mode).forEach((board, version) => {
    for (let sky = 0; sky < 60; sky++) landscape(level, { mode, version, sky }).skies.forEach((k) => skies.add(k));
    if (board.rescue) for (let id = 0; id < 20; id++) people.add(whoIs(landscape(level, { mode, version }), id));
  });
  assert.equal(skies.size, AWARDS.find((a) => a.id === 'climas').goal);
  for (const who of Object.keys(PEOPLE)) assert.ok(people.has(who), who);
});
test('el sorteo de diseños no repite el último y estrena primero lo recién ganado', () => {
  const rng = createRng(5);
  for (let i = 0; i < 50; i++) assert.notEqual(pickDesign(['a', 'b', 'c'], 'b', [], rng), 'b');
  assert.equal(pickDesign(['a', 'b', 'c'], 'a', ['c'], rng), 'c'); assert.equal(pickDesign(['a'], 'a', [], rng), 'a');
  assert.deepEqual(prizes({ logros: { 'normal-5': '2026-12-27' } }, 'via'), ['menta']);
});
test('el viaje del día es igual para la misma fecha, va de menor a mayor y cambia de un día a otro', () => {
  const seen = new Set();
  for (let i = 0; i < 200; i++) for (const mode of order) {
    const day = dayOf(new Date(2027, 0, 1 + i)), trip = dailyTrip(day, mode);
    assert.deepEqual(trip, dailyTrip(day, mode));
    assert.deepEqual(trip.map((s) => Math.floor(s.level / 5)), [0, 1, 2]);
    for (const { level, version, paints } of trip) { assert.ok(versionsOf(level, mode)[version]); assert.ok(!paints.some((c) => EXTRA.includes(c)), 'nadie tiene un color que otro no'); }
    seen.add(JSON.stringify(trip));
  }
  assert.equal(seen.size, 600);
});
test('de cada día queda el mejor viaje, y no toca los récords ni abre modos', () => {
  start();
  const bad = { hits: 20, total: 60, lost: 5, passed: false }, ok = { hits: 57, total: 60, lost: 3, passed: true }, top = { hits: 60, total: 60, lost: 0, passed: true };
  assert.ok(better(ok, bad) && better(top, ok) && !better(ok, top) && !better(ok, ok));
  store.saveTrip('normal', '2026-12-27', ok); store.saveTrip('normal', '2026-12-27', bad); store.saveTrip('dificil', '2026-12-27', top);
  assert.deepEqual(store.loadTrips().normal['2026-12-27'], ok);
  assert.deepEqual(best(store.loadTrips()), [{ day: '2026-12-27', ...top }]);
  assert.deepEqual(ids(store.grantAwards()), ['viaje-1', 'viaje-limpio']);
  assert.deepEqual(store.openModes(order, 14), ['normal']); assert.deepEqual(store.loadRecords('normal'), {});
});
test('el texto para compartir dice el día y el resultado', () => {
  assert.equal(shareText('2026-12-27', 'normal', { hits: 58, total: 60, lost: 2, passed: true }, 'https://juego/'), 'cambiaTREN! Viaje del día, 27 de diciembre, Normal\n❤️❤️❤️🤍🤍\n58 de 60 trenes, 3 de 5 vidas. ¿Me ganas?\nhttps://juego/');
});
