/** Une motor y pantalla: el reloj, los toques, la pausa y el giro del dispositivo. */
import { createGame, step, toggle, tapSignal, save } from '../engine/game.js';
import { createBoard } from '../ui/board.js';
import { createHud } from '../ui/hud.js';
import { pauseDialog } from '../ui/dialogs.js';
import { lessonDialog } from '../ui/lesson.js';
import { seenLesson, markLesson } from './storage.js';
import { turned, raiseTurn } from '../ui/turn.js';
import { h } from '../ui/dom.js';
import { landscape } from '../ui/landscapes.js';
import { whoIs, isAnimal } from '../ui/rescue.js';
import { air } from '../ui/scenery.js';
import { bakeTrains } from '../ui/train-view.js';
import { climate } from '../ui/weather.js';
import { panAt } from '../audio/rails.js';
import { soundscape } from '../audio/scenery.js';
import { railEvent, landscapeAudio, fx, music, hush, drive } from '../audio/index.js';
import { milestone } from '../engine/streak.js';
import { PASSING, mechanicsOf } from '../engine/levels.js';
import { createAmbience } from '../audio/train.js';

/** Segundos para mirar el tablero antes de que corra el reloj: dónde están las estaciones y cómo quedaron los desvíos. */
const LOOK = 5;
const isTall = () => innerHeight > innerWidth;

