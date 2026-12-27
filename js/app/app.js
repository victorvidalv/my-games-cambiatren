import { menuView } from '../ui/menu.js';
import { readyView, overView, practiceView, stopView, tripView } from '../ui/ready.js';
import { awardsView, wonDialog, wonNotice } from '../ui/awards.js';
import { dailyDialog, shareButton, shareText, resultText } from '../ui/daily.js';
import { installButton } from '../ui/install.js';
import { versionSign } from '../ui/version.js';
import { practiceDialog } from '../ui/dialogs.js';
import { hasPlayed, loadRecords, saveResult, loadMode, saveMode, loadClimb, saveClimb, openModes, loadRecent, saveRecent, saveReach, saveDeeds, grantAwards, loadAwards, loadPrizes, markShown, loadTrips, saveTrip, isUpdated } from './storage.js';
import { playLevel } from './play.js';
import { MAPS, MODES, levelDef, nameOf, versionsOf } from '../engine/levels.js';
import { landscape } from '../ui/landscapes.js';
import { pickTrack } from '../ui/track-paint.js';
import { pickColors } from '../engine/colors.js';
import { pickVersion, playedVersion } from '../engine/versions.js';
import { pickDesign } from '../engine/awards.js';
import { dailyTrip, dayOf } from '../engine/daily.js';
import { LIVES } from '../engine/game.js';
import { fx, music } from '../audio/index.js';
import { updateMoment } from './update.js';
import { VERSION } from '../version.js';

/** Lo que se avisa en la pausa: qué se pierde al salir. */
const LEAVE = { climb: 'Si sales, la próxima vez partes del nivel 1.', daily: 'Si sales, este viaje no se guarda. Puedes empezarlo de nuevo.' };

/**
 * La torre se sube siempre desde el nivel 1. Hay 5 vidas para toda la subida; al perderlas se vuelve a empezar y quedan los récords. Al terminarla se guarda con cuántos corazones perdidos.
 * Aparte están la práctica (un solo nivel ya superado, con sus 5 vidas) y el viaje del día (tres niveles, ver js/engine/daily.js). Ninguno de los dos cuenta como subida.
 */
