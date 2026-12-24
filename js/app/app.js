import { menuView } from '../ui/menu.js';
import { readyView, overView } from '../ui/ready.js';
import { loadRecords, saveResult, loadMode, saveMode, loadClimb, saveClimb } from './storage.js';
import { playLevel } from './play.js';
import { MAPS, MODES } from '../engine/levels.js';
import { LIVES } from '../engine/game.js';
import { fx, music } from '../audio/index.js';
import { updateMoment } from './update.js';

/** La torre se sube siempre desde el nivel 1. Hay 5 vidas para toda la subida; al perderlas se vuelve a empezar y quedan los récords. Al terminarla se guarda con cuántos corazones perdidos. */
export function startApp(root) {
  let mode = loadMode();
  const show = (view) => { view.classList.add('enter'); root.replaceChildren(view); root.querySelector('.btn.play').focus({ preventScroll: true }); };
  const menu = (enter = true) => {
    music(0, true);
    const climbs = Object.fromEntries(Object.keys(MODES).map((m) => [m, { lost: loadClimb(m), reached: Math.max(0, ...Object.keys(loadRecords(m)).map((l) => Number(l) + 1)) }]));
    const view = menuView(mode, loadRecords(mode), climbs, {
      onPlay: () => play(0),
      onMode: (m) => { mode = m; saveMode(m); menu(false); root.querySelector('.modes :checked')?.focus(); },
    });
    view.classList.toggle('enter', enter);
    root.replaceChildren(view);
    updateMoment('now');
  };
  const isNew = () => Object.keys(MODES).every((m) => !loadRecords(m)[0]);
  function play(level, lives = LIVES, streak = 0, bestStreak = 0) {
    updateMoment('never');
    playLevel(root, {
      level, mode, lives, streak, bestStreak, best: loadRecords(mode)[level]?.trains ?? 0, teach: level === 0 && isNew(), onMenu: () => menu(), onRestart: () => play(0),
      onEnd: (result) => {
        const record = saveResult(mode, level, result), top = result.passed && level === MAPS.length - 1, lost = LIVES - result.lives;
        const before = top ? saveClimb(mode, lost) : null;
        music(level, true);
        fx(result.passed ? 'win' : 'lose', { level });
        if (top && !lost) fx('perfect', { level });
        if (result.passed) fx('arriving'); else updateMoment('away');
        show(result.passed ? readyView({ level, mode, lives: result.lives, before, streak: result.streak, best: result.best, onLeave: () => fx('leaving'), onNext: () => play(level + 1, result.lives, result.streak, result.best), onMenu: () => menu() })
          : overView({ level, result, record, onRestart: () => play(0), onMenu: () => menu() }));
      },
    });
  }
  root.addEventListener('click', (e) => { if (e.target.closest('.btn')) fx('tap'); });
  menu();
}