/** `face`: la versión y el clima que tocan (ver versions.js y landscapes.js). `leave`: qué pasa si se sale, para decirlo en la pausa. `onEnd` recibe el resultado y lo que se hizo, para los logros. */
export function playLevel(root, { level, face = {}, mode, lives, best, streak = 0, bestStreak = streak, teach, leave, onEnd, onRestart, onMenu }) {
  const game = createGame({ level, version: face.version, paints: face.paints, mode, lives, streak, best: bestStreak });
  let paused = false, stopped = false, last = 0, tall, board, touched = !teach, used = true, closeAt = -9, look = LOOK; // `used`: ya probó el semáforo
  const hud = createHud(game, { best, onPause: pause });
  const stage = h('div.stage');
  const tip = h('p.tip', { role: 'status' });
  const land = landscape(level, { ...face, mode });
  /** Lo que cuenta para los logros (ver saveDeeds en storage.js). */
  const deeds = { close: 0, saved: [], signal: !!game.signal, braked: false, skies: land.skies };
  bakeTrains(game.stationColors.filter(Boolean), land.loco).catch(() => { /* sin imágenes se usan los dibujos */ });
  const view = h('section.game.enter', { style: `background:${land.ground}` }, stage, hud.el, tip);
  const scene = soundscape(land, level), sky = climate(land);
  const ambience = createAmbience(fx, Math.random, scene.animals);
  music(level); hush(false); drive(false);
  root.replaceChildren(view);

  const say = (text) => { tip.textContent = text; tip.classList.toggle('show', !!text); };
  // Al girar la pantalla se reconstruye el tablero, pero sigue siendo el mismo tren.
  const entered = new Set();
  /** `shop`: 0 es el primer taller y 1 el segundo, que suena distinto. */
  function onPaint(name, train, shop) {
    if (name === 'paintGate') {
      if (entered.has(`${train.id} ${shop}`)) return;
      entered.add(`${train.id} ${shop}`);
    }
    fx(name === 'paint' && shop ? 'paintSecond' : name, { level, shop });
  }
  function mount() {
    if (tall === isTall()) return;
    tall = isTall();
    board = createBoard(game, { tall, land, sky: [air(land.air, !land.dark && land.air !== 'cloud'), sky.el], onSwitch, onSignal, onSave, onPaint });
    stage.replaceChildren(board.el);
    if (!touched) board.hint(0, true);
    board.hintSignal(!used);
    board.count(Math.ceil(look));
    board.draw();
  }
  function onSwitch(id) {
    const done = !paused && toggle(game, id);
    if (!done) return;
    board.turnSwitch(id);
    if (done === 'saved') close(id);
    fx(game.def.link?.includes(id) ? 'linkedSwitch' : 'switch', { side: game.switches[id] });
    if (!touched) { touched = true; board.hint(0, false); say('Lleva cada tren a la estación de su color. El negro va al otro túnel.'); setTimeout(() => say(''), 5000); }
  }
  /** Tocaron a quien estaba en la vía del tren `id`. */
  function onSave(id) {
    if (paused || !save(game, id)) return;
    deeds.saved.push(whoIs(land, id));
    board.rescued(id, 'saved'); fx('rescueSaved', { level });
  }
  function onSignal() {
    if (paused || game.done) return;
    if (look > 0) { board.signal(false); fx('refuse'); return; } // en la cuenta regresiva no se gasta
    const done = tapSignal(game);
    // Un segundo toque muy seguido no hace nada, ni suena a error: casi siempre es un toque doble.
    if (!done && game.signal.hold > 0) return;
    board.signal(done);
    if (done && !used) { used = true; board.hintSignal(false); }
    if (done === 'stop') { deeds.braked = true; fx('brake'); breath(true); } else if (done === 'go') breath(false); else fx('refuse');
  }
  /** Semáforo en rojo: música apagada y bordes fríos. En verde todo vuelve con un golpe de vapor. */
  function breath(on) {
    hush(on); view.classList.toggle('breath', on);
    if (!on) { board.steam(); fx('green'); }
  }
  /** Tren bien llevado. La racha se anuncia en la barra de arriba, donde no tapa ninguna vía. */
  function cheer(e) {
    if (e.train.color === PASSING) fx('pass');
    if (milestone(e.streak) && !game.done) { fx('streak', { streak: e.streak, level }); hud.say('Racha', `¡${e.streak} seguidos!`, true); }
  }
  /** Un «¡Justo!» de vez en cuando emociona; uno tras otro cansa. */
  function close(id) {
    if (game.time - closeAt < 3) return;
    closeAt = game.time; deeds.close++;
    board.close(id); fx('close', { level });
  }
  function finish(result) {
    landscapeAudio(null);
    drive(false); hush(false); view.classList.remove('breath');
    if (!result.lives) fx('lastLife');
    else if (!result.misses) fx('clean');
    if (result.passed) { board.finale(); fx('finale', { level }); hud.say(`Nivel ${level + 1}`, game.misses ? '¡Superado!' : '¡Perfecto!', true); }
    setTimeout(() => { if (!stopped) { stop(); onEnd(result, deeds); } }, result.passed ? 1900 : 1500);
  }
  /** Vida perdida: el borde se tiñe, el corazón se rompe y la barra de arriba dice cuántas quedan (ahí no tapa ninguna vía). */
  function lost() {
    hud.lose();
    view.classList.remove('hurt'); void view.offsetWidth; view.classList.add('hurt');
    const text = ['Se acabaron', '¡Te queda una!'][game.lives] ?? `Te quedan ${game.lives}`;
    hud.say('Vida perdida', text);
  }
  /** El clima cambia durante la partida: cada nivel pasa por los tres de su lugar, y lo que se oye cambia con él. */
  const total = game.queue.at(-1).at;
  function changeSky() {
    const kind = sky.at(game.line / total);
    if (kind !== undefined) scene.change(kind);
  }
  // Dos ventanas lentas seguidas: aligerar el fondo hasta terminar el nivel.
  // No cambia el reloj, la interacción ni la animación de los trenes.
  let elapsed = 0, frames = 0, slow = 0;
  let frameId;
  const onTurn = () => { if (turned()) { pause(); raiseTurn(); } };
  function suspendBoard(on) {
    paused = on;
    stage.classList.toggle('resting', on);
    cancelAnimationFrame(frameId);
    if (!on && !stopped) {
      last = performance.now();
      frameId = requestAnimationFrame(frame);
      onTurn(); // con el celular acostado no se sigue, aunque la pausa o la explicación se cierren con «atrás»
    }
  }
  function frame(now) {
    if (stopped) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    if (!paused && slow < 2 && now > last && now - last < 500) {
      elapsed += now - last;
      frames++;
      if (elapsed >= 1000) {
        slow = frames * 1000 < elapsed * 32 ? slow + 1 : 0;
        if (slow === 2) stage.classList.add('light-scenery');
        elapsed = frames = 0;
      }
    }
    last = now;
    if (!paused && look > 0) {
      // Cuenta regresiva: el paisaje se mueve y los desvíos se pueden ir acomodando, pero el reloj de la partida no parte.
      const before = Math.ceil(look);
      look -= dt;
      if (before !== Math.ceil(look)) fx('count', { level, go: look <= 0 });
      landscapeAudio(scene, game, tall);
      board.count(Math.ceil(Math.max(0, look)));
    } else if (!paused) {
      if (!game.done) landscapeAudio(scene, game, tall);
      changeSky();
      const before = game.streak;
      for (const e of step(game, dt)) {
        if (e.type === 'spawn' || e.type === 'turn' || e.type === 'arrive') {
          railEvent(game, { ...e, tunnel: e.type === 'arrive' && game.stationColors[e.station] === PASSING }, tall);
        }
        if (e.type === 'arrive') { board.arrive(e); hud.update(); fx(e.ok ? 'hit' : 'miss', { streak: e.streak, level }); if (e.ok) cheer(e); else { if (e.train.ghost) fx('ghostArrive'); lost(); if (before >= 5) fx('broken', { level }); } }
        else if (e.type === 'paint') {
          const { speed, signal } = game.def;
          const flow = signal ? signal.slow + (1 - signal.slow) * game.signal.flow : 1;
          fx('paintSpray', { speed: speed * flow, shop: e.shop });
        }
        else if (e.type === 'swap') { board.swap(e.pair); fx('swap', { level, turn: game.def.pairs.some(p => p.pair === e.pair && p.kind === 'turn') }); }
        else if (e.type === 'help') {
          const who = whoIs(land, e.train.id), [x, y] = game.def.rescue.spots[e.spot];
          fx('rescueCall', { who: isAnimal(who) ? who : null, pan: panAt(game, { x, y }, tall) });
        }
        else if (e.type === 'leave') board.rescued(e.train.id, 'leave');
        else if (e.type === 'ghost') { board.rescued(e.train.id, 'ghost'); fx('ghostEnter'); }
        else if (e.type === 'turn') { if (e.close) close(e.switch); }
        else if (e.type === 'spawn') { fx('depart'); if (e.train.last) { fx('last'); hud.say('Atención', '¡Último tren!', true); } else if (game.queue.length === 3) drive(true); }
        else if (e.type === 'go') breath(false);
        else if (e.type === 'ready') fx('charged', { level });
        else if (e.type === 'end') finish(e.result);
      }
      if (!game.done) ambience(game.time);
      board.draw(dt);
    }
    if (!paused && !stopped) frameId = requestAnimationFrame(frame);
  }
  function pause() {
    if (paused || stopped || game.done) return;
    suspendBoard(true);
    landscapeAudio(null);
    music(level, true);
    pauseDialog(root, {
      leave,
      onResume: () => { music(level); suspendBoard(false); },
      onRestart: () => { stop(); onRestart(); }, onMenu: () => { stop(); onMenu(); },
    });
  }
  const onKey = (e) => { if ((e.key === 'Escape' || e.key === 'p') && !paused) { e.preventDefault(); pause(); } };
  const onHide = () => { if (document.hidden) pause(); };
  function stop() {
    landscapeAudio(null);
    cancelAnimationFrame(frameId);
    stopped = true; hush(false); drive(false);
    removeEventListener('resize', mount); removeEventListener('resize', onTurn); removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onHide);
  }
  addEventListener('resize', mount); addEventListener('resize', onTurn); addEventListener('keydown', onKey); document.addEventListener('visibilitychange', onHide);

  mount();
  if (teach) say('Toca un desvío para cambiar la vía');
  // Las novedades se explican una sola vez, con la partida detenida.
  const { def } = game, news = mechanicsOf(def).flatMap((name) => (name === 'second' ? ['shop', 'second'] : name === 'swap' ? [def.swap && 'swap', def.turns.length && 'turn'] : [name])).filter((name) => name && !seenLesson(name));
  const teachNext = () => {
    const lesson = news.shift();
    suspendBoard(!!lesson);
    if (!lesson) return;
    if (lesson === 'signal') { used = false; board.hintSignal(true); }
    lessonDialog(root, lesson, () => { markLesson(lesson); teachNext(); });
  };
  teachNext();
  onTurn(); // pudo girarse justo mientras partía el tren de la pantalla anterior
  // Con ?prueba en la dirección, los programas de prueba pueden mirar la partida.
  if (new URLSearchParams(location.search).has('prueba')) window.partida = game;
}
