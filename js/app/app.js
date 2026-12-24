import { menuView } from '../ui/menu.js';
import { readyView, overView } from '../ui/ready.js';
import { loadRecords, saveResult, loadMode, saveMode } from './storage.js';
import { playLevel } from './play.js';
import { MODES } from '../engine/levels.js';
import { LIVES } from '../engine/game.js';
import { fx, music } from '../audio/index.js';
import { updateMoment } from './update.js';

/** La torre se sube siempre desde el nivel 1. Hay 3 vidas para toda la subida; al perderlas se vuelve a empezar y quedan los récords. */
export function startApp(root) {
  let mode = loadMode();
  const show = (view) => { view.classList.add('enter'); root.replaceChildren(view); root.querySelector('.btn.play').focus({ preventScroll: true }); };
  const menu = (enter = true) => {
    music(0, true);
    const view = menuView(mode, loadRecords(mode), {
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
        const record = saveResult(mode, level, result);
        music(level, true);
        fx(result.passed ? 'win' : 'lose', { level });
        if (result.passed) fx('arriving'); else updateMoment('away');
        show(result.passed ? readyView({ level, mode, lives: result.lives, streak: result.streak, best: result.best, onLeave: () => fx('leaving'), onNext: () => play(level + 1, result.lives, result.streak, result.best), onMenu: () => menu() })
          : overView({ level, result, record, onRestart: () => play(0), onMenu: () => menu() }));
      },
    });
  }
  root.addEventListener('click', (e) => { if (e.target.closest('.btn')) fx('tap'); });
  menu();
}
