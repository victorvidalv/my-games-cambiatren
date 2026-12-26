import { menuView } from '../ui/menu.js';
import { readyView, overView } from '../ui/ready.js';
import { loadRecords, saveResult, loadMode, saveMode, loadClimb, saveClimb, openModes, loadRecent, saveRecent } from './storage.js';
import { playLevel } from './play.js';
import { MAPS, MODES, versionsOf } from '../engine/levels.js';
import { SKIES } from '../ui/landscapes.js';
import { pickVersion, playedVersion } from '../engine/versions.js';
import { LIVES } from '../engine/game.js';
import { fx, music } from '../audio/index.js';
import { updateMoment } from './update.js';

/** La torre se sube siempre desde el nivel 1. Hay 5 vidas para toda la subida; al perderlas se vuelve a empezar y quedan los récords. Al terminarla se guarda con cuántos corazones perdidos. */
export function startApp(root) {
  const asked = new URLSearchParams(location.search), testing = asked.has('prueba');
  /** Los modos que se pueden jugar. Con ?prueba en la dirección están todos, para poder probarlos. */
  const open = () => (testing ? Object.keys(MODES) : openModes(Object.keys(MODES), MAPS.length - 1));
  let mode = loadMode();
  if (!open().includes(mode)) mode = open().at(-1);
  const show = (view) => { view.classList.add('enter'); root.replaceChildren(view); root.querySelector('.btn.play').focus({ preventScroll: true }); };
  const menu = (enter = true) => {
    music(0, true);
    const climbs = Object.fromEntries(Object.keys(MODES).map((m) => [m, { lost: loadClimb(m), reached: Math.max(0, ...Object.keys(loadRecords(m)).map((l) => Number(l) + 1)) }]));
    const view = menuView(mode, loadRecords(mode), climbs, open(), {
      onPlay: () => play(0),
      onMode: (m) => { mode = m; saveMode(m); menu(false); root.querySelector('.modes :checked')?.focus(); },
    });
    view.classList.toggle('enter', enter);
    root.replaceChildren(view);
    updateMoment('now');
  };
  const isNew = () => Object.keys(MODES).every((m) => !loadRecords(m)[0]);
  /** Lo que toca en un nivel: su versión y su clima, distintos de los últimos. Con ?prueba&version=B se puede pedir una versión. */
  const want = testing ? 'ABC'.indexOf(asked.get('version') || '-') : -1;
  const draw = (level) => {
    const count = versionsOf(level, mode).length;
    return { mode, version: want >= 0 ? Math.min(want, count - 1) : pickVersion(loadRecent('versiones', mode, level), count, Math.random), sky: pickVersion(loadRecent('climas', mode, level), SKIES, Math.random) };
  };
  function play(level, lives = LIVES, streak = 0, bestStreak = 0, face = draw(level)) {
    updateMoment('never');
    fx('transition');
    for (const [what, count, now] of [['versiones', versionsOf(level, mode).length, face.version], ['climas', SKIES, face.sky]]) saveRecent(what, mode, level, playedVersion(loadRecent(what, mode, level), count, now));
    playLevel(root, {
      level, face, mode, lives, streak, bestStreak, best: loadRecords(mode)[level]?.trains ?? 0, teach: level === 0 && isNew(), onMenu: () => menu(), onRestart: () => play(0),
      onEnd: (result) => {
        const were = open(), record = saveResult(mode, level, result), top = result.passed && level === MAPS.length - 1, lost = LIVES - result.lives;
        const before = top ? saveClimb(mode, lost) : null;
        const opened = open().find((m) => !were.includes(m));
        music(level, true);
        fx(result.passed ? 'win' : 'lose', { level });
        if (top && !lost) fx('perfect', { level });
        else if (record) fx('record');
        if (result.passed) fx('arriving'); else updateMoment('away');
        const next = result.passed && !top ? draw(level + 1) : null;
        show(result.passed ? readyView({ level, face: next, mode, lives: result.lives, before, opened: opened && MODES[opened].label, streak: result.streak, best: result.best, onLeave: () => fx('leaving'), onNext: () => play(level + 1, result.lives, result.streak, result.best, next), onMenu: () => menu() })
          : overView({ level, face, result, record, onRestart: () => play(0), onMenu: () => menu() }));
      },
    });
  }
  root.addEventListener('click', (e) => { if (e.target.closest('.btn')) fx('tap'); });
  menu();
}
