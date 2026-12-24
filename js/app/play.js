/** Une motor y pantalla: el reloj, los toques, la pausa y el giro del dispositivo. */
import { createGame, step, toggle, tapSignal } from '../engine/game.js';
import { createBoard } from '../ui/board.js';
import { createHud } from '../ui/hud.js';
import { pauseDialog } from '../ui/dialogs.js';
import { lessonDialog } from '../ui/lesson.js';
import { seenLesson, markLesson } from './storage.js';
import { h } from '../ui/dom.js';
import { LANDSCAPES } from '../ui/landscapes.js';
import { air } from '../ui/scenery.js';
import { weather } from '../ui/weather.js';
import { fx, music } from '../audio/index.js';
import { PASSING } from '../engine/levels.js';
import { createAmbience } from '../audio/train.js';

const isTall = () => innerHeight > innerWidth;

export function playLevel(root, { level, mode, lives, best, teach, onEnd, onRestart, onMenu }) {
  const game = createGame({ level, mode, lives, seed: (Math.random() * 2 ** 32) >>> 0 });
  const ambience = createAmbience(fx);
  let paused = false, stopped = false, last = 0, tall, board, touched = !teach, used = true; // `used`: ya probó el semáforo
  const hud = createHud(game, { best, onPause: pause });
  const stage = h('div.stage');
  const tip = h('p.tip', { role: 'status' });
  const land = LANDSCAPES[level];
  const view = h('section.game.enter', { style: `background:${land.ground}` }, stage, hud.el, tip);
  music(level);
  root.replaceChildren(view);

  const say = (text) => { tip.textContent = text; tip.classList.toggle('show', !!text); };
  function mount() {
    if (tall === isTall()) return;
    tall = isTall();
    board = createBoard(game, { tall, land, sky: [air(land.air, !land.dark && land.air !== 'cloud'), weather(land.weather)], onSwitch, onSignal, onPaint: () => fx('paint', { level }) });
    stage.replaceChildren(board.el);
    if (!touched) board.hint(0, true);
    board.hintSignal(!used);
    board.draw();
  }
  function onSwitch(id) {
    if (paused || !toggle(game, id)) return;
    board.turnSwitch(id);
    fx('switch', { side: game.switches[id] });
    if (!touched) { touched = true; board.hint(0, false); say('Lleva cada tren a la estación de su color. El negro va al otro túnel.'); setTimeout(() => say(''), 5000); }
  }
  function onSignal() {
    if (paused || game.done) return;
    const done = tapSignal(game);
    // Un segundo toque muy seguido no hace nada, ni suena a error: casi siempre es un toque doble.
    if (!done && game.signal.hold > 0) return;
    board.signal(done);
    if (done && !used) { used = true; board.hintSignal(false); }
    fx(done === 'stop' ? 'brake' : done === 'go' ? 'green' : 'refuse');
  }
  /** Vida perdida: el borde se tiñe, el corazón se rompe y la barra de arriba dice cuántas quedan (ahí no tapa ninguna vía). */
  function lost() {
    hud.lose();
    view.classList.remove('hurt'); void view.offsetWidth; view.classList.add('hurt');
    const text = ['Se acabaron', '¡Te queda una!', 'Te quedan 2'][game.lives];
    hud.say(text);
  }
  function frame(now) {
    if (stopped) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (!paused) {
      for (const e of step(game, dt)) {
        if (e.type === 'arrive') { board.arrive(e); hud.update(); fx(e.ok ? 'hit' : 'miss', { streak: game.hits, level }); if (!e.ok) lost(); else if (e.train.color === PASSING) fx('pass'); }
        else if (e.type === 'spawn') fx('depart');
        else if (e.type === 'go') fx('green');
        else if (e.type === 'ready') fx('charged', { level });
        else if (e.type === 'end') setTimeout(() => { if (!stopped) { stop(); onEnd(e.result); } }, 1500);
      }
      if (!game.done) ambience(game.time);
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
  // Las novedades se explican una sola vez, con la partida detenida.
  const lesson = game.def.signal && !seenLesson('signal') ? 'signal' : game.def.shop && !seenLesson('shop') ? 'shop' : null;
  if (lesson) {
    paused = true;
    if (lesson === 'signal') { used = false; board.hintSignal(true); }
    lessonDialog(root, lesson, () => { markLesson(lesson); paused = false; });
  }
  requestAnimationFrame((t) => { last = t; frame(t); });
  // Con ?prueba en la dirección, los programas de prueba pueden mirar la partida.
  if (new URLSearchParams(location.search).has('prueba')) window.partida = game;
}
