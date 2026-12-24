import { menuView } from '../ui/menu.js';
import { readyView, overView } from '../ui/ready.js';
import { loadRecords, saveResult, loadMode, saveMode } from './storage.js';
import { playLevel } from './play.js';
import { MODES } from '../engine/levels.js';
import { fx, music } from '../audio/index.js';

/** La torre se sube siempre desde el nivel 1. Con un error, la subida termina; quedan los récords. */
export function startApp(root) {
  let mode = loadMode();
  const show = (view) => { root.replaceChildren(view); root.querySelector('.btn.play').focus({ preventScroll: true }); };
  const menu = () => {
    music(0, true);
    root.replaceChildren(menuView(mode, loadRecords(mode), {
      onPlay: () => play(0),
      onMode: (m) => { mode = m; saveMode(m); menu(); root.querySelector('.modes :checked')?.focus(); },
    }));
  };
  const isNew = () => Object.keys(MODES).every((m) => !loadRecords(m)[0]);
  function play(level) {
    playLevel(root, {
      level, mode, best: loadRecords(mode)[level]?.trains ?? 0, teach: level === 0 && isNew(), onMenu: menu, onRestart: () => play(0),
      onEnd: (result) => {
        const record = saveResult(mode, level, result);
        music(level, true);
        fx(result.passed ? 'win' : 'lose', { level });
        show(result.passed ? readyView({ level, mode, onNext: () => play(level + 1), onMenu: menu })
          : overView({ level, result, record, onRestart: () => play(0), onMenu: menu }));
      },
    });
  }
  root.addEventListener('click', (e) => { if (e.target.closest('.btn')) fx('tap'); });
  menu();
}
