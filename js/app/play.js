/** Une motor y pantalla: el reloj, los toques, la pausa y el giro del dispositivo. */
import { createGame, step, toggle } from '../engine/game.js';
import { createBoard } from '../ui/board.js';
import { createHud } from '../ui/hud.js';
import { pauseDialog } from '../ui/dialogs.js';
import { h } from '../ui/dom.js';
import { LANDSCAPES } from '../ui/landscapes.js';
import { air } from '../ui/scenery.js';
import { fx, music } from '../audio/index.js';

const isTall = () => innerHeight > innerWidth;

export function playLevel(root, { level, mode, best, teach, onEnd, onRestart, onMenu }) {
  const game = createGame({ level, mode, seed: (Math.random() * 2 ** 32) >>> 0 });
  let paused = false, stopped = false, last = 0, tall, board, touched = !teach;
  const hud = createHud(game, { best, onPause: pause });
  const stage = h('div.stage');
  const tip = h('p.tip', { role: 'status' });
  const land = LANDSCAPES[level];
  const view = h('section.game', { style: `background:${land.ground}` }, stage, air(land.air), hud.el, tip);
  music(level);
  root.replaceChildren(view);

  const say = (text) => { tip.textContent = text; tip.classList.toggle('show', !!text); };
  function mount() {
    if (tall === isTall()) return;
    tall = isTall();
    board = createBoard(game, { tall, land, onSwitch });
    stage.replaceChildren(board.el);
    if (!touched) board.hint(0, true);
    board.draw();
  }
  function onSwitch(id) {
    if (paused || !toggle(game, id)) return;
    board.turnSwitch(id);
    fx('switch', { side: game.switches[id] });
    if (!touched) { touched = true; board.hint(0, false); say('Lleva cada tren a la estación de su color. Con un error se vuelve al inicio.'); setTimeout(() => say(''), 5000); }
  }
  function frame(now) {
    if (stopped) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (!paused) {
      for (const e of step(game, dt)) {
        if (e.type === 'arrive') { board.arrive(e); hud.update(); fx(e.ok ? 'hit' : 'miss', { streak: game.hits, level }); }
        else if (e.type === 'spawn') fx('depart');
        else if (e.type === 'end') setTimeout(() => { if (!stopped) { stop(); onEnd(e.result); } }, 1500);
      }
      board.draw(dt);
    }
    requestAnimationFrame(frame);
  }
  function pause() {
    if (paused || stopped || game.done) return;
    paused = true;
    music(level, true);
    pauseDialog(root, {
      level,
      onResume: () => { paused = false; music(level); },
      onRestart: () => { stop(); onRestart(); }, onMenu: () => { stop(); onMenu(); },
    });
  }
  const onKey = (e) => { if ((e.key === 'Escape' || e.key === 'p') && !paused) { e.preventDefault(); pause(); } };
  const onHide = () => { if (document.hidden) pause(); };
  function stop() {
    stopped = true;
    removeEventListener('resize', mount); removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onHide);
  }
  addEventListener('resize', mount); addEventListener('keydown', onKey); document.addEventListener('visibilitychange', onHide);

  mount();
  if (teach) say('Toca un desvío para cambiar la vía');
  requestAnimationFrame((t) => { last = t; frame(t); });
  // Con ?prueba en la dirección, los programas de prueba pueden mirar la partida.
  if (new URLSearchParams(location.search).has('prueba')) window.partida = game;
}