export function startApp(root) {
  const asked = new URLSearchParams(location.search), testing = asked.has('prueba');
  /** Los modos que se pueden jugar. Con ?prueba en la dirección están todos, para poder probarlos. */
  const open = () => (testing ? Object.keys(MODES) : openModes(Object.keys(MODES), MAPS.length - 1));
  let mode = loadMode();
  if (!open().includes(mode)) mode = open().at(-1);
  const show = (view) => { view.classList.add('enter'); root.replaceChildren(view); root.querySelector('.btn.play').focus({ preventScroll: true }); };
  const install = installButton(root, hasPlayed), version = versionSign(isUpdated(VERSION));
  const menu = (enter = true) => {
    music(0, true);
    const climbs = Object.fromEntries(Object.keys(MODES).map((m) => [m, { lost: loadClimb(m), reached: Math.max(0, ...Object.keys(loadRecords(m)).map((l) => Number(l) + 1)) }]));
    const awards = loadAwards(), records = loadRecords(mode);
    const view = menuView(mode, records, climbs, open(), {
      onPlay: () => climb(),
      onMode: (m) => { mode = m; saveMode(m); menu(false); root.querySelector('.modes :checked')?.focus(); },
      onLevel: (level) => practiceDialog(root, { level, name: nameOf(level, mode), best: records[level].lost, onPlay: () => practice(level) }),
      onDaily: () => dailyDialog(root, { day: dayOf(), mode, trips: loadTrips(), link: location.origin + location.pathname, onPlay: () => daily() }),
      onAwards: () => show(awardsView(loadAwards(), { onBack: () => menu() })),
      today: !!loadTrips()[mode]?.[dayOf()]?.passed, awards: { won: awards.filter((a) => a.day).length, total: awards.length }, install, version,
    });
    view.classList.toggle('enter', enter);
    root.replaceChildren(view);
    updateMoment('now');
  };
  const isNew = () => Object.keys(MODES).every((m) => !loadRecords(m)[0]);
  /** Lo que toca en un nivel: su versión, sus colores, sus climas y los diseños de la vía, los trenes y las estaciones, distintos de los últimos. Con ?prueba&version=B se puede pedir una versión, y con &via=, &tren= y &estacion=, un diseño. */
  const want = testing ? 'ABC'.indexOf(asked.get('version') || '-') : -1;
  let last = { paints: [], weather: undefined, via: undefined, tren: undefined, estacion: undefined };
  /** Los diseños de un nivel en ese lugar, entre los de siempre y los desbloqueados. */
  const dress = (land) => {
    const pick = (kind) => { const { won, fresh } = loadPrizes(kind); return pickDesign(['clasica', ...won], last[kind], fresh, Math.random); }, tracks = loadPrizes('via');
    const chosen = { via: pickTrack(land, last.via, Math.random, tracks.won, tracks.fresh), tren: pick('tren'), estacion: pick('estacion') };
    if (testing) for (const kind of Object.keys(chosen)) chosen[kind] = asked.get(kind) || chosen[kind];
    last = { ...last, ...chosen };
    return { track: chosen.via, loco: chosen.tren, house: chosen.estacion };
  };
  const draw = (level) => {
    const boards = versionsOf(level, mode), version = want >= 0 ? Math.min(want, boards.length - 1) : pickVersion(loadRecent('versiones', mode, level), boards.length, Math.random);
    const extra = loadPrizes('color'), paints = pickColors(boards[version], last.paints, Math.random, extra.won, extra.fresh), roll = () => Math.floor(Math.random() * 1e9);
    let sky = roll();
    for (let i = 0; i < 6 && landscape(level, { mode, version, sky }).weather === last.weather; i++) sky = roll(); // que no parta con el mismo clima que el nivel anterior
    const land = landscape(level, { mode, version, sky });
    last = { ...last, paints, weather: land.weather };
    return { mode, version, paints, sky, ...dress(land) };
  };

  const FRESH = { lives: LIVES, streak: 0, best: 0 };
  const climb = () => play({ kind: 'climb', ...FRESH, level: 0, face: draw(0) });
  const practice = (level) => play({ kind: 'practice', ...FRESH, level, face: draw(level) });
  /** El viaje es igual para todos: tableros, colores y climas salen de la fecha. Los diseños son los de cada uno. */
  const daily = () => {
    const day = dayOf(), stops = dailyTrip(day, mode).map(({ level, ...face }) => ({ level, face: { mode, ...face, ...dress(landscape(level, { mode, ...face })) } }));
    play({ kind: 'daily', ...FRESH, ...stops[0], day, stops, at: 0, hits: 0, total: stops.reduce((sum, { level }) => sum + levelDef(level, mode).trains, 0) });
  };
  const restart = { climb: () => climb(), practice: ({ level }) => practice(level), daily: () => daily() };

  /** Juega un nivel. `run`: de qué se trata (subida, práctica o viaje) y cómo va. */
  function play(run) {
    const { kind, level, face, lives } = run;
    updateMoment('never');
    fx('transition');
    if (kind !== 'daily') saveRecent('versiones', mode, level, playedVersion(loadRecent('versiones', mode, level), versionsOf(level, mode).length, face.version));
    markShown([['via', face.track], ['tren', face.loco], ['estacion', face.house], ...face.paints.map((c) => ['color', c])]);
    playLevel(root, {
      level, face, mode, lives, streak: run.streak, bestStreak: run.best, best: kind === 'daily' ? 0 : loadRecords(mode)[level]?.trains ?? 0, teach: kind === 'climb' && level === 0 && isNew(), leave: LEAVE[kind],
      onMenu: () => menu(), onRestart: () => restart[kind](run),
      onEnd: (result, deeds) => {
        saveDeeds(result, deeds);
        music(level, true);
        fx(result.passed ? 'win' : 'lose', { level });
        const view = finish[kind](run, result), won = grantAwards();
        if (result.passed) fx('arriving'); else updateMoment('away');
        show(view);
        if (won.length) { fx('award'); view.append(wonNotice(root, won)); }
      },
    });
  }
  const after = (run, result, next) => ({ ...run, ...next, lives: result.lives, streak: result.streak, best: result.best });
  /** Qué se guarda y qué pantalla viene al terminar un nivel. */
  const finish = {
    climb(run, result) {
      const { level, face } = run, were = open(), record = saveResult(mode, level, result), top = result.passed && level === MAPS.length - 1, lost = LIVES - result.lives;
      if (result.passed) saveReach(mode, level, lost);
      const before = top ? saveClimb(mode, lost) : null;
      const opened = open().find((m) => !were.includes(m));
      if (top && !lost) fx('perfect', { level });
      else if (record) fx('record');
      if (!result.passed) return overView({ level, face, result, record, onRestart: () => climb(), onMenu: () => menu() });
      const next = top ? null : draw(level + 1);
      return readyView({ level, face: next, mode, lives: result.lives, before, opened: opened && MODES[opened].label, streak: result.streak, best: result.best, onLeave: () => fx('leaving'), onNext: () => play(after(run, result, { level: level + 1, face: next })), onMenu: () => menu() });
    },
    practice(run, result) {
      if (saveResult(mode, run.level, result)) fx('record');
      return practiceView({ level: run.level, face: run.face, result, onAgain: () => practice(run.level), onMenu: () => menu() });
    },
    daily(run, result) {
      const hits = run.hits + result.hits, at = run.at + 1, next = run.stops[at];
      if (result.passed && next) return stopView({ stop: at + 1, stops: run.stops.length, ...next, mode, lives: result.lives, streak: result.streak, onLeave: () => fx('leaving'), onNext: () => play(after(run, result, { ...next, at, hits })), onMenu: () => menu() });
      const trip = { hits, total: run.total, lost: LIVES - result.lives, passed: result.passed };
      saveTrip(mode, run.day, trip);
      if (trip.passed && !trip.lost) fx('perfect', { level: run.level });
      return tripView({ level: run.level, face: run.face, trip, text: resultText(trip), miss: result.miss, lives: result.lives, share: shareButton(shareText(run.day, mode, trip, location.origin + location.pathname)), onAgain: () => daily(), onMenu: () => menu() });
    },
  };
  root.addEventListener('click', (e) => { if (e.target.closest('.btn, .floor-go, .won-notice')) fx('tap'); });
  // Quien ya jugaba antes de que hubiera logros recibe ahora los que se pueden comprobar.
  const owed = grantAwards();
  menu();
  if (owed.length) wonDialog(root, owed, owed.length > 1 ? `Ya tenías ${owed.length} logros` : 'Ya tenías un logro');
}
