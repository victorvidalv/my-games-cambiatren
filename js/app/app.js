import { menuView } from '../ui/menu.js';
import { resultDialog } from '../ui/dialogs.js';
import { loadProgress, saveResult, loadMode, saveMode } from './storage.js';
import { playLevel } from './play.js';
import { MAPS } from '../engine/levels.js';
import { fx, music } from '../audio/index.js';

export function startApp(root) {
  let mode = loadMode();
  const menu = () => {
    const progress = loadProgress(mode);
    // En el menú suena, bajito, el tema del nivel que toca.
    music(Math.max(0, MAPS.findIndex((_, i) => !progress[i]?.stars)), true);
    root.replaceChildren(menuView(mode, progress, {
    onPlay: play,
    onMode: (m) => { mode = m; saveMode(m); menu(); root.querySelector('.modes :checked')?.focus(); },
    }));
  };
  const isNew = () => ['facil', 'medio', 'dificil'].every((m) => !loadProgress(m)[0]?.stars);
  function play(level) {
    playLevel(root, {
      level, mode, teach: level === 0 && isNew(), onMenu: menu, onRestart: () => play(level),
      onEnd: (result, def) => {
        const record = result.passed && saveResult(mode, level, result);
        music(level, true);
        fx(result.passed ? 'win' : 'lose', { level, stars: result.stars });
        resultDialog(root, result, { last: level === MAPS.length - 1, record, allowed: def.misses, onNext: () => play(level + 1), onRetry: () => play(level), onMenu: menu });
      },
    });
  }
  root.addEventListener('click', (e) => { if (e.target.closest('.btn, .level')) fx('tap'); });
  menu();
}
